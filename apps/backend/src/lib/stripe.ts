/**
 * Stripe REST API client for Cloudflare Workers.
 * Uses fetch to avoid Node.js SDK compatibility issues.
 */

const STRIPE_API = "https://api.stripe.com/v1";

export async function createCheckoutSession(
  secretKey: string,
  params: {
    successUrl: string;
    cancelUrl: string;
    lineItems: Array<{
      priceData: {
        currency: string;
        unitAmount: number; // cents
        productData: { name: string; description?: string; images?: string[] };
      };
      quantity: number;
    }>;
    mode: "payment";
    clientReferenceId?: string;
    metadata?: Record<string, string>;
    customerEmail?: string;
  }
): Promise<{ id: string; url: string | null }> {
  const body = new URLSearchParams();
  body.append("success_url", params.successUrl);
  body.append("cancel_url", params.cancelUrl);
  body.append("mode", params.mode);
  if (params.clientReferenceId) {
    body.append("client_reference_id", params.clientReferenceId);
  }
  if (params.customerEmail) {
    body.append("customer_email", params.customerEmail);
  }
  for (const [k, v] of Object.entries(params.metadata ?? {})) {
    body.append(`metadata[${k}]`, v);
  }

  for (let i = 0; i < params.lineItems.length; i++) {
    const item = params.lineItems[i];
    body.append(`line_items[${i}][quantity]`, String(item.quantity));
    body.append(
      `line_items[${i}][price_data][currency]`,
      item.priceData.currency
    );
    body.append(
      `line_items[${i}][price_data][unit_amount]`,
      String(Math.round(item.priceData.unitAmount))
    );
    body.append(
      `line_items[${i}][price_data][product_data][name]`,
      item.priceData.productData.name
    );
    if (item.priceData.productData.description) {
      body.append(
        `line_items[${i}][price_data][product_data][description]`,
        item.priceData.productData.description
      );
    }
    if (item.priceData.productData.images?.length) {
      body.append(
        `line_items[${i}][price_data][product_data][images][0]`,
        item.priceData.productData.images[0]
      );
    }
  }

  const auth = btoa(`${secretKey}:`);
  const res = await fetch(`${STRIPE_API}/checkout/sessions`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
  });

  const data = (await res.json()) as {
    id?: string;
    url?: string | null;
    error?: { message?: string };
  };
  if (!res.ok || data.error) {
    throw new Error(data.error?.message ?? `Stripe API error: ${res.status}`);
  }
  if (!data.id) {
    throw new Error("Stripe did not return session id");
  }
  return { id: data.id, url: data.url ?? null };
}

export async function retrieveCheckoutSession(
  secretKey: string,
  sessionId: string
): Promise<{
  id: string;
  status: string;
  payment_status: string;
  metadata?: { userId?: string; courseId?: string };
  amount_total?: number;
  payment_intent?: string;
} | null> {
  const auth = btoa(`${secretKey}:`);
  const res = await fetch(`${STRIPE_API}/checkout/sessions/${sessionId}`, {
    headers: { Authorization: `Basic ${auth}` },
  });
  const data = (await res.json()) as {
    id?: string;
    status?: string;
    payment_status?: string;
    metadata?: { userId?: string; courseId?: string };
    amount_total?: number;
    payment_intent?: string;
    error?: { message?: string };
  };
  if (!res.ok || data.error) return null;
  return data as {
    id: string;
    status: string;
    payment_status: string;
    metadata?: { userId?: string; courseId?: string };
    amount_total?: number;
    payment_intent?: string;
  };
}

export async function createRefund(
  secretKey: string,
  paymentIntentId: string,
  reason: "requested_by_customer" = "requested_by_customer"
): Promise<{ id: string }> {
  const body = new URLSearchParams();
  body.append("payment_intent", paymentIntentId);
  body.append("reason", reason);

  const auth = btoa(`${secretKey}:`);
  const res = await fetch(`${STRIPE_API}/refunds`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
  });

  const data = (await res.json()) as {
    id?: string;
    error?: { message?: string };
  };
  if (!res.ok || data.error) {
    throw new Error(data.error?.message ?? `Stripe refund failed: ${res.status}`);
  }
  if (!data.id) {
    throw new Error("Stripe did not return refund id");
  }
  return { id: data.id };
}

export async function constructWebhookEvent(
  payload: string | ArrayBuffer,
  signature: string | null,
  secret: string
): Promise<{ type: string; data: { object: Record<string, unknown> } }> {
  if (!signature) {
    throw new Error("Missing Stripe signature");
  }
  const encoder = new TextEncoder();
  const body =
    typeof payload === "string" ? encoder.encode(payload) : (payload as ArrayBuffer);
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const [timestamp, v1Payload] = (() => {
    const parts = signature.split(",").reduce((acc, part) => {
      const [k, v] = part.split("=");
      if (k === "t") acc.t = v;
      if (k === "v1") acc.v1 = v;
      return acc;
    }, {} as { t?: string; v1?: string });
    return [parts.t ?? "", parts.v1 ?? ""];
  })();

  const signedPayload = `${timestamp}.${new TextDecoder().decode(body)}`;
  const sigBuffer = await crypto.subtle.sign("HMAC", key, encoder.encode(signedPayload));
  const computedSig = Array.from(new Uint8Array(sigBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  if (computedSig !== v1Payload) {
    throw new Error("Stripe webhook signature verification failed");
  }

  const parsed = JSON.parse(new TextDecoder().decode(body)) as {
    type: string;
    data: { object: Record<string, unknown> };
  };
  return parsed;
}

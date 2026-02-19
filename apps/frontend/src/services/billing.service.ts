import { api } from "./api";
import type { BillingInfo, BillingInfoInput } from "@/types/enrollment";

export const billingService = {
  async getBillingInfo(): Promise<BillingInfo> {
    const res = await api.get<{ success: boolean; data: BillingInfo }>(
      "/billing/info"
    );
    return res.data ?? null;
  },

  async saveBillingInfo(info: BillingInfoInput): Promise<void> {
    await api.put("/billing/info", info);
  },
};

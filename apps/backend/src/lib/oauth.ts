export type OAuthConfig = {
  clientId: string;
  clientSecret: string;
  authUrl: string;
  tokenUrl: string;
  userInfoUrl: string;
  scopes: string[];
};

export function getGoogleOAuthConfig(appUrl: string): OAuthConfig {
  return {
    clientId: "", // From env
    clientSecret: "", // From env
    authUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenUrl: "https://oauth2.googleapis.com/token",
    userInfoUrl: "https://www.googleapis.com/oauth2/v2/userinfo",
    scopes: ["openid", "email", "profile"],
  };
}

export function getGoogleAuthUrl(
  clientId: string,
  redirectUri: string,
  state: string
): string {
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
}

export async function exchangeGoogleCode(
  code: string,
  clientId: string,
  clientSecret: string,
  redirectUri: string
): Promise<{ access_token: string }> {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Google token exchange failed: ${err}`);
  }

  return res.json();
}

export async function getGoogleProfile(accessToken: string): Promise<{
  id: string;
  email: string;
  name?: string;
  picture?: string;
}> {
  const res = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    throw new Error("Failed to fetch Google profile");
  }

  const data = (await res.json()) as { id: string; email?: string; name?: string; picture?: string };
  return {
    id: data.id,
    email: data.email ?? "",
    name: data.name,
    picture: data.picture,
  };
}

export function getFacebookAuthUrl(
  appId: string,
  redirectUri: string,
  state: string
): string {
  const params = new URLSearchParams({
    client_id: appId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "email,public_profile",
    state,
  });
  return `https://www.facebook.com/v18.0/dialog/oauth?${params}`;
}

export async function exchangeFacebookCode(
  code: string,
  appId: string,
  appSecret: string,
  redirectUri: string
): Promise<{ access_token: string }> {
  const tokenUrl = `https://graph.facebook.com/v18.0/oauth/access_token?client_id=${appId}&redirect_uri=${encodeURIComponent(redirectUri)}&client_secret=${appSecret}&code=${code}`;
  const res = await fetch(tokenUrl);

  if (!res.ok) {
    throw new Error("Facebook token exchange failed");
  }

  const data = (await res.json()) as { access_token: string };
  return { access_token: data.access_token };
}

export async function getFacebookProfile(accessToken: string): Promise<{
  id: string;
  email: string;
  name?: string;
  picture?: string;
}> {
  const res = await fetch(
    `https://graph.facebook.com/me?fields=id,email,name,picture.type(large)&access_token=${accessToken}`
  );

  if (!res.ok) {
    throw new Error("Failed to fetch Facebook profile");
  }

  const data = (await res.json()) as {
    id: string;
    email?: string;
    name?: string;
    picture?: { data?: { url?: string } };
  };
  const pictureUrl = data.picture?.data?.url;
  return {
    id: data.id,
    email: data.email ?? `${data.id}@facebook.user`,
    name: data.name,
    picture: pictureUrl,
  };
}

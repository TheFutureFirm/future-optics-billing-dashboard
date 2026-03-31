import crypto from "node:crypto";

export interface GoogleProfile {
  sub: string;
  email: string;
  emailVerified: boolean;
  name: string;
  givenName?: string;
  familyName?: string;
  picture?: string;
}

interface GoogleTokenResponse {
  access_token?: string;
  error?: string;
  error_description?: string;
}

interface GoogleUserInfoResponse {
  sub: string;
  email: string;
  email_verified?: boolean;
  name?: string;
  given_name?: string;
  family_name?: string;
  picture?: string;
}

function getGoogleClientId() {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  if (!clientId) {
    throw new Error("Google OAuth is not configured");
  }

  return clientId;
}

function getGoogleClientSecret() {
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientSecret) {
    throw new Error("Google OAuth secret is not configured");
  }

  return clientSecret;
}

export async function exchangeGoogleCodeForProfile(code: string): Promise<GoogleProfile> {
  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      code,
      client_id: getGoogleClientId(),
      client_secret: getGoogleClientSecret(),
      redirect_uri: "postmessage",
      grant_type: "authorization_code",
    }),
    cache: "no-store",
  });

  const tokenData = (await tokenResponse.json()) as GoogleTokenResponse;

  if (!tokenResponse.ok || !tokenData.access_token) {
    throw new Error(tokenData.error_description || tokenData.error || "Failed to exchange Google authorization code");
  }

  const profileResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: {
      Authorization: `Bearer ${tokenData.access_token}`,
    },
    cache: "no-store",
  });

  const profileData = (await profileResponse.json()) as GoogleUserInfoResponse;

  if (!profileResponse.ok || !profileData.email || !profileData.sub) {
    throw new Error("Failed to load Google profile");
  }

  return {
    sub: profileData.sub,
    email: profileData.email,
    emailVerified: Boolean(profileData.email_verified),
    name: profileData.name || profileData.email.split("@")[0],
    givenName: profileData.given_name,
    familyName: profileData.family_name,
    picture: profileData.picture,
  };
}

export function createUsernameSeed(profile: Pick<GoogleProfile, "email" | "name">) {
  const base = (profile.name || profile.email.split("@")[0])
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 24);

  if (base) {
    return base;
  }

  return `user-${crypto.randomBytes(3).toString("hex")}`;
}

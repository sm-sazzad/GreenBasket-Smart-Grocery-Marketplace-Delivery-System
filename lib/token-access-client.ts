import { token } from "@/lib/auth-client";

// Cache JWT in memory for 5 minutes to avoid calling /api/auth/token on every click
let cachedToken: string | undefined;
let cachedAt = 0;

export const tokenAccessClient = async () => {
  if (cachedToken && Date.now() - cachedAt < 5 * 60 * 1000) {
    return cachedToken;
  }

  const { data } = await token();
  if (data?.token) {
    cachedToken = data.token;
    cachedAt = Date.now();
    return data.token;
  }
};

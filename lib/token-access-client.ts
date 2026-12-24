import { token } from "@/lib/auth-client";

export const tokenAccessClient = async () => {
  const { data } = await token();

  if (data) {
    return data.token;
  }
};

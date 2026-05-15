const paypalMode = process.env.PAYPAL_MODE || "sandbox";
const paypalClientId = process.env.PAYPAL_CLIENT_ID || "";
const paypalClientSecret = process.env.PAYPAL_CLIENT_SECRET || "";

export const paypalBaseUrl =
  paypalMode === "live"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";

export const paypalCurrency = (process.env.PAYPAL_CURRENCY || "USD").toUpperCase();
export const paypalPublicConfig = {
  clientId: paypalClientId,
  currency: paypalCurrency,
  configured: Boolean(paypalClientId && paypalClientSecret),
};

export const ensurePayPalConfigured = (res) => {
  if (paypalClientId && paypalClientSecret) return true;

  res.status(500).json({
    message:
      "PayPal is not configured. Add PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET to your backend environment.",
  });
  return false;
};

export const getPayPalAccessToken = async () => {
  const auth = Buffer.from(
    `${paypalClientId}:${paypalClientSecret}`,
  ).toString("base64");

  const response = await fetch(`${paypalBaseUrl}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error_description || "Unable to authenticate PayPal");
  }

  return data.access_token;
};

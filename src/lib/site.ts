export const SITE_URL = (process.env.NEXT_PUBLIC_APP_URL || "https://daisyhubb.com").replace(/\/$/, "");
export const SITE_DOMAIN = new URL(SITE_URL).hostname;
export const SUPPORT_EMAIL = `support@${SITE_DOMAIN}`;
export const SITE_NAME = "Daisy Hub";
export const SITE_DESCRIPTION =
  "Discover exquisite women's dresses, co-ord sets, tops, and trousers in Nepal. Enjoy fast delivery across Kathmandu Valley and nationwide, Fonepay dynamic QR, and cash on delivery.";

import { getRequestConfig } from "next-intl/server";

// Sitio estático (Firebase Hosting): solo español, sin detección por request.
export default getRequestConfig(async () => {
  const locale = "es";

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});

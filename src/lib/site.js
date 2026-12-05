export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://padukuhanplupuh.web.id").replace(/\/+$/, "");

export const og = (path = "/") => ({
  type: "website",
  locale: "id_ID",
  siteName: "Padukuhan Plupuh",
  url: path,
});

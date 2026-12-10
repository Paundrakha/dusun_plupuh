import { SITE_URL } from "@/lib/site";

// Dihasilkan otomatis Next.js di /robots.txt
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

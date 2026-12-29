const apiOrigin = process.env.API_BASE_URL;
if (apiOrigin) {
  const parsed = new URL(apiOrigin);
  if (parsed.protocol !== "https:" || parsed.origin !== apiOrigin)
    throw Error("API_BASE_URL must be an HTTPS origin");
}
if (
  process.env.VERCEL === "1" &&
  (!apiOrigin ||
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
)
  throw Error("Missing hosted API or Supabase configuration");
export default {
  devIndicators: false,
  poweredByHeader: false,
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: (apiOrigin || "http://127.0.0.1:3411") + "/api/v1/:path*",
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "no-referrer" },
          {
            key: "Permissions-Policy",
            value: "geolocation=(), camera=(), microphone=()",
          },
        ],
      },
    ];
  },
};

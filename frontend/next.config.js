/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    NEXT_PUBLIC_API_URL:
      process.env.NEXT_PUBLIC_API_URL ||
      (process.env.NODE_ENV === "production"
        ? "https://research-ai-6fad.onrender.com"
        : "http://localhost:8000"),
  },
};
module.exports = nextConfig;

const nextConfig = {
  output: "standalone",
  poweredByHeader: false,
  async rewrites() {
    // Keep browser requests on the PWA origin while forwarding API calls to
    // FastAPI during local development.  Set BACKEND_API_URL on a deployed
    // frontend if the API is hosted elsewhere.
    const backendUrl = process.env.BACKEND_API_URL || "http://127.0.0.1:8000";
    return [
      {
        source: "/api/:path*",
        destination: `${backendUrl}/api/:path*`,
      },
      {
        source: "/:path*",
        destination: "/",
      },
    ];
  },
};

export default nextConfig;

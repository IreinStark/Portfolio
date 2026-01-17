/** @type {import('next').NextConfig} */
const nextConfig = {
  // Next.js dev server now warns about cross-origin requests to /_next/*.
  // Allow common local dev origins explicitly.
  allowedDevOrigins: [
    // Next expects hostnames (and sometimes hostname:port), not always full URLs.
    "127.0.0.1",
    "127.0.0.1:5173",
    "localhost",
    "localhost:5173",
    // Allow current LAN dev host (changes per network; update if needed)
    "192.168.31.74",
    "192.168.31.74:5173",
  ],

  async redirects() {
    return [
      // Old static entry points → new App Router routes
      { source: "/index.html", destination: "/", permanent: false },
      { source: "/about.html", destination: "/#about", permanent: false },
    ];
  },
};

module.exports = nextConfig;


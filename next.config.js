const zlib = require("zlib");

// Patch zlib.bytesRead deprecation warning by aliasing it to bytesWritten
try {
  Object.defineProperty(zlib, "bytesRead", {
    get() {
      return zlib.bytesWritten;
    },
    configurable: true,
  });
} catch (e) {
  // ignore
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // The Green Passport API is a separate service (the green-passport-backend project). The browser only ever talks to
  // this origin, so session cookies stay first-party and no CORS is needed; Next forwards /api/gp/* to the API.
  // The template's placeholder sign-in / sign-up pages are replaced by Green Passport.
  async redirects() {
    return [
      {
        source: "/signin",
        destination: "/green-passport/login",
        permanent: false,
      },
      {
        source: "/signup",
        destination: "/green-passport#register",
        permanent: false,
      },
    ];
  },
  async rewrites() {
    const api = (process.env.GP_API_URL || "http://localhost:4000").replace(
      /\/$/,
      "",
    );
    return [{ source: "/api/gp/:path*", destination: `${api}/api/gp/:path*` }];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-DNS-Prefetch-Control", value: "on" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          // Pages cannot be framed by other sites, forms only post back to us, and plugins/base-tag tricks are off.
          {
            key: "Content-Security-Policy",
            value: "frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'",
          },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value:
              "camera=(), microphone=(), geolocation=(), browsing-topics=()",
          },
        ],
      },
    ];
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        port: "",
      },
      {
        protocol: "http",
        hostname: "localhost",
      },
    ],
  },
};

module.exports = nextConfig;

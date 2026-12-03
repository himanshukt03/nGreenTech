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

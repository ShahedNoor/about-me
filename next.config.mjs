/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return {
      // beforeFiles, because "/" is already the portfolio's home page.
      beforeFiles: [
        {
          source: "/",
          has: [{ type: "host", value: "pass.shahednoor.me" }],
          destination: "/passwordgenerator",
        },
      ],
    };
  },
};

export default nextConfig;

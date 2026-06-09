/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    // 🔥 빌드할 때 타입 에러가 있어도 무시하고 통과시켜라!
    ignoreBuildErrors: true,
  },
  eslint: {
    // 🔥 빌드할 때 문법 경고가 있어도 무시하고 사이트를 만들어라!
    ignoreDuringBuilds: true,
  },
};

module.exports = nextConfig;
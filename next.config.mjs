/** @type {import('next').NextConfig} */
const nextConfig = {
  // Incluye respaldo/ en el bundle de servidor para que Vercel lo pueda leer
  outputFileTracingIncludes: { "/**": ["./respaldo/**/*"] },
};
export default nextConfig;

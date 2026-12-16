import path from 'path';
import { fileURLToPath } from 'url';
import type { NextConfig } from 'next';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// API: use NEXT_PUBLIC_API_URL in the client (src/lib/api/client.ts). External rewrites need `https://`.
// Pin tracing to this app so Vercel/monorepo builds do not pick a parent lockfile as the workspace root.
const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  // Keep the live preview independent from production builds. Next otherwise
  // removes the dev server's CSS chunks while `next build` rewrites `.next`.
  distDir: process.env.NODE_ENV === 'development' ? '.next-dev' : '.next',
};

export default nextConfig;

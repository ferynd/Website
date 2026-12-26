import type { NextConfig } from "next";
import { resolveReleaseSha } from './scripts/ci/lib/release-sha.mjs';

const releaseSha = resolveReleaseSha();

const nextConfig: NextConfig = {
  env: {
    RELEASE_SHA: releaseSha,
    NEXT_PUBLIC_RELEASE_SHA: releaseSha,
  },
  // Cloudflare Pages added these two response headers by default; Workers do
  // not, so set them explicitly to keep parity after the Pages -> Workers
  // cutover (AR-01). X-Release-SHA is the public commit identifier (F-152).
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          ...(releaseSha !== 'unknown' ? [{ key: 'X-Release-SHA', value: releaseSha }] : []),
        ],
      },
    ];
  },
};

export default nextConfig;

// Only wires up Cloudflare bindings/simulation for `next dev`; a no-op
// during `next build` and in the OpenNext-built Worker itself.
import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare';
initOpenNextCloudflareForDev();

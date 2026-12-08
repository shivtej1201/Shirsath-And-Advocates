/**
 * CLI generator for `public/llms.txt` and `public/llms-full.txt`.
 *
 * Origin resolution comes exclusively from the centralized `getSiteUrl()` helper
 * in `lib/constants.ts` and fails closed when local dev (`http://localhost:3000`),
 * preview mode (`VERCEL_ENV=preview`), or `.vercel.app` hosts are active.
 *
 * Usage (explicit production origin required):
 *   NEXT_PUBLIC_SITE_URL=https://shirsathassociates.in VERCEL_ENV=production npx tsx scripts/generate-llms-manifests.ts
 *   # or via installed jiti:
 *   NEXT_PUBLIC_SITE_URL=https://shirsathassociates.in VERCEL_ENV=production node -e "import('jiti').then(m => m.createJiti(process.cwd() + '/package.json', { alias: { '@': process.cwd() } })('./scripts/generate-llms-manifests.ts'))"
 */
import { generateLlmsManifests } from '@/lib/seo/llms-manifests';

function main() {
  const result = generateLlmsManifests({ writeFiles: true });
  console.log(
    `origin=${result.origin} | llms.txt: ${result.stats.llmsTxt.bytes} bytes, ${result.stats.llmsTxt.uniqueOnSiteUrlCount} unique URLs | llms-full.txt: ${result.stats.llmsFullTxt.bytes} bytes, ${result.stats.llmsFullTxt.uniqueOnSiteUrlCount} unique URLs`
  );
}

main();

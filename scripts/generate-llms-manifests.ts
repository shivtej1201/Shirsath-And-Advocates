/**
 * CLI generator for standalone `public/llms.txt` and `public/llms-full.txt` inspection/export.
 * Note: Production runtime serves `/llms.txt` and `/llms-full.txt` dynamically via `app/llms*.txt/route.ts`
 * using `getSiteUrl()` so current deployed origins and future custom domains stay synchronized automatically.
 *
 * Usage (explicit production origin required):
 *   NEXT_PUBLIC_SITE_URL=https://shirsath-and-advocates.vercel.app VERCEL_ENV=production npx tsx scripts/generate-llms-manifests.ts
 *   # or via installed jiti:
 *   NEXT_PUBLIC_SITE_URL=https://shirsath-and-advocates.vercel.app VERCEL_ENV=production node -e "import('jiti').then(m => m.createJiti(process.cwd() + '/package.json', { alias: { '@': process.cwd() } })('./scripts/generate-llms-manifests.ts'))"
 */
import { generateLlmsManifests } from '@/lib/seo/llms-manifests';

function main() {
  const result = generateLlmsManifests({ writeFiles: true });
  console.log(
    `origin=${result.origin} | llms.txt: ${result.stats.llmsTxt.bytes} bytes, ${result.stats.llmsTxt.uniqueOnSiteUrlCount} unique URLs | llms-full.txt: ${result.stats.llmsFullTxt.bytes} bytes, ${result.stats.llmsFullTxt.uniqueOnSiteUrlCount} unique URLs`
  );
}

main();

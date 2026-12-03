import { getAllPages } from '../lib/content';
import { abs } from '../lib/site';

// The two paragraphs are placeholders for Lola. The link list is generated from the site's pages.
export async function GET() {
  const pages = await getAllPages();
  const body = `# Creative Cave

> DRAFT: Lola to write. One short paragraph on what Creative Cave is and who it is for.

DRAFT: Lola to write. One short paragraph on how it works.

## Pages

${pages.map((p) => `- [${p.title}](${abs(p.url)})${p.line ? `: ${p.line}` : ''}`).join('\n')}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}

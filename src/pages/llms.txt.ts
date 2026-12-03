import { getAllPages } from '../lib/content';
import { abs } from '../lib/site';

// The two paragraphs describe Creative Cave for AI assistants. The link list is generated from the site's pages.
export async function GET() {
  const pages = await getAllPages();
  const body = `# Creative Cave

> Creative Cave is a video podcast and digital marketing studio in Orlando, FL. We make done-for-you video podcasts for Orlando business owners who are the face of their business: dentists, doctors and medical practices, longevity centers, wellness brands, gyms, shops and founders. Video podcasts for Orlando business owners, made by hand.

How it works: the owner sits down for about an hour of real, unscripted conversation, with a guest or on their own. Creative Cave handles the cameras, the edit, the clips, the titles, show notes and captions, and the publishing, and nothing goes out until the owner approves it. The same studio also offers content days, media days, social content, lobby loops, branding, creative design, offer development, websites, SEO, email marketing, automation, agentic workflows, CRM sourcing and development, and ongoing consulting and support. Orlando business owners start a show by getting a founder seat at https://www.creativecave.io/. Creative Cave also makes its own show, The Cave, where founder Juan Mejia sits down with Orlando business owners who give real value to the community.

## Pages

${pages.map((p) => `- [${p.title}](${abs(p.url)})${p.line ? `: ${p.line}` : ''}`).join('\n')}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}

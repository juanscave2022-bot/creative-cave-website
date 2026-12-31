import { getCollection } from 'astro:content';
import { getBrandPages } from './work';
import { ownerQuestionPages } from './owner-questions';

export const LANES = {
  content: { title: 'Content', line: 'Made in the room, made for the feed.' },
  brand: { title: 'Brand', line: 'How you look, sound and get found.' },
  systems: { title: 'Systems', line: 'The work that keeps running.' },
} as const;
export type LaneKey = keyof typeof LANES;

export const WORK_COLUMNS = [
  { key: 'podcast', title: 'Podcasts', line: 'Full shows, recorded as a real conversation.' },
  { key: 'social', title: 'Social content', line: 'Clips and posts cut for each platform.' },
  { key: 'bts', title: 'Behind the scenes', line: 'In the room and in the edit.' },
] as const;

const byOrder = (a: any, b: any) => a.data.order - b.data.order;
const showDrafts = import.meta.env.DEV;   // drafts are visible in `npm run dev` only, never in a build

const laneRank = { content: 0, brand: 1, systems: 2, ongoing: 3 } as const;
export async function getServices() { return (await getCollection('services')).sort((a, b) => laneRank[a.data.lane] - laneRank[b.data.lane] || a.data.order - b.data.order); }
export async function getLane(lane: string) { return (await getServices()).filter((s) => s.data.lane === lane); }
export async function getIndustries() { return (await getCollection('industries')).sort(byOrder); }
export async function getMenuIndustries() { return (await getIndustries()).filter((i) => i.data.inMenu); }
export async function getAreas() { return (await getCollection('areas')).sort(byOrder); }
export async function getEpisodes() { return (await getCollection('episodes')).filter((e) => showDrafts || !e.data.draft); }
export async function getGuides() { return (await getCollection('guides')).filter((g) => showDrafts || !g.data.draft); }

export async function getNiche(industry?: string) { return (await getCollection('niche')).filter((n) => !industry || n.data.industry === industry).sort(byOrder); }
export const nicheUrl = (industry: string, slug: string) => `/who-we-help/${industry}/${slug}/`;
export const serviceUrl = (id: string) => `/services/${id}/`;
export const industryUrl = (id: string) => `/who-we-help/${id}/`;
export const areaUrl = (id: string) => `/${id}/`;
export const episodeUrl = (id: string) => `/the-cave/${id}/`;
export const guideUrl = (id: string) => `/learn/${id}/`;

export type Item = { title: string; line: string; href: string; icon: string };
export type Column = { key: string; title: string; line: string; tone: 'navy' | 'white' | 'coral'; items: Item[]; empty?: string };
export type Menu = { id: string; label: string; size: 'wide' | 'small'; columns: Column[]; foot: Item[]; feature?: { title: string; line: string; href: string; image: string; alt: string } };

/** The five top-bar menus. Desktop panels and the mobile sheet both read this. */
export async function getMenus(): Promise<Menu[]> {
  const [services, industries, areas, work] = await Promise.all([getServices(), getMenuIndustries(), getAreas(), getBrandPages()]);
  const svc = (lane: string): Item[] => services.filter((s) => s.data.lane === lane).map((s) => ({ title: s.data.title, line: s.data.line, href: serviceUrl(s.id), icon: s.data.icon }));
  const tone = { content: 'navy', brand: 'white', systems: 'coral' } as const;
  return [
    {
      id: 'services', label: 'Services', size: 'wide',
      columns: (Object.keys(LANES) as LaneKey[]).map((k) => ({ key: k, title: LANES[k].title, line: LANES[k].line, tone: tone[k], items: svc(k) })),
      foot: svc('ongoing'),
      feature: { title: 'Start with a show.', line: services.find((s) => s.id === 'video-podcasts')!.data.line, href: serviceUrl('video-podcasts'), image: '/media/loop-podcast.jpg', alt: 'Two faceless characters talk across a round table with podcast microphones.' },
    },
    {
      id: 'work', label: 'Work', size: 'wide',
      columns: WORK_COLUMNS.map((c, i) => ({
        key: c.key, title: c.title, line: c.line, tone: (['navy', 'white', 'coral'] as const)[i],
// By industry, never by client name.
        items: industries.filter((i) => work.some((w) => w.data.industry === i.id && w.types.includes(c.key))).map((i) => ({ title: i.data.title, line: i.data.line, href: `/work/?industry=${i.id}#reel`, icon: i.data.icon })),
        empty: 'More work coming soon.',
      })),
      foot: [
        { title: 'All work', line: 'Everything we can show', href: '/work/', icon: 'i-grid' },
        { title: 'Behind the scenes', line: 'How the work gets made', href: '/work/#behind-the-scenes', icon: 'i-cam' },
        { title: 'Trusted by', line: 'The brands we work with', href: '/work/#trusted-by', icon: 'i-check' },
        { title: 'Request specific work', line: 'Tell us your industry', href: '/work/#request', icon: 'i-chat' },
      ],
    },
    {
      id: 'who', label: 'Who we help', size: 'wide',
      columns: [
        { key: 'industry', title: 'By industry', line: 'The kinds of businesses we know best.', tone: 'navy', items: industries.map((i) => ({ title: i.data.title, line: i.data.line, href: industryUrl(i.id), icon: i.data.icon })) },
      ],
      foot: [],
      feature: { title: 'Longevity centers', line: industries.find((i) => i.id === 'longevity-centers')!.data.line, href: industryUrl('longevity-centers'), image: '/media/m-lv-lobby.jpg', alt: 'The Creative Cave bear talks with two clinicians in white coats in the lobby of a longevity center.' },
    },
    {
      id: 'cities', label: 'Cities', size: 'small',
      columns: [{ key: 'area', title: 'Cities', line: 'The cities we work in.', tone: 'navy', items: areas.map((a) => ({ title: a.data.title, line: a.data.line, href: areaUrl(a.id), icon: 'i-search' })) }],
      foot: [],
    },
    {
      id: 'learn', label: 'Learn', size: 'small',
      columns: [{ key: 'learn', title: 'Learn', line: 'Plain answers from the studio.', tone: 'white', items: [
        { title: 'Guides', line: 'How-tos from the studio', href: '/learn/', icon: 'i-brush' },
        { title: 'FAQ', line: 'The questions we hear most', href: '/faq/', icon: 'i-chat' },
        { title: 'Everything you need to know', line: 'Straight answers to what Orlando owners ask us', href: '/learn/everything-you-need-to-know/', icon: 'i-check' },
        { title: 'Glossary', line: 'The words we use, in plain English', href: '/glossary/', icon: 'i-search' },
      ] }],
      foot: [],
    },
  ];
}

export type PageRef = { url: string; title: string; line: string };
/** Every indexable page, for the sitemap and llms.txt. */
export async function getAllPages(): Promise<PageRef[]> {
  const [services, industries, areas, work, episodes, guides, niche] = await Promise.all([getServices(), getIndustries(), getAreas(), Promise.resolve([]), getCollection('episodes'), getCollection('guides'), getNiche()]);
  return [
    { url: '/', title: 'Creative Cave', line: 'Video podcasts for Orlando business owners, and the studio behind them.' },
    { url: '/services/', title: 'Services', line: 'Content, brand and systems under one roof.' },
    ...services.map((s) => ({ url: serviceUrl(s.id), title: s.data.title, line: s.data.line })),
    { url: '/orlando/video-content/', title: 'Video content in Orlando', line: 'A video content studio for Orlando businesses: reels, video podcasts, testimonials and brand videos, filmed and edited for you' },
    { url: '/orlando/social-media-videos/', title: 'Social media videos in Orlando', line: 'Who can create videos for your social media in Orlando: reels, TikToks, Shorts and LinkedIn videos, planned, filmed, edited and captioned for you' },
    { url: '/orlando/digital-marketing-agency/', title: 'Digital marketing agency in Orlando', line: 'One Orlando team for video, social media, SEO, websites, branding, email and automation' },
    { url: '/orlando/content-agency/', title: 'Content agency in Orlando', line: 'Content creation for Orlando businesses: video podcasts, social media content, content days and media days' },
    { url: '/services/on-location-video-podcasts/', title: 'On-location video podcasts', line: 'Recorded at your office, clinic, shop or home in Orlando and Central Florida' },
    { url: '/work/', title: 'Work', line: 'Video podcasts and social content, sorted by industry.' },
    { url: '/who-we-help/', title: 'Who we help', line: 'The industries Creative Cave works with.' },
    ...industries.map((i) => ({ url: industryUrl(i.id), title: i.data.title, line: i.data.line })),
    ...niche.map((n) => ({ url: nicheUrl(n.data.industry, n.data.focus), title: `${n.data.title} ${n.data.em}`.replace(/\.$/, ""), line: n.data.line })),
    ...areas.map((a) => ({ url: areaUrl(a.id), title: a.data.title, line: a.data.line })),
    { url: '/learn/', title: 'Learn', line: 'Guides from the studio.' },
    ...guides.filter((g) => !g.data.draft).map((g) => ({ url: guideUrl(g.id), title: g.data.title, line: g.data.line })),
    { url: '/faq/', title: 'FAQ', line: 'The questions we hear most.' },
    ...ownerQuestionPages(),
    { url: '/glossary/', title: 'Glossary', line: 'The words we use, in plain English.' },
  ];
}

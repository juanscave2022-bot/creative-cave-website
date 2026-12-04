import { getCollection } from 'astro:content';
import { getBrandPages, getClearedBrands, brandUrl } from './work';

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
export async function getAreas() { return (await getCollection('areas')).sort(byOrder); }
export async function getEpisodes() { return (await getCollection('episodes')).filter((e) => showDrafts || !e.data.draft); }
export async function getGuides() { return (await getCollection('guides')).filter((g) => showDrafts || !g.data.draft); }

export const serviceUrl = (id: string) => `/services/${id}/`;
export const industryUrl = (id: string) => `/who-we-help/${id}/`;
export const areaUrl = (id: string) => (id === 'orlando' ? '/orlando/' : `/orlando/${id}/`);
export const workUrl = brandUrl;
export const episodeUrl = (id: string) => `/the-cave/${id}/`;
export const guideUrl = (id: string) => `/learn/${id}/`;

export type Item = { title: string; line: string; href: string; icon: string };
export type Column = { key: string; title: string; line: string; tone: 'navy' | 'white' | 'coral'; items: Item[]; empty?: string };
export type Menu = { id: string; label: string; size: 'wide' | 'small'; columns: Column[]; foot: Item[]; feature?: { title: string; line: string; href: string; image: string; alt: string } };

/** The five top-bar menus. Desktop panels and the mobile sheet both read this. */
export async function getMenus(): Promise<Menu[]> {
  const [services, industries, areas, work] = await Promise.all([getServices(), getIndustries(), getAreas(), getBrandPages()]);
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
        // Six per column at most. The All work link below carries the rest.
        items: work.filter((w) => w.types.includes(c.key)).slice(0, 6).map((w) => ({ title: w.name, line: w.cleared ? w.countLine : 'NOT CLEARED', href: workUrl(w.id), icon: c.key === 'bts' ? 'i-cam' : 'i-play' })),
        empty: 'More work coming soon.',
      })),
      foot: [
        { title: 'All work', line: 'Everything we can show', href: '/work/', icon: 'i-grid' },
        { title: 'Behind the scenes', line: 'How the work gets made', href: '/work/#behind-the-scenes', icon: 'i-cam' },
        { title: 'Trusted by', line: 'Shared with permission', href: '/work/#trusted-by', icon: 'i-check' },
      ],
    },
    {
      id: 'who', label: 'Who we help', size: 'wide',
      columns: [
        { key: 'industry', title: 'By industry', line: 'The kinds of businesses we know best.', tone: 'navy', items: industries.map((i) => ({ title: i.data.title, line: i.data.line, href: industryUrl(i.id), icon: i.data.icon })) },
        { key: 'area', title: 'By area', line: 'Orlando and the neighborhoods around it.', tone: 'white', items: areas.map((a) => ({ title: a.data.title, line: a.data.line, href: areaUrl(a.id), icon: 'i-search' })) },
      ],
      foot: [],
      feature: { title: 'Longevity centers', line: industries.find((i) => i.id === 'longevity-centers')!.data.line, href: industryUrl('longevity-centers'), image: '/media/m-lobby.jpg', alt: 'The lobby of a longevity center, with a brand video looping on the wall screen.' },
    },
    {
      id: 'cave', label: 'The Cave', size: 'small',
      columns: [{ key: 'cave', title: 'The Cave', line: 'Our own show.', tone: 'navy', items: [
        { title: 'Episodes', line: 'Watch and read every conversation', href: '/the-cave/#episodes', icon: 'i-play' },
        { title: 'Guests', line: 'Orlando business owners, by invitation', href: '/the-cave/#guests', icon: 'i-chat' },
        { title: 'About the show', line: 'Hosted by Juan Mejia', href: '/the-cave/#about', icon: 'i-mic' },
      ] }],
      foot: [],
    },
    {
      id: 'learn', label: 'Learn', size: 'small',
      columns: [{ key: 'learn', title: 'Learn', line: 'Plain answers from the studio.', tone: 'white', items: [
        { title: 'Guides', line: 'How-tos from the studio', href: '/learn/', icon: 'i-brush' },
        { title: 'FAQ', line: 'The questions we hear most', href: '/faq/', icon: 'i-chat' },
        { title: 'Glossary', line: 'The words we use, in plain English', href: '/glossary/', icon: 'i-search' },
      ] }],
      foot: [],
    },
  ];
}

export type PageRef = { url: string; title: string; line: string };
/** Every indexable page, for the sitemap and llms.txt. */
export async function getAllPages(): Promise<PageRef[]> {
  const [services, industries, areas, work, episodes, guides] = await Promise.all([getServices(), getIndustries(), getAreas(), getClearedBrands(), getCollection('episodes'), getCollection('guides')]);
  return [
    { url: '/', title: 'Creative Cave', line: 'Video podcasts for Orlando business owners, and the studio behind them.' },
    { url: '/services/', title: 'Services', line: 'Content, brand and systems under one roof.' },
    ...services.map((s) => ({ url: serviceUrl(s.id), title: s.data.title, line: s.data.line })),
    { url: '/work/', title: 'Work', line: 'Video podcasts and social content, shared with permission.' },
    ...work.filter((w) => w.hasPage).map((w) => ({ url: workUrl(w.id), title: w.name, line: w.data.summary ?? '' })),
    { url: '/who-we-help/', title: 'Who we help', line: 'The industries Creative Cave works with.' },
    ...industries.map((i) => ({ url: industryUrl(i.id), title: i.data.title, line: i.data.line })),
    ...areas.map((a) => ({ url: areaUrl(a.id), title: a.id === 'orlando' ? 'Orlando' : `${a.data.title}, Orlando`, line: a.data.line })),
    { url: '/the-cave/', title: 'The Cave', line: 'Our own show, hosted by Juan Mejia.' },
    ...episodes.filter((e) => !e.data.draft).map((e) => ({ url: episodeUrl(e.id), title: e.data.title, line: e.data.summary })),
    { url: '/learn/', title: 'Learn', line: 'Guides from the studio.' },
    ...guides.filter((g) => !g.data.draft).map((g) => ({ url: guideUrl(g.id), title: g.data.title, line: g.data.line })),
    { url: '/faq/', title: 'FAQ', line: 'The questions we hear most.' },
    { url: '/glossary/', title: 'Glossary', line: 'The words we use, in plain English.' },
  ];
}

import { getCollection, type CollectionEntry } from 'astro:content';
import hosted from '../data/work-media.json';

// Work is shown by industry. A cleared brand's name appears in two places only: its logo on the logo wall,
// and in very small letters in the brief that shows when a clip is hovered. Person names stay off the page.
// THE GATE. Everything that shows client work reads it from here.
// A brand is cleared only with permission: true and a permissionDate.
// A piece shows only with released: true, and only when its brand is cleared.
// In `npm run dev` only, uncleared brands and unreleased pieces also come back, flagged
// NOT CLEARED or NOT RELEASED, as grey placeholders with no media. A build never sees them.
const DEV = import.meta.env.DEV;

export type PieceType = 'podcast' | 'social' | 'bts';
type Raw = CollectionEntry<'work'>;
export type Piece = Raw['data']['pieces'][number] & { label: string; brandId: string; industry: string | null; industryTitle: string; industryLine: string; client: string; icons: { icon: string; title: string }[]; cleared: boolean; flag: string; alt: string };
export type Brand = {
  id: string; name: string; data: Raw['data']; cleared: boolean;
  pieces: Piece[]; lead: Piece | null; types: PieceType[]; hasPage: boolean; countLine: string; peopleLine: string;
};

export const TYPE_LABEL: Record<PieceType, string> = { podcast: 'Podcasts', social: 'Social content', bts: 'Behind the scenes' };
// Clips live on the video host once the importer has written its address to src/data/work-media.json.
// With no address there, they are read from static/media/work as before.
const BASE = (hosted.base || '/media/work').replace(/\/$/, '');
const media = (brand: string, file: string | null) => (file ? `${BASE}/${brand}/${file}` : null);
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const and = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0] ?? '');

const KIND: Record<PieceType, string> = { podcast: 'podcast clip', social: 'social clip', bts: 'behind the scenes' };
type Ind = { title: string; line: string; icon: string };
type Svc = { title: string; icon: string };
const TYPE_ICON: Record<PieceType, Svc> = { podcast: { title: 'Video podcast', icon: 'i-mic' }, social: { title: 'Social content', icon: 'i-grid' }, bts: { title: 'Behind the scenes', icon: 'i-cam' } };
function shape(entry: Raw, inds: Map<string, Ind>, svcs: Map<string, Svc>): Brand | null {
  const d = entry.data;
  const cleared = d.permission === true && d.permissionDate !== null;
  if (!cleared && !DEV) return null;
  const ind = d.industry ? inds.get(d.industry) : undefined;
  const industryTitle = ind?.title || 'Client work';
  const brandIcons = d.services.map((s) => svcs.get(s)).filter((s): s is Svc => Boolean(s));
  const n = { podcast: 0, social: 0, bts: 0 };
  const pieces: Piece[] = d.pieces
    .filter((p) => DEV || (cleared && p.released === true))
    .map((p) => {
      n[p.type] += 1;
      const ok = cleared && p.released === true;
      const label = `${industryTitle}, ${KIND[p.type]}`;
      // The brief: the industry's own icon, then what we made for this brand. One of each icon, four at most.
      const icons = [...(ind ? [{ icon: ind.icon, title: ind.title }] : []), TYPE_ICON[p.type], ...brandIcons]
        .filter((x, i, all) => all.findIndex((y) => y.icon === x.icon) === i).slice(0, 4);
      return {
        ...p,
        // Uncleared and unreleased pieces never carry real media, even in dev.
        file: ok ? media(entry.id, p.file) : null,
        preview: ok ? media(entry.id, p.preview) : null,
        poster: ok ? media(entry.id, p.poster) : null,
        vtt: ok ? media(entry.id, p.vtt) : null,
        label, brandId: entry.id, industry: d.industry, industryTitle, industryLine: ind?.line ?? '', client: ok ? d.name : '', icons, cleared: ok, flag: ok ? '' : cleared ? 'NOT RELEASED' : 'NOT CLEARED',
        alt: `Still from a ${KIND[p.type]} for ${industryTitle.toLowerCase()}`,
      };
    });
  const of = (t: PieceType) => pieces.filter((p) => p.type === t);
  const types = (['podcast', 'social', 'bts'] as PieceType[]).filter((t) => of(t).length);
  const count = [
    of('podcast').length ? plural(of('podcast').length, 'episode', 'episodes') : '',
    of('social').length ? plural(of('social').length, 'clip', 'clips') : '',
    of('bts').length ? 'Behind the scenes' : '',
  ].filter(Boolean).join(' · ');
  return {
    id: entry.id, name: d.name, data: d, cleared, pieces,
    lead: of('podcast')[0] ?? of('social')[0] ?? of('bts')[0] ?? null,
    types, hasPage: pieces.length > 0, countLine: count,
    peopleLine: d.people.length ? `With ${and(d.people.map((p) => p.name))}` : '',
  };
}

/** Every brand that may render. Podcast brands first, then by order. */
export async function getBrands(): Promise<Brand[]> {
  const inds = new Map((await getCollection('industries')).map((i) => [i.id, { title: i.data.title, line: i.data.line, icon: i.data.icon }]));
  const svcs = new Map((await getCollection('services')).map((s) => [s.id, { title: s.data.title, icon: s.data.icon }]));
  const brands = (await getCollection('work')).map((e) => shape(e, inds, svcs)).filter((b): b is Brand => b !== null);
  const rank = (b: Brand) => (b.types.includes('podcast') ? 0 : 1);
  return brands.sort((a, b) => rank(a) - rank(b) || Number(b.data.featured) - Number(a.data.featured) || a.data.order - b.data.order);
}
/** Brands with at least one piece to show. */
export async function getBrandPages() { return (await getBrands()).filter((b) => b.hasPage); }
/** Cleared only, dev included. For the sitemap, llms.txt, structured data and published logos. */
export async function getClearedBrands() { return (await getBrands()).filter((b) => b.cleared); }
export const piecesOf = (brands: Brand[], type: PieceType) => brands.flatMap((b) => b.pieces.filter((p) => p.type === type));
/** Every piece, dealt out one brand at a time so no client's work sits in a block. */
export function mixed(brands: Brand[], type?: PieceType) {
  const lists = brands.map((b) => b.pieces.filter((p) => !type || p.type === type));
  const out: Piece[] = [];
  for (let i = 0; lists.some((l) => l[i]); i++) for (const l of lists) if (l[i]) out.push(l[i]);
  return out;
}

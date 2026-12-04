import { getCollection, type CollectionEntry } from 'astro:content';

// THE GATE. Everything that shows client work reads it from here.
// A brand is cleared only with permission: true and a permissionDate.
// A piece shows only with released: true, and only when its brand is cleared.
// In `npm run dev` only, uncleared brands also come back, flagged cleared: false,
// so the layout can be reviewed with grey placeholders. A build never sees them.
const DEV = import.meta.env.DEV;

export type PieceType = 'podcast' | 'social' | 'bts';
type Raw = CollectionEntry<'work'>;
export type Piece = Raw['data']['pieces'][number] & { label: string; brandId: string; brandName: string; cleared: boolean; alt: string };
export type Brand = {
  id: string; name: string; data: Raw['data']; cleared: boolean;
  pieces: Piece[]; lead: Piece | null; types: PieceType[]; hasPage: boolean; countLine: string; peopleLine: string;
};

export const TYPE_LABEL: Record<PieceType, string> = { podcast: 'Podcasts', social: 'Social content', bts: 'Behind the scenes' };
const media = (brand: string, file: string | null) => (file ? `/media/work/${brand}/${file}` : null);
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const and = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0] ?? '');

function shape(entry: Raw): Brand | null {
  const d = entry.data;
  const cleared = d.permission === true && d.permissionDate !== null;
  if (!cleared && !DEV) return null;
  const person = d.people[0]?.name;
  const n = { podcast: 0, social: 0, bts: 0 };
  const pieces: Piece[] = d.pieces
    .filter((p) => (cleared ? p.released === true : true))
    .map((p) => {
      n[p.type] += 1;
      const fallback = p.type === 'podcast' ? `${d.name}, episode ${n.podcast}` : p.type === 'social' ? `${d.name}, clip ${n.social}` : `${d.name}, behind the scenes ${n.bts}`;
      return {
        ...p,
        // Uncleared pieces never carry real media, even in dev.
        file: cleared ? media(entry.id, p.file) : null,
        preview: cleared ? media(entry.id, p.preview) : null,
        poster: cleared ? media(entry.id, p.poster) : null,
        vtt: cleared ? media(entry.id, p.vtt) : null,
        label: p.title ?? fallback, brandId: entry.id, brandName: d.name, cleared,
        alt: person ? `${person} on camera for ${d.name}` : `Still from a ${d.name} clip`,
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
  const brands = (await getCollection('work')).map(shape).filter((b): b is Brand => b !== null);
  const rank = (b: Brand) => (b.types.includes('podcast') ? 0 : 1);
  return brands.sort((a, b) => rank(a) - rank(b) || Number(b.data.featured) - Number(a.data.featured) || a.data.order - b.data.order);
}
/** Brands with at least one piece: these get a card and a page. */
export async function getBrandPages() { return (await getBrands()).filter((b) => b.hasPage); }
/** Cleared only, dev included. For the sitemap, llms.txt, structured data and published logos. */
export async function getClearedBrands() { return (await getBrands()).filter((b) => b.cleared); }
export const piecesOf = (brands: Brand[], type: PieceType) => brands.flatMap((b) => b.pieces.filter((p) => p.type === type));
export const brandUrl = (id: string) => `/work/${id}/`;

/** The meta description until Lola writes the brand's own summary. */
export function brandDescription(b: Brand) {
  if (b.data.summary) return b.data.summary;
  const pod = b.types.includes('podcast'), soc = b.types.includes('social');
  if (pod && !soc) return `A video podcast Creative Cave made with ${b.name}, shared with permission.`;
  if (soc && !pod) return `Social content Creative Cave made with ${b.name}, shared with permission.`;
  return `Video podcast and social content Creative Cave made with ${b.name}, shared with permission.`;
}

import base from '../data/schema-base.json';
import { SITE, abs, isDraft, INSTAGRAM } from './site';

export type Crumb = { name: string; url: string };
export type Qa = { q: string; a: string };
const strip = (html: string) => html.replace(/<[^>]+>/g, '');

export const ORG_ID = SITE + '/#org';
export const PERSON_ID = SITE + '/#juan-mejia';
export const SERVICE_ID = SITE + '/#studio';

/** Nodes that go on every page. */
export function siteGraph(areas: string[]) {
  return [
    ...base,
    {
      '@type': 'ProfessionalService', '@id': SERVICE_ID, name: 'Creative Cave', alternateName: 'Creative Cave Orlando', url: SITE + '/',
      image: abs('/og-image-2026-11b.png'), parentOrganization: { '@id': ORG_ID },
      address: { '@type': 'PostalAddress', addressLocality: 'Orlando', addressRegion: 'FL', addressCountry: 'US' },
      areaServed: areas.map((name) => ({ '@type': 'City', name: `${name}, ${name === 'Austin' ? 'TX' : 'FL'}` })), sameAs: [INSTAGRAM],
    },
    { '@type': 'Person', '@id': PERSON_ID, name: 'Juan Mejia', jobTitle: 'Founder', worksFor: { '@id': ORG_ID } },
  ];
}
export function breadcrumbNode(path: string, crumbs: Crumb[]) {
  return { '@type': 'BreadcrumbList', '@id': abs(path) + '#breadcrumb', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: abs(c.url) })) };
}
/** FAQPage only for real answers. Draft placeholders never reach structured data. */
export function faqNode(path: string, faq: Qa[]) {
  const real = faq.filter((f) => !isDraft(f.q) && !isDraft(f.a));
  if (!real.length) return null;
  return { '@type': 'FAQPage', '@id': abs(path) + '#faq', mainEntity: real.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: strip(f.a) } })) };
}
/** One VideoObject per piece that really has a file, a poster and an upload date. */
export function videoNode(path: string, p: { id: string; label: string; file: string | null; poster: string | null; uploadDate: Date | null; duration: string | null }, description: string) {
  if (!p.file || !p.poster || !p.uploadDate) return null;
  return { '@type': 'VideoObject', '@id': abs(path) + '#' + p.id, name: p.label, description, thumbnailUrl: abs(p.poster), contentUrl: abs(p.file), uploadDate: p.uploadDate.toISOString(), ...(p.duration ? { duration: p.duration } : {}), publisher: { '@id': ORG_ID } };
}
export function serviceNode(path: string, name: string, description: string, areas: string[]) {
  return { '@type': 'Service', '@id': abs(path) + '#service', name, serviceType: name, description, url: abs(path), provider: { '@id': SERVICE_ID }, areaServed: areas.map((a) => ({ '@type': 'City', name: `${a}, ${a === 'Austin' ? 'TX' : 'FL'}` })) };
}

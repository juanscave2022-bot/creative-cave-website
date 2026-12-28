import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const md = (dir: string) => glob({ pattern: '**/*.md', base: `./src/content/${dir}` });
const faq = z.array(z.object({ q: z.string(), a: z.string() })).default([]);

export const collections = {
  services: defineCollection({
    loader: md('services'),
    schema: z.object({
      title: z.string(),
      line: z.string(),
      lane: z.enum(['content', 'brand', 'systems', 'ongoing']),
      icon: z.string(),
      order: z.number(),
      art: z.string(),
      artMotion: z.boolean().default(false),
      lede: z.string().optional(),
      description: z.string().optional(),
      related: z.array(z.string()).default([]),
      industries: z.array(z.string()).default([]),
      faq,
    }),
  }),
  industries: defineCollection({
    loader: md('industries'),
    schema: z.object({
      title: z.string(),
      line: z.string(),
      icon: z.string(),
      order: z.number(),
      art: z.string().optional(),
      // Extra page media: file names in static/media without the extension. motion: true when a matching .mp4 loop exists.
      gallery: z.array(z.object({ art: z.string(), alt: z.string(), motion: z.boolean().default(false) })).default([]),
      lede: z.string().optional(),
      description: z.string().optional(),
      services: z.array(z.string()).default([]),
      // false keeps the industry out of the menus, the footer and the Work page. Its own pages, lists and the sitemap still show it.
      inMenu: z.boolean().default(true),
      // Borrow another industry's cleared work when this one has none of its own. The heading names the industry it came from.
      workFrom: z.string().optional(),
      // Or show one cleared brand's work, when that brand also belongs to this industry. An id from src/content/work.
      workBrand: z.string().optional(),
      // Optional search wording for the page title and main heading. Falls back to the shared pattern.
      seoTitle: z.string().optional(),
      h1: z.string().optional(),
      h1Em: z.string().optional(),
      faq,
    }),
  }),
  // One page per industry and service pair, at /who-we-help/<industry>/<slug>/. Builder drafts until Lola reviews.
  niche: defineCollection({
    loader: md('niche'),
    schema: z.object({
      industry: z.string(),                 // an id from src/content/industries
      focus: z.string(),                    // last part of the address. Not named slug: Astro would use that as the entry id and same-named pages would collide.
      order: z.number(),
      crumb: z.string(),
      icon: z.string(),
      title: z.string(),                    // main heading, first half
      em: z.string(),                       // main heading, lighter second half
      seoTitle: z.string(),
      line: z.string(),                     // one line for lists and the sitemap
      lede: z.string(),
      description: z.string(),
      art: z.string(),
      artMotion: z.boolean().default(false),
      artAlt: z.string().optional(),
      points: z.array(z.string()).default([]),
      services: z.array(z.string()).default([]),
      workType: z.enum(['podcast', 'social']).optional(),
      faq,
    }),
  }),
  areas: defineCollection({
    loader: md('areas'),
    schema: z.object({
      title: z.string(),
      line: z.string(),
      order: z.number(),
      lede: z.string().optional(),
      description: z.string().optional(),
      faq,
    }),
  }),
  // One file per brand. A brand renders only with permission: true and a permissionDate.
  // A piece renders only with released: true (everyone on camera signed, patients included).
  // The gate itself lives in src/lib/work.ts. Never put Frame.io or Instagram links here.
  work: defineCollection({
    loader: md('work'),
    schema: z.object({
      name: z.string(),
      people: z.array(z.object({ name: z.string(), role: z.string().optional() })).default([]),
      industry: z.string().nullable().default(null),      // an id from src/content/industries
      services: z.array(z.string()).default([]),          // ids from src/content/services
      logo: z.string().nullable().default(null),          // file name inside /logos at the repo root
      permission: z.boolean().default(false),
      permissionDate: z.coerce.date().nullable().default(null),
      featured: z.boolean().default(false),
      order: z.number().default(99),
      summary: z.string().nullable().default(null),       // Lola writes it once permission is on file
      faq,
      pieces: z.array(z.object({
        id: z.string(),
        type: z.enum(['podcast', 'social', 'bts']),
        title: z.string().nullable().default(null),
        file: z.string().nullable().default(null),        // path under /media/work/<brand>/
        preview: z.string().nullable().default(null),     // the 6 second silent loop
        poster: z.string().nullable().default(null),
        aspect: z.enum(['9:16', '16:9', '1:1']).default('9:16'),
        duration: z.string().nullable().default(null),    // ISO 8601, for example PT2M30S
        uploadDate: z.coerce.date().nullable().default(null),
        captions: z.enum(['burned', 'vtt']).default('burned'),
        vtt: z.string().nullable().default(null),
        released: z.boolean().default(false),
      })).default([]),
    }),
  }),
  episodes: defineCollection({
    loader: md('episodes'),
    schema: z.object({
      title: z.string(),
      number: z.number().optional(),
      date: z.coerce.date().optional(),
      guest: z.string().optional(),
      guestRole: z.string().optional(),
      summary: z.string(),
      duration: z.string().optional(),
      videoUrl: z.string().optional(),
      audioUrl: z.string().optional(),
      thumbnail: z.string().optional(),
      chapters: z.array(z.object({ time: z.string(), title: z.string() })).default([]),
      draft: z.boolean().default(false),
      faq,
    }),
  }),
  guides: defineCollection({
    loader: md('guides'),
    schema: z.object({
      title: z.string(),
      line: z.string(),
      date: z.coerce.date().optional(),
      draft: z.boolean().default(false),
      industry: z.string().optional(),      // an id from src/content/industries, to list the guide on that page
      seoTitle: z.string().optional(),      // optional search wording for the page title. The main heading stays as title.
      faq,
    }),
  }),
};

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
      lede: z.string().optional(),
      description: z.string().optional(),
      services: z.array(z.string()).default([]),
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
  // Only entries with permission: true render anywhere: menus, pages, sitemap, schema.
  work: defineCollection({
    loader: md('work'),
    schema: z.object({
      name: z.string(),
      category: z.enum(['podcast', 'social', 'automation', 'media-day']).nullable().default(null),
      logo: z.string(),            // file name inside /logos at the repo root. Published only once permission is true.
      permission: z.boolean().default(false),
      permissionDate: z.coerce.date().nullable().default(null),
      summary: z.string().nullable().default(null),
      links: z.array(z.object({ label: z.string(), url: z.string() })).nullable().default([]),
      faq,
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
      faq,
    }),
  }),
};

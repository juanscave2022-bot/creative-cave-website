export const SITE = 'https://www.creativecave.io';
export const NAME = 'Creative Cave';
export const OG_IMAGE = '/og-image-2026-11b.png';
export const INSTAGRAM = 'https://www.instagram.com/creativecave.io/';
export const LINKEDIN = 'https://www.linkedin.com/company/105533040';
export const DRAFT = 'DRAFT: Lola to write.';
export const abs = (path: string) => SITE + path;
export const isDraft = (text?: string | null) => !text || text.trim().startsWith('DRAFT');

import { defineConfig } from 'astro/config';

// Static site. Source assets live in static/ and the build lands in public/,
// because the Vercel project uses the "Other" preset, which serves public/ after `npm run build`.
export default defineConfig({
  site: 'https://www.creativecave.io',
  trailingSlash: 'always',
  publicDir: './static',
  outDir: './public',
  build: { format: 'directory', inlineStylesheets: 'always' },   // one less blocking request per page
  devToolbar: { enabled: false },
});

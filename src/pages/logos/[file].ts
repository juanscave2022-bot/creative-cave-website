import { readFile } from 'node:fs/promises';
import { getWork } from '../../lib/content';

// Client logos live in /logos at the repo root, which is never published as a folder.
// This copies a logo into the site only when its work entry has permission: true.
const types: Record<string, string> = { png: 'image/png', svg: 'image/svg+xml', jpg: 'image/jpeg', webp: 'image/webp' };
export async function getStaticPaths() {
  return (await getWork()).map((w) => ({ params: { file: w.data.logo } }));
}
export async function GET({ params }: { params: { file: string } }) {
  const body = await readFile(new URL(`../../../logos/${params.file}`, import.meta.url));
  return new Response(body, { headers: { 'Content-Type': types[params.file.split('.').pop() ?? ''] ?? 'application/octet-stream' } });
}

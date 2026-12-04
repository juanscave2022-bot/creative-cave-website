import { readFile } from 'node:fs/promises';
import { getClearedBrands } from '../../lib/work';

// Client logos live in /logos at the repo root, which is never published as a folder.
// This copies a logo into the site only when its brand is cleared (permission: true and a permissionDate).
const types: Record<string, string> = { png: 'image/png', svg: 'image/svg+xml', jpg: 'image/jpeg', webp: 'image/webp' };
export async function getStaticPaths() {
  return (await getClearedBrands()).filter((b) => b.data.logo).map((b) => ({ params: { file: b.data.logo as string } }));
}
export async function GET({ params }: { params: { file: string } }) {
  const body = await readFile(new URL(`../../../logos/${params.file}`, import.meta.url));
  return new Response(body, { headers: { 'Content-Type': types[params.file.split('.').pop() ?? ''] ?? 'application/octet-stream' } });
}

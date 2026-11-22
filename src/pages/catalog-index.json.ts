import type { APIRoute } from 'astro';
import { toPublicCatalog } from '../data/registry';

export const GET: APIRoute = async () => {
  const catalog = toPublicCatalog();

  return new Response(JSON.stringify(catalog, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};

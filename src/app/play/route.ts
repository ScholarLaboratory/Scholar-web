import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pilot } from './service';

// Serve the same guest client on Scholar's origin. Invitations always use
// the public guest URL so classmates can enter without a Cloud account.
export async function GET() {
  const page = await readFile(join(process.cwd(), 'guest', 'dist', 'guest.html'), 'utf8');
  const html = page
    .replace('<body>', '<body data-endpoint="/play/api" data-share="' + pilot + '">')
    .replace('<footer>', '<footer><a href="/">Back to Scholar</a> · ');
  return new Response(html, { headers: {
    'Content-Type': 'text/html; charset=utf-8',
    'Referrer-Policy': 'no-referrer',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  } });
}

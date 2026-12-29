import { cookies } from 'next/headers';
import { apiBaseUrl, SESSION_COOKIE } from '@/lib/auth';

export async function POST(request: Request) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || request.headers.get('origin') !== new URL(request.url).origin)
    return Response.json({ message: 'Sign in again.' }, { status: 403 });
  const { action, id, data } = await request.json();
  const routes: Record<string, [string, string]> = {
    post: ['club', 'POST'],
    draft: ['club/draft', 'POST'],
    subject: ['subjects', 'POST'],
    topic: ['topics', 'POST'],
    profile: ['users/me', 'PATCH'],
    follow: ['users/' + id + '/follow', 'POST'],
    unfollow: ['users/' + id + '/follow', 'DELETE'],
    review: ['club/' + id + '/review', 'POST'],
    rate: ['club/' + id + '/rate', 'POST'],
  };
  if (
    !Object.hasOwn(routes, action) ||
    (['follow', 'unfollow', 'rate', 'review'].includes(action) && !/^[a-f0-9-]{36}$/i.test(id))
  )
    return Response.json({ message: 'Invalid action.' }, { status: 400 });
  const [path, method] = routes[action];
  try {
    const r = await fetch(apiBaseUrl() + '/' + path, {
      method,
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return Response.json(await r.json(), { status: r.status });
  } catch {
    return Response.json({ message: 'Service unavailable. Please retry.' }, { status: 502 });
  }
}

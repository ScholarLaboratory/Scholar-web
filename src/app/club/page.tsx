import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { apiBaseUrl, SESSION_COOKIE, getCurrentUser } from '@/lib/auth';
import { getSubjects } from '@/lib/learning';
import { Studio, Entry, type Feed } from './studio';

export default async function Club({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  if (!(await getCurrentUser())) redirect('/login');
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const view = (await searchParams).view || 'all';
  const [subjects, feed] = await Promise.all([
    getSubjects(),
    fetch(apiBaseUrl() + '/club?view=' + encodeURIComponent(view), {
      headers: { Authorization: 'Bearer ' + token },
      cache: 'no-store',
    })
      .then(async (r) => (r.ok ? ((await r.json()) as Feed) : null))
      .catch(() => null),
  ]);
  const tabs = ['all', 'following', 'mine', ...(feed?.canReview ? ['review'] : [])];
  return (
    <main className="club mx-auto max-w-3xl space-y-5 px-4 py-8">
      <Link href="/dashboard">← Dashboard</Link>
    <a className="chip" href="/play#studio">Guest question studio · Choose class and subject</a>
      <header className="burst">
        <p>Scholar community</p>
        <h1>Study club</h1>
        <span>Share a breakthrough, ask a study question or build a quiz for your classmates.</span>
      </header>
      <Studio subjects={subjects.data ?? []} moderator={!!feed?.canReview} />
      <nav className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <Link
            key={tab}
            className="chip capitalize"
            aria-current={view === tab ? 'page' : undefined}
            href={'/club?view=' + tab}
          >
            {tab}
          </Link>
        ))}
      </nav>
      {!feed ? (
        <p role="alert">Couldn’t load posts. Please retry.</p>
      ) : !feed.entries.length ? (
        <p className="panel">No posts here yet.</p>
      ) : (
        feed.entries.map((entry) => <Entry key={entry.id} entry={entry} moderator={feed.canReview} />)
      )}
    </main>
  );
}

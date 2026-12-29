import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { Trophy } from 'lucide-react';
import { apiBaseUrl, getCurrentUser, SESSION_COOKIE } from '@/lib/auth';
import { Standings, type Standing } from '@/components/standings';

type Entry = Pick<Standing, 'rank' | 'user'> & {
  totalXp: number; correctAnswers: number; completedQuizzes: number;
};

export default async function Leaderboard({ searchParams }: { searchParams: Promise<{ period?: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  const weekly = (await searchParams).period !== 'all';
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  let entries: Entry[] | null = null;
  try {
    const response = await fetch(`${apiBaseUrl()}/quizzes/leaderboard?period=${weekly ? 'week' : 'all'}`, {
      headers: { Authorization: `Bearer ${token}` }, cache: 'no-store',
    });
    if (response.ok) entries = await response.json();
  } catch { entries = null; }
  const me = entries?.find(e => e.user.id === user.id);
  const ahead = entries?.findLast(e => e.totalXp > (me?.totalXp ?? 0));
  return <main className="mx-auto max-w-3xl px-4 py-9">
    <Link className="font-bold text-indigo-700" href="/dashboard">← Dashboard</Link>
    <a className="ml-4 chip" href="/play#board">Guest rankings by class</a>
    <header className="relative mt-6 overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-indigo-800 to-violet-600 p-7 text-white">
      <Trophy className="absolute -right-5 -top-4 rotate-12 text-white/10" size={188}/>
      <p className="text-xs font-bold uppercase tracking-widest text-amber-200">Scholar · Top 20</p>
      <h1 className="my-3 text-4xl font-black">Leaderboard</h1>
      <p className="relative text-indigo-100">Each correct answer earns 10 XP when you finish a quiz. Equal XP shares a rank.</p>
      <Link href="/subjects" className="relative mt-6 inline-block rounded-xl bg-amber-300 px-5 py-3 font-bold text-indigo-950">Practice a topic →</Link>
    </header>
    <nav className="my-5 flex rounded-2xl bg-stone-200 p-1">
      {['This week','All time'].map((label,i) => <Link key={label} href={i ? '/leaderboard?period=all' : '/leaderboard'} aria-current={weekly === !i ? 'page' : undefined} className="flex-1 rounded-xl py-3 text-center font-bold aria-[current=page]:bg-white aria-[current=page]:text-indigo-700">{label}</Link>)}
    </nav>
    {weekly && <p className="text-sm text-stone-600">A new round starts every Monday at 00:00 UTC.</p>}
    {entries === null ? <p role="alert">Rankings unavailable. <Link href="/leaderboard" className="underline">Try again</Link></p> :
      !entries.length ? <p className="mt-6">The board is open. Finish a quiz to take the first spot!</p> :
      <>
        {me && <p className="mt-4 rounded-xl bg-indigo-100 p-4 font-semibold text-indigo-900">You’re #{me.rank}. {ahead ? `${ahead.totalXp - me.totalXp} XP to match #${ahead.rank}.` : 'You’re leading the board!'}</p>}
        <Standings viewer={user.id} rows={entries.map(e => ({...e, value: e.totalXp.toLocaleString()+' XP', detail: e.correctAnswers+' correct · '+e.completedQuizzes+(e.completedQuizzes === 1 ? ' quiz' : ' quizzes')}))}/>
      </>}
  </main>;
}

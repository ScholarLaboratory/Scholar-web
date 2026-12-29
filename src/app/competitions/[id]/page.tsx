import {Kickoff} from '@/components/kickoff';
import { Standings } from '@/components/standings';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect, notFound } from 'next/navigation';
import { apiBaseUrl, getCurrentUser, SESSION_COOKIE } from '@/lib/auth';
import { CompetitionActions } from '@/components/competition-actions';
import { CompetitionCountdown } from '@/components/competition-countdown';
import { CompetitionLiveRefresh } from '@/components/competition-live-refresh';

type Competition = {serverNow:string;division:string; id: string; title: string; status: string; facilitatorId: string; questionCount: number; durationSeconds: number; scheduledAt: string | null; startsAt: string | null; endsAt: string | null; participants: { userId: string }[] };
type Ranking = { rank: number; user: { id: string; username: string }; score: number; total: number };
type Leaderboard = { status: string; rankings: Ranking[]; finished: number; submitted: boolean; teams: { name: string; size: number; accuracy: number | null; mine: boolean }[] };
export default async function CompetitionDetail({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const headers = { Authorization: `Bearer ${token}` };
  let competition: Competition;
  let leaderboard: Leaderboard | null = null;
  let quizId: string | null = null;
  try {
    const response = await fetch(`${apiBaseUrl()}/competitions/${id}`, { headers, cache: 'no-store' });
    if (response.status === 403 || response.status === 404) notFound();
    if (!response.ok) throw new Error('Unable to load competition.');
    competition = await response.json() as Competition;
    const [rankResponse, quizResponse] = await Promise.all([
      fetch(`${apiBaseUrl()}/competitions/${id}/leaderboard`, { headers, cache: 'no-store' }),
      fetch(`${apiBaseUrl()}/competitions/${id}/my-quiz`, { headers, cache: 'no-store' }),
    ]);
    if (rankResponse.ok) leaderboard = await rankResponse.json() as Leaderboard;
    if (quizResponse.ok) { const q = await quizResponse.json() as { quizSessionId: string | null }; quizId = q.quizSessionId; }
  } catch { return <main className="mx-auto max-w-3xl p-8"><p role="alert">Competition service unavailable. Please try again.</p></main>; }
  const organizer = competition.facilitatorId === user.id;
  const joined = competition.participants.some(p => p.userId === user.id);
  const teams = leaderboard?.teams ?? [];
  const best = Math.max(...teams.map(t => t.accuracy ?? -1));
  const tied = teams.filter(t => t.accuracy === best).length>1;
  const complete = leaderboard?.status === 'COMPLETED';
  return <main className="mx-auto max-w-4xl px-4 py-10">
    <CompetitionLiveRefresh fast={joined && !competition.startsAt} active={leaderboard?.status !== 'COMPLETED'} />
    <Link href="/competitions" className="text-sm font-semibold text-indigo-700">← Competitions</Link>
    <div className="mt-10 rounded-3xl border bg-white p-8">
      <p className="text-sm font-semibold uppercase tracking-widest text-indigo-700">{competition.division} cup · {competition.startsAt ? (complete ? 'Final results' : 'Live') : competition.status}</p>
      <h1 className="mt-3 text-3xl font-bold">{competition.title}</h1>
      <p className="mt-3 text-neutral-600">{competition.questionCount} questions · {competition.durationSeconds}s shared clock · {competition.participants.length} registered</p>
      {competition.scheduledAt && <p className="mt-2 text-sm text-neutral-500">Scheduled: {new Date(competition.scheduledAt).toLocaleString('en-GB', { timeZone: 'UTC' })} UTC</p>}
      {joined && <p className="mt-4 font-semibold text-indigo-700">You are registered.</p>}
      <CompetitionActions id={id} status={competition.status} organizer={organizer && !competition.startsAt} joined={joined}/>
      {competition.endsAt && leaderboard?.status === 'IN_PROGRESS' && <CompetitionCountdown endsAt={competition.endsAt} />}
      {quizId && competition.startsAt && leaderboard?.status === 'IN_PROGRESS' && !leaderboard.submitted && <Kickoff quiz={quizId} start={competition.startsAt} serverNow={competition.serverNow}/>}
      {competition.status === 'CLOSED' && !competition.startsAt && <p className="mt-5 text-sm text-neutral-600">Registration is closed. Waiting for the facilitator to start.</p>}
    </div>
    <section className="mt-6 rounded-3xl border bg-white p-5 sm:p-8">
      <h2 className="text-2xl font-bold">Leaderboard</h2>
      {!leaderboard ? <p role="alert">Rankings unavailable. Retrying shortly…</p> :
        !competition.startsAt ? <p className="mt-4">{competition.division==='OPEN'?'With four or more players, join order alternates between Comets and Orbits.':<>Your school or class becomes your team when you join and appears in the standings. <Link className="underline" href="/profile">Set your team</Link>.</>} Your score counts for both you and your team.</p> :
        <>
          {!complete && <div className="my-5" role="status">
            <p className="font-bold">{leaderboard.submitted && 'You’re done! '}{leaderboard.finished} of {competition.participants.length} finished</p>
            <progress className="my-2 h-3 w-full accent-indigo-600" aria-label="Players finished" max={competition.participants.length || 1} value={leaderboard.finished}/>
            <p className="text-sm text-stone-600">Scores unlock when everyone finishes or time runs out.</p>
          </div>}
          {!!teams.length && <>
            <div className="mt-5 grid grid-cols-2 gap-3">
              {teams.slice().sort((a,b)=>(b.accuracy??0)-(a.accuracy??0)).map((team,i) => <article key={team.name} className={'rounded-2xl p-4 text-white '+(i ? 'bg-teal-800' : 'bg-indigo-800')}>
                <h3 className="break-words text-lg font-bold">{team.name}</h3>
                <p className="text-sm">{team.size} players {team.mine && '· Your team'}</p>
                {team.accuracy !== null && <p className="mt-4 text-xl font-black">{+(team.accuracy*100).toFixed(2)}% {team.accuracy === best && <span className="block text-sm text-amber-200">{tied ? 'Draw' : 'Winners'}</span>}</p>}
              </article>)}
            </div>
            <p className="my-4 text-sm text-stone-600">Team accuracy counts correct answers across all players. Unanswered questions count as misses.</p>
          </>}
          {complete && <>
            <h3 className="mt-6 font-bold">Individual results · Equal scores share a rank</h3>
            <Standings viewer={user.id} rows={leaderboard.rankings.map(r => ({...r, value: r.score+'/'+r.total, detail: Math.round(100*r.score/r.total)+'% correct'}))}/>
            <Link className="mt-5 inline-block font-bold text-indigo-700" href="/leaderboard">See weekly XP rankings →</Link>
          </>}
        </>}
    </section>
  </main>;
}

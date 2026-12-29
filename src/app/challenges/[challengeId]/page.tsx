import {Kickoff} from '@/components/kickoff';
import {CompetitionLiveRefresh} from '@/components/competition-live-refresh';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect, notFound } from 'next/navigation';
import { apiBaseUrl, getCurrentUser, SESSION_COOKIE } from '@/lib/auth';
import { ChallengeActions } from '@/components/challenge-actions';

type Challenge = {serverNow:string;ready:boolean;submitted:boolean;durationSeconds:number; id: string; status: string; challengerId: string; opponentId: string; myQuizId: string | null; startsAt: string | null; endsAt: string | null; questionCount: number; challengerScore?: number; opponentScore?: number; winnerId?: string | null };
export default async function ChallengeDetail({ params }: { params: Promise<{ challengeId: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  const { challengeId } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(challengeId)) notFound();
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  let challenge: Challenge;
  try {
    const response = await fetch(`${apiBaseUrl()}/challenges/${challengeId}`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
    if (response.status === 403 || response.status === 404) notFound();
    if (!response.ok) throw new Error('Challenge unavailable');
    challenge = await response.json() as Challenge;
  } catch { return <main className="mx-auto max-w-3xl p-8">Unable to load this challenge. Please try again.</main>; }
  const started = Boolean(challenge.startsAt);
  const expired = challenge.status === 'COMPLETED';
  return <main className="mx-auto max-w-3xl px-6 py-12">
    <CompetitionLiveRefresh active={['ACTIVE','PENDING'].includes(challenge.status)} fast={!started}/>
    <Link href="/challenges"  className="text-sm font-semibold text-indigo-700">← All challenges</Link>
    <div className="mt-10 rounded-3xl border bg-white p-8">
      <p className="text-sm font-semibold uppercase tracking-widest text-indigo-700">1v1 challenge</p>
      <h1 className="mt-3 text-3xl font-bold">{challenge.status === 'COMPLETED' ? 'Challenge completed' : challenge.status === 'PENDING' ? 'Waiting for acceptance' : 'Challenge lobby'}</h1>
      <p className="mt-3 text-neutral-600">{challenge.questionCount} questions · {challenge.durationSeconds}s shared clock · Same questions in the same order</p>
      {challenge.status === 'COMPLETED' && <p className="mt-5 text-lg font-semibold">{challenge.winnerId === null ? 'Draw' : challenge.winnerId === user.id ? 'You won!' : 'Your opponent won.'} {challenge.challengerScore != null && challenge.opponentScore != null ? `(${challenge.challengerScore}–${challenge.opponentScore})` : ''}</p>}
      {challenge.status==='ACTIVE' && (challenge.submitted ? <p className="chip">Answers locked · Waiting for your opponent</p> :
        challenge.startsAt && challenge.myQuizId ? <Kickoff start={challenge.startsAt} serverNow={challenge.serverNow} quiz={challenge.myQuizId}/> :
        <p className="mt-5">{challenge.ready?'Ready! Waiting for your opponent…':'Choose “I’m ready” when you’re set. The round opens automatically once both players are ready.'}</p>)}
      {!started && !challenge.ready && !expired &&       <ChallengeActions id={challenge.id} status={challenge.status} isOpponent={challenge.opponentId === user.id} isParticipant={true}/>}
    </div>
  </main>;
}

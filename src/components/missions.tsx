import Link from 'next/link';
import { Flame, Target, Medal, Compass } from 'lucide-react';

type Topic = { id: string; name: string };
export type Result = {
  id: string;
  score: number;
  total: number;
  xpEarned: number;
  completedAt: string | null;
  questions?: { question: { topic: Topic } }[];
};

export function Missions({ results, xp }: { results: Result[]; xp: number }) {
  const date = (offset: number) => new Date(Date.now() - 86400000 * offset).toISOString().slice(0, 10);
  const days = new Set(results.map((r) => r.completedAt?.slice(0, 10)));
  let streak = 0;
  const start = days.has(date(0)) ? 0 : 1;
  while (days.has(date(streak + start))) streak++;
  const today = results.filter((r) => r.completedAt?.startsWith(date(0)));
  const correct = today.reduce((a, r) => a + r.score, 0);
  const topics = new Map<string, Topic & { hits: number; total: number }>();
  for (const r of results.slice(0, 20)) {
    const topic = r.questions?.[0]?.question.topic;
    if (!topic) continue;
    const stats = topics.get(topic.id) ?? { ...topic, hits: 0, total: 0 };
    stats.hits += r.score;
    stats.total += r.total;
    topics.set(topic.id, stats);
  }
  const focus = [...topics.values()]
    .filter((t) => t.hits < t.total)
    .sort((a, b) => a.hits / a.total - b.hits / b.total)[0];
  const leagues = ['Bronze', 'Silver', 'Gold', 'Scholar Elite'];
  const thresholds = [0, 250, 750, 1500];
  const tier = thresholds.findLastIndex((n) => xp >= n);
  const badges = [
    results.some((r) => r.score > 0) && 'First spark',
    results.some((r) => r.score === r.total && r.total >= 5) && 'Perfect five+',
    streak >= 3 && 'On fire',
    correct >= 5 && 'Daily ace',
  ];
  return (
    <section className="grid gap-4 md:grid-cols-3">
      <div className="panel space-y-3">
        <h2>
          <Medal />
          {leagues[tier]}
        </h2>
        <strong className="text-3xl">{xp} XP</strong>
        <progress
          aria-label="League progress"
          className="w-full accent-indigo-600"
          max={thresholds[tier + 1] ?? xp}
          value={xp}
        />
        <p>
          {tier === 3
            ? 'Highest league reached!'
            : thresholds[tier + 1] - xp + ' XP to ' + leagues[tier + 1]}
        </p>
      </div>
      <div className="panel space-y-3">
        <h2>
          <Target />
          Daily mission
        </h2>
        <p className="font-bold">
          {Math.min(5, correct)}/5 correct · {correct >= 5 ? 'Daily ace earned!' : 'Earn Daily ace'}
        </p>
        <div className="flex gap-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className={'h-3 flex-1 rounded-full ' + (i < correct ? 'bg-teal-500' : 'bg-slate-200')}
            />
          ))}
        </div>
        <p className="flex items-center gap-1">
          <Flame className="text-orange-500" />
          {streak} day streak · Resets at 00:00 UTC
        </p>
      </div>
      <Link className="panel space-y-3" href={focus ? '/topics/' + focus.id : '/subjects'}>
        <h2>
          <Compass />
          Next practice
        </h2>
        <p className="font-bold text-indigo-700">{focus?.name ?? 'Explore the library'} →</p>
        <p>
          {focus
            ? focus.hits +
              ' of ' +
              focus.total +
              ' correct. Revisit your lowest-scoring topic from the last 20 quizzes.'
            : 'Complete a quiz to track your accuracy by topic.'}
        </p>
      </Link>
      <div className="flex flex-wrap gap-2 md:col-span-3">
        {badges.map(
          (b) =>
            b && (
              <span className="chip" key={b}>
                ★ {b}
              </span>
            ),
        )}
      </div>
    </section>
  );
}

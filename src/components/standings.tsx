import { Crown, Medal } from 'lucide-react';

export type Standing = {
  rank: number;
  user: { id: string; username: string };
  value: string;
  detail: string;
};

export function Standings({ rows, viewer }: { rows: Standing[]; viewer: string }) {
  const colors = [
    'bg-amber-100 text-amber-900',
    'bg-slate-200 text-slate-800',
    'bg-orange-100 text-orange-900',
  ];
  const winners = rows.filter((r) => r.rank <= 3);
  return (
    <>
      {!!winners.length && (
        <div className="podium" aria-label="Podium">
          {[2, 1, 3].map((rank) => {
            const group = winners.filter((r) => r.rank === rank);
            if (!group.length) return null;
            return (
              <div key={rank} data-rank={rank}>
                <Crown className="mx-auto" size={rank === 1 ? 34 : 22} />
                {group.map((r) => (
                  <p key={r.user.id}>@{r.user.username}</p>
                ))}
                <small>{group[0].value}</small>
                <strong>#{rank}</strong>
              </div>
            );
          })}
        </div>
      )}
      <ol className="mt-5 space-y-2">
        {rows.map(({ rank, user, value, detail }) => {
          const mine = viewer === user.id;
          return (
            <li
              key={user.id}
              className={`flex items-center gap-3 rounded-2xl border p-3 sm:p-4 ${mine ? 'border-indigo-400 bg-indigo-50' : 'border-stone-100 bg-white'}`}
            >
              <span
                className={`flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl text-sm font-bold ${colors[rank - 1] || 'bg-stone-50'}`}
              >
                {rank === 1 ? <Crown size={17} /> : rank <= 3 && <Medal size={16} />}#{rank}
              </span>
              <div className="min-w-0 flex-1">
                <p className="break-all font-bold">
                  @{user.username} {mine && <span className="text-indigo-700">· You</span>}
                </p>
                <p className="text-xs text-stone-600 sm:text-sm">{detail}</p>
              </div>
              <strong className="tabular-nums text-indigo-800">{value}</strong>
            </li>
          );
        })}
      </ol>
    </>
  );
}

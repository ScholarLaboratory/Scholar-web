'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Papa from 'papaparse';
import type { Subject } from '@/lib/learning';
type Card = { prompt: string; options: string[]; correct: number; explanation: string };
type Item = {
  id: string;
  body: string;
  topic: { name: string };
  topicId: string;
  authorId: string;
  author: { username: string };
  count: number;
  stars?: number;
  votes: number;
  following: boolean;
  mine: boolean;
  status: string;
  cards?: Card[];
  difficulty: string;
};
export type Feed = { entries: Item[]; canReview: boolean };

function useAction() {
  const router = useRouter();
  const [message, set] = useState('');
  const [busy, wait] = useState(false);
  async function act(action: string, data: unknown = {}, id?: string, done?: (cards: Card[]) => void) {
    wait(true);
    set('');
    try {
      const r = await fetch('/api/club', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, data, id }),
      });
      const result = await r.json();
      if (!r.ok) throw Error([result.message].flat().join(' ') || 'Please try again.');
      if (done) done(result.cards);
      set(
        action === 'post'
          ? 'Sent for review. Track approval in Mine.'
          : action === 'draft'
            ? 'Check each answer and explanation before submitting.'
            : 'Saved.',
      );
      if (action !== 'draft') router.refresh();
    } catch (e) {
      set(String(e));
    } finally {
      wait(false);
    }
  }
  return {
    busy,
    act,
    set,
    notice: (
      <p className="text-sm font-bold text-indigo-800" role="status">
        {busy ? 'Working…' : message}
      </p>
    ),
  };
}

export function Studio({ subjects, moderator }: { subjects: Subject[]; moderator: boolean }) {
  const topics = subjects.flatMap((s) =>
    s.topics.map((t) => ({ ...t, label: s.name + ' · ' + t.name })),
  );
  const [topic, choose] = useState('');
  const topicId = topic || topics[0]?.id;
  const [difficulty, level] = useState('INTERMEDIATE');
  const [count, amount] = useState(5);
  const [cards, edit] = useState<Card[]>([]);
  const [body, write] = useState('');
  const { act, set, busy, notice } = useAction();
  function patch(i: number, change: Partial<Card>) {
    edit(cards.map((c, j) => (j === i ? { ...c, ...change } : c)));
  }
  async function load(file: File) {
    try {
      if (file.size > 100000) throw Error('Use a CSV smaller than 100 KB.');
      const { data, errors } = Papa.parse<string[]>(await file.text(), { skipEmptyLines: 'greedy' });
      if (
        errors.length ||
        data.shift()?.join(',') !== 'question,A,B,C,D,answer,explanation' ||
        !data.length ||
        data.length + cards.length > 20
      )
        throw Error('Use the sample headers and 1–20 questions.');
      const rows = data.map((row, i) => {
        const correct = 'ABCD'.indexOf(row[5]?.trim().toUpperCase());
        if (row.length !== 7 || row.some((v) => !v.trim()) || row[5].trim().length !== 1 || correct < 0)
          throw Error('Check CSV row ' + (i + 2) + '. Use A, B, C or D for the answer.');
        return { prompt: row[0], options: row.slice(1, 5), correct, explanation: row[6] };
      });
      edit([...cards, ...rows]);
      set('Imported. Check the answers below.');
    } catch (e) {
      set(String(e));
    }
  }
  return (
    <section className="panel space-y-4">
      {moderator && (
        <details>
          <summary>Manage subjects and topics</summary>
          <form
            className="my-3 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              act('subject', Object.fromEntries(new FormData(e.currentTarget)));
            }}
          >
            <input name="name" placeholder="Subject name" required />
            <button disabled={busy}>Add subject</button>
          </form>
          <form
            className="grid gap-2 sm:grid-cols-3"
            onSubmit={(e) => {
              e.preventDefault();
              act('topic', Object.fromEntries(new FormData(e.currentTarget)));
            }}
          >
            <select name="subjectId" required>
              {subjects.map((s) => (
                <option value={s.id} key={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <input name="name" placeholder="Topic name" required />
            <button disabled={busy}>Add topic</button>
          </form>
        </details>
      )}
      {!topics.length ? (
        <p>A facilitator needs to add a subject and topic first.</p>
      ) : (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            act('post', { topicId, body, cards, difficulty }, undefined, () => {
              edit([]);
              write('');
            });
          }}
        >
          <label>
            Study topic
            <select value={topicId} onChange={(e) => choose(e.target.value)}>
              {topics.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>
          <textarea
            value={body}
            onChange={(e) => write(e.target.value)}
            required
            minLength={8}
            maxLength={800}
            placeholder="What did you learn? Or introduce your question set…"
          />
          <p className="text-sm text-slate-600">
            Academics only. Keep contact details private. A facilitator reviews every submission.
          </p>
          <details open={cards.length > 0}>
            <summary>＋ Build a question set · {cards.length}/20</summary>
            <label>
              Team difficulty
              <select value={difficulty} onChange={(e) => level(e.target.value)}>
                {['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <div className="my-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={busy || cards.length >= 20}
                onClick={() =>
                  edit([
                    ...cards,
                    { prompt: '', options: ['', '', '', ''], correct: 0, explanation: '' },
                  ])
                }
              >
                Write a question
              </button>
              <a href="/questions.csv" download>
                Sample CSV ↓
              </a>
              <label>
                Import CSV
                <input
                  type="file"
                  accept=".csv"
                  disabled={busy}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) load(f);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
            {moderator ? (
              <div className="flex items-end gap-3">
                <label>
                  AI questions (1–10)
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={count}
                    onChange={(e) => amount(Number(e.target.value))}
                  />
                </label>
                <button
                  disabled={busy || count + cards.length > 20 || count < 1 || count > 10}
                  type="button"
                  onClick={() =>
                    act('draft', { topicId, difficulty, count }, undefined, (rows) =>
                      edit([...cards, ...rows]),
                    )
                  }
                >
                  ✦ Generate AI draft
                </button>
              </div>
            ) : (
              <p>Facilitators can also generate AI drafts for your team.</p>
            )}
            {cards.map((c, i) => (
              <fieldset key={i} className="my-5 space-y-3 rounded-2xl bg-indigo-50 p-4">
                <strong>Question {i + 1}</strong>
                <input
                  required
                  minLength={5}
                  maxLength={350}
                  placeholder="Question"
                  value={c.prompt}
                  onChange={(e) => patch(i, { prompt: e.target.value })}
                />
                <p>Select the correct answer</p>
                {c.options.map((opt, j) => (
                  <label key={j} className="flex items-center gap-3">
                    <input
                      type="radio"
                      name={'key' + i}
                      checked={c.correct === j}
                      onChange={() => patch(i, { correct: j })}
                    />
                    {'ABCD'[j]}
                    <input
                      required
                      maxLength={120}
                      value={opt}
                      onChange={(e) =>
                        patch(i, { options: c.options.map((v, k) => (j === k ? e.target.value : v)) })
                      }
                    />
                  </label>
                ))}
                <textarea
                  required
                  minLength={5}
                  maxLength={500}
                  placeholder="Explain the solution"
                  value={c.explanation}
                  onChange={(e) => patch(i, { explanation: e.target.value })}
                />
                <button type="button" onClick={() => edit(cards.filter((_, j) => j !== i))}>
                  Remove
                </button>
              </fieldset>
            ))}
          </details>
          <button disabled={busy} className="primary">
            Submit for review →
          </button>
        </form>
      )}
      {notice}
    </section>
  );
}

export function Entry({ entry: e, moderator }: { entry: Item; moderator: boolean }) {
  const { act, set, notice, busy } = useAction();
  const params = '?set=' + e.id + '&topic=' + e.topicId + '&count=' + e.count;
  async function share() {
    const text = e.topic.name + ' · ' + e.body;
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        set('Post text copied for sharing.');
      }
    } catch {
      set('Sharing cancelled or unavailable.');
    }
  }
  return (
    <article className="panel space-y-4 break-words">
      <div className="flex flex-wrap items-center gap-3">
        <strong>@{e.author.username}</strong>
        <span>{e.topic.name}</span>
        {!e.mine && e.status === 'APPROVED' && (
          <button
            disabled={busy}
            onClick={() => act(e.following ? 'unfollow' : 'follow', {}, e.authorId)}
          >
            {e.following ? 'Unfollow' : '+ Follow'}
          </button>
        )}
      </div>
      <p className="whitespace-pre-wrap">{e.body}</p>
      {!!e.count && (
        <p className="font-bold text-indigo-700">
          {e.count} questions · {e.difficulty} ·{' '}
          {e.votes ? '★ ' + e.stars?.toFixed(1) + ' (' + e.votes + ')' : 'Unrated'}
        </p>
      )}
      {e.cards?.map((c, i) => (
        <div className="rounded-xl bg-stone-50 p-3" key={i}>
          <strong>{c.prompt}</strong>
          {c.options.map((o, j) => (
            <p key={j}>
              {j === c.correct ? '✓ ' : '· '}
              {o}
            </p>
          ))}
          <p>{c.explanation}</p>
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        {e.status === 'APPROVED' ? (
          <>
            {!!e.count && (
              <>
                <Link className="chip" href={'/challenges/new' + params}>
                  Duel a friend
                </Link>
                {moderator && <Link href={'/competitions/new' + params}>Host event</Link>}
                {!e.mine && (
                  <select
                    className="max-w-32"
                    aria-label="Rate set"
                    disabled={busy}
                    defaultValue=""
                    onChange={(event) => act('rate', { stars: Number(event.target.value) }, e.id)}
                  >
                    <option disabled value="">
                      Rate set
                    </option>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        {'★'.repeat(n)}
                      </option>
                    ))}
                  </select>
                )}
              </>
            )}
            <button onClick={share}>Share text ↗</button>
          </>
        ) : e.cards ? (
          <>
            <p>Check academic relevance, accuracy and privacy before approving.</p>
            {['APPROVED', 'REJECTED'].map((status) => (
              <button key={status} disabled={busy} onClick={() => act('review', { status }, e.id)}>
                {status === 'APPROVED' ? 'Approve' : 'Reject'}
              </button>
            ))}
          </>
        ) : (
          e.status
        )}
      </div>
      {notice}
    </article>
  );
}

export function TeamProfile({ school, level }: { school?: string | null; level?: string | null }) {
  const { act, notice, busy } = useAction();
  return (
    <form
      className="club panel mt-6 space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        act('profile', Object.fromEntries(new FormData(e.currentTarget)));
      }}
    >
      <h2 className="text-xl font-bold">Tournament team</h2>
      <p>
        Use the same spelling as your teammates. Team names appear in the tournament standings when you
        join.
      </p>
      <label>
        School
        <input name="school" defaultValue={school ?? ''} maxLength={150} required />
      </label>
      <label>
        Class
        <input name="level" defaultValue={level ?? ''} maxLength={50} placeholder="SS2 A" />
      </label>
      <button disabled={busy}>Save team</button>
      {notice}
    </form>
  );
}

'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export function Kickoff({ start, serverNow, quiz }: { start: string; serverNow: string; quiz: string }) {
  const router = useRouter();
  const [seconds, set] = useState<number | null>(null);
  useEffect(() => {
    const delay = Date.parse(start) - Date.parse(serverNow);
    const time = performance.now() + delay;
    const update = () => set(Math.max(0, Math.ceil((time - performance.now()) / 1000)));
    update();
    const interval = setInterval(update, 200);
    const timer = setTimeout(() => router.replace('/quizzes/' + quiz), Math.max(0, delay) + 100);
    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [quiz, router, serverNow, start]);
  return (
    <div className="burst mt-4" role="status">
      {seconds === 0 ? (
        <Link href={'/quizzes/' + quiz}>Enter arena →</Link>
      ) : (
        <>
          Get ready <strong className="block text-5xl">{seconds ?? '…'}</strong>
        </>
      )}
    </div>
  );
}

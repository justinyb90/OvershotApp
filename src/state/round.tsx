// Stage 1: in-memory state for one offline round. Replaced by server-backed attempts in stage 2.
import { createContext, useContext, useState, type ReactNode } from 'react';

import { sampleQuestion, type Question } from '@/lib/sample-question';
import { ANSWER_WINDOW_SECONDS, scoreAttempt, type ScoreResult } from '@/lib/scoring';

export type RoundResult =
  | { status: 'answered'; guess: number; seconds: number; score: ScoreResult }
  | { status: 'timed_out'; seconds: number };

type Round = {
  question: Question | null;
  startedAt: number | null;
  result: RoundResult | null;
  start: () => void;
  lock: (guess: number) => void;
  timeOut: () => void;
  reset: () => void;
};

const RoundContext = createContext<Round | null>(null);

export function RoundProvider({ children }: { children: ReactNode }) {
  const [question, setQuestion] = useState<Question | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [result, setResult] = useState<RoundResult | null>(null);

  const value: Round = {
    question,
    startedAt,
    result,
    start: () => {
      // The question is only handed to the screen once "I'm ready" is tapped.
      setQuestion(sampleQuestion);
      setStartedAt(Date.now());
      setResult(null);
    },
    lock: (guess) => {
      // Only the first locked answer counts.
      if (!question || startedAt === null || result) return;
      const seconds = (Date.now() - startedAt) / 1000;
      setResult({
        status: 'answered',
        guess,
        seconds,
        score: scoreAttempt({ guess, actual: question.answer, seconds, min: question.min, max: question.max }),
      });
    },
    timeOut: () => {
      if (result) return;
      setResult({ status: 'timed_out', seconds: ANSWER_WINDOW_SECONDS });
    },
    reset: () => {
      setQuestion(null);
      setStartedAt(null);
      setResult(null);
    },
  };

  return <RoundContext.Provider value={value}>{children}</RoundContext.Provider>;
}

export function useRound(): Round {
  const round = useContext(RoundContext);
  if (!round) throw new Error('useRound must be used inside RoundProvider');
  return round;
}

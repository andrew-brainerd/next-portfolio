'use client';

import { Button } from '@/components/Button';

import type { BuzzedGrade, BuzzedQuestion } from '@/types/buzzed';

interface GradePromptProps {
  question: BuzzedQuestion;
  pending: boolean;
  onGrade: (questionIndex: number, grade: BuzzedGrade) => void;
}

export const GradePrompt = ({ question, pending, onGrade }: GradePromptProps) => (
  <div className="w-full min-w-0 rounded-lg border border-line bg-surface p-4 text-center">
    <p className="font-semibold text-fg">Did you get it right?</p>
    <p className="mb-3 text-xs text-subtle">The answer is on screen now</p>

    <div className="flex gap-2">
      <Button
        variant="success"
        size="lg"
        className="flex-1"
        disabled={pending}
        onClick={() => onGrade(question.index, 'correct')}
      >
        👍 Got it
      </Button>
      <Button
        variant="danger"
        size="lg"
        className="flex-1"
        disabled={pending}
        onClick={() => onGrade(question.index, 'missed')}
      >
        👎 Missed
      </Button>
    </div>
  </div>
);

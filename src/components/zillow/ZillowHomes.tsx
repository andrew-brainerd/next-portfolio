'use client';

import { useState } from 'react';

import { askAboutProperties } from '@/api/zillow';
import { Button } from '@/components/Button';
import { CompareBar } from '@/components/zillow/CompareBar';
import { GooglePanel } from '@/components/zillow/GooglePanel';
import { HiddenHomes } from '@/components/zillow/HiddenHomes';
import { PropertyCard } from '@/components/zillow/PropertyCard';
import { PropertyGrid } from '@/components/zillow/PropertyGrid';
import { PropertyViewsWrapper } from '@/components/zillow/PropertyViewsWrapper';
import { useGoogleAsk } from '@/hooks/useGoogleAsk';
import { useZillowHidden } from '@/hooks/useZillowHidden';
import type { ZillowAnswer, ZillowProperty } from '@/types/zillow';
import { isHiddenHome, matchPicks } from '@/utils/zillow';

const QUESTION_MAX = 300;
const EXAMPLES = [
  'Best value for the square footage',
  'The 3 closest to the office',
  'Fenced yard and takes a big dog'
];

interface ZillowHomesProps {
  properties: ZillowProperty[];
  isLoggedIn: boolean;
  canAskGoogle: boolean;
}

export const ZillowHomes = ({ properties, isLoggedIn, canAskGoogle }: ZillowHomesProps) => {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<ZillowAnswer | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { googleAsk, askGoogle, closeGoogle } = useGoogleAsk();

  const ask = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || pending) return;
    setQuestion(text);
    setPending(true);
    setError(null);
    const result = await askAboutProperties(trimmed).catch(() => null);
    setPending(false);
    if (result?.ok) setAnswer(result.data);
    else setError(result?.message ?? 'Couldn’t get an answer. Try again.');
  };

  const onAskGoogle = canAskGoogle ? askGoogle : undefined;

  const showAll = () => {
    setAnswer(null);
    setError(null);
    setQuestion('');
  };

  const overrides = useZillowHidden(state => state.overrides);
  const visible = properties.filter(property => !isHiddenHome(property, overrides));
  const hidden = properties.filter(property => isHiddenHome(property, overrides));
  const matches = answer ? matchPicks(answer.picks, visible) : [];

  return (
    <>
      {isLoggedIn && (
        <section className="mb-6 rounded-xl border border-line bg-surface p-4">
          <form
            className="flex gap-2"
            onSubmit={event => {
              event.preventDefault();
              ask(question);
            }}
          >
            <input
              value={question}
              onChange={event => setQuestion(event.target.value)}
              maxLength={QUESTION_MAX}
              disabled={pending}
              placeholder="Ask about these homes"
              aria-label="Ask about these homes"
              className="min-w-0 flex-1 rounded-lg border border-line bg-surface-raised px-3 py-2 text-base text-fg placeholder:text-subtle focus:border-focus focus:outline-none disabled:opacity-60"
            />
            <Button type="submit" disabled={pending || !question.trim()}>
              {pending ? 'Thinking…' : 'Ask'}
            </Button>
          </form>
          {!answer && (
            <div className="mt-3 flex flex-wrap gap-2">
              {EXAMPLES.map(example => (
                <button
                  key={example}
                  type="button"
                  disabled={pending}
                  onClick={() => ask(example)}
                  className="cursor-pointer rounded-full border border-line px-3 py-1 text-sm text-muted transition-colors hover:bg-surface-raised hover:text-fg focus:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {example}
                </button>
              ))}
            </div>
          )}
          {error && (
            <p role="alert" className="mt-3 text-sm text-danger">
              {error}
            </p>
          )}
          {answer && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <p role="status" className="min-w-0 flex-1 text-fg">
                {answer.summary}
              </p>
              <Button variant="secondary" size="sm" onClick={showAll}>
                Show all {visible.length}
              </Button>
            </div>
          )}
        </section>
      )}

      {answer ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:card-grid-88">
          {matches.map((match, index) => (
            <PropertyCard
              key={match.property.id}
              property={match.property}
              place={index + 1}
              reason={match.reason}
              eager={index < 3}
              onAskGoogle={onAskGoogle}
              canRank={isLoggedIn}
              canHide={canAskGoogle}
            />
          ))}
        </div>
      ) : (
        <>
          <div className="hidden md:block">
            <PropertyViewsWrapper
              properties={visible}
              isLoggedIn={isLoggedIn}
              onAskGoogle={onAskGoogle}
              canHide={canAskGoogle}
            />
          </div>
          <div className="md:hidden">
            <PropertyGrid properties={visible} onAskGoogle={onAskGoogle} canRank={isLoggedIn} canHide={canAskGoogle} />
          </div>
        </>
      )}

      {canAskGoogle && <HiddenHomes properties={hidden} />}

      <GooglePanel googleAsk={googleAsk} onAsk={askGoogle} onClose={closeGoogle} />
      <CompareBar />
    </>
  );
};

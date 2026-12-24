'use client';

import { useEffect, useRef, useState } from 'react';

import { PHONE_LABEL, SMALL_BUTTON } from '@/components/brain-trust/phoneStyles';
import { BRAIN_TRUST_LIMITS, BRAIN_TRUST_TOPIC_IDEAS, BRAIN_TRUST_TOPIC_IDEAS_SHOWN } from '@/constants/brainTrust';
import { placeTopic } from '@/utils/brainTrust';

interface TopicBoxProps {
  initial: string[];
  max: number;
  // Gets the whole list, text still in the box included, so nothing typed is lost on submit.
  onChange: (topics: string[]) => void;
}

// One box that turns each topic into a chip, with ideas to tap (spec TH-10).
export const TopicBox = ({ initial, max, onChange }: TopicBoxProps) => {
  const [topics, setTopics] = useState(initial);
  const [text, setText] = useState('');
  // The topic being changed in the box; past the end, a new one.
  const [index, setIndex] = useState(initial.length);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => inputRef.current?.focus(), []);

  const adding = index >= topics.length;
  const full = adding && topics.length >= max;
  const taken = topics.map(t => t.toLowerCase());
  const ideas = BRAIN_TRUST_TOPIC_IDEAS.filter(idea => !taken.includes(idea.toLowerCase())).slice(
    0,
    BRAIN_TRUST_TOPIC_IDEAS_SHOWN
  );

  const type = (value: string) => {
    setText(value);
    onChange(placeTopic(topics, index, value, max));
  };

  const settle = (next: string[]) => {
    setTopics(next);
    setText('');
    setIndex(next.length);
    onChange(next);
  };

  const commit = () => settle(placeTopic(topics, index, text, max));

  const change = (topic: string) => {
    const next = placeTopic(topics, index, text, max);
    const at = next.indexOf(topic);
    setTopics(next);
    setText(topic);
    setIndex(at < 0 ? next.length : at);
    onChange(next);
    inputRef.current?.focus();
  };

  const remove = (topic: string) => settle(placeTopic(topics, index, text, max).filter(t => t !== topic));

  const addIdea = (idea: string) => {
    const next = placeTopic(topics, index, text, max);
    settle(placeTopic(next, next.length, idea, max));
  };

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <p className={PHONE_LABEL}>Your topics</p>
        <p className="font-oswald text-sm font-bold text-bt-gold">
          {topics.length} of {max}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          className="w-full min-w-0 rounded-2xl border-2 border-bt-line/30 bg-bt-night/70 px-4 py-3 text-lg text-bt-cream placeholder:text-bt-mist/60 focus:border-bt-gold focus:outline-none disabled:opacity-60"
          value={text}
          maxLength={BRAIN_TRUST_LIMITS.topicLength}
          disabled={full}
          enterKeyHint="done"
          autoComplete="off"
          aria-label={adding ? 'Add a topic' : 'Change this topic'}
          placeholder={full ? `All ${max} picked` : 'Add a topic, e.g. 90s anime'}
          onChange={event => type(event.target.value)}
          onKeyDown={event => {
            if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
            event.preventDefault();
            commit();
          }}
        />
        {text.trim() && (
          <button type="button" className={SMALL_BUTTON} onClick={commit}>
            {adding ? 'Add' : 'OK'}
          </button>
        )}
      </div>
      {topics.some((_, i) => i !== index) && (
        <ul className="flex flex-wrap gap-2">
          {topics.map(
            (topic, i) =>
              i !== index && (
                <li key={topic} className="flex max-w-full items-center rounded-full bg-bt-teal text-bt-cream">
                  <button
                    type="button"
                    aria-label={`Change ${topic}`}
                    className="min-h-11 min-w-0 cursor-pointer truncate pl-4"
                    onClick={() => change(topic)}
                  >
                    {topic}
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${topic}`}
                    className="min-h-11 min-w-11 cursor-pointer text-xl leading-none"
                    onClick={() => remove(topic)}
                  >
                    ×
                  </button>
                </li>
              )
          )}
        </ul>
      )}
      {topics.length < max && (
        <div className="flex flex-wrap gap-2">
          {ideas.map(idea => (
            <button key={idea} type="button" className={SMALL_BUTTON} onClick={() => addIdea(idea)}>
              + {idea}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

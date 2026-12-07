const TYPING_FIELDS = 'input, textarea, select, [contenteditable="true"]';

/** True when a key press lands in a text field, where a single-letter shortcut would eat the typing. */
export const isTypingTarget = (target: EventTarget | null): boolean => {
  const closest = (target as Element | null)?.closest;
  return typeof closest === 'function' && !!closest.call(target, TYPING_FIELDS);
};

/** A bare letter key: no Cmd, Ctrl or Alt, so browser shortcuts like Cmd-D still work. */
export const isPlainKey = (
  event: Pick<KeyboardEvent, 'key' | 'metaKey' | 'ctrlKey' | 'altKey'>,
  letter: string
): boolean => event.key.toLowerCase() === letter && !event.metaKey && !event.ctrlKey && !event.altKey;

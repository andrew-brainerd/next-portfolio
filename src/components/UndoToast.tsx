'use client';

interface UndoToastProps {
  message: string;
  onUndo?: () => void;
  onDismiss: () => void;
}

// Bottom-of-screen notice with an optional Undo; the owner decides when it expires
export const UndoToast = ({ message, onUndo, onDismiss }: UndoToastProps) => (
  <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4">
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-auto flex max-w-md items-center gap-3 rounded-xl border border-line bg-surface-raised py-2 pl-4 pr-2 text-sm text-fg shadow-xl"
    >
      <span className="min-w-0 flex-1">{message}</span>
      {onUndo && (
        <button
          type="button"
          onClick={onUndo}
          className="cursor-pointer rounded-md px-2 py-1 font-medium text-link hover:bg-accent-soft"
        >
          Undo
        </button>
      )}
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss"
        className="cursor-pointer rounded-md px-2 py-1 leading-none text-muted hover:text-fg"
      >
        ×
      </button>
    </div>
  </div>
);

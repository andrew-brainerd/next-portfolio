import { clsx } from 'clsx';

interface SeparatorProps {
  className?: string;
  text?: string;
}

export const Separator = ({ className, text }: SeparatorProps) => {
  return (
    <div className={clsx('relative mx-auto my-4 w-11/12 border-t-2 border-line', className)}>
      {text && (
        <div className="flex justify-center">
          <p className="absolute top-[-15px] bg-surface px-4 text-muted">or</p>
        </div>
      )}
    </div>
  );
};

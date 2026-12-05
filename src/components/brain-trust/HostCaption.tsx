import { FitText } from '@/components/brain-trust/FitText';
import { rectStyle, STAGE } from '@/components/brain-trust/TvStage';

interface HostCaptionProps {
  line: string | null;
}

export const HostCaption = ({ line }: HostCaptionProps) => {
  if (!line) return null;
  return (
    <FitText fitKey={line} style={rectStyle(STAGE.caption)} className="flex items-end" innerClassName="w-full">
      <p
        key={line}
        className="w-full animate-fade-in-up rounded-[1cqw] border-[0.15cqw] border-bt-line/60 bg-bt-night/80 px-[2cqw] py-[1cqw] text-center text-[2.1cqw] leading-snug shadow-black backdrop-blur-sm"
      >
        {line}
      </p>
    </FitText>
  );
};

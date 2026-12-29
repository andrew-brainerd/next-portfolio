import { TvCompareTable } from '@/components/madison/tv/TvCompareTable';
import { Chip } from '@/components/madison/tv/TvUI';
import { MADISON_TVS, MAX_COMPARE } from '@/constants/madisonTv';
import type { TvShowroomState } from '@/types/madisonTv';
import { tvName } from '@/utils/madisonTv';

interface TvCompareTabProps {
  state: TvShowroomState;
  onCompare: (id: string) => void;
}

export const TvCompareTab = ({ state, onCompare }: TvCompareTabProps) => {
  const tvs = state.compare.flatMap(id => MADISON_TVS.find(tv => tv.id === id) ?? []);

  return (
    <>
      <h2 className="font-oswald text-3xl text-fg">Side by side</h2>
      <p className="mt-1 mb-4 text-muted">Choose up to {MAX_COMPARE}. The best value in each row is highlighted.</p>
      <div role="group" aria-label="TVs to compare" className="flex flex-wrap gap-2">
        {MADISON_TVS.map(tv => (
          <Chip key={tv.id} selected={state.compare.includes(tv.id)} onClick={() => onCompare(tv.id)}>
            {tvName(tv)}
          </Chip>
        ))}
      </div>

      {tvs.length > 0 && (
        <div className="mt-6">
          <TvCompareTable tvs={tvs} weights={state.weights} night={state.night} />
        </div>
      )}
    </>
  );
};

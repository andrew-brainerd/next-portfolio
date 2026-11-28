'use client';

import { usePodList } from '@/hooks/usePodList';

export const PodList = () => {
  const { pods, isLoading, isCreating, handleCreatePod, openPod } = usePodList();

  return (
    <div className="p-5">
      <div className="content-start flex flex-row flex-wrap justify-center mx-auto overflow-y-auto w-[98%]">
        {isLoading ? (
          <div className="text-xl my-10 mx-auto text-center">Loading Pods...</div>
        ) : (
          <>
            {pods.map(pod => (
              <button
                key={pod.id}
                className="shadow-md hover:shadow-lg items-center bg-surface-raised border border-line flex flex-col h-32 justify-center m-5 transition-shadow duration-150 w-52 rounded-lg cursor-pointer hover:bg-line hover:border-accent max-sm:w-full max-sm:mx-0 max-sm:my-2.5"
                onClick={() => openPod(pod.id)}
                type="button"
              >
                <div className="text-fg text-lg mb-2">{pod.name || 'Untitled Pod'}</div>
                <div className="text-muted text-sm">
                  {pod.members.length} {pod.members.length === 1 ? 'member' : 'members'}
                </div>
              </button>
            ))}
            <button
              className="shadow-md hover:shadow-lg items-center bg-surface-raised border border-dashed border-line flex flex-col gap-2.5 h-32 justify-center m-5 transition-shadow duration-150 w-52 rounded-lg cursor-pointer hover:bg-line hover:border-accent max-sm:w-full max-sm:mx-0 max-sm:my-2.5 disabled:opacity-50"
              disabled={isCreating}
              onClick={handleCreatePod}
              type="button"
            >
              <span className="text-3xl text-muted">+</span>
              <span className="text-muted">Create New Pod</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};

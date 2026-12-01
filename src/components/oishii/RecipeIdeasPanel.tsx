'use client';

import { useState } from 'react';

import { getRecipeIdeas } from '@/api/oishii';
import { AuthMessage } from '@/components/auth/AuthButtons';
import { Button, ToggleChip } from '@/components/oishii/OishiiUI';
import type { PantryDetail, RecipeIdeasResult } from '@/types/oishii';

interface RecipeIdeasPanelProps {
  pantry: PantryDetail;
}

// Suggests recipes from the pantry's current ingredients, filtered by the combined
// dietary preferences of whoever you're "cooking for". Selecting everyone (the
// default) omits forUserIds so the backend cooks for the whole pantry.
export const RecipeIdeasPanel = ({ pantry }: RecipeIdeasPanelProps) => {
  const allMemberIds = pantry.members.map(m => m.userId);
  const [selectedIds, setSelectedIds] = useState<string[]>(allMemberIds);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RecipeIdeasResult | null>(null);

  const isEmptyPantry = pantry.items.length === 0;

  const toggleMember = (userId: string) => {
    setSelectedIds(prev =>
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  };

  const handleGetIdeas = async () => {
    setLoading(true);
    setError(null);
    try {
      // Selecting everyone means "cook for the whole pantry" — send no filter.
      const forUserIds = selectedIds.length === allMemberIds.length ? undefined : selectedIds;
      const ideas = await getRecipeIdeas(pantry.id, forUserIds);
      setResult(ideas);
    } catch (err) {
      console.error(err);
      setError('Could not fetch recipe ideas. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (isEmptyPantry) {
    return (
      <div className="rounded-lg border border-dashed border-line p-4 text-sm text-muted">
        Add some items to this pantry to get recipe ideas.
      </div>
    );
  }

  const appliedRestrictions = result ? [...result.appliedIntolerances, ...result.appliedDiets] : [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        {pantry.members.length > 1 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted">Cooking for</span>
            {pantry.members.map(member => (
              <ToggleChip
                key={member.userId}
                selected={selectedIds.includes(member.userId)}
                onClick={() => toggleMember(member.userId)}
                className="normal-case"
              >
                {member.displayName}
              </ToggleChip>
            ))}
          </div>
        )}
        <Button onClick={handleGetIdeas} disabled={loading || selectedIds.length === 0}>
          {loading ? 'Finding recipes…' : result ? 'Refresh ideas' : 'Get recipe ideas'}
        </Button>
        {selectedIds.length === 0 && <p className="text-xs text-subtle">Pick at least one person to cook for.</p>}
      </div>

      <AuthMessage isError message={error ?? ''} />

      {result && (
        <div className="space-y-4">
          {appliedRestrictions.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-muted">Hiding recipes with:</span>
              {appliedRestrictions.map(restriction => (
                <span
                  key={restriction}
                  className="rounded-full border border-warning/60 px-2 py-0.5 text-xs text-warning capitalize"
                >
                  {restriction}
                </span>
              ))}
            </div>
          )}

          {result.recipes.length === 0 ? (
            <div className="rounded-lg border border-dashed border-line p-4 text-sm text-muted">
              No recipe ideas matched this pantry and these preferences. Try adding more items or loosening
              restrictions.
            </div>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {result.recipes.map(recipe => {
                const readyToMake = recipe.missedIngredientCount === 0;
                const card = (
                  <div className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface transition-colors hover:border-link/60">
                    {recipe.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={recipe.image}
                        alt={recipe.title}
                        className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                      />
                    ) : (
                      <div aria-hidden="true" className="aspect-[4/3] w-full bg-surface-raised" />
                    )}
                    <div className="flex flex-1 flex-col gap-2 p-4">
                      <h4 className="font-oswald text-lg leading-tight text-fg group-hover:text-link">{recipe.title}</h4>
                      <div>
                        {readyToMake ? (
                          <span className="inline-block rounded bg-success/15 px-2 py-0.5 text-xs font-medium text-success">
                            Ready to make
                          </span>
                        ) : (
                          <span className="inline-block rounded bg-warning/15 px-2 py-0.5 text-xs font-medium text-warning">
                            {recipe.missedIngredientCount} missing
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted">
                        Uses {recipe.usedIngredientCount} pantry item
                        {recipe.usedIngredientCount === 1 ? '' : 's'} · {recipe.missedIngredientCount} to buy
                      </p>
                      {recipe.diets.length > 0 && (
                        <div className="mt-auto flex flex-wrap gap-1 pt-1">
                          {recipe.diets.map(diet => (
                            <span
                              key={diet}
                              className="rounded bg-surface-raised px-1.5 py-0.5 text-[10px] font-medium capitalize text-fg"
                            >
                              {diet}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );

                return (
                  <li key={recipe.id}>
                    {recipe.sourceUrl ? (
                      <a
                        href={recipe.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block h-full"
                      >
                        {card}
                      </a>
                    ) : (
                      card
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

'use client';

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';

import {
  createMoveCategory,
  createMoveItem,
  deleteMoveCategory,
  deleteMoveItem,
  getMoveBoard,
  saveMoveSettings,
  updateMoveCategory,
  updateMoveItem
} from '@/api/move';
import { Button } from '@/components/Button';
import { SidePanel } from '@/components/SidePanel';
import { CalendarView } from '@/components/us/move/CalendarView';
import { ChecklistView } from '@/components/us/move/ChecklistView';
import { ItemPanel } from '@/components/us/move/ItemPanel';
import { MoveHero } from '@/components/us/move/MoveHero';
import { PlusIcon } from '@/components/us/move/MoveUI';
import { SettingsPanel } from '@/components/us/move/SettingsPanel';
import { TimelineView } from '@/components/us/move/TimelineView';
import { MOVE_CHANNEL, MOVE_UPDATED_EVENT } from '@/constants/move';
import type {
  MoveBoard as MoveBoardData,
  MoveCategory,
  MoveCategoryInput,
  MoveItem,
  MoveItemInput,
  MoveSettingsInput,
  MoveView
} from '@/types/move';
import { budgetOf, progressOf, toIsoDate } from '@/utils/move';
import { getChannel, leaveChannel, onPusherReconnect } from '@/utils/pusher';

interface MoveBoardProps {
  initialBoard: MoveBoardData;
  serverToday: string;
}

type Panel =
  | { kind: 'item'; itemId: string }
  | { kind: 'new'; categoryId?: string; dueDate?: string }
  | { kind: 'settings' };

const VIEWS: { key: MoveView; label: string }[] = [
  { key: 'checklist', label: 'Checklist' },
  { key: 'timeline', label: 'Timeline' },
  { key: 'calendar', label: 'Calendar' }
];

const noopSubscribe = () => () => {};

// The server renders in UTC; after hydration the local day takes over without a mismatch
const useToday = (serverToday: string) =>
  useSyncExternalStore(
    noopSubscribe,
    () => toIsoDate(new Date()),
    () => serverToday
  );

export const MoveBoard = ({ initialBoard, serverToday }: MoveBoardProps) => {
  const today = useToday(serverToday);
  const [board, setBoard] = useState(initialBoard);
  const [view, setView] = useState<MoveView>('checklist');
  const [panel, setPanel] = useState<Panel | null>(null);
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  const { settings, members, categories, items } = board;
  const progress = useMemo(() => progressOf(items), [items]);
  const budget = useMemo(() => budgetOf(items), [items]);
  const closePanel = useCallback(() => setPanel(null), []);

  const refresh = useCallback(async () => {
    const result = await getMoveBoard();
    if (result.ok) setBoard(result.data);
  }, []);

  // Either of us changing something pings the channel; the other screen re-fetches
  useEffect(() => {
    const channel = getChannel(MOVE_CHANNEL);
    const onUpdate = () => {
      refresh();
    };
    channel.bind(MOVE_UPDATED_EVENT, onUpdate);
    const offReconnect = onPusherReconnect(onUpdate);
    return () => {
      channel.unbind(MOVE_UPDATED_EVENT, onUpdate);
      offReconnect();
      leaveChannel(MOVE_CHANNEL);
    };
  }, [refresh]);

  const putItem = (item: MoveItem) =>
    setBoard(current => ({
      ...current,
      items: current.items.some(existing => existing.id === item.id)
        ? current.items.map(existing => (existing.id === item.id ? item : existing))
        : [...current.items, item]
    }));

  const setPending = (id: string, on: boolean) =>
    setPendingIds(current => {
      const next = new Set(current);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  const toggleItem = async (item: MoveItem) => {
    setPending(item.id, true);
    putItem({ ...item, done: !item.done });
    const result = await updateMoveItem(item.id, { done: !item.done });
    setPending(item.id, false);
    if (result.ok) putItem(result.data);
    else {
      putItem(item);
      setError(result.message);
    }
  };

  const quickAdd = async (categoryId: string, title: string) => {
    const result = await createMoveItem({ categoryId, title });
    if (result.ok) putItem(result.data);
    else setError(result.message);
    return result.ok;
  };

  const saveItem = async (input: MoveItemInput): Promise<string | null> => {
    if (!panel || panel.kind === 'settings') return null;
    const result = panel.kind === 'item' ? await updateMoveItem(panel.itemId, input) : await createMoveItem(input);
    if (!result.ok) return result.message;
    putItem(result.data);
    setPanel(null);
    return null;
  };

  const removeItem = async (itemId: string): Promise<string | null> => {
    const result = await deleteMoveItem(itemId);
    if (!result.ok) return result.message;
    setBoard(current => ({ ...current, items: current.items.filter(item => item.id !== itemId) }));
    setPanel(null);
    return null;
  };

  const addCategory = async (name: string) => {
    const result = await createMoveCategory({ name });
    if (result.ok) setBoard(current => ({ ...current, categories: [...current.categories, result.data] }));
    else setError(result.message);
    return result.ok;
  };

  const changeCategory = async (id: string, input: MoveCategoryInput) => {
    const result = await updateMoveCategory(id, input);
    if (result.ok) {
      setBoard(current => ({
        ...current,
        categories: current.categories.map(category => (category.id === id ? result.data : category))
      }));
    } else setError(result.message);
  };

  const removeCategory = async (category: MoveCategory) => {
    const count = items.filter(item => item.categoryId === category.id).length;
    const warning = count ? ` and its ${count} ${count === 1 ? 'item' : 'items'}` : '';
    if (!window.confirm(`Delete “${category.name}”${warning}?`)) return;
    const result = await deleteMoveCategory(category.id);
    if (result.ok) {
      setBoard(current => ({
        ...current,
        categories: current.categories.filter(c => c.id !== category.id),
        items: current.items.filter(item => item.categoryId !== category.id)
      }));
    } else setError(result.message);
  };

  const saveSettings = async (input: MoveSettingsInput): Promise<string | null> => {
    const result = await saveMoveSettings(input);
    if (!result.ok) return result.message;
    setBoard(current => ({ ...current, settings: result.data }));
    return null;
  };

  const openItem = (item: MoveItem) => setPanel({ kind: 'item', itemId: item.id });
  const panelItem = panel?.kind === 'item' ? items.find(item => item.id === panel.itemId) : undefined;
  const panelTitle =
    panel?.kind === 'settings' ? 'Move details' : panel?.kind === 'new' ? 'New item' : panelItem ? 'Item' : '';

  const shared = { categories, items, members, today, pendingIds, onToggle: toggleItem, onOpen: openItem };

  return (
    <div className="space-y-8">
      <MoveHero
        settings={settings}
        today={today}
        progress={progress}
        budget={budget}
        onEditSettings={() => setPanel({ kind: 'settings' })}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="View" className="flex rounded-xl border border-line bg-surface p-1">
          {VIEWS.map(option => (
            <button
              key={option.key}
              type="button"
              role="tab"
              aria-selected={view === option.key}
              onClick={() => setView(option.key)}
              className={`cursor-pointer rounded-lg px-4 py-1.5 text-sm font-medium transition-colors ${
                view === option.key ? 'bg-accent text-on-accent' : 'text-muted hover:text-fg'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
        <Button onClick={() => setPanel({ kind: 'new' })} disabled={categories.length === 0}>
          <PlusIcon />
          New item
        </Button>
      </div>

      {error && (
        <p role="alert" className="flex items-center justify-between gap-3 rounded-lg border border-danger/40 px-4 py-2 text-sm text-danger">
          {error}
          <button type="button" onClick={() => setError(null)} className="cursor-pointer text-muted hover:text-fg">
            Dismiss
          </button>
        </p>
      )}

      {view === 'checklist' && (
        <ChecklistView
          {...shared}
          onQuickAdd={quickAdd}
          onAddCategory={addCategory}
          onUpdateCategory={changeCategory}
          onDeleteCategory={removeCategory}
        />
      )}
      {view === 'timeline' && <TimelineView {...shared} />}
      {view === 'calendar' && (
        <CalendarView
          {...shared}
          moveDate={settings.moveDate}
          onAddOn={dueDate => setPanel({ kind: 'new', dueDate })}
        />
      )}

      <SidePanel open={panel !== null && (panel.kind !== 'item' || !!panelItem)} title={panelTitle} onClose={closePanel}>
        {panel?.kind === 'settings' && <SettingsPanel settings={settings} onSave={saveSettings} />}
        {panel?.kind === 'new' && (
          <ItemPanel
            key={`new-${panel.dueDate ?? ''}-${panel.categoryId ?? ''}`}
            defaults={panel}
            categories={categories}
            members={members}
            onSave={saveItem}
          />
        )}
        {panelItem && (
          <ItemPanel
            key={panelItem.id}
            item={panelItem}
            categories={categories}
            members={members}
            onSave={saveItem}
            onDelete={() => removeItem(panelItem.id)}
          />
        )}
      </SidePanel>
    </div>
  );
};

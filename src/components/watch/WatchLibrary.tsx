'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { SettingsIcon } from '@/components/icons/SettingsIcon';
import { SidePanel } from '@/components/SidePanel';
import { UndoToast } from '@/components/UndoToast';

import type { UndoNotice, WatchListItem, WatchListResponse, WatchStatus } from 'types/watch';
import { getWatchList, removeFromWatch, updateWatchItem } from 'api/watch';
import { syncYoutubeWatchlist } from 'api/youtube';
import {
  WATCH_SORT_LABELS,
  WATCH_STATUS_LABELS,
  WATCH_STATUS_ORDER,
  groupByStatus,
  requiresRental,
  sortWatchItems,
  type WatchSort
} from 'utils/watch';
import { useShowRentalTitles } from 'hooks/useShowRentalTitles';
import { Loading } from 'components/Loading';
import { WatchSearch } from 'components/watch/WatchSearch';
import { WatchDetail } from 'components/watch/WatchDetail';
import { WatchPoster } from 'components/watch/WatchPoster';
import { ServiceSettingsModal } from 'components/watch/ServiceSettingsModal';

const UNDO_MS = 6000;

interface WatchLibraryProps {
  // When YouTube is connected, auto-sync the "Watchlist" playlist before the first list load so newly
  // added videos show up on open.
  youtubeConnected?: boolean;
  // Set after the OAuth redirect (?youtube=connected|error); opens Settings so the result is visible
  // (the YouTube connection lives in the Settings modal now).
  youtubeNotice?: 'connected' | 'error' | null;
}

export const WatchLibrary = ({ youtubeConnected = false, youtubeNotice = null }: WatchLibraryProps) => {
  const [data, setData] = useState<WatchListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [activeTab, setActiveTab] = useState<WatchStatus | 'favorites'>('watching');
  const [settingsOpen, setSettingsOpen] = useState(Boolean(youtubeNotice));
  const [syncNotice, setSyncNotice] = useState<{ tone: 'error' | 'warn' | 'info'; text: string } | null>(null);
  const [showRentalTitles] = useShowRentalTitles();
  const [sort, setSort] = useState<WatchSort>('leaving');
  const [openId, setOpenId] = useState<string | null>(null);
  // Removed titles stay hidden until the delete is committed or undone
  const [hiddenIds, setHiddenIds] = useState<ReadonlySet<string>>(new Set());
  const [notice, setNotice] = useState<UndoNotice | null>(null);
  const noticeRef = useRef<UndoNotice | null>(null);

  // Re-fetch after mutations (called from child event handlers, not from an effect).
  // Only the newest reload may write, so a slow response can't undo a later change
  const latestLoad = useRef(0);
  const refresh = useCallback(async () => {
    const load = ++latestLoad.current;
    const result = await getWatchList().catch(() => undefined);
    if (load !== latestLoad.current) return;
    setLoadFailed(!result);
    if (result) setData(result);
  }, []);

  // Local update so the panel and grid react immediately; the detail panel reloads once the save succeeds
  const patchItem = useCallback((id: string, change: Partial<WatchListItem>) => {
    latestLoad.current++;
    setData(current =>
      current
        ? { ...current, items: current.items.map(item => (item.id === id ? { ...item, ...change } : item)) }
        : current
    );
  }, []);

  const showNotice = useCallback((next: UndoNotice) => {
    noticeRef.current?.commit?.();
    noticeRef.current = next;
    setNotice(next);
  }, []);

  const settleNotice = useCallback(() => {
    const current = noticeRef.current;
    noticeRef.current = null;
    setNotice(null);
    current?.commit?.();
  }, []);

  const undoNotice = () => {
    const current = noticeRef.current;
    noticeRef.current = null;
    setNotice(null);
    current?.undo?.();
  };

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(settleNotice, UNDO_MS);
    return () => clearTimeout(timer);
  }, [notice, settleNotice]);

  // Leaving the page still carries out a pending removal
  useEffect(() => () => noticeRef.current?.commit?.(), []);

  const unhide = useCallback((id: string) => {
    setHiddenIds(current => {
      const next = new Set(current);
      next.delete(id);
      return next;
    });
  }, []);

  const removeItem = (item: WatchListItem) => {
    const title = item.media?.title ?? item.id;
    setOpenId(null);
    setHiddenIds(current => new Set(current).add(item.id));
    showNotice({
      message: `Removed “${title}”`,
      undo: () => unhide(item.id),
      commit: async () => {
        const result = await removeFromWatch(item.id);
        if (!result.ok) showNotice({ message: `Couldn’t remove “${title}”: ${result.message}` });
        await refresh();
        unhide(item.id);
      }
    });
  };

  const statusChanged = (item: WatchListItem, previous: WatchStatus, next: WatchStatus) => {
    const title = item.media?.title ?? item.id;
    showNotice({
      message: `Moved “${title}” to ${WATCH_STATUS_LABELS[next]}`,
      undo: async () => {
        patchItem(item.id, { status: previous });
        const result = await updateWatchItem(item.id, { status: previous });
        if (result.ok) refresh();
        else {
          patchItem(item.id, { status: next });
          showNotice({ message: `Couldn’t undo: ${result.message}` });
        }
      }
    });
  };

  useEffect(() => {
    let active = true;

    const load = async () => {
      await refresh();
      if (!active) return;
      setLoading(false);

      // Then pull in newly-added "Watchlist" videos. Surface the outcome so a failed sync (or a missing
      // "Watchlist" playlist) isn't invisible; it never blocks the list.
      if (youtubeConnected) {
        const sync = await syncYoutubeWatchlist().catch(() => ({ imported: 0, playlistFound: true, error: 'no answer' }));
        if (active) {
          if (sync.error) {
            setSyncNotice({
              tone: 'error',
              text: `Couldn't sync your YouTube “Watchlist” playlist (${sync.error}). Check Settings → YouTube; details are in the server logs.`
            });
          } else if (sync.playlistFound === false) {
            setSyncNotice({
              tone: 'warn',
              text: 'No YouTube playlist named “Watchlist” was found. Rename a playlist to “Watchlist”, or import manually from Settings → YouTube.'
            });
          } else if (sync.imported > 0) {
            setSyncNotice({
              tone: 'info',
              text: `Imported ${sync.imported} new video${sync.imported === 1 ? '' : 's'} from your YouTube Watchlist.`
            });
            await refresh();
          }
        }
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [youtubeConnected, refresh]);

  // Status tabs respect the rental filter (counts + items stay consistent); favorites always show all.
  const visibleItems = useMemo(
    () => (data?.items ?? []).filter(item => !hiddenIds.has(item.id)),
    [data, hiddenIds]
  );
  const groups = useMemo(
    () => groupByStatus(showRentalTitles ? visibleItems : visibleItems.filter(item => !requiresRental(item))),
    [visibleItems, showRentalTitles]
  );
  const favorites = useMemo(() => visibleItems.filter(item => item.favorite), [visibleItems]);
  const services = useMemo(() => data?.settings.services ?? [], [data]);
  const existingIds = useMemo(() => new Set((data?.items ?? []).map(item => item.id)), [data]);
  const activeItems = useMemo(
    () => sortWatchItems(activeTab === 'favorites' ? favorites : groups[activeTab], sort, services),
    [activeTab, favorites, groups, sort, services]
  );
  const openItem = openId ? data?.items.find(item => item.id === openId) : undefined;

  const retry = async () => {
    setLoading(true);
    await refresh();
    setLoading(false);
  };

  return (
    <div>
      <header className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-fg sm:text-4xl">Watch</h1>
          <p className="mt-1 text-muted">
            {services.length > 0
              ? `Your movies and shows, and where they’re streaming on your ${services.length} service${services.length === 1 ? '' : 's'}.`
              : 'Your movies and shows. Set your streaming services to see where to watch.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          aria-label="Watch settings"
          title="Watch settings"
          className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-line bg-surface text-muted hover:text-fg"
        >
          <SettingsIcon className="h-5 w-5 fill-current" />
        </button>
      </header>

      {syncNotice && (
        <div
          className={`mb-4 flex items-start justify-between gap-3 rounded-lg border px-3 py-2 text-sm ${
            syncNotice.tone === 'error'
              ? 'border-danger/40 bg-danger/10 text-danger'
              : syncNotice.tone === 'warn'
                ? 'border-warning/40 bg-warning/10 text-warning'
                : 'border-success/40 bg-success/10 text-success'
          }`}
        >
          <span>{syncNotice.text}</span>
          <button
            type="button"
            onClick={() => setSyncNotice(null)}
            aria-label="Dismiss"
            className="shrink-0 leading-none opacity-70 transition-opacity hover:opacity-100"
          >
            ×
          </button>
        </div>
      )}

      <WatchSearch existingIds={existingIds} onChanged={refresh} />

      {loading ? (
        <div className="flex flex-col items-center justify-center py-12">
          <Loading />
          <p className="mt-4 text-muted">Loading your library…</p>
        </div>
      ) : !data ? (
        <div className="py-12 text-center">
          <p className="text-danger">{loadFailed ? 'Couldn’t load your library.' : 'Nothing loaded yet.'}</p>
          <button type="button" onClick={retry} className="mt-3 cursor-pointer text-link hover:underline">
            Try again
          </button>
        </div>
      ) : (
        <>
          <div className="mt-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-line">
            <div role="tablist" aria-label="Watch lists" className="flex flex-wrap gap-x-6">
              {[...WATCH_STATUS_ORDER, 'favorites' as const].map(tab => {
                const count = tab === 'favorites' ? favorites.length : groups[tab].length;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab}
                    onClick={() => setActiveTab(tab)}
                    className={`-mb-px cursor-pointer border-b-2 pb-2 font-oswald text-lg transition-colors ${
                      activeTab === tab ? 'border-link text-fg' : 'border-transparent text-muted hover:text-fg'
                    }`}
                  >
                    {tab === 'favorites' ? 'Favorites' : WATCH_STATUS_LABELS[tab]}{' '}
                    <span className="text-sm text-subtle">{count}</span>
                  </button>
                );
              })}
            </div>
            <label className="mb-2 flex items-center gap-2 text-sm text-muted">
              Sort
              <select
                value={sort}
                onChange={e => setSort(e.target.value as WatchSort)}
                className="cursor-pointer rounded-lg border border-line bg-surface px-2 py-1.5 text-sm text-fg focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
              >
                {(Object.keys(WATCH_SORT_LABELS) as WatchSort[]).map(option => (
                  <option key={option} value={option}>
                    {WATCH_SORT_LABELS[option]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="mt-6">
            {activeItems.length === 0 ? (
              <p className="rounded-xl border border-dashed border-line py-12 text-center text-sm text-muted">
                {activeTab === 'favorites'
                  ? 'No favorites yet. Open a title and tap ☆ Favorite to add it here.'
                  : `Nothing in ${WATCH_STATUS_LABELS[activeTab].toLowerCase()} yet. Search above to add something.`}
              </p>
            ) : (
              <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 min-[480px]:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                {activeItems.map(item => (
                  <li key={item.id}>
                    <WatchPoster item={item} services={services} onOpen={() => setOpenId(item.id)} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}

      <SidePanel open={!!openItem} title={openItem?.media?.title ?? ''} onClose={() => setOpenId(null)}>
        {openItem && (
          <WatchDetail
            key={openItem.id}
            item={openItem}
            services={services}
            onPatched={change => patchItem(openItem.id, change)}
            onSaved={refresh}
            onStatusChanged={(previous, next) => statusChanged(openItem, previous, next)}
            onRemove={() => removeItem(openItem)}
          />
        )}
      </SidePanel>

      {notice && (
        <UndoToast
          message={notice.message}
          onUndo={notice.undo ? undoNotice : undefined}
          onDismiss={settleNotice}
        />
      )}

      <ServiceSettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        currentServices={data ? services : null}
        youtubeConnected={youtubeConnected}
        youtubeNotice={youtubeNotice}
        onSaved={refresh}
      />
    </div>
  );
};

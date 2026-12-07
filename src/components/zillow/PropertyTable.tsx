'use client';

import { useState, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { ZillowProperty } from '@/types/zillow';
import { clearPropertyRank, setPropertyRank } from '@/api/propertyRankings';
import { CompareToggle } from '@/components/zillow/CompareToggle';
import { HideButton } from '@/components/zillow/HideButton';
import { RankControl } from '@/components/zillow/RankControl';
import { zillowPropertyRoute } from '@/constants/routes';
import { ZILLOW_RANKING_ENABLED } from '@/constants/zillow';
import { formatCommute } from '@/utils/zillow';

type SortField = keyof ZillowProperty;
type SortDirection = 'asc' | 'desc';

interface PropertyTableProps {
  properties: ZillowProperty[];
  isLoggedIn: boolean;
  canHide?: boolean;
}

interface SortHeaderProps {
  field: SortField;
  label: string;
  activeField: SortField;
  direction: SortDirection;
  onSort: (field: SortField) => void;
  className?: string;
}

const SortHeader = ({ field, label, activeField, direction, onSort, className = 'px-4' }: SortHeaderProps) => {
  const active = activeField === field;
  return (
    <th
      scope="col"
      aria-sort={active ? (direction === 'asc' ? 'ascending' : 'descending') : undefined}
      className={`py-2 text-left ${className}`}
    >
      <button
        type="button"
        onClick={() => onSort(field)}
        className={`flex cursor-pointer items-center gap-1 rounded text-sm font-medium whitespace-nowrap transition-colors select-none hover:text-fg focus:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
          active ? 'text-fg' : 'text-muted'
        }`}
      >
        {label}
        <span aria-hidden className={active ? 'text-link' : 'text-subtle'}>
          {active ? (direction === 'asc' ? '↑' : '↓') : '↕'}
        </span>
      </button>
    </th>
  );
};

const SORT_COLUMNS: { field: SortField; label: string }[] = [
  { field: 'address', label: 'Address' },
  { field: 'price', label: 'Rent' },
  { field: 'beds', label: 'Beds' },
  { field: 'baths', label: 'Baths' },
  { field: 'sqft', label: 'Sqft' },
  { field: 'commute', label: 'Commute' }
];

export const PropertyTable = ({ properties, isLoggedIn, canHide = false }: PropertyTableProps) => {
  const [sortField, setSortField] = useState<SortField>('rank');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [backupSortField, setBackupSortField] = useState<SortField>('price');
  const [backupSortDirection, setBackupSortDirection] = useState<SortDirection>('desc');
  // Ranks saved here, ahead of the next fetch; the homes themselves follow the props (hiding takes one out)
  const [savedRanks, setSavedRanks] = useState<Record<string, number | null>>({});
  const propertiesWithRanks = useMemo(
    () => properties.map(p => (p.address in savedRanks ? { ...p, rank: savedRanks[p.address] } : p)),
    [properties, savedRanks]
  );
  const saveRank = (address: string, rank: number | null) => setSavedRanks(prev => ({ ...prev, [address]: rank }));
  const [editingRank, setEditingRank] = useState<string | null>(null);
  const [rankInputValue, setRankInputValue] = useState<string>('');
  const [hoveredImage, setHoveredImage] = useState<string | null>(null);
  const canEditRank = ZILLOW_RANKING_ENABLED && isLoggedIn;

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleBackupSort = (field: SortField) => {
    if (backupSortField === field) {
      setBackupSortDirection(backupSortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setBackupSortField(field);
      setBackupSortDirection('asc');
    }
  };

  const handleRankEdit = (address: string, currentRank: number | null) => {
    setEditingRank(address);
    setRankInputValue(currentRank !== null ? String(currentRank) : '');
  };

  const handleRankSave = async (address: string) => {
    const rank = parseInt(rankInputValue, 10);

    if (!isNaN(rank) && rank > 0) {
      try {
        const result = await setPropertyRank(address, rank);

        if (result.success) {
          saveRank(address, rank);
        } else {
          console.error('Failed to save rank:', result.error);
        }
      } catch (error) {
        console.error('Failed to save rank:', error);
      }
    }

    setEditingRank(null);
    setRankInputValue('');
  };

  const handleRankClear = async (address: string) => {
    const result = await clearPropertyRank(address);
    if (result.success) {
      saveRank(address, null);
    } else {
      console.error('Failed to clear rank:', result.error);
    }
    setEditingRank(null);
    setRankInputValue('');
  };

  const handleRankCancel = () => {
    setEditingRank(null);
    setRankInputValue('');
  };

  const handleImageMouseEnter = (image: string) => {
    setHoveredImage(image);
  };

  const handleImageMouseLeave = () => {
    setHoveredImage(null);
  };

  const { rankedProperties, backupProperties } = useMemo(() => {
    const ranked = ZILLOW_RANKING_ENABLED ? propertiesWithRanks.filter(p => p.rank != null) : propertiesWithRanks;
    const backups = ZILLOW_RANKING_ENABLED ? propertiesWithRanks.filter(p => p.rank == null) : [];

    const createSortFn = (field: SortField, direction: SortDirection) => {
      return (a: ZillowProperty, b: ZillowProperty) => {
        // Special handling for rank field
        if (field === 'rank') {
          const aRank = a.rank;
          const bRank = b.rank;

          if (aRank == null && bRank == null) return 0;
          if (aRank == null) return 1;
          if (bRank == null) return -1;

          return direction === 'asc' ? aRank - bRank : bRank - aRank;
        }

        const aValue = field === 'commute' ? a.commute?.durationSeconds : a[field];
        const bValue = field === 'commute' ? b.commute?.durationSeconds : b[field];

        // Handle null/undefined values
        if (aValue == null && bValue == null) return 0;
        if (aValue == null) return 1;
        if (bValue == null) return -1;

        // Compare values
        let comparison = 0;
        if (typeof aValue === 'string' && typeof bValue === 'string') {
          comparison = aValue.localeCompare(bValue);
        } else if (typeof aValue === 'number' && typeof bValue === 'number') {
          comparison = aValue - bValue;
        } else {
          comparison = String(aValue).localeCompare(String(bValue));
        }

        return direction === 'asc' ? comparison : -comparison;
      };
    };

    return {
      rankedProperties: [...ranked].sort(createSortFn(sortField, sortDirection)),
      backupProperties: [...backups].sort(createSortFn(backupSortField, backupSortDirection))
    };
  }, [propertiesWithRanks, sortField, sortDirection, backupSortField, backupSortDirection]);

  const formatCurrency = (value: string) => {
    const num = parseFloat(value.replace(/[^0-9.-]+/g, ''));
    return isNaN(num) ? value : `$${num.toLocaleString()}`;
  };

  return (
    <>
      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="min-w-full text-sm">
          <thead className="border-b border-line">
            <tr>
              {ZILLOW_RANKING_ENABLED && (
                <SortHeader
                  field="rank"
                  label="Rank"
                  activeField={sortField}
                  direction={sortDirection}
                  onSort={handleSort}
                  className="w-44 px-2"
                />
              )}
              <th className="px-2 py-2">
                <span className="sr-only">Photo</span>
              </th>
              {SORT_COLUMNS.map(column => (
                <SortHeader
                  key={column.field}
                  {...column}
                  activeField={sortField}
                  direction={sortDirection}
                  onSort={handleSort}
                />
              ))}
              <th scope="col" className="px-4 py-2 text-left text-sm font-medium text-muted">
                Link
              </th>
              <th scope="col" className="px-4 py-2">
                <span className="sr-only">Compare</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rankedProperties.map((property, index) => (
              <tr
                key={`${property.address}-${index}`}
                className={`hover:bg-surface-raised transition-colors text-fg ${
                  canEditRank && editingRank !== property.address ? 'cursor-pointer' : ''
                }`}
                onClick={() => {
                  if (canEditRank && editingRank !== property.address) {
                    handleRankEdit(property.address, property.rank);
                  }
                }}
              >
                {ZILLOW_RANKING_ENABLED && (
                  <td className="px-2 py-3 text-center" onClick={e => e.stopPropagation()}>
                    {isLoggedIn && editingRank === property.address ? (
                      <div className="flex gap-1 justify-center">
                        <input
                          type="number"
                          min="1"
                          value={rankInputValue}
                          onChange={e => setRankInputValue(e.target.value)}
                          onKeyDown={e => {
                            if (e.key === 'Enter') {
                              handleRankSave(property.address);
                            } else if (e.key === 'Escape') {
                              handleRankCancel();
                            }
                          }}
                          className="w-12 px-1 py-1 border border-line rounded bg-surface text-fg text-center focus:outline-none focus:ring-2 focus:ring-focus"
                          autoFocus
                        />
                        <button
                          onClick={() => handleRankSave(property.address)}
                          className="px-1.5 py-1 bg-accent text-on-accent rounded text-xs hover:bg-accent-hover select-none cursor-pointer"
                        >
                          ✓
                        </button>
                        <button
                          onClick={() => handleRankClear(property.address)}
                          aria-label="Clear rank"
                          title="Clear rank"
                          className="px-1.5 py-1 text-muted hover:text-danger rounded select-none cursor-pointer"
                        >
                          <svg
                            className="h-3.5 w-3.5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            aria-hidden
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4h6v3"
                            />
                          </svg>
                        </button>
                        <button
                          onClick={handleRankCancel}
                          className="px-1.5 py-1 bg-surface-raised text-fg border border-line rounded text-xs hover:bg-line select-none cursor-pointer"
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <span className="font-semibold">{property.rank || '-'}</span>
                    )}
                  </td>
                )}
                <td className="px-2 py-3 text-center">
                  {property.image ? (
                    <div className="inline-block">
                      <Image
                        src={property.image}
                        alt={property.address}
                        width={100}
                        height={75}
                        className="rounded object-cover cursor-pointer"
                        onMouseEnter={() => handleImageMouseEnter(property.image)}
                        onMouseLeave={handleImageMouseLeave}
                      />
                    </div>
                  ) : (
                    <div className="w-[100px] h-[75px] bg-surface-raised rounded flex items-center justify-center text-xs text-muted mx-auto">
                      No Image
                    </div>
                  )}
                </td>
                <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                  <Link href={zillowPropertyRoute(property.id)} className="font-semibold text-link hover:underline">
                    {property.address}
                  </Link>
                </td>
                <td className="px-4 py-3 font-semibold tabular-nums">{formatCurrency(property.price)}</td>
                <td className="px-4 py-3">{property.beds}</td>
                <td className="px-4 py-3">{property.baths}</td>
                <td className="px-4 py-3">{property.sqft?.toLocaleString()}</td>
                <td className="px-4 py-3 whitespace-nowrap">
                  {property.commute ? formatCommute(property.commute) : '—'}
                </td>
                <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                  <a
                    href={property.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-link hover:underline"
                  >
                    View
                  </a>
                </td>
                <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                  <div className="flex gap-2">
                    <CompareToggle id={property.id} address={property.address} />
                    {canHide && <HideButton property={property} />}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Backups table for unranked properties */}
      {backupProperties.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 font-oswald text-xl text-fg">Backups</h2>
          <div className="overflow-x-auto rounded-xl border border-line bg-surface">
            <table className="min-w-full text-sm">
              <thead className="border-b border-line">
                <tr>
                  {canEditRank && (
                    <th scope="col" className="w-44 px-2 py-2 text-center text-sm font-medium text-muted">
                      Rank
                    </th>
                  )}
                  <th className="px-2 py-2">
                    <span className="sr-only">Photo</span>
                  </th>
                  {SORT_COLUMNS.map(column => (
                    <SortHeader
                      key={column.field}
                      {...column}
                      activeField={backupSortField}
                      direction={backupSortDirection}
                      onSort={handleBackupSort}
                    />
                  ))}
                  <th scope="col" className="px-4 py-2 text-left text-sm font-medium text-muted">
                    Link
                  </th>
                  <th scope="col" className="px-4 py-2">
                    <span className="sr-only">Compare</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {backupProperties.map((property, index) => (
                  <tr
                    key={`backup-${property.address}-${index}`}
                    className="hover:bg-surface-raised transition-colors text-fg"
                  >
                    {canEditRank && (
                      <td className="px-2 py-3 text-center">
                        <RankControl
                          address={property.address}
                          rank={null}
                          onSaved={rank => saveRank(property.address, rank)}
                        />
                      </td>
                    )}
                    <td className="px-2 py-3 text-center">
                      {property.image ? (
                        <div className="inline-block">
                          <Image
                            src={property.image}
                            alt={property.address}
                            width={100}
                            height={75}
                            className="rounded object-cover cursor-pointer"
                            onMouseEnter={() => handleImageMouseEnter(property.image)}
                            onMouseLeave={handleImageMouseLeave}
                          />
                        </div>
                      ) : (
                        <div className="w-[100px] h-[75px] bg-surface-raised rounded flex items-center justify-center text-xs text-muted mx-auto">
                          No Image
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                      <Link href={zillowPropertyRoute(property.id)} className="font-semibold text-link hover:underline">
                        {property.address}
                      </Link>
                    </td>
                    <td className="px-4 py-3 font-semibold tabular-nums">{formatCurrency(property.price)}</td>
                    <td className="px-4 py-3">{property.beds}</td>
                    <td className="px-4 py-3">{property.baths}</td>
                    <td className="px-4 py-3">{property.sqft?.toLocaleString()}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {property.commute ? formatCommute(property.commute) : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <a
                        href={property.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-link hover:underline"
                      >
                        View
                      </a>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                    <CompareToggle id={property.id} address={property.address} />
                    {canHide && <HideButton property={property} />}
                  </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Image preview overlay - centered on page */}
      {hoveredImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none bg-black/50">
          <Image
            src={hoveredImage}
            alt="Property preview"
            width={800}
            height={600}
            className="rounded-lg shadow-2xl object-cover max-w-[90vw] max-h-[90vh]"
          />
        </div>
      )}
    </>
  );
};

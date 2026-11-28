'use client';

import { useState, useMemo } from 'react';
import Image from 'next/image';
import type { ZillowProperty } from '@/types/zillow';
import { setPropertyRank } from '@/api/propertyRankings';
import { ZILLOW_RANKING_ENABLED } from '@/constants/zillow';
import { formatCommute } from '@/utils/zillow';

type SortField = keyof ZillowProperty;
type SortDirection = 'asc' | 'desc';

interface PropertyTableProps {
  properties: ZillowProperty[];
  isLoggedIn: boolean;
}

export const PropertyTable = ({ properties, isLoggedIn }: PropertyTableProps) => {
  const [sortField, setSortField] = useState<SortField>('rank');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [backupSortField, setBackupSortField] = useState<SortField>('price');
  const [backupSortDirection, setBackupSortDirection] = useState<SortDirection>('desc');
  const [propertiesWithRanks, setPropertiesWithRanks] = useState<ZillowProperty[]>(properties);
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
          setPropertiesWithRanks(prev => prev.map(p => (p.address === address ? { ...p, rank } : p)));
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

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <span className="text-[var(--color-brand-300)] ml-1">↕</span>;
    }
    return sortDirection === 'asc' ? (
      <span className="ml-1 text-[var(--color-brand-200)]">↑</span>
    ) : (
      <span className="ml-1 text-[var(--color-brand-200)]">↓</span>
    );
  };

  const getBackupSortIcon = (field: SortField) => {
    if (backupSortField !== field) {
      return <span className="text-neutral-400 ml-1">↕</span>;
    }
    return backupSortDirection === 'asc' ? (
      <span className="ml-1 text-[var(--color-brand-200)]">↑</span>
    ) : (
      <span className="ml-1 text-[var(--color-brand-200)]">↓</span>
    );
  };

  const formatCurrency = (value: string) => {
    const num = parseFloat(value.replace(/[^0-9.-]+/g, ''));
    return isNaN(num) ? value : `$${num.toLocaleString()}`;
  };

  return (
    <>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-[var(--color-brand-100)]/85 rounded-lg overflow-hidden shadow-2xl backdrop-blur-sm">
          <thead className="bg-[var(--color-brand-700)] text-white">
            <tr>
              {ZILLOW_RANKING_ENABLED && (
                <th
                  className="px-2 py-3 text-center cursor-pointer hover:bg-[var(--color-brand-800)]/80 transition-colors select-none w-20"
                  onClick={() => handleSort('rank')}
                >
                  Rank {getSortIcon('rank')}
                </th>
              )}
              <th className="px-4 py-3 text-left"></th>
              <th
                className="px-4 py-3 text-left cursor-pointer hover:bg-[var(--color-brand-800)]/80 transition-colors select-none"
                onClick={() => handleSort('address')}
              >
                Address {getSortIcon('address')}
              </th>
              <th
                className="px-4 py-3 text-left cursor-pointer hover:bg-[var(--color-brand-800)]/80 transition-colors select-none"
                onClick={() => handleSort('price')}
              >
                Rent {getSortIcon('price')}
              </th>
              <th
                className="px-4 py-3 text-left cursor-pointer hover:bg-[var(--color-brand-800)]/80 transition-colors select-none"
                onClick={() => handleSort('beds')}
              >
                Beds {getSortIcon('beds')}
              </th>
              <th
                className="px-4 py-3 text-left cursor-pointer hover:bg-[var(--color-brand-800)]/80 transition-colors select-none"
                onClick={() => handleSort('baths')}
              >
                Baths {getSortIcon('baths')}
              </th>
              <th
                className="px-4 py-3 text-left cursor-pointer hover:bg-[var(--color-brand-800)]/80 transition-colors select-none"
                onClick={() => handleSort('sqft')}
              >
                Sqft {getSortIcon('sqft')}
              </th>
              <th
                className="px-4 py-3 text-left cursor-pointer hover:bg-[var(--color-brand-800)]/80 transition-colors select-none"
                onClick={() => handleSort('commute')}
              >
                Commute {getSortIcon('commute')}
              </th>
              <th className="px-4 py-3 text-left">Link</th>
            </tr>
          </thead>
          <tbody>
            {rankedProperties.map((property, index) => (
              <tr
                key={`${property.address}-${index}`}
                className={`hover:bg-[var(--color-brand-200)]/60 transition-colors text-neutral-700 ${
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
                          className="w-12 px-1 py-1 border border-[var(--color-brand-300)] rounded bg-white text-neutral-700 text-center focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-500)]"
                          autoFocus
                        />
                        <button
                          onClick={() => handleRankSave(property.address)}
                          className="px-1.5 py-1 bg-[var(--color-brand-600)] text-white rounded text-xs hover:bg-[var(--color-brand-700)] select-none cursor-pointer"
                        >
                          ✓
                        </button>
                        <button
                          onClick={handleRankCancel}
                          className="px-1.5 py-1 bg-neutral-500 text-white rounded text-xs hover:bg-neutral-600 select-none cursor-pointer"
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
                    <div className="w-[100px] h-[75px] bg-[var(--color-brand-200)] rounded flex items-center justify-center text-xs text-[var(--color-brand-700)] mx-auto">
                      No Image
                    </div>
                  )}
                </td>
                <td className="px-4 py-3">{property.address}</td>
                <td className="px-4 py-3">{formatCurrency(property.price)}</td>
                <td className="px-4 py-3">{property.beds}</td>
                <td className="px-4 py-3">{property.baths}</td>
                <td className="px-4 py-3">{property.sqft?.toLocaleString()}</td>
                <td className="px-4 py-3 whitespace-nowrap">{property.commute ? formatCommute(property.commute) : '—'}</td>
                <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                  <a
                    href={property.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[var(--color-brand-700)] hover:text-[var(--color-brand-800)] underline font-semibold"
                  >
                    View
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Backups table for unranked properties */}
      {backupProperties.length > 0 && (
        <div className="overflow-x-auto mt-8">
          <h3 className="text-xl font-semibold text-white mb-4">Backups</h3>
          <table className="min-w-full bg-[var(--color-brand-100)]/85 rounded-lg overflow-hidden shadow-2xl backdrop-blur-sm">
            <thead className="bg-gradient-to-r from-gray-700 to-gray-600 text-white">
              <tr>
                <th className="px-4 py-3 text-left"></th>
                <th
                  className="px-4 py-3 text-left cursor-pointer hover:bg-gray-800/80 transition-colors select-none"
                  onClick={() => handleBackupSort('address')}
                >
                  Address {getBackupSortIcon('address')}
                </th>
                <th
                  className="px-4 py-3 text-left cursor-pointer hover:bg-gray-800/80 transition-colors select-none"
                  onClick={() => handleBackupSort('price')}
                >
                  Rent {getBackupSortIcon('price')}
                </th>
                <th
                  className="px-4 py-3 text-left cursor-pointer hover:bg-gray-800/80 transition-colors select-none"
                  onClick={() => handleBackupSort('beds')}
                >
                  Beds {getBackupSortIcon('beds')}
                </th>
                <th
                  className="px-4 py-3 text-left cursor-pointer hover:bg-gray-800/80 transition-colors select-none"
                  onClick={() => handleBackupSort('baths')}
                >
                  Baths {getBackupSortIcon('baths')}
                </th>
                <th
                  className="px-4 py-3 text-left cursor-pointer hover:bg-gray-800/80 transition-colors select-none"
                  onClick={() => handleBackupSort('sqft')}
                >
                  Sqft {getBackupSortIcon('sqft')}
                </th>
                <th
                  className="px-4 py-3 text-left cursor-pointer hover:bg-gray-800/80 transition-colors select-none"
                  onClick={() => handleBackupSort('commute')}
                >
                  Commute {getBackupSortIcon('commute')}
                </th>
                <th className="px-4 py-3 text-left">Link</th>
              </tr>
            </thead>
            <tbody>
              {backupProperties.map((property, index) => (
                <tr
                  key={`backup-${property.address}-${index}`}
                  className="hover:bg-[var(--color-brand-200)]/60 transition-colors text-neutral-700"
                >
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
                      <div className="w-[100px] h-[75px] bg-[var(--color-brand-200)] rounded flex items-center justify-center text-xs text-[var(--color-brand-700)] mx-auto">
                        No Image
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">{property.address}</td>
                  <td className="px-4 py-3">{formatCurrency(property.price)}</td>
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
                      className="text-[var(--color-brand-700)] hover:text-[var(--color-brand-800)] underline font-semibold"
                    >
                      View
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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

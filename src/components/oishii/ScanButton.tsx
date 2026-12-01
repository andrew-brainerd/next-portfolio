'use client';

import { useState } from 'react';

import { scanPantry } from '@/api/oishii';
import { gmailConnectUrl } from '@/components/oishii/GmailConnectCard';
import { Button, ButtonLink, ReceiptIcon } from '@/components/oishii/OishiiUI';
import type { AuthResponse } from '@/types/firebase';
import type { ScanSummary } from '@/types/oishii';

interface ScanButtonProps {
  pantryId: string;
  gmailConnected: boolean;
  onScanned: (result: AuthResponse) => void | Promise<void>;
}

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

const describeScan = (summary: ScanSummary): string => {
  if (summary.emailsFound === 0) return 'No Instacart receipts found in your Gmail.';
  const parts = [`${plural(summary.itemsAdded, 'new item')}`, `${summary.itemsMerged} merged`];
  if (summary.skippedAlreadySeen > 0) parts.push(`${summary.skippedAlreadySeen} already imported`);
  return `Found ${plural(summary.emailsFound, 'receipt')}: ${parts.join(', ')}.`;
};

// Scans the current user's own Gmail for Instacart receipts into this pantry; without Gmail it links to connect
export const ScanButton = ({ pantryId, gmailConnected, onScanned }: ScanButtonProps) => {
  const [busy, setBusy] = useState(false);

  if (!gmailConnected) {
    return (
      <ButtonLink href={gmailConnectUrl()} variant="secondary" title="Connect Gmail to scan Instacart receipts">
        <ReceiptIcon />
        Connect Gmail to scan
      </ButtonLink>
    );
  }

  const handleScan = async () => {
    setBusy(true);
    try {
      await onScanned({ isError: false, message: describeScan(await scanPantry(pantryId)) });
    } catch (err) {
      console.error(err);
      await onScanned({ isError: true, message: 'Scan failed. Please try again.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button variant="secondary" onClick={handleScan} disabled={busy}>
      <ReceiptIcon />
      {busy ? 'Scanning…' : 'Scan receipts'}
    </Button>
  );
};

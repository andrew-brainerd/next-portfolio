'use client';

import { Button, buttonClass } from '@/components/Button';
import { CompareBar } from '@/components/zillow/CompareBar';
import { CompareToggle } from '@/components/zillow/CompareToggle';
import { FavoritesButton } from '@/components/zillow/FavoritesButton';
import { GooglePanel } from '@/components/zillow/GooglePanel';
import { HideButton } from '@/components/zillow/HideButton';
import { useGoogleAsk } from '@/hooks/useGoogleAsk';
import type { ZillowProperty } from '@/types/zillow';
import { hasStreetAddress } from '@/utils/zillow';

interface PropertyActionsProps {
  property: ZillowProperty;
  canAskGoogle: boolean;
}

export const PropertyActions = ({ property, canAskGoogle }: PropertyActionsProps) => {
  const { googleAsk, askGoogle, closeGoogle } = useGoogleAsk();
  return (
    <>
      <div className="flex flex-wrap gap-2">
        <a href={property.link} target="_blank" rel="noopener noreferrer" className={buttonClass('primary', 'sm')}>
          View on Zillow
        </a>
        <CompareToggle id={property.id} address={property.address} />
        {canAskGoogle && hasStreetAddress(property.address) && (
          <Button variant="secondary" size="sm" onClick={() => askGoogle(property)}>
            Ask Google
          </Button>
        )}
        {canAskGoogle && <FavoritesButton property={property} shortcut />}
        {canAskGoogle && <HideButton property={property} />}
      </div>
      <GooglePanel googleAsk={googleAsk} onAsk={askGoogle} onClose={closeGoogle} />
      <CompareBar />
    </>
  );
};

'use client';

import dynamic from 'next/dynamic';
import { Loading } from '@/components/Loading';
import type { ZillowProperty } from '@/types/zillow';

const PropertyViews = dynamic(() => import('@/components/zillow/PropertyViews').then(m => m.PropertyViews), {
  loading: () => <Loading />,
  ssr: false
});

interface PropertyViewsWrapperProps {
  properties: ZillowProperty[];
  isLoggedIn: boolean;
  onAskGoogle?: (property: ZillowProperty) => void;
}

export const PropertyViewsWrapper = ({ properties, isLoggedIn, onAskGoogle }: PropertyViewsWrapperProps) => {
  return <PropertyViews properties={properties} isLoggedIn={isLoggedIn} onAskGoogle={onAskGoogle} />;
};

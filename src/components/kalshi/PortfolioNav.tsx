'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const tabs = [
  { href: '/kalshme/positions', label: 'Positions' },
  { href: '/kalshme/settlements', label: 'Settlements' }
];

export const PortfolioNav = () => {
  const pathname = usePathname();

  return (
    <div className="flex border-b border-line mb-6">
      {tabs.map(tab => {
        const isActive = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`px-6 py-3 font-medium transition-colors relative ${
              isActive ? 'text-fg' : 'text-muted hover:text-fg'
            }`}
          >
            {tab.label}
            {isActive && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent" />}
          </Link>
        );
      })}
      <div className="flex-1 flex justify-end items-center pr-2">
        <Link href="/kalshme/orders" className="text-link hover:opacity-80 text-sm">
          View Orders →
        </Link>
      </div>
    </div>
  );
};

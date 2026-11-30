'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const tabs = [
  { href: '/kalshme/positions', label: 'Positions' },
  { href: '/kalshme/settlements', label: 'Settlements' },
  { href: '/kalshme/orders', label: 'Orders' }
];

export const PortfolioNav = () => {
  const pathname = usePathname();

  return (
    <nav className="mb-8 flex items-center gap-6 border-b border-line" aria-label="Portfolio">
      {tabs.map(tab => {
        const isActive = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={isActive ? 'page' : undefined}
            className={`relative py-3 font-medium transition-colors ${isActive ? 'text-fg' : 'text-muted hover:text-fg'}`}
          >
            {tab.label}
            {isActive && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-accent" />}
          </Link>
        );
      })}
    </nav>
  );
};

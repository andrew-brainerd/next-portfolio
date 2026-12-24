'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

const IGNORED_KEYS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'Tab', 'CapsLock']);

// A Windows 95 blue screen for unknown routes; any key or tap goes home. Covers the site nav on purpose.
export const Win95NotFound = () => {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const goHome = (e: KeyboardEvent) => {
      if (IGNORED_KEYS.has(e.key) || e.metaKey || e.ctrlKey) return;
      router.push('/');
    };
    window.addEventListener('keydown', goHome);
    return () => window.removeEventListener('keydown', goHome);
  }, [router]);

  return (
    <div
      onClick={() => router.push('/')}
      className="fixed inset-0 z-[100] flex cursor-pointer items-center justify-center overflow-y-auto bg-[#1e3a5f] p-6 font-roboto text-sm leading-relaxed text-[#ffffff] sm:text-base"
    >
      <div className="w-full max-w-2xl">
        <p className="mb-6 text-center">
          <span className="bg-[#aaaaaa] px-2 font-bold text-[#1e3a5f]">Brainerd Dev</span>
        </p>
        <h1 className="mb-6">
          A fatal exception 404 has occurred at 0028:C0DE0404 in VxD BRAINERD(01) + 00000404. The page{' '}
          <span className="break-all">“{pathname}”</span> could not be found.
        </h1>
        <ul className="mb-8 space-y-2">
          <li className="flex gap-3">
            <span aria-hidden="true">*</span>
            <span>
              Press any key to{' '}
              <Link href="/" onClick={e => e.stopPropagation()} className="underline">
                return to the home page
              </Link>
              .
            </span>
          </li>
          <li className="flex gap-3">
            <span aria-hidden="true">*</span>
            <span>
              Press CTRL+ALT+DEL to restart your computer. You will lose any unsaved information in all
              applications.
            </span>
          </li>
        </ul>
        <p className="text-center">
          Press any key to continue <span className="animate-pulse">_</span>
        </p>
      </div>
    </div>
  );
};

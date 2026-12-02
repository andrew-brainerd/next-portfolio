'use client';

import { AccountSettings } from 'components/settings/AccountSettings';
import { SteamLinkSettings } from 'components/settings/SteamLinkSettings';
import { CondensateSettings } from 'components/settings/CondensateSettings';
import { AppearanceSettings } from 'components/settings/AppearanceSettings';

export const SettingsHub = () => (
  <main className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-6 sm:py-8">
    <header className="mb-8">
      <h1 className="font-oswald text-4xl text-fg sm:text-5xl">Settings</h1>
      <p className="mt-1 text-muted">Manage your account and appearance.</p>
    </header>

    <AccountSettings />
    <SteamLinkSettings />
    <CondensateSettings />
    <AppearanceSettings />
  </main>
);

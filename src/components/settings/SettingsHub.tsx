'use client';

import { ProfilePictureSettings } from 'components/settings/ProfilePictureSettings';
import { DisplayNameSettings } from 'components/settings/DisplayNameSettings';
import { SteamLinkSettings } from 'components/settings/SteamLinkSettings';
import { CondensateSettings } from 'components/settings/CondensateSettings';
import { AppearanceSettings } from 'components/settings/AppearanceSettings';

export const SettingsHub = () => (
  <main className="min-h-screen py-12 px-6">
    <div className="container mx-auto max-w-2xl">
      <h1 className="text-3xl font-bold mb-2">Settings</h1>
      <p className="text-muted mb-8">Manage your account and appearance.</p>

      <section className="mb-10">
        <h2 className="text-xl font-semibold mb-4 text-fg">Account</h2>
        <ProfilePictureSettings />
        <DisplayNameSettings />
      </section>

      <SteamLinkSettings />

      <CondensateSettings />

      <AppearanceSettings />
    </div>
  </main>
);

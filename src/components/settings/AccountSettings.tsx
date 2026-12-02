'use client';

import { ProfilePictureSettings } from 'components/settings/ProfilePictureSettings';
import { DisplayNameSettings } from 'components/settings/DisplayNameSettings';

export const AccountSettings = () => (
  <section className="mb-10">
    <h2 className="mb-4 font-oswald text-2xl text-fg">Account</h2>
    <ProfilePictureSettings />
    <DisplayNameSettings />
  </section>
);

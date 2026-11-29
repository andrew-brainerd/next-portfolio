'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { PrimaryButton } from '@/components/auth/AuthButtons';
import { GroupForm } from '@/components/keiken/GroupForm';
import { SidePanel } from '@/components/keiken/SidePanel';
import { KEIKEN_ROUTE } from '@/constants/routes';

interface NewGroupButtonProps {
  label?: string;
}

export const NewGroupButton = ({ label = '+ New group' }: NewGroupButtonProps) => {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <>
      <PrimaryButton type="button" className="!w-auto px-4" onClick={() => setOpen(true)}>
        {label}
      </PrimaryButton>
      <SidePanel open={open} title="New group" onClose={() => setOpen(false)}>
        <GroupForm onSaved={group => router.push(`${KEIKEN_ROUTE}/${group.experienceGroupId}`)} />
      </SidePanel>
    </>
  );
};

import { MonitorIcon } from '@/components/icons/MonitorIcon';
import { MoonIcon } from '@/components/icons/MoonIcon';
import { SunIcon } from '@/components/icons/SunIcon';
import type { ColorModeOption } from '@/types/theme';

export const COLOR_MODE_OPTIONS: ColorModeOption[] = [
  { value: 'system', label: 'System', Icon: MonitorIcon },
  { value: 'light', label: 'Light', Icon: SunIcon },
  { value: 'dark', label: 'Dark', Icon: MoonIcon }
];

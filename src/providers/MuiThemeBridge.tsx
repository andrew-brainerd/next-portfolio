'use client';

import { usePathname } from 'next/navigation';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { TOKEN_MUI_THEME_OPTIONS } from '@/constants/muiTheme';
import { THEME_MIGRATED_ROUTES } from '@/constants/themeRoutes';
import { isThemeMigratedRoute } from '@/utils/theme';

// MUI's own light/dark palettes switch on the site's data-color-mode attribute. ThemeProvider owns that attribute,
// so MUI must not write it (colorSchemeNode) or persist a mode of its own (storageManager).
const tokenMuiTheme = createTheme({
  cssVariables: { colorSchemeSelector: 'data-color-mode' },
  colorSchemes: { light: true, dark: true },
  ...TOKEN_MUI_THEME_OPTIONS
});

interface MuiThemeBridgeProps {
  children: React.ReactNode;
}

// Unmigrated routes keep MUI's default look until they move onto the tokens
export const MuiThemeBridge = ({ children }: MuiThemeBridgeProps) => {
  const pathname = usePathname();

  if (!isThemeMigratedRoute(pathname, THEME_MIGRATED_ROUTES)) return <>{children}</>;

  return (
    <ThemeProvider theme={tokenMuiTheme} colorSchemeNode={null} storageManager={null}>
      {children}
    </ThemeProvider>
  );
};

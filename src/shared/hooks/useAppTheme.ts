import { useColorScheme } from 'react-native';
import { Colors } from '../theme';
import { useThemeStore } from '../store/themeStore';
import type { ThemeColors } from '../theme';

export function useAppTheme(): { colors: ThemeColors; isDark: boolean } {
  const systemScheme = useColorScheme();
  const preference = useThemeStore(s => s.preference);

  const isDark =
    preference === 'dark' ? true : preference === 'light' ? false : systemScheme === 'dark';

  return { colors: isDark ? Colors.dark : Colors.light, isDark };
}

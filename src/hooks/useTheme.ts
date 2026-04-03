import { useColorScheme } from 'react-native';
import { getTheme, Theme } from '../constants/theme';

export const useTheme = (): Theme => {
  const colorScheme = useColorScheme();
  return getTheme(colorScheme);
};

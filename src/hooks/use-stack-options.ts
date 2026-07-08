import { DisplayFont } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";


export function useStackOptions() {
  const theme = useTheme();
  return {
    headerStyle: { backgroundColor: theme.background },
    headerShadowVisible: false,
    headerTintColor: theme.accent,
    headerTitleStyle: { fontFamily: DisplayFont.semibold, color: theme.text },
    contentStyle: { backgroundColor: theme.background },
  };
}

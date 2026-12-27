import { spacing } from './spacing';
import { dimensions } from './dimensions';

export const layout = {
  screenPaddingHorizontal: spacing.xl,
  sectionGap: spacing.xxl,
  cardGap: spacing.md,
  listGap: spacing.sm,
  contentMaxWidth: 560,
  tabBarReserve: 96,
  dashboardBottomPadding: 140,
  dimensions,
} as const;

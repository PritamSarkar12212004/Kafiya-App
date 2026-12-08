import { makeStyles } from '../../../../core/theme';

export const useCollectionStyles = makeStyles(
  ({ colors, spacing, radius, size, shadow }) => ({
    header: {
      backgroundColor: colors.surface,
      borderBottomWidth: size.hairline,
      borderBottomColor: colors.border,
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.md,
    },
    headerTopRow: {
      height: size.header,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    backBtn: {
      width: size.controlSm,
      height: size.controlSm,
      borderRadius: radius.pill,
      backgroundColor: colors.surfaceSunken,
      borderWidth: size.hairline,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    countPill: {
      paddingHorizontal: spacing.sm + 2,
      paddingVertical: 3,
      borderRadius: radius.pill,
      backgroundColor: colors.accentSoft,
    },
    headerMeta: {
      gap: 2,
      marginTop: spacing.xs,
    },
    listContent: {
      padding: spacing.lg,
      gap: spacing.md,
      paddingBottom: spacing['4xl'],
    },
    recipeCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: radius.xl,
      borderWidth: size.hairline,
      borderColor: colors.border,
      padding: spacing.md,
      gap: spacing.md,
      ...shadow.xs,
    },
    rankBadge: {
      width: 52,
      height: 52,
      borderRadius: radius.lg,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cardBody: {
      flex: 1,
      gap: 3,
    },
    cardMetaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      marginTop: 2,
    },
    specPill: {
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
      borderRadius: radius.pill,
      backgroundColor: colors.surfaceSunken,
    },
    arrowCircle: {
      width: 32,
      height: 32,
      borderRadius: radius.pill,
      backgroundColor: colors.accentSoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
  }),
);

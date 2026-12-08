import { makeStyles } from '../../../../core/theme';

export const useRecipeDetailStyles = makeStyles(
  ({ colors, spacing, radius, size, shadow }) => ({
    scrollContent: {
      paddingBottom: spacing['5xl'],
    },

    /* Dark Espresso Hero Banner */
    heroSection: {
      backgroundColor: '#1E1610',
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.lg,
      borderBottomLeftRadius: radius.xl,
      borderBottomRightRadius: radius.xl,
    },
    heroTopBar: {
      height: size.header,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    backBtn: {
      width: size.controlSm,
      height: size.controlSm,
      borderRadius: radius.pill,
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
      borderWidth: size.hairline,
      borderColor: 'rgba(243, 220, 171, 0.25)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    methodPill: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: radius.pill,
      backgroundColor: 'rgba(216, 175, 102, 0.16)',
      borderWidth: size.hairline,
      borderColor: 'rgba(216, 175, 102, 0.35)',
    },
    methodText: {
      color: '#F3DCAB',
      fontSize: 10,
      lineHeight: 13,
      letterSpacing: 1.2,
    },
    heroCenter: {
      alignItems: 'center',
      marginTop: spacing.xs,
      gap: spacing.xs + 2,
    },
    heroImageRing: {
      width: 96,
      height: 96,
      borderRadius: radius.pill,
      borderWidth: 1.5,
      borderColor: 'rgba(216, 175, 102, 0.45)',
      padding: 4,
      alignItems: 'center',
      justifyContent: 'center',
    },
    heroImageWrap: {
      width: '100%',
      height: '100%',
      borderRadius: radius.pill,
      overflow: 'hidden',
      backgroundColor: 'rgba(216, 175, 102, 0.12)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    heroImage: {
      width: '100%',
      height: '100%',
    },
    heroTitle: {
      color: '#FBF5EA',
      textAlign: 'center',
    },
    heroDesc: {
      color: 'rgba(246, 239, 228, 0.76)',
      textAlign: 'center',
      paddingHorizontal: spacing.sm,
    },
    heroPillsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      marginTop: spacing.xs,
    },
    heroMetaPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: spacing.sm + 2,
      paddingVertical: spacing.xs,
      borderRadius: radius.pill,
      backgroundColor: 'rgba(255, 255, 255, 0.08)',
    },
    heroMetaText: {
      color: '#EBCB90',
      fontSize: 11,
      lineHeight: 14,
    },

    /* Body Container */
    body: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.xl,
      gap: spacing.xl,
    },

    /* Quantity Scaler Card */
    scalerCard: {
      backgroundColor: colors.surface,
      borderRadius: radius.xl,
      borderWidth: size.hairline,
      borderColor: colors.border,
      padding: spacing.lg,
      gap: spacing.md,
      ...shadow.sm,
    },
    scalerTopRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    stepperWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      backgroundColor: colors.surfaceSunken,
      borderRadius: radius.pill,
      padding: 4,
      borderWidth: size.hairline,
      borderColor: colors.border,
    },
    stepperBtn: {
      width: 34,
      height: 34,
      borderRadius: radius.pill,
      backgroundColor: colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
      ...shadow.xs,
    },
    stepperBtnDisabled: {
      opacity: 0.35,
    },
    stepperValue: {
      minWidth: 26,
      textAlign: 'center',
      fontVariant: ['tabular-nums'],
    },
    presetRow: {
      flexDirection: 'row',
      gap: spacing.sm,
    },
    presetChip: {
      flex: 1,
      height: 34,
      borderRadius: radius.pill,
      backgroundColor: colors.surfaceSunken,
      borderWidth: size.hairline,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    presetChipActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },

    /* Brew Specs 2x2 Grid */
    specsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm + 2,
    },
    specTile: {
      width: '48.2%',
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: size.hairline,
      borderColor: colors.border,
      padding: spacing.md,
      gap: 4,
      ...shadow.xs,
    },
    specHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },

    /* Section Header */
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: spacing.sm,
    },
    scaledBadge: {
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
      borderRadius: radius.pill,
      backgroundColor: colors.accentSoft,
    },

    /* Ingredients Card */
    ingredientsCard: {
      backgroundColor: colors.surface,
      borderRadius: radius.xl,
      borderWidth: size.hairline,
      borderColor: colors.border,
      overflow: 'hidden',
      ...shadow.xs,
    },
    ingredientRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
      borderBottomWidth: size.hairline,
      borderBottomColor: colors.border,
    },
    ingredientRowLast: {
      borderBottomWidth: 0,
    },
    ingredientAmount: {
      fontVariant: ['tabular-nums'],
    },

    /* Taste Profile */
    tasteCard: {
      backgroundColor: colors.surface,
      borderRadius: radius.xl,
      borderWidth: size.hairline,
      borderColor: colors.border,
      padding: spacing.lg,
      gap: spacing.md,
      ...shadow.xs,
    },
    tasteRow: {
      gap: 6,
    },
    tasteLabelRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    tasteTrack: {
      height: 6,
      borderRadius: radius.pill,
      backgroundColor: colors.surfaceSunken,
      overflow: 'hidden',
    },
    tasteFill: {
      height: 6,
      borderRadius: radius.pill,
      backgroundColor: colors.accent,
    },

    /* Equipment Chips */
    chipWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
    equipChip: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs + 2,
      borderRadius: radius.pill,
      backgroundColor: colors.surface,
      borderWidth: size.hairline,
      borderColor: colors.border,
    },

    /* Interactive Steps */
    stepsList: {
      gap: spacing.md,
    },
    stepCard: {
      flexDirection: 'row',
      gap: spacing.md,
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: size.hairline,
      borderColor: colors.border,
      padding: spacing.md,
    },
    stepCardDone: {
      opacity: 0.58,
      borderColor: colors.accent,
    },
    stepBadge: {
      width: 28,
      height: 28,
      borderRadius: radius.pill,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    stepBadgeDone: {
      backgroundColor: colors.success,
    },
    stepBody: {
      flex: 1,
      gap: spacing.xs,
    },
    stepTextDone: {
      textDecorationLine: 'line-through',
    },
    stepDurationPill: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
      borderRadius: radius.pill,
      backgroundColor: colors.accentSoft,
    },
  }),
);

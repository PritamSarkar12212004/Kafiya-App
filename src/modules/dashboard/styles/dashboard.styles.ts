import { Platform } from 'react-native';
import { makeStyles } from '../../../core/theme';

export const FAMOUS_CARD_WIDTH = 248;

export const useDashboardStyles = makeStyles(
  ({ colors, spacing, radius, size, shadow }) => ({
    scrollContent: {
      paddingBottom: spacing['4xl'],
    },

    /* Top Greeting Strip */
    introWrap: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.lg,
      paddingBottom: spacing.xs,
    },
    introRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    introTitle: {
      marginTop: spacing['2xs'],
    },
    searchIconBtn: {
      width: size.control,
      height: size.control,
      borderRadius: radius.pill,
      backgroundColor: colors.surface,
      borderWidth: size.hairline,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
      ...shadow.xs,
    },

    /* Section Header */
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.lg,
      marginTop: spacing.xl,
      marginBottom: spacing.md,
    },
    sectionCount: {
      paddingHorizontal: spacing.sm,
      paddingVertical: 3,
      borderRadius: radius.pill,
      backgroundColor: colors.surfaceSunken,
    },

    /* Top 10 Dark Luxury Poster Carousel */
    carouselContent: {
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
      gap: spacing.md,
    },
    famousCard: {
      width: FAMOUS_CARD_WIDTH,
      height: 286,
      borderRadius: radius.xl,
      padding: spacing.lg,
      justifyContent: 'space-between',
      overflow: 'hidden',
      borderWidth: size.hairline,
      borderColor: 'rgba(216, 175, 102, 0.24)',
      ...(Platform.OS === 'ios' ? shadow.md : {}),
    },
    famousTopRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    rankText: {
      fontSize: 28,
      lineHeight: 32,
      color: 'rgba(243, 220, 171, 0.34)',
      fontVariant: ['tabular-nums'],
    },
    originBadge: {
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
      borderRadius: radius.pill,
      backgroundColor: 'rgba(255, 255, 255, 0.09)',
      borderWidth: size.hairline,
      borderColor: 'rgba(243, 220, 171, 0.28)',
    },
    originText: {
      color: '#F3DCAB',
      fontSize: 10,
      lineHeight: 12,
      letterSpacing: 1.2,
    },
    medallionWrap: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    medallionOuter: {
      width: 98,
      height: 98,
      borderRadius: 49,
      borderWidth: 1,
      borderColor: 'rgba(216, 175, 102, 0.36)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    medallionInner: {
      width: 84,
      height: 84,
      borderRadius: 42,
      backgroundColor: 'rgba(216, 175, 102, 0.14)',
      overflow: 'hidden',
      alignItems: 'center',
      justifyContent: 'center',
    },
    medallionImage: {
      width: 84,
      height: 84,
      borderRadius: 42,
    },
    famousFooter: {
      gap: spacing.xs,
    },
    famousTitle: {
      color: '#FBF5EA',
    },
    famousNote: {
      color: 'rgba(246, 239, 228, 0.72)',
    },
    famousBottomBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: spacing.xs,
      paddingTop: spacing.sm,
      borderTopWidth: size.hairline,
      borderTopColor: 'rgba(255, 255, 255, 0.12)',
    },
    specText: {
      color: '#EBCB90',
      fontSize: 11,
      lineHeight: 14,
    },
    goCircle: {
      width: 28,
      height: 28,
      borderRadius: radius.pill,
      backgroundColor: '#D8AF66',
      alignItems: 'center',
      justifyContent: 'center',
    },

    /* Full-Width Editorial Category Cards */
    categoryList: {
      paddingHorizontal: spacing.lg,
      gap: spacing.md,
    },
    catCard: {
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
    catThumbWrap: {
      width: 68,
      height: 68,
      borderRadius: radius.lg,
      backgroundColor: colors.surfaceSunken,
      borderWidth: size.hairline,
      borderColor: colors.border,
      overflow: 'hidden',
      alignItems: 'center',
      justifyContent: 'center',
    },
    catThumbImage: {
      width: '100%',
      height: '100%',
    },
    catBody: {
      flex: 1,
      gap: 3,
    },
    catTitle: {
      fontSize: 16,
      lineHeight: 21,
    },
    catMetaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 2,
    },
    catCountPill: {
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
      borderRadius: radius.pill,
      backgroundColor: colors.accentSoft,
    },
    catCountText: {
      fontSize: 11,
      lineHeight: 14,
    },
    catArrowCircle: {
      width: 32,
      height: 32,
      borderRadius: radius.pill,
      backgroundColor: colors.surfaceSunken,
      alignItems: 'center',
      justifyContent: 'center',
    },
  }),
);

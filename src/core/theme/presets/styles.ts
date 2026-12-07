/**
 * @module core/theme/presets/styles
 *
 * Reusable component style recipes (cards, chips, buttons, brew steps,
 * taste bars, inputs, sheets, and navigation bars). Screens compose these
 * recipes instead of hardcoding colors or spacing values.
 */
import { StyleSheet } from 'react-native';
import type { ThemeBase } from '../tokens/types';

export function createStyles(t: ThemeBase) {
  const { colors: c, spacing: s, radius: r, size: z, text: type, shadow: sh } = t;

  return StyleSheet.create({
    /* ------------------------------------------------------------ layout */
    screen: { flex: 1, backgroundColor: c.background },
    screenContent: { paddingHorizontal: s.lg, paddingBottom: s['4xl'] },
    rowBetween: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: s.md,
    },
    divider: { height: z.hairline, backgroundColor: c.border },
    dividerInset: {
      height: z.hairline,
      backgroundColor: c.border,
      marginLeft: s.lg,
    },

    /* ------------------------------------------------------------ header */
    headerRow: {
      height: z.header,
      flexDirection: 'row',
      alignItems: 'center',
      gap: s.md,
      paddingHorizontal: s.lg,
      backgroundColor: c.surfaceGlass,
      borderBottomWidth: z.hairline,
      borderBottomColor: c.border,
    },
    headerTitle: { ...type.title, color: c.text, flexShrink: 1 },
    headerSubtitle: { ...type.caption, color: c.textTertiary },

    /* -------------------------------------------------------------- hero */
    hero: {
      borderRadius: r.xl,
      padding: s['2xl'],
      overflow: 'hidden',
      backgroundColor: c.primary,
      ...sh.md,
    },
    heroEyebrow: { ...type.overline, color: c.accent, marginBottom: s.md },
    heroTitle: { ...type.displayXl, color: c.onPrimary },
    heroLede: {
      ...type.body,
      color: c.onPrimary,
      opacity: 0.78,
      marginTop: s.sm,
    },

    /* ----------------------------------------------------------- section */
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      gap: s.md,
      marginTop: s['3xl'],
      marginBottom: s.md,
    },
    sectionEyebrow: { ...type.overline, color: c.accentStrong, marginBottom: s.xs },
    sectionTitle: { ...type.h2, color: c.text },
    sectionAction: { ...type.labelStrong, color: c.accentStrong },
    sectionHint: { ...type.caption, color: c.textTertiary },

    /* ------------------------------------------------------------- card */
    card: {
      backgroundColor: c.surface,
      borderWidth: z.hairline,
      borderColor: c.border,
      borderRadius: r.lg,
      padding: s.lg,
      ...sh.sm,
    },
    cardFlat: {
      backgroundColor: c.surfaceSunken,
      borderRadius: r.lg,
      padding: s.lg,
    },
    cardPressed: { opacity: 0.9, transform: [{ scale: 0.995 }] },
    cardMedia: {
      height: 148,
      borderRadius: r.md,
      overflow: 'hidden',
      backgroundColor: c.surfaceSunken,
      marginBottom: s.md,
    },
    recipeCardTitle: { ...type.h3, color: c.text },
    recipeCardMeta: { ...type.caption, color: c.textTertiary, marginTop: s.xs },
    recipeCardFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: s.sm,
      marginTop: s.md,
    },

    /* ------------------------------------------------------ stat / fact */
    statRow: { flexDirection: 'row', gap: s.sm },
    statTile: {
      flex: 1,
      backgroundColor: c.surfaceSunken,
      borderRadius: r.md,
      padding: s.lg,
    },
    statValue: {
      ...type.h2,
      color: c.text,
      fontVariant: ['tabular-nums'],
    },
    statLabel: { ...type.overline, color: c.textTertiary, marginTop: s.xs },
    factGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: s.sm },
    factTile: {
      flexGrow: 1,
      flexBasis: '30%',
      backgroundColor: c.surface,
      borderWidth: z.hairline,
      borderColor: c.border,
      borderRadius: r.md,
      padding: s.md,
    },
    factLabel: { ...type.overline, color: c.textTertiary, marginBottom: s.xs },
    factValue: {
      ...type.title,
      color: c.text,
      fontVariant: ['tabular-nums'],
    },

    /* ------------------------------------------------------------- chip */
    chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: s.sm },
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: s.xs,
      minHeight: 34,
      paddingHorizontal: s.md,
      borderRadius: r.pill,
      backgroundColor: c.surfaceSunken,
      borderWidth: z.hairline,
      borderColor: c.border,
    },
    chipActive: { backgroundColor: c.primary, borderColor: c.primary },
    chipGold: { backgroundColor: c.accentSoft, borderColor: 'transparent' },
    chipLabel: { ...type.label, color: c.textSecondary },
    chipLabelActive: { ...type.labelStrong, color: c.onPrimary },
    chipLabelGold: { ...type.labelStrong, color: c.onAccentSoft },
    chipKind: { ...type.overline, fontSize: 9, color: c.textTertiary },

    /* ------------------------------------------------------------ badge */
    badge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: s.xs,
      height: 22,
      paddingHorizontal: s.sm,
      borderRadius: r.pill,
      backgroundColor: c.surfaceMuted,
    },
    badgeLabel: { ...type.caption, fontSize: 11, lineHeight: 14, color: c.textSecondary },
    badgePro: { backgroundColor: c.accent },
    badgeProLabel: { ...type.caption, fontSize: 10, lineHeight: 13, letterSpacing: 1, color: c.onAccent },
    badgeDot: { width: z.badgeDot, height: z.badgeDot, borderRadius: r.pill },

    /* ----------------------------------------------------------- button */
    button: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: s.sm,
      borderRadius: r.pill,
      paddingHorizontal: s['2xl'],
    },
    buttonSm: { height: z.controlSm, paddingHorizontal: s.lg },
    buttonMd: { height: z.control },
    buttonLg: { height: z.controlLg },
    buttonPrimary: { backgroundColor: c.primary },
    buttonPrimaryPressed: { backgroundColor: c.primaryPressed },
    buttonGold: { backgroundColor: c.accent },
    buttonSecondary: {
      backgroundColor: 'transparent',
      borderWidth: z.border,
      borderColor: c.borderStrong,
    },
    buttonGhost: { backgroundColor: 'transparent' },
    buttonDanger: { backgroundColor: c.danger },
    buttonDisabled: { opacity: 0.42 },
    buttonTextPrimary: { ...type.button, color: c.onPrimary },
    buttonTextSecondary: { ...type.button, color: c.text },
    buttonTextGhost: { ...type.button, color: c.accentStrong },
    buttonTextDanger: { ...type.button, color: c.onPrimary },
    iconButton: {
      width: z.touch,
      height: z.touch,
      borderRadius: r.pill,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: c.surfaceSunken,
    },
    iconButtonActive: { backgroundColor: c.primary },

    /* ------------------------------------------------------------ input */
    fieldGroup: { gap: s.xs },
    fieldLabel: { ...type.labelStrong, color: c.textSecondary },
    field: {
      height: z.input,
      flexDirection: 'row',
      alignItems: 'center',
      gap: s.sm,
      paddingHorizontal: s.lg,
      borderRadius: r.md,
      backgroundColor: c.surfaceSunken,
      borderWidth: z.border,
      borderColor: c.border,
    },
    fieldFocused: { borderColor: c.accent, backgroundColor: c.surface },
    fieldError: { borderColor: c.danger },
    fieldInput: {
      ...type.body,
      flex: 1,
      color: c.text,
      paddingVertical: 0,
    },
    fieldHint: { ...type.caption, color: c.textTertiary },
    fieldErrorText: { ...type.caption, color: c.danger },
    searchBar: {
      height: z.input,
      flexDirection: 'row',
      alignItems: 'center',
      gap: s.sm,
      paddingHorizontal: s.lg,
      borderRadius: r.pill,
      backgroundColor: c.surfaceSunken,
      borderWidth: z.border,
      borderColor: c.border,
    },

    /* ------------------------------------------------------------- list */
    listGroup: {
      backgroundColor: c.surface,
      borderRadius: r.lg,
      borderWidth: z.hairline,
      borderColor: c.border,
      overflow: 'hidden',
    },
    listRow: {
      minHeight: 60,
      flexDirection: 'row',
      alignItems: 'center',
      gap: s.md,
      paddingHorizontal: s.lg,
      paddingVertical: s.md,
    },
    listRowPressed: { backgroundColor: c.surfaceSunken },
    listTitle: { ...type.bodyMedium, color: c.text },
    listSub: { ...type.caption, color: c.textTertiary, marginTop: 1 },
    listValue: { ...type.label, color: c.textSecondary },
    listBody: { flex: 1, gap: 1 },

    /* ------------------------------------------------------ taste bars */
    tasteRow: { gap: s.xs },
    tasteTop: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: s.sm,
    },
    tasteLabel: { ...type.label, color: c.textSecondary },
    tasteValue: {
      ...type.caption,
      color: c.textTertiary,
      fontVariant: ['tabular-nums'],
    },
    tasteTrack: {
      height: z.barHeight,
      borderRadius: r.pill,
      backgroundColor: c.surfaceSunken,
      overflow: 'hidden',
    },
    tasteFill: { height: z.barHeight, borderRadius: r.pill, backgroundColor: c.primary },
    tasteFillGold: { backgroundColor: c.accent },

    /* --------------------------------------------------------- steps */
    stepRow: { flexDirection: 'row', gap: s.md },
    stepIndex: {
      width: 28,
      height: 28,
      borderRadius: r.pill,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: c.primary,
    },
    stepIndexText: { ...type.caption, color: c.onPrimary, fontVariant: ['tabular-nums'] },
    stepBody: { flex: 1, paddingBottom: s.lg },
    stepTitle: { ...type.title, color: c.text, marginBottom: s['2xs'] },
    stepText: { ...type.body, color: c.textSecondary },
    stepDuration: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      gap: s.xs,
      marginTop: s.sm,
      paddingHorizontal: s.sm,
      paddingVertical: 2,
      borderRadius: r.pill,
      backgroundColor: c.surfaceSunken,
    },
    stepDurationText: { ...type.caption, color: c.textSecondary },

    /* ---------------------------------------------------------- panels */
    panel: {
      backgroundColor: c.surface,
      borderWidth: z.hairline,
      borderColor: c.border,
      borderRadius: r.lg,
      padding: s.xl,
      marginTop: s.md,
    },
    panelTitle: { ...type.h3, color: c.text, marginBottom: s.md },
    panelSub: { ...type.caption, color: c.textTertiary },

    callout: {
      marginTop: s.md,
      padding: s.lg,
      borderRadius: r.md,
      backgroundColor: c.accentSoft,
      borderLeftWidth: 3,
      borderLeftColor: c.accent,
    },
    calloutTitle: { ...type.overline, color: c.onAccentSoft, marginBottom: s.xs },
    calloutText: { ...type.bodySm, color: c.onAccentSoft },

    /* -------------------------------------------------------- overlays */
    sheetBackdrop: { flex: 1, backgroundColor: c.overlay },
    sheet: {
      backgroundColor: c.surfaceRaised,
      borderTopLeftRadius: r['2xl'],
      borderTopRightRadius: r['2xl'],
      paddingHorizontal: s.xl,
      paddingTop: s.sm,
      paddingBottom: s['3xl'],
      ...sh.lg,
    },
    sheetGrabber: {
      width: 40,
      height: 4,
      borderRadius: r.pill,
      backgroundColor: c.borderStrong,
      alignSelf: 'center',
      marginBottom: s.lg,
    },
    sheetTitle: { ...type.h3, color: c.text, marginBottom: s.md },
    toast: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: s.sm,
      paddingHorizontal: s.lg,
      paddingVertical: s.md,
      borderRadius: r.pill,
      backgroundColor: c.primary,
      ...sh.md,
    },
    toastText: { ...type.bodySm, color: c.onPrimary, flexShrink: 1 },

    /* ------------------------------------------------------------- tabs */
    tabBar: {
      flexDirection: 'row',
      alignItems: 'center',
      height: z.tabBar,
      paddingHorizontal: s.sm,
      backgroundColor: c.surfaceGlass,
      borderTopWidth: z.hairline,
      borderTopColor: c.border,
    },
    tabItem: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 2,
      paddingVertical: s.sm,
    },
    tabLabel: { ...type.caption, fontSize: 10, lineHeight: 13, color: c.textTertiary },
    tabLabelActive: { color: c.accentStrong },
    tabIndicator: {
      position: 'absolute',
      top: 0,
      width: 18,
      height: 3,
      borderRadius: r.pill,
      backgroundColor: c.accent,
    },

    /* ------------------------------------------------------- misc bits */
    emptyState: { alignItems: 'center', paddingVertical: s['5xl'], gap: s.sm },
    emptyTitle: { ...type.title, color: c.text },
    emptyText: { ...type.bodySm, color: c.textTertiary, textAlign: 'center' },
    skeleton: { backgroundColor: c.skeleton, borderRadius: r.sm, overflow: 'hidden' },
    progressTrack: {
      height: 6,
      borderRadius: r.pill,
      backgroundColor: c.surfaceSunken,
      overflow: 'hidden',
    },
    progressFill: {
      height: 6,
      borderRadius: r.pill,
      backgroundColor: c.accent,
    },
  });
}

export type AppStyles = ReturnType<typeof createStyles>;

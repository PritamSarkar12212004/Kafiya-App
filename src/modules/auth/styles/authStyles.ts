import { makeStyles } from '../../../core/theme';

export const useAuthStyles = makeStyles(t => ({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: t.spacing.xl,
    paddingTop: t.spacing.lg,
    paddingBottom: t.spacing.xl,
    justifyContent: 'space-between',
  },

  /* Header */
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandMark: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.sm,
  },
  brandName: {
    letterSpacing: 2,
  },
  modeToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.xs,
    paddingHorizontal: t.spacing.md,
    paddingVertical: t.spacing.xs + 2,
    borderRadius: t.radius.pill,
    backgroundColor: t.colors.surfaceSunken,
    borderWidth: t.size.hairline,
    borderColor: t.colors.border,
  },

  /* Hero */
  hero: {
    marginTop: t.spacing['3xl'],
    marginBottom: t.spacing['2xl'],
  },
  heroTitle: {
    marginTop: t.spacing.xs,
  },
  heroSubtitle: {
    marginTop: t.spacing.sm,
  },

  /* Form */
  formSection: {
    gap: t.spacing.md,
  },
  inputBox: {
    height: t.size.control,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: t.spacing.md,
    borderRadius: t.radius.md,
    backgroundColor: t.colors.surfaceSunken,
    borderWidth: t.size.border,
    borderColor: t.colors.border,
    gap: t.spacing.sm,
  },
  inputBoxFocused: {
    borderColor: t.colors.accent,
    backgroundColor: t.colors.surface,
  },
  inputBoxError: {
    borderColor: t.colors.danger,
  },
  countryCode: {
    paddingRight: t.spacing.xs,
  },
  inputDivider: {
    width: t.size.hairline,
    height: 18,
    backgroundColor: t.colors.borderStrong,
  },
  textInput: {
    fontFamily: t.text.body.fontFamily,
    fontSize: t.text.body.fontSize,
    flex: 1,
    height: '100%',
    color: t.colors.text,
    paddingVertical: 0,
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
  errorText: {
    marginTop: t.spacing.xs,
  },

  /* Actions */
  primaryBtn: {
    marginTop: t.spacing.xs,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.md,
    marginVertical: t.spacing.sm,
  },
  dividerLine: {
    flex: 1,
    height: t.size.hairline,
    backgroundColor: t.colors.border,
  },
  googleBtn: {
    backgroundColor: t.colors.surface,
    borderWidth: t.size.hairline,
    borderColor: t.colors.borderStrong,
  },

  /* Demo mode badge */
  demoPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    marginTop: t.spacing.xs,
    paddingHorizontal: t.spacing.sm,
    paddingVertical: 3,
    borderRadius: t.radius.pill,
    backgroundColor: t.colors.accentSoft,
    borderWidth: t.size.hairline,
    borderColor: t.colors.accent,
  },
  demoDot: {
    width: 6,
    height: 6,
    borderRadius: t.radius.pill,
    backgroundColor: t.colors.accent,
  },
  demoPillText: {
    fontSize: 9,
    lineHeight: 12,
    letterSpacing: 1.1,
  },

  /* OTP */
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: t.spacing.sm,
  },
  otpBox: {
    flex: 1,
    height: t.size.control + 4,
    borderRadius: t.radius.md,
    backgroundColor: t.colors.surfaceSunken,
    borderWidth: t.size.border,
    borderColor: t.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpBoxFilled: {
    backgroundColor: t.colors.surface,
    borderColor: t.colors.borderStrong,
  },
  otpBoxActive: {
    borderColor: t.colors.accent,
    backgroundColor: t.colors.surface,
  },
  otpHiddenInput: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.01,
    color: 'transparent',
    backgroundColor: 'transparent',
  },
  otpMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: t.spacing.xs,
  },

  /* Footer */
  footer: {
    paddingTop: t.spacing['2xl'],
    alignItems: 'center',
  },
  footerText: {
    textAlign: 'center',
  },
}));

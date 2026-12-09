import { makeStyles } from '../../theme';

export const useHeaderStyles = makeStyles(t => ({
  container: {
    backgroundColor: t.colors.surface,
    borderBottomWidth: t.size.hairline,
    borderBottomColor: t.colors.border,
  },
  content: {
    height: t.size.header,
    paddingHorizontal: t.spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandCircle: {
    width: t.size.controlSm,
    height: t.size.controlSm,
    borderRadius: t.radius.pill,
    backgroundColor: t.colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  titleGroup: {
    alignItems: 'center',
  },
  title: {
    lineHeight: 20,
  },
  subtitle: {
    fontSize: 9,
    lineHeight: 12,
    letterSpacing: 1.8,
  },
  actionCircle: {
    width: t.size.controlSm,
    height: t.size.controlSm,
    borderRadius: t.radius.pill,
    backgroundColor: t.colors.surfaceSunken,
    borderWidth: t.size.hairline,
    borderColor: t.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));

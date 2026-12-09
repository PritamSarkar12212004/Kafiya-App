import React, { useMemo } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { ArrowLeft } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenContainer, SkeletonBox, SkeletonGroup } from '../../../core/components';
import { AppText, makeStyles, useTheme } from '../../../core/theme';
import type { RootStackParamList } from '../../../core/navigation/RootNavigation';
import { NetworkErrorState } from '../../../core/components/states/NetworkErrorState';
import { useLegalDoc } from '../api/legal.api';

type LegalBlock =
  | { kind: 'h1'; text: string }
  | { kind: 'h2'; text: string }
  | { kind: 'bullet'; text: string }
  | { kind: 'para'; text: string };

/**
 * The policy bodies are stored as light markdown (`#`, `##`, `-`).
 * A tiny block parser keeps the screen dependency-free while still giving the
 * text real hierarchy instead of one wall of paragraphs.
 */
function parseBody(body: string): LegalBlock[] {
  return body
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map<LegalBlock>((line) => {
      if (line.startsWith('## ')) return { kind: 'h2', text: line.slice(3) };
      if (line.startsWith('# ')) return { kind: 'h1', text: line.slice(2) };
      if (line.startsWith('- ')) return { kind: 'bullet', text: line.slice(2) };
      return { kind: 'para', text: line.replace(/\*\*/g, '') };
    });
}

export default function LegalDocScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, 'LegalDoc'>>();
  const { top } = useSafeAreaInsets();
  const { theme } = useTheme();
  const s = useStyles();
  const slug = route.params?.slug;
  const { data, isLoading, isError, error, refetch, isRefetching } =
    useLegalDoc(slug);

  const blocks = useMemo(() => (data?.body ? parseBody(data.body) : []), [data?.body]);
  const updated = data?.updatedAt
    ? new Date(data.updatedAt).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : null;

  return (
    <ScreenContainer edges={['bottom']}>
      <View style={[s.header, { paddingTop: top }]}>
        <View style={s.headerRow}>
          <Pressable
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={({ pressed }) => [s.backBtn, pressed && theme.styles.cardPressed]}>
            <ArrowLeft size={18} color={theme.colors.text} strokeWidth={2.2} />
          </Pressable>
          <View style={s.headerTitle}>
            <AppText variant="title" numberOfLines={1}>
              {data?.title ?? 'Policy'}
            </AppText>
            <AppText variant="overline" tone="gold">
              LEGAL
            </AppText>
          </View>
          <View style={s.headerSpacer} />
        </View>
      </View>

      {isLoading ? (
        <ScrollView
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}>
          <SkeletonGroup>
            <View style={{ gap: 8, marginBottom: 16 }}>
              <SkeletonBox width="88%" height={13} borderRadius={6} />
              <SkeletonBox width="64%" height={13} borderRadius={6} />
            </View>
            <View style={[s.card, { gap: 12 }]}>
              <SkeletonBox width="52%" height={20} borderRadius={6} />
              <SkeletonBox width="100%" height={12} borderRadius={5} />
              <SkeletonBox width="94%" height={12} borderRadius={5} />
              <SkeletonBox width="82%" height={12} borderRadius={5} />
              <View style={{ height: 6 }} />
              <SkeletonBox width="44%" height={16} borderRadius={6} />
              <SkeletonBox width="96%" height={12} borderRadius={5} />
              <SkeletonBox width="90%" height={12} borderRadius={5} />
              <SkeletonBox width="76%" height={12} borderRadius={5} />
              <View style={{ height: 6 }} />
              <SkeletonBox width="48%" height={16} borderRadius={6} />
              <SkeletonBox width="92%" height={12} borderRadius={5} />
              <SkeletonBox width="85%" height={12} borderRadius={5} />
            </View>
          </SkeletonGroup>
        </ScrollView>
      ) : isError ? (
        <NetworkErrorState
          error={error}
          onRetry={() => refetch()}
          isRetrying={isRefetching}
          onBack={() => navigation.goBack()}
          autoRetrySeconds={10}
        />
      ) : (
        <ScrollView
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}>
          {data?.summary ? (
            <AppText variant="bodySm" tone="secondary" style={s.summary}>
              {data.summary}
            </AppText>
          ) : null}

          <View style={s.card}>
            {blocks.map((block, index) => {
              if (block.kind === 'h1') {
                return (
                  <AppText key={index} variant="h2" style={s.h1}>
                    {block.text}
                  </AppText>
                );
              }
              if (block.kind === 'h2') {
                return (
                  <AppText key={index} variant="h3" style={s.h2}>
                    {block.text}
                  </AppText>
                );
              }
              if (block.kind === 'bullet') {
                return (
                  <View key={index} style={s.bulletRow}>
                    <View style={s.bulletDot} />
                    <AppText variant="bodySm" tone="secondary" style={s.bulletText}>
                      {block.text}
                    </AppText>
                  </View>
                );
              }
              return (
                <AppText key={index} variant="bodySm" tone="secondary" style={s.para}>
                  {block.text}
                </AppText>
              );
            })}
          </View>

          {updated ? (
            <AppText variant="caption" tone="tertiary" style={s.footer}>
              Last updated {updated}
            </AppText>
          ) : null}
        </ScrollView>
      )}
    </ScreenContainer>
  );
}

const useStyles = makeStyles(({ colors, spacing, radius, size, shadow }) => ({
  header: {
    backgroundColor: colors.surface,
    borderBottomWidth: size.hairline,
    borderBottomColor: colors.border,
    paddingHorizontal: spacing.lg,
  },
  headerRow: {
    height: size.header,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  headerTitle: {
    flex: 1,
    alignItems: 'center',
    gap: 1,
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
  headerSpacer: {
    width: size.controlSm,
  },
  loadingWrap: {
    flex: 1,
    padding: spacing.lg,
  },
  loadingInner: {
    gap: 10,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: size.hairline,
    borderColor: colors.border,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing['4xl'],
    gap: spacing.md,
  },
  summary: {
    lineHeight: 20,
    paddingHorizontal: spacing.xs,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: size.hairline,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
    ...shadow.xs,
  },
  h1: {
    marginTop: spacing.xs,
  },
  h2: {
    marginTop: spacing.md,
  },
  para: {
    lineHeight: 21,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    paddingLeft: spacing.xs,
  },
  bulletDot: {
    width: 5,
    height: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
    marginTop: 8,
  },
  bulletText: {
    flex: 1,
    lineHeight: 21,
  },
  footer: {
    textAlign: 'center',
    marginTop: spacing.xs,
  },
}));

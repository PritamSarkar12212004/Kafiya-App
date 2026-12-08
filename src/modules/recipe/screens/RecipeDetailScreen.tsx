import React, { useEffect, useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { ArrowLeft, Clock, Coffee, Play, Sparkles, Zap } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { trackEvent } from '../../../core/analytics/tracker';
import { AppButton, ScreenContainer } from '../../../core/components';
import { brewSession } from '../../../core/store/brewSessionStore';
import { popup } from '../../../core/store/popupStore';
import { AppText, ThemedStatusBar, useTheme } from '../../../core/theme';
import { useRecipeDetail } from '../../catalog/hooks';
import { BrewSpecsGrid } from '../components/BrewSpecsGrid';
import { BrewStepsList } from '../components/BrewStepsList';
import { BrewTimerModal } from '../components/BrewTimerModal';
import { FixMyCupCard } from '../components/FixMyCupCard';
import {
  QuantityScalerCard,
  STRENGTH_MULTIPLIER,
  type BrewStrength,
} from '../components/QuantityScalerCard';
import { TasteProfileCard } from '../components/TasteProfileCard';
import { RecipeDetailSkeleton } from '../skeletons';
import { useRecipeDetailStyles } from '../styles/recipeDetail.styles';

type RecipeRouteParams = {
  recipeId?: string;
};

function formatScaledAmount(
  amount: number | null,
  multiplier: number,
  unit: string,
): string {
  if (amount == null) return unit || 'To taste';
  const scaled = Math.round(amount * multiplier * 10) / 10;
  const formatted = Number.isInteger(scaled) ? String(scaled) : scaled.toFixed(1);
  return unit ? `${formatted} ${unit}` : formatted;
}

const RecipeDetailScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { recipeId } = (route.params as RecipeRouteParams | undefined) ?? {};
  const { top } = useSafeAreaInsets();
  const { theme } = useTheme();
  const s = useRecipeDetailStyles();

  const {
    data: recipe,
    isLoading,
    isError,
    error,
    refetch,
  } = useRecipeDetail(recipeId);

  const [servings, setServings] = useState(1);
  const [strength, setStrength] = useState<BrewStrength>('balanced');
  const [brewModalOpen, setBrewModalOpen] = useState(false);
  const [timerStartStep, setTimerStartStep] = useState(0);

  useEffect(() => {
    if (recipe?.servings) {
      setServings(recipe.servings);
    }
  }, [recipe?.servings]);

  useEffect(() => {
    if (recipe?.id) {
      trackEvent('recipe_view', {
        targetId: recipe.id,
        targetTitle: recipe.name,
        meta: { method: recipe.method },
      });
    }
  }, [recipe?.id, recipe?.name, recipe?.method]);

  const firstTimedStepIndex = useMemo(
    () => (recipe ? recipe.steps.findIndex((st) => (st.durationSec ?? 0) > 0) : -1),
    [recipe],
  );
  const hasTimedSteps = firstTimedStepIndex !== -1;

  const openTimerAtStep = (stepIndex: number) => {
    setTimerStartStep(stepIndex);
    setBrewModalOpen(true);
    if (recipe) {
      trackEvent('brew_start', {
        targetId: recipe.id,
        targetTitle: recipe.name,
        meta: { servings, strength },
      });
    }
  };

  if (isLoading) {
    return (
      <ScreenContainer edges={['bottom']}>
        <RecipeDetailSkeleton />
      </ScreenContainer>
    );
  }

  if (isError || !recipe) {
    return (
      <ScreenContainer edges={['top', 'bottom']}>
        <View style={theme.styles.emptyState}>
          <AppText variant="title">Couldn&apos;t load recipe</AppText>
          <AppText variant="bodySm" tone="tertiary" style={theme.styles.emptyText}>
            {error instanceof Error ? error.message : 'Recipe not found.'}
          </AppText>
          <AppButton
            title="Retry"
            variant="secondary"
            size="sm"
            onPress={() => refetch()}
          />
          <AppButton
            title="Go Back"
            variant="ghost"
            size="sm"
            onPress={() => navigation.goBack()}
          />
        </View>
      </ScreenContainer>
    );
  }

  const baseMultiplier = servings / (recipe.servings || 1);
  const strengthFactor = STRENGTH_MULTIPLIER[strength];
  const coffeeMultiplier = baseMultiplier * strengthFactor;
  const scaledCaffeine = Math.round(recipe.caffeineMg * coffeeMultiplier);

  const handleCompleteBrew = () => {
    setBrewModalOpen(false);
    brewSession.logBrew(recipe.name, scaledCaffeine, servings);
    trackEvent('brew_complete', {
      targetId: recipe.id,
      targetTitle: recipe.name,
      meta: { servings, strength, caffeineMg: scaledCaffeine },
    });
    popup.success(
      'Brew Logged!',
      `${recipe.name} (${servings} ${servings === 1 ? 'cup' : 'cups'} · +${scaledCaffeine} mg caffeine) added to today's tracker.`,
    );
  };

  return (
    <ScreenContainer edges={['bottom']}>
      <ThemedStatusBar barStyle="light-content" />

      <ScrollView
        contentContainerStyle={s.scrollContent}
        bounces={false}
        overScrollMode="never"
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}>
        {/* Dark Espresso Hero */}
        <View style={[s.heroSection, { paddingTop: top }]}>
          <View style={s.heroTopBar}>
            <Pressable
              onPress={() => navigation.goBack()}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              style={({ pressed }) => [
                s.backBtn,
                pressed && theme.styles.cardPressed,
              ]}>
              <ArrowLeft size={18} color="#FBF5EA" strokeWidth={2.2} />
            </Pressable>

            <View style={s.methodPill}>
              <AppText variant="overline" style={s.methodText}>
                {recipe.method.toUpperCase()}
              </AppText>
            </View>
          </View>

          <View style={s.heroCenter}>
            <View style={s.heroImageRing}>
              <View style={s.heroImageWrap}>
                {recipe.imageUri ? (
                  <Image
                    source={{ uri: recipe.imageUri }}
                    style={s.heroImage}
                    resizeMode="cover"
                  />
                ) : (
                  <Coffee size={36} color="#EBCB90" strokeWidth={1.8} />
                )}
              </View>
            </View>

            <AppText variant="h1" style={s.heroTitle}>
              {recipe.name}
            </AppText>

            <AppText variant="bodySm" style={s.heroDesc}>
              {recipe.tastingNote}
            </AppText>

            <View style={s.heroPillsRow}>
              <View style={s.heroMetaPill}>
                <Clock size={12} color="#EBCB90" strokeWidth={2} />
                <AppText variant="caption" style={s.heroMetaText}>
                  {recipe.time}
                </AppText>
              </View>

              <View style={s.heroMetaPill}>
                <Zap size={12} color="#EBCB90" strokeWidth={2} />
                <AppText variant="caption" style={s.heroMetaText}>
                  ~{scaledCaffeine} mg caffeine
                </AppText>
              </View>
            </View>
          </View>
        </View>

        {/* Dynamic Recipe Content */}
        <View style={s.body}>
          {/* Guided Brew Mode CTA — shown only when recipe has timed steps */}
          {hasTimedSteps ? (
            <AppButton
              title="Start Guided Brew Timer"
              variant="gold"
              size="lg"
              onPress={() => openTimerAtStep(firstTimedStepIndex)}
              leftIcon={
                <Play size={16} color={theme.colors.onPrimary} strokeWidth={2.4} />
              }
            />
          ) : null}

          {/* Custom Quantity & Strength Scaler */}
          <QuantityScalerCard
            servings={servings}
            strength={strength}
            baseYieldMl={recipe.yieldMl}
            onChangeServings={setServings}
            onChangeStrength={setStrength}
          />

          {/* Live-Scaled Brew Specs */}
          <BrewSpecsGrid
            coffeeG={recipe.coffeeG * strengthFactor}
            waterMl={recipe.waterMl}
            temp={recipe.temp}
            grindLevel={recipe.grindLevel}
            multiplier={baseMultiplier}
          />

          {/* Live-Scaled Ingredients */}
          <View>
            <View style={s.sectionHeader}>
              <AppText variant="h3">Ingredients</AppText>
              {servings > 1 || strength !== 'balanced' ? (
                <View style={s.scaledBadge}>
                  <AppText variant="caption" tone="accent">
                    {servings}× · {strength}
                  </AppText>
                </View>
              ) : null}
            </View>

            <View style={s.ingredientsCard}>
              {recipe.ingredients.map((item, idx) => {
                const isLast = idx === recipe.ingredients.length - 1;
                const isCoffee =
                  item.id === 'coffee' ||
                  item.id === 'beans' ||
                  item.name.toLowerCase().includes('coffee');
                const itemMult = isCoffee ? coffeeMultiplier : baseMultiplier;
                return (
                  <View
                    key={`${item.id}-${idx}`}
                    style={[
                      s.ingredientRow,
                      isLast && s.ingredientRowLast,
                    ]}>
                    <AppText variant="body">{item.name}</AppText>
                    <AppText
                      variant="labelStrong"
                      tone="accent"
                      style={s.ingredientAmount}>
                      {formatScaledAmount(item.amount, itemMult, item.unit)}
                    </AppText>
                  </View>
                );
              })}
            </View>
          </View>

          {/* Interactive Brewing Steps */}
          <View>
            <View style={s.sectionHeader}>
              <AppText variant="h3">Brewing Steps</AppText>
              <AppText variant="caption" tone="tertiary">
                Tap step to check
              </AppText>
            </View>
            <BrewStepsList
              steps={recipe.steps}
              onStartStepTimer={openTimerAtStep}
            />
          </View>

          {/* Interactive Fix My Cup Troubleshooter */}
          <FixMyCupCard />

          {/* Taste Profile */}
          <View>
            <View style={s.sectionHeader}>
              <AppText variant="h3">Taste Profile</AppText>
            </View>
            <TasteProfileCard
              sweetness={recipe.taste.sweetness}
              acidity={recipe.taste.acidity}
              body={recipe.taste.body}
            />
          </View>

          {/* Equipment */}
          {recipe.equipment.length > 0 ? (
            <View>
              <View style={s.sectionHeader}>
                <AppText variant="h3">Equipment</AppText>
              </View>
              <View style={s.chipWrap}>
                {recipe.equipment.map((eq, idx) => (
                  <View key={`${eq}-${idx}`} style={s.equipChip}>
                    <AppText variant="caption" tone="secondary">
                      {eq}
                    </AppText>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {/* Barista Tip */}
          {recipe.baristaTip ? (
            <View style={theme.styles.callout}>
              <View style={s.sectionHeader}>
                <AppText variant="overline" tone="gold">
                  BARISTA TIP
                </AppText>
                <Sparkles size={14} color={theme.colors.accent} strokeWidth={2} />
              </View>
              <AppText variant="bodySm" tone="onAccentSoft">
                {recipe.baristaTip}
              </AppText>
            </View>
          ) : null}
        </View>
      </ScrollView>

      {/* Live Guided Brew Timer Modal */}
      <BrewTimerModal
        visible={brewModalOpen}
        recipeName={recipe.name}
        steps={recipe.steps}
        initialStepIndex={timerStartStep}
        caffeineMg={scaledCaffeine}
        onClose={() => setBrewModalOpen(false)}
        onCompleteBrew={handleCompleteBrew}
      />
    </ScreenContainer>
  );
};

export default RecipeDetailScreen;

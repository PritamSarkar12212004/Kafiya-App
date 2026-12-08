import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Check, Clock, Play } from 'lucide-react-native';
import { AppText, useTheme } from '../../../../core/theme';
import type { RecipeStepItem } from '../../dashboard/data/dashboardMock';
import { useRecipeDetailStyles } from '../styles/recipeDetailStyles';

type BrewStepsListProps = {
  steps: RecipeStepItem[];
  onStartStepTimer?: (stepIndex: number) => void;
};

function formatSec(sec: number): string {
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const rem = sec % 60;
  return rem === 0 ? `${m}m` : `${m}m ${rem}s`;
}

/**
 * Interactive brewing checklist:
 * - Tap a step to mark it complete.
 * - Steps with a duration display a clickable Timer pill that launches Brew Mode at that step.
 */
export function BrewStepsList({ steps, onStartStepTimer }: BrewStepsListProps) {
  const { theme } = useTheme();
  const s = useRecipeDetailStyles();
  const [completed, setCompleted] = useState<Record<number, boolean>>({});

  const toggleStep = (index: number) => {
    setCompleted((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  return (
    <View style={s.stepsList}>
      {steps.map((step, index) => {
        const isDone = Boolean(completed[index]);
        return (
          <Pressable
            key={index}
            onPress={() => toggleStep(index)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: isDone }}
            style={[s.stepCard, isDone && s.stepCardDone]}>
            <View style={[s.stepBadge, isDone && s.stepBadgeDone]}>
              {isDone ? (
                <Check size={14} color={theme.colors.onPrimary} strokeWidth={2.6} />
              ) : (
                <AppText variant="caption" tone="onPrimary">
                  {index + 1}
                </AppText>
              )}
            </View>

            <View style={s.stepBody}>
              <AppText variant="body" style={isDone ? s.stepTextDone : undefined}>
                {step.text}
              </AppText>

              {step.durationSec && step.durationSec > 0 ? (
                <Pressable
                  onPress={() => onStartStepTimer?.(index)}
                  accessibilityRole="button"
                  accessibilityLabel={`Start ${formatSec(step.durationSec)} timer for step ${index + 1}`}
                  style={({ pressed }) => [
                    s.stepDurationPill,
                    pressed && theme.styles.cardPressed,
                  ]}>
                  <Clock size={11} color={theme.colors.accent} strokeWidth={2} />
                  <AppText variant="caption" tone="accent">
                    {formatSec(step.durationSec)} · Start Timer
                  </AppText>
                  <Play size={10} color={theme.colors.accent} strokeWidth={2.4} />
                </Pressable>
              ) : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

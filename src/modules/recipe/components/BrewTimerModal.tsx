import React, { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, View } from 'react-native';
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppButton } from '../../../core/components';
import { AppText, makeStyles } from '../../../core/theme';
import {
  triggerFiveSecondAlert,
  triggerTimerCompleteAlert,
} from '../../../core/utils/brewAlerts';
import type { RecipeStepItem } from '../../catalog/types';

type BrewTimerModalProps = {
  visible: boolean;
  recipeName: string;
  steps: RecipeStepItem[];
  initialStepIndex?: number;
  caffeineMg: number;
  onClose: () => void;
  onCompleteBrew: () => void;
};

function formatClock(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Guided Brew Mode modal:
 * - Shows countdown timer ONLY on steps that have `durationSec > 0`.
 * - Plays a warning sound + haptic alert at 5 seconds remaining.
 * - Plays a distinct completion chime + double haptic pulse at 0 seconds.
 */
export function BrewTimerModal({
  visible,
  recipeName,
  steps,
  initialStepIndex = 0,
  caffeineMg,
  onClose,
  onCompleteBrew,
}: BrewTimerModalProps) {
  const { top, bottom } = useSafeAreaInsets();
  const s = useStyles();

  const [stepIdx, setStepIdx] = useState(initialStepIndex);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const currentStep = steps[stepIdx];
  const initialSec = currentStep?.durationSec ?? 0;
  const hasTimer = initialSec > 0;

  const [secondsLeft, setSecondsLeft] = useState(initialSec);
  const [running, setRunning] = useState(false);

  const warnedRef = useRef(false);
  const finishedRef = useRef(false);

  useEffect(() => {
    if (visible) {
      const safeIdx = Math.min(Math.max(0, initialStepIndex), Math.max(0, steps.length - 1));
      setStepIdx(safeIdx);
      setSecondsLeft(steps[safeIdx]?.durationSec ?? 0);
      setRunning(false);
      warnedRef.current = false;
      finishedRef.current = false;
    } else {
      // Stop ticking immediately when the modal is dismissed so background alerts don't fire.
      setRunning(false);
    }
  }, [visible, initialStepIndex, steps]);

  useEffect(() => {
    const dur = steps[stepIdx]?.durationSec ?? 0;
    setSecondsLeft(dur);
    setRunning(false);
    warnedRef.current = false;
    finishedRef.current = false;
  }, [stepIdx, steps]);

  useEffect(() => {
    if (!visible || !running || !hasTimer) return;
    const id = setInterval(() => {
      setSecondsLeft((prev: number) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [visible, running, hasTimer]);

  useEffect(() => {
    if (!visible || !running || !hasTimer) return;

    if (secondsLeft === 5 && initialSec > 5 && !warnedRef.current) {
      warnedRef.current = true;
      triggerFiveSecondAlert(soundEnabled);
    }

    if (secondsLeft === 0 && !finishedRef.current) {
      finishedRef.current = true;
      setRunning(false);
      triggerTimerCompleteAlert(soundEnabled);
    }
  }, [visible, running, hasTimer, secondsLeft, initialSec, soundEnabled]);

  const handleResetTimer = () => {
    setRunning(false);
    setSecondsLeft(initialSec);
    warnedRef.current = false;
    finishedRef.current = false;
  };

  const handleTogglePlay = () => {
    if (secondsLeft === 0) {
      setSecondsLeft(initialSec);
      warnedRef.current = false;
      finishedRef.current = false;
    }
    setRunning((r) => !r);
  };

  const isFirst = stepIdx === 0;
  const isLast = steps.length === 0 || stepIdx >= steps.length - 1;
  const isWarningPhase = hasTimer && running && secondsLeft > 0 && secondsLeft <= 5;
  const isDonePhase = hasTimer && secondsLeft === 0;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View
        style={[
          s.container,
          { paddingTop: Math.max(top, 16), paddingBottom: Math.max(bottom, 20) },
        ]}>
        {/* Top Bar */}
        <View style={s.topBar}>
          <View style={s.topTitleWrap}>
            <AppText variant="overline" style={s.goldLabel}>
              GUIDED BREW MODE
            </AppText>
            <AppText variant="title" style={s.lightText} numberOfLines={1}>
              {recipeName}
            </AppText>
          </View>

          <View style={s.topActions}>
            <Pressable
              onPress={() => setSoundEnabled((v) => !v)}
              accessibilityRole="button"
              accessibilityLabel={soundEnabled ? 'Mute alerts' : 'Unmute alerts'}
              style={s.iconBtn}>
              {soundEnabled ? (
                <Volume2 size={18} color="#EBCB90" strokeWidth={2} />
              ) : (
                <VolumeX size={18} color="rgba(246, 239, 228, 0.45)" strokeWidth={2} />
              )}
            </Pressable>

            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close brew mode"
              style={s.iconBtn}>
              <X size={18} color="#FBF5EA" strokeWidth={2.2} />
            </Pressable>
          </View>
        </View>

        {/* Step Progress Bars */}
        <View style={s.progressRow}>
          {steps.map((_, idx) => (
            <View
              key={idx}
              style={[s.progressBar, idx <= stepIdx && s.progressBarActive]}
            />
          ))}
        </View>

        {/* Center Stage */}
        <View style={s.stage}>
          <AppText variant="overline" style={s.stepCounter}>
            STEP {stepIdx + 1} OF {steps.length}
          </AppText>

          {/* Show Timer ONLY when this step has a duration */}
          {hasTimer ? (
            <>
              <View
                style={[
                  s.timerRing,
                  isWarningPhase && s.timerRingWarning,
                  isDonePhase && s.timerRingDone,
                ]}>
                <AppText variant="display" style={s.timerDigits}>
                  {formatClock(secondsLeft)}
                </AppText>
                <View style={s.alertHintRow}>
                  {isWarningPhase ? (
                    <Bell size={13} color="#E3B25C" strokeWidth={2.2} />
                  ) : null}
                  <AppText
                    variant="caption"
                    style={[
                      s.timerHint,
                      isWarningPhase && s.timerHintWarning,
                      isDonePhase && s.timerHintDone,
                    ]}>
                    {isDonePhase
                      ? 'Time is up!'
                      : isWarningPhase
                      ? '5s alert · Get ready'
                      : running
                      ? 'Brewing...'
                      : 'Tap play to start'}
                  </AppText>
                </View>
              </View>

              <View style={s.timerControls}>
                <Pressable
                  onPress={handleResetTimer}
                  accessibilityRole="button"
                  accessibilityLabel="Reset timer"
                  style={s.iconBtn}>
                  <RotateCcw size={18} color="#FBF5EA" strokeWidth={2} />
                </Pressable>

                <Pressable
                  onPress={handleTogglePlay}
                  accessibilityRole="button"
                  accessibilityLabel={running ? 'Pause timer' : 'Start timer'}
                  style={s.playBtn}>
                  {running ? (
                    <Pause size={24} color="#1A130C" strokeWidth={2.4} />
                  ) : (
                    <Play size={24} color="#1A130C" strokeWidth={2.4} />
                  )}
                </Pressable>
              </View>
            </>
          ) : null}

          <View style={s.instructionBox}>
            <AppText variant="h3" style={s.stepText}>
              {currentStep?.text}
            </AppText>
          </View>
        </View>

        {/* Bottom Navigation */}
        <View style={s.bottomRow}>
          <Pressable
            onPress={() => !isFirst && setStepIdx((i) => i - 1)}
            disabled={isFirst}
            style={[s.navBtn, isFirst && s.navBtnDisabled]}>
            <ChevronLeft size={18} color="#FBF5EA" strokeWidth={2.2} />
            <AppText variant="label" style={s.lightText}>
              Prev
            </AppText>
          </Pressable>

          {isLast ? (
            <AppButton
              title={`Finish · Log +${caffeineMg}mg`}
              variant="gold"
              size="md"
              onPress={onCompleteBrew}
              style={s.finishBtn}
            />
          ) : (
            <Pressable
              onPress={() => setStepIdx((i) => i + 1)}
              style={s.nextBtn}>
              <AppText variant="labelStrong" style={s.darkText}>
                Next Step
              </AppText>
              <ChevronRight size={18} color="#1A130C" strokeWidth={2.4} />
            </Pressable>
          )}
        </View>
      </View>
    </Modal>
  );
}

const useStyles = makeStyles(({ spacing, radius, size }) => ({
  container: {
    flex: 1,
    backgroundColor: '#15100C',
    paddingHorizontal: spacing.xl,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  topTitleWrap: {
    flex: 1,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  goldLabel: {
    color: '#D8AF66',
  },
  lightText: {
    color: '#FBF5EA',
  },
  darkText: {
    color: '#1A130C',
  },
  iconBtn: {
    width: size.controlSm,
    height: size.controlSm,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: spacing.md,
  },
  progressBar: {
    flex: 1,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  progressBarActive: {
    backgroundColor: '#D8AF66',
  },
  stage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xl,
  },
  stepCounter: {
    color: 'rgba(243, 220, 171, 0.7)',
    letterSpacing: 2,
  },
  timerRing: {
    width: 204,
    height: 204,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: 'rgba(216, 175, 102, 0.5)',
    backgroundColor: 'rgba(216, 175, 102, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  timerRingWarning: {
    borderColor: '#E3B25C',
    backgroundColor: 'rgba(227, 178, 92, 0.18)',
  },
  timerRingDone: {
    borderColor: '#63BE95',
    backgroundColor: 'rgba(99, 190, 149, 0.16)',
  },
  timerDigits: {
    color: '#FBF5EA',
    fontVariant: ['tabular-nums'],
  },
  alertHintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  timerHint: {
    color: 'rgba(246, 239, 228, 0.65)',
  },
  timerHintWarning: {
    color: '#E3B25C',
  },
  timerHintDone: {
    color: '#63BE95',
  },
  instructionBox: {
    paddingHorizontal: spacing.sm,
  },
  stepText: {
    color: '#FBF5EA',
    textAlign: 'center',
    lineHeight: 28,
  },
  timerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  playBtn: {
    width: 58,
    height: 58,
    borderRadius: radius.pill,
    backgroundColor: '#D8AF66',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  navBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.md,
    height: size.control,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  navBtnDisabled: {
    opacity: 0.3,
  },
  nextBtn: {
    flex: 1,
    height: size.control,
    borderRadius: radius.pill,
    backgroundColor: '#D8AF66',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  finishBtn: {
    flex: 1,
  },
}));

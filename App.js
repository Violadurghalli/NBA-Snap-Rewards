import React, { useRef, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Easing,
  StatusBar,
  Platform,
} from 'react-native';

// ---------------------------------------------------------------------------
// Design tokens
// ---------------------------------------------------------------------------r
const COLORS = {
  bg: '#000000',
  card: '#141414',
  cardAlt: '#1B1B1B',
  border: '#2A2A2A',
  yellow: '#FFFC00',
  white: '#FFFFFF',
  muted: '#9A9A9A',
  green: '#3DDC84',
  red: '#FF5C5C',
};

const FIRST_REWARD_TARGET = 100;

const REWARDS = [
  {
    id: 'r1',
    title: 'Digital Court Access Pass',
    subtitle: 'Unlock a behind-the-scenes court-side Snap filter',
    cost: 100,
    icon: '🏀',
  },
  {
    id: 'r2',
    title: 'Team Edition AR Lens Pack',
    subtitle: '3 exclusive AR lenses for your favorite squad',
    cost: 100,
    icon: '📸',
  },
  {
    id: 'r3',
    title: 'Exclusive Sticker Pack',
    subtitle: 'Animated NBA x Snap sticker bundle',
    cost: 250,
    icon: '⭐',
  },
  {
    id: 'r4',
    title: 'VIP Bitmoji Locker Room',
    subtitle: 'Deck out your Bitmoji in VIP locker room gear',
    cost: 400,
    icon: '🔒',
  },
];

// ---------------------------------------------------------------------------
// Small reusable bits
// ---------------------------------------------------------------------------
function Pill({ children }) {
  return (
    <View style={styles.pill}>
      <Text style={styles.pillText}>{children}</Text>
    </View>
  );
}

function PrimaryButton({ title, onPress, disabled, style }) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      disabled={disabled}
      style={[styles.primaryButton, disabled && styles.primaryButtonDisabled, style]}
    >
      <Text style={[styles.primaryButtonText, disabled && styles.primaryButtonTextDisabled]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

function SecondaryButton({ title, onPress, style }) {
  return (
    <TouchableOpacity activeOpacity={0.8} onPress={onPress} style={[styles.secondaryButton, style]}>
      <Text style={styles.secondaryButtonText}>{title}</Text>
    </TouchableOpacity>
  );
}

// ---------------------------------------------------------------------------
// Stage tracker — visualizes EARN -> TRACK -> REDEEM
// ---------------------------------------------------------------------------
function StageTracker({ stage }) {
  const stages = ['EARN', 'TRACK', 'REDEEM'];
  return (
    <View style={styles.stageTrackerRow}>
      {stages.map((s, i) => {
        const active = i === stage;
        const complete = i < stage;
        return (
          <React.Fragment key={s}>
            <View style={styles.stageItem}>
              <View
                style={[
                  styles.stageDot,
                  (active || complete) && styles.stageDotActive,
                ]}
              >
                <Text style={[styles.stageDotText, (active || complete) && styles.stageDotTextActive]}>
                  {complete ? '✓' : i + 1}
                </Text>
              </View>
              <Text style={[styles.stageLabel, active && styles.stageLabelActive]}>{s}</Text>
            </View>
            {i < stages.length - 1 && (
              <View style={[styles.stageConnector, complete && styles.stageConnectorActive]} />
            )}
          </React.Fragment>
        );
      })}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Points dashboard
// ---------------------------------------------------------------------------
function PointsDashboard({ points, onViewRewards, plusOneAnim }) {
  const progress = Math.min(points / FIRST_REWARD_TARGET, 1);

  return (
    <View style={styles.dashboardCard}>
      <View style={styles.dashboardTopRow}>
        <View>
          <Text style={styles.dashboardLabel}>Your balance</Text>
          <View style={styles.balanceRow}>
            <Text style={styles.balanceValue}>{points}</Text>
            <Text style={styles.balanceUnit}>Snap Points</Text>
          </View>
        </View>
        <View style={styles.balanceIconWrap}>
          <Text style={styles.balanceIcon}>⚡</Text>
        </View>

        <Animated.View
          pointerEvents="none"
          style={[
            styles.plusOneBadge,
            {
              opacity: plusOneAnim.opacity,
              transform: [
                { translateY: plusOneAnim.translateY },
                { scale: plusOneAnim.scale },
              ],
            },
          ]}
        >
          <Text style={styles.plusOneText}>+100</Text>
        </Animated.View>
      </View>

      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
      </View>
      <Text style={styles.progressCaption}>
        {points >= FIRST_REWARD_TARGET
          ? 'First reward unlocked! Head to Redeem \u2193'
          : `${FIRST_REWARD_TARGET - points} points to your first reward`}
      </Text>

      <SecondaryButton title="View My Rewards" onPress={onViewRewards} style={{ marginTop: 14 }} />
    </View>
  );
}

// ---------------------------------------------------------------------------
// Trivia challenge card
// ---------------------------------------------------------------------------
const CHOICES = ['1 point', '2 points', '3 points', '5 points'];
const CORRECT_CHOICE = '1 point';

function TriviaCard({ onCorrectComplete }) {
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState(null); // 'correct' | 'incorrect' | null
  const [completed, setCompleted] = useState(false);

  const handleComplete = () => {
    if (!selected) return;
    if (selected === CORRECT_CHOICE) {
      setFeedback('correct');
      if (!completed) {
        setCompleted(true);
        onCorrectComplete();
      }
    } else {
      setFeedback('incorrect');
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.cardHeaderRow}>
        <Text style={styles.cardEyebrow}>CHALLENGE</Text>
        {completed && (
          <View style={styles.completeTag}>
            <Text style={styles.completeTagText}>DONE ✓</Text>
          </View>
        )}
      </View>
      <Text style={styles.cardTitle}>NBA Trivia Challenge</Text>
      <Text style={styles.cardQuestion}>
        How many points is a free throw worth in basketball?
      </Text>

      <View style={styles.choicesWrap}>
        {CHOICES.map((choice) => {
          const isSelected = selected === choice;
          return (
            <TouchableOpacity
              key={choice}
              activeOpacity={0.8}
              disabled={completed}
              onPress={() => {
                setSelected(choice);
                setFeedback(null);
              }}
              style={[
                styles.choiceRow,
                isSelected && styles.choiceRowSelected,
                completed && styles.choiceRowDisabled,
              ]}
            >
              <View style={[styles.radioOuter, isSelected && styles.radioOuterSelected]}>
                {isSelected && <View style={styles.radioInner} />}
              </View>
              <Text style={[styles.choiceText, isSelected && styles.choiceTextSelected]}>
                {choice}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {feedback === 'incorrect' && (
        <Text style={styles.feedbackIncorrect}>Not quite—try again!</Text>
      )}
      {feedback === 'correct' && (
        <Text style={styles.feedbackCorrect}>Correct! You earned 100 Snap Points.</Text>
      )}

      <PrimaryButton
        title={completed ? 'Challenge Complete' : 'Complete Challenge'}
        onPress={handleComplete}
        disabled={!selected || completed}
        style={{ marginTop: 16 }}
      />
    </View>
  );
}

// ---------------------------------------------------------------------------
// Reward row + redeem section
// ---------------------------------------------------------------------------
function RewardRow({ reward, points, redeemed, onRedeem }) {
  const canAfford = points >= reward.cost;
  return (
    <View style={styles.rewardRow}>
      <View style={styles.rewardIconWrap}>
        <Text style={styles.rewardIcon}>{reward.icon}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rewardTitle}>{reward.title}</Text>
        <Text style={styles.rewardSubtitle}>{reward.subtitle}</Text>
        <Text style={styles.rewardCost}>{reward.cost} pts</Text>
      </View>
      {redeemed ? (
        <View style={styles.redeemedTag}>
          <Text style={styles.redeemedTagText}>UNLOCKED</Text>
        </View>
      ) : (
        <TouchableOpacity
          activeOpacity={0.85}
          disabled={!canAfford}
          onPress={() => onRedeem(reward)}
          style={[styles.redeemButton, !canAfford && styles.redeemButtonDisabled]}
        >
          <Text style={[styles.redeemButtonText, !canAfford && styles.redeemButtonTextDisabled]}>
            Redeem
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

function RedeemSection({ points, redeemedIds, onRedeem }) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardEyebrow}>REDEEM</Text>
      <Text style={styles.cardTitle}>Your Rewards</Text>
      <Text style={styles.cardSubcopy}>
        Trade Snap Points for exclusive NBA x Snapchat digital drops.
      </Text>
      <View style={{ marginTop: 12 }}>
        {REWARDS.map((reward) => (
          <RewardRow
            key={reward.id}
            reward={reward}
            points={points}
            redeemed={redeemedIds.includes(reward.id)}
            onRedeem={onRedeem}
          />
        ))}
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Track / activity section
// ---------------------------------------------------------------------------
function TrackSection({ points, challengeCompleted, redeemedCount }) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardEyebrow}>TRACK</Text>
      <Text style={styles.cardTitle}>Your Activity</Text>
      <View style={styles.trackStatsRow}>
        <View style={styles.trackStat}>
          <Text style={styles.trackStatValue}>{points}</Text>
          <Text style={styles.trackStatLabel}>Total Points</Text>
        </View>
        <View style={styles.trackStatDivider} />
        <View style={styles.trackStat}>
          <Text style={styles.trackStatValue}>{challengeCompleted ? 1 : 0}</Text>
          <Text style={styles.trackStatLabel}>Challenges Done</Text>
        </View>
        <View style={styles.trackStatDivider} />
        <View style={styles.trackStat}>
          <Text style={styles.trackStatValue}>{redeemedCount}</Text>
          <Text style={styles.trackStatLabel}>Rewards Unlocked</Text>
        </View>
      </View>

      <View style={styles.timeline}>
        <View style={styles.timelineRow}>
          <View style={[styles.timelineDot, styles.timelineDotActive]} />
          <Text style={styles.timelineText}>Joined NBA Snap Rewards</Text>
        </View>
        <View style={styles.timelineRow}>
          <View style={[styles.timelineDot, challengeCompleted && styles.timelineDotActive]} />
          <Text style={[styles.timelineText, !challengeCompleted && styles.timelineTextMuted]}>
            {challengeCompleted ? 'Completed NBA Trivia Challenge (+100 pts)' : 'Complete a challenge to earn points'}
          </Text>
        </View>
        <View style={styles.timelineRow}>
          <View style={[styles.timelineDot, redeemedCount > 0 && styles.timelineDotActive]} />
          <Text style={[styles.timelineText, redeemedCount === 0 && styles.timelineTextMuted]}>
            {redeemedCount > 0
              ? `Redeemed ${redeemedCount} reward${redeemedCount > 1 ? 's' : ''}`
              : 'Redeem a reward to complete the loop'}
          </Text>
        </View>
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------
export default function App() {
  const [points, setPoints] = useState(0);
  const [challengeCompleted, setChallengeCompleted] = useState(false);
  const [redeemedIds, setRedeemedIds] = useState([]);
  const [toast, setToast] = useState(null);

  const scrollRef = useRef(null);
  const challengeY = useRef(0);
  const redeemY = useRef(0);

  // +100 floating badge animation
  const plusOneOpacity = useRef(new Animated.Value(0)).current;
  const plusOneTranslateY = useRef(new Animated.Value(0)).current;
  const plusOneScale = useRef(new Animated.Value(0.8)).current;

  const playPlusOneAnim = () => {
    plusOneOpacity.setValue(0);
    plusOneTranslateY.setValue(0);
    plusOneScale.setValue(0.8);
    Animated.sequence([
      Animated.parallel([
        Animated.timing(plusOneOpacity, {
          toValue: 1,
          duration: 200,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(plusOneScale, {
          toValue: 1.15,
          duration: 200,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(plusOneTranslateY, {
          toValue: -18,
          duration: 600,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(350),
      Animated.timing(plusOneOpacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 2200);
  };

  const handleChallengeComplete = () => {
    setPoints((p) => p + 100);
    setChallengeCompleted(true);
    playPlusOneAnim();
  };

  const handleRedeem = (reward) => {
    if (points < reward.cost) return;
    setPoints((p) => p - reward.cost);
    setRedeemedIds((ids) => [...ids, reward.id]);
    showToast(`Unlocked: ${reward.title}`);
  };

  const scrollToY = (y) => {
    scrollRef.current?.scrollTo({ y: Math.max(y - 16, 0), animated: true });
  };

  // Determine active stage for the tracker
  let stage = 0;
  if (challengeCompleted) stage = 1;
  if (redeemedIds.length > 0) stage = 2;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pill>NBA x SNAPCHAT</Pill>
          <Text style={styles.title}>NBA Snap Rewards</Text>
          <Text style={styles.subtitle}>Play. Earn. Unlock the NBA.</Text>
          <Text style={styles.description}>
            Complete challenges, earn Snap Points, and redeem exclusive digital rewards.
          </Text>
          <PrimaryButton
            title="Start Earning"
            onPress={() => scrollToY(challengeY.current)}
            style={{ marginTop: 20, alignSelf: 'stretch' }}
          />
        </View>

        <StageTracker stage={stage} />

        <PointsDashboard
          points={points}
          onViewRewards={() => scrollToY(redeemY.current)}
          plusOneAnim={{
            opacity: plusOneOpacity,
            translateY: plusOneTranslateY,
            scale: plusOneScale,
          }}
        />

        <View
          onLayout={(e) => {
            challengeY.current = e.nativeEvent.layout.y;
          }}
        >
          <SectionLabel text="EARN" />
          <TriviaCard onCorrectComplete={handleChallengeComplete} />
        </View>

        <SectionLabel text="TRACK" />
        <TrackSection
          points={points}
          challengeCompleted={challengeCompleted}
          redeemedCount={redeemedIds.length}
        />

        <View
          onLayout={(e) => {
            redeemY.current = e.nativeEvent.layout.y;
          }}
        >
          <SectionLabel text="REDEEM" />
          <RedeemSection points={points} redeemedIds={redeemedIds} onRedeem={handleRedeem} />
        </View>

        <Text style={styles.footerText}>NBA Snap Rewards — demo prototype</Text>
      </ScrollView>

      {toast && (
        <View style={styles.toast}>
          <Text style={styles.toastText}>{toast}</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

function SectionLabel({ text }) {
  return (
    <View style={styles.sectionLabelWrap}>
      <View style={styles.sectionLabelLine} />
      <Text style={styles.sectionLabelText}>{text}</Text>
      <View style={styles.sectionLabelLine} />
    </View>
  );
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? 24 : 12,
    paddingBottom: 48,
  },

  // Header
  header: {
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  pill: {
    borderWidth: 1,
    borderColor: COLORS.yellow,
    borderRadius: 100,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginBottom: 14,
  },
  pillText: {
    color: COLORS.yellow,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  title: {
    color: COLORS.white,
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  subtitle: {
    color: COLORS.yellow,
    fontSize: 16,
    fontWeight: '700',
    marginTop: 6,
  },
  description: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
  },

  // Buttons
  primaryButton: {
    backgroundColor: COLORS.yellow,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.yellow,
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  primaryButtonDisabled: {
    backgroundColor: '#3A3A3A',
    shadowOpacity: 0,
  },
  primaryButtonText: {
    color: COLORS.bg,
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  primaryButtonTextDisabled: {
    color: '#7A7A7A',
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
    backgroundColor: COLORS.cardAlt,
  },
  secondaryButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },

  // Stage tracker
  stageTrackerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 22,
  },
  stageItem: {
    alignItems: 'center',
  },
  stageDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stageDotActive: {
    borderColor: COLORS.yellow,
    backgroundColor: COLORS.yellow,
  },
  stageDotText: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: '800',
  },
  stageDotTextActive: {
    color: COLORS.bg,
  },
  stageLabel: {
    color: COLORS.muted,
    fontSize: 10,
    fontWeight: '800',
    marginTop: 6,
    letterSpacing: 0.5,
  },
  stageLabelActive: {
    color: COLORS.white,
  },
  stageConnector: {
    flex: 1,
    height: 1.5,
    backgroundColor: COLORS.border,
    marginHorizontal: 6,
    marginBottom: 18,
  },
  stageConnectorActive: {
    backgroundColor: COLORS.yellow,
  },

  // Dashboard
  dashboardCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
    marginBottom: 8,
  },
  dashboardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  dashboardLabel: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 4,
  },
  balanceValue: {
    color: COLORS.white,
    fontSize: 40,
    fontWeight: '900',
    letterSpacing: -1,
  },
  balanceUnit: {
    color: COLORS.yellow,
    fontSize: 14,
    fontWeight: '800',
    marginLeft: 8,
  },
  balanceIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255,252,0,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,252,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  balanceIcon: {
    fontSize: 20,
  },
  plusOneBadge: {
    position: 'absolute',
    right: 0,
    top: -4,
  },
  plusOneText: {
    color: COLORS.green,
    fontSize: 18,
    fontWeight: '900',
  },
  progressTrack: {
    height: 8,
    borderRadius: 6,
    backgroundColor: '#242424',
    marginTop: 18,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.yellow,
    borderRadius: 6,
  },
  progressCaption: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 8,
    fontWeight: '600',
  },

  // Section label
  sectionLabelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 26,
    marginBottom: 10,
  },
  sectionLabelLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },
  sectionLabelText: {
    color: COLORS.yellow,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
    marginHorizontal: 10,
  },

  // Generic card
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardEyebrow: {
    color: COLORS.yellow,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  cardTitle: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: '900',
    marginTop: 6,
  },
  cardSubcopy: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 6,
    lineHeight: 18,
  },
  cardQuestion: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '600',
    marginTop: 12,
    lineHeight: 21,
  },
  completeTag: {
    backgroundColor: 'rgba(61,220,132,0.12)',
    borderWidth: 1,
    borderColor: COLORS.green,
    borderRadius: 100,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  completeTagText: {
    color: COLORS.green,
    fontSize: 11,
    fontWeight: '800',
  },

  // Trivia choices
  choicesWrap: {
    marginTop: 16,
  },
  choiceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingVertical: 13,
    paddingHorizontal: 14,
    marginBottom: 10,
    backgroundColor: COLORS.cardAlt,
  },
  choiceRowSelected: {
    borderColor: COLORS.yellow,
    backgroundColor: 'rgba(255,252,0,0.06)',
  },
  choiceRowDisabled: {
    opacity: 0.6,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: COLORS.muted,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  radioOuterSelected: {
    borderColor: COLORS.yellow,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.yellow,
  },
  choiceText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
  },
  choiceTextSelected: {
    color: COLORS.yellow,
  },
  feedbackIncorrect: {
    color: COLORS.red,
    fontWeight: '700',
    fontSize: 13,
    marginTop: 4,
  },
  feedbackCorrect: {
    color: COLORS.green,
    fontWeight: '700',
    fontSize: 13,
    marginTop: 4,
  },

  // Track section
  trackStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    backgroundColor: COLORS.cardAlt,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 16,
  },
  trackStat: {
    flex: 1,
    alignItems: 'center',
  },
  trackStatValue: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: '900',
  },
  trackStatLabel: {
    color: COLORS.muted,
    fontSize: 10,
    fontWeight: '700',
    marginTop: 4,
    textAlign: 'center',
  },
  trackStatDivider: {
    width: 1,
    height: 30,
    backgroundColor: COLORS.border,
  },
  timeline: {
    marginTop: 18,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  timelineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.border,
    marginRight: 10,
  },
  timelineDotActive: {
    backgroundColor: COLORS.yellow,
  },
  timelineText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '600',
    flexShrink: 1,
  },
  timelineTextMuted: {
    color: COLORS.muted,
    fontWeight: '500',
  },

  // Rewards
  rewardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    backgroundColor: COLORS.cardAlt,
  },
  rewardIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(255,252,0,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  rewardIcon: {
    fontSize: 18,
  },
  rewardTitle: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '800',
  },
  rewardSubtitle: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 3,
    lineHeight: 15,
  },
  rewardCost: {
    color: COLORS.yellow,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 6,
  },
  redeemButton: {
    backgroundColor: COLORS.yellow,
    borderRadius: 10,
    paddingVertical: 9,
    paddingHorizontal: 14,
  },
  redeemButtonDisabled: {
    backgroundColor: '#2E2E2E',
  },
  redeemButtonText: {
    color: COLORS.bg,
    fontSize: 12,
    fontWeight: '800',
  },
  redeemButtonTextDisabled: {
    color: '#6A6A6A',
  },
  redeemedTag: {
    borderWidth: 1,
    borderColor: COLORS.green,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  redeemedTagText: {
    color: COLORS.green,
    fontSize: 10,
    fontWeight: '800',
  },

  // Footer / toast
  footerText: {
    color: '#4A4A4A',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 30,
  },
  toast: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    backgroundColor: COLORS.yellow,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 18,
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  toastText: {
    color: COLORS.bg,
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
  },
});

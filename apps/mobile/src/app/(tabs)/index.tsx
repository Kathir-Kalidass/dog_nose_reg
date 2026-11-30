import {
  ArrowRight,
  Camera,
  CircleHelp,
  PawPrint,
  Plus,
  ShieldCheck,
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '../../components/PrimaryButton';
import { Screen } from '../../components/Screen';
import { SectionTitle } from '../../components/SectionTitle';
import { useDogStore } from '../../store/dogStore';
import { colors } from '../../theme/colors';

export default function DashboardScreen() {
  const router = useRouter();
  const dogs = useDogStore((state) => state.dogs);
  const lostReports = useDogStore((state) => state.lostReports);

  return (
    <Screen>
      <View style={styles.topbar}>
        <View style={styles.brandMark}>
          <PawPrint color={colors.forest} size={20} strokeWidth={2.5} />
        </View>
        <View style={styles.brandText}>
          <Text style={styles.brand}>DOGPRINT</Text>
          <Text style={styles.brandAI}>AI</Text>
        </View>
        <View style={styles.betaBadge}>
          <Text style={styles.betaText}>BETA</Text>
        </View>
      </View>

      <Text style={styles.eyebrow}>YOUR CANINE IDENTITY HUB</Text>
      <Text style={styles.heading}>Every nose{'\n'}has a story.</Text>
      <Text style={styles.intro}>
        Register, protect, and find the dogs who make life better.
      </Text>

      <View style={styles.heroCard}>
        <View style={styles.heroIcon}>
          <ScanLineIcon />
        </View>
        <Text style={styles.heroTitle}>A nose-print is one of a kind.</Text>
        <Text style={styles.heroCopy}>
          Take a clear photo to start a registration or search.
        </Text>
        <PrimaryButton
          label="Scan a nose print"
          icon={<Camera color={colors.ink} size={18} />}
          onPress={() => router.push('/(tabs)/scan')}
        />
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/(tabs)/scan')}
          style={styles.learnMore}
        >
          <CircleHelp color="#C9D9CF" size={15} />
          <Text style={styles.learnMoreText}>How nose-print matching works</Text>
          <ArrowRight color="#C9D9CF" size={15} />
        </Pressable>
      </View>

      <SectionTitle title="Your overview" />
      <View style={styles.statRow}>
        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: colors.softGreen }]}>
            <PawPrint color={colors.greenDark} size={17} />
          </View>
          <Text style={styles.statValue}>{dogs.length}</Text>
          <Text style={styles.statLabel}>Registered dogs</Text>
        </View>
        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: colors.softOrange }]}>
            <ShieldCheck color="#A76036" size={17} />
          </View>
          <Text style={styles.statValue}>{lostReports.length}</Text>
          <Text style={styles.statLabel}>Active lost reports</Text>
        </View>
      </View>

      <SectionTitle title="Quick actions" />
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/register')}
        style={styles.actionRow}
      >
        <View style={styles.actionIcon}>
          <Plus color={colors.forest} size={19} />
        </View>
        <View style={styles.actionCopy}>
          <Text style={styles.actionTitle}>Register a new dog</Text>
          <Text style={styles.actionSubtitle}>Add details and a nose photo</Text>
        </View>
        <ArrowRight color={colors.muted} size={18} />
      </Pressable>

      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>Prototype status</Text>
        <Text style={styles.noticeCopy}>
          Profiles are stored only in this app session. Identity matching will
          appear after the API and validated model are connected.
        </Text>
      </View>
    </Screen>
  );
}

function ScanLineIcon() {
  return <Camera color={colors.green} size={22} />;
}

const styles = StyleSheet.create({
  topbar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 31,
  },
  brandMark: {
    width: 38,
    height: 38,
    borderRadius: 14,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginLeft: 9,
  },
  brand: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  brandAI: {
    color: colors.greenDark,
    fontSize: 14,
    fontWeight: '900',
    marginLeft: 4,
  },
  betaBadge: {
    marginLeft: 'auto',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: colors.softGreen,
  },
  betaText: {
    color: colors.greenDark,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },
  eyebrow: {
    color: colors.greenDark,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  heading: {
    color: colors.ink,
    fontSize: 38,
    lineHeight: 41,
    fontWeight: '900',
    letterSpacing: -1.5,
    marginTop: 9,
  },
  intro: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 9,
    marginBottom: 24,
    maxWidth: 280,
  },
  heroCard: {
    backgroundColor: colors.forest,
    borderRadius: 28,
    padding: 21,
    marginBottom: 28,
  },
  heroIcon: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: colors.forestLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  heroTitle: {
    color: colors.surface,
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  heroCopy: {
    color: '#B4C6BB',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 7,
    marginBottom: 18,
  },
  learnMore: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 15,
  },
  learnMoreText: {
    flex: 1,
    color: '#C9D9CF',
    fontSize: 12,
    fontWeight: '600',
  },
  statRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 28,
  },
  statCard: {
    flex: 1,
    minHeight: 123,
    padding: 15,
    borderRadius: 20,
    backgroundColor: colors.surface,
  },
  statIcon: {
    width: 33,
    height: 33,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  statValue: {
    color: colors.ink,
    fontSize: 23,
    fontWeight: '900',
  },
  statLabel: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 2,
  },
  actionRow: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 19,
    backgroundColor: colors.surface,
  },
  actionIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionCopy: {
    flex: 1,
    marginLeft: 12,
  },
  actionTitle: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '800',
  },
  actionSubtitle: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 4,
  },
  notice: {
    borderTopWidth: 1,
    borderTopColor: colors.line,
    marginTop: 28,
    paddingTop: 17,
  },
  noticeTitle: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: '800',
  },
  noticeCopy: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },
});

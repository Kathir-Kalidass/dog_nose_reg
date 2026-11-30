import {
  ArrowRight,
  Camera,
  Check,
  ChevronRight,
  PawPrint,
  Plus,
  ShieldCheck,
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '../../components/PrimaryButton';
import { NoseprintArtwork } from '../../components/NoseprintArtwork';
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

      <View style={styles.welcomeRow}>
        <View style={styles.welcomeCopy}>
          <Text style={styles.eyebrow}>YOUR DOG’S HOME BASE</Text>
          <Text style={styles.heading}>A little more{'\n'}peace of mind.</Text>
        </View>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>Y</Text>
          <View style={styles.onlineDot} />
        </View>
      </View>
      <Text style={styles.intro}>
        Keep your dog’s nose-print and important details together, all in one
        place.
      </Text>

      <View style={styles.heroCard}>
        <View style={styles.heroArtwork}>
          <View style={styles.artHalo} />
          <NoseprintArtwork size={112} />
          <View style={styles.artSparkle}>
            <Check color={colors.forest} size={12} strokeWidth={3} />
          </View>
        </View>
        <View style={styles.heroText}>
          <View style={styles.heroKicker}>
            <View style={styles.liveDot} />
            <Text style={styles.heroKickerText}>YOUR DOG’S DIGITAL PROFILE</Text>
          </View>
          <Text style={styles.heroTitle}>Every nose tells a story.</Text>
          <Text style={styles.heroCopy}>
            Start with a clear nose-print photo. You can add the rest as you go.
          </Text>
          <PrimaryButton
            label="Capture a nose-print"
            icon={<Camera color={colors.ink} size={18} />}
            onPress={() => router.push('/(tabs)/scan')}
          />
        </View>
      </View>

      <View style={styles.sectionHeading}>
        <SectionTitle title="Your little corner" />
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/(tabs)/dogs')}
          style={styles.viewAll}
        >
          <Text style={styles.viewAllText}>See all</Text>
          <ChevronRight color={colors.greenDark} size={15} />
        </Pressable>
      </View>
      <View style={styles.statRow}>
        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: colors.softGreen }]}>
            <PawPrint color={colors.greenDark} size={17} />
          </View>
          <Text style={styles.statValue}>{dogs.length}</Text>
          <Text style={styles.statLabel}>Dog profiles</Text>
          <View style={styles.statFoot}>
            <Text style={styles.statFootText}>
              {dogs.length === 0 ? 'Ready when you are' : 'In this app session'}
            </Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: colors.softOrange }]}>
            <ShieldCheck color="#A76036" size={17} />
          </View>
          <Text style={styles.statValue}>{lostReports.length}</Text>
          <Text style={styles.statLabel}>Lost-dog reports</Text>
          <View style={styles.statFoot}>
            <Text style={[styles.statFootText, styles.statFootWarm]}>
              {lostReports.length === 0 ? 'Hope you never need one' : 'Local only'}
            </Text>
          </View>
        </View>
      </View>

      <SectionTitle title="A good place to start" />
      <View style={styles.actionCard}>
        <View style={styles.actionIcon}>
          <Plus color={colors.forest} size={19} />
        </View>
        <View style={styles.actionCopy}>
          <Text style={styles.actionEyebrow}>STEP 01 · YOUR REGISTRY</Text>
          <Text style={styles.actionTitle}>Create a profile for your dog</Text>
          <Text style={styles.actionSubtitle}>
            Save their details and a nose-print photo.
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Register a new dog"
          onPress={() => router.push('/register')}
          style={styles.actionButton}
        >
          <ArrowRight color={colors.forest} size={18} />
        </Pressable>
      </View>

      <View style={styles.notice}>
        <View style={styles.noticeIcon}>
          <ShieldCheck color={colors.greenDark} size={17} />
        </View>
        <View style={styles.noticeText}>
          <Text style={styles.noticeTitle}>Thoughtful by design</Text>
          <Text style={styles.noticeCopy}>
            Profiles stay in this app session and are not synced or backed up.
            Nose-print matching needs a validated model first.
          </Text>
        </View>
      </View>
    </Screen>
  );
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
  welcomeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  welcomeCopy: {
    flex: 1,
  },
  eyebrow: {
    color: colors.greenDark,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  heading: {
    color: colors.ink,
    fontSize: 35,
    lineHeight: 38,
    fontWeight: '900',
    letterSpacing: -1.5,
    marginTop: 9,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.softGreen,
    borderWidth: 1,
    borderColor: '#DEE8D6',
    marginLeft: 12,
  },
  avatarText: {
    color: colors.forest,
    fontSize: 18,
    fontWeight: '800',
  },
  onlineDot: {
    position: 'absolute',
    right: -1,
    bottom: -1,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.green,
    borderColor: colors.background,
    borderWidth: 2,
  },
  intro: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 10,
    marginBottom: 22,
    maxWidth: 280,
  },
  heroCard: {
    backgroundColor: colors.forest,
    borderRadius: 27,
    padding: 19,
    marginBottom: 26,
    overflow: 'hidden',
  },
  heroArtwork: {
    height: 104,
    borderRadius: 20,
    backgroundColor: colors.forestLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
    overflow: 'hidden',
  },
  artHalo: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: '#2D5743',
    top: 33,
  },
  artSparkle: {
    position: 'absolute',
    right: 51,
    top: 18,
    width: 22,
    height: 22,
    borderRadius: 8,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '9deg' }],
  },
  heroText: {
    alignItems: 'flex-start',
  },
  heroKicker: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 8,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.green,
  },
  heroKickerText: {
    color: '#BED0C3',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  heroTitle: {
    color: colors.surface,
    fontSize: 23,
    fontWeight: '800',
    letterSpacing: -0.7,
  },
  heroCopy: {
    color: '#C4D2C9',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 18,
    maxWidth: 280,
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  viewAll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingVertical: 6,
  },
  viewAllText: {
    color: colors.greenDark,
    fontSize: 12,
    fontWeight: '700',
  },
  statRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 28,
  },
  statCard: {
    flex: 1,
    minHeight: 143,
    padding: 15,
    borderRadius: 21,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#ECEEE7',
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
    fontSize: 25,
    fontWeight: '900',
  },
  statLabel: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 2,
  },
  statFoot: {
    borderTopWidth: 1,
    borderTopColor: colors.line,
    marginTop: 10,
    paddingTop: 8,
  },
  statFootText: {
    color: colors.greenDark,
    fontSize: 9,
    fontWeight: '700',
  },
  statFootWarm: {
    color: '#A56C47',
  },
  actionCard: {
    minHeight: 104,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 21,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#ECEEE7',
  },
  actionIcon: {
    width: 42,
    height: 42,
    borderRadius: 15,
    backgroundColor: colors.softGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionCopy: {
    flex: 1,
    marginLeft: 11,
    marginRight: 7,
  },
  actionEyebrow: {
    color: colors.greenDark,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 4,
  },
  actionTitle: {
    color: colors.ink,
    fontSize: 13,
    lineHeight: 17,
    fontWeight: '800',
  },
  actionSubtitle: {
    color: colors.muted,
    fontSize: 10,
    lineHeight: 14,
    marginTop: 3,
  },
  actionButton: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 11,
    marginTop: 23,
    padding: 15,
    borderRadius: 19,
    backgroundColor: '#EDF2E8',
  },
  noticeIcon: {
    width: 30,
    height: 30,
    borderRadius: 11,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noticeText: {
    flex: 1,
  },
  noticeTitle: {
    color: colors.greenDark,
    fontSize: 11,
    fontWeight: '800',
  },
  noticeCopy: {
    color: colors.muted,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 4,
  },
});

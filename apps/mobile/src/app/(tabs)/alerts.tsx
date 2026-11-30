import { useRouter } from 'expo-router';
import { AlertTriangle, ArrowRight, MapPin, Plus } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '../../components/PrimaryButton';
import { Screen } from '../../components/Screen';
import { useDogStore } from '../../store/dogStore';
import { colors } from '../../theme/colors';

export default function AlertsScreen() {
  const router = useRouter();
  const reports = useDogStore((state) => state.lostReports);

  return (
    <Screen>
      <Text style={styles.eyebrow}>COMMUNITY CARE</Text>
      <Text style={styles.title}>Lost dogs</Text>
      <Text style={styles.subtitle}>
        Keep missing-dog reports and sightings together.
      </Text>
      <PrimaryButton
        label="Report a missing dog"
        icon={<Plus color={colors.ink} size={18} />}
        onPress={() => router.push('/lost-report')}
      />
      {reports.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.icon}>
            <AlertTriangle color="#AD6A40" size={24} />
          </View>
          <Text style={styles.emptyTitle}>No active reports</Text>
          <Text style={styles.emptyCopy}>
            Reports you create will appear here. This local prototype is not yet
            shared with other users.
          </Text>
        </View>
      ) : (
        <View style={styles.list}>
          {reports.map((report) => (
            <View key={report.id} style={styles.card}>
              <View style={styles.reportIcon}>
                <AlertTriangle color="#AD6A40" size={18} />
              </View>
              <View style={styles.reportInfo}>
                <Text style={styles.dogName}>{report.dogName}</Text>
                <View style={styles.location}>
                  <MapPin color={colors.muted} size={13} />
                  <Text style={styles.locationText}>{report.lastSeen}</Text>
                </View>
                <Text style={styles.local}>Local report · not shared</Text>
              </View>
              <ArrowRight color={colors.muted} size={17} />
            </View>
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  eyebrow: {
    color: colors.greenDark,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  title: {
    color: colors.ink,
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: -1,
    marginTop: 6,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 5,
    marginBottom: 22,
  },
  empty: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 45,
    marginTop: 20,
    borderRadius: 24,
    backgroundColor: colors.surface,
  },
  icon: {
    width: 56,
    height: 56,
    borderRadius: 19,
    backgroundColor: colors.softOrange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: '800',
    marginTop: 15,
  },
  emptyCopy: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 8,
  },
  list: {
    gap: 10,
    marginTop: 20,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 19,
    backgroundColor: colors.surface,
  },
  reportIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: colors.softOrange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reportInfo: {
    flex: 1,
    marginLeft: 12,
  },
  dogName: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '800',
  },
  location: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  locationText: {
    color: colors.muted,
    fontSize: 11,
  },
  local: {
    color: '#A56C47',
    fontSize: 10,
    fontWeight: '700',
    marginTop: 4,
  },
});

import { ShieldCheck, Smartphone, UserRound } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { Screen } from '../../components/Screen';
import { colors } from '../../theme/colors';

export default function ProfileScreen() {
  return (
    <Screen>
      <Text style={styles.eyebrow}>ACCOUNT</Text>
      <Text style={styles.title}>Your profile</Text>
      <Text style={styles.subtitle}>
        Owner accounts and cloud sync will be added with the API.
      </Text>

      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <UserRound color={colors.forest} size={27} />
        </View>
        <View>
          <Text style={styles.profileTitle}>Local prototype</Text>
          <Text style={styles.profileSubtitle}>Not signed in</Text>
        </View>
      </View>

      <View style={styles.infoCard}>
        <InfoRow
          icon={<ShieldCheck color={colors.greenDark} size={18} />}
          title="Biometric data"
          copy="Nose photos stay on this device in this prototype."
        />
        <View style={styles.divider} />
        <InfoRow
          icon={<Smartphone color={colors.greenDark} size={18} />}
          title="App version"
          copy="DogPrint AI · 0.1.0"
        />
      </View>
    </Screen>
  );
}

function InfoRow({
  icon,
  title,
  copy,
}: {
  icon: React.ReactNode;
  title: string;
  copy: string;
}) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>{icon}</View>
      <View style={styles.infoText}>
        <Text style={styles.infoTitle}>{title}</Text>
        <Text style={styles.infoCopy}>{copy}</Text>
      </View>
    </View>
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
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderRadius: 22,
    backgroundColor: colors.surface,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: colors.softGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
  },
  profileTitle: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '800',
  },
  profileSubtitle: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 4,
  },
  infoCard: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: 22,
    backgroundColor: colors.surface,
    marginTop: 15,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
  },
  infoIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: colors.softGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  infoText: {
    flex: 1,
  },
  infoTitle: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '800',
  },
  infoCopy: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 3,
  },
  divider: {
    height: 1,
    backgroundColor: colors.line,
  },
});

import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { ArrowRight, PawPrint, Plus } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '../../components/PrimaryButton';
import { Screen } from '../../components/Screen';
import { useDogStore } from '../../store/dogStore';
import { colors } from '../../theme/colors';

export default function DogsScreen() {
  const router = useRouter();
  const dogs = useDogStore((state) => state.dogs);

  return (
    <Screen>
      <Text style={styles.eyebrow}>DOG REGISTRY</Text>
      <Text style={styles.title}>My dogs</Text>
      <Text style={styles.subtitle}>
        Keep each dog’s profile and nose photo together.
      </Text>

      <PrimaryButton
        label="Register a dog"
        icon={<Plus color={colors.ink} size={18} />}
        onPress={() => router.push('/register')}
      />

      {dogs.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <PawPrint color={colors.greenDark} size={25} />
          </View>
          <Text style={styles.emptyTitle}>Your registry is waiting</Text>
          <Text style={styles.emptyCopy}>
            Add your first dog to start a local profile. Biometric enrollment
            will be enabled once the API and model are connected.
          </Text>
        </View>
      ) : (
        <View style={styles.list}>
          {dogs.map((dog) => (
            <View key={dog.id} style={styles.dogCard}>
              {dog.noseImageUri ? (
                <Image source={{ uri: dog.noseImageUri }} style={styles.photo} />
              ) : (
                <View style={[styles.photo, styles.photoFallback]}>
                  <PawPrint color={colors.greenDark} size={23} />
                </View>
              )}
              <View style={styles.dogInfo}>
                <Text style={styles.dogName}>{dog.name}</Text>
                <Text style={styles.dogMeta}>
                  {dog.breed || 'Breed not set'}
                  {dog.age ? ` · ${dog.age} yrs` : ''}
                </Text>
                <Text style={styles.pending}>Profile saved locally</Text>
              </View>
              <ArrowRight color={colors.muted} size={18} />
            </View>
          ))}
        </View>
      )}
      <Pressable onPress={() => router.push('/profile')} style={styles.learn}>
        <Text style={styles.learnText}>About nose-print enrollment</Text>
        <ArrowRight color={colors.greenDark} size={16} />
      </Pressable>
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
    paddingHorizontal: 22,
    paddingVertical: 48,
    marginTop: 20,
    borderRadius: 24,
    backgroundColor: colors.surface,
  },
  emptyIcon: {
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: colors.softGreen,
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
    gap: 11,
    marginTop: 20,
  },
  dogCard: {
    minHeight: 84,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 19,
    backgroundColor: colors.surface,
  },
  photo: {
    width: 58,
    height: 58,
    borderRadius: 16,
    backgroundColor: colors.softGreen,
  },
  photoFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  dogInfo: {
    flex: 1,
    marginLeft: 12,
  },
  dogName: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  dogMeta: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 3,
  },
  pending: {
    color: colors.greenDark,
    fontSize: 10,
    fontWeight: '700',
    marginTop: 5,
  },
  learn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 22,
    paddingVertical: 10,
  },
  learnText: {
    color: colors.greenDark,
    fontSize: 13,
    fontWeight: '700',
  },
});

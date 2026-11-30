import { useRouter } from 'expo-router';
import { ArrowLeft, MapPin } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { useDogStore } from '../store/dogStore';
import { colors } from '../theme/colors';

export default function LostReportScreen() {
  const router = useRouter();
  const dogs = useDogStore((state) => state.dogs);
  const addLostReport = useDogStore((state) => state.addLostReport);
  const [dogId, setDogId] = useState(dogs[0]?.id ?? '');
  const [lastSeen, setLastSeen] = useState('');
  const [notes, setNotes] = useState('');
  const selectedDog = dogs.find((dog) => dog.id === dogId);

  const submit = () => {
    if (!selectedDog) {
      Alert.alert('Register a dog first', 'A lost report needs a dog profile.');
      return;
    }
    if (!lastSeen.trim()) {
      Alert.alert('Add a last-seen location', 'Enter where your dog was last seen.');
      return;
    }
    addLostReport({
      dogId: selectedDog.id,
      dogName: selectedDog.name,
      lastSeen: lastSeen.trim(),
      notes: notes.trim(),
    });
    Alert.alert(
      'Report saved locally',
      'This report is not visible to other users until the backend is connected.',
      [{ text: 'Done', onPress: () => router.replace('/(tabs)/alerts') }],
    );
  };

  return (
    <Screen>
      <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.back}>
        <ArrowLeft color={colors.ink} size={20} />
        <Text style={styles.backText}>Back</Text>
      </Pressable>
      <Text style={styles.eyebrow}>COMMUNITY CARE</Text>
      <Text style={styles.title}>Report a{'\n'}missing dog.</Text>
      <Text style={styles.subtitle}>
        This prototype saves the report on this device only.
      </Text>

      {dogs.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.label}>SELECT DOG</Text>
          <View style={styles.dogChoices}>
            {dogs.map((dog) => (
              <Pressable
                key={dog.id}
                accessibilityRole="button"
                accessibilityState={{ selected: dogId === dog.id }}
                onPress={() => setDogId(dog.id)}
                style={[styles.dogChoice, dogId === dog.id && styles.dogSelected]}
              >
                <Text style={[styles.dogText, dogId === dog.id && styles.dogTextSelected]}>
                  {dog.name}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyCopy}>
            Register a dog profile before creating a lost-dog report.
          </Text>
          <PrimaryButton label="Register a dog" onPress={() => router.push('/register')} />
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.label}>LAST SEEN LOCATION</Text>
        <View style={styles.locationInput}>
          <MapPin color={colors.greenDark} size={18} />
          <TextInput
            onChangeText={setLastSeen}
            placeholder="Neighborhood, landmark, or address"
            placeholderTextColor={colors.muted}
            style={styles.inputText}
            value={lastSeen}
          />
        </View>
      </View>
      <View style={styles.section}>
        <Text style={styles.label}>DETAILS (OPTIONAL)</Text>
        <TextInput
          multiline
          onChangeText={setNotes}
          placeholder="Describe the last sighting or any helpful details"
          placeholderTextColor={colors.muted}
          style={styles.notes}
          textAlignVertical="top"
          value={notes}
        />
      </View>
      <PrimaryButton label="Save local report" onPress={submit} disabled={!selectedDog} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 23,
  },
  backText: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '700',
  },
  eyebrow: {
    color: colors.greenDark,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  title: {
    color: colors.ink,
    fontSize: 35,
    lineHeight: 38,
    fontWeight: '900',
    letterSpacing: -1.2,
    marginTop: 7,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 13,
    marginTop: 8,
    marginBottom: 22,
  },
  section: {
    marginBottom: 19,
  },
  label: {
    color: colors.muted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 8,
  },
  dogChoices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  dogChoice: {
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: 15,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  dogSelected: {
    backgroundColor: colors.softGreen,
    borderColor: colors.green,
  },
  dogText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '700',
  },
  dogTextSelected: {
    color: colors.greenDark,
  },
  locationInput: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 14,
    borderRadius: 15,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  inputText: {
    flex: 1,
    color: colors.ink,
    fontSize: 13,
  },
  notes: {
    minHeight: 112,
    padding: 14,
    borderRadius: 15,
    color: colors.ink,
    fontSize: 13,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  empty: {
    padding: 16,
    borderRadius: 18,
    backgroundColor: colors.surface,
    marginBottom: 20,
    gap: 14,
  },
  emptyCopy: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
  },
});

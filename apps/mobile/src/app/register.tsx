import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { ArrowLeft, ImagePlus, PawPrint } from 'lucide-react-native';
import { useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { useDogStore } from '../store/dogStore';
import { colors } from '../theme/colors';

export default function RegisterScreen() {
  const router = useRouter();
  const addDog = useDogStore((state) => state.addDog);
  const [name, setName] = useState('');
  const [breed, setBreed] = useState('');
  const [age, setAge] = useState('');
  const [sex, setSex] = useState('Not specified');
  const [noseImageUri, setNoseImageUri] = useState('');

  const chooseImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.9,
      });
      if (!result.canceled && result.assets[0]) {
        setNoseImageUri(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert(
        'Could not open photos',
        error instanceof Error ? error.message : 'Please try again.',
      );
    }
  };

  const saveDog = () => {
    if (!name.trim() || !breed.trim() || !noseImageUri) {
      Alert.alert(
        'Complete the profile',
        'Add a dog name, breed, and clear nose photo to continue.',
      );
      return;
    }

    addDog({
      name: name.trim(),
      breed: breed.trim(),
      age: age.trim(),
      sex,
      noseImageUri,
    });
    Alert.alert(
      'Profile added',
      'Saved locally for this prototype. Biometric enrollment will happen after the API and model are connected.',
      [{ text: 'View dogs', onPress: () => router.replace('/(tabs)/dogs') }],
    );
  };

  return (
    <Screen>
      <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.back}>
        <ArrowLeft color={colors.ink} size={20} />
        <Text style={styles.backText}>Back</Text>
      </Pressable>
      <Text style={styles.eyebrow}>NEW DOG PROFILE</Text>
      <Text style={styles.title}>Let’s meet{'\n'}your dog.</Text>
      <Text style={styles.subtitle}>
        Add the basics and a clear, close-up nose photo.
      </Text>

      <Pressable accessibilityRole="button" onPress={chooseImage} style={styles.photoPicker}>
        {noseImageUri ? (
          <Image source={{ uri: noseImageUri }} style={styles.photo} />
        ) : (
          <>
            <View style={styles.photoIcon}>
              <ImagePlus color={colors.greenDark} size={22} />
            </View>
            <Text style={styles.photoTitle}>Add nose-print photo</Text>
            <Text style={styles.photoCopy}>Front-facing, sharp, and well lit</Text>
          </>
        )}
      </Pressable>

      <Field label="DOG’S NAME" value={name} onChangeText={setName} placeholder="e.g. Milo" />
      <Field label="BREED" value={breed} onChangeText={setBreed} placeholder="e.g. Beagle" />
      <View style={styles.fieldRow}>
        <View style={styles.half}>
          <Field
            label="AGE (YEARS)"
            value={age}
            onChangeText={setAge}
            placeholder="Optional"
            keyboardType="number-pad"
          />
        </View>
        <View style={styles.half}>
          <Text style={styles.label}>SEX</Text>
          <View style={styles.sexRow}>
            {['Female', 'Male'].map((option) => (
              <Pressable
                key={option}
                accessibilityRole="button"
                accessibilityState={{ selected: sex === option }}
                onPress={() => setSex(sex === option ? 'Not specified' : option)}
                style={[styles.sexButton, sex === option && styles.sexSelected]}
              >
                <Text style={[styles.sexText, sex === option && styles.sexTextSelected]}>
                  {option === 'Female' ? 'F' : 'M'}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>

      <View style={styles.note}>
        <PawPrint color={colors.greenDark} size={17} />
        <Text style={styles.noteText}>
          A local profile is not yet a verified biometric identity.
        </Text>
      </View>
      <PrimaryButton label="Save dog profile" onPress={saveDog} />
    </Screen>
  );
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  keyboardType?: 'default' | 'number-pad';
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        keyboardType={keyboardType}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        style={styles.input}
        value={value}
      />
    </View>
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
    marginBottom: 18,
  },
  photoPicker: {
    minHeight: 150,
    borderRadius: 23,
    borderWidth: 1,
    borderColor: '#D9E5D1',
    borderStyle: 'dashed',
    backgroundColor: '#F0F5E9',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: 20,
  },
  photoIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoTitle: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '800',
    marginTop: 8,
  },
  photoCopy: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 4,
  },
  photo: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  field: {
    marginBottom: 15,
  },
  fieldRow: {
    flexDirection: 'row',
    gap: 12,
  },
  half: {
    flex: 1,
  },
  label: {
    color: colors.muted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 7,
  },
  input: {
    minHeight: 51,
    borderRadius: 15,
    paddingHorizontal: 14,
    color: colors.ink,
    fontSize: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  sexRow: {
    flexDirection: 'row',
    gap: 7,
  },
  sexButton: {
    flex: 1,
    minHeight: 51,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  sexSelected: {
    backgroundColor: colors.softGreen,
    borderColor: colors.green,
  },
  sexText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '800',
  },
  sexTextSelected: {
    color: colors.greenDark,
  },
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    padding: 13,
    borderRadius: 15,
    backgroundColor: colors.softGreen,
    marginTop: 3,
    marginBottom: 16,
  },
  noteText: {
    flex: 1,
    color: colors.greenDark,
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '600',
  },
});

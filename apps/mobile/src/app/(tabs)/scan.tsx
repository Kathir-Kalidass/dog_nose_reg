import { CameraView, useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import { useIsFocused, useRouter } from 'expo-router';
import { Camera, RotateCcw, ScanLine, ShieldCheck } from 'lucide-react-native';
import { useRef, useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { PrimaryButton } from '../../components/PrimaryButton';
import { colors } from '../../theme/colors';

export default function ScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [takingPhoto, setTakingPhoto] = useState(false);
  const cameraRef = useRef<CameraView>(null);
  const isFocused = useIsFocused();
  const router = useRouter();

  const takePhoto = async () => {
    if (!cameraRef.current || takingPhoto) return;
    setTakingPhoto(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.9 });
      if (photo?.uri) setPhotoUri(photo.uri);
    } catch (error) {
      Alert.alert(
        'Could not capture photo',
        error instanceof Error ? error.message : 'Please try again.',
      );
    } finally {
      setTakingPhoto(false);
    }
  };

  if (!permission) {
    return (
      <View style={styles.permission}>
        <Text style={styles.permissionCopy}>Checking camera permission…</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.permission}>
        <View style={styles.permissionIcon}>
          <Camera color={colors.forest} size={24} />
        </View>
        <Text style={styles.permissionTitle}>Camera access needed</Text>
        <Text style={styles.permissionCopy}>
          Use the camera to capture a clear nose-print image.
        </Text>
        <View style={styles.permissionButton}>
          <PrimaryButton label="Allow camera" onPress={requestPermission} />
        </View>
      </View>
    );
  }

  const explainRecognition = () => {
    Alert.alert(
      'Recognition is not connected yet',
      'This build can capture nose photos, but it does not have the API or validated model connected. No dog identity has been inferred.',
      [
        { text: 'Not now', style: 'cancel' },
        { text: 'Register dog', onPress: () => router.push('/register') },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.top}>
        <View>
          <Text style={styles.topEyebrow}>NOSE-PRINT SCANNER</Text>
          <Text style={styles.topTitle}>Center the nose</Text>
        </View>
        <View style={styles.qualityPill}>
          <ShieldCheck color={colors.green} size={15} />
          <Text style={styles.qualityText}>Quality guide</Text>
        </View>
      </View>

      <View style={styles.cameraFrame}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={StyleSheet.absoluteFill} />
        ) : isFocused ? (
          <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing="back" />
        ) : (
          <View style={[StyleSheet.absoluteFill, styles.cameraInactive]} />
        )}
        {!photoUri ? <View pointerEvents="none" style={styles.guide} /> : null}
        <View style={styles.cameraCaption}>
          <Text style={styles.cameraCaptionText}>
            {photoUri ? 'Photo ready for review' : 'Keep both nostrils in frame'}
          </Text>
        </View>
      </View>

      <View style={styles.tips}>
        <Tip text="Bright, even light" />
        <Tip text="Avoid blur and glare" />
        <Tip text="Fill the guide with the nose" />
      </View>

      {photoUri ? (
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            onPress={() => setPhotoUri(null)}
            style={styles.retake}
          >
            <RotateCcw color={colors.ink} size={18} />
            <Text style={styles.retakeText}>Retake</Text>
          </Pressable>
          <View style={styles.analyze}>
            <PrimaryButton
              label="Continue"
              icon={<ScanLine color={colors.ink} size={17} />}
              onPress={explainRecognition}
            />
          </View>
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Capture nose photo"
          disabled={!isFocused || takingPhoto}
          onPress={takePhoto}
          style={[styles.shutter, (!isFocused || takingPhoto) && styles.disabled]}
        >
          <View style={styles.shutterInner} />
        </Pressable>
      )}

      <Text style={styles.disclaimer}>
        A clear photo helps. It does not confirm identity until matching is enabled.
      </Text>
    </View>
  );
}

function Tip({ text }: { text: string }) {
  return (
    <View style={styles.tip}>
      <View style={styles.tipDot} />
      <Text style={styles.tipText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  permission: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    backgroundColor: colors.background,
  },
  permissionIcon: {
    width: 58,
    height: 58,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.green,
  },
  permissionTitle: {
    color: colors.ink,
    fontSize: 20,
    fontWeight: '800',
    marginTop: 16,
  },
  permissionCopy: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 8,
  },
  permissionButton: {
    width: '100%',
    marginTop: 22,
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 20,
    backgroundColor: colors.forest,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  topEyebrow: {
    color: '#A8C2B2',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  topTitle: {
    color: colors.surface,
    fontSize: 23,
    fontWeight: '800',
    marginTop: 4,
  },
  qualityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: colors.forestLight,
    borderRadius: 20,
  },
  qualityText: {
    color: '#D5E4D9',
    fontSize: 10,
    fontWeight: '700',
  },
  cameraFrame: {
    flex: 1,
    maxHeight: 450,
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: '#0E1D16',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraInactive: {
    backgroundColor: '#0E1D16',
  },
  guide: {
    width: '76%',
    aspectRatio: 0.92,
    borderWidth: 2,
    borderColor: colors.green,
    borderRadius: 130,
    borderStyle: 'dashed',
  },
  cameraCaption: {
    position: 'absolute',
    bottom: 14,
    alignSelf: 'center',
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  cameraCaptionText: {
    color: colors.surface,
    fontSize: 11,
    fontWeight: '700',
  },
  tips: {
    gap: 8,
    marginTop: 17,
  },
  tip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tipDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.green,
  },
  tipText: {
    color: '#C7D6CC',
    fontSize: 12,
  },
  shutter: {
    width: 66,
    height: 66,
    borderRadius: 33,
    borderWidth: 3,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: 18,
  },
  shutterInner: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.green,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 18,
  },
  retake: {
    minHeight: 54,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 18,
    backgroundColor: colors.surface,
  },
  retakeText: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '700',
  },
  analyze: {
    flex: 1,
  },
  disabled: {
    opacity: 0.5,
  },
  disclaimer: {
    color: '#A8B9AE',
    fontSize: 10,
    lineHeight: 15,
    textAlign: 'center',
    marginTop: 15,
  },
});

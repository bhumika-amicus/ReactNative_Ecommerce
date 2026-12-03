import * as ImagePicker from 'expo-image-picker';
import { useCallback, useState } from 'react';
import { Alert, Linking } from 'react-native';

type ImageSource = 'camera' | 'library';

const IMAGE_PICKER_OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  allowsEditing: true,
  aspect: [1, 1],
  quality: 0.8,
};

function showPermissionDeniedAlert(
  source: ImageSource,
  canAskAgain: boolean
): void {
  const label = source === 'camera' ? 'Camera' : 'Photo Library';
  const buttons: {
    text: string;
    style?: 'cancel' | 'default' | 'destructive';
    onPress?: () => void;
  }[] = [{ text: 'OK', style: 'cancel' }];

  if (!canAskAgain) {
    buttons.push({
      text: 'Open Settings',
      onPress: () => {
        void Linking.openSettings();
      },
    });
  }

  Alert.alert(
    `${label} Permission Required`,
    `Please allow ${label.toLowerCase()} access to update your profile photo.`,
    buttons
  );
}

/**
 * Encapsulates camera and gallery image picking with runtime permission checks
 * and a Settings fallback when permission is permanently denied.
 */
export function useImagePicker() {
  const [isPicking, setIsPicking] = useState(false);

  const pickImage = useCallback(
    async (source: ImageSource): Promise<string | null> => {
      setIsPicking(true);

      try {
        const permission =
          source === 'camera'
            ? await ImagePicker.requestCameraPermissionsAsync()
            : await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permission.granted) {
          showPermissionDeniedAlert(source, permission.canAskAgain);
          return null;
        }

        const result =
          source === 'camera'
            ? await ImagePicker.launchCameraAsync(IMAGE_PICKER_OPTIONS)
            : await ImagePicker.launchImageLibraryAsync(IMAGE_PICKER_OPTIONS);

        if (result.canceled || !result.assets[0]?.uri) {
          return null;
        }

        return result.assets[0].uri;
      } catch (error) {
        if (__DEV__) {
          console.warn(`Image picker (${source}) failed:`, error);
        }
        Alert.alert(
          'Unable to Select Image',
          'Something went wrong while accessing your photos. Please try again.'
        );
        return null;
      } finally {
        setIsPicking(false);
      }
    },
    []
  );

  const takePhoto = useCallback(() => pickImage('camera'), [pickImage]);
  const pickFromLibrary = useCallback(() => pickImage('library'), [pickImage]);

  return {
    isPicking,
    takePhoto,
    pickFromLibrary,
  };
}

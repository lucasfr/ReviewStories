import { Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import type { CoverShape } from '../types/review';

// Covers are stored as data URLs in local storage, which is small on web, so they are
// downscaled to a thumbnail-sized JPEG first. 720px wide is plenty for a 540px cover
// drawn into a 1080px story.
const MAX_WIDTH = 720;
const JPEG_QUALITY = 0.82;

function downscaleWeb(uri: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => {
      const ratio = Math.min(1, MAX_WIDTH / img.naturalWidth);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.naturalWidth * ratio);
      canvas.height = Math.round(img.naturalHeight * ratio);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas not available'));
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', JPEG_QUALITY));
    };
    img.onerror = () => reject(new Error('Could not read image'));
    img.src = uri;
  });
}

/**
 * Opens the photo library and returns a data URL, or null if the user cancelled. On native the
 * crop frame matches the cover shape; on web the cover is centre-cropped when it is drawn.
 */
export async function pickCover(shape: CoverShape = 'portrait'): Promise<string | null> {
  const isWeb = Platform.OS === 'web';
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: !isWeb,
    aspect: shape === 'square' ? [1, 1] : [2, 3],
    quality: 0.6,
    base64: !isWeb,
  });
  if (result.canceled || !result.assets?.[0]) return null;

  const asset = result.assets[0];
  if (isWeb) return downscaleWeb(asset.uri);
  return asset.base64 ? `data:${asset.mimeType ?? 'image/jpeg'};base64,${asset.base64}` : null;
}

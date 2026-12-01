import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';

const QUALITY = 0.9;

async function fromLibrary(limit: number): Promise<string[]> {
  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: limit > 1,
    selectionLimit: limit,
    orderedSelection: true,
    quality: QUALITY,
  });
  return res.canceled ? [] : res.assets.slice(0, limit).map((a) => a.uri);
}

async function shoot(): Promise<string | null> {
  const res = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: QUALITY });
  return res.canceled ? null : (res.assets[0]?.uri ?? null);
}

type Next = 'shoot' | 'library' | 'done';

function askNext(taken: number, left: number): Promise<Next> {
  return new Promise((resolve) => {
    Alert.alert(
      taken === 1 ? '1 photo taken' : `${taken} photos taken`,
      `You can add ${left} more.`,
      [
        { text: 'Done', style: 'cancel', onPress: () => resolve('done') },
        { text: 'Take another', onPress: () => resolve('shoot') },
        { text: 'Add from library', onPress: () => resolve('library') },
      ],
      { cancelable: true, onDismiss: () => resolve('done') },
    );
  });
}

// Shoots one photo after another until the user is done or the limit is
// reached, and can top up from the library on the way.
async function fromCamera(limit: number): Promise<string[]> {
  const { granted } = await ImagePicker.requestCameraPermissionsAsync();
  if (!granted) throw new Error('Koma needs permission to use the camera.');
  const uris: string[] = [];
  let next: Next = 'shoot';
  while (uris.length < limit && next !== 'done') {
    if (next === 'shoot') {
      const uri = await shoot();
      // backing out of the camera ends the run, keeping what was taken
      if (!uri) break;
      uris.push(uri);
    } else {
      uris.push(...(await fromLibrary(limit - uris.length)));
    }
    if (uris.length >= limit) break;
    next = await askNext(uris.length, limit - uris.length);
  }
  return uris;
}

// Asks where the photos should come from, then returns their uris.
// Resolves to an empty list when the user backs out at any step.
export function pickPhotos(limit = 1): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const run = (source: () => Promise<string[]>) => () => source().then(resolve, reject);
    Alert.alert(
      limit > 1 ? 'Add photos' : 'Add a photo',
      undefined,
      [
        { text: 'Cancel', style: 'cancel', onPress: () => resolve([]) },
        { text: limit > 1 ? 'Take photos' : 'Take photo', onPress: run(() => fromCamera(limit)) },
        { text: limit > 1 ? 'Choose photos' : 'Choose photo', onPress: run(() => fromLibrary(limit)) },
      ],
      { cancelable: true, onDismiss: () => resolve([]) },
    );
  });
}

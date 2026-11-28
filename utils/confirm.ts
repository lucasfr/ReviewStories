import { Alert, Platform } from 'react-native';

// Alert.alert does nothing on web, so fall back to the browser dialogs there.

export function notify(message: string, title = 'Review Stories'): void {
  if (Platform.OS === 'web') {
    window.alert(message);
    return;
  }
  Alert.alert(title, message);
}

export function confirmAsync(title: string, message: string, confirmLabel = 'Delete'): Promise<boolean> {
  if (Platform.OS === 'web') {
    return Promise.resolve(window.confirm(message));
  }
  return new Promise(resolve => {
    Alert.alert(
      title,
      message,
      [
        { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
        { text: confirmLabel, style: 'destructive', onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) }
    );
  });
}

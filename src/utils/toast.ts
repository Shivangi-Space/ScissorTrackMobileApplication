import Toast from 'react-native-toast-message';
import { Platform } from 'react-native';

interface ToastConfig {
  text1: string;
  text2?: string;
  type?: 'success' | 'error' | 'info';
  position?: 'top' | 'bottom';
  visibilityTime?: number;
  text1Style?: any;
  text2Style?: any;
}

export const showToast = (p0: string, p1: string, p2: string, {
  text1, text2, type = 'info', position = 'top', visibilityTime = 2000, text1Style = { fontSize: 16 }, text2Style,
}: ToastConfig) => {
  Toast.show({
    text1,
    text2,
    type,
    position,
    visibilityTime,
    text1Style,
    text2Style,
    topOffset: Platform.OS === 'ios' ? 50 : 30,
    props: {
      style: {
        zIndex: 9999
      }
    }
  });
}; 
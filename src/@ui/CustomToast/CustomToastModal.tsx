import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  TouchableOpacity,
  Modal,
  TouchableWithoutFeedback,
} from 'react-native';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';


type ToastType = 'success' | 'error' | 'info' | 'warning';

// 🔥 No queue, just immediate control
let triggerToast: ((toast: {
  title: string;
  message: string;
  type: ToastType;
}) => void) | null = null;

let hideToastExternal: (() => void) | null = null;

export const showToast = (
  title: string,
  message: string,
  type: ToastType = 'success'
) => {
  if (triggerToast) {
    triggerToast({ title, message, type });
  } else {
    // Retry after a short delay if not ready
    setTimeout(() => {
      if (triggerToast) {
        triggerToast({ title, message, type });
      } else {
        // console.warn('Toast system still not ready after retry');
      }
    }, 100);
  }
};
export const handleCallEvent = () => {
  if (hideToastExternal) {
    hideToastExternal();
  }
};

export const CustomToastModal = () => {
  const [visible, setVisible] = useState(false);
  const [toastData, setToastData] = useState<{
    title: string;
    message: string;
    type: ToastType;
  }>({ title: '', message: '', type: 'success' });

  const translateY = useRef(new Animated.Value(-120)).current;
  const hideTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const typeStyles = {
    success: {
      icon: 'check-circle-outline',
      color: '#2e7d32',
      border: '#2e7d32',
    },
    error: {
      icon: 'close-circle-outline',
      color: '#c62828',
      border: '#c62828',
    },
    info: {
      icon: 'information-outline',
      color: '#1565c0',
      border: '#1565c0',
    },
    warning: {
      icon: 'alert-outline',
      color: '#ef6c00',
      border: '#ef6c00',
    },
  };

  const clearHideTimeout = () => {
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }
  };

  const hideToast = (immediate = false) => {
    clearHideTimeout();
    console.log('Starting toast hide animation');

    Animated.timing(translateY, {
      toValue: -120,
      duration: immediate ? 0 : 300,
      easing: Easing.in(Easing.ease),
      useNativeDriver: true,
    }).start(({ finished }) => {
      // Only hide modal after animation completes
      if (finished) {
        requestAnimationFrame(() => {
          setVisible(false);
        });
      }
    });
  };

  const showAnimatedToast = () => {
    Animated.timing(translateY, {
      toValue: 0,
      duration: 300,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start(() => {
      clearHideTimeout();
      hideTimeoutRef.current = setTimeout(() => {
         console.log('Toast hiding after 2 seconds timeout - Message:', toastData.message);
      hideToast();
      }, 2000);
    });
  };

  useEffect(() => {
    triggerToast = (toast) => {
      setToastData(toast);
      setVisible(true);
      translateY.setValue(-120);
      showAnimatedToast();
    };

    hideToastExternal = () => hideToast(true);

    return () => {
      triggerToast = null;
      hideToastExternal = null;
      clearHideTimeout();
    };
  }, []);

  const handleManualClose = () => {
    hideToast();
  };

  // useEffect(() => {
  //   // This will ensure the functions are set even if the component remounts
  //   if (!triggerToast) {
  //     triggerToast = (toast) => {
  //       setToastData(toast);
  //       setVisible(true);
  //       translateY.setValue(-120);
  //       showAnimatedToast();
  //     };
  //   }

  //   if (!hideToastExternal) {
  //     hideToastExternal = () => hideToast(true);
  //   }
  // }, []);

  useEffect(() => {
  // Always point to latest setToastData/setVisible etc.
  triggerToast = (toast) => {
    setToastData(toast);
    setVisible(true);
    translateY.setValue(-120);
    showAnimatedToast();
  };
  hideToastExternal = () => hideToast(true);

  // Clean up on unmount
  return () => {
    triggerToast = null;
    hideToastExternal = null;
    clearHideTimeout();
  };
});
// ⬆️ Note: Remove the [] dependency array!



  if (!visible) return null;

  const { message, type } = toastData;
  const { icon, color, border } = typeStyles[type];

  return (
    <Modal
      transparent
      animationType="none"
      visible={visible}
      statusBarTranslucent
      onRequestClose={handleManualClose}
      pointerEvents='box-none'
    >
      <TouchableWithoutFeedback>
        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
          <Animated.View
            style={[
              styles.toastBox,
              {
                borderLeftColor: border,
                transform: [{ translateY }],
              },
            ]}
            // pointerEvents="box-none"
            pointerEvents="auto"
          >
            <View style={styles.row}>
              <Icon name={icon} size={24} color={color} style={{ marginRight: 10 }} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.message, { color }]}>{message}</Text>
              </View>
              <TouchableOpacity onPress={handleManualClose}>
                <Icon name="close" size={20} color="#888" />
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 9999,
    alignItems: 'center',
  },
  toastBox: {
    backgroundColor: '#fff',
    borderLeftWidth: 5,
    marginTop: responsiveHeight(7),
    borderRadius: 8,
    padding: 16,
    marginHorizontal: responsiveWidth(3.5),
    minWidth: '90%',
  elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  message: {
    fontSize: 14,
    color: '#333',
    marginTop: 2,
    fontWeight: '600',
  },
});

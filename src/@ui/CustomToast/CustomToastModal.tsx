import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

type ToastType = 'success' | 'error' | 'info' | 'warning';

let toastQueue: {
  title: string;
  message: string;
  type: ToastType;
}[] = [];

let triggerNextToast: (() => void) | null = null;
let hideCurrentToast: (() => void) | null = null; // 🔸 Add function to hide current toast

export const showToast = (
  title: string,
  message: string,
  type: ToastType = 'success'
) => {
  toastQueue.push({ title, message, type });
  // 🔸 Notify if component is ready
  if (triggerNextToast) {
    triggerNextToast();
  }
};

// 🔸 New function to handle call events
export const handleCallEvent = (eventType: 'incoming' | 'cancelled' | 'ended') => {
  if (eventType === 'incoming' || eventType === 'cancelled' || eventType === 'ended') {
    // Hide current toast immediately when call starts, gets cancelled, or ends
    if (hideCurrentToast) {
      hideCurrentToast();
    }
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
  const hideTimeoutRef = useRef<NodeJS.Timeout | null>(null); // 🔸 Track timeout
  const startTimeRef = useRef<number>(0); // 🔸 Track when toast started showing
  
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

  const hideToast = (immediate: boolean = false) => {
    clearHideTimeout();
    
    Animated.timing(translateY, {
      toValue: -120,
      duration: immediate ? 0 : 300, // 🔸 Immediate hide for call scenarios
      easing: Easing.in(Easing.ease),
      useNativeDriver: true,
    }).start(() => {
      setVisible(false);
      startTimeRef.current = 0; // 🔸 Reset start time
      // 🔸 After hiding, try to show next toast
      showNextToast();
    });
  };

  const showAnimatedToast = () => {
    startTimeRef.current = Date.now(); // 🔸 Record start time
    
    Animated.timing(translateY, {
      toValue: 0,
      duration: 300,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start(() => {
      // 🔸 Set timeout to hide after 5 seconds (instead of 3 seconds)
      hideTimeoutRef.current = setTimeout(() => {
        hideToast();
      }, 5000);
    });
  };

  const showNextToast = () => {
    if (toastQueue.length === 0) return;
    
    const nextToast = toastQueue.shift();
    if (nextToast) {
      setToastData(nextToast);
      setVisible(true);
      // 🔸 Reset translateY to start fresh
      translateY.setValue(-120);
      showAnimatedToast();
    }
  };

  // 🔸 Function to handle immediate hide (for calls)
  const handleImmediateHide = () => {
    if (visible) {
      hideToast(true); // Hide immediately
    }
  };

  // 🔸 Function to handle call scenarios with restart logic
  const handleCallScenario = () => {
    if (visible) {
      const currentTime = Date.now();
      const elapsedTime = currentTime - startTimeRef.current;
      
      // If toast has been showing for less than 5 seconds, hold the remaining time
      if (elapsedTime < 5000) {
        clearHideTimeout(); // Stop current timer
        hideToast(true); // Hide immediately
        
        // Add current toast back to the beginning of queue with remaining time
        const remainingTime = 5000 - elapsedTime;
        toastQueue.unshift(toastData);
        
        // After call ends, restart the toast with fresh 5-second timer
        setTimeout(() => {
          showNextToast();
        }, 100); // Small delay to ensure clean state
      } else {
        // If toast was almost done, just hide it
        hideToast(true);
      }
    }
  };

  // 🔸 Setup triggers
  useEffect(() => {
    triggerNextToast = () => {
      if (!visible) showNextToast();
    };
    
    hideCurrentToast = handleImmediateHide;
    
    // Cleanup triggers on unmount
    return () => {
      triggerNextToast = null;
      hideCurrentToast = null;
      clearHideTimeout();
    };
  }, [visible, toastData]);

  // 🔸 Manual close handler
  const handleManualClose = () => {
    hideToast();
  };

  if (!visible) return null;

  const { message, type } = toastData;
  const { icon, color, border } = typeStyles[type];

  return (
    <Modal transparent animationType="none" visible={visible}>
      <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
        <Animated.View
          style={[
            styles.toastBox,
            {
              borderLeftColor: border,
              transform: [{ translateY }],
            },
          ]}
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
    marginTop: responsiveHeight(2),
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

import React, {useEffect, useRef} from 'react';
import {
  StyleSheet,
  Animated,
  TouchableOpacity,
  Image,
  Text,
  View,
  Platform,
  AccessibilityState,
  GestureResponderEvent,
} from 'react-native';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import LinearGradient from 'react-native-linear-gradient';

interface TabButtonProps {
  item: {
    title: string;
    icon: any;
    special?: boolean;
    id?: number;
  };
  accessibilityState?: AccessibilityState;
  onPress?: (e: GestureResponderEvent) => void;
}

const TabButton: React.FC<TabButtonProps> = ({item, accessibilityState, onPress}) => {
  const animatedValues = {
    translate: useRef(new Animated.Value(0)).current,
    scale: useRef(new Animated.Value(0)).current,
  };

  const {translate, scale} = animatedValues;
  const isSelected = accessibilityState?.selected || false;

  useEffect(() => {
    handleAnimated();
  }, [isSelected]);

  const handleAnimated = () => {
    Animated.parallel([
      Animated.timing(translate, {
        toValue: isSelected ? 1 : 0,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: isSelected ? 1 : 0,
        friction: 4,
        tension: 120,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handlePress = (e: GestureResponderEvent) => {
    if (onPress) {
      onPress(e);
    }
  };

  // Center tab (special)
  if (item.special) {
    return (
      <View style={styles.centerTabWrapper} pointerEvents="box-none">
        <Animated.View
          style={[
            styles.centerTab,
            {
              transform: [
                { scale: scale.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) },
                { translateY: translate.interpolate({ inputRange: [0, 1], outputRange: [0, -18] }) },
              ],
              shadowColor: '#6643b5',
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.25,
              shadowRadius: 16,
              elevation: 16,
            },
          ]}
        >
          <LinearGradient
            colors={['#E194D3', '#273186']}
            start={{x: 0.65, y: 0.95}}
            end={{x: 0.41, y: 0.01}}
            locations={[0, 1]}
            style={styles.centerTabTouchable}
          >
            <TouchableOpacity
              onPress={handlePress}
              activeOpacity={0.8}
              style={styles.centerTabTouchable}
            >
              <Image
                source={item.icon}
                style={styles.centerTabIcon}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </LinearGradient>
        </Animated.View>
        {/* <Text style={styles.centerTabLabel}>{item.title}</Text> */}
      </View>
    );
  }

  // Other tabs
  return (
    <TouchableOpacity 
      onPress={handlePress} 
      style={[
        styles.tab,
        item.id === 2 ? styles.servicesTab : null,
        item.id === 4 ? styles.employeeTab : null
      ]} 
      activeOpacity={0.7}
    >
      <Animated.Image
        source={item.icon}
        style={[
          styles.icon,
          {
            tintColor: isSelected ? '#6643b5' : '#888',
            transform: [
              { scale: scale.interpolate({ inputRange: [0, 1], outputRange: [0.9, 0.8] }) },
              { translateY: translate.interpolate({ inputRange: [0, 1], outputRange: [0, -6] }) },
            ],
          },
        ]}
        resizeMode="contain"
      />
      <Text style={[styles.label, { color: isSelected ? '#6643b5' : '#888' }]}>{item.title}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: responsiveHeight(1),
    marginHorizontal: responsiveWidth(2),
   
  },
  servicesTab: {
    marginRight: responsiveWidth(10),
  },
  employeeTab: {
    marginLeft: responsiveWidth(10),
  },
  icon: {
    width: responsiveWidth(7),
    height: responsiveWidth(7),
    marginBottom: 2,
  },
  label: {
    fontSize: responsiveFontSize(1.5),
    fontWeight: '600',
    marginBottom: responsiveWidth(3),
  },
  // Center tab styles
  centerTabWrapper: {
    position: 'absolute',
    left: '50%',
    top: Platform.OS === 'ios' ? -32 : -28,
    transform: [{ translateX: -32 }],
    alignItems: 'center',
    zIndex: 10,
    elevation: 12,
    width: responsiveWidth(16),
    height: responsiveWidth(16),

  },
  centerTab: {
    width: responsiveWidth(16),
    height: responsiveWidth(16),
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#fff',
    shadowColor: '#6643b5',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: responsiveWidth(3),
    elevation: responsiveWidth(3),
    overflow: 'hidden',
  },
  centerTabTouchable: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    
  },
  centerTabIcon: {
    width: responsiveWidth(7),
    height: responsiveWidth(7),
    tintColor: '#fff',
    
  },
  centerTabLabel: {
    color: '#6643b5',
    fontSize: responsiveFontSize(1.3),
    fontWeight: '700',
    marginTop: 8,
    textAlign: 'center',
    
  },
});

export default TabButton;

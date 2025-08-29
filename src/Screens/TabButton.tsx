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
  const translate = useRef(new Animated.Value(0)).current;
  const isSelected = accessibilityState?.selected || false;

  useEffect(() => {
    handleAnimated();
  }, [isSelected]);

  const handlePress = (e: GestureResponderEvent) => {
    if (onPress) {
      onPress(e);
    }
  };

  const handleAnimated = () => {
    Animated.timing(translate, {
      toValue: isSelected ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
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
                { translateY: translate.interpolate({ inputRange: [0, 1], outputRange:[0,-5]})},
              ],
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
        <Text style={[styles.centerTabLabel, { color: isSelected ? '#6643b5' : '#888' }]}>
        {item.title}
      </Text>
      </View>
    );
  }

  // Other tabs
  return (
    <TouchableOpacity 
      onPress={handlePress} 
      style={[
        styles.tab,
        item.id === 1 ? { paddingHorizontal: responsiveWidth(2) } : null,
        item.id === 2 ? { 
          paddingHorizontal: responsiveWidth(2),
          marginRight: responsiveWidth(2)
        } : null,
        item.id === 4 ? { 
          paddingHorizontal: responsiveWidth(1),
          marginLeft: responsiveWidth(2)
        } : null,
        item.id === 5 ? { paddingHorizontal: responsiveWidth(1) } : null,
      ]}
      activeOpacity={0.7}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
    >
      <Animated.Image
        source={item.icon}
        style={[
          styles.icon,
          {
            tintColor: isSelected ? '#6643b5' : '#888',
            transform: [
              { translateY: translate.interpolate({ inputRange: [0, 1], outputRange: [0, -3] }) },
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
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: responsiveHeight(2),
   
    minHeight: responsiveHeight(8),
    minWidth: responsiveWidth(20),
  },
 
  icon: {
    width: responsiveWidth(7),
    height: responsiveWidth(7),
    marginBottom: responsiveHeight(0.5),
  },
  label:{
    fontSize: responsiveFontSize(1.5),
    fontWeight: '600',
    textAlign: 'center',
  },
  // Center tab styles
  centerTabWrapper: {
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
    fontSize: responsiveFontSize(1.45),
    fontWeight: '700',
    marginTop: 8,
    textAlign: 'center', 
  },
});

export default TabButton;

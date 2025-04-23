import React, {useEffect, useRef} from 'react';
import {
  StyleSheet,
  Animated,
  TouchableOpacity,
  Image,
  Text,
  View,
} from 'react-native';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';

interface TabButtonProps {
  item: {
    title: string;
    icon: any;
    special?: boolean;
  };
  accessibilityState: {
    selected: boolean;
  };
  onPress: () => void;
}

const TabButton: React.FC<TabButtonProps> = ({item, accessibilityState, onPress}) => {
  const animatedValues = {
    translate: useRef(new Animated.Value(0)).current,
    scale: useRef(new Animated.Value(0)).current,
  };

  const {translate, scale} = animatedValues;

  useEffect(() => {
    handleAnimated();
  }, [accessibilityState.selected]);

  const handleAnimated = () => {
    Animated.parallel([
      Animated.timing(translate, {
        toValue: accessibilityState.selected ? 1 : 0,
        duration: 400,
        useNativeDriver: false,
      }),
      Animated.timing(scale, {
        toValue: accessibilityState.selected ? 1 : 0,
        duration: 250,
        useNativeDriver: false,
      }),
    ]).start();
  };

  const translateStyles = {
    transform: [
      {
        translateY: translate.interpolate({
          inputRange: [0, 1],
          outputRange: [0, -10],
          extrapolate: 'clamp',
        }),
      },
    ],
  };

  const scaleStyles = {
    opacity: scale.interpolate({
      inputRange: [0.5, 1],
      outputRange: [0.5, 1],
      extrapolate: 'clamp',
    }),
    transform: [
      {
        scale: scale.interpolate({
          inputRange: [0, 1],
          outputRange: [0.8, 1],
          extrapolate: 'clamp',
        }),
      },
    ],
  };

  return (
    <TouchableOpacity onPress={onPress} style={styles.container}>
      <Animated.View
        style={[
          styles.button,
          // translateStyles,
          item.special && styles.specialButton, // Apply special styling for the "Add Invoice" tab
        ]}>
        <Animated.Image
          source={item.icon}
          style={[
            styles.icon,
            scaleStyles,
            item.special
              ? styles.specialIcon
              : {
                  tintColor: accessibilityState.selected
                    ? '#6643b5'
                    : '#17042A',
                },
          ]}
          resizeMode="contain"
        />
        {!item.special && (
          <Text
            style={[
              styles.label,
              {color: accessibilityState.selected ? '#6643b5' : '#17042A'},
            ]}>
            {item.title}
          </Text>
        )}
      </Animated.View>
      {item.special && (
        <Text
          style={[
            styles.specialLabel,
            {color: accessibilityState.selected ? '#6643b5' : '#17042A'},
          ]}>
          {item.title}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  icon: {
    width: responsiveWidth(8),
    height: responsiveHeight(3),
  },
  specialButton: {
    backgroundColor: '#6C33A3', // Purple background color
    width: responsiveWidth(12), // Adjusted width to better fit content
    height: responsiveHeight(6), // Adjusted height to better fit content
    borderRadius: 80,
    marginTop: responsiveHeight(-2.5),
    marginLeft: responsiveWidth(10),
    marginRight: responsiveWidth(10),
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(2),
  },
  specialIcon: {
    tintColor: 'white', // White icon color for the special button
    width: responsiveWidth(5),
    height: responsiveHeight(7),
    resizeMode: 'contain', // Ensure the icon is properly resized
  },
  specialLabel: {
    color: '#FFFFFF',
    fontSize: 12, // Reduced font size to fit within the circle
    textAlign: 'center',
    marginVertical: responsiveHeight(2),
    bottom: responsiveHeight(1),
  },
  label: {
    fontSize: responsiveFontSize(1.2),
    marginTop: responsiveHeight(0.5),
    textAlign: 'center',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    height: responsiveHeight(8), // Increased to accommodate label
  },
  button: {
    width: responsiveWidth(12),
    height: responsiveHeight(10), // Increased to accommodate label
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default TabButton;

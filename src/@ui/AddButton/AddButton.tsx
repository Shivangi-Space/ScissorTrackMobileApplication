import React, { useEffect, useState } from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle, Keyboard } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {
  responsiveHeight,
  responsiveFontSize,
  responsiveWidth,
} from 'react-native-responsive-dimensions';

type AddButtonProps = {
  onPress: () => void;
  containerStyle?: ViewStyle;
};

const AddButton: React.FC<AddButtonProps> = ({ onPress, containerStyle }) => {
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showSubscription = Keyboard.addListener('keyboardDidShow', () => {
      setKeyboardVisible(true);
    });
    const hideSubscription = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardVisible(false);
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  if (keyboardVisible) return null;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[styles.AddButtonContainer, containerStyle]}
    >
      <LinearGradient
        colors={['#E194D3', '#273186']}
        start={{ x: 0.65, y: 0.95 }}
        end={{ x: 0.41, y: 0.01 }}
        locations={[0, 1]}
        style={styles.AddButtonCircular}
      >
        <Text style={styles.AddText}>+</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  AddButtonContainer: {
    position: 'absolute',
    bottom: 30,
    right: responsiveWidth(10),
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  AddButtonCircular: {
    height: responsiveHeight(6),
    width: responsiveHeight(6),
    borderRadius: responsiveHeight(3),
    alignItems: 'center',
    justifyContent: 'center',
  },
  AddText: {
    color: '#fff',
    fontSize: responsiveFontSize(3.5),
    fontWeight: '400',
  },
});

export default AddButton;

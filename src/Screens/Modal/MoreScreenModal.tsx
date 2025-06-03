import React, {useRef, useCallback} from 'react';
import {StyleSheet, Text, View, Animated, Pressable} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import {Image} from 'react-native-animatable';

const MoreScreenModal = ({navigation}: any) => {
  const slideAnim = useRef(new Animated.Value(responsiveHeight(100))).current;

  useFocusEffect(
    useCallback(() => {
      const slideIn = () => {
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }).start();
      };

      const slideOut = () => {
        Animated.timing(slideAnim, {
          toValue: responsiveHeight(100),
          duration: 500,
          useNativeDriver: true,
        }).start();
      };

      slideIn();

      return () => {
        slideOut();
      };
    }, [slideAnim]),
  );

  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: '#00000099',
        display:"flex"
      }}>
      <Animated.View
        style={[
          styles.animatedView,
          {
            transform: [{translateY: slideAnim}],
          },
        ]}>
        <View>
          <Pressable onPress={() => navigation.navigate('SettingPage')}>
            <View
              style={{
                backgroundColor: '#8D4BCD',
                padding: 20,
                width: 90,
                height: 90,
                justifyContent: 'center',
                alignItems: 'center',
                borderRadius: 10,
              }}>
              <Image
                source={require('../../assets/Icons/userIcon.png')}
                style={{
                  height: 30,
                  width: 30,
                  tintColor: '#FFFFFF',
                  marginBottom: 5,
                }}
              />
              <Text style={{color: '#FFFFFF', fontSize: responsiveFontSize(2)}}>
                Profile
              </Text>
            </View>
          </Pressable>
        </View>
        <View>
          <Pressable onPress={() => navigation.navigate('ExpenseManagement')}>
            <View
              style={{
                backgroundColor: '#8D4BCD',
                padding: 20,
                width: 90,
                height: 90,
                justifyContent: 'center',
                alignItems: 'center',
                borderRadius: 10,
              }}>
              <Image
                source={require('../../assets/Icons/userIcon.png')}
                style={{
                  height: 30,
                  width: 30,
                  tintColor: '#FFFFFF',
                  marginBottom: 5,
                }}
              />
              <Text style={{color: '#FFFFFF', fontSize: responsiveFontSize(1.9)}}>
                Expense
              </Text>
            </View>
          </Pressable>
        </View>
      </Animated.View>
    </View>
  );
};

export default MoreScreenModal;

const styles = StyleSheet.create({
  animatedView: {
    width: responsiveWidth(100),
    height: responsiveHeight(50),
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    elevation: 9,
    padding: 20,
  },
});

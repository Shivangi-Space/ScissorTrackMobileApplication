import React from 'react';
import {View, Text, Pressable, Image} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

const ReusableHeader = ({
  title,
  leftIcon,
  leftIconPress,
  rightIcon,
  rightIconPress,
  logo,
  backgroundColor = '#ffffff',
  titleStyle = {color: '#000', fontSize: 20},
}) => {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: backgroundColor,
        paddingHorizontal: 15,
        height: 60,
        elevation: 4, // For shadow on Android
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 0.1,
        shadowRadius: 2, // For shadow on iOS
      }}>
      {/* Left Icon or Logo */}
      <Pressable onPress={leftIconPress} style={{padding: 5}}>
        {logo ? (
          <Image
            source={logo ? {uri: logo} : require('../assets/Icons/mdi_notifications.png')}
            style={{width: 40, height: 40}}
          />
        ) : (
          leftIcon && <Ionicons name={leftIcon} size={30} color="black" />
        )}
      </Pressable>

      {/* Title */}
      <Text style={[{fontWeight: 'bold', textAlign: 'center'}, titleStyle]}>
        {title}
      </Text>

      {/* Right Icon */}
      <Pressable onPress={rightIconPress} style={{padding: 5}}>
        {rightIcon && <Ionicons name={rightIcon} size={25} color="black" />}
      </Pressable>
    </View>
  );
};

export default ReusableHeader;

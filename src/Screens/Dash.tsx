import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import {useRoute} from '@react-navigation/native';

const Dash = () => {
  const route: any = useRoute();
  return (
    <View>
      <Text>{route.params?.salonId}</Text>
    </View>
  );
};

export default Dash;

const styles = StyleSheet.create({});

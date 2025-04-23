
import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import RNRestart from 'react-native-restart';
const handleTryAgain = () => {
  RNRestart.Restart();
};
 
const ErrorUI = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.errorText}>Oops!! Something went wrong</Text>
 
      <TouchableOpacity onPress={handleTryAgain}>
        <View style={styles.button}>
          <Text style={styles.buttonText}>Try Again</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
};
 
export default ErrorUI;
 
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'white',
  },
  errorText: {
    fontSize: responsiveFontSize(3),
    marginBottom: 20,
    textAlign: 'center',
    color: 'black',
  },
  button: {
    height: responsiveHeight(6),
    width: responsiveWidth(40),
    borderRadius: responsiveWidth(10),
    backgroundColor: 'rgba(53, 152, 219, 1)',
    display: 'flex',
    justifyContent: 'center',
    textAlign: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: responsiveFontSize(2),
    fontWeight: '700',
    alignSelf: 'center',
  },
});
 
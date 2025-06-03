/* eslint-disable react-hooks/exhaustive-deps */
import {StyleSheet, Text} from 'react-native';
import React, {useEffect} from 'react';
import * as Animatable from 'react-native-animatable';

const Splash = ({navigation}: any) => {
  useEffect(() => {
    setTimeout(() => {
      navigation.navigate('GoogleSignIn');
    }, 3000);
  }, []);
  8;
  return (
    <Animatable.View style={styles.Container}>
      <Animatable.Image
        duration={3000}
        animation="slideOutDown"
        source={require('../assets/Images/signuplogo.png')}
        style={styles.SplashImg}
      />
      <Animatable.Text
        style={styles.scisoortxt}
        duration={3000}
        animation="fadeInUpBig">
        Scissor<Text style={styles.tracktxt}>Track</Text>
      </Animatable.Text>
    </Animatable.View>
  );
};

export default Splash;

const styles = StyleSheet.create({
  Container: {
    flex: 1,
    alignItems: 'center',
    marginVertical: 100,
  },
  SplashImg: {
    height: 280,
    width: 280,
    borderRadius: 100,
    marginBottom: 80,
  },
  scisoortxt: {
    color: '#5B219A',
    fontSize: 40,
    fontWeight: '700',
  },
  tracktxt: {
    color: '#1A9D0F',
  },
});

/* eslint-disable react-hooks/exhaustive-deps */
import React, {useContext, useEffect, useState} from 'react';
import headers from '../Store/Headers';
import {
  View,
  Button,
  Alert,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Image,
  ImageBackground,
  ActivityIndicator,
} from 'react-native';
import {SIGNUP_OR_SIGNIN} from '@env';
import {BackHandler} from 'react-native';
import {
  GoogleSignin,
  statusCodes,
  GoogleSigninButton,
} from '@react-native-google-signin/google-signin';
import AsyncStorage from '@react-native-async-storage/async-storage';

import ParticularEmployee from '../Setting';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import axios from 'axios';
import {useFocusEffect} from '@react-navigation/native';

const GoogleSignInComponent = ({navigation}: any) => {
  const [userInfo, setUserInfo] = useState<any>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const initialize = async () => {
      try {
        await GoogleSignin.configure({
          webClientId:
            '897380112763-qtc1kqvakh88ht7resms21vb334012gp.apps.googleusercontent.com',
          offlineAccess: true,
          forceCodeForRefreshToken: true,
        });
        await checkAuthState();
      } catch (error) {
        console.error('Initialization error:', error);
      } finally {
        setIsInitializing(false);
      }
    };
    initialize();
  }, []);

  const checkAuthState = async () => {
    try {
      const [storedUserInfo, customerId] = await Promise.all([
        AsyncStorage.getItem('userInfo'),
        AsyncStorage.getItem('customerId')
      ]);
      
      if (storedUserInfo && customerId) {
        const parsedUserInfo = JSON.parse(storedUserInfo);
        setUserInfo(parsedUserInfo);
        // Use immediate navigation without animation
        navigation.reset({
          index: 0,
          routes: [{ name: 'SelectOrganization' }],
        });
      }
    } catch (error) {
      console.error('Error checking auth state:', error);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        Alert.alert('EXIT scissorTrack', 'Are you sure want to exit', [
          {
            text: 'Cancel',
            onPress: () => null,
            style: 'cancel',
          },
          {
            text: 'Exit',
            onPress: () => BackHandler.exitApp(),
          },
        ]);
        return true;
      };

      BackHandler.addEventListener('hardwareBackPress', onBackPress);

      return () => {
        BackHandler.removeEventListener('hardwareBackPress', onBackPress);
      };
    }, []),
  );

  const storeUserInfoInStorage = async (userInfo: any) => {
    try {
      await AsyncStorage.setItem('userInfo', JSON.stringify(userInfo));
    } catch (error) {
      console.error('Error storing userInfo:', error);
    }
  };

  const saveCustomerIdToLocalStorage = async (customerId: any) => {
    try {
      await AsyncStorage.setItem('customerId', customerId);
    } catch (error) {
      console.error('Error storing customerId:', error);
    }
  };

  const createCustomer = async (id_token: any) => {
    try {
      const NEW_SIGNUP_URL = 'https://scissor-track-apim-dev.azure-api.net/customer-registration/signupOrSignin';
      console.log('API URL:', NEW_SIGNUP_URL);

      // Set proper headers for the API request
      const apiHeaders = {
        'Content-Type': 'application/json',
        'Ocp-Apim-Subscription-Key': '617db5eebdb54e3fba3e664c90d94890'
      };

      const response = await axios.post(NEW_SIGNUP_URL, id_token, { headers: apiHeaders });
      console.log('API Response:', response.data);

      let customerId = response.data?.customerId ?? response.data?.data?.customerId;
      if (customerId) {
        await saveCustomerIdToLocalStorage(customerId);
        console.log('✅ Customer ID stored:', customerId);
      } else {
        console.warn('⚠️ Customer ID not found in response:', response.data);
      }
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 409) {
        const customerId = error.response?.data?.data?.customerId ?? error.response?.data?.customerId;
        if (customerId) {
          await saveCustomerIdToLocalStorage(customerId);
          console.log('✅ Existing customer, Customer ID stored:', customerId);
        }
        return error.response?.data;
      }
      console.error('❌ Error in createCustomer:', error);
      return error;
    }
  };

  const signIn = async () => {
    if (isLoading) return; // Prevent double sign-in attempts
    
    try {
      setIsLoading(true);
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();
      console.log('✅ Google ID Token:', userInfo.idToken);

      const response = await createCustomer({ id_token: userInfo.idToken });

      if (response?.data?.customerId || response?.customerId) {
        const customerId = response.customerId ?? response.data.customerId;
        await Promise.all([
          saveCustomerIdToLocalStorage(customerId),
          storeUserInfoInStorage(userInfo.user)
        ]);
        setUserInfo(userInfo.user);
        // Use immediate navigation without animation
        navigation.reset({
          index: 0,
          routes: [{ name: 'SelectOrganization' }],
        });
      } else {
        console.warn('⚠️ No Customer ID found, check API response:', response);
        Alert.alert('Error', 'Failed to create customer. Please try again.');
      }
    } catch (error: any) {
      console.error('❌ Sign-in error:', error);
      Alert.alert('Error', 'Failed to sign in. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isInitializing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6C33A3" />
      </View>
    );
  }

  // Don't show anything during navigation transitions
  if (userInfo.id) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <ImageBackground
          source={require('../assets/Images/LoginPageBackground.png')}
          style={styles.backgroundImage}
        />
        <TouchableOpacity 
          onPress={signIn} 
          style={[styles.button, isLoading && styles.buttonDisabled]}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="white" size="small" />
          ) : (
            <Text style={styles.buttonText}>Get Started</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default GoogleSignInComponent;

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    backgroundColor: 'white',
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 70,
  },
  backgroundImage: {
    height: responsiveHeight(40),
    width: responsiveWidth(90),
  },
  button: {
    backgroundColor: '#6C33A3',
    justifyContent: 'center',
    alignItems: 'center',
    height: responsiveHeight(6),
    width: responsiveWidth(35),
    borderRadius: 10,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    fontSize: responsiveFontSize(2),
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
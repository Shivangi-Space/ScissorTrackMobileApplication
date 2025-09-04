/* eslint-disable react-hooks/exhaustive-deps */
import React, { useContext, useEffect, useState } from 'react';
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
import { SIGNUP_OR_SIGNIN } from '@env';
import { createCustomerAPI } from '../Store/Api';
import { BackHandler } from 'react-native';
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
import { useFocusEffect } from '@react-navigation/native';

const GoogleSignInComponent = ({ navigation }: any) => {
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

  // const createCustomer = async (id_token: any) => {
  //   try {
  //     // const NEW_SIGNUP_URL = 'https://scissor-track-apim-dev.azure-api.net/customer-registration/signupOrSignin';
  //     const NEW_SIGNUP_URL = 'https://scissor-track-apim-prod.azure-api.net/customer-registration/signupOrSignin';
  //     console.log('API URL:', NEW_SIGNUP_URL);

  //     // Set proper headers for the API request
  //     const apiHeaders = {
  //       'Content-Type': 'application/json',
  //       'Ocp-Apim-Subscription-Key': '47b3eafae3b14ccc88c615b0fc4a74db'
  //     };

  //     const response = await axios.post(NEW_SIGNUP_URL, id_token, { headers: apiHeaders });
  //     console.log('API Response:', response.data);

  //     let customerId = response.data?.customerId ?? response.data?.data?.customerId;
  //     if (customerId) {
  //       await saveCustomerIdToLocalStorage(customerId);
  //       console.log('✅ Customer ID stored:', customerId);
  //     } else {
  //       console.warn('⚠️ Customer ID not found in response:', response.data);
  //     }
  //     return response.data;
  //   } catch (error: any) {
  //     if (error.response?.status === 409) {
  //       const customerId = error.response?.data?.data?.customerId ?? error.response?.data?.customerId;
  //       if (customerId) {
  //         await saveCustomerIdToLocalStorage(customerId);
  //         console.log('✅ Existing customer, Customer ID stored:', customerId);
  //       }
  //       return error.response?.data;
  //     }
  //     console.error('❌ Error in createCustomer:', error);
  //     return error;
  //   }
  // };

  // const signIn = async () => {
  //   // if (isLoading) return; // Prevent double sign-in attempts

  //   try {
  //     setIsLoading(true);
  //     await GoogleSignin.hasPlayServices();
  //     // ✅ Force sign out first to show the account chooser
  //     await GoogleSignin.signOut();
  //     const userInfo = await GoogleSignin.signIn();
  //     console.log('✅ Google ID Token:', userInfo.idToken);

  //     const response = await createCustomer({ id_token: userInfo.idToken });

  //     if (response?.data?.customerId || response?.customerId) {
  //       const customerId = response.customerId ?? response.data.customerId;
  //       await Promise.all([
  //         saveCustomerIdToLocalStorage(customerId),
  //         storeUserInfoInStorage(userInfo.user)
  //       ]);
  //       setUserInfo(userInfo.user);
  //       // Use immediate navigation without animation
  //       navigation.reset({
  //         index: 0,
  //         routes: [{ name: 'SelectOrganization' }],
  //       });
  //     } else {
  //       console.warn('⚠️ No Customer ID found, check API response:', response);

  //     }
  //   } catch (error: any) {


  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  const signIn = async () => {
    try {
      setIsLoading(true);
      await GoogleSignin.hasPlayServices();
      await GoogleSignin.signOut(); // Signout to show account chooser
  
      const userInfo = await GoogleSignin.signIn();
      console.log('✅ Google ID Token:', userInfo.idToken);
      console.log('customer registration: ', userInfo.idToken);
      const apiResponse = await createCustomerAPI({ id_token: userInfo.idToken });
  
      if (apiResponse.success && apiResponse.customerId) {
        await Promise.all([
          saveCustomerIdToLocalStorage(apiResponse.customerId),
          storeUserInfoInStorage(userInfo.user),
        ]);
        setUserInfo(userInfo.user);
        navigation.reset({
          index: 0,
          routes: [{ name: 'SelectOrganization' }],
        });
      } else {
        console.warn('⚠️ No Customer ID found in response:', apiResponse.data);
      }
    } catch (error) {
      console.error('❌ Sign-in error:', error);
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
    <View style={styles.newContainer}>
      <View style={styles.topSection}>
        <Image source={require('../assets/Images/signuplogo.png')} style={styles.logoIcon} />
        <Text style={styles.welcomeTitle}>Welcome to ScissorTrack</Text>
      </View>
      <TouchableOpacity
        onPress={signIn}
        style={styles.googleButton}
        disabled={isLoading}
      >
        <View style={styles.googleButtonContent}>
          <Image source={require('../assets/Icons/google.png')} style={styles.googleIcon} />
          <Text style={styles.googleButtonText}>Continue with Google</Text>
          {isLoading && (
            <ActivityIndicator
              size="small"
              color="white"
              style={styles.loader}
            />
          )}
        </View>
      </TouchableOpacity>
      <Text style={styles.sectionTitle}>Manage your salon with ease</Text>
      <View style={styles.cardsContainer}>
        <View style={styles.featureCard}>
          <Image source={require('../assets/Icons/uil_calender.png')} style={styles.cardIcon} />
          <Text style={styles.cardText}>Client Management</Text>
        </View>
        <View style={styles.featureCard}>
          <Image source={require('../assets/Icons/people.png')} style={styles.cardIcon} />
          <Text style={styles.cardText}>Invoice & Payment Management</Text>
        </View>
        <View style={styles.featureCard}>
          <Image source={require('../assets/Icons/DataNotFound2.png')} style={styles.cardIcon} />
          <Text style={styles.cardText}>Inventory Management</Text>
        </View>
        <View style={styles.featureCard}>
          <Image source={require('../assets/Icons/product.png')} style={styles.cardIcon} />
          <Text style={styles.cardText}>Expense & Profit Tracking</Text>
        </View>
      </View>
    </View>
  );
};

export default GoogleSignInComponent;

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  newContainer: {
    flex: 1,
    backgroundColor: '#F7F7FB',
    alignItems: 'center',
    paddingTop: responsiveHeight(6),
  },
  topSection: {
    alignItems: 'center',
    marginBottom: responsiveHeight(3),
  },
  logoIcon: {
    width: responsiveWidth(20),
    height: responsiveWidth(20),
    resizeMode: 'contain',
    marginBottom: responsiveHeight(1),
  },
  welcomeTitle: {
    fontSize: responsiveFontSize(3),
    fontWeight: 'bold',
    color: '#6C33A3',
    marginBottom: responsiveHeight(2),
    textAlign: 'center',
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6C33A3',
    borderRadius: 20,
    paddingVertical: responsiveHeight(1.8),
    paddingHorizontal: responsiveWidth(8),
    marginBottom: responsiveHeight(4),
    width: responsiveWidth(85),
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  googleButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  googleIcon: {
    width: 22,
    height: 22,
    marginRight: 10,
    resizeMode: 'contain',
  },
  googleButtonText: {
    color: 'white',
    fontSize: responsiveFontSize(2.1),
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: responsiveFontSize(2),
    color: '#222',
    marginBottom: responsiveHeight(2),
    textAlign: 'center',
    fontWeight: 'bold',
  },
  cardsContainer: {
    width: '100%',
    alignItems: 'center',
    marginTop: responsiveHeight(4),
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 15,
    paddingVertical: responsiveHeight(2.2),
    paddingHorizontal: responsiveWidth(5),
    marginBottom: responsiveHeight(2),
    width: responsiveWidth(92),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1,
  },
  cardIcon: {
    width: 28,
    height: 28,
    marginRight: 16,
    resizeMode: 'contain',
    tintColor: '#6C33A3',
  },
  cardText: {
    fontSize: responsiveFontSize(2),
    color: '#222',
    fontWeight: '500',
  },
  loader: {
    marginLeft: 10,
  },
});
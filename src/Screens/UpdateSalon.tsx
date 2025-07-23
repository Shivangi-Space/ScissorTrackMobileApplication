import React, { useContext, useEffect, useRef, useState } from 'react';
import Snackbar from 'react-native-snackbar';
import { useNavigation } from '@react-navigation/native';
import * as yup from 'yup';
import { Dropdown } from 'react-native-element-dropdown';
// import CountryPicker from 'react-native-country-picker-modal';
import PhoneInput from 'react-native-phone-number-input';
import { Country, State, City } from 'country-state-city';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ToastAndroid,
  Platform,
  Keyboard,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { BackHandler } from 'react-native';
import { Alert } from 'react-native';
import axios from 'axios';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import DocumentPickerComponent from './DocumentPicker';
import { getSingleSalon } from '../Store/Api';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthContext } from './Context/authContext';
import Toast from 'react-native-toast-message';
import { PermissionsAndroid } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import AppMainHeader from '../@ui/app-header/AppMainHeader';

// Add salonId to your route params type
type UpdateSalonProps = {
  route: {
    params: {
      salonId: string;
    };
  };
  navigation: NativeStackNavigationProp<RootStackParamList, 'UpdateSalon'>;
};

// Add type for country item
interface CountryItem {
  label: string;
  value: string;
}


const salonFormSchema = yup.object().shape({
  salonName: yup
    .string()
    .matches(
      /^[A-Za-z0-9\s!@#$%^&*()_+.,'"\/\\-]{1,50}$/,
      'Salon name can contain letters, numbers, and special characters',
    )
    .max(50, 'Salon name must be 50 characters')
    .required('This field is required'),

  phoneNumber: yup
    .string()
    .matches(/^(\d{10}|\d{12})$/, 'Phone number must be 10 or 12 digits long')
    .required('Contact number is required'),

  email: yup
    .string()
    // .email('Enter a valid email')
    .required('Email is required'),

  address: yup
    .string()
    .matches(
      /^[a-zA-Z0-9\s,.\-\/]+$/,
      // 'Only letters, numbers, spaces, and symbols (,.-/) are allowed'
    )
    .required('Address is required'),

  shopNumber: yup
    .string()
    .matches(/^\d{1,5}$/, 'Shop number must contain up to 5 digits')
    .required('Shop number is required'),

  landmark: yup
    .string()
    .matches(
      /^[A-Za-z0-9\s,.\-/&#'()]+$/,
      'Only letters, numbers, and common symbols (,./-&#\'()) are allowed',
    )
    .required('Landmark is required'),

  city: yup
    .string()
    // .matches(/^[a-zA-Z\s]+$/, 'City can only contain alphabets')
    .required('City is required'),

  pincode: yup
    .string()
    .matches(/^[0-9]{6}$/, 'Pincode must be 6 digits')
    .required('Pincode is required'),

  state: yup
    .string()
    // .matches(/^[a-zA-Z\s]+$/, 'State can only contain alphabets')
    .required('State is required'),

  country: yup
    .string()
    // .matches(/^[a-zA-Z\s]+$/, 'Country can only contain alphabets')
    .required('Country is required'),

  currency: yup
    .string()

    .required('currency is required'),
});

const UpdateSalon = ({ route, navigation }: UpdateSalonProps) => {
  const [selectedCountry, setSelectedCountry] = useState<any>(null);
  const [selectedcurrency, setSelectedcurrency] = useState<any>(null);
  const [selectedState, setSelectedState] = useState<any>(null);
  const [selectedCity, setSelectedCity] = useState<any>(null);
  const [customerId, setCustomerId] = useState<string | null>(null);
  const [countries, setCountries] = useState<any>([]);
  // const [currency, setcurrency] = useState<any>([]);
  const [value, setValue] = useState('');
  const [formattedValue, setFormattedValue] = useState('');
  const phoneInput = useRef<PhoneInput>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState(true);

  const processCountries = async () => {
    return new Promise(resolve => {
      setTimeout(() => {
        const countriess = Country.getAllCountries().map(country => ({
          label: country.name,
          value: country.isoCode,
        }));
        resolve(countriess);
      }, 0);
    });
  };
  useEffect(() => {
    const fetchCountries = async () => {
      const result: any = await processCountries();
      setCountries(result);
      setLoading(false);
    };
    fetchCountries();
  }, []);

  const states = selectedCountry
    ? State.getStatesOfCountry(selectedCountry.value).map(state => ({
      label: state.name,
      value: state.isoCode,
    }))
    : [];

  const cities = selectedState
    ? City.getCitiesOfState(selectedCountry.value, selectedState.value).map(
      city => ({
        label: city.name,
        value: city.name,
      }),
    )
    : [];

  const [isOtpSent, setIsOtpSent] = useState(false);
  const [org, setOrg] = useContext(AuthContext);
  const [isSubmitButtonDisabled, setIsSubmitButtonDisabled] = useState(true);
  const [verifyOtp, setVerifyOtp] = useState<string>('');
  const [verificatoinField, setVerificationField] = useState(false);
  const [otp, setOTP] = useState<number>();
  const [name, setName] = useState<string>('OTP');
  const [resendTimer, setResendTimer] = useState<number | null>(null);

  // Timer
  const timerRef = useRef<NodeJS.Timeout | null>(null); // Track timer instance
  const [isAdding, setIsAdding] = useState(false);
  // State updates for UI changes
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const [isOtpInputDisabled, setIsOtpInputDisabled] = useState(true);
  const [otpButtonDisabled, setOtpButtonDisabled] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isOtpRequestInProgress, setIsOtpRequestInProgress] = useState(false);
  const [showCustomAlert, setShowCustomAlert] = useState(false);
  const [formData, setFormData] = useState({
    customerId: '',
    salonName: '',
    salonType: '',
    phoneNumber: '',
    email: '',
    address: '',
    shopNumber: '',

    pincode: '',
    city: '',
    state: '',
    country: '',
    currency: '',
    salonLogo: '',
  });
  const [validationErrors, setValidationErrors] = useState<{
    salonName: string;
    phoneNumber: string;
    phoneNumberRequired: string;
    phoneNumberInvalidLength: string;
    email: string;
    address: string;
    shopNumber: string;

    pincode: string;
    city: string;
    state: string;
  }>({
    salonName: '',
    phoneNumber: '',
    phoneNumberRequired: '',
    phoneNumberInvalidLength: '',
    email: '',
    address: '',
    shopNumber: '',

    pincode: '',
    city: '',
    state: '',
  });

  const [phoneNumber, setPhoneNumber] = useState('');


  const capitalizeFirstLetter = (text: any) => {
    if (!text) return '';
    return text[0].toUpperCase() + text.slice(1).toLowerCase();
  };


  const handleSubmit = async () => {
    try {
      setIsAdding(true);
      // Check all mandatory fields and set validation errors
      const errors: any = {};

      if (!formData.salonName?.trim()) {
        errors.salonName = 'This field is required';
      }
      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!formData.email?.trim()) {
        errors.email = 'This field is required';
      } else if (!emailRegex.test(formData.email)) {
        errors.email = 'Enter a valid email';
      }
      if (!formData.phoneNumber?.trim()) {
        errors.phoneNumberRequired = 'This field is required';
      } else if (formData.phoneNumber.length !== 10) {
        errors.phoneNumberInvalidLength = 'Phone number must be exactly 10 digits';
      }


      if (!formData.shopNumber?.trim()) {
        errors.shopNumber = 'This field is required';
      }
      if (!formData.address?.trim()) {
        errors.address = 'This field is required';
      }
      if (!formData.landmark?.trim()) {
        errors.landmark = 'This field is required';
      }
      // if (!formData.pincode || formData.pincode.length !== 6) {
      //   errors.pincode = 'Pincode must be of 6 digits';
      // }
      // Pincode validation
      if (!formData.pincode?.trim()) {
        errors.pincode = 'This field is required';
      } else if (formData.pincode.length !== 6) {
        errors.pincode = 'Pincode must be of 6 digits';
      }
      if (!selectedCountry) {
        errors.country = 'This field is required';
      }
      if (!selectedState) {
        errors.state = 'This field is required';
      }
      if (!selectedCity) {
        errors.city = 'This field is required';
      }
      if (!selectedcurrency) {
        errors.currency = 'This field is required';
      }

      // If there are any validation errors, show them and stop submission
      if (Object.keys(errors).length > 0) {
        setValidationErrors(errors);
        setIsAdding(false);
        return;
      }

      if (!formData.customerId) {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Customer ID is missing',
          visibilityTime: 3000,
          autoHide: true,
          position: 'bottom',
        });
        return false;
      }
      // Check pincode length before proceeding with form validation
      if (!formData.pincode || formData.pincode.length !== 6) {
        setValidationErrors(prev => ({
          ...prev,
          pincode: 'Pincode must be of 6 digits'
        }));
        setIsAdding(false);
        return;
      }

      // Validate and format form data
      await salonFormSchema.validate(formData, { abortEarly: false });

      // Convert logo to base64 if it exists
      let logoBase64 = null;
      if (formData.Logo) {
        try {
          // If Logo is already base64, use it directly
          if (formData.Logo.startsWith('data:image')) {
            logoBase64 = formData.Logo;
          } else {
            // If Logo is a file path, convert it to base64
            const response = await fetch(formData.Logo);
            const blob = await response.blob();
            const reader = new FileReader();
            logoBase64 = await new Promise((resolve) => {
              reader.onloadend = () => resolve(reader.result);
              reader.readAsDataURL(blob);
            });
          }
        } catch (error) {
          console.error('Error converting logo to base64:', error);
        }
      }

      const salonData = {
        ...formData,
        phoneNumber: value,
        countryCurrency: selectedcurrency?.value || 'INR',
        country: selectedCountry?.value || 'IN',
        state: selectedState?.value || 'MP',
        city: selectedCity?.value || formData.city,
        salonType: formData.salonType || '',
        Logo: formData.Logo || null,
        pincode: formData.pincode?.toString(),
        shopNumber: formData.shopNumber?.toString().trim() !== '' ? formData.shopNumber.toString() : undefined,
        currency: selectedcurrency?.value || 'INR' // Add this line to include currency in payload
      };

      // Navigate to working hours with the validated data
      navigation.navigate('workinghours', {
        salonData: {
          ...salonData,
          currency: salonData.currency
        }
      });
    } catch (error: any) {
      console.error('❌ Validation Error:', {
        message: error.message,
        details: error.response?.data || error.inner
      });
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to validate salon data',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    } finally {
      setIsAdding(false);
    }
  };
  
  const countryCurrencyMap: Record<string, string> = {
    'IN': 'INR',
    'US': 'USD',
    'GB': 'GBP',
    'EU': 'EUR',
    'AU': 'AUD',
    'CA': 'CAD'
  };

  useEffect(() => {
    if (formData?.phoneNumber) {
      setPhoneNumber(formData.phoneNumber); // ✅ actual value set
    }
  }, [formData?.phoneNumber]);
  
  const sendOTP = async () => {
    if (!formData.phoneNumber) {
      Snackbar.show({
        text: 'Please enter a valid phone number',
        duration: Snackbar.LENGTH_SHORT,
      });
      return;
    }
    const phoneRegex = /^\+?[1-9]\d{9,14}$/;
    if (!phoneRegex.test(formData.phoneNumber)) {
      return;
    }
    try {
      const payload = {
        phoneNumber: formData.phoneNumber,
        flag: 'salon',
      };
      const headers = {
        'Content-Type': 'application/json',
        'Ocp-Apim-Subscription-Key': '617db5eebdb54e3fba3e664c90d94890',
      };

      const response = await axios.post(
        'https://scissor-track-apim-dev.azure-api.net/notificationHub/otpVerification',
        payload,
        { headers },
      );
      console.log('OTP Response:', response.data);
      const receivedOtp = response.data?.verificationCode;
      if (response.status === 200 && receivedOtp) {
        setOTP(receivedOtp);
        console.log('Saved OTP:', receivedOtp);
        setOtpButtonDisabled(true);
        setName('Sent');
        setIsOtpSent(true); // Enable OTP input after successful OTP send
        setVerifyOtp(undefined); // Reset OTP input

        // Start the 90-second timer
        setResendTimer(90);
        const timer = setInterval(() => {
          setResendTimer((prev) => {
            if (prev === 1 || prev === null) {
              clearInterval(timer);
              setOtpButtonDisabled(false);
              setIsOtpSent(false); // Disable verify button when timer expires
              setName('Resend');
              return null;
            }
            return prev - 1;
          });
        }, 1000);

        Toast.show({
          text1: 'OTP sent successfully', type: 'success',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
        sendOtpSnackBar();
      } else {
        throw new Error('OTP send failed');
      }
    } catch (error) {
      console.error('Error sending OTP:', error.message);
      // Toast.show({
      //   text1: 'OTP Error',
      //   text2: 'Failed to send OTP',
      //   type: 'error',
      // });
    }
  };
  const sendOtpSnackBar = () => {
    ToastAndroid.showWithGravityAndOffset(
      'OTP Send',
      ToastAndroid.LONG,
      ToastAndroid.BOTTOM,
      25,
      50,
    );
  };

  const oTpVerification = () => {
    console.log('Stored OTP:', otp);
    console.log('Entered OTP:', verifyOtp);
    if (!verifyOtp || verifyOtp.length < 4) {
      // Toast.show({
      //   text1: 'Missing OTP',
      //   text2: 'Please enter the OTP to verify.',
      //   type: 'error',
      // });
      return;
    }

    setVerificationField(true); // Set this to true when verify button is clicked

    if (!verifyOtp || verifyOtp.length < 4) {
      return;
    }

    // Convert both to string before comparison
    if (String(otp).padStart(6, '0') === String(verifyOtp).padStart(6, '0')) {
      Toast.show({
        text1: 'Verification successful',
        text2: 'Your phone number is verified!',
        type: 'success',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
      setIsOtpVerified(true);
      setIsOtpInputDisabled(true);
      setIsSubmitButtonDisabled(false);
      setVerificationField(false);
    } else {
      // Toast.show({
      //   text1: 'Verification Failed',
      //   text2: 'Incorrect OTP. Please try again!',
      //   type: 'error',
      // });

      // Re-enable OTP after 5 seconds
      setTimeout(() => {
        setOtpButtonDisabled(false);
        setName('Resend');
      }, 5000);
    }
  };

  // 🟢 Handle Input Changes
  const handleInputChange = (key: string, value: string) => {
    setFormData({
      ...formData,
      [key]: value,
    });

    // Check required fields for validation
    const requiredFields = [
      'salonName',
      'phoneNumber',
      'email',
      'shopNumber',
      'address',
      'country',
      'currency',
      'state',
      'landmark',
      'city',
      'pincode',
    ];

    if (requiredFields.includes(key)) {
      if (value.trim() === '') {
        setValidationErrors({
          ...validationErrors,
          [key]: 'This field is required',
        });
      } else {
        setValidationErrors({ ...validationErrors, [key]: '' });
      }
    }
  };


  const getCustomerId = async () => {
    try {
      const storedCustomerId = await AsyncStorage.getItem('customerId');
      if (storedCustomerId) {
        console.log('📌 Retrieved Customer ID:', storedCustomerId);
        setCustomerId(storedCustomerId); // ✅ State me set karein
      } else {
        console.warn('⚠️ No Customer ID found');
      }
    } catch (error) {
      console.error('❌ Error retrieving customer ID:', error);
    }
  };
  // 🔄 Component Load hone pe customerId leke aao
  useEffect(() => {
    getCustomerId();
  }, []);

  // Request storage permission
  const requestStoragePermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES, // Use for Android 13+
          {
            title: 'Storage Permission Required',
            message: 'App needs access to your photos to upload certificates',
            buttonPositive: 'OK',
          }
        );

        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (error) {
        console.warn('Permission request error:', error);
        return false;
      }
    }
    return true; // iOS doesn't need manual permission
  };


  // Request permission when the component mounts
  useEffect(() => {
    requestStoragePermission();
  }, []);

  useEffect(() => {
    if (customerId) {
      setFormData(prev => ({ ...prev, customerId }));
    }
  }, [customerId]);

  const currency = [
    { label: 'USD - US Dollar', value: 'USD' },
    { label: 'INR - Indian Rupee', value: 'INR' },
    { label: 'EUR - Euro', value: 'EUR' },
    { label: 'GBP - British Pound', value: 'GBP' },
    { label: 'AUD - Australian Dollar', value: 'AUD' },
    { label: 'CAD - Canadian Dollar', value: 'CAD' },
  ];

  useEffect(() => {
    if (countries.length > 0 && formData.country) {
      const countryFromApi = countries.find(c => c.value === formData.country);
      if (countryFromApi) {
        setSelectedCountry(countryFromApi);
      }
    }
  }, [countries, formData.country]);

  useEffect(() => {
    // const fetchSalonDetails = async () => {
    //   try {
    //     if (customerId && route.params?.salonId) {
    //       const salonData = await getSingleSalon(customerId, route.params.salonId);
    //       console.log('Single salon api: ', JSON.stringify(salonData, null, 2));

    //       if (salonData?.data) {
    //         const data = salonData.data;

    //         // Set form data
    //         setFormData({
    //           customerId: data.customerId,
    //           salonName: data.salonName,
    //           salonType: data.salonType || '',
    //           phoneNumber: data.salonPhoneNumber,
    //           email: data.salonEmail,
    //           address: data.salonAddress,
    //           shopNumber: data.shopNumber,
    //           pincode: data.pincode,
    //           city: data.city,
    //           state: data.state,
    //           country: data.country,
    //           currency: 'INR', // Default or fetch from API if available
    //           salonLogo: data.salonLogo || '',
    //         });

    //         // Set phone input value
    //         setValue(data.salonPhoneNumber);

    //         // Set dropdown values
    //         const country = countries.find(c => c.label === data.country);
    //         if (country) {
    //           setSelectedCountry(country);

    //           // Find and set state
    //           const states = State.getStatesOfCountry(country.value);
    //           const state = states.find(s => s.name === data.state);
    //           if (state) {
    //             setSelectedState({ label: state.name, value: state.isoCode });

    //             // Find and set city
    //             const cities = City.getCitiesOfState(country.value, state.isoCode);
    //             const city = cities.find(c => c.name === data.city);
    //             if (city) {
    //               setSelectedCity({ label: city.name, value: city.name });
    //             }
    //           }
    //         }

    //         // Set currency if available in API response
    //         if (data.currency) {
    //           const currencyItem = currency.find(c => c.value === data.currency);
    //           if (currencyItem) {
    //             setSelectedcurrency(currencyItem);
    //           }
    //         }
    //       }
    //     }
    //   } catch (error) {
    //     console.error('Error fetching salon details:', error);
    //     Toast.show({
    //       type: 'error',
    //       text1: 'Error',
    //       text2: 'Failed to load salon details',
    //       position: 'bottom',
    //     });
    //   } finally {
    //     setIsLoading(false);
    //   }
    // };

    const fetchSalonDetails = async () => {
      try {
        if (customerId && route.params?.salonId) {
          const salonData = await getSingleSalon(customerId, route.params.salonId);
          console.log('Single salon api: ', JSON.stringify(salonData, null, 2));

          if (salonData?.data) {
            const data = salonData.data;

            // Set form data
            setFormData({
              customerId: data.customerId,
              salonName: data.salonName,
              salonType: data.salonType || '',
              phoneNumber: data.salonPhoneNumber,
              email: data.salonEmail,
              address: data.salonAddress,
              shopNumber: data.shopNumber,
              pincode: data.pincode,
              city: data.city,
              state: data.state,
              country: data.country,
              currency: 'INR', // Default or fetch from API if available
              salonLogo: data.salonLogo || '',
            });

            // Set phone input value directly from API response
            setValue(data.salonPhoneNumber);
            setFormattedValue(data.salonPhoneNumber);

            // Find country from countries list based on country code from API
            const countryFromApi = countries.find(c => c.value === data.country);
            if (countryFromApi) {
              setSelectedCountry(countryFromApi);

              // Get states for this country
              const statesForCountry = State.getStatesOfCountry(countryFromApi.value);

              // Find state from states list based on state code from API
              const stateFromApi = statesForCountry.find(s => s.isoCode === data.state);
              if (stateFromApi) {
                setSelectedState({ label: stateFromApi.name, value: stateFromApi.isoCode });

                // Get cities for this state
                const citiesForState = City.getCitiesOfState(countryFromApi.value, stateFromApi.isoCode);

                // Find city from cities list based on city name from API
                const cityFromApi = citiesForState.find(c => c.name === data.city);
                if (cityFromApi) {
                  setSelectedCity({ label: cityFromApi.name, value: cityFromApi.name });
                }
              }
            }

            // Set currency if available in API response
            if (data.currency) {
              const currencyItem = currency.find(c => c.value === data.currency);
              if (currencyItem) {
                setSelectedcurrency(currencyItem);
              }
            }
          }
        }
      } catch (error) {
        console.error('Error fetching salon details:', error);
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Failed to load salon details',
          position: 'bottom',
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchSalonDetails();
  }, [customerId, route.params?.salonId, countries]);

  return (
    <View style={styles.container}>
      <AppMainHeader
        title='Update Salon'
        leftButtonType='back'
      />

      <ScrollView>
        <View style={styles.container2}>
          <View style={{ alignItems: 'center' }}>
            {/* Salon name */}
            <View>
              <Text style={styles.inputLabel}>Salon Name *</Text>
              <TextInput
                placeholder="Enter your salon name"
                placeholderTextColor={'grey'}
                style={[
                  styles.textInput,
                  {
                    borderColor: validationErrors.salonName ? 'red' : '#EEEBEB',
                    // backgroundColor: 'white',
                    backgroundColor: '#f5f5f5',
                    borderRadius: 10,
                    paddingVertical: 10,

                  },
                ]}
                onChangeText={text => {
                  handleInputChange('salonName', text); // Don't filter out anything

                  if (text.length > 50) {
                    setValidationErrors(prev => ({
                      ...prev,
                      salonName: 'Salon name must be 50 characters',
                    }));
                  }
                }}
                value={capitalizeFirstLetter(formData.salonName)}
              />
              {validationErrors.salonName ? (
                <Text style={{
                  color: 'red',
                  marginTop: 5,
                  marginLeft: 5,
                  fontSize: responsiveFontSize(1.5),
                }}>
                  {validationErrors.salonName}
                </Text>
              ) : null}
            </View>

            {/* Phone Input */}
            <View
              style={{
                width: responsiveWidth(90),
                alignSelf: 'center'
              }}>
              <Text style={styles.inputLabel}>
                Phone Number *
              </Text>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginTop: responsiveHeight(0.6)
                }}>
                <View style={{ flexDirection: 'row', width: responsiveWidth(70), alignSelf: 'center' }}>
                  
                  <PhoneInput
                    ref={phoneInput}
                    value={phoneNumber}
                    defaultCode={selectedCountry?.value || 'IN'}
                    layout="first"
                    onChangeText={(text) => {
                      const numericValue = text.replace(/[^0-9]/g, '');
                      setPhoneNumber(numericValue);
                      setValue(numericValue);
                      handleInputChange('phoneNumber', numericValue);

                      // Reset OTP related states if phone number changes
                      if (isOtpSent) {
                        setOtpButtonDisabled(false);
                        setIsOtpInputDisabled(true);
                        setIsOtpSent(false);
                        setVerifyOtp('');
                        setIsOtpVerified(false);
                        setName('OTP');
                        setResendTimer(null);
                        if (timerRef.current) {
                          clearInterval(timerRef.current);
                          timerRef.current = null;
                        }
                      }

                      // Remove phoneNumberRequired error if user starts typing
                      if (validationErrors.phoneNumberRequired) {
                        setValidationErrors(prev => ({
                          ...prev,
                          phoneNumberRequired: '',
                        }));
                      }

                      // Remove phoneNumberInvalidLength error if user starts typing
                      if (validationErrors.phoneNumberInvalidLength) {
                        setValidationErrors(prev => ({
                          ...prev,
                          phoneNumberInvalidLength: '',
                        }));
                      }

                      // Show error only if length is more than 10 digits
                      if (numericValue.length > 10) {
                        setValidationErrors(prev => ({
                          ...prev,
                          phoneNumberInvalidLength: 'Phone number must be of 10 digits',
                          marginLeft: responsiveWidth(-22),
                        }));
                      } else {
                        setValidationErrors(prev => ({
                          ...prev,
                          phoneNumberInvalidLength: '',
                        }));
                      }
                    }}
                    onChangeFormattedText={(text) => {
                      // Extract only the number part without country code
                      const numberOnly = text.replace(/[^0-9]/g, '').slice(-10);
                      setFormattedValue(numberOnly);
                    }}
                    onChangeCountry={(country) => {
                      // Find corresponding country object in countries array
                      const selectedCountry = countries.find((item: CountryItem) => item.value === country.cca2);
                      if (selectedCountry) {
                        setSelectedCountry(selectedCountry);

                        // Set the corresponding currency based on country code
                        const currencyCode = countryCurrencyMap[country.cca2] || 'INR';
                        const defaultCurrency = currency.find(item => item.value === currencyCode);
                        if (defaultCurrency) {
                          setSelectedcurrency(defaultCurrency);
                        }

                        // Reset state and city when country changes
                        setSelectedState(null);
                        setSelectedCity(null);
                      }
                    }}
                    containerStyle={{
                      borderColor: validationErrors.phoneNumber ? 'red' : '#EEEBEB',
                      backgroundColor: '#f5f5f5',
                      borderRadius: 10,
                      height: responsiveHeight(6),
                      width: responsiveWidth(67),
                      borderWidth: 1,
                    }}
                    textContainerStyle={{
                      backgroundColor: '#f5f5f5',
                      borderRadius: 10,
                    }}
                    codeTextStyle={{
                      color: 'black',
                      backgroundColor: '#f5f5f5',
                      borderRadius: 10,
                      height: responsiveHeight(5.8),
                      marginRight: responsiveWidth(1),
                      marginLeft: responsiveWidth(-3),
                      paddingVertical: responsiveHeight(1.8),
                      justifyContent: 'center',
                      alignItems: 'center',
                      fontSize: responsiveFontSize(1.8),
                      textAlign: 'center',
                    }}
                    textInputStyle={{
                      color: 'black',
                      backgroundColor: 'white',
                      borderRadius: 10,
                      height: responsiveHeight(6),
                    }}
                    flagButtonStyle={{
                      height: responsiveHeight(6),
                      width: responsiveWidth(16),
                    }}
                    textInputProps={{
                      placeholder: 'Enter your number',
                      value: formData.phoneNumber,
                      keyboardType: 'phone-pad',
                      maxLength: 10,
                      style: {
                        fontSize: responsiveFontSize(1.7),
                        color: 'black',
                        height: responsiveHeight(6),
                        width: responsiveWidth(40),
                        borderRadius: 10,
                        marginTop: responsiveHeight(0.5),
                      },
                    }}
                  />
                </View>
                <TouchableOpacity
                  onPress={() => {
                    if (!isOtpRequestInProgress) {
                      console.log('Button Pressed');
                      Keyboard.dismiss();
                      sendOTP();
                    }
                  }}
                  disabled={
                    otpButtonDisabled ||
                    !value ||
                    value.length !== 10 ||
                    validationErrors.phoneNumberInvalidLength !== '' ||
                    isOtpRequestInProgress ||
                    (resendTimer !== null && resendTimer > 0)
                  }
                >
                  <Text
                    style={{
                      backgroundColor: '#dcd6f7',
                      paddingHorizontal: responsiveWidth(1.5),
                      paddingVertical: responsiveHeight(1.7),
                      width: responsiveWidth(19),
                      height: responsiveWidth(12),
                      color: 'black',
                      borderRadius: 10,
                      fontSize: responsiveFontSize(1.6),
                      textAlign: 'center',
                      opacity: (
                        otpButtonDisabled ||
                        !value ||
                        value.length !== 10 ||
                        isOtpRequestInProgress ||
                        (resendTimer !== null && resendTimer > 0)
                      ) ? 0.5 : 1,
                    }}>
                    {isSendingOtp ? 'Sending...' :
                      (otpButtonDisabled || (resendTimer !== null && resendTimer > 0)) ? 'Sent' :
                        name || 'OTP'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {validationErrors.phoneNumberRequired && (
              <Text
                style={{
                  color: 'red',
                  marginTop: 5,
                  marginRight: responsiveWidth(50),
                  fontSize: responsiveFontSize(1.5),
                }}>
                {validationErrors.phoneNumberRequired}
              </Text>
            )}

            {validationErrors.phoneNumberInvalidLength && (
              <Text
                style={{
                  color: 'red',
                  marginTop: 5,
                  marginLeft: responsiveWidth(-22),
                  fontSize: responsiveFontSize(1.5),
                }}>
                {validationErrors.phoneNumberInvalidLength}
              </Text>
            )}

            {/* OTP Verification */}
            <View>
              <Text style={styles.inputLabel}>OTP Verification *</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, opacity: isOtpSent ? 1 : 0.5 }}>
                <View>
                  <View style={{ position: 'relative' }}>
                    <TextInput
                      placeholder="Enter OTP"
                      placeholderTextColor={'grey'}
                      style={[
                        styles.textInput,
                        {
                          borderColor: '#EEEBEB',
                          backgroundColor: !isOtpSent ? '#d3d3d3' : isOtpInputDisabled ? '#d3d3d3' : '#f5f5f5',
                          borderRadius: 10,
                          paddingHorizontal: 15,
                          paddingVertical: 10,
                          width: responsiveWidth(68),
                          paddingRight: 50,
                        },
                      ]}
                      onChangeText={code => {
                        const numericValue = code.replace(/[^0-9]/g, '') || ''; // Ensure empty string if no value
                        console.log('OTP Input:', numericValue);
                        setVerifyOtp(numericValue);
                        setVerificationField(false);
                      }}


                      keyboardType="numeric"
                      editable={isOtpSent && !isOtpInputDisabled}
                      value={verifyOtp ? String(verifyOtp) : ''}
                      maxLength={6}
                    />
                    {resendTimer && isOtpSent && !isOtpVerified && (
                      <View style={{
                        position: 'absolute',
                        right: 10,

                      }}>
                        <Text style={{
                          color: 'grey',
                          fontSize: responsiveFontSize(1.5),
                          marginTop: responsiveHeight(2.5),
                        }}>
                          {`${resendTimer} s`}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>

                <TouchableOpacity
                  onPress={oTpVerification}
                  disabled={!isOtpSent || !verifyOtp || String(verifyOtp).length < 4 || isOtpVerified}
                >
                  <View style={[
                    {
                      backgroundColor: isOtpVerified ? '#58CD64' : '#dcd6f7',
                      paddingHorizontal: responsiveWidth(1.5),
                      paddingVertical: responsiveHeight(1),


                      width: responsiveWidth(19),
                      height: responsiveWidth(12),
                      marginTop: responsiveHeight(0.5),
                      borderRadius: 10,
                      justifyContent: 'center',
                      alignItems: 'center',
                      opacity: (!isOtpSent || !verifyOtp || String(verifyOtp).length < 4) ? 0.5 : 1,
                    },
                  ]}>
                    <Text style={{
                      color: 'black',
                      fontSize: responsiveFontSize(1.6),
                      textAlign: 'center',
                    }}>
                      {isOtpVerified ? 'Verified' : 'Verify'}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
              {String(verifyOtp).length > 0 && String(otp).trim() !== String(verifyOtp).trim() && verificatoinField && (
                <Text style={{
                  color: 'red',
                  marginTop: 5,
                  marginRight: responsiveWidth(35),
                  fontSize: responsiveFontSize(1.5),
                }}>
                  Incorrect OTP, Please try again
                </Text>
              )}
            </View>

            <View>
              <Text style={styles.inputLabel}>Email *</Text>
              <TextInput
                placeholder="Enter your email"
                placeholderTextColor={'grey'}
                style={[
                  styles.textInput,
                  {
                    borderColor: validationErrors.email ? 'red' : '#EEEBEB',
                    // backgroundColor: 'white',
                    backgroundColor: '#f5f5f5',
                    borderRadius: 10,
                    paddingHorizontal: 15,
                    paddingVertical: 10,

                  },
                ]}
                onChangeText={text => {
                  handleInputChange('email', text);
                }}

                value={formData.email}
                keyboardType="email-address"
              />
              {validationErrors.email ? (
                <Text
                  style={{
                    color: 'red',
                    marginTop: 5,
                    marginLeft: 2,
                    fontSize: responsiveFontSize(1.5),
                  }}>
                  {validationErrors.email}
                </Text>
              ) : null}
            </View>

            <View>
              <Text style={styles.inputLabel}>State *</Text>
              <Dropdown
                style={[
                  styles.textInput,
                  {
                    borderColor: validationErrors.state ? 'red' : '#EEEBEB',
                    backgroundColor: '#f5f5f5',
                  },
                ]}
                containerStyle={styles.dropdownContainer}
                itemTextStyle={{
                  color: 'black',
                  fontSize: responsiveFontSize(1.6),
                  paddingVertical: responsiveHeight(1)
                }}
                placeholderStyle={{ color: 'grey', fontSize: responsiveFontSize(1.7) }}
                selectedTextStyle={{ color: 'black', fontSize: responsiveFontSize(1.7) }}
                data={

                  selectedState

                    ? [selectedState, ...states.filter(state => state.value !== selectedState.value)]

                    : states

                }
                search
                searchPlaceholder="Search state..."
                inputSearchStyle={{ color: 'black', fontSize: responsiveFontSize(2), borderRadius: responsiveWidth(3) }}
                maxHeight={250}
                labelField="label"
                valueField="value"
                placeholder="Select your state"
                value={selectedState}
                onChange={item => {
                  setSelectedState(item);
                  handleInputChange('state', item.label);
                }}
                activeColor="#E194D3"
                showsVerticalScrollIndicator={false}
                dropdownPosition="bottom"
                itemContainerStyle={{
                  borderRadius: responsiveWidth(2),
                  marginHorizontal: responsiveWidth(1),
                  marginVertical: responsiveHeight(0.2),
                  overflow: 'hidden'
                }}
                renderItem={(item, selected) => (
                  <View style={{
                    paddingVertical: responsiveHeight(1),
                    paddingHorizontal: responsiveWidth(3),
                    borderRadius: responsiveWidth(2),
                    backgroundColor: selected ? '#E194D3' : 'transparent'
                  }}>
                    <Text style={{
                      color: selected ? '#fff' : '#000',
                      fontSize: responsiveFontSize(2)
                    }}>
                      {item.label}
                    </Text>
                  </View>
                )}
                iconStyle={{
                  marginRight: responsiveWidth(2)
                }}
              />
              {validationErrors.state ? (
                <Text style={styles.errorText}>
                  {validationErrors.state}
                </Text>
              ) : null}
            </View>

            <View>
              <Text style={styles.inputLabel}>City *</Text>
              <Dropdown
                style={[
                  styles.textInput,
                  {
                    borderColor: validationErrors.city ? 'red' : '#EEEBEB',
                    backgroundColor: '#f5f5f5',
                  },
                ]}
                containerStyle={styles.dropdownContainer}
                itemTextStyle={{
                  color: 'black',
                  fontSize: responsiveFontSize(1.6),
                  paddingVertical: responsiveHeight(1)
                }}
                placeholderStyle={{ color: 'grey', fontSize: responsiveFontSize(1.7) }}
                selectedTextStyle={{ color: 'black', fontSize: responsiveFontSize(1.7) }}
                data={

                  selectedCity

                    ? [selectedCity, ...cities.filter(city => city.value !== selectedCity.value)]

                    : cities

                }

                autoScroll={false}
                search
                searchPlaceholder="Search city..."
                inputSearchStyle={{ color: 'black', fontSize: responsiveFontSize(2), borderRadius: responsiveWidth(3) }}
                maxHeight={250}
                labelField="label"
                valueField="value"
                placeholder="Select your city"
                value={selectedCity}
                dropdownPosition="bottom"
                onChange={item => {
                  setSelectedCity(item);
                  handleInputChange('city', item.label);
                }}
                activeColor="#E194D3"
                showsVerticalScrollIndicator={false}
                itemContainerStyle={{
                  borderRadius: responsiveWidth(2),
                  marginHorizontal: responsiveWidth(1),
                  marginVertical: responsiveHeight(0.2),
                  overflow: 'hidden'
                }}
                renderItem={(item, selected) => (
                  <View style={{
                    paddingVertical: responsiveHeight(1),
                    paddingHorizontal: responsiveWidth(3),
                    borderRadius: responsiveWidth(2),
                    backgroundColor: selected ? '#E194D3' : 'transparent'
                  }}>
                    <Text style={{
                      color: selected ? '#fff' : '#000',
                      fontSize: responsiveFontSize(2)
                    }}>
                      {item.label}
                    </Text>
                  </View>
                )}
                iconStyle={{
                  marginRight: responsiveWidth(2)
                }}
              />
              {validationErrors.city ? (
                <Text style={styles.errorText}>
                  {validationErrors.city}
                </Text>
              ) : null}
            </View>

            <View>
              <Text style={styles.inputLabel}>Pincode *</Text>
              <TextInput
                placeholder="Enter your pincode"
                placeholderTextColor={'grey'}
                keyboardType="numeric"
                style={[
                  styles.textInput,
                  {
                    borderColor: validationErrors.pincode ? 'red' : '#EEEBEB',
                    // backgroundColor: 'white',
                    backgroundColor: '#f5f5f5',
                    borderRadius: 10,
                    paddingHorizontal: 15,
                    paddingVertical: 10,

                  },
                ]}
                onChangeText={text => {
                  // Only update the form data, don't validate
                  handleInputChange('pincode', text);
                  // Clear any existing validation errors while typing
                  if (validationErrors.pincode) {
                    setValidationErrors(prev => ({
                      ...prev,
                      pincode: ''
                    }));
                  }
                }}
                maxLength={6} // optional: limits input to 6 digits
                value={formData.pincode}
              />

              {validationErrors.pincode ? (
                <Text
                  style={{
                    color: 'red',
                    marginTop: 5,
                    marginLeft: 2,
                    fontSize: responsiveFontSize(1.5),
                  }}>
                  {validationErrors.pincode}
                </Text>
              ) : null}
            </View>

            <View>
              <Text style={styles.inputLabel}>Address *</Text>
              <TextInput
                placeholder="Enter your address"
                placeholderTextColor={'grey'}
                style={[
                  styles.textInput,
                  {
                    borderColor: validationErrors.address ? 'red' : '#EEEBEB',
                    // backgroundColor: 'white', 
                    backgroundColor: '#f5f5f5',
                    borderRadius: 10,
                    paddingHorizontal: 15,
                    paddingVertical: 10,

                  },
                ]}
                onChangeText={text => {
                  // Filter out any characters that don't match the pattern
                  const filteredText = text.replace(/[^a-zA-Z0-9\s,.\-\/]/g, '');
                  handleInputChange('address', filteredText);
                }}
                value={formData.address}
              />
              {validationErrors.address ? (
                <Text style={{
                  color: 'red',
                  marginTop: 5,
                  marginLeft: 2,
                  fontSize: responsiveFontSize(1.5),
                }}>
                  {validationErrors.address}
                </Text>
              ) : null}
            </View>

            <View>
              <Text style={styles.inputLabel}>Shop Number *</Text>
              <TextInput
                placeholder="Enter your shop number"
                placeholderTextColor={'grey'}
                style={[
                  styles.textInput,
                  {
                    borderColor: validationErrors.shopNumber
                      ? 'red'
                      : '#EEEBEB',
                    // backgroundColor: 'white', 
                    backgroundColor: '#f5f5f5',
                    borderRadius: 10, // Rounded corners
                    paddingHorizontal: 15, // Add some horizontal padding
                    paddingVertical: 10, // Add some vertical padding to match the example

                  },
                ]}
                keyboardType="numeric"
                onChangeText={text => handleInputChange('shopNumber', text)}
                value={formData.shopNumber}
              />
              {validationErrors.shopNumber ? (
                <Text style={{
                  color: 'red',
                  marginTop: 5,
                  marginLeft: 2,
                  fontSize: responsiveFontSize(1.5),
                }}>
                  {validationErrors.shopNumber}
                </Text>
              ) : null}
            </View>

            <View>
              <Text style={styles.inputLabel}>Salon Logo</Text>
              <DocumentPickerComponent
                formData={formData}
                setFormData={setFormData}
              />
            </View>
          </View>
        </View>
      </ScrollView>

      <TouchableOpacity
        onPress={handleSubmit}
        style={[
          styles.UpdateBtn,
        ]}>
        <LinearGradient
          colors={['#273186', '#E194D3']}
          start={{ x: 0.1, y: 0.1 }}
          end={{ x: 1, y: 0.5 }}
          style={[styles.UpdateBtn, { position: 'absolute', width: '100%', height: '100%' }]}
        />
        <Text style={styles.UpdateText}>
          {isAdding ? 'Continue...' : 'Continue'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default UpdateSalon;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  headerGradient: {
    paddingTop: responsiveHeight(2),
    paddingBottom: responsiveHeight(3),
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: responsiveHeight(1),
    marginBottom: responsiveHeight(0.5),
  },
  headerTitle: {
    fontSize: responsiveFontSize(2.4),
    fontWeight: 'bold',
    color: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(4),
    marginTop: responsiveHeight(1),
  },
  container2: {
    backgroundColor: '#fff',
    marginTop: responsiveHeight(2),
  },
  logoImg: {
    height: responsiveHeight(11),
    width: responsiveWidth(21),
  },
  wapperLogoImg: {
    height: responsiveHeight(9.5),
    width: responsiveWidth(20),
    alignSelf: 'center',
  },
  wapperContainBox: {
    marginTop: responsiveHeight(2),
  },
  inputupartext: {
    color: '#b0b0b0' /* Light gray color */,
    fontSize: responsiveFontSize(1.5),
    fontWeight: '500',
    marginLeft: responsiveWidth(2),
    marginTop: responsiveHeight(2),
    marginBottom: responsiveHeight(0.2),
  },
  inputLabel: {
    color: '#666',
    fontSize: responsiveFontSize(1.6),
    fontWeight: '500',
    // marginLeft: responsiveWidth(2),
    marginTop: responsiveHeight(2),
    marginBottom: responsiveHeight(0.2),
  },
  textInput: {
    height: responsiveHeight(6),
    width: responsiveWidth(90),
    alignSelf: 'center',
    borderWidth: 1,
    borderRadius: responsiveWidth(3),
    color: 'black',
    marginTop: responsiveHeight(0.5),
    paddingLeft: responsiveWidth(4),
    backgroundColor: '#f5f5f5',
    elevation: 0,
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
    fontSize: responsiveFontSize(1.7)
  },

  button: {
    width: responsiveWidth(80),
    backgroundColor: '#800080',
    height: responsiveHeight(8),
    justifyContent: 'center',
    borderRadius: responsiveWidth(10),
    marginBottom: responsiveHeight(2),
  },
  arrow: {
    height: responsiveHeight(1),
    width: responsiveWidth(15),
  },
  buttonTxt: {
    fontWeight: '600',
    color: 'white',
  },
  wapperarrowbutton: {
    backgroundColor: '#fff',
    height: responsiveHeight(5),
    width: responsiveWidth(20),
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: responsiveWidth(10),
  },
  UpdateBtn: {
    height: responsiveHeight(6),
    width: responsiveWidth(40),
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    textAlign: 'center',
    alignSelf: 'flex-end',
    backgroundColor: 'rgba(141, 75, 205, 1)',
    borderRadius: responsiveWidth(3),
    marginVertical: responsiveHeight(3),
    marginRight: responsiveWidth(5), // Optional: add some right margin
    color: 'white',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}), // Apply cursor style only for web
  },

  UpdateText: {
    color: 'white',
    alignSelf: 'center',
    fontSize: responsiveFontSize(1.9),
    fontWeight: '800',
  },

  disabledButton: {
    opacity: 0.5, // Keep same opacity for "disabled" look
    backgroundColor: 'rgba(141, 75, 205, 1)', // Ensure background color remains the same
  },
});
function handleNavigationToWorkingHours(newSalon: any) {
  throw new Error('Function not implemented.');
}
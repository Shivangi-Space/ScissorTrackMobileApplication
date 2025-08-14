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
  Modal,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { BackHandler } from 'react-native';
import { Alert } from 'react-native';
import axios from 'axios';
import AppMainHeader from '../../@ui/app-header/AppMainHeader';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import DocumentPickerComponent from '../DocumentPicker';
import { createOrganization, getAllSalonList, sendOtpVerification } from '../../Store/Api';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../Navigation/AuthStack';
import headers from '../../Store/Headers';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthContext } from '../Context/authContext';
import Toast from 'react-native-toast-message';
import { PermissionsAndroid } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { CustomToastModal, showToast } from '../../@ui/CustomToast/CustomToastModal';

interface OrganizationProps {
  navigation: NativeStackNavigationProp<
    RootStackParamList,
    'CreateOrgnization'
  >;
}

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
    .matches(
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
      'Invalid email format',
    )
    .email('Invalid email format')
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

});

const Organization = ({ navigation }: OrganizationProps) => {
  const [selectedCountry, setSelectedCountry] = useState<any>(null);
  const [selectedcurrency, setSelectedcurrency] = useState<any>(null);
  const [selectedState, setSelectedState] = useState<any>(null);
  const [selectedCity, setSelectedCity] = useState<any>(null);
  const [customerId, setCustomerId] = useState<string | null>(null);
  const [countries, setCountries] = useState<CountryItem[]>([]);
  const [selectedCountryCode, setSelectedCountryCode] = useState<string>('+91'); // Default to India
  const [value, setValue] = useState('');
  const [formattedValue, setFormattedValue] = useState('');
  const phoneInput = useRef<PhoneInput>(null);
  const [loading, setLoading] = useState<boolean>(true);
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

  const handleRedirect = () => {
    // This function is not being used, so we can remove it or comment it out
    // navigation.navigate('workinghours');
  };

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
  console.log('isSubmitButtonDisabled:', isSubmitButtonDisabled);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isOtpRequestInProgress, setIsOtpRequestInProgress] = useState(false);
  const [showCustomAlert, setShowCustomAlert] = useState(false);
  console.log('isAdding:', isAdding);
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
  const storeSalonData = async (salonId: any) => {
    try {
      await AsyncStorage.setItem('salonId', salonId);
    } catch (error) { }
  };

  const handleSubmit = async () => {
    try {
      setIsAdding(true);
      // console.log('📝 Initial Form Data:', {
      //   ...formData,
      //   phoneNumber: value,
      // });

      // Check all mandatory fields and set validation errors
      const errors: any = {};

      if (!formData.salonName?.trim()) {
        errors.salonName = 'This field is required';
      } else if (formData.salonName.length > 100) {
        errors.salonName = 'Salon name cannot exceed 100 characters';
      }
      
      // Email validation
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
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
      } else if (formData.address.length > 100) {
        errors.address = 'Address cannot exceed 100 characters';
      }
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
        showToast(
          'Error',
          'Please fill all the required fields',
          'error'
        );
        setIsAdding(false);
        return;
      }

      if (!isOtpVerified) {
        // Toast.show({
        //   type: 'error',
        //   text1: 'Error',
        //   text2: 'Please verify your phone number'
        // });
        setIsAdding(false);
        return;
      }

      if (!formData.customerId) {
        // Toast.show({
        //   type: 'error',
        //   text1: 'Error',
        //   text2: 'Customer ID is missing'
        // });
        setIsAdding(false);
        return;
      }

      // Convert logo to base64 if it exists
      let logoBase64 = null;
      if (formData.salonLogo) {
        try {
          if (formData.salonLogo.startsWith('data:image')) {
            logoBase64 = formData.salonLogo;
          } else {
            const response = await fetch(formData.salonLogo);
            const blob = await response.blob();
            const reader = new FileReader();
            logoBase64 = await new Promise((resolve) => {
              reader.onloadend = () => {
                const base64String = (reader.result as string).split(',')[1];
                resolve(`data:image/jpg;base64,${base64String}`);
              };
              reader.readAsDataURL(blob);
            });
          }
        } catch (error) {
          console.error('Error converting salonLogo to base64:', error);
        }
      }

      // Navigate to working hours with the validated data
      const navigationData = {
        salonId: formData.customerId,
        salonName: formData.salonName,
        phoneNumber: value,
        countryCode: selectedCountryCode, // Add this line
        email: formData.email,
        address: formData.address,
        shopNumber: formData.shopNumber?.toString(),
        landmark: '', // Add empty landmark since it's required by the type
        pincode: formData.pincode,
        city: selectedCity?.value || formData.city,
        state: selectedState?.value || formData.state,
        country: selectedCountry?.value || formData.country,
        currency: selectedcurrency?.value || 'INR',
        customerId: formData.customerId,
        salonLogo: logoBase64 || '', // Convert to boolean as expected by type
      };

      console.log('🚀 Navigation Data:', navigationData);
      navigation.navigate('workinghours', { salonData: navigationData });

    } catch (error: any) {
      console.error('❌ Validation Error:', error.message);
      // Toast.show({
      //   type: 'error',
      //   text1: 'Error',
      //   text2: error.message || 'Failed to validate salon data'
      // });
    } finally {
      setIsAdding(false);
    }
  };
  // console.log('Form Data:', formData);
  // const sendOTP = async () => {
  //   // Prevent multiple OTP requests
  //   if (isOtpRequestInProgress) {
  //     return;
  //   }

  //   if (!formData.phoneNumber) {
  //     Snackbar.show({
  //       text: 'Please enter a valid phone number',
  //       duration: Snackbar.LENGTH_SHORT,
  //     });
  //     return;
  //   }

  //   const phoneRegex = /^\+?[1-9]\d{9,14}$/;
  //   if (!phoneRegex.test(formData.phoneNumber)) {
  //     return;
  //   }

  //   try {
  //     setIsOtpRequestInProgress(true);
  //     setIsSendingOtp(true);

  //     const payload = {
  //       phoneNumber: formData.phoneNumber,
  //       flag: 'salon',
  //     };
  //     const headers = {
  //       'Content-Type': 'application/json',
  //       'Ocp-Apim-Subscription-Key': '617db5eebdb54e3fba3e664c90d94890',
  //     };

  //     const response = await axios.post(
  //       // 'https://scissor-track-apim-dev.azure-api.net/notificationHub/otpVerification',
  //       'https://scissor-track-apim-prod.azure-api.net/notificationHub/otpVerification',
  //       payload,
  //       { headers },
  //     );

  //     console.log('OTP Response:', response.data);
  //     const receivedOtp = response.data?.verificationCode;
  //     if (response.status === 200 && receivedOtp) {
  //       setOTP(receivedOtp);
  //       console.log('Saved OTP:', receivedOtp);
  //       setOtpButtonDisabled(true);
  //       setIsOtpInputDisabled(false);
  //       setIsOtpSent(true);
  //       setVerifyOtp('');
  //       setIsOtpVerified(false);
  //       setName('OTP');

  //       if (timerRef.current) {
  //         clearInterval(timerRef.current);
  //         timerRef.current = null;
  //       }

  //       setResendTimer(90);
  //       timerRef.current = setInterval(() => {
  //         setResendTimer(prev => {
  //           if (prev === 1 || prev === null) {
  //             clearInterval(timerRef.current!);
  //             timerRef.current = null;
  //             if (!isOtpVerified) {
  //               setOtpButtonDisabled(false);
  //               setIsOtpSent(false);
  //               setName('Resend');
  //             }
  //             return null;
  //           }
  //           return prev! - 1;
  //         });
  //       }, 1000);

  //       // Toast.show({
  //       //   text1: 'OTP sent successfully',
  //       //   type: 'success',
  //       //   position: 'bottom',
  //       //   visibilityTime: 3000,
  //       //   autoHide: true,
  //       // });
  //     } else {
  //       throw new Error('OTP send failed');
  //     }
  //   } catch (error: any) {
  //     console.error('Error sending OTP:', error.message);
  //     // Toast.show({
  //     //   text1: 'OTP Error',
  //     //   text2: 'Failed to send OTP. Please try again.',
  //     //   type: 'error',
  //     //   position: 'bottom',
  //     // });
  //     // Reset states on error
  //     setOtpButtonDisabled(false);
  //     setIsOtpSent(false);
  //     setName('OTP');
  //     setResendTimer(null); // Reset timer on error
  //   } finally {
  //     setIsSendingOtp(false);
  //     setIsOtpRequestInProgress(false);
  //   }
  // };

const sendOTP = async () => {
  if (isOtpRequestInProgress) return;

  if (!formData.phoneNumber) {
    Snackbar.show({
      text: 'Please enter a valid phone number',
      duration: Snackbar.LENGTH_SHORT,
    });
    return;
  }

  const phoneRegex = /^\+?[1-9]\d{9,14}$/;
  if (!phoneRegex.test(formData.phoneNumber)) return;

  try {
    setIsOtpRequestInProgress(true);
    setIsSendingOtp(true);

    const result = await sendOtpVerification(formData.phoneNumber, "salon");

    if (result.success && result.code) {
      setOTP(result.code);
      console.log('Saved OTP:', result.code);
      setOtpButtonDisabled(true);
      setIsOtpInputDisabled(false);
      setIsOtpSent(true);
      setVerifyOtp('');
      setIsOtpVerified(false);
      setName('OTP');

      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }

      setResendTimer(90);
      timerRef.current = setInterval(() => {
        setResendTimer(prev => {
          if (prev === 1 || prev === null) {
            clearInterval(timerRef.current!);
            timerRef.current = null;
            if (!isOtpVerified) {
              setOtpButtonDisabled(false);
              setIsOtpSent(false);
              setName('Resend');
            }
            return null;
          }
          return prev! - 1;
        });
      }, 1000);

      // Toast.show({
      //   text1: 'OTP sent successfully',
      //   type: 'success',
      //   position: 'bottom',
      //   visibilityTime: 3000,
      //   autoHide: true,
      // });
    } else {
      throw new Error(result.message || 'OTP send failed');
    }
  } catch (error: any) {
    console.error('Error sending OTP:', error.message);
    setOtpButtonDisabled(false);
    setIsOtpSent(false);
    setName('OTP');
    setResendTimer(null);
  } finally {
    setIsSendingOtp(false);
    setIsOtpRequestInProgress(false);
  }
};

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);


  const oTpVerification = () => {
    // If OTP already verified, prevent re-verification
    if (isOtpVerified) {
      // Toast.show({
      //   text1: 'Already verified',
      //   text2: 'Phone number already verified!',
      //   type: 'info',
      // });
      return;
    }
    console.log('Stored OTP:', otp);
    console.log('Entered OTP:', verifyOtp);
    if (!verifyOtp || verifyOtp.length < 4) {
      return;
    }

    setVerificationField(true); // Set this to true when verify button is clicked

    // Convert both to string before comparison
    if (String(otp).padStart(6, '0') === verifyOtp.padStart(6, '0')) {
      // Toast.show({
      //   text1: 'Verification successful',
      //   text2: 'Your phone number is verified!',
      //   type: 'success',
      //   position: 'bottom',
      //   visibilityTime: 3000,
      //   autoHide: true,
      // });
      setIsOtpVerified(true);           // ✅ OTP verified
      setIsOtpInputDisabled(true);   // ✅ Disable OTP input
      setOtpButtonDisabled(true);       // ✅ Disable verify button
      setIsSubmitButtonDisabled(false);
      setVerificationField(false);

      // Stop timer since verified
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    } else {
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
      // 'country',
      // 'currency',
      'state',
      // 'landmark',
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
    // Set default country as India
    const defaultCountry = countries.find((item: CountryItem) => item.value === 'IN');
    if (defaultCountry) {
      setSelectedCountry(defaultCountry);
      // Set default currency as INR
      const defaultCurrency = currency.find(item => item.value === 'INR');
      if (defaultCurrency) {
        setSelectedcurrency(defaultCurrency);
      }
    }
  }, [countries]);

  useEffect(() => {
    if (customerId) {
      setFormData(prev => ({ ...prev, customerId }));
      console.log('🔄 Updating formData with customerId:', customerId);
    }
  }, [customerId]);

  useEffect(() => {
    // console.log('Updated formData:', formData);
  }, [formData]);

  const currency = [
    { label: 'USD - US Dollar', value: 'USD' },
    { label: 'INR - Indian Rupee', value: 'INR' },
    { label: 'EUR - Euro', value: 'EUR' },
    { label: 'GBP - British Pound', value: 'GBP' },
    { label: 'AUD - Australian Dollar', value: 'AUD' },
    { label: 'CAD - Canadian Dollar', value: 'CAD' },
  ];

  // Add this function to check if all mandatory fields are filled
  const areMandatoryFieldsFilled = () => {
    return (
      formData.salonName?.trim() &&
      formData.salonName.length <= 100 && 
      formData.email?.trim() &&
      formData.phoneNumber?.trim() &&
      formData.shopNumber?.trim() &&
      formData.address?.trim() &&
      // formData.landmark?.trim() &&
      formData.pincode?.trim() &&
      selectedCountry &&
      selectedState &&
      selectedCity &&
      selectedcurrency &&
      isOtpVerified && //This ensures phone verification is required
      value === formData.phoneNumber // This ensures the verified number matches current number
    );
  };

  // Update the currency map type
  const countryCurrencyMap: Record<string, string> = {
    'IN': 'INR',
    'US': 'USD',
    'GB': 'GBP',
    'EU': 'EUR',
    'AU': 'AUD',
    'CA': 'CAD'
  };

  // Add this function to check if any field has data
  const hasAnyFormData = () => {
    return (
      formData.salonName?.trim() ||
      formData.phoneNumber?.trim() ||
      formData.email?.trim() ||
      formData.address?.trim() ||
      formData.shopNumber?.trim() ||
      formData.pincode?.trim() ||
      formData.city?.trim() ||
      formData.state?.trim() ||
      formData.country?.trim() ||
      formData.currency?.trim() ||
      formData.salonLogo ||
      selectedCountry ||
      selectedState ||
      selectedCity ||
      selectedcurrency ||
      value?.trim() ||
      verifyOtp?.trim()
    );
  };

  // Handle hardware back button press
  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        if (hasAnyFormData()) {
          setShowCustomAlert(true);
          return true; // Prevent default back behavior
        }
        return false; // Allow default back behavior
      };

      BackHandler.addEventListener('hardwareBackPress', onBackPress);

      return () => {
        BackHandler.removeEventListener('hardwareBackPress', onBackPress);
      };
    }, [formData, selectedCountry, selectedState, selectedCity, selectedcurrency, value, verifyOtp])
  );

  // Handle header back button press
  const handleBackPress = () => {
    if (hasAnyFormData()) {
      setShowCustomAlert(true);
    } else {
      navigation.goBack();
    }
  };

  const handleConfirmBack = () => {
    setShowCustomAlert(false);
    navigation.goBack();
  };

  const handleCancelBack = () => {
    setShowCustomAlert(false);
  };

  return (
    <View style={styles.container}>
      <View>
        <AppMainHeader
          title='Create Salon'
          leftButtonType='back'
        />
      </View>

      <View style={styles.contentContainer}>
        <ScrollView keyboardShouldPersistTaps="handled" style={styles.scrollView}>
          <View style={styles.formContainer}>
            <View style={{ alignItems: 'center' }}>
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
                  // onChangeText={text => {
                  //   handleInputChange('salonName', text); // Don't filter out anything

                  //   if (text.length > 50) {
                  //     setValidationErrors(prev => ({
                  //       ...prev,
                  //       salonName: 'Salon name must be 50 characters',
                  //     }));
                  //   }
                  // }}
                  onChangeText={text => {
                    handleInputChange('salonName', text); // Allow all text input
                    
                    // Show validation error when user exceeds 100 characters
                    if (text.length > 100) {
                      setValidationErrors(prev => ({
                        ...prev,
                        salonName: 'Salon name cannot exceed 100 characters',
                      }));
                    } else if (text.trim() === '') {
                      // Show required field error if empty
                      setValidationErrors(prev => ({
                        ...prev,
                        salonName: 'This field is required',
                      }));
                    } else {
                      // Clear error if within limit and not empty
                      setValidationErrors(prev => ({
                        ...prev,
                        salonName: '',
                      }));
                    }
                  }}
                  value={formData.salonName}
                />
                {validationErrors.salonName ? (
                  <Text style={{
                    color: 'red',
                    marginTop: 5,
                    marginLeft: 3,
                    fontSize: responsiveFontSize(1.5),
                  }}>
                    {validationErrors.salonName}
                  </Text>
                ) : null}
              </View>

              {/* Phone Input */}
              <View style={{ width: responsiveWidth(90), alignSelf: 'center' }}>
                <Text style={styles.inputLabel}>Phone Number *</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: responsiveHeight(0.6) }}>
                  <View style={{ flexDirection: 'row', width: responsiveWidth(70), alignSelf: 'center' }}>
                    <PhoneInput
                      ref={phoneInput}
                      defaultValue={value}
                      defaultCode="IN"
                      layout="first"
                      onChangeText={text => {
                        const numericValue = text.replace(/[^0-9]/g, '');
                        setValue(numericValue);
                        handleInputChange('phoneNumber', numericValue);

                        // Reset OTP related states if phone number changes
                        if (isOtpSent) {
                          setOtpButtonDisabled(false);   // Enable OTP button to resend
                          setIsOtpInputDisabled(true);   // Disable OTP input row
                          setIsOtpSent(false);           // Mark OTP as "not active"
                          setVerifyOtp('');              // Clear OTP input field
                          setIsOtpVerified(false);       // Reset OTP verified flag
                          setName('OTP');                // Reset button text
                          setResendTimer(null);          // Reset timer
                          if (timerRef.current) {        // Clear any existing timer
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


                      onChangeFormattedText={text => {
                        // Extract only the number part without country code
                        const numberOnly = text.replace(/[^0-9]/g, '').slice(-10);
                        setFormattedValue(numberOnly);
                      }}
                      onChangeCountry={country => {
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
                        }
                        // This will be called when country changes
                        const code = country.callingCode[0] ? `+${country.callingCode[0]}` : '+91';
                        setSelectedCountryCode(code);
                      }}
                      containerStyle={{
                        // borderColor: validationErrors.phoneNumber
                        //   ? 'red'
                        //   : '#EEEBEB',
                        borderColor: validationErrors.phoneNumberRequired || validationErrors.phoneNumberInvalidLength
                          ? 'red'
                          : '#EEEBEB',
                        backgroundColor: '#f5f5f5',
                        borderRadius: 10,
                        height: responsiveHeight(6),
                        width: responsiveWidth(67),
                        borderWidth: 1,
                      }}
                      textContainerStyle={{
                        // backgroundColor: 'white',
                        backgroundColor: '#f5f5f5',
                        borderRadius: 10,
                        // justifyContent: 'center',
                      }}
                      codeTextStyle={{
                        color: 'black',
                        // backgroundColor: 'white',
                        backgroundColor: '#f5f5f5',
                        borderRadius: 10,
                        height: responsiveHeight(5.8),
                        // width: responsiveWidth(14),
                        marginRight: responsiveWidth(1),
                        marginLeft: responsiveWidth(-3),
                        paddingVertical: responsiveHeight(1.8),
                        justifyContent: 'center', alignItems: 'center',
                        fontSize: responsiveFontSize(1.8),
                        textAlign: 'center',
                      }}
                      textInputStyle={{
                        color: 'black',
                        backgroundColor: 'white',
                        borderRadius: 10,
                        height: responsiveHeight(6),
                        // width: responsiveWidth(27),
                      }}
                      flagButtonStyle={{
                        height: responsiveHeight(6),
                        width: responsiveWidth(16),
                      }}
                      textInputProps={{
                        placeholder: 'Enter your number',
                        placeholderTextColor: 'grey',
                        keyboardType: 'phone-pad',
                        maxLength: 10,
                        style: {
                          // backgroundColor: 'white',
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
                <View style={{ width: responsiveWidth(90), paddingLeft: responsiveWidth(1.5) }}>
                  {validationErrors.phoneNumberRequired && (
                    <Text style={{
                      color: 'red',
                      marginTop: 5,
                      fontSize: responsiveFontSize(1.5),
                    }}>
                      {validationErrors.phoneNumberRequired}
                    </Text>
                  )}

                  {validationErrors.phoneNumberInvalidLength && (
                    <Text style={{
                      color: 'red',
                      marginTop: 5,
                      fontSize: responsiveFontSize(1.5),
                      marginLeft: -5,
                    }}>
                      {validationErrors.phoneNumberInvalidLength}
                    </Text>
                  )}
                </View>
              </View>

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

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            onPress={handleSubmit}
            // disabled={!areMandatoryFieldsFilled() || isAdding}
            disabled={isAdding}
            style={[
              styles.UpdateBtn,
              // !areMandatoryFieldsFilled() && styles.disabledButton
            ]}>
            <LinearGradient
              colors={['#273186', '#E194D3']}
              start={{ x: 0.1, y: 0.1 }}
              end={{ x: 1, y: 0.5 }}
              style={[
                styles.UpdateBtn,
                { position: 'absolute', width: '100%', height: '100%' },
                // !areMandatoryFieldsFilled() && { opacity: 0.5 }
              ]}
            />
            <Text style={[
              styles.UpdateText,
              // !areMandatoryFieldsFilled() && { opacity: 0.5 }
            ]}>
              {isAdding ? 'Continue...' : 'Continue'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Custom Alert Modal */}
      <Modal
        visible={showCustomAlert}
        transparent={true}
        animationType="fade"
        onRequestClose={handleCancelBack}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalBody}>
              <Text style={styles.modalMessage}>
                You have unsaved changes. Are you sure you want to go back?
              </Text>
            </View>
            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={handleCancelBack}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleConfirmBack}
              >
                <Text style={styles.confirmButtonText}>Yes</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      <CustomToastModal />
    </View>
  );
};

export default Organization;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  contentContainer: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
  },
  scrollView: {
    flex: 1,
  },
  formContainer: {
    paddingHorizontal: responsiveWidth(5),
    paddingBottom: responsiveHeight(2),
  },
  buttonContainer: {
    paddingHorizontal: responsiveWidth(5),
    paddingBottom: responsiveHeight(2),
    alignItems: 'flex-end',

  },
  headerGradient: {
    paddingTop: responsiveHeight(2.5),
    paddingBottom: responsiveHeight(2.5),
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    alignItems: 'center',
  },
  headerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',

  },
  headerTitle: {
    fontSize: responsiveFontSize(2.4),
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
    textAlign: 'center',
    marginRight: responsiveWidth(8), // To offset the back button width

  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(6),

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
    justifyContent: 'center',
    alignItems: 'center',
    textAlign: 'center',
    backgroundColor: 'rgba(141, 75, 205, 1)',
    borderRadius: responsiveWidth(3),
    color: 'white',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  },

  UpdateText: {
    color: 'white',
    alignSelf: 'center',
    fontSize: responsiveFontSize(1.9),
    fontWeight: '800',
  },

  disabledButton: {
    opacity: 0.5,
    backgroundColor: '#ccc',
  },

  dropdownContainer: {
    borderRadius: responsiveWidth(3),
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#EEEBEB',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },

  errorText: {
    color: 'red',
    marginTop: responsiveHeight(0.5),
    marginLeft: responsiveWidth(2),
    fontSize: responsiveFontSize(1.5),
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: 'white',
    borderRadius: responsiveWidth(4),
    // width: responsiveWidth(85),
    marginHorizontal: responsiveWidth(5),
    alignItems: 'center',
    padding: responsiveWidth(6),
  },
  modalHeader: {
    marginBottom: responsiveHeight(2),
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: 'bold',
    color: '#273186',
    textAlign: 'center',
  },
  modalBody: {
    marginBottom: responsiveHeight(3),
    alignItems: 'center',
  },
  modalMessage: {
    fontSize: responsiveFontSize(2),
    color: '#2D2D2D',
    textAlign: 'center',
    marginBottom: responsiveHeight(1),
    fontWeight: '600',
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    gap: responsiveWidth(3),
  },
  modalButton: {
    flex: 1,
    height: responsiveHeight(5.5),
    borderRadius: responsiveWidth(2),
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f2f2f2',
  },
  confirmButton: {
    backgroundColor: '#E194D3',
  },
  cancelButtonText: {
    color: '#888282',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '700',
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '700',
  },
});
function handleNavigationToWorkingHours(newSalon: any) {
  throw new Error('Function not implemented.');
}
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
  ActivityIndicator,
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
import { getSingleSalon, sendOtpVerification, updateSalon } from '../Store/Api';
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
  // const [selectedCountryCode, setSelectedCountryCode] = useState<any>(null);
  const [selectedCountryCode, setSelectedCountryCode] = useState<string>('IN');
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
  const [isOtpButtonVisible, setIsOtpButtonVisible] = useState(false); // NEW
  const [phoneInputKey, setPhoneInputKey] = useState('default');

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

  const cities = selectedCountry && selectedState
    ? City.getCitiesOfState(selectedCountry.value, selectedState.value).map(
      city => ({
        label: city.name,
        value: city.name,
      })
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
  const isOtpDisabled = otpButtonDisabled || isOtpRequestInProgress || resendTimer > 0;

  const [formData, setFormData] = useState({
    customerId: '',
    salonName: '',
    salonType: '',
    phoneNumber: '',
    countryCode: '',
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
  const [userManuallyChangedCountry, setUserManuallyChangedCountry] = useState(false);


  const capitalizeFirstLetter = (text: any) => {
    if (!text) return '';
    return text[0].toUpperCase() + text.slice(1).toLowerCase();
  };

  const handleSubmit = async () => {
    console.log('🚀 Submit button clicked');

    try {
      setIsAdding(true);

      const errors: any = {};

      // Input validation
      if (!formData.salonName?.trim()) errors.salonName = 'This field is required';

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!formData.email?.trim()) {
        errors.email = 'This field is required';
      } else if (!emailRegex.test(formData.email)) {
        errors.email = 'Enter a valid email';
      }

      if (!formData.phoneNumber?.trim()) {
        errors.phoneNumber = 'This field is required';
      } else if (formData.phoneNumber.length !== 10) {
        errors.phoneNumber = 'Phone number must be exactly 10 digits';
      }

      if (!formData.shopNumber?.trim()) errors.shopNumber = 'This field is required';
      if (!formData.address?.trim()) errors.address = 'This field is required';

      if (!formData.pincode?.trim()) {
        errors.pincode = 'This field is required';
      } else if (formData.pincode.length !== 6) {
        errors.pincode = 'Pincode must be of 6 digits';
      }

      // if (!selectedCountry) errors.country = 'This field is required';
      if (!selectedState) errors.state = 'This field is required';
      if (!selectedCity) errors.city = 'This field is required';

      if (Object.keys(errors).length > 0) {
        console.log('❌ Validation Errors:', errors);
        setValidationErrors(errors);
        setIsAdding(false);
        return;
      }

      console.log('👁️‍🗨️ customerId:', formData.customerId);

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
      // console.log('❌ Validation Errors:', errors);
      // console.log('📍 FormData:', formData);
      // console.log('👁️‍🗨️ customerId:', formData.customerId);

      // Ensure calling code is present
      const countryCode = `+${phoneInput.current?.getCallingCode?.() || '91'}`;


      let logoBase64 = null;
      if (formData.salonLogo && formData.salonLogo !== 'null' && formData.salonLogo !== '') {
        try {
          if (formData.salonLogo.startsWith('data:image')) {
            // If it's already a base64 string, use it directly
            logoBase64 = formData.salonLogo;
          } else if (formData.salonLogo.startsWith('http')) {
            // If it's a URL, fetch and convert to base64
            const response = await fetch(formData.salonLogo);
            const blob = await response.blob();
            const reader = new FileReader();
            logoBase64 = await new Promise(resolve => {
              reader.onloadend = () => resolve(reader.result);
              reader.readAsDataURL(blob);
            });
          }
          // If salonLogo is null or empty string, logoBase64 remains null
        } catch (error) {
          console.error('Error converting logo to base64:', error);
          logoBase64 = null; // Ensure it's null if conversion fails
        }
      }

      // Prepare payload
      const salonData = {
        customerId: formData.customerId,
        salonId: route.params.salonId,
        salonName: formData.salonName,
        salonType: formData.salonType || '',
        salonEmail: formData.email,
        salonAddress: formData.address,
        shopNumber: formData.shopNumber?.toString() || '',
        pincode: formData.pincode?.toString() || '',
        city: selectedCity?.value || formData.city || '',
        country: selectedCountry?.value || 'IN',
        state: selectedState?.value || 'MP',
        salonLogo: logoBase64 || null,
        salonPhoneNumber: formData.phoneNumber || '', // ✅ Always string
        countryCode: countryCode || '+91',            // ✅ Always string
        salonStatus: 'active',
      };

      console.log('📤 Updating Salon with payload:', JSON.stringify(salonData, null, 2));
      const result = await updateSalon(salonData);
      console.log('✅ Update salon api response:', JSON.stringify(result, null, 2));

      if (result.success) {
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Salon updated successfully',
          visibilityTime: 3000,
          position: 'bottom',
        });
        // navigation.navigate('SalonProfile', {
        //   salonData: result.data,
        //   refreshTime: new Date().getTime(), // Force refresh
        //   params: {showUpdatedToast: true}
        // });
        navigation.navigate('SalonProfile', {
  salonData: result.data,
  refreshTime: new Date().getTime(),
  showUpdatedToast: true,  // pass flag directly here, not nested
});


      } else {
        throw new Error(result.error || 'Failed to update salon');
      }

    } catch (error: any) {
      console.error('❌ Validation/Update Error:', {
        message: error.message,
        details: error.response?.data || error.inner
      });
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to update salon',
        position: 'bottom',
        visibilityTime: 3000,
      });
    } finally {
      setIsAdding(false);
    }
  };

  const handleCountryChange = (countryItem: any) => {
    if (!countryItem?.value) return;

    console.log('🔍 Country changed to:', countryItem.value); // e.g. 'AF'
    setSelectedCountry(countryItem);
    setSelectedCountryCode(countryItem.value); // This should be 'AF' if Afghanistan is selected

    // Currency handling
    const currencyCode = countryCurrencyMap[countryItem.value] || 'INR';
    const matchedCurrency = currency.find(c => c.value === currencyCode);
    if (matchedCurrency) {
      setSelectedcurrency(matchedCurrency);
    }

    // Reset state/city
    setSelectedState(null);
    setSelectedCity(null);
    setFormData(prev => ({
      ...prev,
      state: '',
      city: '',
      country: countryItem.value,
    }));

    setIsOtpButtonVisible(false);
    setUserManuallyChangedCountry(true);
  };

  useEffect(() => {
    return () => {
      // Reset all phone-related states when component unmounts
      if (formData?.phoneNumber) {
        setPhoneNumber(formData.phoneNumber);
      }
      if (formData?.countryCode) {
        const countryFromPhoneCode = Country.getAllCountries().find(
          c => `+${c.phonecode}` === formData.countryCode
        );
        if (countryFromPhoneCode) {
          setSelectedCountryCode(countryFromPhoneCode.isoCode);
        }
      }
      setValue(formData?.phoneNumber || '');
      setFormattedValue(formData?.phoneNumber || '');
      setIsOtpSent(false);
      setIsOtpVerified(false);
      setVerifyOtp('');
      setOtpButtonDisabled(false);
      setName('OTP');
      setResendTimer(null);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [formData]); // Add formData as dependency

  useEffect(() => {
    if (resendTimer === 0 || resendTimer === null) {
      setOtpButtonDisabled(false);
      setIsOtpRequestInProgress(false);
    }
  }, [resendTimer]);
  

  // Add navigation listener to handle screen blur
  useEffect(() => {
    const unsubscribe = navigation.addListener('blur', () => {
      // Reset states when screen loses focus
      setPhoneNumber('');
      setValue('');
      setFormattedValue('');
      setIsOtpSent(false);
      setIsOtpVerified(false);
      setVerifyOtp('');
      setOtpButtonDisabled(false);
      setName('OTP');
      setResendTimer(null);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    });

    return unsubscribe;
  }, [navigation]);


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

  const resetOtpStates = () => {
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
  };

  // const sendOTP = async () => {
  //   if (!formData.phoneNumber) {
  //     Snackbar.show({
  //       text: 'Please enter a valid phone number',
  //       duration: Snackbar.LENGTH_SHORT,
  //     });
  //     return;
  //   }
  //   resetOtpStates();

  //   const phoneRegex = /^\+?[1-9]\d{9,14}$/;
  //   if (!phoneRegex.test(formData.phoneNumber)) {
  //     return;
  //   }
  //   try {
  //     setIsOtpRequestInProgress(true);
  //     const payload = {
  //       phoneNumber: formData.phoneNumber,
  //       flag: 'salon',
  //     };
  //     const headers = {
  //       'Content-Type': 'application/json',
  //       'Ocp-Apim-Subscription-Key': '47b3eafae3b14ccc88c615b0fc4a74db',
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
  //       setName('Sent');
  //       setIsOtpSent(true); // Enable OTP input after successful OTP send
  //       setVerifyOtp(undefined); // Reset OTP input

  //       // Start the 90-second timer
  //       setResendTimer(90);
  //       const timer = setInterval(() => {
  //         setResendTimer((prev) => {
  //           if (prev === 1 || prev === null) {
  //             clearInterval(timer);
  //             setOtpButtonDisabled(false);
  //             setIsOtpSent(false); // Disable verify button when timer expires
  //             setName('Resend');
  //             return null;
  //           }
  //           return prev - 1;
  //         });
  //       }, 1000);

  //       Toast.show({
  //         text1: 'OTP sent successfully', type: 'success',
  //         position: 'bottom',
  //         visibilityTime: 3000,
  //         autoHide: true,
  //       });
  //       sendOtpSnackBar();
  //     } else {
  //       throw new Error('OTP send failed');
  //     }
  //   } catch (error) {
  //     console.error('Error sending OTP:', error.message);
  //   }
  // };

  const sendOTP = async () => {
    if (!formData.phoneNumber) {
      Snackbar.show({
        text: 'Please enter a valid phone number',
        duration: Snackbar.LENGTH_SHORT,
      });
      return;
    }
  
    resetOtpStates();
  
    const phoneRegex = /^\+?[1-9]\d{9,14}$/;
    if (!phoneRegex.test(formData.phoneNumber)) {
      return;
    }
  
    try {
      setIsOtpRequestInProgress(true);
  
      const result = await sendOtpVerification(formData.phoneNumber, "salon");
  
      if (result.success && result.code) {
        setOTP(result.code);
        console.log("Saved OTP:", result.code);
        setOtpButtonDisabled(true);
        setName("Sent");
        setIsOtpSent(true);
        setVerifyOtp(undefined);
  
        setResendTimer(90);
        const timer = setInterval(() => {
          setResendTimer((prev) => {
            if (prev === 1 || prev === null) {
              clearInterval(timer);
              setOtpButtonDisabled(false);
              setIsOtpSent(false);
              setName("Resend");
              return null;
            }
            return prev - 1;
          });
        }, 1000);
  
        Toast.show({
          text1: "OTP sent successfully",
          type: "success",
          position: "bottom",
          visibilityTime: 3000,
          autoHide: true,
        });
        sendOtpSnackBar();
      } else {
        throw new Error(result.message || "OTP send failed");
      }
    } catch (error: any) {
      console.error("Error sending OTP:", error.message);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: error.message || "Failed to send OTP",
        position: "bottom",
        visibilityTime: 3000,
      });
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
    if (countries.length > 0 && formData.country && !userManuallyChangedCountry) {
      const countryFromApi = countries.find(c => c.value === formData.country);
      if (
        countryFromApi &&
        (!selectedCountry || selectedCountry.value !== formData.country)
      ) {
        setSelectedCountry(countryFromApi);
        setSelectedCountryCode(countryFromApi.value);
        setPhoneInputKey(Date.now().toString()); // 🔁 Force PhoneInput to re-render on formData.country load
      }
    }
  }, [countries, formData.country, userManuallyChangedCountry]);


  useEffect(() => {
    let isMounted = true;
    const fetchSalonDetails = async () => {
      try {
        if (isMounted && customerId && route.params?.salonId) {
          const salonData = await getSingleSalon(customerId, route.params.salonId);
          console.log("Salon data: ", JSON.stringify(salonData, null, 2));

          if (salonData?.data) {
            const data = salonData?.data;

            // Set form data
            setFormData({
              customerId: data.customerId,
              salonName: data.salonName,
              salonType: data.salonType || '',
              phoneNumber: data.salonPhoneNumber,
              countryCode: data.countryCode,
              email: data.salonEmail,
              address: data.salonAddress,
              shopNumber: data.shopNumber,
              pincode: data.pincode,
              city: data.city,
              state: data.state,
              country: data.country, // This is the correct country code ("IN")
              currency: 'INR',
              salonLogo: data.salonLogo || '',
            });

            // Set phone input value and formatted value
            setValue(data.salonPhoneNumber);
            setFormattedValue(data.salonPhoneNumber);
            setPhoneNumber(data.salonPhoneNumber);

            // FIRST try to find country by the country code from response ("IN")
            let countryItem = null;
            if (data.country) {
              countryItem = countries.find((item: any) => item.value === data.country);
            }

            // If not found by country code, fall back to phone code
            if (!countryItem && data.countryCode) {
              const countryFromPhoneCode = Country.getAllCountries().find(
                c => `+${c.phonecode}` === data.countryCode
              );
              if (countryFromPhoneCode) {
                countryItem = {
                  label: countryFromPhoneCode.name,
                  value: countryFromPhoneCode.isoCode
                };
              }
            }

            if (countryItem) {
              // Set country
              setSelectedCountry(countryItem);
              setSelectedCountryCode(countryItem.value);

              // Set currency based on country
              const currencyCode = countryCurrencyMap[countryItem.value] || 'INR';
              const currencyItem = currency.find(c => c.value === currencyCode);
              if (currencyItem) {
                setSelectedcurrency(currencyItem);
              }
            }

            // Rest of your state and city setting logic remains the same
            if (data.state) {
              const statesForCountry = State.getStatesOfCountry(countryItem?.value || 'IN');
              const stateFromApi = statesForCountry.find(s => s.isoCode === data.state);
              if (stateFromApi) {
                setSelectedState({
                  label: stateFromApi.name,
                  value: stateFromApi.isoCode
                });
              } else {
                // Fallback: Add the state name as a custom option
                setSelectedState({
                  label: data.state,
                  value: data.state.toLowerCase().replace(/\s+/g, '-')
                });
              }
            }

            if (data.city) {
              setSelectedCity({
                label: data.city,
                value: data.city
              });
            }
          }
        }
      } catch (error) {
        console.error('Error fetching salon details:', error);
        if (isMounted) {
          Toast.show({
            type: 'error',
            text1: 'Error',
            text2: 'Failed to load salon details',
            position: 'bottom',
          });
        }
      } finally {
        setIsLoading(false);
      }
    };

    // fetchSalonDetails();
    if (customerId && route.params?.salonId && countries.length > 0) {
      fetchSalonDetails();
    }
    return () => {
      isMounted = false;
    };
  }, [customerId, route.params?.salonId]);

  useEffect(() => {
    if (countries.length > 0 && formData.country) {
      const countryFromApi = countries.find(c => c.value === formData.country);
      if (countryFromApi && (!selectedCountry || selectedCountry.value !== formData.country)) {
        setSelectedCountry(countryFromApi);
        setSelectedCountryCode(countryFromApi.value);
      }
    }
  }, [countries, formData.country]);

  useEffect(() => {
    if (formData.country) {
      setUserManuallyChangedCountry(false);
    }
  }, [formData.country]);


  return (
    <View style={styles.container}>

      {isLoading && (
        <View style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          bottom: 0,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#fff',
          zIndex: 1000,
        }}>
          <ActivityIndicator size="large" color="#8A2BE2" />
          <Text style={{ marginTop: 10, color: '#8A2BE2' }}>Loading salon details...</Text>
        </View>
      )}

      <AppMainHeader
        title='Update Salon'
        leftButtonType='back'
      />

      <ScrollView
        keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
      >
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
                  justifyContent: 'space-between',
                  marginTop: responsiveHeight(0.6),
                  width: '100%',
                }}>
                <PhoneInput
                  // key={selectedCountryCode || 'default'}
                  key={phoneInputKey}
                  ref={phoneInput}
                  value={phoneNumber}
                  defaultValue={formData.phoneNumber}
                  defaultCode={selectedCountryCode || 'IN'}
                  layout="first"
                  // onChangeText={(text) => {
                  //   const numericValue = text.replace(/[^0-9    ]/g, '');
                  //   setPhoneNumber(numericValue);
                  //   setValue(numericValue);
                  //   handleInputChange('phoneNumber', numericValue);
                  //   // ⛔ Hide OTP button if phone changes
                  //   setIsOtpButtonVisible(false);

                  //   // Reset OTP related states if phone number changes
                  //   if (isOtpSent) {
                  //     setOtpButtonDisabled(false);
                  //     setIsOtpInputDisabled(true);
                  //     setIsOtpSent(false);
                  //     setVerifyOtp('');
                  //     setIsOtpVerified(false);
                  //     setName('OTP');
                  //     setResendTimer(null);
                  //     if (timerRef.current) {
                  //       clearInterval(timerRef.current);
                  //       timerRef.current = null;
                  //     }
                  //   }

                  //   // Enable OTP button when phone number changes
                  //   if (numericValue.length === 10) {
                  //     setIsOtpButtonVisible(true);
                  //     setOtpButtonDisabled(false);
                  //     setValue(numericValue); // ✅ Ensure value is updated here
                  //   } else {
                  //     setIsOtpButtonVisible(false);
                  //     setOtpButtonDisabled(true); // ⛔ Disable it explicitly when <10
                  //   }

                  //   // Remove phoneNumberRequired error if user starts typing
                  //   if (validationErrors.phoneNumberRequired) {
                  //     setValidationErrors(prev => ({
                  //       ...prev,
                  //       phoneNumberRequired: '',
                  //     }));
                  //   }

                  //   // Remove phoneNumberInvalidLength error if user starts typing
                  //   if (validationErrors.phoneNumberInvalidLength) {
                  //     setValidationErrors(prev => ({
                  //       ...prev,
                  //       phoneNumberInvalidLength: '',
                  //     }));
                  //   }

                  //   // Show error only if length is more than 10 digits
                  //   if (numericValue.length > 10) {
                  //     setValidationErrors(prev => ({
                  //       ...prev,
                  //       phoneNumberInvalidLength: 'Phone number must be of 10 digits',
                  //       marginLeft: responsiveWidth(-22),
                  //     }));
                  //   } else {
                  //     setValidationErrors(prev => ({
                  //       ...prev,
                  //       phoneNumberInvalidLength: '',
                  //     }));
                  //   }
                  // }}
                  onChangeText={(text) => {
                    const numericValue = text.replace(/[^0-9]/g, '');
                    setPhoneNumber(numericValue);
                    setValue(numericValue);
                    handleInputChange('phoneNumber', numericValue);
                  
                    if (isOtpSent || isOtpVerified || resendTimer !== null || isOtpRequestInProgress) {
                      // Reset OTP states completely
                      setOtpButtonDisabled(false);
                      setIsOtpInputDisabled(true);
                      setIsOtpSent(false);
                      setVerifyOtp('');
                      setIsOtpVerified(false);
                      setName('OTP');
                      setResendTimer(null); // ✅ Force reset timer
                      setIsOtpRequestInProgress(false); // ✅ Reset request in progress
                      if (timerRef.current) {
                        clearInterval(timerRef.current);
                        timerRef.current = null;
                      }
                    }
                  
                    // Visible & Enabled when 10 digit
                    if (numericValue.length === 10) {
                      setIsOtpButtonVisible(true);
                      setOtpButtonDisabled(false);
                    } else {
                      setIsOtpButtonVisible(false);
                      setOtpButtonDisabled(true);
                    }
                  
                    // Clear errors
                    if (validationErrors.phoneNumberRequired) {
                      setValidationErrors(prev => ({ ...prev, phoneNumberRequired: '' }));
                    }
                    if (validationErrors.phoneNumberInvalidLength) {
                      setValidationErrors(prev => ({ ...prev, phoneNumberInvalidLength: '' }));
                    }
                  
                    // Error if > 10 digits
                    if (numericValue.length > 10) {
                      setValidationErrors(prev => ({
                        ...prev,
                        phoneNumberInvalidLength: 'Phone number must be of 10 digits',
                        marginLeft: responsiveWidth(-22),
                      }));
                    } else {
                      setValidationErrors(prev => ({ ...prev, phoneNumberInvalidLength: '' }));
                    }
                  }}
                  
                  
                  onChangeFormattedText={(text) => {
                    // Extract only the number part without country code
                    const numberOnly = text.replace(/[^0-9]/g, '').slice(-10);
                    setFormattedValue(numberOnly);
                  }}
                  // onChangeCountry={(country) => {
                  //   console.log('🔍 Country changed to:', country);
                  //   console.log('🔍 Country changed to:', country.cca2);
                  //   const selectedCountry = countries.find((item: CountryItem) => item.value === country.cca2);
                  //   if (selectedCountry) {
                  //     setSelectedCountry(selectedCountry);
                  //     setSelectedCountryCode(country.cca2); // Store just the country code
                  //     setUserManuallyChangedCountry(true); // Set flag when user changes country

                  //     const currencyCode = countryCurrencyMap[country.cca2] || 'INR';
                  //     const defaultCurrency = currency.find(item => item.value === currencyCode);
                  //     if (defaultCurrency) {
                  //       setSelectedcurrency(defaultCurrency);
                  //     }
                  //     setIsOtpButtonVisible(false);
                  //     // Reset state and city when country changes
                  //     setSelectedState(null);
                  //     setSelectedCity(null);
                  //   }
                  // }}
                  onChangeCountry={(country) => {
                    console.log('🔍 Country changed to:', country);
                    console.log('🔍 Country changed to:', country.cca2);

                    const selectedCountry = countries.find(item => item.value === country.cca2);

                    if (selectedCountry) {
                      setSelectedCountry(selectedCountry);
                      setSelectedCountryCode(country.cca2);
                      setPhoneInputKey(Date.now().toString());
                      setUserManuallyChangedCountry(true);
                      handleInputChange('country', country.cca2); // Move *after* state update


                      // Set currency if available
                      const currencyCode = countryCurrencyMap[country.cca2] || 'INR';
                      const defaultCurrency = currency.find(item => item.value === currencyCode);
                      if (defaultCurrency) {
                        setSelectedcurrency(defaultCurrency);
                      }

                      // Reset OTP button & states
                      setIsOtpButtonVisible(false);
                      setOtpButtonDisabled(true);
                      setIsOtpSent(false);
                      setIsOtpInputDisabled(true);
                      setIsOtpVerified(false);
                      setVerifyOtp('');
                      setName('OTP');
                      setResendTimer(null);
                      if (timerRef.current) {
                        clearInterval(timerRef.current);
                        timerRef.current = null;
                      }

                      // Reset state and city
                      setSelectedState(null);
                      setSelectedCity(null);
                      setFormData(prev => ({
                        ...prev,
                        state: '',
                        city: '',
                      }));
                    }
                  }}

                  containerStyle={{
                    borderColor: validationErrors.phoneNumber ? 'red' : '#EEEBEB',
                    backgroundColor: '#f5f5f5',
                    borderRadius: 10,
                    height: responsiveHeight(6),
                    width: isOtpButtonVisible ? responsiveWidth(67) : responsiveWidth(90),
                    borderWidth: 1,
                    flex: isOtpButtonVisible ? 0 : 1, // Take available space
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
                      width: isOtpButtonVisible ? responsiveWidth(40) : responsiveWidth(63),
                      borderRadius: 10,
                      marginTop: responsiveHeight(0.5),
                    },
                  }}
                />

                {/* OTP Button - Only visible when phone number is valid */}
                {isOtpButtonVisible && (
                  <TouchableOpacity
                    onPress={() => {
                      if (!isOtpRequestInProgress) {
                        Keyboard.dismiss();
                        sendOTP();
                        setIsOtpSent(true);
                        setIsOtpInputDisabled(false);
                      }
                    }}
                    disabled={isOtpDisabled}

                    style={{
                      marginLeft: responsiveWidth(2),
                    }}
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
                        // opacity: (
                        //   otpButtonDisabled ||
                        //   !value ||
                        //   value.length !== 10 ||
                        //   isOtpRequestInProgress ||
                        //   (resendTimer !== null && resendTimer > 0)
                        // ) ? 0.5 : 1,
                        opacity: isOtpDisabled ? 0.5 : 1, // ✅ consistent with disabled state
                      }}>
                      {isSendingOtp ? 'Sending...' :
                        (otpButtonDisabled || (resendTimer !== null && resendTimer > 0)) ? 'Sent' :
                          name || 'OTP'}
                    </Text>
                  </TouchableOpacity>
                )}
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

            {/* OTP Verification - Only show when OTP button is clicked */}
            {isOtpSent && (
              <View>
                <Text style={styles.inputLabel}>OTP Verification *</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                  <View>
                    <View style={{ position: 'relative' }}>
                      <TextInput
                        placeholder="Enter OTP"
                        placeholderTextColor={'grey'}
                        style={[
                          styles.textInput,
                          {
                            borderColor: '#EEEBEB',
                            backgroundColor: isOtpInputDisabled ? '#f5f5f5' : '#f5f5f5',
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
                        editable={!isOtpInputDisabled}
                        value={verifyOtp ? String(verifyOtp) : ''}
                        maxLength={6}
                      />
                      {resendTimer && !isOtpVerified && (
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
                    disabled={!verifyOtp || String(verifyOtp).length < 4 || isOtpVerified}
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
                        opacity: (!verifyOtp || String(verifyOtp).length < 4) ? 0.5 : 1,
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
            )}

            {/* Email */}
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
                containerStyle={{}}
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
                // onChange={item => {
                //   setSelectedState(item);
                //   handleInputChange('state', item.label);
                //   // Reset city when state changes
                //   setSelectedCity(null);
                //   setFormData(prev => ({...prev, city: ''}));
                // }}
                onChange={item => {
                  // Only update state if a country is selected
                  if (selectedCountry) {
                    setSelectedState(item);
                    handleInputChange('state', item.label);
                    // Reset city when state changes
                    setSelectedCity(null);
                    setFormData(prev => ({ ...prev, city: '' }));
                  }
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
                <Text style={{}}>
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
                containerStyle={{}}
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
                <Text style={{}}>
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
          {isAdding ? 'Updating...' : 'Update'}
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
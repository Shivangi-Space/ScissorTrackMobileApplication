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
import DocumentPickerComponent from '../DocumentPicker';
import { createOrganization, getAllSalonList } from '../../Store/Api';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../Navigation/AuthStack';
import headers from '../../Store/Headers';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthContext } from '../Context/authContext';
import Toast from 'react-native-toast-message';
import { PermissionsAndroid } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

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
    // .matches(
    //   // /^[A-Za-z0-9]+(\s*[A-Za-z0-9]*)*$/,
    //   /^[A-Za-z]+(\s*[A-Za-z]*)*$/,
    //   'Only alphabet characters are allowed',
    // )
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

  // country: yup
  //   .string()
  //   // .matches(/^[a-zA-Z\s]+$/, 'Country can only contain alphabets')
  //   .required('Country is required'),

  // currency: yup
  //   .string()

  //   .required('currency is required'),
});

const Organization = ({ navigation }: OrganizationProps) => {
  const [selectedCountry, setSelectedCountry] = useState<any>(null);
  const [selectedcurrency, setSelectedcurrency] = useState<any>(null);
  const [selectedState, setSelectedState] = useState<any>(null);
  const [selectedCity, setSelectedCity] = useState<any>(null);
  const [customerId, setCustomerId] = useState<string | null>(null);
  const [countries, setCountries] = useState<CountryItem[]>([]);
  // const [currency, setcurrency] = useState<any>([]);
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
    navigation.navigate('workinghours');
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
  console.log('isAdding:', isAdding);
  const [formData, setFormData] = useState({
    customerId: '',
    salonName: '',
    salonType: '',
    phoneNumber: '',
    email: '',
    address: '',
    shopNumber: '',
    landmark: '',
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
    landmark: string;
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
    landmark: '',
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
      console.log('📝 Initial Form Data:', {
        ...formData,
        phoneNumber: value, // Include the phone number from PhoneInput
      });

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
      // if (!selectedCountry) {
      //   errors.country = 'This field is required';
      // }
      if (!selectedState) {
        errors.state = 'This field is required';
      }
      if (!selectedCity) {
        errors.city = 'This field is required';
      }
      // if (!selectedcurrency) {
      //   errors.currency = 'This field is required';
      // }

      // If there are any validation errors, show them and stop submission
      if (Object.keys(errors).length > 0) {
        setValidationErrors(errors);
        setIsAdding(false);
        return;
      }

      if (!formData.customerId) {
        Toast.show({
          text1: 'Error',
          text2: 'Customer ID is missing',
          type: 'error',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
        return false;
      }
      if (!isOtpVerified) {
        Toast.show({
          type: 'error',
          text1: 'OTP Not Verified',
          text2: 'Please verify the OTP before submitting.'
        });
        setIsAdding(false);
        return;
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

      // const salonData = {
      //   ...formData,
      //   phoneNumber: value,
      //   countryCurrency: selectedcurrency?.value || 'INR',
      //   country: selectedCountry?.value || 'IN',
      //   state: selectedState?.value || 'MP',
      //   city: selectedCity?.value || formData.city,
      //   salonType: formData.salonType || '',
      //   Logo: formData.Logo || null,
      //   pincode: formData.pincode?.toString(),
      //   shopNumber: formData.shopNumber?.toString().trim() !== '' ? formData.shopNumber.toString() : undefined,
      //   currency: selectedcurrency?.value || 'INR' // Add this line to include currency in payload
      // };
      // Log the final salon data being sent

      const salonData = {
        ...formData,
        phoneNumber: value,
        countryCurrency: selectedcurrency?.value || 'INR',  // Default to INR
        country: selectedCountry?.value || 'IN',           // Default to IN (India)
        state: selectedState?.value || 'MP',
        city: selectedCity?.value || formData.city,
        salonType: formData.salonType || '',
        // Logo: formData.Logo || null,
        salonLogo: logoBase64,
        pincode: formData.pincode?.toString(),
        shopNumber: formData.shopNumber?.toString().trim() !== '' ? formData.shopNumber.toString() : undefined,
        currency: selectedcurrency?.value || 'INR'         // Default to INR
      };
      console.log('🚀 Final Salon Data:', {
        ...salonData,
        phoneVerified: isOtpVerified,
        phoneNumber: value,
      });


      console.log('📤 Validated salon data:', salonData);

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

  const isFormComplete = () => {
    const requiredFields = [
      'salonName',
      'phoneNumber',
      'email',
      'address',
      'shopNumber',
      'landmark',
      'pincode',
      'city',
      'state',
    ];
  
    for (const field of requiredFields) {
      if (!formData[field]?.trim()) {
        return false;
      }
    }
  
    // Also check selectedCountry, selectedCity, selectedState if they exist
    if (!selectedState || !selectedCity) {
      return false;
    }
  
    return true;
  };
  

  console.log('Form Data:', formData);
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
      // Toast.show({
      //   text1: 'Invalid phone number',
      //   text2: 'Please enter a valid phone number',
      //   type: 'error',
      //   position: 'top',
      // });
      return;
    }
     // ✅ Set loading state ASAP (first thing after button click)
  setIsSendingOtp(true);

    try {
      const payload = {
        phoneNumber: formData.phoneNumber,
        flag: 'salon',
      };
      const headers = {
        'Content-Type': 'application/json',
        'Ocp-Apim-Subscription-Key': '617db5eebdb54e3fba3e664c90d94890',
      };

        // 🟢 Axios request to send OTP - this may take 1-2 seconds due to network
      const responsePromise  = await axios.post(
        'https://scissor-track-apim-dev.azure-api.net/notificationHub/otpVerification',
        payload,
        { headers },
      );
       // ⏱️ Provide immediate user feedback (like spinner, toast, etc.)
    console.log('OTP request sent... waiting for backend');

    // 🟢 Wait for the actual response now
    const response = await responsePromise;

      
      console.log('OTP Response:', response.data);
      const receivedOtp = response.data?.verificationCode;
      if (response.status === 200 && receivedOtp) {
        setOTP(receivedOtp);
        console.log('Saved OTP:', receivedOtp);
        setOtpButtonDisabled(true);   // Disable OTP button during countdown
        setIsOtpInputDisabled(false); // Enable OTP input row
        setIsOtpSent(true);           // Mark OTP sent & active
        setVerifyOtp('');              // Clear OTP input field with empty string
        setIsOtpVerified(false);       // Reset OTP verified flag
        setName('OTP');                // Reset button text

        // Stop existing timer before starting a new one
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }

        // Start the 90-second timer
        setResendTimer(90);
        // const timer = setInterval(() => {
        //   setResendTimer((prev) => {
        //     if (prev === 1 || prev === null) {
        //       clearInterval(timer);
        //       if (!isOtpVerified) { // 👈 ADD THIS
        //         setOtpButtonDisabled(false);
        //         setIsOtpSent(false);
        //         setName('Resend');
        //       }
        //       return null;
        //     }
        //     return prev - 1;
        //   });
        // }, 1000);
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

        Toast.show({
          text1: 'OTP sent successfully', type: 'success',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
        // sendOtpSnackBar();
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
    } finally {
      setIsSendingOtp(false); // 🔴 Loading end
    }
  };
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  
  // const sendOtpSnackBar = () => {
  //   ToastAndroid.showWithGravityAndOffset(
  //     'OTP Send',
  //     ToastAndroid.LONG,
  //     ToastAndroid.BOTTOM,
  //     25,
  //     50,
  //   );
  // };

  const oTpVerification = () => {
    // If OTP already verified, prevent re-verification
    if (isOtpVerified) {
      Toast.show({
        text1: 'Already verified',
        text2: 'Phone number already verified!',
        type: 'info',
      });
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
      Toast.show({
        text1: 'Verification successful',
        text2: 'Your phone number is verified!',
        type: 'success',
      });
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
    console.log('Updated formData:', formData);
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
      formData.email?.trim() &&
      formData.phoneNumber?.trim() &&
      formData.shopNumber?.trim() &&
      formData.address?.trim() &&
      formData.landmark?.trim() &&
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

  return (
    <View style={styles.container}>
      {/* <View style={styles.wapperLogoImg}>
        <Image
          source={require('../../assets/Images/signuplogo.png')}
          style={styles.logoImg}
        />
      </View>

      <View style={{ alignItems: 'center' }}>
        <Text
          style={{
            color: 'rgba(141, 75, 205, 1)',
            fontSize: responsiveFontSize(2.7),
            fontWeight: '500',
            marginTop: responsiveHeight(0.8),
            marginBottom: responsiveHeight(2), // Adjust the bottom margin as needed
          }}>
          Create Salon
        </Text>
      </View> */}

      <View>
        <LinearGradient
          colors={['#E194D3', '#273186']}
          start={{ x: 0.65, y: 0.95 }}
          end={{ x: 0.41, y: 0.01 }}
          locations={[0, 1]}
          style={styles.headerGradient}
        >
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}>
              <Image
                source={require('../../assets/Icons/arrowleft.png')}
                style={{
                  height: responsiveHeight(4),
                  width: responsiveWidth(8.8),
                }}
              />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Create Salon</Text>
          </View>
        </LinearGradient>
      </View>

      <ScrollView keyboardShouldPersistTaps="handled">
        <View style={styles.container2}>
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
                    paddingHorizontal: 15,
                    paddingVertical: 10,
                    width: responsiveWidth(80),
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
                value={formData.salonName}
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
            <View>
              <Text style={styles.inputLabel}>Phone Number *</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
                <View
                  style={{ flexDirection: 'row', }}>
                  <PhoneInput
                    ref={phoneInput}
                    defaultValue={value}
                    defaultCode="IN"
                    layout="first"
                    onChangeText={text => {
                      const numericValue = text.replace(/[^0-9]/g, '');
                      setValue(numericValue);
                      handleInputChange('phoneNumber', numericValue);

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
                        }));
                      } else {
                        setValidationErrors(prev => ({
                          ...prev,
                          phoneNumberInvalidLength: '',
                        }));
                      }

                      // Reset OTP related states if phone number changes
                      if (isOtpSent) {
                        setOtpButtonDisabled(false);   // Enable OTP button to resend
                        setIsOtpInputDisabled(true);   // Disable OTP input row
                        setIsOtpSent(false);           // Mark OTP as "not active"
                        setVerifyOtp('');              // Clear OTP input field with empty string
                        setIsOtpVerified(false);       // Reset OTP verified flag
                        setName('OTP');                // Reset button text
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
                    }}
                    containerStyle={{
                      borderColor: validationErrors.phoneNumber
                        ? 'red'
                        : '#EEEBEB',
                      // backgroundColor: 'white',
                      backgroundColor: '#f5f5f5',
                      borderRadius: 10,
                      height: responsiveHeight(6),
                      width: responsiveWidth(57),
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
                      style: {
                        // backgroundColor: 'white',
                        fontSize: responsiveFontSize(1.5),
                        color: 'black',
                        height: responsiveHeight(5.5),
                        width: responsiveWidth(30),
                        borderRadius: 10,
                        paddingVertical: responsiveHeight(1.6),
                      },
                    }}
                  />
                </View>
                <TouchableOpacity
                  onPress={() => {
                    console.log('Button Pressed');
                    Keyboard.dismiss();
                    console.log('Keyboard dismissed');
                    setIsSendingOtp(true); // 🟢 Button click pe turant set karo
                    sendOTP();
                    console.log('OTP function called');
                  }}

                  disabled={otpButtonDisabled || !value || value.length !== 10 || validationErrors.phoneNumberInvalidLength !== ''}
                >
                  <Text
                    style={{
                      backgroundColor: '#dcd6f7',
                      paddingHorizontal: responsiveWidth(3),
                      paddingVertical: responsiveHeight(2),
                      marginTop: responsiveHeight(2),

                      width: responsiveWidth(19),
                      height: responsiveWidth(12),
                      color: 'black',
                      borderRadius: 10,
                      fontSize: 10,
                      textAlign: 'center',
                      opacity: (otpButtonDisabled || !value || value.length !== 10) ? 0.5 : 1,
                    }}>
                    {isSendingOtp ? 'Sending...' : (otpButtonDisabled ? 'Sent' : name || 'OTP')}
                  </Text>
                </TouchableOpacity>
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
                          width: responsiveWidth(58),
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
                        top: '50%',
                        transform: [{ translateY: -0.5 }],
                      }}>
                        <Text style={{
                          color: 'grey',
                          fontSize: responsiveFontSize(1.5),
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
                      paddingHorizontal: responsiveWidth(4),
                      paddingVertical: responsiveHeight(2),
                    
                      width: responsiveWidth(19),
                      height: responsiveWidth(12),
                      borderRadius: 10,
                      justifyContent: 'center',
                      alignItems: 'center',
                      opacity: (!isOtpSent || !verifyOtp || String(verifyOtp).length < 4) ? 0.5 : 1,
                    },
                  ]}>
                    <Text style={{
                      color: 'black',
                      fontSize: 10,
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
                    width: responsiveWidth(80),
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
                    marginLeft: 5,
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
                    // backgroundColor: 'white', 
                    backgroundColor: '#f5f5f5',
                    borderRadius: 10,
                    paddingHorizontal: 15,
                    paddingVertical: 10,
                    width: responsiveWidth(80),
                  },
                ]}
                itemTextStyle={{ color: 'black' }}
                placeholderStyle={{ color: 'grey', fontSize: 14,borderRadius:responsiveWidth(3), }}
                selectedTextStyle={{ color:'black',borderRadius:responsiveWidth(3),}}
                data={states}
                search
                inputSearchStyle={{ color:'black',borderRadius:responsiveWidth(3),}}
                maxHeight={200}
                labelField="label"
                valueField="value"
                placeholder="Enter your state"
                searchPlaceholder="Search..."
                value={selectedState}
                onChange={item => {
                  setSelectedState(item);

                  handleInputChange('state', item.label);
                }}
              />
              {validationErrors.state ? (
                <Text style={{
                  color: 'red',
                  marginTop: 5,
                  // marginLeft: responsiveWidth(-50),
                  fontSize: responsiveFontSize(1.5),
                }}>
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
                    // backgroundColor: 'white',
                    backgroundColor: '#f5f5f5',
                    borderRadius: 10,
                    paddingHorizontal: 15,
                    paddingVertical: 10,
                    width: responsiveWidth(80),
                  },
                ]}
                itemTextStyle={{ color: 'black' }}
                placeholderStyle={{ color: 'grey', fontSize: 14,borderRadius:responsiveWidth(3), }}
                selectedTextStyle={{ color:'black',borderRadius:responsiveWidth(3),}}
                data={cities}
                search
                inputSearchStyle={{ color:'black',borderRadius:responsiveWidth(3),}}
                maxHeight={200}
                labelField="label"
                valueField="value"
                placeholder="Enter your city"
                searchPlaceholder="Search..."
                value={selectedCity}
                dropdownPosition="bottom"
                onChange={item => {
                  setSelectedCity(item);
                  handleInputChange('city', item.label);
                }}
              />
              {validationErrors.city ? (
                <Text
                  style={{
                    color: 'red',
                    marginTop: 5,
                    // marginLeft: responsiveWidth(-50),
                    fontSize: responsiveFontSize(1.5),
                  }}>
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
                    width: responsiveWidth(80),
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
                    marginLeft: 3,
                    fontSize: responsiveFontSize(1.5),
                  }}>
                  {validationErrors.pincode}
                </Text>
              ) : null}
            </View>
            <View>
              <Text style={styles.inputLabel}>Address *</Text>
              <TextInput
                placeholder="Address   *"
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
                    width: responsiveWidth(80),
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
                  marginLeft: 3,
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
                    width: responsiveWidth(80), // Adjust width as needed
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
                  marginLeft: 3,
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
          !isFormComplete() && { opacity: 0.5 }  // reduce opacity if not complete
        ]}>
        <LinearGradient
          colors={['#273186', '#E194D3']}
          start={{ x: 0.1, y: 0.1 }}
          end={{ x: 1, y: 0.5 }}
          style={[styles.UpdateBtn, { position: 'absolute', width: '100%', height: '100%' }, 
          ]}
        />
        <Text style={styles.UpdateText}>
          {isAdding ? 'Continue...' : 'Continue'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default Organization;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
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
    marginTop: responsiveHeight(1),
    marginBottom: responsiveHeight(0.5),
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
  container2: {
    backgroundColor: '#fff',
    marginTop: responsiveHeight(1),
    marginBottom: responsiveHeight(2),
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
    marginLeft: responsiveWidth(2),
    marginTop: responsiveHeight(1),
    marginBottom: responsiveHeight(0.2),
  },
  textInput: {
    height: responsiveHeight(6),
    width: responsiveWidth(80),
    borderWidth: 1,
    // borderColor: 'grey',
    borderRadius: responsiveWidth(3),
    color: 'black',
    marginTop: responsiveHeight(0.5),
    paddingLeft: 25,
    backgroundColor: '#f5f5f5',
    // Removed shadow-related properties
    elevation: 0, // Remove shadow effect on Android
    shadowOpacity: 0, // No shadow opacity
    shadowRadius: 0, // No shadow radius
    shadowOffset: { width: 0, height: 0 }, // No shadow offset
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
    marginRight: responsiveWidth(10), // Optional: add some right margin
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
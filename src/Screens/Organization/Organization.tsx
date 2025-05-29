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

  country: yup
    .string()
    // .matches(/^[a-zA-Z\s]+$/, 'Country can only contain alphabets')
    .required('Country is required'),

  currency: yup
    .string()

    .required('currency is required'),
});

const Organization = ({ navigation }: OrganizationProps) => {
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
  const [otpButtonDisabled, setOtpButtonDisabled] = useState(false);
  const [org, setOrg] = useContext(AuthContext);
  const [isSubmitButtonDisabled, setIsSubmitButtonDisabled] = useState(true);
  const [verifyOtp, setVerifyOtp] = useState<number>();
  const [verificatoinField, setVerificationField] = useState(false);
  const [otp, setOTP] = useState<number>();
  const [name, setName] = useState<string>('OTP');
  const [resendTimer, setResendTimer] = useState<number | null>(null);

  const [isAdding, setIsAdding] = useState(false);
  // State updates for UI changes
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const [isOtpInputDisabled, setIsOtpInputDisabled] = useState(false);
  console.log('isSubmitButtonDisabled:', isSubmitButtonDisabled);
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
    Logo: '',
  });
  const [validationErrors, setValidationErrors] = useState({
    salonName: '',
    phoneNumber: '',
    email: '',
    address: '',
    shopNumber: '',
    landmark: '',
    country: '',
    countryCurrency: '',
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
          text2: 'Customer ID is missing'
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
      // Log the final salon data being sent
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
        text2: error.message || 'Failed to validate salon data'
      });
    } finally {
      setIsAdding(false);
    }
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

        Toast.show({ text1: 'OTP sent successfully', type: 'success' });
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
            <View style={styles.headerContent}>
              <Text style={styles.headerTitle}>Create Salon</Text>
            </View>
          </View>
        </LinearGradient>
      </View>

      <ScrollView>
        <View style={styles.container2}>
          <View style={{ alignItems: 'center' }}>
            <View>
              {/* <Text style={styles.inputupartext}> Salon Name*</Text> */}
              <TextInput
                placeholder="Salon name *"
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
                // onChangeText={text => {
                //   // Filter out any non-alphabet characters
                //   const filteredText = text.replace(/[^A-Za-z\s]/g, '');
                //   handleInputChange('salonName', filteredText);

                //   // Check length and update validation error
                //   if (filteredText.length > 50) {
                //     setValidationErrors(prev => ({
                //       ...prev,
                //       salonName: 'Salon name must be 50 characters'
                //     }));
                //   }
                // }}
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

            <View>
              {/* <Text style={styles.inputupartext}>Email*</Text> */}
              <TextInput
                placeholder="Email *"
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
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 12,
              }}>
              <View
                style={{ flexDirection: 'row', marginTop: responsiveHeight(2) }}>
                <PhoneInput
                  ref={phoneInput}
                  defaultValue={value}
                  defaultCode="IN"
                  layout="first"
                  onChangeText={text => {
                    // Limit to 10 digits and update state
                    const numericValue = text.replace(/[^0-9]/g, '').slice(0, 10);
                    setValue(numericValue);
                    handleInputChange('phoneNumber', numericValue);

                    // Set validation error if more than 10 digits
                    if (text.length > 10) {
                      setValidationErrors(prev => ({
                        ...prev,
                        phoneNumber: 'Phone number must be of 10 digits'
                      }));
                    } else {
                      setValidationErrors(prev => ({
                        ...prev,
                        phoneNumber: ''
                      }));
                    }

                    // Reset verification state if phone number changes
                    if (isOtpVerified) {
                      setIsOtpVerified(false);
                      setIsOtpInputDisabled(false);
                      setIsSubmitButtonDisabled(true);
                      setIsOtpSent(false);
                      setOtpButtonDisabled(false);
                      setVerifyOtp(undefined);
                      setName('OTP');
                    }
                  }}
                  onChangeFormattedText={text => {
                    // Extract only the number part without country code
                    const numberOnly = text.replace(/[^0-9]/g, '').slice(-10);
                    setFormattedValue(numberOnly);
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
                    placeholder: 'Phone number *',
                    placeholderTextColor: 'grey',
                    keyboardType: 'phone-pad',
                    style: {
                      // backgroundColor: 'white',
                      fontSize: responsiveFontSize(1.5),
                      color: 'black',
                      height: responsiveHeight(5.5),
                      width: responsiveWidth(25.5),
                      borderRadius: 10,
                      paddingVertical: responsiveHeight(1.6),
                    },
                  }}
                />
              </View>
              <TouchableOpacity
                onPress={sendOTP}
                disabled={otpButtonDisabled || !value || value.length !== 10}>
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
                  {otpButtonDisabled ? 'Sent' : name || 'OTP'}
                  {/* {name || 'OTP'} */}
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



            {/* Phone number error messages */}
            {/* <Text
              style={{
                color: 'red',
                marginBottom: 5,
                marginTop: 5,
                marginLeft: responsiveWidth(-30),
                fontSize: responsiveFontSize(1.5),
                display: (value && value.length > 10) || validationErrors.phoneNumber ? 'flex' : 'none'
              }}>
              {value && value.length > 10 
                ? 'Phone number must have 10 digits' 
                : validationErrors.phoneNumber}
            </Text> */}
            {/* Verify Phone Section */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                opacity: isOtpSent ? 1 : 0.5,
              }}>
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
                      const numericValue = code.replace(/[^0-9]/g, '');
                      console.log('OTP Input:', numericValue);
                      setVerifyOtp(numericValue ? parseInt(numericValue, 10) : undefined);
                      setVerificationField(false);
                    }}
                    keyboardType="numeric"
                    editable={isOtpSent && !isOtpInputDisabled}
                    value={verifyOtp ? String(verifyOtp) : ''}
                    maxLength={6}
                  />
                  {/* Timer display */}
                  {/* {resendTimer && isOtpSent && ( */}
                  {resendTimer && isOtpSent && !isOtpVerified && (
                    <View style={{
                      position: 'absolute',
                      right: 10,
                      top: '50%',
                      transform: [{ translateY: -10 }],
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
                {verifyOtp && String(otp).trim() !== String(verifyOtp).trim() && verificatoinField && (
                  <Text style={{
                    color: 'red',
                    marginTop: 5,
                    marginLeft: 3,
                    fontSize: responsiveFontSize(1.5),
                  }}>
                    Incorrect OTP, Please try again
                  </Text>
                )}
              </View>

              {/* Verify Button */}
              <TouchableOpacity
                onPress={oTpVerification}
                disabled={!isOtpSent || !verifyOtp || String(verifyOtp).length < 4}>
                <View style={[
                  {
                    backgroundColor: isOtpVerified ? '#58CD64' : '#dcd6f7',
                    paddingHorizontal: responsiveWidth(4),
                    paddingVertical: responsiveHeight(2),
                    marginTop: responsiveHeight(2),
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
            {/* {validationErrors.phoneNumber ? (
              <Text style={{
                color: 'red',
                marginTop: 5,
                marginLeft: responsiveWidth(-50),
                fontSize: responsiveFontSize(1.5),
              }}>
                {validationErrors.phoneNumber}
              </Text>
            ) : null} */}

            <View>
              {/* <Text style={styles.inputupartext}> Shop Number*</Text> */}
              <TextInput
                placeholder="Shop number *"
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
              {/* <Text style={styles.inputupartext}>Road Name, Area, Colony*</Text> */}
              <TextInput
                placeholder="Road name, Area, Colony *"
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

            {/* Country and currency */}
            <View>
              {/* <Text style={styles.inputupartext}>Country*</Text> */}
              <Dropdown
                style={[
                  styles.textInput,
                  {
                    borderColor: validationErrors.country ? 'red' : '#EEEBEB',
                    // backgroundColor: 'white',
                    backgroundColor: '#f5f5f5',
                    borderRadius: 10,
                    paddingHorizontal: 15,
                    paddingVertical: 10,
                    width: responsiveWidth(80),
                  },
                ]}
                itemTextStyle={{ color: 'black' }}
                placeholderStyle={{ color: 'grey', fontSize: 14 }}
                selectedTextStyle={{ color: 'black' }}
                data={countries}
                search
                inputSearchStyle={{ color: 'black' }}
                maxHeight={200}
                labelField="label"
                valueField="value"
                placeholder="Country *"
                searchPlaceholder="Search..."
                value={selectedCountry}
                onChange={item => {
                  setSelectedCountry(item);

                  handleInputChange('country', item.label);
                }}
              />
              {validationErrors.country ? (
                <Text
                  style={{
                    color: 'red',
                    marginTop: 5,
                    // marginLeft: responsiveWidth(0),
                    fontSize: responsiveFontSize(1.5),
                  }}>
                  {validationErrors.country}
                </Text>
              ) : null}
            </View>
            <View>
              {/* <Text style={styles.inputupartext}>currency*</Text> */}
              <Dropdown
                style={[
                  styles.textInput,
                  {
                    borderColor: validationErrors.currency ? 'red' : '#EEEBEB',
                    // backgroundColor: 'white', 
                    backgroundColor: '#f5f5f5',
                    borderRadius: 10,
                    paddingHorizontal: 15,
                    paddingVertical: 10,
                    width: responsiveWidth(80), // Adjust width as needed
                  },
                ]}
                itemTextStyle={{ color: 'black' }}
                placeholderStyle={{ color: 'grey', fontSize: 14 }}
                selectedTextStyle={{ color: 'black' }}
                data={currency}
                search
                inputSearchStyle={{ color: 'black' }}
                maxHeight={200}
                labelField="label"
                valueField="value"
                placeholder="Currency *"
                searchPlaceholder="Search..."
                value={selectedcurrency}
                onChange={item => {
                  setSelectedcurrency(item);

                  handleInputChange('currency', item.label);
                }}
              />
              {validationErrors.currency ? (
                <Text
                  style={{
                    color: 'red',
                    marginTop: 5,
                    // marginLeft: responsiveWidth(-50),
                    fontSize: responsiveFontSize(1.5),
                  }}>
                  {validationErrors.currency}
                </Text>
              ) : null}
            </View>

            <View>
              {/* <Text style={styles.inputupartext}>State*</Text> */}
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
                placeholderStyle={{ color: 'grey', fontSize: 14 }}
                selectedTextStyle={{ color: 'black' }}
                data={states}
                search
                inputSearchStyle={{ color: 'black' }}
                maxHeight={200}
                labelField="label"
                valueField="value"
                placeholder="State *"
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
              {/* <Text style={styles.inputupartext}>City*</Text> */}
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
                placeholderStyle={{ color: 'grey', fontSize: 14 }}
                selectedTextStyle={{ color: 'black' }}
                data={cities}
                search
                inputSearchStyle={{ color: 'black' }}
                maxHeight={200}
                labelField="label"
                valueField="value"
                placeholder="City *"
                searchPlaceholder="Search..."
                value={selectedCity}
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
              {/* <Text style={styles.inputupartext}>Road Name, Area, Colony*</Text> */}
              <TextInput
                placeholder="Road name, Area, Colony *"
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
              {/* <Text style={styles.inputupartext}>Landmark</Text> */}
              <TextInput
                placeholder="Landmark *"
                placeholderTextColor={'grey'}
                style={[
                  styles.textInput,
                  {
                    borderColor: validationErrors.landmark ? 'red' : '#EEEBEB',
                    // backgroundColor: 'white', 
                    backgroundColor: '#f5f5f5',
                    borderRadius: 10, // Rounded corners
                    paddingHorizontal: 15, // Add some horizontal padding
                    paddingVertical: 10, // Add some vertical padding to match the example
                    width: responsiveWidth(80), // Adjust width as needed
                  },
                ]}
                onChangeText={text => {
                  const filteredText = text.replace(/[^A-Za-z0-9\s,.\-/&#'()]/g, '');
                  handleInputChange('landmark', filteredText)
                }}
                value={formData.landmark}
              />
              {validationErrors.landmark ? (
                <Text style={{
                  color: 'red',
                  marginTop: 5,
                  marginLeft: 3,
                  fontSize: responsiveFontSize(1.5),
                }}>
                  {validationErrors.landmark}
                </Text>
              ) : null}
            </View>

            <View>
              <TextInput
                placeholder="Pincode *"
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

            

            <DocumentPickerComponent
              formData={formData}
              setFormData={setFormData}
            />
          </View>
        </View>
      </ScrollView>

      {/* <TouchableOpacity
        onPress={handleSubmit}
        style={[
          styles.UpdateBtn,
        ]}>
        <Text style={styles.UpdateText}>
          {isAdding ? 'Continue...' : 'Continue'}
        </Text>
      </TouchableOpacity> */}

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

export default Organization;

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
    marginTop: responsiveHeight(3),
    marginBottom: responsiveHeight(10),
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
  textInput: {
    height: responsiveHeight(6),
    width: responsiveWidth(90),
    borderWidth: 1,
    // borderColor: 'grey',
    borderRadius: responsiveWidth(3),
    color: 'black',
    marginTop: responsiveHeight(2),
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


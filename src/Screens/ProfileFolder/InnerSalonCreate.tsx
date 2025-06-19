import React, {useContext, useEffect, useState} from 'react';
import Snackbar from 'react-native-snackbar';
import * as yup from 'yup';
import {Dropdown} from 'react-native-element-dropdown';
import {Country, State, City} from 'country-state-city';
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
import {useFocusEffect} from '@react-navigation/native';
import {BackHandler} from 'react-native';
import {Alert} from 'react-native';
import axios from 'axios';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import DocumentPickerComponent from '../DocumentPicker';
import {createOrganization} from '../../Store/Api';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../Navigation/AuthStack';
import headers from '../../Store/Headers';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {AuthContext} from '../Context/authContext';
import Toast from 'react-native-toast-message';

interface OrganizationProps {
  navigation: NativeStackNavigationProp<
    RootStackParamList,
    'CreateOrgnization'
  >;
}

const salonFormSchema = yup.object().shape({
  salonName: yup
    .string()
    .matches(
      /^[A-Za-z0-9]+(\s*[A-Za-z0-9]*)*$/,
      'Only alphabet characters and numbers are allowed',
    )
    .max(30, 'Salon name must be 30 characters')
    .required('Salon name is required'),

  PhoneNumber: yup
    .string()
    .matches(/^(\d{10}|\d{12})$/, 'Contact number must be 10 or 12 digits long')
    .required('Contact number is required'),
  email: yup
    .string()
    .matches(
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
      'Invalid email format',
    )
    .email('Invalid email format')
    .required('Email is required'),
  address: yup.string().required('Address is required'),
  colonyName: yup.string().required('colonyName is required'),
  landmark: yup.string().required('landmark is required'),
  city: yup
    .string()
    .matches(/^[a-zA-Z\s]+$/, 'City contain alphabets')
    .required('City is required'),
  pincode: yup
    .string()
    .matches(/^[0-9]{6}$/, 'Pincode must be 6 digits')
    .required('Pincode is required'),
  state: yup
    .string()
    .required('State is required')
    .matches(/^[a-zA-Z\s]+$/, 'State can only contain alphabets'),
  country: yup
    .string()
    .required('Country is required')
    .matches(/^[a-zA-Z\s]+$/, 'Country can only contain alphabets'),
});

const Organization = ({navigation}: OrganizationProps) => {
  const [selectedCountry, setSelectedCountry] = useState<any>(null);
  const [selectedState, setSelectedState] = useState<any>(null);
  const [selectedCity, setSelectedCity] = useState<any>(null);
  const [countries, setCountries] = useState<any>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isExitModalVisible, setIsExitModalVisible] = useState(false);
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

  const [otpButtonDisabled, setOtpButtonDisabled] = useState(false);
  const [org, setOrg] = useContext(AuthContext);
  const [isSubmitButtonDisabled, setIsSubmitButtonDisabled] = useState(true);
  const [verifyOtp, setVerifyOtp] = useState<number>();
  const [verificatoinField, setVerificatoinField] = useState(false);
  const [otp, setOTP] = useState<number>();
  const [customerIds, setCustomerIds] = useState('');
  const [name, setName] = useState<string>('OTP');
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState<any>({
    customerId: customerIds,
    salonName: '',
    PhoneNumber: '',
    email: '',
    address: '',
    colonyName: '',
    landmark: '',
    country: '',
    pincode: '',
    city: '',
    state: '',
    Logo: '',
  });
  const [vaidationErrors, setValidationErrors] = useState({
    salonName: '',
    PhoneNumber: '',
    email: '',
    address: '',
    colonyName: '',
    landmark: '',
    country: '',
    pincode: '',
    city: '',
    state: '',
  });
  const storeSalonData = async (salonId: any) => {
    try {
      await AsyncStorage.setItem('salonId', salonId);
    } catch (error) {}
  };
  const handleSubmit = async () => {
    try {
      setIsAdding(true);
      await salonFormSchema.validate(formData, {abortEarly: false});
      const res = await createOrganization(formData);

      setOrg(res?.data.data);
      if (res?.data.statusCode === 200) {
        await storeSalonData(res?.data?.data?.salonId);
        navigation.navigate('AddEmployee');
      }
    } catch (error) {
      if (error instanceof yup.ValidationError) {
        const errors: any = {};
        error.inner.forEach((e: any) => {
          if (e.path !== undefined) {
            errors[e.path] = e.message;
          }
        });
        setValidationErrors(errors);
        Toast.show({
          text1: 'Form Validation Error',
          text2: 'Please correct the following issues before submitting:',
          text1Style: {fontSize: 18, color: 'red'},
          text2Style: {fontSize: 11, color: 'red'},
          type: 'error',
          position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
        });
      } else {
        console.error('validation error:', error);
      }
    } finally {
      setIsAdding(false);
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

  const sendOTP = async () => {
    try {
      if (!formData.email) {
        Snackbar.show({
          text: 'Please enter your email first',
          duration: Snackbar.LENGTH_SHORT,
        });
        return;
      }
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      if (!emailRegex.test(formData.email)) {
        Toast.show({
          text1: 'Invalid Email',
          text2: 'Oops! The email address you provided is not valid',
          text1Style: {fontSize: responsiveWidth(4.4), color: 'red'},
          text2Style: {fontSize: responsiveWidth(3.2), color: 'red'},
          type: 'error',
          position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
        });
        setOtpButtonDisabled(true);
        setTimeout(() => {
          setOtpButtonDisabled(false);
          // setName('Otp');
        }, 5000);

        return;
      }
      const validationCode = Math.floor(10000 + Math.random() * 90000);
      setOTP(validationCode);
      const emailObj = {
        salonName: formData.salonName,
        validationCode: validationCode,
        salonEmail: formData.email,
      };
      const response = await axios.post(
        'https://scissor-track-apim-dev.azure-api.net/st-emailService-fnp/salonEmailVerification',
        emailObj,
        {headers},
      );
      setOtpButtonDisabled(true);
      setName(false);
      sendOtpSnackBar();
    } catch (error) {
      console.error('Error sending OTP ', error);
    }
    setVerificatoinField(true);
  };

  const fetchCustomerId = async () => {
    try {
      const customerId = await AsyncStorage.getItem('customerId');
      if (customerId !== null) {
        setCustomerIds(customerId);
      } else {
      }
    } catch (error) {}
  };

  useEffect(() => {
    fetchCustomerId();
  }, []);

  useEffect(() => {
    setFormData({...formData, customerId: customerIds});
  }, [customerIds]);

  const oTpVerification = () => {
    if (otp === verifyOtp) {
      Toast.show({
        text1: 'Verification Successful ',
        text2: 'Your account has been successfully verified.',
        text1Style: {fontSize: responsiveWidth(4.4), color: 'green'},
        text2Style: {fontSize: responsiveWidth(3.5), color: 'green'},
        type: 'success',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
      setIsSubmitButtonDisabled(false);

      setVerificatoinField(false);
    } else {
      Toast.show({
        text1: 'Verification Failed , Please try again !!',
        text1Style: {fontSize: responsiveWidth(4), color: 'red'},
        type: 'error',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
      setTimeout(() => {
        setOtpButtonDisabled(false);
        setName('Resend');
      }, 5000);
    }
  };
  const handleInputChange = (key: any, value: any) => {
    setFormData({...formData, [key]: value});
    if (key === 'email') {
      value = value.toLowerCase();
    }
    if (value.trim() === '') {
      setValidationErrors({
        ...vaidationErrors,
        [key]: 'This field is required',
      });
    } else {
      setValidationErrors({...vaidationErrors, [key]: ''});
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        setIsExitModalVisible(true);
        return true;
      };

      BackHandler.addEventListener('hardwareBackPress', onBackPress);

      return () => {
        BackHandler.removeEventListener('hardwareBackPress', onBackPress);
      };
    }, []),
  );
  const handleExitApp = () => {
    setIsExitModalVisible(false);
    BackHandler.exitApp();
  };

  return (
    <View style={styles.container}>
      <View style={styles.wapperLogoImg}>
        <Image
          source={require('../../assets/Images/signuplogo.png')}
          style={styles.logoImg}
        />
      </View>

      <View style={{alignItems: 'center'}}>
        <Text
          style={{
            color: 'rgba(141, 75, 205, 1)',
            fontSize: responsiveFontSize(2.7),
            fontWeight: '500',
            marginTop: responsiveHeight(0.8),
            marginBottom: responsiveHeight(2), // Adjust the bottom margin as needed
          }}>
          Register New Salon
        </Text>
      </View>

      <ScrollView>
        <View style={styles.container2}>
          <View style={{alignItems: 'center'}}>
            <View>
              <Text style={styles.inputupartext}> Salon Name*</Text>
              <TextInput
                placeholder="Enter Salon Name"
                placeholderTextColor={'grey'}
                style={[
                  styles.textInput,
                  {
                    borderColor: vaidationErrors.salonName ? 'red' : 'white',
                    backgroundColor: '#f5f5f5', // Light grey background
                    borderRadius: 10, // Rounded corners
                    paddingHorizontal: 15, // Add some horizontal padding
                    paddingVertical: 10, // Add some vertical padding to match the example
                    width: responsiveWidth(80), // Adjust width as needed
                  },
                ]}
                onChangeText={text => handleInputChange('salonName', text)}
                value={formData.salonName}
              />
              {vaidationErrors.salonName ? (
                <Text style={{color: 'red', marginBottom: 10, marginLeft: 15}}>
                  {vaidationErrors.salonName}
                </Text>
              ) : null}
            </View>
            <View>
              <Text style={styles.inputupartext}>Phone Number</Text>
              <TextInput
                placeholder="Enter Phone Number"
                placeholderTextColor={'grey'}
                style={[
                  styles.textInput,
                  {
                    borderColor: vaidationErrors.PhoneNumber ? 'red' : 'white',
                    backgroundColor: '#f5f5f5', // Light grey background
                    borderRadius: 10, // Rounded corners
                    paddingHorizontal: 15, // Add some horizontal padding
                    paddingVertical: 10, // Add some vertical padding to match the example
                    width: responsiveWidth(80), // Adjust width as needed
                  },
                ]}
                onChangeText={text => handleInputChange('PhoneNumber', text)}
                value={formData.PhoneNumber}
                keyboardType="numeric"
              />
              {vaidationErrors.PhoneNumber ? (
                <Text
                  style={{
                    color: 'red',
                    marginBottom: 10,
                    marginLeft: responsiveWidth(5),
                  }}>
                  {vaidationErrors.PhoneNumber}
                </Text>
              ) : null}
            </View>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
              }}>
               <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
              }}>
              {/* Email Section */}
              <View>
                <Text style={styles.inputupartext}>Email</Text>
                <TextInput
                  placeholder="Enter Email"
                  placeholderTextColor={'grey'}
                  keyboardType="email-address"
                  style={[
                    styles.textInput,
                    {
                      borderColor: vaidationErrors.email ? 'red' : 'white',
                      backgroundColor: '#f5f5f5', // Light grey background
                      borderRadius: 10, // Rounded corners
                      paddingHorizontal: 15, // Add some horizontal padding
                      paddingVertical: 10, // Add some vertical padding to match the example
                      width: responsiveWidth(80), // Adjust width as needed
                    },
                    {width: responsiveWidth(60)},
                  ]}
                  onChangeText={text => handleInputChange('email', text)}
                  value={formData.email}
                />
                {vaidationErrors.email ? (
                  <Text
                    style={{color: 'red', marginBottom: 10, marginLeft: 15}}>
                    {vaidationErrors.email}
                  </Text>
                ) : null}
              </View>

              {/* OTP Button */}
              <View>
                <TouchableOpacity
                  onPress={sendOTP}
                  disabled={otpButtonDisabled || !formData.email}>
                  <Text
                    style={[
                      {
                        backgroundColor: '#dcd6f7', // Keep the same background color for both enabled and disabled states
                        paddingHorizontal: 25,
                        paddingVertical: 15,
                        marginTop: responsiveHeight(6),
                        color: 'black', // Keep the text color black
                        borderRadius: 10,
                        opacity: 1, // Set opacity to 1 for both enabled and disabled states
                      },
                      otpButtonDisabled ? styles.disabledButton : null, // Add the disabled button style if needed, but without opacity or color changes
                    ]}>
                    {name ? name : 'OTP'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
            </View>

            {/* Verify Email Section */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
              }}>
              <View>
                <Text style={styles.inputupartext}>Verify Email</Text>
                <TextInput
                  placeholder="Enter OTP"
                  placeholderTextColor={'grey'}
                  style={[
                    styles.textInput,
                    {
                      borderColor: vaidationErrors.email ? 'red' : 'white',
                      backgroundColor: '#f5f5f5', // Light grey background
                      borderRadius: 10, // Rounded corners
                      paddingHorizontal: 15, // Add some horizontal padding
                      paddingVertical: 10, // Add some vertical padding to match the example
                      width: responsiveWidth(80), // Adjust width as needed
                    },
                    {width: responsiveWidth(60)},
                  ]}
                  onChangeText={code => setVerifyOtp(parseInt(code))}
                  keyboardType="numeric"
                />
              </View>

              {/* Verify Button */}
              <TouchableOpacity
                onPress={oTpVerification}
                disabled={!formData.email}>
                <Text
                  style={[
                    {
                      backgroundColor: '#dcd6f7',
                      paddingHorizontal: 25,
                      paddingVertical: 15,
                      marginTop: responsiveHeight(6),
                      color: 'black',
                      borderRadius: 10,
                      opacity: !formData.email ? 0.5 : 1, // Adjust opacity when disabled
                    },
                  ]}>
                  Verify
                </Text>
              </TouchableOpacity>
            </View>

            <DocumentPickerComponent
              formData={formData}
              setFormData={setFormData}
            />
            <View>
              <Text style={styles.inputupartext}> Shop Number</Text>
              <TextInput
                placeholder="Enter Shop Number"
                placeholderTextColor={'grey'}
                style={[
                  styles.textInput,
                  {
                    borderColor: vaidationErrors.address ? 'red' : 'white',
                    backgroundColor: '#f5f5f5', // Light grey background
                    borderRadius: 10, // Rounded corners
                    paddingHorizontal: 15, // Add some horizontal padding
                    paddingVertical: 10, // Add some vertical padding to match the example
                    width: responsiveWidth(80), // Adjust width as needed
                  },
                ]}
                keyboardType="numeric"
                onChangeText={text => handleInputChange('address', text)}
                value={formData.address}
              />
              {vaidationErrors.address ? (
                <Text style={{color: 'red', marginBottom: 10, marginLeft: 15}}>
                  {vaidationErrors.address}
                </Text>
              ) : null}
            </View>
            <View>
              <Text style={styles.inputupartext}>Road Name, Area, Colony</Text>
              <TextInput
                placeholder="Enter Road Name, Area, Colony"
                placeholderTextColor={'grey'}
                style={[
                  styles.textInput,
                  {
                    borderColor: vaidationErrors.colonyName ? 'red' : 'white',
                    backgroundColor: '#f5f5f5', // Light grey background
                    borderRadius: 10, // Rounded corners
                    paddingHorizontal: 15, // Add some horizontal padding
                    paddingVertical: 10, // Add some vertical padding to match the example
                    width: responsiveWidth(80), // Adjust width as needed
                  },
                ]}
                onChangeText={text => handleInputChange('colonyName', text)}
                value={formData.colonyName}
              />
              {vaidationErrors.colonyName ? (
                <Text style={{color: 'red', marginBottom: 10, marginLeft: 15}}>
                  {vaidationErrors.colonyName}
                </Text>
              ) : null}
            </View>
            <View>
              <Text style={styles.inputupartext}>Landmark</Text>
              <TextInput
                placeholder="Enter Landmark"
                placeholderTextColor={'grey'}
                style={[
                  styles.textInput,
                  {
                    borderColor: vaidationErrors.landmark ? 'red' : 'white',
                    backgroundColor: '#f5f5f5', // Light grey background
                    borderRadius: 10, // Rounded corners
                    paddingHorizontal: 15, // Add some horizontal padding
                    paddingVertical: 10, // Add some vertical padding to match the example
                    width: responsiveWidth(80), // Adjust width as needed
                  },
                ]}
                onChangeText={text => handleInputChange('landmark', text)}
                value={formData.landmark}
              />
              {vaidationErrors.landmark ? (
                <Text style={{color: 'red', marginBottom: 10, marginLeft: 15}}>
                  {vaidationErrors.landmark}
                </Text>
              ) : null}
            </View>
            <View>
              <Text style={styles.inputupartext}>City</Text>
              <TextInput
                placeholder="Enter City"
                placeholderTextColor={'grey'}
                style={[
                  styles.textInput,
                  {
                    borderColor: vaidationErrors.city ? 'red' : 'white',
                    backgroundColor: '#f5f5f5', // Light grey background
                    borderRadius: 10, // Rounded corners
                    paddingHorizontal: 15, // Add some horizontal padding
                    paddingVertical: 10, // Add some vertical padding to match the example
                    width: responsiveWidth(80), // Adjust width as needed
                  },
                ]}
                onChangeText={text => handleInputChange('city', text)}
                value={formData.city}
              />
              {/* <Dropdown
                  style={[
                    styles.textInput,
                    {
                      borderColor: vaidationErrors.pincode ? 'red' : 'white',
                    },
                    {width: responsiveWidth(39)},
                  ]}
                  itemTextStyle={{color: 'black'}}
                  placeholderStyle={{color: 'grey'}}
                  selectedTextStyle={{color: 'black'}}
                  data={cities}
                  search
                  inputSearchStyle={{color: 'black'}}
                  maxHeight={200}
                  labelField="label"
                  valueField="value"
                  placeholder="City.."
                  searchPlaceholder="Search..."
                  value={selectedCity}
                  onChange={item => {
                    setSelectedCity(item);

                    handleInputChange('city', item.label);
                  }}
                /> */}
              {vaidationErrors.city ? (
                <Text
                  style={{
                    color: 'red',
                    marginBottom: 10,
                    marginLeft: responsiveWidth(3),
                  }}>
                  {vaidationErrors.city}
                </Text>
              ) : null}
            </View>
            <View>
              <Text style={styles.inputupartext}>State</Text>
              <TextInput
                placeholder="Enter State"
                placeholderTextColor={'grey'}
                style={[
                  styles.textInput,
                  {
                    borderColor: vaidationErrors.state ? 'red' : 'white',
                    backgroundColor: '#f5f5f5', // Light grey background
                    borderRadius: 10, // Rounded corners
                    paddingHorizontal: 15, // Add some horizontal padding
                    paddingVertical: 10, // Add some vertical padding to match the example
                    width: responsiveWidth(80), // Adjust width as needed
                  },
                ]}
                onChangeText={text => handleInputChange('state', text)}
                value={formData.state}
              />
              {/* <Dropdown
                style={[
                  styles.textInput,
                  {
                    borderColor: vaidationErrors.country ? 'red' : 'white',
                  },
                ]}
                itemTextStyle={{color: 'black'}}
                placeholderStyle={{color: 'grey'}}
                selectedTextStyle={{color: 'black'}}
                data={states}
                search
                inputSearchStyle={{color: 'black'}}
                maxHeight={200}
                labelField="label"
                valueField="value"
                placeholder="State.."
                searchPlaceholder="Search..."
                value={selectedState}
                onChange={item => {
                  setSelectedState(item);

                  handleInputChange('state', item.label);
                }}
              /> */}
              {vaidationErrors.state ? (
                <Text style={{color: 'red', marginBottom: 10, marginLeft: 15}}>
                  {vaidationErrors.state}
                </Text>
              ) : null}
            </View>
            <View>
              <Text style={styles.inputupartext}>Pincode</Text>
              <TextInput
                placeholder="Enter Pincode"
                placeholderTextColor={'grey'}
                style={[
                  styles.textInput,
                  {
                    borderColor: vaidationErrors.pincode ? 'red' : 'white',
                    backgroundColor: '#f5f5f5', // Light grey background
                    borderRadius: 10, // Rounded corners
                    paddingHorizontal: 15, // Add some horizontal padding
                    paddingVertical: 10, // Add some vertical padding to match the example
                    width: responsiveWidth(80), // Adjust width as needed
                  },
                ]}
                onChangeText={text => handleInputChange('pincode', text)}
                value={formData.pincode}
              />
              {vaidationErrors.pincode ? (
                <Text style={{color: 'red', marginBottom: 10, marginLeft: 8}}>
                  {vaidationErrors.pincode}
                </Text>
              ) : null}
            </View>
            <View>
              <Text style={styles.inputupartext}>Country</Text>
              <TextInput
                placeholder="Enter Country"
                placeholderTextColor={'grey'}
                style={[
                  styles.textInput,
                  {
                    borderColor: vaidationErrors.country ? 'red' : 'white',
                    backgroundColor: '#f5f5f5', // Light grey background
                    borderRadius: 10, // Rounded corners
                    paddingHorizontal: 15, // Add some horizontal padding
                    paddingVertical: 10, // Add some vertical padding to match the example
                    width: responsiveWidth(80), // Adjust width as needed
                  },
                ]}
                onChangeText={text => handleInputChange('country', text)}
                value={formData.country}
              />
              {/* <Dropdown
                style={[
                  styles.textInput,
                  {
                    borderColor: vaidationErrors.country ? 'red' : 'white',
                  },
                ]}
                itemTextStyle={{color: 'black'}}
                placeholderStyle={{color: 'grey'}}
                selectedTextStyle={{color: 'black'}}
                data={countries}
                search
                inputSearchStyle={{color: 'black'}}
                maxHeight={200}
                labelField="label"
                valueField="value"
                placeholder="Country.."
                searchPlaceholder="Search..."
                value={selectedCountry}
                onChange={item => {
                  setSelectedCountry(item);

                  handleInputChange('country', item.label);
                }}
              /> */}
              {vaidationErrors.country ? (
                <Text
                  style={{
                    color: 'red',
                    marginBottom: 10,
                    marginLeft: responsiveWidth(5),
                  }}>
                  {vaidationErrors.country}
                </Text>
              ) : null}
            </View>
          </View>
        </View>
      </ScrollView>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          marginHorizontal: 30,
          marginBottom: 30,
        }}>
        <TouchableOpacity
          style={[styles.UpdateBtn]}
          onPress={() => navigation.navigate('Salon List')}>
          <Text style={styles.UpdateText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleSubmit}
          disabled={isSubmitButtonDisabled || isAdding}
          style={[
            styles.UpdateBtn,
            isSubmitButtonDisabled && styles.disabledButton,
          ]}>
          <Text style={styles.UpdateText}>
            {isAdding ? 'Continue...' : 'Continue'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Custom Exit Modal */}
      <Modal
        isVisible={isExitModalVisible}
        onBackdropPress={() => setIsExitModalVisible(false)}
        backdropOpacity={0.5}
        animationIn="fadeIn"
        animationOut="fadeOut">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalText}>
              Are you sure you want to exit ScissorTrack?
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setIsExitModalVisible(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.deleteButton]}
                onPress={handleExitApp}>
                <Text style={[styles.buttonText, {color: 'white'}]}>Exit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default Organization;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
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
    height: responsiveHeight(5),
    width: responsiveWidth(80),
    borderWidth: 1,
    borderColor: 'white',
    borderRadius: responsiveWidth(3),

    color: 'black',
    marginTop: responsiveHeight(1),
    paddingLeft: 25,
    backgroundColor: 'white',
    // Removed shadow-related properties
    elevation: 0, // Remove shadow effect on Android
    shadowOpacity: 0, // No shadow opacity
    shadowRadius: 0, // No shadow radius
    shadowOffset: {width: 0, height: 0}, // No shadow offset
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
    ...(Platform.OS === 'web' ? {cursor: 'pointer'} : {}), // Apply cursor style only for web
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

  // exit
  modalOverlay: {
    // flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: 'white',
    padding: responsiveWidth(5),
    borderRadius: 10,
    width: responsiveWidth(80),
  },
  modalText: {
    fontSize: responsiveFontSize(1.9),
    color: '#666',
    marginBottom: responsiveHeight(3),
    textAlign: 'center',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: responsiveHeight(1),
  },
  modalButton: {
    paddingVertical: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(8),
    borderRadius: 5,
    minWidth: responsiveWidth(25),
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  cancelButtonText:{
    color: '#9D9D9D',
  },
  deleteButton: {
    backgroundColor: '#8D4BCD',
  },
});

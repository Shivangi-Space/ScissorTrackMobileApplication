// import React, { useContext, useEffect, useRef, useState } from 'react';
// import {
//   Image,
//   ScrollView,
//   StyleSheet,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   View,
//   Platform,
// } from 'react-native';
// import { useNavigation, useRoute } from '@react-navigation/native';
// import * as yup from 'yup';
// import { Dropdown } from 'react-native-element-dropdown';
// import PhoneInput from 'react-native-phone-number-input';
// import { Country, State, City } from 'country-state-city';
// import {
//   responsiveHeight,
//   responsiveWidth,
//   responsiveFontSize,
// } from 'react-native-responsive-dimensions';
// import { getSingleSalon, updateSalon } from '../../Store/Api';
// import Toast from 'react-native-toast-message';
// import LinearGradient from 'react-native-linear-gradient';

// type SalonData = {
//   salonName: string;
//   phoneNumber: string;
//   email: string;
//   country: string;
//   state: string;
//   city: string;
//   landmark: string;
//   shopNumber: string;
//   pincode: string;
//   address: string;
//   Logo: string | null;
//   currency: string;
//   customerId: string;
//   salonType: string;
//   countryCurrency?: string;
//   salonId?: string;
// };

// const salonFormSchema = yup.object().shape({
//   salonName: yup
//     .string()
//     .matches(
//       /^[A-Za-z0-9\s!@#$%^&*()_+.,'"\/\\-]{1,50}$/,
//       'Salon name can contain letters, numbers, and special characters',
//     )
//     .max(50, 'Salon name must be 50 characters')
//     .required('This field is required'),
//   phoneNumber: yup
//     .string()
//     .matches(/^(\d{10}|\d{12})$/, 'Phone number must be 10 or 12 digits long')
//     .required('Contact number is required'),
//   email: yup.string().required('Email is required'),
//   address: yup.string().required('Address is required'),
//   shopNumber: yup
//     .string()
//     .matches(/^\d{1,5}$/, 'Shop number must contain up to 5 digits')
//     .required('Shop number is required'),
//   landmark: yup
//     .string()
//     .matches(
//       /^[A-Za-z0-9\s,.-/&#'()]+$/,
//       'Only letters, numbers, and common symbols (,./-&#\'()) are allowed',
//     )
//     .required('Landmark is required'),
//   city: yup.string().required('City is required'),
//   pincode: yup
//     .string()
//     .matches(/^[0-9]{6}$/, 'Pincode must be 6 digits')
//     .required('Pincode is required'),
//   state: yup.string().required('State is required'),
//   country: yup.string().required('Country is required'),
//   currency: yup.string().required('Currency is required'),
// });

// const UpdateSalon = () => {
//   const navigation = useNavigation();
//   const route = useRoute();
//   const { salonId, customerId } = route.params as { salonId: string; customerId: string };
  
//   const [salonData, setSalonData] = useState<SalonData | null>(null);
//   const [selectedCountry, setSelectedCountry] = useState<any>(null);
//   const [selectedCurrency, setSelectedCurrency] = useState<any>(null);
//   const [selectedState, setSelectedState] = useState<any>(null);
//   const [selectedCity, setSelectedCity] = useState<any>(null);
//   const [countries, setCountries] = useState<any>([]);
//   const [loading, setLoading] = useState<boolean>(true);
//   const phoneInput = useRef<PhoneInput>(null);

//   useEffect(() => {
//     const fetchSalonData = async () => {
//       try {
//         const response = await getSingleSalon(customerId, salonId);
//         if (response && response.data) {
//           setSalonData(response.data);
//           // Set initial values for dropdowns
//           const country = countries.find((c: any) => c.label === response.data.country);
//           setSelectedCountry(country);
//           // Similarly set state and city
//         }
//       } catch (error) {
//         console.error('Error fetching salon data:', error);
//         Toast.show({
//           type: 'error',
//           text1: 'Error',
//           text2: 'Failed to fetch salon data',
//         });
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchSalonData();
//   }, [customerId, salonId]);

//   // Rest of the code similar to Organization.tsx including:
//   // - Country, state, city handling
//   // - Form validation
//   // - Update handling
//   // - Styles

//   return (
//     // UI similar to Organization.tsx but with pre-filled values from salonData
//   );
// };

// export default UpdateSalon;
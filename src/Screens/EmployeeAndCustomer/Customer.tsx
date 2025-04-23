/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable react-hooks/exhaustive-deps */
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Image,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { Avatar } from '@rneui/themed';
import React, { useContext } from 'react';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import Edit from 'react-native-vector-icons/Ionicons';
import Delete from 'react-native-vector-icons/MaterialCommunityIcons';
import { useState, useEffect, useRef } from 'react';
import { Dropdown } from 'react-native-element-dropdown';
import {
  createClient,
  getAllClientList,
  updateClient,
  deleteClient,
  getSingleClient,
  getAllServiceList
} from '../../Store/Api';
import { ActivityIndicator } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import * as yup from 'yup';
import Modal from 'react-native-modal';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthContext } from '../Context/authContext';
import Toast from 'react-native-toast-message';
import Cross from 'react-native-vector-icons/AntDesign';
import { useNavigation } from '@react-navigation/native';
import { useFocusEffect } from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { NavigationProp } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/AntDesign';
import moment from 'moment';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { useInitialData } from '../useInitialData';

const data = [
  { label: 'Male', value: 'Male' },
  { label: 'Female', value: 'Female' },
  { label: 'Other', value: 'Other' },
];

const color = [
  '#2C3E50',
  '#34495E',
  '#1F618D',
  '#512E5F',
  '#4A235A',
  '#5D6D7E',
  '#6C3483',
  '#273746',
  '#884EA0',
  '#1A237E',
];

interface CustomerProps {
  navigation: NavigationProp<any>;
}

interface ClientFormData {
  customerId: string | null;
  salonId: any;
  clientName: string;
  clientPhoneNumber: string;
  clientDateofBirth: string;
  clientEmail: string;
  clientGender: string;
  // services: string[]; 
  services: {
    serviceId: string;
    avgProcessingTime: string;
    serviceName: string;
    serviceAmount: number;
  }[];
}


const Customer = ({ }: CustomerProps) => {
  const [clientId, setClientId] = useState<any>('');
  const [allList, setAllList] = useState([]);
  const [filteredCustomer, setFilteredCustomer] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [isModalVisible, setModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteData, setDeleteData] = useState({});
  const [isLoading, setLoading] = useState(true);
  const [value, setValue] = useState(null);
  const [salonId, setSalonId] = useState<string | null>('');
  // const [customerId, setcustomerId] = useState<string | null>('');
  const [addModalVisible, setAddModalVisible] = useState(false);
  let customerIdw: any;
  let salonIds: any;
  const [org, setOrg]: any = useContext(AuthContext);
  // const [idSalon, setIdSalon] = useState<any>();
  const [isAdding, setIsAdding] = useState(false);
  const [services, setServices] = useState([]);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [date, setDate] = useState(new Date());
  const [selectedDOB, setSelectedDOB] = useState('');
  // Added
  const [servicesList, setServicesList] = useState([]);
  const [selectedServices, setSelectedServices] = useState([]);
  const [selectedServiceNames, setSelectedServiceNames] = useState<string[]>([]);

  const { customerIds: customerId, salonId: idSalon, isLoading: isInitialDataLoading } = useInitialData(); // Use the hook

  const [open, setOpen] = useState(false);
  const [openUpdate, setOpenUpdate] = useState(false);
  // useEffect(() => {
  //   if (org) {
  //     setIdSalon(org.salonId);
  //   }
  // }, [org]);
  const [client, setClient] = useState<any>({
    customerId: customerId,
    salonId: idSalon,
    clientName: '',
    clientPhoneNumber: '',
    clientDateofBirth: '',
    clientEmail: '',
    clientGender: '',
    services: [], // Add this line
  });
  const [updateServiceFormData, setUpdateServiceFormData] = useState({
    customerId: customerId,
    salonId: idSalon,
    clientName: '',
    client: clientId,
    clientPhoneNumber: '',
    clientDateofBirth: '',
    clientEmail: '',
    clientGender: '',
  });
  const [validationErrors, setValidationErrors] = useState({
    customerId: customerId,
    salonId: idSalon,
    clientName: '',
    clientPhoneNumber: '',
    clientDateofBirth: '',
    clientEmail: '',
    clientGender: '',
  });
  const resetForm = () => {
    setClient({
      customerId: customerId, // Ensure IDs are set when resetting
      salonId: idSalon,
      clientName: '',
      clientEmail: '',
      clientPhoneNumber: '',
      clientDateofBirth: '',
      clientGender: '',
      services: [],
    });
    setSelectedServices([]);
    setSelectedServiceNames([]);
    setValidationErrors({});
    setDate(new Date());
  };

  // useFocusEffect(
  //   React.useCallback(() => {
  //     if (customerId && idSalon) {
  //       getList(customerId, idSalon);
  //     }
  //   }, [customerId, idSalon]),
  // );
  useFocusEffect(
    React.useCallback(() => {
      // Only fetch list if initial data (IDs) is loaded and available
      if (!isInitialDataLoading && customerId && idSalon) {
        getList(customerId, idSalon);
      }
    }, [customerId, idSalon, isInitialDataLoading]), // Add isInitialDataLoading dependency
  );
  
  const getList = async (customerId: any, idSalon: any) => {
    try {
      setLoading(true);
      const response = await getAllClientList(customerId, idSalon);
      if (response?.data && response?.data.length > 0) {
        setAllList(response?.data);
        setFilteredCustomer(response.data);
      }
      else {
        setAllList([]);
        setFilteredCustomer([]);
     }
      // if (response?.data.length > 0) {
      //   setFilteredCustomer(response?.data);
      // }
    } catch (error: any) {
      console.log('error', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (customerId && idSalon) {
      getList(customerId, idSalon);
    }
  }, [customerId, idSalon]);
  const getSalonIdFromLocalStorage = async () => {
    try {
      customerIdw = await AsyncStorage.getItem('customerId');
      salonIds = await AsyncStorage.getItem('salonId');
      setSalonId(idSalon);
      setcustomerId(customerIdw);
    } catch (err) {
      console.log(err);
    }
  };
  useEffect(() => {
    getSalonIdFromLocalStorage();
  }, []);
  useEffect(() => {
    setClient({
      ...client,
      customerId: customerId,
      salonId: idSalon,
    });
  }, [customerId, idSalon]);
  const toggle = () => {
    if (addModalVisible) {
      resetForm(); // Reset form when closing
    }
    setAddModalVisible(!addModalVisible);
    setClient({
      customerId: customerId,
      salonId: idSalon,
      clientName: '',
      clientPhoneNumber: '',
      clientDateofBirth: '',
      clientEmail: '',
      clientGender: '',
      services: [], // Add this line
    });
    setValidationErrors({
      customerId: '',
      salonId: '',
      clientName: '',
      clientPhoneNumber: '',
      clientDateofBirth: '',
      clientEmail: '',
      clientGender: '',
    });
  };

  // Add a function to fetch services
  useEffect(() => {
    const fetchServices = async () => {
      try {
        if (customerId && idSalon) {
          const response = await getAllServiceList(customerId, idSalon);
          if (response && response.data) {
            // Transform the data for dropdown
            const formattedServices = response.data.map((service: any) => ({
              label: service.serviceName,
              value: service.serviceId,
              avgProcessingTime: service.avgProcessingTime,
              serviceAmount: service.serviceAmount,
              serviceName: service.serviceName
            }));
            setServicesList(formattedServices);
          }
        }
      } catch (error) {
        console.error('Error fetching services:', error);
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Failed to fetch services'
        });
      }
    };

    fetchServices();
  }, [customerId, idSalon]);



  const handleInputChange = (key: any, value: any) => {
    if (key === 'clientEmail') {
      value = value.toLowerCase();
    }
    if (key === 'clientGender') {
      setClient({ ...client, [key]: value });
    } else {
      setClient({ ...client, [key]: value });
      setValidationErrors({ ...validationErrors, [key]: '' });
    }
  };
  const handleUpdateInputChange = (key: any, value: any) => {
    if (key === 'clientEmail') {
      value = value.toLowerCase();
    }
    if (key === 'clientGender') {
      setUpdateServiceFormData({ ...updateServiceFormData, [key]: value });
    } else {
      setUpdateServiceFormData({ ...updateServiceFormData, [key]: value });
      setValidationErrors({ ...validationErrors, [key]: '' });
    }
  };
  const debounce = (func: any, wait: any) => {
    let timeout: any;
    return function (...args: any) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  };
  const handleSubmit = async () => {
    try {
      setIsAdding(true);
      await clientFormSchema.validate(client, { abortEarly: false });

      // Get current date in DD/MM/YYYY format
      const currentDate = new Date();
      const day = String(currentDate.getDate()).padStart(2, '0');
      const month = String(currentDate.getMonth() + 1).padStart(2, '0');
      const year = currentDate.getFullYear();
      const formattedCreationDate = `${day}/${month}/${year}`;

      // Format DOB from YYYY-MM-DD to DD/MM/YYYY
      let formattedDOB = '';
      if (client.clientDateofBirth) {
        const [yyyy, mm, dd] = client.clientDateofBirth.split('-');
        formattedDOB = `${dd}/${mm}/${yyyy}`;
      }

      const submitData = {
        customerId: customerId,
        salonId: idSalon,
        clientName: client.clientName,
        clientEmail: client.clientEmail || '',
        clientPhoneNumber: client.clientPhoneNumber,
        clientGender: client.clientGender || '',
        clientDOB: formattedDOB || '',
        clientStatus: 'active',
        dateCreated: formattedCreationDate, // Add current date
        services: client.services.map(service => ({
          serviceId: service.serviceId,
          avgProcessingTime: service.avgProcessingTime,
          serviceName: service.serviceName,
          serviceAmount: service.serviceAmount
        }))
      };

      console.log('Customer Creation Structure:', JSON.stringify(submitData, null, 2));

      //  // Send submitData instead of client
      //  const response = await createClient(submitData);

      // Create the payload
      const payload = {
        customerId: customerId,
        salonId: idSalon,
        clientName: client.clientName,
        clientPhoneNumber: client.clientPhoneNumber,
        clientEmail: client.clientEmail,
        clientGender: client.clientGender,
        clientDOB: client.clientDateofBirth,
        services: client.services // This will contain the array of selected service IDs
      };

      const response = await createClient(payload);

      if (response && response?.data) {
        await getList(customerId, idSalon);
        toggle();
        setClient({
          customerId: customerId,
          salonId: idSalon,
          clientName: '',
          clientPhoneNumber: '',
          clientDateofBirth: '',
          clientEmail: '',
          clientGender: '',
        });
        Toast.show({
          text1: 'Customer created successfully',
          text1Style: { fontSize: 16 },
          type: 'success',
          position: 'top',
          visibilityTime: 5000,
        });
        resetForm(); // Reset form after successful submission
        setAddModalVisible(false);
        await getList(customerId, idSalon);
      }
    } catch (error) {
      if (error instanceof yup.ValidationError) {
        const errors: any = {};
        error.inner.forEach((e: any) => {
          errors[e.path] = e.message;
        });
        setValidationErrors(errors);
        // Toast.show({
        //   text1: 'Form Validation Error',
        //   text2: 'Please correct the following issues before submitting:',
        //   text1Style: { fontSize: 18, color: 'red' },
        //   text2Style: { fontSize: 11, color: 'red' },
        //   type: 'error',
        //   position: 'top',
        //   visibilityTime: 5000,
        // });
      } else {
        console.error('validation error:', error);
      }
    } finally {
      setIsAdding(false);
    }
  };
  const debouncedHandleSubmit = debounce(handleSubmit, 1000);
  const handleUpdate = async () => {
    try {
      setIsAdding(true);
      await clientFormSchema.validate(updateServiceFormData, {
        abortEarly: false,
      });
      await updateClient(updateServiceFormData);
      await getList(customerId, idSalon);
      setModalVisible(false);
      setClient({
        customerId: customerId,
        salonId: idSalon,
        clientName: '',
        clientPhoneNumber: '',
        clientEmail: '',
        clientGender: '',
      });
      Toast.show({
        text1: 'Customer Updated Succesfully ',
        text1Style: { fontSize: 16 },
        type: 'info',
        position: 'top',
        visibilityTime: 5000,
      });
    } catch (error) {
      if (error instanceof yup.ValidationError) {
        const errors: any = {};
        error.inner.forEach((e: any) => {
          if (e.path) {
            errors[e.path] = e.message;
          }
        });
        setValidationErrors(errors);
        // Toast.show({
        //   text1: 'Form Validation Error',
        //   text2: 'Please correct the following issues before submitting:',
        //   text1Style: { fontSize: 18, color: 'red' },
        //   text2Style: { fontSize: 11, color: 'red' },
        //   type: 'error',
        //   position: 'top',
        //   visibilityTime: 5000,
        // });
      } else {
        console.error('validation error:', error);
      }
    } finally {
      setIsAdding(false);
    }
  };

  const debouncedUpdateButton = debounce(handleUpdate, 1000);

  const handleDeletService = async () => {
    try {
      await deleteClient(deleteData);

      const updatedList = filteredCustomer.filter(
        item => item.clientId !== deleteData.clientId,
      );
      setFilteredCustomer(updatedList);
      setDeleteModalVisible(false);
      Toast.show({
        text1: 'Customer deleted succesfully ',
        text1Style: { fontSize: 16 },
        type: 'error',
        position: 'top',
        visibilityTime: 5000,
      });
    } catch (error) {
      console.log(error);
    }
  };
  const debouncedHandleDelete = debounce(handleDeletService, 1000);
  const singleClientData = async (clientId: any) => {
    const res = await getSingleClientData(customerId, idSalon, clientId);
    setClientId(res.data.clientId);
    setUpdateServiceFormData(res.data);
  };
  const scrollViewRef = useRef(null);
  const getColor = (index: any) => {
    const colorIndex = index % color.length;
    return color[colorIndex];
  };
  const toggleModal = (data: any) => {
    singleClientData(data.clientId);
    setClient(data);
    setModalVisible(!addModalVisible);
    setValidationErrors({
      customerId: customerId,
      salonId: idSalon,
      clientName: '',
      clientPhoneNumber: '',
      clientDateofBirth: '',
      clientEmail: '',
      clientGender: '',
    });
    setValue(data.clientGender);
  };
  const deleteServicePopUp = async (data: any) => {
    setDeleteModalVisible(true);
    const obj = {
      customerId: data.customerId,
      salonId: data.salonId,
      clientId: data.clientId,
      clientStatus: 'Inactive',
    };
    setDeleteData(obj);
  };
  const handleSearch = (text: any) => {
    setSearchText(text);
    const filteredList = allList.filter(
      (client: any) =>
        // client.clientName &&
        // client.clientName.toLowerCase().includes(text.toLowerCase()),
        (client.clientName &&
          client.clientName.toLowerCase().includes(text.toLowerCase())) ||
        (client.clientPhoneNumber &&
          client.clientPhoneNumber.includes(text))
    );
    if (filteredCustomer.length !== null) {
      setFilteredCustomer(filteredList);
    }
  };
  const clientFormSchema = yup.object().shape({
    clientName: yup
      .string()
      .matches(
        /^[A-Za-z]+(\s*[A-Za-z]*)*$/,
        'Only alphabet characters are allowed with space between names',
      )
      .max(25, 'Customer name must be 25 characters')
      .required('This field is required'),
    clientEmail: yup
      .string()
      .matches(
        /^[a-zA-Z0-9._%+-]+@(gmail\.com|yahoo\.com|org)$/i,
        'Invalid email format',
      )
      .email('Invalid email format')
      .nullable()
      .transform((curr, orig) => (orig === '' ? null : curr)),
    clientPhoneNumber: yup
      .string()
      .matches(
        /^[0-9]{10}$/,
        'Contact number must be 10 digits',
      )
      .nullable()
      .transform((curr, orig) => (orig === '' ? null : curr))
      .required('This field is required'),

    services: yup.array().of(yup.string()), // Add this line
  });

  const [active, setActive] = useState([]);

  const activeData = (allList: any) => {
    const res = allList.filter((e: any) => {
      return e.clientStatus === 'active';
    });
    setActive(res);
  };
  useEffect(() => {
    activeData(allList);
  }, [allList]);

  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  // const handleDateChange = (selectedDate: Date) => {
  //   setOpen(false);
  //   setDate(selectedDate);
  //   const formattedDate = selectedDate.toISOString().split('T')[0];
  //   handleInputChange('clientDateofBirth', formattedDate);
  // };

  const handleDateChange = (event: any, selectedDate: Date | undefined) => {
    setOpen(false);
    if (selectedDate) {
      setDate(selectedDate);
      const formattedDate = moment(selectedDate).format('YYYY-MM-DD');
      handleInputChange('clientDateofBirth', formattedDate);
    }
  };

  const handleUpdateDateChange = (selectedDate: Date) => {
    setOpenUpdate(false);
    setDate(selectedDate);
    const formattedDate = selectedDate.toISOString().split('T')[0];
    handleUpdateInputChange('clientDateofBirth', formattedDate);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}>
          <Image
            source={require('../../assets/Icons/arrowleft.png')}
            style={{
              height: responsiveHeight(4),
              width: responsiveWidth(8),
            }}
          />
        </TouchableOpacity>
        <Text style={styles.title}>Customer</Text>
      </View>
      <View
        style={{
          top: responsiveHeight(1),
          height: responsiveHeight(9),
        }}>
        {/* <View style={styles.searchInput}>
          <TextInput
            style={styles.textInput}
            placeholder="Search"
            placeholderTextColor={'grey'}
            onChangeText={handleSearch}
            value={searchText}
          />
        </View> */}
        {/* Search bar */}
        <View style={styles.FirstFlex}>
          <View style={styles.searchInput}>
            <Image
              source={require('../../assets/Icons/search-icon.png')}
              style={styles.searchImg}
            />
            <TextInput
              style={styles.textInput}
              placeholder="Search by name or mobile number"
              placeholderTextColor={'grey'}
              onChangeText={handleSearch}
              value={searchText}
            />
          </View>
        </View>

      </View>

      {filteredCustomer.length > 0 ? (
        <ScrollView>
          {filteredCustomer.map((value: any, index: any) => {
            return (
              <View>
                {value.clientStatus && value.clientStatus === 'active' ? (
                  <TouchableOpacity
                    key={index}
                    style={styles.listItem}
                    onPress={() =>
                      navigation.navigate('SingleCustomer', { client: value })
                    }>
                    <View style={styles.avatarContainer}>
                      {/* <Avatar
                        size={30}
                        rounded
                        title={
                          value.clientName
                            ? value.clientName
                              .split(' ')
                              .map(word => word.charAt(0))
                              .join('')
                            : '--'
                        }
                        containerStyle={{
                          backgroundColor: 'rgba(141, 75, 205, 1)',
                        }}
                      /> */}
                      <View
                        style={{
                          marginLeft: responsiveWidth(3),
                          justifyContent: 'center',
                          alignItems: 'center',
                          backgroundColor: '#F4F6F8',
                          borderRadius: 60,
                          width: 40,
                          height: 40,
                        }}>
                        <Image
                          source={
                            value?.clientGender === 'Female'
                              ? require('../../assets/Icons/femaleAvatar.png')
                              : value?.clientGender === 'Male'
                                ? require('../../assets/Icons/maleAvatar.png')
                                : require('../../assets/Icons/userAvatar.png')
                          }
                          style={{
                            height: 30,
                            width: 30,
                            borderRadius: 50,
                          }}
                        />
                      </View>
                      <View style={styles.textContainer}>
                        <Text style={styles.clientName}>
                          {value.clientName
                            ? value.clientName.charAt(0).toUpperCase() + value.clientName.slice(1)
                            : '---'}
                        </Text>
                        <Text style={styles.clientPhone}>
                          {value.clientPhoneNumber
                            ? value.clientPhoneNumber
                            : '---'}
                        </Text>
                      </View>
                    </View>
                    <Image
                      source={require('../../assets/Icons/arrowright.png')}
                      style={{
                        height: responsiveHeight(3),
                        width: responsiveWidth(6),
                        marginRight: responsiveWidth(3),
                      }}
                    />
                  </TouchableOpacity>
                ) : (
                  ''
                )}
              </View>
            );
          })}
        </ScrollView>
      ) : isLoading ? (
        <View
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            height: responsiveHeight(70),
            paddingHorizontal: responsiveWidth(5),
          }}>
          <ActivityIndicator size="large" color="#7D3C98" />
          <Text
            style={{
              color: '#7D3C98',
              fontSize: responsiveFontSize(1.6),
              fontWeight: '500',
              marginTop: responsiveHeight(2),
            }}>
            Loading customers...
          </Text>
        </View>
      ) : (
        // <View
        //   style={{
        //     justifyContent: 'center',
        //     alignItems: 'center',
        //     top: responsiveHeight(20),
        //   }}>
        //   <View
        //     style={{
        //       justifyContent: 'center',
        //       alignItems: 'center',
        //     }}>
        //     <Image
        //       source={require('../../assets/Images/MaskGroup.png')}
        //       style={{
        //         height: responsiveHeight(20),
        //         width: responsiveWidth(43),
        //       }}
        //     />
        //     <Text
        //       style={{
        //         color: '#000',
        //         fontSize: 15,
        //         fontWeight: '500',
        //       }}>
        //       No Customer added yet
        //     </Text>
        //     <Text
        //       style={{
        //         color: 'grey',
        //         top: 4,
        //         textAlign: 'center',
        //       }}>
        //       Looks like you haven't added any customers yet.
        //       {'\n'} Tap '+' to create customer!{' '}

        //     </Text>
        //   </View>
        // </View>
        <View
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            top: responsiveHeight(20),
          }}>
          <View
            style={{
              justifyContent: 'center',
              alignItems: 'center',
            }}>
            {searchText ? (
              // Show this when no search results found
              <Text
                style={{
                  color: '#000',
                  fontSize: responsiveFontSize(2),
                  fontWeight: '500',
                  textAlign: 'center',
                  marginTop: responsiveHeight(12),
                }}>
                No customer found
              </Text>
            ) : (
              // Show original UI when no customers added
              <>
                <Image
                  source={require('../../assets/Images/MaskGroup.png')}
                  style={{
                    height: responsiveHeight(20),
                    width: responsiveWidth(43),
                  }}
                />
                <Text
                  style={{
                    color: '#000',
                    fontSize: 15,
                    fontWeight: '500',
                  }}>
                  No Customer added yet
                </Text>
                <Text
                  style={{
                    color: 'grey',
                    top: 4,
                    textAlign: 'center',
                  }}>
                  Looks like you haven't added any customers yet.
                  {'\n'} Tap '+' to create customer!{' '}
                </Text>
              </>
            )}
          </View>
        </View>
      )}
      <Modal isVisible={addModalVisible}
        useNativeDriver={true}
        hideModalContentWhileAnimating={true}  // Add this line
        animationInTiming={300}  // Add this line
        animationOutTiming={300}>
        <KeyboardAvoidingView>
          <ScrollView
            ref={scrollViewRef}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled">
            <View style={[styles.AddServiceBox]}>
              <Text style={styles.InputHeading}>Add Customer </Text>
              <TextInput
                //  style={
                //   styles.input}
                style={[
                  styles.input,
                  { borderColor: validationErrors.clientName ? 'red' : 'white' },
                ]}
                placeholder="Customer name *"
                placeholderTextColor={'grey'}
                onChangeText={text => handleInputChange('clientName', text)}
                value={client.clientName}
              />
              {validationErrors.clientName ? (
                <Text style={{
                  color: 'red',
                  fontSize: 10,
                  marginLeft: responsiveWidth(6),
                  marginTop: 4,
                }}>
                  {validationErrors.clientName}
                </Text>
              ) : null}
              <View>
                {/* <Text style={styles.InputHeading}>E-mail</Text> */}
                <TextInput
                  style={[
                    styles.input,
                    {
                      borderColor: validationErrors.clientEmail
                        ? 'red'
                        : 'white',
                    },
                  ]}
                  placeholder="Email"
                  placeholderTextColor={'grey'}
                  keyboardType="email-address"
                  onChangeText={text => handleInputChange('clientEmail', text)}
                  value={client.clientEmail}
                />
              </View>
              {validationErrors.clientEmail ? (
                <Text style={{
                  color: 'red',
                  fontSize: 10,
                  marginLeft: responsiveWidth(6),
                  marginTop: 4,
                }}>
                  {validationErrors.clientEmail}
                </Text>
              ) : null}
              <View>
                {/* <Text style={styles.InputHeading}>Mobile Number*</Text> */}
                <TextInput
                  style={[
                    styles.input,
                    {
                      borderColor: validationErrors.clientPhoneNumber
                        ? 'red'
                        : 'white',
                    },
                  ]}
                  placeholder="Mobile number *"
                  placeholderTextColor={'grey'}
                  keyboardType="numeric"
                  onChangeText={text =>
                    handleInputChange('clientPhoneNumber', text)
                  }
                  value={client.clientPhoneNumber}
                />
              </View>
              {validationErrors.clientPhoneNumber ? (
                <Text style={{
                  color: 'red',
                  fontSize: 10,
                  marginLeft: responsiveWidth(6),
                  marginTop: 4,
                }}>
                  {validationErrors.clientPhoneNumber}
                </Text>
              ) : null}

              {/* <View>
                <TouchableOpacity
                  onPress={() => setOpen(true)}
                  style={[
                    styles.input,
                    {
                      borderColor: validationErrors.clientDateofBirth ? 'red' : 'white',
                      justifyContent: 'center',
                      paddingLeft: 25,
                      fontSize: responsiveFontSize(1.5),
                    },
                  ]}>
                  <Text style={{
                    color: client.clientDateofBirth ? 'black' : 'grey',
                    fontSize: responsiveFontSize(1.5),
                  }}>
                    {client.clientDateofBirth || 'Date of birth'}
                  </Text>
                </TouchableOpacity>
                {open && (
                  <DateTimePicker
                    value={date}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={(event, selectedDate) => {
                      setOpen(false);
                      if (selectedDate) {
                        setDate(selectedDate);
                        const formattedDate = selectedDate.toISOString().split('T')[0];
                        handleInputChange('clientDateofBirth', formattedDate);
                      }
                    }}
                    maximumDate={new Date()}
                  />
                )}
              </View> */}
              <View style={{ position: 'relative', zIndex: 999 }}>
                <TouchableOpacity
                  onPress={() => setOpen(true)}
                  style={[
                    styles.inputss2,
                    {
                      borderColor: validationErrors.clientDateofBirth ? 'red' : 'white',
                      justifyContent: 'space-between',
                      paddingLeft: 25,
                      fontSize: responsiveFontSize(1.5),
                    },
                  ]}>
                  <Text
                    style={{
                      color: client.clientDateofBirth ? 'black' : 'grey',
                      fontSize: responsiveFontSize(1.5),
                    }}>
                    {client.clientDateofBirth
                      ? moment(client.clientDateofBirth, 'YYYY-MM-DD').format('DD/MM/YYYY')
                      : 'Date of birth'}
                  </Text>

                  {/* Optional: Add calendar icon */}
                  <Image
                    source={require('../../assets/Icons/inputfieldCalendar.png')}
                    style={styles.calendarIcon}
                  />
                </TouchableOpacity>

                {open && (
                  <DateTimePicker
                    value={date || new Date()}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={(event, selectedDate) => {
                      const { type } = event;
                      setOpen(false);

                      if (type === "set" && selectedDate) { // User clicked "OK"
                        setDate(selectedDate);
                        const formattedDate = selectedDate.toISOString().split('T')[0];
                        handleInputChange('clientDateofBirth', formattedDate);
                      }
                      // If type === "dismissed", user clicked cancel, do nothing
                    }}
                    maximumDate={new Date()}
                  />
                )}
              </View>

              {validationErrors.clientDateofBirth ? (
                <Text style={{ color: 'red', marginLeft: responsiveWidth(6) }}>
                  {validationErrors.clientDateofBirth}
                </Text>
              ) : null}
              <View>
                {/* <Text style={styles.InputHeading}>Gender</Text> */}
                <Dropdown
                  style={[
                    styles.input,
                    {
                      borderColor: validationErrors.clientGender ? 'red' : 'white',
                      backgroundColor: '#f5f5f5',
                      paddingLeft: 25,
                    },
                  ]}
                  itemTextStyle={{ color: 'black', fontSize: responsiveFontSize(1.5) }}
                  placeholderStyle={[styles.placeholderStyle, { color: 'grey' }]}
                  selectedTextStyle={[styles.selectedTextStyle, { color: 'black' }]}
                  data={data}
                  maxHeight={300}
                  labelField="label"
                  valueField="value"
                  placeholder="Gender"
                  value={client.clientGender}
                  onChange={item => {
                    handleInputChange('clientGender', item.value);
                  }}
                  iconStyle={{
                    tintColor: '#8A2BE2',
                    marginRight: responsiveWidth(5),
                  }}

                  //added
                  containerStyle={{
                    borderRadius: 10,
                    backgroundColor: '#FFFFFF',
                    marginTop: 2
                  }}
                  activeColor="#F4F6F8"
                  dropdownPosition="bottom"
                  renderItem={(item, selected) => (
                    <View style={{
                      padding: responsiveHeight(1.5),
                      backgroundColor: selected ? '#F4F6F8' : '#FFFFFF'
                    }}>
                      <Text style={{
                        color: selected ? '#8A2BE2' : 'black',
                        fontSize: responsiveFontSize(1.5)
                      }}>
                        {item.label}
                      </Text>
                    </View>
                  )}
                />
              </View>

              {/* <View>
                <Dropdown
                  style={[
                    styles.input,
                    {
                      borderColor: validationErrors.clientService ? 'red' : 'white',
                      backgroundColor: '#f5f5f5',
                      paddingLeft: 25,
                      minHeight: 45,
                    },
                  ]}
                  itemTextStyle={{ color: 'black', fontSize: responsiveFontSize(1.5) }}
                  placeholderStyle={[styles.placeholderStyle, { color: 'grey' }]}
                  selectedTextStyle={[styles.selectedTextStyle, { color: 'black' }]}
                  data={servicesList}
                  maxHeight={120}
                  labelField="label"
                  valueField="value"
                  placeholder="Select Services"
                  value={selectedServices}
                  onChange={item => {
                    setSelectedServices(prevSelected => {
                      const newSelected = [...prevSelected];
                      const index = newSelected.indexOf(item.value);
                      if (index === -1) {
                        newSelected.push(item.value);
                      } else {
                        newSelected.splice(index, 1);
                      }
                      setClient(prev => ({
                        ...prev,
                        services: newSelected
                      }));
                      return newSelected;
                    });
                  }}
                  iconStyle={{
                    tintColor: '#8A2BE2',
                    marginRight: responsiveWidth(5),
                  }}
                  multiple={true}
                  //added
                  containerStyle={{
                    borderRadius: 10,
                    backgroundColor: '#FFFFFF',
                    marginTop: 2
                  }}
                  activeColor="#F4F6F8"
                  dropdownPosition="bottom"
                  renderItem={(item, selected) => (
                    <View style={{
                      padding: responsiveHeight(1.5),
                      backgroundColor: selected ? '#F4F6F8' : '#FFFFFF'
                    }}>
                      <Text style={{
                        color: selected ? '#8A2BE2' : 'black',
                        fontSize: responsiveFontSize(1.5)
                      }}>
                        {item.label}
                      </Text>
                    </View>
                  )}
                />
              </View> */}

              <View>
                <Dropdown
                  style={[
                    styles.input,
                  ]}
                  itemTextStyle={{ color: 'black', fontSize: responsiveFontSize(1.5) }}
                  placeholderStyle={[styles.placeholderStyle, { color: selectedServiceNames.length > 0 ? 'black' : 'grey' }]}
                  selectedTextStyle={styles.selectedTextStyle}
                  // data={servicesList}
                  data={servicesList.map(service => ({
                    ...service,
                    label: service.label.charAt(0).toUpperCase() + service.label.slice(1)
                  }))}
                  maxHeight={120}
                  labelField="label"
                  valueField="value"
                  // placeholder="Select Services"
                  placeholder={selectedServiceNames.length > 0 ? selectedServiceNames.join(', ') : "Select services"}
                  value={selectedServices}
                  onChange={item => {
                    setSelectedServices(prevSelected => {
                      const newSelected = [...prevSelected];
                      const index = newSelected.indexOf(item.value);
                      if (index === -1) {
                        // Add service
                        newSelected.push(item.value);
                        setSelectedServiceNames(prev => [...prev, item.label]);
                      } else {
                        // Remove service
                        newSelected.splice(index, 1);
                        setSelectedServiceNames(prev => prev.filter(name => name !== item.label));
                      }
                      setClient(prev => ({
                        ...prev,
                        services: newSelected
                      }));
                      return newSelected;
                    });
                  }}
                  iconStyle={{
                    tintColor: '#8A2BE2',
                    marginRight: responsiveWidth(5),
                  }}
                  multiple={true}
                  containerStyle={{
                    borderRadius: 10,
                    backgroundColor: '#FFFFFF',
                    marginTop: 2
                  }}
                  activeColor="#F4F6F8"
                  dropdownPosition="bottom"
                  renderItem={(item) => {
                    const isSelected = selectedServices.includes(item.value);
                    return (
                      <View
                        style={{
                          padding: responsiveHeight(1.5),
                          backgroundColor: isSelected ? '#F4F6F8' : '#FFFFFF',
                        }}
                      >
                        <Text
                          style={{
                            color: isSelected ? '#8A2BE2' : 'black',
                            fontSize: responsiveFontSize(1.5),
                          }}
                        >
                          {item.label}
                        </Text>
                      </View>
                    );
                  }}

                />
              </View>

              <View style={styles.btnFlex}>
                <TouchableOpacity onPress={toggle} style={styles.CancalBtn}>
                  <Text style={styles.CancalText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.CancalBtn, { backgroundColor: '#8D4BCD' }]}
                  onPress={() => {
                    debouncedHandleSubmit();
                  }}
                  disabled={isAdding}>
                  <Text style={styles.AddText2}>
                    {' '}
                    {isAdding ? 'Adding...' : 'Add'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>

      <Modal isVisible={isModalVisible}>
        <View style={{ flex: 1 }}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled">
            <View style={styles.AddServiceBox}>
              <Text style={styles.InputHeading2}> Add customer</Text>
              <View>
                <TextInput
                  style={[
                    styles.input,
                    {
                      borderColor: validationErrors.clientName
                        ? 'red'
                        : 'white',
                    },
                  ]}
                  placeholder="Customer Name*"
                  placeholderTextColor={'grey'}
                  onChangeText={text =>
                    handleUpdateInputChange('clientName', text)
                  }
                  value={updateServiceFormData.clientName}
                />
              </View>
              {validationErrors.clientName ? (
                <Text style={{ color: 'red', marginLeft: responsiveWidth(6) }}>
                  {validationErrors.clientName}
                </Text>
              ) : null}
              <View>
                {/* <Text style={styles.InputHeading}>E-mail</Text> */}
                <TextInput
                  style={[
                    styles.input,
                    {
                      borderColor: validationErrors.clientEmail
                        ? 'red'
                        : 'white',
                    },
                  ]}
                  placeholder="E-mail*"
                  placeholderTextColor={'grey'}
                  keyboardType="email-address"
                  onChangeText={text =>
                    handleUpdateInputChange('clientEmail', text)
                  }
                  value={updateServiceFormData.clientEmail}
                />
              </View>
              {validationErrors.clientEmail ? (
                <Text style={{ color: 'red', marginLeft: responsiveWidth(6) }}>
                  {validationErrors.clientEmail}
                </Text>
              ) : null}
              <View>
                {/* <Text style={styles.InputHeading}>Contact</Text> */}
                <TextInput
                  style={[
                    styles.input,
                    {
                      borderColor: validationErrors.clientPhoneNumber
                        ? 'red'
                        : 'white',
                    },
                  ]}
                  placeholder="Contact Number*"
                  placeholderTextColor={'grey'}
                  keyboardType="numeric"
                  onChangeText={text =>
                    handleUpdateInputChange('clientPhoneNumber', text)
                  }
                  value={updateServiceFormData.clientPhoneNumber}
                />
              </View>
              {validationErrors.clientPhoneNumber ? (
                <Text style={{ color: 'red', marginLeft: responsiveWidth(6) }}>
                  {validationErrors.clientPhoneNumber}
                </Text>
              ) : null}
              <View>
                <TouchableOpacity
                  onPress={() => setOpenUpdate(true)}
                  style={[
                    styles.input,
                    {
                      borderColor: validationErrors.clientDateofBirth ? 'red' : 'white',
                    },
                  ]}>
                  <Text style={{ color: updateServiceFormData.clientDateofBirth ? 'black' : 'grey' }}>
                    {updateServiceFormData.clientDateofBirth || 'Date of birth *'}
                  </Text>
                </TouchableOpacity>
                {openUpdate && (
                  <DateTimePicker
                    value={date}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={(event, selectedDate) => {
                      setOpenUpdate(false);
                      if (selectedDate) {
                        setDate(selectedDate);
                        const formattedDate = selectedDate.toISOString().split('T')[0];
                        handleUpdateInputChange('clientDateofBirth', formattedDate);
                      }
                    }}
                    maximumDate={new Date()}
                  />
                )}
              </View>
              {validationErrors.clientDateofBirth ? (
                <Text style={{ color: 'red', marginLeft: responsiveWidth(6) }}>
                  {validationErrors.clientDateofBirth}
                </Text>
              ) : null}
              <View>
                {/* <Text style={styles.InputHeading}>Gender</Text> */}
                <Dropdown
                  style={[
                    styles.input,
                    {
                      borderColor: validationErrors.clientGender ? 'red' : 'white',
                      backgroundColor: '#f5f5f5',
                      paddingLeft: 25,
                    },
                  ]}
                  itemTextStyle={{ color: 'black', fontSize: responsiveFontSize(1.5) }}
                  placeholderStyle={[styles.placeholderStyle, { color: 'grey' }]}
                  selectedTextStyle={[styles.selectedTextStyle, { color: 'black' }]}
                  data={data}
                  maxHeight={300}
                  labelField="label"
                  valueField="value"
                  placeholder="Select Gender*"
                  value={updateServiceFormData.clientGender}
                  onChange={item => {
                    handleUpdateInputChange('clientGender', item.value);
                  }}
                />
              </View>
              <View style={styles.btnFlex}>
                <TouchableOpacity onPress={toggleModal}>
                  <View style={styles.CancalBtn}>
                    <Text style={styles.CancalText}>Cancel</Text>
                  </View>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    debouncedUpdateButton();
                  }}
                  disabled={isAdding}>
                  <View style={styles.UpdateBtn}>
                    <Text style={styles.UpdateText}>
                      {' '}
                      {isAdding ? 'Updating...' : 'Update'}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>
      <Modal isVisible={deleteModalVisible} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalText}>
              Are you sure you want to delete Customer?
            </Text>
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[styles.popUpButtons, styles.cancelButton]}
                onPress={() => setDeleteModalVisible(false)}>
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.popUpButtons, styles.deleteButton]}
                onPress={() => debouncedHandleDelete()}>
                <Text style={[styles.buttonText, styles.deleteButtonText]}>
                  Delete
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      <TouchableOpacity onPress={toggle} style={styles.AddButton}>
        <View style={styles.AddButtonCircular}>
          <Text style={styles.AddText}>+</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
};

export default Customer;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: responsiveWidth(100),
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',

    marginVertical: responsiveHeight(3),

    width: responsiveWidth(100),
  },
  backButton: {
    marginHorizontal: responsiveWidth(4),
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    paddingHorizontal: responsiveWidth(23),
    color: '#6C33A3',
  },
  searchInput: {
    height: responsiveHeight(5), // Keep the height as is
    width: '90%', // Adjust width to make it centered and occupy more space
    borderRadius: responsiveWidth(2), // Keep rounded corners
    marginHorizontal: '5%', // Center horizontally with margin on both sides
    color: 'black', // Change text color to black for better readability
    backgroundColor: '#F5F5F5', // Light gray background
    borderWidth: 1, // Add a subtle border
    borderColor: '#F5F5F5', // Light gray border for a minimal look
    paddingHorizontal: responsiveWidth(1), // Add horizontal padding for text
    marginTop: -10, // Remove the top margin to align with the header
    elevation: 0, // Remove elevation for no shadow
    shadowOpacity: 0, // Disable shadow opacity
    shadowRadius: 0, // Remove shadow radius
    shadowOffset: { width: 0, height: 0 }, // No shadow offset
    display: 'flex',
    flexDirection: 'row', // Keep row flex for potential icons/text
  },
  textInput: {
    height: responsiveHeight(5),
    width: responsiveWidth(80),
    color: 'black',
    paddingLeft: responsiveWidth(5),
    fontSize: responsiveFontSize(1.5),
  },
  searchImg: {
    height: 18,
    width: 18,
    alignSelf: 'center',
    marginLeft: responsiveWidth(5),
  },
  service: {
    width: responsiveWidth(90),
    height: responsiveHeight(7),
    backgroundColor: '#f4e8fc',
    display: 'flex',
    flexDirection: 'row',
    alignSelf: 'center',
    borderRadius: responsiveWidth(3),
    justifyContent: 'space-around',
    marginBottom: responsiveHeight(20),
  },
  AddBtn: {
    height: responsiveHeight(5),
    width: responsiveWidth(20),
    borderRadius: responsiveWidth(10),
    backgroundColor: 'rgba(23, 4, 42, 1)',
    marginTop: responsiveHeight(4),
    marginBottom: responsiveHeight(2),
  },
  headText3: {
    color: 'black',
    fontSize: responsiveFontSize(2),
    fontWeight: '800',
    marginTop: responsiveHeight(1.7),
  },
  AddIconBox: {
    height: responsiveHeight(4),
    width: responsiveWidth(12),
    backgroundColor: 'white',
    marginTop: responsiveHeight(1),
    borderRadius: responsiveWidth(3),
    elevation: 5,
  },
  image: {
    height: responsiveHeight(2),
    width: responsiveWidth(4),
    alignSelf: 'center',
    marginTop: responsiveHeight(1),
  },
  input: {
    height: responsiveHeight(5),
    width: responsiveWidth(80),
    borderWidth: 0,
    borderColor: '#e5e5e5',
    borderRadius: responsiveWidth(2),
    backgroundColor: '#f5f5f5',
    color: 'black',
    // marginVertical: responsiveHeight(1),
    marginTop: responsiveHeight(2),
    marginLeft: responsiveHeight(2.5),
    paddingLeft: 25,
    fontSize: responsiveFontSize(1.5),
    elevation: 0,
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
  },
  AddServiceBox: {
    height: responsiveHeight(80),
    width: responsiveWidth(90),
    borderStyle: 'dashed',
    alignSelf: 'center',
    borderRadius: responsiveWidth(5),
    backgroundColor: 'white',
    marginTop: responsiveHeight(20),
    marginVertical: responsiveHeight(5),
  },
  InputHeading: {
    // color: 'black',
    color: '#8A2BE2',
    marginTop: responsiveHeight(3),
    fontWeight: '700',
    fontSize: responsiveFontSize(2.2),
    marginLeft: responsiveWidth(7),
  },
  InputHeading2: {
    color: 'black',
    marginTop: responsiveHeight(3),
    fontWeight: '700',
    fontSize: responsiveFontSize(2.2),
    marginLeft: responsiveWidth(7),
  },
  AddBtnText: {
    color: 'white',
    alignSelf: 'center',
    marginTop: responsiveHeight(1),
  },
  btnFlex: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 60,
  },
  buttonFlex: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: responsiveHeight(10),
  },
  btnText: {
    color: 'white',
    marginTop: responsiveHeight(1.8),
    fontSize: responsiveFontSize(1.6),
    fontWeight: '500',
  },
  ArrowBtn: {
    height: responsiveHeight(3.5),
    width: responsiveWidth(15),
    backgroundColor: 'white',
    borderRadius: responsiveWidth(20),
    marginTop: responsiveHeight(1.2),
  },
  ArrowIcon: {
    width: responsiveWidth(9),
    height: responsiveHeight(4),
    tintColor: '#271447',
    alignSelf: 'center',
  },
  button: {
    height: responsiveHeight(6),
    width: responsiveWidth(55),
    backgroundColor: 'rgba(55, 20, 98, 0.9)',
    borderRadius: responsiveWidth(10),
    marginTop: responsiveHeight(3),
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-evenly',
  },
  dropdown: {
    height: responsiveHeight(5),
    width: responsiveWidth(80),
    borderRadius: responsiveWidth(3),
    paddingHorizontal: 8,
    backgroundColor: 'white',
    elevation: 5,
    marginLeft: responsiveWidth(5),
    marginTop: responsiveHeight(1),
  },
  placeholderStyle: {
    fontSize: responsiveFontSize(1.5),
    color: 'grey',
    marginLeft: responsiveWidth(1),
  },
  selectedTextStyle: {
    fontSize: responsiveFontSize(1.5),
    color: 'black',
    marginLeft: responsiveWidth(2),
  },
  list: {
    height: responsiveHeight(6),
    width: responsiveWidth(100),
    borderBottomWidth: 1,
    borderTopWidth: 1,
    borderColor: 'rgba(158, 153, 153, 0.45)',
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginTop: responsiveHeight(2),
  },
  dropdown2: {
    height: responsiveHeight(5),
    width: responsiveWidth(40),
    borderRadius: responsiveWidth(10),
    padding: 10,
    marginLeft: responsiveWidth(2),
    color: 'black',
    marginTop: responsiveHeight(0.5),
    paddingLeft: 20,
    backgroundColor: 'white',
    fontSize: responsiveFontSize(2),
    elevation: 5,
  },
  headLineTxt: {
    color: '#000000',
    fontSize: responsiveFontSize(1.7),
    fontWeight: '700',
  },
  listLineTxt: {
    color: '#000',
    fontSize: responsiveFontSize(1.7),
    fontWeight: '700',
    opacity: 0.8,
    width: responsiveWidth(12),
    flexWrap: 'wrap',
  },
  headerListBox: {
    backgroundColor: '#E9CCFF',
    flexDirection: 'row',
    alignItems: 'center',
    height: responsiveHeight(5.2),
    gap: 33,
    paddingLeft: responsiveWidth(2),
  },
  wapperTexView: {
    height: responsiveHeight(2.8),
    width: responsiveWidth(15),
    borderRadius: 20,
    paddingTop: 4,
  },
  listheaderTxt: {
    color: '#000',
    fontSize: responsiveFontSize(2.2),
    fontWeight: '600',
    flexWrap: 'wrap',
    marginLeft: responsiveWidth(5),
  },
  listheaderTxt2: {
    color: '#000',
    fontSize: responsiveFontSize(2.2),
    fontWeight: '600',
    flexWrap: 'wrap',
    marginLeft: responsiveWidth(7),
  },
  modalOverlay: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    width: '80%',
  },
  modalText: {
    color: 'black',
    fontSize: 20,
    marginBottom: 20,
    textAlign: 'center',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  popUpButtons: {
    borderRadius: 5,
    paddingVertical: 10,
    width: '45%',
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#3498db',
  },
  deleteButton: {
    backgroundColor: 'red',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
  },
  deleteButtonText: {
    fontWeight: 'bold',
  },
  CategoryList: {
    alignItems: 'center',
    width: responsiveWidth(90.3),
    flexDirection: 'row',
    marginBottom: 10,
    borderBottomWidth: 0.2,
    paddingVertical: 10,
    borderBottomColor: '#8F8989',
    backgroundColor: '#FFFFFF',
  },

  AddButton: {
    position: 'absolute',

    right: responsiveWidth(8),
    bottom: responsiveHeight(13),
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
  },
  AddButtonCircular: {
    height: responsiveHeight(6), // Adjust size for a circular shape
    width: responsiveHeight(6), // Match width to height for a perfect circle
    backgroundColor: '#6C33A3', // Button background color
    justifyContent: 'center', // Center the "+" sign vertically
    alignItems: 'center', // Center the "+" sign horizontally
    borderRadius: responsiveHeight(3.5), // Half of height for a perfect circle
    // elevation: 5, // Add shadow for depth (optional for Android)
    // shadowColor: '#000', // Shadow for iOS
    // shadowOffset: {width: 0, height: 2},
    // shadowOpacity: 0.3,
    // shadowRadius: 3.84,
  },
  FirstFlex: {
    marginTop: 0,
    display: 'flex',
    flexDirection: 'row',
    gap: 10,
  },
  AddText: {
    color: 'white', // "+" sign color
    fontSize: responsiveFontSize(3.5), // Size of the "+" sign
    fontWeight: '400', // Bold text
    textAlign: 'center',
  },
  AddText2: {
    color: 'white',
    textAlign: 'center',
    fontWeight: '800',
    fontSize: responsiveFontSize(2),
    marginTop: responsiveHeight(1.5),
  },
  CategoryName: {
    color: 'black',
    fontSize: responsiveFontSize(2),
    fontWeight: '500',
    width: responsiveWidth(45),
  },
  CategoryStatus: {
    color: 'green',
    fontSize: responsiveFontSize(1.9),
  },
  UpdateBtn: {
    height: responsiveHeight(6),
    width: responsiveWidth(30),
    backgroundColor: 'rgba(141, 75, 205, 1)',
    marginTop: responsiveHeight(5),
    borderRadius: responsiveWidth(3),
  },
  CancalBtn: {
    height: responsiveHeight(6),
    width: responsiveWidth(30),
    backgroundColor: 'white',
    marginTop: responsiveHeight(5),
    borderRadius: responsiveWidth(3),
    // borderWidth: 2,
    borderColor: 'rgba(141, 75, 205, 1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5, // For Android shadow
  },
  UpdateText: {
    color: 'white',
    alignSelf: 'center',
    fontSize: responsiveFontSize(1.9),
    fontWeight: '800',
    marginTop: responsiveHeight(1.5),
  },
  CancalText: {
    color: '#888282',
    alignSelf: 'center',
    fontSize: responsiveFontSize(1.9),
    fontWeight: '800',
    marginTop: responsiveHeight(1.5),
  },
  flex: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 100,
  },
  crossIcon: {
    marginTop: responsiveHeight(2),
  },
  InputHeadingName: {
    color: 'black',
    paddingLeft: responsiveWidth(6),
    marginTop: responsiveHeight(3),
    fontWeight: '700',
  },
  AvatarName: {
    marginLeft: 10,
    width: responsiveWidth(40),
    display: 'flex',
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  listName: {
    fontSize: responsiveFontSize(2),
    color: 'black',
    fontWeight: '700',
    width: responsiveWidth(18),
  },
  TableList: {
    marginTop: 23,
    height: responsiveHeight(55),
    width: responsiveWidth(90),
    backgroundColor: 'white',
    borderRadius: responsiveWidth(3),
    alignSelf: 'center',
    elevation: 5,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  avatarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    // marginHorizontal: responsiveHeight(2),
  },
  textContainer: {
    marginLeft: responsiveWidth(5),
  },
  clientName: {
    fontSize: responsiveFontSize(1.5),
    fontWeight: '600',
    color: '#000',
  },
  clientPhone: {
    fontSize: responsiveFontSize(1.5),
    color: '#666',
  },
  inputss2: {
    height: responsiveHeight(5),
    width: responsiveWidth(80),
    flexDirection: 'row', // Align text and icon horizontally
    alignItems: 'center', // Center alignment vertically
    borderWidth: 0,
    borderColor: '#e5e5e5', // Light gray for border
    borderRadius: responsiveWidth(2),
    backgroundColor: '#f5f5f5',
    marginTop: responsiveHeight(2),
    marginLeft: responsiveHeight(2.5),
    paddingHorizontal: 15, // Adjust spacing for text and icon
    fontSize: responsiveFontSize(1.5),
    elevation: 0,
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
    justifyContent: 'space-between',
  },
  calendarIcon: {
    width: 15,
    height: 15,
    marginRight: responsiveWidth(1),
    alignSelf: 'center',
  },

  dropdownContainer: {
    marginTop: responsiveHeight(2),
    width: responsiveWidth(80),
  },
  dropdown: {
    height: responsiveHeight(6),
    borderWidth: 1,
    borderColor: '#EEEBEB',
    borderRadius: 10,
    paddingHorizontal: 15,
    backgroundColor: 'white',
  },
});



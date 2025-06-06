import {
  StyleSheet,
  Text,
  View,
  Image,
  ScrollView,
  Alert,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import Modal from 'react-native-modal';
import React, {useState, useEffect, useContext} from 'react';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import {BackHandler} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';

import {
  createEmployee,
  getAllEmployeeList,
  updateEmployee,
  deleteEmployee,
} from '../../Store/Api';
import {Avatar} from '@rneui/themed';

import {ActivityIndicator} from 'react-native';
import * as yup from 'yup';
import Icon from 'react-native-vector-icons/AntDesign';
import Edit from 'react-native-vector-icons/Ionicons';
import {useNavigation} from '@react-navigation/native';
import {KeyboardAvoidingView} from 'react-native';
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
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../Navigation/AuthStack';
import DatePicker from 'react-native-modern-datepicker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {AuthContext} from '../Context/authContext';
import moment from 'moment';
import {Dropdown} from 'react-native-element-dropdown';
import Toast from 'react-native-toast-message';
import Delete from 'react-native-vector-icons/MaterialCommunityIcons';
import Eye from 'react-native-vector-icons/AntDesign';

interface AddEmployeeProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'AddEmployee'>;
}

export default function AddEmployee({}: AddEmployeeProps) {
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteData, setDeleteData] = useState({});
  const [isLoading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [isModalVisible, setModalVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [modaalVisible, setModaalVisible] = useState(false);
  const [allList, setAllList] = useState([]);
  const [salonId, setSalonId] = useState<string | null>('');
  const [customerId, setcustomerId] = useState<string | null>('');
  const [isAdding, setIsAdding] = useState(false);
  let customerIdw: any;
  let salonIds: any;
  const [org, setOrg]: any = useContext(AuthContext);
  const [idSalon, setIdSalon] = useState<any>();
  const navigation: any = useNavigation();
  const [employeeCount, setEmployeeCount] = useState(0);
  const [isExitModalVisible, setIsExitModalVisible] = useState(false);

  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    if (org) {
      setIdSalon(org.salonId);
    }
  }, [org]);
  const [isEmployeeFormVisible, setEmployeeFormVisible] = useState(true);
  const [validationErrors, setValidationErrors] = useState({
    userCustomerId: '',
    customerId: customerId,
    salonId: idSalon,
    employeeName: '',
    employeeEmail: '',
    employeeGender: '',
    employeePhone: '',
    employeeAddress: '',
    employeeDOB: '',
    employeeDesignation: '',
    employeeJoiningDate: '',
    employeeworkingHours: '',
    employeeStatus: '',
    employeeBankDetails: {
      employeeBankName: '',
      employeeAccountNo: '',
      employeeIfsceCode: '',
    },
    employeeSalaryDetails: {
      employeeSalaryType: '',
      isIncentive: false,
      salaryStructure: {
        employeeSalaryValue: '',
        employeeSalaryTarget: '',
        employeeIncentivePercentage: '',
      },
    },
  });

  const [employeeData, setEmployeeData] = useState<any>({
    userCustomerId: '',
    customerId: customerId,
    salonId: idSalon,
    employeeName: '',
    employeeEmail: '',
    employeeGender: '',
    employeePhone: '',
    employeeAddress: '',
    employeeDOB: '',
    employeeDesignation: '',
    employeeJoiningDate: '',
    employeeworkingHours: '',
    employeeStatus: '',
    employeeBankDetails: {
      employeeBankName: '',
      employeeAccountNo: '',
      employeeIfsceCode: '',
    },
    employeeSalaryDetails: {
      employeeSalaryType: '',
      isIncentive: false,
      salaryStructure: {
        employeeSalaryValue: '',
        employeeSalaryTarget: '',
        employeeIncentivePercentage: '',
      },
    },
  });
  const getSalonIdFromLocalStorage = async () => {
    try {
      customerIdw = await AsyncStorage.getItem('customerId');
      salonIds = await AsyncStorage.getItem('salonId');

      setSalonId(idSalon);
      setcustomerId(customerIdw);
    } catch (err) {}
  };
  useEffect(() => {
    getSalonIdFromLocalStorage();
  }, []);
  useEffect(() => {
    setEmployeeData({
      ...employeeData,
      customerId: customerId,
      salonId: idSalon,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customerId, idSalon]);

  const getList = async (customerId: any, idSalon: any) => {
    try {
      const response = await getAllEmployeeList(customerId, idSalon);

      if (response?.data.length > 0) {
        setAllList(response?.data);
        setFilteredEmployees(
          response?.data?.filter(d => d.employeeStatus == 'active'),
        );
      }

      setLoading(false);
    } catch (error: any) {
      console.log('error', error);
      setLoading(false);
    }
  };
  useEffect(() => {
    if (customerId && idSalon) {
      getList(customerId, idSalon);
    }
  }, [customerId, idSalon]);
  const handleInputChange = (key: any, value: any) => {
    if (
      key === 'employeeBankName' ||
      key === 'employeeAccountNo' ||
      key === 'employeeIfsceCode'
    ) {
      setEmployeeData({
        ...employeeData,
        employeeBankDetails: {
          ...employeeData.employeeBankDetails,
          [key]: value,
        },
      });
      setValidationErrors({...validationErrors, [key]: ''});
    } else if (key === 'employeeSalaryType' || key === 'isIncentive') {
      setEmployeeData({
        ...employeeData,
        employeeSalaryDetails: {
          ...employeeData.employeeSalaryDetails,
          [key]: value,
        },
      });
      setValidationErrors({...validationErrors, [key]: ''});
    } else if (
      key === 'employeeSalaryValue' ||
      key === 'employeeSalaryTarget' ||
      key === 'employeeIncentivePercentage'
    ) {
      const updatedSalaryStructure = {
        ...employeeData.employeeSalaryDetails.salaryStructure,
        [key]: value,
      };
      setValidationErrors({...validationErrors, [key]: ''});
      if (
        key === 'employeeSalaryValue' &&
        employeeData.employeeSalaryDetails.employeeSalaryType ===
          'commission' &&
        value === ''
      ) {
        updatedSalaryStructure.employeeSalaryValue = '0';
      } else if (
        key === 'employeeSalaryTarget' &&
        employeeData.employeeSalaryDetails.employeeSalaryType ===
          'commission' &&
        value === ''
      ) {
        updatedSalaryStructure.employeeSalaryTarget = '0';
      }
      setValidationErrors({...validationErrors, [key]: ''});

      setEmployeeData({
        ...employeeData,
        employeeSalaryDetails: {
          ...employeeData.employeeSalaryDetails,
          salaryStructure: updatedSalaryStructure,
        },
      });
      setValidationErrors({...validationErrors, [key]: ''});
    } else if (key === 'employeeEmail') {
      const lowercaseEmail = value.toLowerCase();
      setEmployeeData({...employeeData, [key]: lowercaseEmail});
      setValidationErrors({...validationErrors, [key]: ''});
    } else {
      setEmployeeData({...employeeData, [key]: value});
      setValidationErrors({...validationErrors, [key]: ''});
    }
  };
  const getColor = (index: any) => {
    const colorIndex = index % color.length;
    return color[colorIndex];
  };
  const toogle = () => {
    setAddModalVisible(!addModalVisible);
    setEmployeeData({
      userCustomerId: '',
      customerId: customerId,
      salonId: idSalon,
      employeeName: '',
      employeeEmail: '',
      employeeGender: '',
      employeePhone: '',
      employeeAddress: '',
      employeeDOB: '',
      employeeDesignation: '',
      employeeJoiningDate: '',
      employeeworkingHours: '',
      employeeStatus: '',
      employeeBankDetails: {
        employeeBankName: '',
        employeeAccountNo: '',
        employeeIfsceCode: '',
      },
      employeeSalaryDetails: {
        employeeSalaryType: '',
        isIncentive: false,
        salaryStructure: {
          employeeSalaryValue: '',
          employeeSalaryTarget: '',
          employeeIncentivePercentage: '',
        },
      },
    });
    setValidationErrors({
      userCustomerId: '',
      customerId: customerId,
      salonId: idSalon,
      employeeName: '',
      employeeEmail: '',
      employeeGender: '',
      employeePhone: '',
      employeeAddress: '',
      employeeDOB: '',
      employeeDesignation: '',
      employeeJoiningDate: '',
      employeeworkingHours: '',
      employeeStatus: '',
      employeeBankDetails: {
        employeeBankName: '',
        employeeAccountNo: '',
        employeeIfsceCode: '',
      },
      employeeSalaryDetails: {
        employeeSalaryType: '',
        isIncentive: false,
        salaryStructure: {
          employeeSalaryValue: '',
          employeeSalaryTarget: '',
          employeeIncentivePercentage: '',
        },
      },
    });
  };

  const handleSearch = (text: any) => {
    setSearchText(text);
    const filteredList = allList.filter(
      (employee: any) =>
        employee.employeeName &&
        employee.employeeName.toLowerCase().includes(text.toLowerCase()),
    );
    if (filteredEmployees.length !== null) {
      setFilteredEmployees(filteredList);
    }
  };

  const toggleModal = (data: any) => {
    setEmployeeData(data);
    setValidationErrors({
      userCustomerId: '',
      customerId: customerId,
      salonId: salonId,
      employeeName: '',
      employeeEmail: '',
      employeeGender: '',
      employeePhone: '',
      employeeAddress: '',
      employeeDOB: '',
      employeeDesignation: '',
      employeeJoiningDate: '',
      employeeworkingHours: '',
      employeeStatus: '',
      employeeBankDetails: {
        employeeBankName: '',
        employeeAccountNo: '',
        employeeIfsceCode: '',
      },
      employeeSalaryDetails: {
        employeeSalaryType: '',
        isIncentive: false,
        salaryStructure: {
          employeeSalaryValue: '',
          employeeSalaryTarget: '',
          employeeIncentivePercentage: '',
        },
      },
    });
    setSelectedDate(data.employeeJoiningDate);
    setModalVisible(!isModalVisible);
  };

  const handleDateChange = (date: string) => {
    const parsedDate = moment(date, 'YYYY-MM-DD').format('DD/MM/YYYY');
    setSelectedDate(parsedDate);
    setModaalVisible(false);
  };

  const toggleModaal = (data: any) => {
    setModaalVisible(!modaalVisible);
    setSelectedDate(data.employeeJoiningDate);
    setModaalVisible(!modaalVisible);
  };

  const handleNavigation = () => {
    if (employeeCount > 0) {
      navigation.navigate('AddService');
    } else {
      Toast.show({
        text1: 'Please add employee ',
        text2: 'Add at least one employee before proceeding...',
        text1Style: {fontSize: responsiveFontSize(2), color: 'red'},
        text2Style: {fontSize: responsiveFontSize(1.5), color: 'red'},
        type: 'error',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    }
  };

  const debounce = (funs: any, wait: any) => {
    let timeout;
    return function (...args: any) {
      let leter = () => {
        clearTimeout(timeout);
        funs(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(leter, wait);
    };
  };

  const handleSubmit = async () => {
    try {
      setIsAdding(true);
      await employeeFormSchema.validate(employeeData, {abortEarly: false});
      employeeData.employeeJoiningDate = selectedDate;

      const trimmedEmail = employeeData.employeeEmail.trim();

      const isDuplicateEmail = allList.some(
        (item: {employeeEmail: string}) =>
          item.employeeEmail.trim().toLowerCase() ===
          trimmedEmail.toLowerCase(),
      );

      if (isDuplicateEmail) {
        Toast.show({
          text1: 'Employee with the same email already exists...',
          text1Style: {fontSize: 13, color: 'red'},
          type: 'error',
          position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
        });
        return;
      }

      if (
        employeeData.employeeSalaryDetails.employeeSalaryType === 'commission'
      ) {
        employeeData.employeeSalaryDetails.salaryStructure.employeeSalaryValue =
          '0';
        employeeData.employeeSalaryDetails.salaryStructure.employeeSalaryTarget =
          '0';
        employeeData.employeeSalaryDetails.salaryStructure.employeeIncentivePercentage =
          '0';
      }

      await createEmployee(employeeData);
      await getList(customerId, idSalon);
      setEmployeeCount(prevCount => prevCount + 1);

      toogle();
      setEmployeeData({
        userCustomerId: '',
        customerId: customerId,
        salonId: salonId,
        employeeName: '',
        employeeEmail: '',
        employeeGender: '',
        employeePhone: '',
        employeeAddress: '',
        employeeDOB: '',
        employeeDesignation: '',
        employeeJoiningDate: '',
        employeeworkingHours: '',
        employeeStatus: '',
        employeeBankDetails: {
          employeeBankName: '',
          employeeAccountNo: '',
          employeeIfsceCode: '',
        },
        employeeSalaryDetails: {
          employeeSalaryType: '',
          isIncentive: false,
          salaryStructure: {
            employeeSalaryValue: '',
            employeeSalaryTarget: '',
            employeeIncentivePercentage: '',
          },
        },
      });

      setSelectedDate(null);
      Toast.show({
        text1: 'Employee created successfully',
        text1Style: {fontSize: 16},
        type: 'success',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    } catch (error) {
      if (error instanceof yup.ValidationError) {
        const errors: any = {};
        error.inner.forEach((e: any) => {
          errors[e.path.split('.').pop()] = e.message;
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
  const debouncedHandleSubmit = debounce(handleSubmit, 1000);

  const handleUpdate = async () => {
    try {
      setIsAdding(true);
      await employeeFormSchema.validate(employeeData, {abortEarly: false});

      employeeData.employeeJoiningDate = selectedDate;

      await updateEmployee(employeeData);

      await getList(customerId, idSalon);

      setModaalVisible(false);
      setEmployeeData({
        userCustomerId: '',
        customerId: customerId,
        salonId: salonId,
        employeeName: '',
        employeeEmail: '',
        employeeGender: '',
        employeePhone: '',
        employeeAddress: '',
        employeeDOB: '',
        employeeDesignation: '',
        employeeJoiningDate: '',
        employeeworkingHours: '',
        employeeStatus: '',
        employeeBankDetails: {
          employeeBankName: '',
          employeeAccountNo: '',
          employeeIfsceCode: '',
        },
        employeeSalaryDetails: {
          employeeSalaryType: '',
          isIncentive: false,
          salaryStructure: {
            employeeSalaryValue: '',
            employeeSalaryTarget: '',
            employeeIncentivePercentage: '',
          },
        },
      });
      setModalVisible(false);
      Toast.show({
        text1: 'Employee Updated Succesfully ',
        text1Style: {fontSize: 16},
        type: 'info',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    } catch (error) {
      if (error instanceof yup.ValidationError) {
        const errors: any = {};
        error.inner.forEach((e: any) => {
          errors[e.path.split('.').pop()] = e.message;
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
  const debouncedHandleUpdate = debounce(handleUpdate, 1000);

  const handleDeletService = async () => {
    try {
      await deleteEmployee(deleteData);
      const updatedList: any = filteredEmployees.filter(
        item => item.employeeId !== deleteData.employeeId,
      );
      setFilteredEmployees(updatedList);

      setDeleteModalVisible(false);

      getList(customerId, idSalon);
      Toast.show({
        text1: 'Employee Deleted succesfully ',
        text1Style: {fontSize: 16},
        type: 'error',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    } catch (error) {}
  };
  const debouncedHandleDelete = debounce(handleDeletService, 100);

  const toggleEye = () => {
    setShowDropdown(!showDropdown);
  };

  const employeeFormSchema = yup.object().shape({
    employeeName: yup
      .string()
      .matches(
        /^[A-Za-z]+(\s*[A-Za-z]*)*$/,
        'Only alphabet characters are allowed with spaces between names',
      )
      .max(25, 'Employee name must be 25 characters')
      .required('Employee name is required'),
    employeeEmail: yup
      .string()
      .matches(
        /^[a-zA-Z0-9._%+-]+@(gmail\.com|yahoo\.com|org)$/i,
        'Invalid email format',
      )
      .email()
      .required('Employee email is required'),
    employeeDesignation: yup
      .string()
      .matches(
        /^[A-Za-z\s]+$/,
        'Only alphabet characters are allowed in Designation',
      )
      .nullable()
      .transform((curr, orig) => (orig === '' ? null : curr)),

    employeePhone: yup
      .string()
      .matches(
        /^[0-9]{10}$/,
        'Contact number must be 10 digits long and contain only numbers',
      )
      .required('Contact number is required'),

    employeeAddress: yup
      .string()
      .nullable()
      .transform((curr, orig) => (orig === '' ? null : curr)),
    employeeBankDetails: yup.object().shape({
      employeeBankName: yup
        .string()
        .matches(
          /^[A-Za-z]+(\s*[A-Za-z]*)*$/,
          'Only alphabet characters are allowed with spaces between names',
        )
        .max(35, 'Bank name must be 35 characters')
        .nullable()
        .transform((curr, orig) => (orig === '' ? null : curr)),
      employeeAccountNo: yup
        .string()
        .matches(/^\d{8,18}$/, 'Account number must be between 8 and 18 digits')
        .nullable()
        .transform((curr, orig) => (orig === '' ? null : curr)),
      employeeIfsceCode: yup
        .string()
        .matches(
          /^[A-Z]{4}[0][A-Z0-9]{6}$/,
          'Invalid IFSC code. Example: ABCD0123456',
        )
        .nullable()
        .transform((curr, orig) => (orig === '' ? null : curr)),
    }),

    employeeSalaryDetails: yup.object().shape({
      salaryStructure: yup.object().shape({
        employeeSalaryValue: yup
          .string()
          .matches(/^\d*\.?\d+$/, ' Salary Value must be a valid number')

          .max(15, 'Salary Value must be up to 15 characters')
          .nullable()
          .transform((curr, orig) => (orig === '' ? null : curr)),
        employeeSalaryTarget: yup
          .string()
          .matches(/^\d*\.?\d+$/, ' Salary Target must be a valid number')

          .max(15, 'Salary Target must be up to 15 characters')
          .nullable()
          .transform((curr, orig) => (orig === '' ? null : curr)),
        employeeIncentivePercentage: yup
          .string()
          .matches(/^\d+$/, 'Incentive percentage must contain only numbers')
          .test('is-valid-percentage', 'Invalid percentage', value => {
            if (value) {
              const intValue = parseInt(value, 10);
              return intValue >= 0 && intValue <= 100;
            }
            return true;
          })
          .nullable()
          .transform((curr, orig) => (orig === '' ? null : curr)),
      }),
    }),
  });

  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        setIsModalVisible(true);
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

  const data = [
    {label: 'Flat', value: 'flat'},
    {label: 'Commission', value: 'commission'},
  ];

  const datas = [
    {label: 'Yes', value: 'True'},
    {label: 'No', value: 'False'},
  ];
  const hours = [
    {label: '1 hour', value: '1 hour'},
    {label: '2 hour', value: '2 hour'},
    {label: '3 hour', value: '3 hour'},
    {label: '4 hour', value: '4 hour'},
    {label: '5 hour', value: '5 hour'},
    {label: '6 hour', value: '6 hour'},
    {label: '7 hour', value: '7 hour'},
    {label: '8 hour', value: '8 hour'},
    {label: '9 hour', value: '9 hour'},
    {label: '10 hour', value: '10 hour'},
    {label: '11 hour', value: '11 hour'},
    {label: '12 hour', value: '12 hour'},
  ];
  const [active, setActive] = useState([]);

  const activeData = (brandList: any) => {
    const res = brandList.filter((e: any) => {
      return e.employeeStatus === 'active';
    });
    setActive(res);
  };

  useEffect(() => {
    activeData(allList);
  }, [allList]);

  const deleteServicePopUp = async (data: any) => {
    setDeleteModalVisible(true);
    const obj = {
      userCustomerId: data.userCustomerId,
      customerId: data.customerId,
      salonId: data.salonId,
      employeeId: data.employeeId,
      employeeStatus: 'Inactive',
    };
    setDeleteData(obj);
  };

  return (
    <View style={styles.container}>
      {isEmployeeFormVisible && (
        <>
          <View style={{top: responsiveHeight(1), flex: 1}}>
            {/* {active.length > 0 && ( */}
            <>
              {/* <View style={styles.searchInput}>
                    <Image
                      source={require('../../assets/Icons/searchIcon.png')}
                      style={styles.searchImg}
                    />
                    <TextInput
                      style={styles.textInput}
                      placeholder="Search"
                      placeholderTextColor={'grey'}
                      onChangeText={handleSearch}
                      value={searchText}
                    />
                  </View> */}

              <View
                style={{top: responsiveHeight(1), height: responsiveHeight(9)}}>
                <View style={styles.FirstFlex}>
                  <View style={styles.searchInput}>
                    <Image
                      source={require('../../assets/Icons/Vector.png')}
                      style={styles.searchImg}
                    />
                    <TextInput
                      style={styles.textInput}
                      placeholder="Search"
                      placeholderTextColor={'grey'}
                      onChangeText={handleSearch}
                      value={searchText}
                    />
                  </View>

                  <TouchableOpacity onPress={toogle}>
                    <View style={styles.AddButton}>
                      <Text style={styles.AddText}>Add Employee</Text>
                    </View>
                  </TouchableOpacity>
                </View>
              </View>

              {isEmployeeFormVisible && (
                <View>
                  <ScrollView>
                    {isLoading && allList.length === 0 ? (
                      <ActivityIndicator
                        size="large"
                        color="#0000ff"
                        style={{marginTop: responsiveHeight(20)}}
                      />
                    ) : (
                      <View>
                        {filteredEmployees.map((value: any, index: any) => {
                          return (
                            <View>
                              {value.employeeStatus &&
                              value.employeeStatus === 'active' ? (
                                <View style={styles.list} key={index}>
                                  <View style={styles.UnderFlex}>
                                    <View
                                      style={{marginLeft: responsiveWidth(2)}}>
                                      <Avatar
                                        size={40}
                                        rounded
                                        title={
                                          value.employeeName &&
                                          value.employeeName
                                            .split(' ')
                                            .map((word: any) => word.charAt(0))
                                            .join('')
                                        }
                                        containerStyle={{
                                          backgroundColor:
                                            'rgba(141, 75, 205, 1)',
                                        }}
                                      />
                                    </View>
                                    <View>
                                      <Text style={styles.listName}>
                                        {value?.employeeName &&
                                          value.employeeName
                                            .charAt(0)
                                            .toUpperCase() +
                                            value.employeeName.slice(1)}
                                      </Text>

                                      <Text
                                        style={{
                                          color: 'rgba(115, 199, 108, 1)',
                                        }}>
                                        {value?.employeeStatus &&
                                          value.employeeStatus
                                            .charAt(0)
                                            .toUpperCase() +
                                            value.employeeStatus.slice(1)}
                                      </Text>
                                    </View>
                                  </View>

                                  <View style={styles.IconFlex}>
                                    <TouchableOpacity
                                      onPress={() => toggleModal(value)}>
                                      <Edit
                                        name="pencil-sharp"
                                        size={23}
                                        color={'rgba(115, 199, 108, 1)'}
                                      />
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                      onPress={() => deleteServicePopUp(value)}>
                                      <Delete
                                        name="delete"
                                        size={25}
                                        color={'rgba(188, 77, 77, 1)'}
                                      />
                                    </TouchableOpacity>
                                  </View>
                                </View>
                              ) : (
                                ''
                              )}
                            </View>
                          );
                        })}
                      </View>
                    )}
                  </ScrollView>
                </View>
              )}
            </>
            {/* )} */}
            {!isLoading && filteredEmployees.length === 0 && (
              <View
                style={{
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginTop: responsiveHeight(20),
                }}>
                <Image
                  source={require('../../assets/Images/Datanotfound.png')}
                  style={{
                    height: responsiveHeight(11),
                    width: responsiveWidth(20),
                  }}
                />
              </View>
            )}
          </View>
        </>
      )}

      <Modal isVisible={deleteModalVisible} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer2}>
            <Text style={styles.modalText}>
              Are you sure you want to delete Employee?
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

      <Modal isVisible={addModalVisible}>
        <KeyboardAvoidingView
          style={styles.container2}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={100}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.scrollViewContent}
            style={styles.AddServiceBox}>
            <View>
              <View>
                <Text style={styles.InputHeading}> Employee Name*</Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      borderColor: validationErrors.employeeName
                        ? 'red'
                        : 'white',
                    },
                  ]}
                  placeholder="Name"
                  placeholderTextColor={'grey'}
                  onChangeText={text => handleInputChange('employeeName', text)}
                  value={employeeData.employeeName}
                />
              </View>
              {validationErrors.employeeName ? (
                <Text style={{color: 'red', marginLeft: responsiveWidth(6)}}>
                  {validationErrors.employeeName}
                </Text>
              ) : null}

              <View>
                <Text style={styles.InputHeading}>E-mail*</Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      borderColor: validationErrors.employeeEmail
                        ? 'red'
                        : 'white',
                    },
                  ]}
                  placeholder="Email"
                  placeholderTextColor={'grey'}
                  keyboardType="email-address"
                  onChangeText={text =>
                    handleInputChange('employeeEmail', text)
                  }
                  value={employeeData.employeeEmail}
                />
              </View>
              {validationErrors.employeeEmail ? (
                <Text style={{color: 'red', marginLeft: responsiveWidth(6)}}>
                  {validationErrors.employeeEmail}
                </Text>
              ) : null}
              <View>
                <Text style={styles.InputHeading}>Contact*</Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      borderColor: validationErrors.employeePhone
                        ? 'red'
                        : 'white',
                    },
                  ]}
                  placeholder="Contact"
                  placeholderTextColor={'grey'}
                  onChangeText={text =>
                    handleInputChange('employeePhone', text)
                  }
                  value={employeeData.employeePhone}
                  keyboardType="numeric"
                />
              </View>
              {validationErrors.employeePhone ? (
                <Text style={{color: 'red', marginLeft: responsiveWidth(6)}}>
                  {validationErrors.employeePhone}
                </Text>
              ) : null}

              <View>
                <Text style={styles.InputHeadings}>Joining Date</Text>
                <TouchableOpacity
                  style={styles.inputss2}
                  onPress={toggleModaal}>
                  <Text style={{color: 'black'}}>
                    <Text>{selectedDate || 'Select Date'}</Text>
                  </Text>
                  <Icon
                    name="downcircleo"
                    size={15}
                    color={'black'}
                    style={{alignSelf: 'center'}}
                  />
                </TouchableOpacity>
                <Modal
                  animationType="slide"
                  transparent={true}
                  visible={modaalVisible}
                  onRequestClose={() => {
                    setModalVisible(false);
                  }}>
                  <View>
                    <DatePicker
                      options={{
                        backgroundColor: '#090C08',
                        textHeaderColor: '#FFA25B',
                        textDefaultColor: '#F6E7C1',
                        selectedTextColor: '#fff',
                        mainColor: '#F4722B',
                        textSecondaryColor: '#D6C7A1',
                        borderColor: 'rgba(122, 146, 165, 0.1)',
                      }}
                      current={selectedDate}
                      selected={selectedDate}
                      mode="calendar"
                      minuteInterval={30}
                      style={{borderRadius: 10}}
                      onDateChange={handleDateChange}
                    />
                    <TouchableOpacity
                      onPress={toggleModaal}
                      style={styles.closeButton}>
                      <Text style={{color: 'white'}}>Close</Text>
                    </TouchableOpacity>
                  </View>
                </Modal>
              </View>

              <View>
                <Text style={styles.InputHeadings}>Designation</Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      borderColor: validationErrors.employeeDesignation
                        ? 'red'
                        : 'white',
                    },
                  ]}
                  placeholder="Designation"
                  placeholderTextColor={'grey'}
                  onChangeText={text =>
                    handleInputChange('employeeDesignation', text)
                  }
                  value={employeeData.employeeDesignation}
                />
              </View>
              {validationErrors.employeeDesignation ? (
                <Text style={{color: 'red', marginLeft: responsiveWidth(6)}}>
                  {validationErrors.employeeDesignation}
                </Text>
              ) : null}
              <View>
                <Text style={styles.InputHeading}>Address</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Address"
                  placeholderTextColor={'grey'}
                  onChangeText={text =>
                    handleInputChange('employeeAddress', text)
                  }
                  value={employeeData.employeeAddress}
                />
              </View>
              {validationErrors.employeeAddress ? (
                <Text style={{color: 'red', marginLeft: responsiveWidth(6)}}>
                  {validationErrors.employeeAddress}
                </Text>
              ) : null}

              <View>
                <Text style={styles.InputHeading}>Working Hours/Day</Text>

                <Dropdown
                  style={styles.dropdown}
                  itemTextStyle={{color: 'black'}}
                  placeholderStyle={styles.placeholderStyle}
                  selectedTextStyle={styles.selectedTextStyle}
                  data={hours}
                  maxHeight={300}
                  labelField="label"
                  valueField="value"
                  placeholder="Working Hours/Day"
                  value={employeeData.employeeworkingHours}
                  onChange={item => {
                    handleInputChange('employeeworkingHours', item.value);
                  }}
                />
              </View>
              <View>
                <Text style={styles.InputHeading}>Employee Bank Name</Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      borderColor: validationErrors.employeeBankName
                        ? 'red'
                        : 'white',
                    },
                  ]}
                  placeholder="Bank Name"
                  placeholderTextColor={'grey'}
                  onChangeText={text =>
                    handleInputChange('employeeBankName', text)
                  }
                  value={
                    employeeData &&
                    employeeData?.employeeBankDetails?.employeeBankName
                  }
                />
              </View>
              {validationErrors?.employeeBankName && (
                <Text style={{color: 'red', marginLeft: responsiveWidth(6)}}>
                  {validationErrors?.employeeBankName}
                </Text>
              )}

              <View>
                <Text style={styles.InputHeading}>
                  Employee Bank Account No.
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      borderColor: validationErrors.employeeAccountNo
                        ? 'red'
                        : 'white',
                    },
                  ]}
                  placeholder="Account No."
                  placeholderTextColor={'grey'}
                  keyboardType="numeric"
                  onChangeText={text =>
                    handleInputChange('employeeAccountNo', text)
                  }
                  value={
                    employeeData &&
                    employeeData?.employeeBankDetails?.employeeAccountNo
                  }
                />
              </View>

              {validationErrors?.employeeAccountNo && (
                <Text style={{color: 'red', marginLeft: responsiveWidth(6)}}>
                  {validationErrors.employeeAccountNo}
                </Text>
              )}

              <View>
                <Text style={styles.InputHeading}>IFSC Code</Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      borderColor: validationErrors.employeeIfsceCode
                        ? 'red'
                        : 'white',
                    },
                  ]}
                  placeholder="IFSC code"
                  placeholderTextColor={'grey'}
                  onChangeText={text =>
                    handleInputChange('employeeIfsceCode', text)
                  }
                  value={
                    employeeData &&
                    employeeData?.employeeBankDetails?.employeeIfsceCode
                  }
                />
              </View>
              {validationErrors?.employeeIfsceCode && (
                <Text style={{color: 'red', marginLeft: responsiveWidth(6)}}>
                  {validationErrors?.employeeIfsceCode}
                </Text>
              )}
              <Text style={styles.InputHeading}>Employee Salary </Text>

              <Dropdown
                style={styles.dropdown}
                itemTextStyle={{color: 'black'}}
                placeholderStyle={styles.placeholderStyle}
                selectedTextStyle={styles.selectedTextStyle}
                data={data}
                maxHeight={300}
                labelField="label"
                valueField="value"
                placeholder="Salary type"
                value={
                  employeeData &&
                  employeeData?.employeeSalaryDetails?.employeeSalaryType
                }
                onChange={item => {
                  handleInputChange('employeeSalaryType', item.value);
                }}
              />

              <View>
                <Text style={styles.InputHeading}>Incentive</Text>
                <Dropdown
                  style={styles.dropdown}
                  itemTextStyle={{color: 'black'}}
                  placeholderStyle={styles.placeholderStyle}
                  selectedTextStyle={styles.selectedTextStyle}
                  data={datas}
                  maxHeight={300}
                  labelField="label"
                  valueField="value"
                  placeholder="Incentive"
                  value={
                    employeeData &&
                    employeeData?.employeeSalaryDetails?.employeeSalaryType ===
                      'commission'
                      ? 'No'
                      : employeeData?.employeeSalaryDetails?.isIncentive
                  }
                  onChange={item => {
                    if (
                      employeeData &&
                      employeeData?.employeeSalaryDetails
                        ?.employeeSalaryType !== 'commission'
                    ) {
                      handleInputChange('isIncentive', item.value);
                    }
                  }}
                  disable={
                    employeeData &&
                    employeeData?.employeeSalaryDetails?.employeeSalaryType ===
                      'commission'
                  }
                />
              </View>

              <View>
                <Text style={styles.InputHeading}>Employee Salary</Text>

                <TextInput
                  style={[
                    styles.input,
                    {
                      borderColor: validationErrors?.employeeSalaryValue
                        ? 'red'
                        : 'white',
                    },
                  ]}
                  placeholder="Salary Value"
                  placeholderTextColor="grey"
                  keyboardType="numeric"
                  onChangeText={text => {
                    if (
                      employeeData &&
                      employeeData?.employeeSalaryDetails
                        ?.employeeSalaryType !== 'commission'
                    ) {
                      handleInputChange('employeeSalaryValue', text);
                    }
                  }}
                  defaultValue={
                    employeeData &&
                    employeeData?.employeeSalaryDetails?.employeeSalaryType !==
                      'commission'
                      ? employeeData &&
                        employeeData?.employeeSalaryDetails?.salaryStructure?.employeeSalaryValue.toString()
                      : '0'
                  }
                  editable={
                    employeeData &&
                    employeeData?.employeeSalaryDetails?.employeeSalaryType !==
                      'commission'
                  }
                />
              </View>
              {validationErrors?.employeeSalaryValue && (
                <Text style={{color: 'red', marginLeft: responsiveWidth(6)}}>
                  {validationErrors?.employeeSalaryValue}
                </Text>
              )}

              <View>
                <View style={styles.IconFlex}>
                  <Text style={styles.InputHeading}>
                    Employee Salary Target
                  </Text>
                  <View style={styles.EyeIcon}>
                    <TouchableOpacity onPress={toggleEye}>
                      <Eye name="infocirlceo" color="black" size={20} />
                    </TouchableOpacity>
                  </View>
                </View>
                <TextInput
                  style={[
                    styles.input,
                    {
                      borderColor: validationErrors.employeeSalaryTarget
                        ? 'red'
                        : 'white',
                    },
                  ]}
                  placeholder="Salary Target"
                  placeholderTextColor="grey"
                  keyboardType="numeric"
                  onChangeText={text => {
                    if (
                      employeeData &&
                      employeeData?.employeeSalaryDetails
                        ?.employeeSalaryType !== 'commission'
                    ) {
                      handleInputChange('employeeSalaryTarget', text);
                    }
                  }}
                  defaultValue={
                    employeeData &&
                    employeeData?.employeeSalaryDetails?.employeeSalaryType ===
                      'commission'
                      ? '0'
                      : (employeeData &&
                          employeeData?.employeeSalaryDetails?.salaryStructure?.employeeSalaryTarget.toString()) ||
                        ''
                  }
                  editable={
                    employeeData &&
                    employeeData?.employeeSalaryDetails?.employeeSalaryType !==
                      'commission'
                  }
                />
              </View>
              {validationErrors?.employeeSalaryTarget && (
                <Text style={{color: 'red', marginLeft: responsiveWidth(6)}}>
                  {validationErrors?.employeeSalaryTarget}
                </Text>
              )}
              <View>
                <Text style={styles.InputHeading}>
                  Employee Incentive Percentage
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      borderColor: validationErrors.employeeIncentivePercentage
                        ? 'red'
                        : 'white',
                    },
                  ]}
                  placeholder="Incentive Percentage"
                  placeholderTextColor="grey"
                  keyboardType="numeric"
                  onChangeText={text => {
                    if (
                      employeeData &&
                      employeeData?.employeeSalaryDetails
                        ?.employeeSalaryType !== 'commission'
                    ) {
                      handleInputChange('employeeIncentivePercentage', text);
                    }
                  }}
                  defaultValue={
                    employeeData &&
                    employeeData?.employeeSalaryDetails?.employeeSalaryType ===
                      'commission'
                      ? '0'
                      : (employeeData &&
                          employeeData?.employeeSalaryDetails?.salaryStructure?.employeeIncentivePercentage?.toString()) ||
                        ''
                  }
                  editable={
                    employeeData &&
                    employeeData?.employeeSalaryDetails?.employeeSalaryType !==
                      'commission'
                  }
                />
              </View>

              {validationErrors?.employeeIncentivePercentage && (
                <Text style={{color: 'red', marginLeft: responsiveWidth(6)}}>
                  {validationErrors?.employeeIncentivePercentage}
                </Text>
              )}

              <View style={styles.btnFlex}>
                <TouchableOpacity onPress={toogle}>
                  <View style={styles.DeleteBtn}>
                    <Text style={styles.DeleteText}>Cancel</Text>
                  </View>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    debouncedHandleSubmit();
                  }}
                  disabled={isAdding}>
                  <View style={styles.UpdateBtn}>
                    <Text style={styles.UpdateText}>
                      {' '}
                      {isAdding ? 'Adding...' : 'Add'}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>

      <Modal isVisible={showDropdown}>
        <View style={styles.modalContent}>
          <Text style={styles.eyeText}>
            If an employee wants incentives, the employer sets a target. The
            employee must meet this goal to get the promised amount.
          </Text>
          <Text style={styles.eyeText}>
            किसी कर्मचारी को प्रोत्साहन राशि प्राप्त करना होता है, तो उसे
            निर्माता द्वारा एक लक्ष्य निर्धारित किया जाता है। कर्मचारी को इस
            लक्ष्य को पूरा करना होता है ताकि वह वादा किया गया
            राशि प्राप्त कर सके!!
          </Text>
          <TouchableOpacity onPress={toggleEye}>
            <View style={styles.CancelBtn}>
              <Text style={styles.CancelText}>Cancel</Text>
            </View>
          </TouchableOpacity>
        </View>
      </Modal>

      <View style={styles.buttonFlex}>
        <TouchableOpacity onPress={() => navigation.navigate('AddService')}>
          <View style={styles.DeleteBtn}>
            <Text style={styles.DeleteText}>Skip</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity onPress={handleNavigation}>
          <View style={styles.UpdateBtn}>
            <Text style={styles.UpdateText}>Continue</Text>
          </View>
        </TouchableOpacity>

        <Modal isVisible={isModalVisible}>
          <View style={{flex: 1}}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              style={styles.AddServiceBox}>
              <View>
                <View>
                  <Text style={styles.InputHeading}>Employee Name*</Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        borderColor: validationErrors.employeeName
                          ? 'red'
                          : 'white',
                      },
                    ]}
                    placeholder="Name"
                    placeholderTextColor={'grey'}
                    onChangeText={text =>
                      handleInputChange('employeeName', text)
                    }
                    value={employeeData.employeeName}
                  />
                </View>
                {validationErrors.employeeName ? (
                  <Text style={{color: 'red', marginLeft: responsiveWidth(6)}}>
                    {validationErrors.employeeName}
                  </Text>
                ) : null}

                <View>
                  <Text style={styles.InputHeading}>E-mail*</Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        borderColor: validationErrors.employeeEmail
                          ? 'red'
                          : 'white',
                      },
                    ]}
                    placeholder="Email"
                    placeholderTextColor={'grey'}
                    keyboardType="email-address"
                    onChangeText={text =>
                      handleInputChange('employeeEmail', text)
                    }
                    value={employeeData.employeeEmail}
                  />
                </View>
                {validationErrors.employeeEmail ? (
                  <Text style={{color: 'red', marginLeft: responsiveWidth(6)}}>
                    {validationErrors.employeeEmail}
                  </Text>
                ) : null}

                <View>
                  <Text style={styles.InputHeading}>Contact*</Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        borderColor: validationErrors.employeePhone
                          ? 'red'
                          : 'white',
                      },
                    ]}
                    placeholder="Contact"
                    placeholderTextColor={'grey'}
                    onChangeText={text =>
                      handleInputChange('employeePhone', text)
                    }
                    value={employeeData.employeePhone}
                    keyboardType="numeric"
                  />
                </View>
                {validationErrors.employeePhone ? (
                  <Text style={{color: 'red', marginLeft: responsiveWidth(6)}}>
                    {validationErrors.employeePhone}
                  </Text>
                ) : null}

                <View>
                  <Text style={styles.InputHeadings}>Joining Date</Text>
                  <TouchableOpacity
                    style={styles.inputss2}
                    onPress={toggleModaal}>
                    <Text style={{color: 'black'}}>
                      <Text style={{marginLeft: responsiveWidth(3)}}>
                        {selectedDate || 'Select Date'}
                      </Text>
                    </Text>

                    <Icon
                      name="downcircleo"
                      size={15}
                      color={'black'}
                      style={{alignSelf: 'center'}}
                    />
                  </TouchableOpacity>
                  <Modal
                    animationType="slide"
                    transparent={true}
                    visible={modaalVisible}
                    onRequestClose={() => {
                      setModalVisible(false);
                    }}>
                    <View>
                      <DatePicker
                        options={{
                          backgroundColor: '#090C08',
                          textHeaderColor: '#FFA25B',
                          textDefaultColor: '#F6E7C1',
                          selectedTextColor: '#fff',
                          mainColor: '#F4722B',
                          textSecondaryColor: '#D6C7A1',
                          borderColor: 'rgba(122, 146, 165, 0.1)',
                        }}
                        current={selectedDate}
                        selected={selectedDate}
                        mode="calendar"
                        minuteInterval={30}
                        style={{borderRadius: 10}}
                        onDateChange={handleDateChange}
                      />
                      <TouchableOpacity
                        onPress={toggleModaal}
                        style={styles.closeButton}>
                        <Text style={{color: 'white'}}>Close</Text>
                      </TouchableOpacity>
                    </View>
                  </Modal>
                </View>

                <View>
                  <Text style={styles.InputHeadings}>Designation</Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        borderColor: validationErrors.employeeDesignation
                          ? 'red'
                          : 'white',
                      },
                    ]}
                    placeholder="Designation"
                    placeholderTextColor={'grey'}
                    onChangeText={text =>
                      handleInputChange('employeeDesignation', text)
                    }
                    value={employeeData.employeeDesignation}
                  />
                </View>
                {validationErrors.employeeDesignation ? (
                  <Text style={{color: 'red', marginLeft: responsiveWidth(6)}}>
                    {validationErrors.employeeDesignation}
                  </Text>
                ) : null}

                <View>
                  <Text style={styles.InputHeading}>Address</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Address"
                    placeholderTextColor={'grey'}
                    onChangeText={text =>
                      handleInputChange('employeeAddress', text)
                    }
                    value={employeeData.employeeAddress}
                  />
                </View>
                {validationErrors.employeeAddress ? (
                  <Text style={{color: 'red', marginLeft: responsiveWidth(6)}}>
                    {validationErrors.employeeAddress}
                  </Text>
                ) : null}

                <View>
                  <Text style={styles.InputHeading}>Working Hours/Day</Text>

                  <Dropdown
                    style={styles.dropdown}
                    itemTextStyle={{color: 'black'}}
                    placeholderStyle={styles.placeholderStyle}
                    selectedTextStyle={styles.selectedTextStyle}
                    data={hours}
                    maxHeight={300}
                    labelField="label"
                    valueField="value"
                    placeholder="Working Hours/Day"
                    value={employeeData.employeeworkingHours}
                    onChange={item => {
                      handleInputChange('employeeworkingHours', item.value);
                    }}
                  />
                </View>
                <View style={styles.btnFlex}>
                  <TouchableOpacity onPress={toggleModal}>
                    <View style={styles.DeleteBtn}>
                      <Text style={styles.DeleteText}>Cancel</Text>
                    </View>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => {
                      debouncedHandleUpdate();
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
                style={[styles.modalButton, styles.cancelExitButton]}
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
}

const styles = StyleSheet.create({
  container: {
    // flex: 1,
    height: responsiveHeight(100),
    width: responsiveWidth(100),
    backgroundColor: '#FFFFFF',
    paddingBottom: responsiveHeight(10),
  },

  headText: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: '900',
    color: 'rgba(39, 20, 71, 1)',
    alignSelf: 'center',
    marginRight: responsiveWidth(10),
  },
  headText2: {
    color: 'black',
    fontSize: responsiveFontSize(2),
    fontWeight: '500',
    alignSelf: 'center',
  },
  headText3: {
    color: 'black',
    fontSize: responsiveFontSize(2),
    fontWeight: '800',

    marginTop: responsiveHeight(1.7),
  },
  headFlex: {
    display: 'flex',
    flexDirection: 'row',
    gap: 0,
  },
  box: {
    width: responsiveWidth(40),
    height: responsiveHeight(3.5),
    backgroundColor: 'white',
    borderBottomWidth: 1.5,
    borderBottomColor: 'rgba(172, 165, 165, 1)',
    marginLeft: responsiveWidth(9),
    marginTop: responsiveHeight(2),
  },
  AddServiceBox: {
    height: responsiveHeight(100),
    width: responsiveWidth(90),
    borderStyle: 'dashed',
    alignSelf: 'center',
    marginTop: responsiveHeight(3.5),
    borderRadius: responsiveWidth(5),
    backgroundColor: 'white',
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
    borderWidth: 1,
    borderColor: 'white',
    borderRadius: responsiveWidth(3),
    padding: 10,
    marginLeft: responsiveWidth(5),
    color: 'black',
    marginTop: responsiveHeight(1),
    paddingLeft: 25,
    backgroundColor: 'white',
    elevation: 5,
    shadowOpacity: 0.3,
    shadowRadius: 2,
    shadowOffset: {width: 0, height: 2},
  },
  inputss: {
    height: responsiveHeight(5),
    width: responsiveWidth(40),
    borderWidth: 1,
    borderColor: 'white',
    borderRadius: responsiveWidth(3),
    padding: 10,
    marginLeft: responsiveWidth(5),
    color: 'black',
    marginTop: responsiveHeight(1),
    paddingLeft: 25,
    backgroundColor: 'white',
    elevation: 5,
    shadowOpacity: 0.3,
    shadowRadius: 2,
    shadowOffset: {width: 0, height: 2},
  },
  inputss2: {
    height: responsiveHeight(5),
    width: responsiveWidth(80),
    borderRadius: responsiveWidth(3),
    padding: 10,
    marginLeft: responsiveWidth(5),
    color: 'black',
    marginTop: responsiveHeight(1),
    paddingLeft: responsiveWidth(5),
    backgroundColor: 'white',
    elevation: 5,
    shadowOpacity: 0.3,
    shadowRadius: 2,
    shadowOffset: {width: 0, height: 2},
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  InputFlex: {
    display: 'flex',
    flexDirection: 'row',
    gap: 0,
  },
  inputs: {
    height: responsiveHeight(12),
    width: responsiveWidth(80),
    borderWidth: 1,
    borderColor: 'rgba(172, 165, 165, 1)',
    borderRadius: responsiveWidth(3),
    padding: 10,
    marginLeft: responsiveWidth(5),
    color: 'black',
    marginTop: responsiveHeight(1),
    textAlignVertical: 'top',
    paddingLeft: 25,
    backgroundColor: 'white',
    elevation: 5,
  },
  InputHeading: {
    color: 'black',
    marginLeft: responsiveWidth(9),
    marginTop: responsiveHeight(3),
    fontWeight: '700',
  },
  InputHeadings: {
    color: 'black',
    marginLeft: responsiveWidth(9),
    marginTop: responsiveHeight(4),
    fontWeight: '700',
  },
  InputHeadings2: {
    color: 'black',
    marginLeft: responsiveWidth(6),
    marginTop: responsiveHeight(4),
    fontWeight: '700',
  },
  button: {
    height: responsiveHeight(6),
    width: responsiveWidth(55),
    backgroundColor: 'rgba(141, 75, 205, 1)',

    borderRadius: responsiveWidth(10),
    marginTop: responsiveHeight(3),

    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-evenly',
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
  logo: {
    width: responsiveWidth(20),
    marginLeft: responsiveWidth(6),
    borderRadius: responsiveWidth(20),
  },
  service: {
    width: responsiveWidth(90),
    height: responsiveHeight(7),

    backgroundColor: '#f4e8fc',
    display: 'flex',
    flexDirection: 'row',
    alignSelf: 'center',
    marginTop: responsiveHeight(3),
    borderRadius: responsiveWidth(3),
    justifyContent: 'space-around',
    marginBottom: responsiveHeight(10),
  },
  AddBtn: {
    height: responsiveHeight(5),
    width: responsiveWidth(20),
    borderRadius: responsiveWidth(10),
    backgroundColor: 'rgba(23, 4, 42, 1)',
    marginTop: responsiveHeight(4),
    marginBottom: responsiveHeight(2),
  },

  AddBtnText: {
    color: 'white',
    alignSelf: 'center',
    marginTop: responsiveHeight(1),
  },
  searchInput: {
    height: responsiveHeight(5),
    width: responsiveWidth(50),

    borderRadius: responsiveWidth(2),
    marginLeft: responsiveWidth(5),
    color: 'red',
    backgroundColor: 'white',
    elevation: 10,
    shadowOpacity: 0.3,
    shadowRadius: 2,
    shadowOffset: {width: 0, height: 2},
    display: 'flex',
    flexDirection: 'row',
    marginTop: responsiveHeight(2),
  },
  textInput: {
    height: responsiveHeight(5),
    width: responsiveWidth(80),
    color: 'black',
    paddingLeft: 20,
  },
  searchImg: {
    alignSelf: 'center',
    marginLeft: responsiveWidth(5),
  },
  btnFlex: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginTop: responsiveHeight(1),
    marginBottom: responsiveHeight(2),
  },
  list: {
    height: responsiveHeight(8),
    width: responsiveWidth(90),
    backgroundColor: 'white',
    borderRadius: responsiveWidth(3),
    marginVertical: responsiveWidth(0.5),
    alignSelf: 'center',

    elevation: 2,
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 30,
    shadowColor: '#171717',
    shadowOffset: {width: -2, height: 4},
    shadowOpacity: 0.2,
    shadowRadius: 3,
    marginTop: responsiveHeight(2),
  },
  listName: {
    fontSize: responsiveFontSize(2),
    color: 'black',
    fontWeight: '700',
  },
  buttonFlex: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-around',

    bottom: responsiveHeight(5),
  },
  dropdownText: {
    fontSize: 16,
  },

  datePicker: {
    width: '100%',
  },
  closeButton: {
    backgroundColor: 'black',
    color: 'white',
    padding: 10,
    alignItems: 'center',
    borderRadius: responsiveWidth(2),
  },
  closeButtonText: {
    color: 'blue',
  },
  AvatarName: {
    width: responsiveWidth(40),
    display: 'flex',
    flexDirection: 'row',
    gap: 15,
    alignItems: 'center',
  },
  validationFlex: {
    display: 'flex',
    flexDirection: 'row',
    gap: 20,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOverlay: {
    justifyContent: 'center',
    alignItems: 'center',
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
  modalContainer2: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    width: '80%',
  },
  inputsss: {
    height: responsiveHeight(5),
    width: responsiveWidth(80),

    borderRadius: responsiveWidth(10),
    padding: 10,
    marginLeft: responsiveWidth(5),
    color: 'black',
    marginTop: responsiveHeight(1),
    paddingLeft: 25,
    backgroundColor: 'white',
    elevation: 5,
    shadowOpacity: 0.3,
    shadowRadius: 2,
    shadowOffset: {width: 0, height: 2},
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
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
    fontSize: responsiveFontSize(1.7),
    color: 'grey',
    marginLeft: responsiveWidth(2),
  },
  selectedTextStyle: {
    fontSize: responsiveFontSize(1.7),
    color: 'black',
    padding: responsiveWidth(2),
    marginLeft: responsiveWidth(2),
  },
  AddServiceBox2: {
    height: responsiveHeight(50),
    width: responsiveWidth(90),
    borderStyle: 'dashed',
    alignSelf: 'center',
    borderRadius: responsiveWidth(5),
    backgroundColor: 'rgba(234, 215, 254, 1)',
    marginTop: responsiveHeight(3),
  },
  container2: {
    height: responsiveHeight(100),
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  CategoryList: {
    height: responsiveHeight(6),
    width: responsiveWidth(90),
    backgroundColor: 'white',
    borderRadius: responsiveWidth(3),
    marginVertical: responsiveWidth(0.5),
    // shadowRadius:4.5,
    elevation: 2,
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    gap: 30,
    shadowColor: '#171717',
    shadowOffset: {width: -2, height: 4},
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },

  FirstFlex: {
    display: 'flex',
    flexDirection: 'row',
    gap: 20,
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
  DeleteBtn: {
    height: responsiveHeight(6),
    width: responsiveWidth(30),
    backgroundColor: 'white',
    marginTop: responsiveHeight(5),
    borderRadius: responsiveWidth(3),
    borderWidth: 2,
    borderColor: 'rgba(141, 75, 205, 1)',
  },
  UpdateText: {
    color: 'white',
    alignSelf: 'center',
    fontSize: responsiveFontSize(1.9),
    fontWeight: '800',
    marginTop: responsiveHeight(1.5),
  },
  DeleteText: {
    color: 'rgba(141, 75, 205, 1)',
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
  innercart: {
    margin: 15,
    marginBottom: responsiveHeight(0.1),
    width: responsiveWidth(90),
  },
  UnderFlex: {
    display: 'flex',
    flexDirection: 'row',
    gap: 20,
  },

  AddButton: {
    height: responsiveHeight(5),
    width: responsiveWidth(35),
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(141, 75, 205, 1)',
    alignSelf: 'center',
    marginTop: responsiveHeight(2),
    borderRadius: responsiveWidth(3),
  },
  AddText: {
    color: 'white',
    textAlign: 'center',
    fontWeight: '800',
    fontSize: responsiveFontSize(1.8),
  },
  IconFlex: {
    display: 'flex',
    flexDirection: 'row',
    gap: 10,
  },
  EyeIcon: {
    marginTop: responsiveHeight(2.5),
  },
  modalContent: {
    height: responsiveHeight(40),
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
  },
  eyeText: {
    color: 'black',
    padding: responsiveHeight(2),
  },
  eyeText2: {
    color: 'black',
    padding: responsiveHeight(1),
  },
  CancelBtn: {
    height: responsiveHeight(4),
    width: responsiveWidth(28),
    backgroundColor: 'white',
    display: 'flex',
    textAlign: 'center',
    justifyContent: 'center',
    marginTop: responsiveHeight(7),
    borderRadius: responsiveWidth(3),
    borderWidth: 2,
    borderColor: 'rgba(141, 75, 205, 1)',
  },
  CancelText: {
    color: 'rgba(141, 75, 205, 1)',
    alignSelf: 'center',
    fontSize: responsiveFontSize(1.9),
    fontWeight: '800',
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
  cancelExitButton: {
    backgroundColor: '#f0f0f0',
  },
  cancelButtonText:{
    color: '#9D9D9D',
  },
  deleteButton: {
    backgroundColor: '#8D4BCD',
  },
});

import React, { useCallback, useContext, useEffect, useState } from 'react';
import { PanGestureHandler, State } from 'react-native-gesture-handler';
import * as yup from 'yup';
// import Icon from 'react-native-vector-icons/Ionicons';
import axios from 'axios';
import Delete from 'react-native-vector-icons/MaterialCommunityIcons';
import Toast from 'react-native-toast-message';
import Modal from 'react-native-modal';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useFocusEffect, useRoute, useNavigation } from '@react-navigation/native';
import AppMainHeader from '../../@ui/app-header/AppMainHeader';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  TextInput,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  FlatList,
  BackHandler,
  Platform,
  Keyboard,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
  responsiveScreenWidth,
} from 'react-native-responsive-dimensions';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getAllServiceCategory,
  createService,
  getAllServiceList,
  getAllEmployeeList,
  deleteService,
  updateService,
  getSingleServiceData,
  createCategoryService,
} from '../../Store/Api';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../Navigation/AuthStack';
import { AuthContext } from '../Context/authContext';
import Snackbar from 'react-native-snackbar';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { Dropdown } from 'react-native-element-dropdown';
import { WheelPicker } from 'react-native-wheel-picker-android';

import { useInitialData } from '../useInitialData';
import EmployeeFormModal from '../EmployeeFormModal';

const serviceFormData = {
  customerId: 'fd30431b-084c-4dbf-b664-391c54d635c3',
  salonId: 'Y6yhn',
  serviceName: 'Foot massage',
  serviceCategoryId: 'yqDXJ',
  serviceProviderEmployees: ['33ftx'], // Add valid employee IDs
  serviceAmount: 1000, // Ensure it's a number
  avgProcessingTime: '45 min', // Keep it consistent with the API
  repetitionCount: '', // If required
  repetitionIntervalDays: 2, // Ensure it's a number
  defaultServiceCommission: '2%', // If API expects percentage format
};
interface AddServiceProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'AddServices'>;
}

const serviceFormSchema = yup.object().shape({
  customerId: yup.string().required('Customer ID is required'),
  salonId: yup.string().required('Salon ID is required'),
  serviceName: yup.string()
    .trim()
    .required('This field is required'),
  // .min(2, 'Service name must be at least 2 characters'),
  serviceCategoryId: yup.string().required('Service Category is required'),
  // serviceProviderEmployees: yup
  //   .array()
  //   .of(yup.string().required('Employee ID is required'))
  //   .min(1, 'At least one employee must be selected'),
  serviceAmount: yup
    .number()
    .typeError('This field is required')
    .positive('Service amount must be greater than 0')
    .required('This field is required'),
  // avgProcessingTime: yup
  //   .string()
  //   .required('This field is required'),

  // repetitionIntervalDays: yup
  //   .number()
  //   .positive('Repetition interval must be positive'),
  // .required('Repetition interval is required'),
  // defaultServiceCommission: yup
  //   .number()
  //   .transform(value => (isNaN(value) ? undefined : value))
  //   .min(0, 'Commission must be at least 0%')
  //   .max(100, 'Commission cannot exceed 100%')
  //   .nullable(),
});

const DashboardServices = ({ navigation: propNavigation }: AddServiceProps) => {
  const navigation = useNavigation();

  const [updateModalVisible, setUpdateModalVisible] = useState(false);
  interface Employee {
    employeeId: string;
    employeeName: string;
    employeeStatus: string;
  }
  const onGestureEvent = (event: any) => {
    return;
  };

  // Add this state at the top of your component 
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);
  const [isServiceFormVisible, setIsServiceFormVisible] = useState(true);
  const [dropdownKey, setDropdownKey] = useState(0);
  const [showEmployeeDropdown, setShowEmployeeDropdown] = useState(false);
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);

  const [employeeList, setEmployeeList] = useState<Employee[]>([]);
  const [addModalVisiblee, setAddModalVisiblee] = useState(true);
  const [deleteData, setDeleteData] = useState({});
  const [allList, setAllList] = useState([]);
  const [isModalVisible, setModalVisible] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  // const [selectedCategory, setSelectedCategory] = useState(null);
  const [allCategory, setAllCategory] = useState<any>([]);
  const [isExitModalVisible, setIsExitModalVisible] = useState(false);
  const [serviceAmountId, setServiceAmountId] = useState('');
  // const [serviceAmount, setServiceAmount] = useState('');
  const [search, setSearch] = useState('');
  // const [salonId, setSalonId] = useState<string | null>('');
  const [searchText, setSearchText] = useState('');
  const [serviceId, setServiceId] = useState<any>('');
  // const [customerIds, setCustomerIds] = useState<string | null>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [customerId, setCustomerId] = useState('');
  const [org, setOrg]: any = useContext(AuthContext);
  const [idSalon, setIdSalon] = useState<any>();
  const { customerIds, salonId, isLoading: initialDataLoading } = useInitialData();
  const [employeeCount, setEmployeeCount] = useState(0);
  const [isAdding, setIsAdding] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState(null);
  const [expandedService, setExpandedService] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryName, setCategoryName] = useState('');
  const [isCategoryModalVisible, setCategoryModalVisible] = useState(false);
  const [isemployeeModalVisible, setemployeeModalVisible] = useState(false);
  const [isAddModalVisible, setAddModalVisible] = useState(false);
  const [selectedCategoryName, setSelectedCategoryName] = useState('');
  const [serviceName, setServiceName] = useState('');
  const [serviceAmount, setServiceAmount] = useState('');
  const [avgProcessingTime, setavgProcessingTime] = useState('');
  const [serviceCategories, setServiceCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]); // Store employeeId
  const [selectedEmployeeNames, setSelectedEmployeeNames] =
    useState<string>(''); // Show employee names
  const [isLoadingServices, setIsLoadingServices] = useState(true);
  const [isLoadingEmployees, setIsLoadingEmployees] = useState(false);

  const [showDropdown, setShowDropdown] = useState(false);
  // const [selectedCategory, setSelectedCategory] = useState(null);
  const [isLoadingCategories, setIsLoadingCategories] = useState(false);
  const [serviceData, setServiceData] = useState({
    serviceCategoryId: '',
    serviceCategoryName: ''
  });
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [isAddCategoryModalVisible, setIsAddCategoryModalVisible] = useState(false);
  const [categoryNameError, setCategoryNameError] = useState('');

  const [repeatService, setRepeatService] = useState<'yes' | 'no' | null>(null);

  // Time picker states
  const [showTimeModal, setShowTimeModal] = useState(false);
  const [selectedHourss, setSelectedHourss] = useState(0);
  const [selectedMinutes, setSelectedMinutes] = useState(0);
  const [selectedSeconds, setSelectedSeconds] = useState(0);

  const HoursItems = Array.from({ length: 24 }, (_, i) => i.toString());
  const minuteItems = Array.from({ length: 60 }, (_, i) => i.toString());
  const secondItems = Array.from({ length: 60 }, (_, i) => i.toString());


  // 1. Add state for selected category filter (by ID)
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<'All' | string>('All');

  // 2. Filter services based on selected category ID
  const filterList = (allList || []).filter(
    (value: any) =>
      value.serviceName?.toLowerCase().includes(search.toLowerCase()) ||
      value.currentServiceAmount?.toString().includes(search.toLowerCase())
  );
  // Add this useEffect
  useEffect(() => {
    if (employeeList.length > 0) {
      setDropdownKey(prev => prev + 1);
    }
  }, [employeeList.length]);

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
      setKeyboardVisible(true);
    });
    const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardVisible(false);
    });

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

  const filteredServices = selectedCategoryFilter === 'All'
    ? filterList
    : filterList.filter((item: any) => item.serviceCategoryId === selectedCategoryFilter);

  useEffect(() => {
    if (org) {
      setIdSalon(org.salonId);
    }
  }, [org]);

  // Optimize data fetching
  useEffect(() => {
    if (!customerIds || !salonId) return;

    const fetchInitialData = async () => {
      setIsLoading(true);
      try {
        // Fetch data in parallel
        await Promise.all([
          getCategory(customerIds, salonId),
          getAllList(customerIds, salonId),
          getEmployeeList()
        ]);
      } catch (error) {
        console.error('Error fetching initial data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInitialData();
  }, [customerIds, salonId]);

  useEffect(() => {
    if (customerIds && idSalon) {
      getCategory(customerIds, idSalon);
    }
  }, [customerIds, idSalon]);

  const [updateServiceFormData, setUpdateServiceFormData] = useState<any>({
    customerId: customerIds,
    salonId: idSalon,
    serviceId: serviceId,
    serviceCategoryId: '',
    avgProcessingTime: '',
    serviceAmountId: '',
    serviceName: '',
    serviceDescription: '',
    selectStaff: [
      {
        employeeId: '',
      },
    ],

    serviceAmount: '',
  });

  const [serviceFormData, setServiceFormData] = useState({
    customerId: '',
    salonId: '',
    serviceId: '',
    serviceCategoryId: '',
    serviceCategoryName: '',
    serviceName: '',
    serviceDescription: '',
    serviceAmount: '',
    avgProcessingTime: '',
    repetitionCount: '',
    repetitionIntervalDays: '',
    serviceProviderEmployees: [] as string[], // Changed to string array
    defaultServiceCommission: '',
  });

  const [vailidationErrors, setVailidationErrors] = useState({
    serviceCategoryId: '',
    serviceCategoryName: '', // Add this field
    serviceName: '',
    serviceDescription: '',
    serviceTime: '',
    serviceProviderEmployees: [
      {
        employeeId: '',
      },
    ],
    serviceAmount: '',
    avgProcessingTime: '',
    repetitionCount: '',
    repetitionIntervalDays: '',
    selectemployees: '',
    defaultServiceCommission: '',
  });

  useEffect(() => {
    setUpdateServiceFormData({
      ...updateServiceFormData,
      // serviceAmountId: serviceAmountId,
    });
  }, [serviceAmountId]);

  const StringReduce = ({ text, maxLength = 20 }: { text: string; maxLength?: number }) => {
    if (!text) return null;

    const reducedText = text.length > maxLength
      ? `${text.substring(0, maxLength)}...`
      : text;

    return reducedText;
  };

  const stringReduceNumber = (num: string | number, maxDigits: number = 9): string => {
    const str = String(num);
    if (str.length <= maxDigits) return str;
    return str.slice(0, maxDigits) + '...';
  };

  const handleCategorySelect = (item: any) => {
    setSelectedCategory(item);
    setServiceFormData((prev: any) => ({
      ...prev,
      serviceCategoryId: item.categoryId,
      serviceCategoryName: item.categoryName
    }));
    // Clear category validation error
    setVailidationErrors(prev => ({
      ...prev,
      serviceCategoryName: '',
      serviceCategoryId: ''
    }));
  };

  // Add focus effect to refresh list when screen comes into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      if (customerIds && idSalon) {
        getAllList(customerIds, idSalon);
      }
    });

    return unsubscribe;
  }, [navigation, customerIds, idSalon]);

  // Handle back press
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        setIsExitModalVisible(true);
        return true; // Prevent default behavior
      };

      BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () =>
        BackHandler.removeEventListener('hardwareBackPress', onBackPress);
    }, []),
  );

  const handleExitApp = () => {
    setIsExitModalVisible(false);
    BackHandler.exitApp();
  }

  const singleService = async (value: any) => {
    navigation.navigate('SingleService', {
      service: value,
      onDelete: () => {
        getAllList(customerIds, idSalon);
      },
      onUpdate: () => {
        getAllList(customerIds, idSalon);
      }
    });
  };

  const capitalizeFirstLetter = (text: any) => {
    if (!text) return '';
    return text[0].toUpperCase() + text.slice(1).toLowerCase();
  };

  const getSalonIdFromLocalStorage = async () => {
    try {
      const customerId = await AsyncStorage.getItem('customerId');
      const salonIds = await AsyncStorage.getItem('salonId');
      setCustomerId(customerId || '');
      setIdSalon(salonIds || '');
      getEmployeeList();
    } catch (err) { }
  };
  useEffect(() => {
    getSalonIdFromLocalStorage();
  }, []);
  useEffect(() => {
    setServiceFormData((prevData: any) => ({
      ...prevData,
      customerId: customerIds,
      salonId: idSalon,
    }));
  }, [customerIds, idSalon, customerId, salonId]);

  // Improved error handling in API calls
  const getCategory = async (customerId: any, salonId: any) => {
    try {
      console.log('Fetching categories for:', { customerId, salonId });
      const response = await getAllServiceCategory(customerId, salonId);

      if (response?.data && response?.data.length > 0) {
        const serviceCategoryList = response.data
          .filter((d: { serviceCategoryStatus: string }) => d.serviceCategoryStatus === 'active')
          // Sort categories by newest first (assuming there's a createdAt field)
          .sort((a: any, b: any) => {
            // If you have a createdAt field, use it for sorting
            return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          })
          // Capitalize first letter of category names
          .map((category: any) => ({
            ...category,
            // serviceCategoryName: category.serviceCategoryName.charAt(0).toUpperCase() +
            //   category.serviceCategoryName.slice(1).toLowerCase()
            serviceCategoryName: capitalizeFirstLetter(category.serviceCategoryName),
          }));

        if (serviceCategoryList.length === 0) {
          console.warn('⚠️ No active categories found.');
        }

        setAllCategory(serviceCategoryList);
      } else {
        console.warn('🚨 No categories found in API response.');
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      Toast.show({
        text1: 'Error fetching categories',
        text1Style: { fontSize: 14, color: 'red' },
        type: 'error',
        position: 'top',
        visibilityTime: 5000,
      });
    }
  };

  // Call useEffect to fetch categories when dependencies change

  const getEmployeeList = useCallback(async () => {
    if (!customerIds || !idSalon || isFetching) return;

    setIsFetching(true);
    console.log('Fetching Employee List...');

    try {
      const response = await getAllEmployeeList(customerIds, idSalon);


      if (response?.statuscode === 200) {
        const employeeLists = response.data.filter(
          (d: any) => d.employeeStatus === 'active',
        );

        setEmployeeList(employeeLists);
      } else {
        setEmployeeList([]);
        console.error('Invalid API Response:', response);
      }
    } catch (error: any) {
      console.error('Error fetching employees:', error);
    } finally {
      setIsFetching(false);
    }
  }, [customerIds, idSalon, isFetching]); // ✅ Prevent multiple calls

  useEffect(() => {
    getEmployeeList();
  }, [customerIds, idSalon]);

  // ✅ Debugging Log
  useEffect(() => {

  }, [employeeList]);

  // Improved error handling in API calls
  const getAllList = async (customerIds: any, idSalon: any) => {
    try {
      setIsLoadingServices(true);
      const response = await getAllServiceList(customerIds, idSalon);

      if (response?.data?.length > 0) {
        const formattedList = response.data.map((item: { serviceName: any }) => {
          if (item.serviceName) {
            return {
              ...item,
              serviceName: capitalizeFirstLetter(item.serviceName),
            };
          }
          return item;
        });
        setAllList(formattedList);
      } else {
        console.warn('No services found in API response.');
        setAllList([]);
      }
    } catch (error) {
      console.error('Error fetching service list:', error);
      // Toast.show({
      //   text1: 'Error fetching service list',
      //   text1Style: { fontSize: 14, color: 'red' },
      //   type: 'error',
      //   position: 'top',
      //   visibilityTime: 5000,
      // });
      setAllList([]);
    } finally {
      setIsLoadingServices(false);
      setIsLoading(false);
    }
  };

  // Call useEffect to fetch service list when dependencies change
  useEffect(() => {
    if (customerId && idSalon) {
      getAllList(customerId, idSalon);
    }
  }, [customerId, idSalon]);

  // const toggleModal = async () => {
  //   try {
  //     // 🧹 Clear stored serviceName when modal is toggled (e.g., on cancel)
  //     await AsyncStorage.removeItem('serviceName');

  //     // Start loading state
  //     setIsLoadingEmployees(true);
  //     setIsLoadingCategories(true);

  //     // Reset form first
  //     resetAddServiceForm();

  //     // Fetch all necessary data in parallel
  //     const [employeeResponse, categoryResponse] = await Promise.all([
  //       getAllEmployeeList(customerIds, idSalon),
  //       getAllServiceCategory(customerIds, idSalon)
  //     ]);

  //     // Process employee data
  //     if (employeeResponse?.data) {
  //       const activeEmployees = employeeResponse.data.filter(
  //         (d: any) => d.employeeStatus === 'active'
  //       );
  //       setEmployeeList(activeEmployees);
  //       console.log('Latest Employees List:', JSON.stringify(activeEmployees, null, 2));
  //     }

  //     // Process category data
  //     if (categoryResponse?.data) {
  //       const activeCategories = categoryResponse.data.filter(
  //         (d: { serviceCategoryStatus: string }) => d.serviceCategoryStatus === 'active'
  //       );
  //       setAllCategory(activeCategories);
  //     }

  //     // ✅ Reset selected category value
  //     setSelectedCategory(null);

  //     // Reset form data
  //     setVailidationErrors({
  //       serviceCategoryId: '',
  //       serviceName: '',
  //       serviceDescription: '',
  //       avgProcessingTime: '',
  //       serviceTime: '',
  //       selectStaff: [{ employeeId: '' }],
  //       serviceAmount: '',
  //       defaultServiceCommission: '',
  //     });

  //     setServiceFormData({
  //       customerId: customerIds,
  //       salonId: idSalon,
  //       serviceCategoryId: '',
  //       avgProcessingTime: '',
  //       serviceName: '',
  //       serviceDescription: '',
  //       serviceTime: '',
  //       selectStaff: [{ employeeId: '' }],
  //       serviceAmount: '',
  //       repetitionCount: '',
  //       repetitionIntervalDays: '', // Reset this too
  //     });
  //     setRepeatService(''); // <-- This line ensures neither Yes nor No is selected

  //     // Only toggle modal visibility after data is loaded
  //     setModalVisible(!isModalVisible);

  //   } catch (error) {
  //     console.error('Error loading form data:', error);
  //     // Toast.show({
  //     //   text1: 'Error loading form data',
  //     //   type: 'error',
  //     //   position: 'top',
  //     //   visibilityTime: 3000,
  //     // });
  //   } finally {
  //     setIsLoadingEmployees(false);
  //     setIsLoadingCategories(false);
  //   }
  // };

  // const toggleModal = async () => {
  //   try {
  //     // ✅ First toggle modal visibility (open if closed, close if open)
  //     setModalVisible(!isModalVisible);

  //     if (!isModalVisible) {
  //       // Clear stored serviceName
  //       await AsyncStorage.removeItem('serviceName');

  //       // Start loading
  //       setIsLoadingEmployees(true);
  //       setIsLoadingCategories(true);

  //       // Reset form
  //       resetAddServiceForm();

  //       // Fetch data
  //       const [employeeResponse, categoryResponse] = await Promise.all([
  //         getAllEmployeeList(customerIds, idSalon),
  //         getAllServiceCategory(customerIds, idSalon)
  //       ]);

  //       if (employeeResponse?.data) {
  //         const activeEmployees = employeeResponse.data.filter(
  //           (d: any) => d.employeeStatus === 'active'
  //         );
  //         setEmployeeList(activeEmployees);
  //         console.log('Latest Employees List:', JSON.stringify(activeEmployees, null, 2));
  //       }

  //       if (categoryResponse?.data) {
  //         const activeCategories = categoryResponse.data.filter(
  //           (d: { serviceCategoryStatus: string }) => d.serviceCategoryStatus === 'active'
  //         );
  //         setAllCategory(activeCategories);
  //       }

  //       // Reset selected values
  //       setSelectedCategory(null);

  //       setVailidationErrors({
  //         serviceCategoryId: '',
  //         serviceName: '',
  //         serviceDescription: '',
  //         avgProcessingTime: '',
  //         serviceTime: '',
  //         selectStaff: [{ employeeId: '' }],
  //         serviceAmount: '',
  //         defaultServiceCommission: '',
  //       });

  //       setServiceFormData({
  //         customerId: customerIds,
  //         salonId: idSalon,
  //         serviceCategoryId: '',
  //         avgProcessingTime: '',
  //         serviceName: '',
  //         serviceDescription: '',
  //         serviceTime: '',
  //         selectStaff: [{ employeeId: '' }],
  //         serviceAmount: '',
  //         repetitionCount: '',
  //         repetitionIntervalDays: '',
  //       });
  //       setRepeatService('');
  //     }
  //   } catch (error) {
  //     console.error('Error loading form data:', error);
  //     // Optionally close modal if critical error
  //     // setModalVisible(false);
  //   } finally {
  //     setIsLoadingEmployees(false);
  //     setIsLoadingCategories(false);
  //   }
  // };

  // ✅ Updated toggleModal function
const toggleModal = async () => {
  try {
    setModalVisible(!isModalVisible);

    if (!isModalVisible) {
      // Clear stored serviceName
      await AsyncStorage.removeItem('serviceName');

      // Start loading
      setIsLoadingEmployees(true);
      setIsLoadingCategories(true);

      // ✅ Reset form FIRST
      resetAddServiceForm();

      // Fetch data
      const [employeeResponse, categoryResponse] = await Promise.all([
        getAllEmployeeList(customerIds, idSalon),
        getAllServiceCategory(customerIds, idSalon)
      ]);

      if (employeeResponse?.data) {
        const activeEmployees = employeeResponse.data.filter(
          (d: any) => d.employeeStatus === 'active'
        );
        setEmployeeList(activeEmployees);
        console.log('Latest Employees List:', JSON.stringify(activeEmployees, null, 2));
      }

      if (categoryResponse?.data) {
        const activeCategories = categoryResponse.data.filter(
          (d: { serviceCategoryStatus: string }) => d.serviceCategoryStatus === 'active'
        );
        setAllCategory(activeCategories);
      }

      // ✅ Explicitly reset these states again (in case they're separate)
      setSelectedCategory(null);
      setRepeatService('');
      
      // ✅ If you have separate states for repeat count and interval, reset them too
      // setRepeatCount('');
      // setRepeatInterval('');
    }
  } catch (error) {
    console.error('Error loading form data:', error);
  } finally {
    setIsLoadingEmployees(false);
    setIsLoadingCategories(false);
  }
};

  const toggleUpdateModal = async (value: any) => {
    setServiceId(value.serviceId);

    await singleService(value);
    setUpdateModalVisible(true);
    setUpdateServiceFormData({
      serviceCategoryId: value.serviceCategoryId,
      serviceName: value.serviceName,
      avgProcessingTime: value.avgProcessingTime,
      serviceDescription: value.serviceDescription,
      selectStaff: [
        {
          employeeId: value.selectStaff.employeeId,
        },
      ],
      serviceAmount: value.currentServiceAmount,
    });
  };

  const getCustomerIdFromLocalStorage = async () => {
    try {
      const customerId = await AsyncStorage.getItem('customerId');
      const salonIds = await AsyncStorage.getItem('salonId');
      if (customerId !== null && salonIds !== null) {
        setCustomerId(customerId);
        setIdSalon(salonIds);
        getEmployeeList();
      } else {
        return null;
      }
    } catch (error) {
      return null;
    }
  };
  useEffect(() => {
    getCustomerIdFromLocalStorage();
  }, []);

  const deleteServicePopUp = async (data: any) => {
    setDeleteModalVisible(true);
    const obj = {
      customerId: data.customerId,
      salonId: data.salonId,
      serviceId: data.serviceId,
      serviceStatus: 'Inactive',
    };
    setDeleteData(obj);
  };

  const handleDelete = async (data: any) => {
    setDeleteModalVisible(true);
    const obj = {
      customerId: data.customerId,
      salonId: data.salonId,
      serviceId: data.serviceId,
      serviceStatus: 'Inactive',
    };
    setDeleteData(obj);
  };

  const handleInputChange = (key: any, value: any) => {
    setServiceFormData({ ...serviceFormData, [key]: value });
    if (vailidationErrors[key]) {
      setVailidationErrors(prev => ({
        ...prev,
        [key]: ''
      }));
    }

    // Real-time validation for repetitionIntervalDays
    if (key === 'repetitionIntervalDays' && value) {
      const intervalVal = parseInt(value, 10);
      if (!isNaN(intervalVal) && intervalVal > 90) {
        setVailidationErrors(prev => ({
          ...prev,
          repetitionIntervalDays: 'Service should be repeated within 90 days'
        }));
      }
    }

    if(key === 'repetitionCount' && value) {
      const countVal = parseInt(value, 10);
      if(!isNaN(countVal) && countVal > 60) {
        setVailidationErrors(prev => ({
          ...prev, 
          repetitionCount: 'Service repeat count should not be more than 60'
        }));
      }
    }
  };

  // Improved debouncing function
  const debounce = (func: any, wait: number) => {
    let timeout: NodeJS.Timeout;
    return function (...args: any) {
      clearTimeout(timeout);
      timeout = setTimeout(() => func(...args), wait);
    };
  };

  const handleSearch = (text: string) => {
    setSearchText(text);
    setSearch(text); // Update the search state that's used for filtering
    setSearchQuery(text); // Update searchQuery state as well
  };

  // const handleSubmit = async () => {
  //   console.log('handleSubmit called');
  //   try {
  //     setIsAdding(true);
  //     setVailidationErrors({});

  //     const error: any = {};

  //     if (!serviceFormData.serviceCategoryId?.trim()) {
  //       error.serviceCategoryName = 'This field is required';
  //     }
  //     if (!serviceFormData.serviceName?.trim()) {
  //       error.serviceName = 'This field is required';
  //     }
  //     if (serviceFormData.serviceName?.trim().length > 100) {
  //       setVailidationErrors(prev => ({
  //         ...prev,
  //         serviceName: 'Service name can’t exceed 100 characters',
  //       }));
  //       setIsAdding(false);
  //       return;
  //     }

  //     if (!serviceFormData.serviceAmount) {
  //       error.serviceAmount = 'This field is required';
  //     } else if (Number(serviceFormData.serviceAmount) > 999999999999999) {
  //       setVailidationErrors(prev => ({
  //         ...prev,
  //         serviceAmount: 'Service amount is too large. Use a smaller number',
  //       }));
  //       setIsAdding(false); // stop loading indicator
  //       return; // ⛔️ STOP form submission
  //     }
  //     // ✅ ADD REPETITION INTERVAL VALIDATION (90-day limit)
  //     // if (serviceFormData.repetitionIntervalDays && Number(serviceFormData.repetitionIntervalDays) > 90) {
  //     //   setVailidationErrors(prev => ({
  //     //     ...prev,
  //     //     repetitionIntervalDays: 'Service should be repeated within 90 days',
  //     //   }));
  //     //   setIsAdding(false); // stop loading indicator
  //     //   return; // ⛔️ STOP form submission
  //     // }
  //     // ✅ Repetition fields validation if repeatService === 'yes'
  //     if (repeatService === 'yes') {
  //       if (!serviceFormData.repetitionCount) {
  //         error.repetitionCount = 'This field is required';
  //       } else {
  //         const countVal = parseInt(serviceFormData.repetitionCount, 10);
  //         if (isNaN(countVal) || countVal <= 0) {
  //           error.repetitionCount = 'Please enter a valid number';
  //         }
  //       }

  //       if (!serviceFormData.repetitionIntervalDays) {
  //         error.repetitionIntervalDays = 'This field is required';
  //       } else {
  //         const intervalVal = parseInt(serviceFormData.repetitionIntervalDays, 10);
  //         if (isNaN(intervalVal) || intervalVal <= 0) {
  //           error.repetitionIntervalDays = 'Please enter a valid number';
  //         } else if (intervalVal > 90) {
  //           error.repetitionIntervalDays = 'Service should be repeated within 90 days';
  //         }
  //       }
  //     }


  //     // If there are errors, show them and stop submission
  //     if (Object.keys(error).length > 0) {
  //       setVailidationErrors(error);
  //       setIsAdding(false);
  //       return;
  //     }


  //     try {
  //       // Validate form data
  //       await serviceFormSchema.validate(serviceFormData, { abortEarly: false });
  //     } catch (validationError) {
  //       if (validationError instanceof yup.ValidationError) {
  //         const errors: any = {};
  //         validationError.inner.forEach((error: any) => {
  //           if (error.path) errors[error.path] = error.message;
  //         });
  //         setVailidationErrors({
  //           ...vailidationErrors,
  //           ...errors,
  //         });
  //         setIsAdding(false);
  //         return; // Stop submission if validation fails
  //       }
  //     }
  //     console.log('Validation passed, calling API...');

  //     const errors: any = {};
  //     if (!serviceFormData.serviceName?.trim()) {
  //       errors.serviceName = 'This field is required';
  //     }
  //     if (!serviceFormData.serviceAmount) {
  //       error.serviceAmount = 'This field is required';
  //     } else if (Number(serviceFormData.serviceAmount) > 999999999999999) {
  //       error.serviceAmount = 'Service amount is too large. Use a smaller number';
  //     }


  //     // if (!serviceFormData.avgProcessingTime?.trim()) {
  //     //   errors.avgProcessingTime = 'This field is required';
  //     // }

  //     // If there are errors, show them and stop submission
  //     if (Object.keys(errors).length > 0) {
  //       setVailidationErrors(errors);
  //       return;
  //     }

  //     console.log('Validation passed, calling API...');

  //     // const serviceData = {
  //     //   customerId: customerIds,
  //     //   salonId: idSalon,
  //     //   serviceName: serviceFormData.serviceName,
  //     //   serviceCategoryId: serviceFormData.serviceCategoryId,
  //     //   serviceProviderEmployees: serviceFormData.serviceProviderEmployees,
  //     //   serviceAmount: serviceFormData.serviceAmount,
  //     //   avgProcessingTime: serviceFormData.avgProcessingTime,
  //     //   repetitionInterval: Number(serviceFormData.repetitionIntervalDays) || 1,
  //     //   employeeCommission: serviceFormData.serviceProviderEmployees.reduce((acc: any, employeeId: string, index: number) => {
  //     //     acc[`employee${index + 1}`] = '0%';
  //     //     return acc;
  //     //   }, {}),
  //     //   serviceDescription: serviceFormData.serviceDescription
  //     // };

  //     // ✅ REMOVE STORED SERVICE NAME before hitting API
  //     await AsyncStorage.removeItem('serviceName');
  //     console.log('✅ Removed stored serviceName from AsyncStorage.');

  //     const serviceData = {
  //       customerId: customerIds,
  //       salonId: idSalon,
  //       serviceName: serviceFormData.serviceName,
  //       serviceCategoryId: serviceFormData.serviceCategoryId,
  //       serviceProviderEmployees: serviceFormData.serviceProviderEmployees,
  //       serviceAmount: Number(serviceFormData.serviceAmount),
  //       // avgProcessingTime: serviceFormData.avgProcessingTime,
  //       avgProcessingTime: Number(serviceFormData.avgProcessingTime), // This will be in minutes
  //       repetitionCount: serviceFormData.repetitionCount, // As per your required JSON format
  //       // repetitionIntervalDays: Number(serviceFormData.repetitionIntervalDays) || 1,
  //       repetitionIntervalDays: serviceFormData.repetitionIntervalDays
  //         ? Number(serviceFormData.repetitionIntervalDays)
  //         : "",
  //       defaultServiceCommission: serviceFormData.defaultServiceCommission
  //     };
  //     console.log('Final API Payload:', JSON.stringify(serviceData, null, 2));

  //     const response = await createService(serviceData);
  //     toggleModal();
  //     resetAddServiceForm();
  //     setSelectedCategory(null);

  //     // Refresh the service list
  //     await getAllList(customerIds, idSalon);

  //     console.log('API Response:', response);

  //     // Check if response was successful
  //     if (response?.status === 200 || response?.status === 201 || response?.data) {
  //       // ✅ Show success toast
  //       Toast.show({
  //         text1: 'Service created successfully',
  //         type: 'success',
  //         position: 'bottom',
  //         visibilityTime: 3000,
  //         autoHide: true,
  //       });

  //       // // ✅ Refresh service list immediately
  //       // await getAllList(customerIds, idSalon); // This should update the service list state

  //       // // ✅ Clear form
  //       // setServiceFormData({
  //       //   customerId: '',
  //       //   salonId: '',
  //       //   serviceId: '',
  //       //   serviceCategoryId: '',
  //       //   serviceCategoryName: '',
  //       //   serviceName: '',
  //       //   serviceDescription: '',
  //       //   serviceAmount: '',
  //       //   avgProcessingTime: '',
  //       //   repetitionCount: '',
  //       //   repetitionIntervalDays: '',
  //       //   serviceProviderEmployees: [],
  //       //   defaultServiceCommission: '',
  //       // });

  //       // resetAddServiceForm();
  //       // setSelectedCategory(null);

  //       // // ✅ Close modal *after* everything is done
  //       // setTimeout(() => {
  //       //   toggleModal();
  //       // }, 300);
  //     } else {
  //       throw new Error('Service creation failed');
  //     }
  //   } catch (error: any) {
  //     console.error('Error:', error);

  //     // Toast.show({
  //     //   text1: 'Error Creating Service',
  //     //   text2: error?.message || 'Something went wrong!',
  //     //   type: 'error',
  //     //   position: 'top',
  //     //   visibilityTime: 4000,
  //     // });
  //   } finally {
  //     setIsAdding(false);
  //   }

  //   function newFunction(error: any) {
  //     if (!serviceFormData.serviceProviderEmployees?.length) {
  //       error.selectemployees = 'This field is required';
  //     }
  //   }
  // };

  const handleSubmit = async () => {
    console.log('handleSubmit called');

    try {
      // Clear previous validation errors
      setVailidationErrors({});

      const error: any = {};

      // 🔥 VALIDATION LOGIC
      if (!serviceFormData.serviceCategoryId?.trim()) {
        error.serviceCategoryName = 'This field is required';
      }
      if (!serviceFormData.serviceName?.trim()) {
        error.serviceName = 'This field is required';
      }
      if (serviceFormData.serviceName?.trim().length > 100) {
        setVailidationErrors(prev => ({
          ...prev,
          serviceName: "Service name can't exceed 100 characters",
        }));
        return; // Stop submission
      }

      if (!serviceFormData.serviceAmount) {
        error.serviceAmount = 'This field is required';
      } else if (Number(serviceFormData.serviceAmount) > 999999999999999) {
        setVailidationErrors(prev => ({
          ...prev,
          serviceAmount: 'Service amount is too large. Use a smaller number',
        }));
        return; // Stop submission
      }

      // Repetition fields validation if repeatService === 'yes'
      if (repeatService === 'yes') {
        if (!serviceFormData.repetitionCount) {
          error.repetitionCount = 'This field is required';
        } else {
          const countVal = parseInt(serviceFormData.repetitionCount, 10);
          if (isNaN(countVal) || countVal <= 0) {
            error.repetitionCount = 'Please enter a valid number';
          } else if (countVal > 60) {
            error.repetitionCount = 'Service repeat count should not be more than 60';
          }
        }

        if (!serviceFormData.repetitionIntervalDays) {
          error.repetitionIntervalDays = 'This field is required';
        } else {
          const intervalVal = parseInt(serviceFormData.repetitionIntervalDays, 10);
          if (isNaN(intervalVal) || intervalVal <= 0) {
            error.repetitionIntervalDays = 'Please enter a valid number';
          } else if (intervalVal > 90) {
            error.repetitionIntervalDays = 'Service should be repeated within 90 days';
          }
        }
      }

      // If there are validation errors, show them and stop
      if (Object.keys(error).length > 0) {
        setVailidationErrors(error);
        return;
      }
      // ✅ Combine for Yup validation
      const dataToValidate = {
        ...serviceFormData,
        customerId: customerIds,
        salonId: idSalon,
      };


      // 🔥 YUP VALIDATION
      await serviceFormSchema.validate(dataToValidate, { abortEarly: false });

      console.log('✅ All validation passed, proceeding with API call...');

      // 🔥 CLOSE MODAL IMMEDIATELY after validation passes
      toggleModal();

      // 🔥 SHOW GLOBAL LOADER
      setIsAdding(true);

      // Remove stored service name
      await AsyncStorage.removeItem('serviceName');
      console.log('✅ Removed stored serviceName from AsyncStorage.');

      // Prepare API payload
      const serviceData = {
        customerId: customerIds,
        salonId: idSalon,
        serviceName: serviceFormData.serviceName,
        serviceCategoryId: serviceFormData.serviceCategoryId,
        serviceProviderEmployees: serviceFormData.serviceProviderEmployees,
        serviceAmount: Number(serviceFormData.serviceAmount),
        avgProcessingTime: Number(serviceFormData.avgProcessingTime),
        repetitionCount: serviceFormData.repetitionCount,
        repetitionIntervalDays: serviceFormData.repetitionIntervalDays
          ? Number(serviceFormData.repetitionIntervalDays)
          : "",
        defaultServiceCommission: serviceFormData.defaultServiceCommission
      };

      console.log('🚀 Final API Payload:', JSON.stringify(serviceData, null, 2));

      // 🔥 API CALL
      const response = await createService(serviceData);
      console.log('📡 API Response:', response);

      // 🔥 SUCCESS HANDLING
      if (response && (response?.status === 200 || response?.status === 201 || response?.data)) {
        console.log('✅ Service created successfully');

        // Reset form and refresh data
        resetAddServiceForm();
        setSelectedCategory(null);
        await getAllList(customerIds, idSalon);

        // Show success toast
        Toast.show({
          text1: 'Service created successfully',
          text1Style: { fontSize: 16 },
          type: 'success',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });

      } else {
        // If response doesn't indicate success, throw error
        throw new Error('Service creation failed - Invalid response');
      }

    } catch (error: any) {
      console.error('❌ Error in handleSubmit:', error);

      // Handle validation errors
      if (error instanceof yup.ValidationError) {
        console.log('❌ Yup validation error:', error);
        const errors: any = {};
        error.inner.forEach((e: any) => {
          if (e.path) errors[e.path] = e.message;
        });
        setVailidationErrors(errors);

        // Don't reopen modal for validation errors - they should be caught before modal closes
        return;
      }

      // Handle API errors - reopen modal
      console.log('❌ API error, reopening modal');
      toggleModal();

      // Show error toast
      Toast.show({
        text1: 'Error Creating Service',
        text2: error?.message || 'Something went wrong!',
        type: 'error',
        position: 'top',
        visibilityTime: 4000,
        autoHide: true,
      });

    } finally {
      // 🔥 ALWAYS STOP LOADER
      console.log('🔄 Stopping loader...');
      setIsAdding(false);
    }
  };

  const handleUpdate = async () => {
    if (
      vailidationErrors.serviceAmount == '' ||
      vailidationErrors.serviceName == '' ||
      vailidationErrors.avgProcessingTime == ''
    ) {
      try {
        setIsAdding(true);
        await serviceFormSchema.validate(updateServiceFormData, {
          abortEarly: false,
        });

        let res = await updateService({
          customerId: customerIds,
          salonId: idSalon,
          serviceId: serviceId,
          avgProcessingTime: updateServiceFormData.avgProcessingTime,
          serviceAmountId: serviceAmountId,
          serviceCategoryId: updateServiceFormData.serviceCategoryId,
          serviceName: updateServiceFormData.serviceName,
          serviceTime: '7:00',
          serviceDescription: updateServiceFormData.serviceDescription,
          selectStaff: [
            {
              employeeId: '67',
            },
          ],
          amountHistory: [
            {
              serviceAmount: updateServiceFormData.serviceAmount,
            },
          ],
        });

        await getAllList(customerIds, idSalon);
        setModalVisible(true);
        setServiceFormData({
          customerId: customerIds,
          salonId: idSalon,
          serviceId: serviceId,
          avgProcessingTime: '',
          serviceCategoryId: '',
          serviceName: '',
          serviceDescription: '',
          serviceTime: '',
          selectStaff: [{ employeeId: '' }],
          serviceAmount: '',
        });
        Toast.show({
          text1: 'Service updated successfully',
          text1Style: { fontSize: 16 },
          type: 'info',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
        setUpdateModalVisible(false);
        setVailidationErrors({
          serviceCategoryId: '',
          serviceName: '',
          serviceDescription: '',
          avgProcessingTime: '',
          serviceTime: '',
          selectStaff: [
            {
              employeeId: '',
            },
          ],
          serviceAmount: '',
          defaultServiceCommission: '',
        });
      } catch (error) {
        if (error instanceof yup.ValidationError) {
          const errors: any = {};
          error.inner.forEach((e: any) => {
            errors[e.path] = e.message;
          });
          setVailidationErrors(errors);
        } else {
          console.error('validation error:', error);
        }
      } finally {
        setIsAdding(false);
      }
    }
  };
  const debouncedHandleUpdate = debounce(handleUpdate, 1000);

  const handleDeletService = async () => {
    try {
      await deleteService(deleteData);
      await getAllList(customerId, idSalon);

      setDeleteModalVisible(false);
    } catch (err) { }
  };
  const debouncedHandleDelete = debounce(handleDeletService, 100);

  let lengthAmount = 0;
  useEffect(() => {
    if (serviceFormData.amountHistory) {
      lengthAmount = serviceFormData.amountHistory - 1;
    }
  }, [serviceFormData]);

  // const resetAddServiceForm = () => {
  //   setServiceFormData({
  //     customerId: '',
  //     salonId: '',
  //     serviceId: '',
  //     serviceCategoryId: '',
  //     serviceCategoryName: '',
  //     serviceName: '',
  //     serviceDescription: '',
  //     serviceAmount: '',
  //     avgProcessingTime: '',
  //     repetitionCount: '',
  //     repetitionIntervalDays: '',
  //     serviceProviderEmployees: [],
  //     defaultServiceCommission: '',
  //   });
  //   setVailidationErrors({
  //     serviceCategoryId: '',
  //     serviceName: '',
  //     serviceAmount: '',
  //     avgProcessingTime: '',
  //     serviceProviderEmployees: '',
  //     defaultServiceCommission: '',
  //     repetitionCount: '',
  //     repetitionIntervalDays: '',
  //   });
  // };

  
// ✅ Updated resetAddServiceForm function
const resetAddServiceForm = () => {
  setServiceFormData({
    customerId: customerIds, // Keep these as they're needed
    salonId: idSalon,       // Keep these as they're needed
    serviceId: '',
    serviceCategoryId: '',
    serviceCategoryName: '',
    serviceName: '',
    serviceDescription: '',
    serviceAmount: '',
    avgProcessingTime: '',
    repetitionCount: '',        // ✅ Make sure this matches your state
    repetitionIntervalDays: '', // ✅ Make sure this matches your state
    serviceProviderEmployees: [],
    defaultServiceCommission: '',
  });
  
  setVailidationErrors({
    serviceCategoryId: '',
    serviceCategoryName: '',
    serviceName: '',
    serviceDescription: '',
    serviceTime: '',
    serviceProviderEmployees: [{ employeeId: '' }],
    serviceAmount: '',
    avgProcessingTime: '',
    repetitionCount: '',        // ✅ Add these validation fields
    repetitionIntervalDays: '', // ✅ Add these validation fields
    selectemployees: '',
    defaultServiceCommission: '',
  });

  // ✅ Reset any additional states
  setSelectedCategory(null);
  setRepeatService(''); // This might be controlling repeat fields
};

  const handleUpdateInputChange = (name: string, value: any) => {
    setUpdateServiceFormData({ ...updateServiceFormData, [name]: value });

    setVailidationErrors({ ...vailidationErrors, [name]: '' });
    if (value !== '') {
      setVailidationErrors({ ...vailidationErrors, [name]: 'This field is required' });
    } else {
      setVailidationErrors({
        ...vailidationErrors,
        [name]: 'Service name is required',
      });
    }
  };
  // const filteredEmployees = employeeList.filter(employee =>
  //   employee.employeeName.toLowerCase().includes(searchQuery.toLowerCase()),
  // );
  const filteredEmployees = employeeList.filter(employee =>
    (employee?.employeeName ?? '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleServiceAmountChange = (amount: any) => {
    setUpdateServiceFormData((prevState: any) => ({
      ...prevState,
      serviceAmount: amount,
    }));
    if (amount !== '') {
      setVailidationErrors({ ...vailidationErrors, serviceAmount: '' });
    } else {
      setVailidationErrors({
        ...vailidationErrors,
        serviceAmount: 'Amount is required',
      });
    }
  };

  const servicesData: { [key: string]: { [key: string]: any[] } } = {}; // Define servicesData
  const filteredCategories = allCategory.filter((category: any) =>
    category.serviceCategoryName
      ?.toLowerCase()
      .includes(searchQuery.toLowerCase()),
  );
  useEffect(() => { }, [allCategory]);

  const handleServiceToggle = (service: string) => {
    if (expandedService === service && isModalVisible) {
      // If clicking the same service and modal is open, close it
      setModalVisible(false);
      setExpandedService(null);
    } else {
      // Open modal with new service's options
      setExpandedService(service);
      setCurrentSubOptions(servicesData[categoryName][service] || []);
      setModalVisible(true);
    }
  };
  const toggleCategoryModal = () => {
    setCategoryModalVisible(!isCategoryModalVisible);
  };
  const toggleemployeeModal = () => {
    setemployeeModalVisible(!isemployeeModalVisible);
  };

  const toggle = () => {
    setAddModalVisible(!isAddModalVisible);
    setCategoryName(''); // Reset input on close
  };

  // Add this function to fetch employees
  const fetchEmployees = async () => {
    try {
      setIsLoadingEmployees(true);
      const response = await getAllEmployeeList(serviceFormData.customerId, serviceFormData.salonId);
      if (response?.data) {
        setEmployeeList(response.data);
      }
    } catch (error) {
      console.error('Error fetching employees:', error);
      // Toast.show({
      //   text1: 'Error fetching employees',
      //   type: 'error',
      //   position: 'top',
      //   visibilityTime: 3000,
      // });
    } finally {
      setIsLoadingEmployees(false);
    }
  };
  useEffect(() => {
    fetchEmployees();
  }, []);;

  // const handleAddCategory = async () => {
  //   if (!categoryName.trim()) {
  //     setCategoryNameError('This field is required');
  //     return;
  //   }

  //   // Check if category already exists (case-insensitive)
  //   const categoryExists = allCategory.some(
  //     category => category.serviceCategoryName.toLowerCase() === categoryName.trim().toLowerCase()
  //   );

  //   if (categoryExists) {
  //     setCategoryNameError('This category already exists');
  //     return;
  //   }

  //   setCategoryNameError('');

  //   try {
  //     await createCategoryService(customerIds, idSalon, {
  //       serviceCategoryName: categoryName.trim(),
  //     });

  //     // Refresh the category list
  //     await getCategory(customerIds, idSalon);

  //     // Reset form and close modal
  //     setCategoryName('');
  //     setIsAddCategoryModalVisible(false); // Close the modal

  //     // Show success toast
  //     Toast.show({
  //       text1: 'Category added successfully',
  //       text1Style: { fontSize: 16 },
  //       type: 'success',
  //       position: 'bottom',
  //       visibilityTime: 3000,
  //       autoHide: true,
  //     });

  //   } catch (error) {
  //     Toast.show({
  //       text1: 'Failed to add category',
  //       text1Style: { fontSize: 14, color: 'red' },
  //       type: 'error',
  //       position: 'bottom',
  //       visibilityTime: 3000,
  //       autoHide: true,
  //     });
  //   }
  // };

  const handleAddCategory = async () => {
    const trimmedName = categoryName.trim();

    if (!trimmedName) {
      setCategoryNameError('This field is required');
      return;
    }

    if (trimmedName.length > 50) {
      setCategoryNameError("Category name can't exceed 50 characters");
      return;
    }

    // Check if category already exists (case-insensitive)
    const categoryExists = allCategory.some(
      category =>
        category.serviceCategoryName.toLowerCase() === trimmedName.toLowerCase()
    );

    if (categoryExists) {
      setCategoryNameError('This category already exists');
      return;
    }

    // Proceed to add
    setCategoryNameError('');
    setIsAdding(true); // ✅ show loader

    try {
      await createCategoryService(customerIds, idSalon, {
        serviceCategoryName: trimmedName,
      });

      await getCategory(customerIds, idSalon);

      setCategoryName('');
      setIsAddCategoryModalVisible(false);

      Toast.show({
        text1: 'Category added successfully',
        text1Style: { fontSize: 16 },
        type: 'success',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    } catch (error) {
      Toast.show({
        text1: 'Failed to add category',
        text1Style: { fontSize: 14, color: 'red' },
        type: 'error',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    } finally {
      setIsAdding(false); // ✅ reset loading
    }
  };


  // const formatProcessingTime = (totalSeconds) => {
  //   const total = parseInt(totalSeconds, 10);
  //   if (isNaN(total) || total === 0) return '-';

  //   const hrs = Math.floor(total / 3600);
  //   const minutes = Math.floor((total % 3600) / 60);
  //   // const secs = total % 60;

  //   let formatted = '';
  //   if (hrs > 0) formatted += `${hrs} hr${hrs > 1 ? 's' : ''} `;
  //   if (minutes > 0) formatted += `${minutes} min${minutes > 1 ? 's' : ''} `;
  //   // if (secs > 0) formatted += `${secs} sec${secs > 1 ? 's' : ''}`;

  //   return formatted.trim();
  // };

  const formatProcessingTime = (totalMinutes) => {
    const total = parseInt(totalMinutes, 10);
    if (isNaN(total) || total === 0) return '-';

    const Hours = Math.floor(total / 60);
    const Minutes = total % 60;

    let formatted = '';
    if (Hours > 0) formatted += `${Hours} Hour${Hours > 1 ? 's' : ''} `;
    if (Minutes > 0) formatted += `${Minutes} Minute${Minutes > 1 ? 's' : ''} `;

    return formatted.trim();
  };

  const formatIndianNumber = (amount: number | string) => {
    if (!amount || isNaN(Number(amount))) return '0';

    const [integerPart, decimalPart] = amount.toString().split('.');

    // Format only the integer part using Intl
    const formattedInteger = Number(integerPart).toLocaleString('en-IN');

    // Attach decimal part (limit to 2 digits if present)
    return decimalPart ? `${formattedInteger}.${decimalPart.slice(0, 2)}` : formattedInteger;
  };

  const sanitizeAmountInput = (input: string): string => {
    // Remove all characters except digits and dot
    let sanitized = input.replace(/[^0-9.]/g, '');

    // Split into parts by dot
    const parts = sanitized.split('.');
    const integerPart = parts[0].slice(0, 15); // Allow only first 15 digits before the dot
    const decimalPart = parts[1] ? parts[1].slice(0, 2) : '';

    // Reconstruct the final sanitized value
    return parts.length > 1 ? `${integerPart}.${decimalPart}` : integerPart;
  };


  // Somewhere in your component state:
  const [isServiceAmountFocused, setIsServiceAmountFocused] = useState(false);

  function onSelect(employee: Employee) {
    setSelectedEmployees(prevSelected => {
      let updatedEmployeeIds;
      if (prevSelected.includes(employee.employeeId)) {
        updatedEmployeeIds = prevSelected.filter(
          id => id !== employee.employeeId,
        );
      } else {
        updatedEmployeeIds = [...prevSelected, employee.employeeId];
      }
      return updatedEmployeeIds;
    });

    setSelectedEmployeeNames(prevNames => {
      let updatedNamesArray = prevNames ? prevNames.split(', ') : [];

      if (updatedNamesArray.includes(employee.employeeName)) {
        updatedNamesArray = updatedNamesArray.filter(
          name => name !== employee.employeeName,
        );
      } else {
        updatedNamesArray.push(employee.employeeName);
      }

      return updatedNamesArray.join(', '); // Convert array back to string
    });

    onClose(); // Close modal after selection
  }

  function onClose() {
    setemployeeModalVisible(false);
  }

  const toggleAddCategory = () => {
    setIsAddCategoryModalVisible(!isAddCategoryModalVisible);
    setCategoryName('');
    setCategoryNameError('');
  };

  // Add state for search focus
  const [searchFocused, setSearchFocused] = useState(false);

  // Add focus/blur handlers for search reset
  useEffect(() => {
    const unsubscribeBlur = navigation.addListener('blur', () => {
      // Reset search when leaving the screen
      setSearch('');
      setSearchText('');
      setSearchQuery('');
    });

    const unsubscribeFocus = navigation.addListener('focus', () => {
      // Reset search when returning to the screen
      setSearch('');
      setSearchText('');
      setSearchQuery('');
    });

    // Cleanup listeners
    return () => {
      unsubscribeBlur();
      unsubscribeFocus();
    };
  }, [navigation]);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, paddingBottom: responsiveHeight(-5) }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={[styles.container, {
        // backgroundColor: 'yellow'
      }]}>
        {/* <LinearGradient
          colors={['#E194D3', '#273186']}
          start={{ x: 0.65, y: 0.95 }}
          end={{ x: 0.41, y: 0.01 }}
          locations={[0, 1]}
          style={styles.headerGradient}
        >
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.menuButton}>
              <MaterialIcons name="menu" size={28} color="#fff" />
            </TouchableOpacity>
            <View style={styles.headerContent}>
              <Text style={styles.headerTitle}>Services</Text>
            </View>
          </View>
        </LinearGradient> */}

        <View style={{}}>
          <AppMainHeader 
           title='Services'
           leftButtonType='menu'
          />
        </View>

        <View style={[styles.searchContainer, searchFocused && {
          borderColor: '#273186',
          borderWidth: 1,
          shadowOpacity: 0.2,
        }]}>
          <Image
            source={require('../../assets/Icons/search.png')}
            style={{
              width: responsiveWidth(5),
              height: responsiveWidth(5),
              tintColor: '#7A92A5',
              marginHorizontal: responsiveWidth(2),
              resizeMode: 'contain',
              opacity: 0.7
            }}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by service name or amount"
            value={search}
            onChangeText={handleSearch}
            placeholderTextColor="#7A92A5"
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
          />
        </View>
        {(isLoading || isAdding) ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#8A2BE2" />
            <Text
              style={{
                color: '#8A2BE2',
                fontSize: responsiveFontSize(1.8),
                fontWeight: '500',
                marginTop: 5,
              }}>
              {isAdding ? 'Adding service...' : 'Loading services...'}
            </Text>
          </View>
        ) : filteredServices.length === 0 ? (
          <View style={[styles.emptyContainer, {
            // backgroundColor: 'red'
          }]}>
            <Image
              source={require('../../assets/Images/MaskGroup.png')}
              style={styles.emptyImage}
            />
            {search ? (
              <>
                <Text style={styles.emptyTitle}>
                  No services found
                </Text>
                <Text style={styles.emptySubtitle}>
                  We couldn't find any services matching "{search}"{'\n'}
                  Try adjusting your search or add a new service
                </Text>
              </>
            ) : (
              <>
                <Text style={{
                  color: '#000',
                  fontSize: 15,
                  fontWeight: '500',
                  marginBottom: responsiveHeight(1),
                }}>
                  No Services added yet
                </Text>
                <Text style={styles.emptySubtitle}>
                  Looks like you haven't added any services yet.{'\n'}
                  Tap '+' to add a new service!
                </Text>
              </>
            )}
          </View>
        ) : (
          <ScrollView style={[styles.containerr, {
            // backgroundColor: 'cyan',
            maxHeight: responsiveHeight(74),
          }]}
            showsHorizontalScrollIndicator={false}>
            {Object.entries(
              (filteredServices || []).reduce(
                (acc: Record<string, any[]>, value: any) => {
                  if (value?.serviceStatus === 'active') {
                    if (!acc[value?.serviceCategoryId]) {
                      acc[value?.serviceCategoryId] = [];
                    }
                    acc[value?.serviceCategoryId].push(value);
                  }
                  return acc;
                },
                {} as Record<string, any[]>,
              ),
            ).map(([_categoryId, services], categoryIndex) => (
              <View key={`category-${_categoryId}-${categoryIndex}`} 
              >
                {/* Services List */}
                {services
                  .sort((a, b) => {
                    const dateA = new Date(a.createdAt).getTime();
                    const dateB = new Date(b.createdAt).getTime();
                    return dateB - dateA; // Sort in descending order (newest to oldest)
                  })
                  .map((value, serviceIndex) => (
                    <View key={`service-${value.serviceId}-${serviceIndex}`}
                    >
                      <ScrollView style={{ }}>
                        <TouchableOpacity
                          style={styles.serviceCard}
                          onPress={() => singleService(value)}>
                          <View style={styles.serviceHeader}>
                            <Text style={styles.serviceName}>
                              {/* {value.serviceName.charAt(0).toUpperCase() + value.serviceName.slice(1)} */}
                              <StringReduce
                                // text={value.serviceName.charAt(0).toUpperCase() + value.serviceName.slice(1)}
                                text={capitalizeFirstLetter(value.serviceName)}
                                maxLength={20}
                              />
                            </Text>

                            <View style={styles.discountBadge}>
                              <Text style={styles.discountText}>
                                {value.defaultServiceCommission ? `${value.defaultServiceCommission}% commission` : 'No commission'}
                              </Text>
                            </View>

                          </View>

                          <View style={styles.categoryTag}>
                            <Text style={styles.categoryTagText}>
                              {/* {value.serviceCategoryName.charAt(0).toUpperCase() + value.serviceCategoryName.slice(1).toLowerCase()} */}
                              {capitalizeFirstLetter(value.serviceCategoryName)}
                            </Text>
                          </View>

                          <View style={styles.serviceFooter}>
                            {value.avgProcessingTime ? (
                              <View style={styles.timeContainer}>
                                <Image
                                  source={require('../../assets/Icons/clock.png')}
                                  style={styles.timeIcon}
                                />
                                <Text style={styles.timeText}>
                                  {formatProcessingTime(value.avgProcessingTime)}
                                </Text>
                              </View>
                            ) : null}


                            <View style={styles.priceContainer}>
                              {/* <Text style={styles.priceText}>₹{value.currentServiceAmount}</Text> */}
                              <Text style={styles.priceText}>
                                ₹{stringReduceNumber(formatIndianNumber(value.currentServiceAmount))}
                              </Text>
                            </View>
                          </View>
                        </TouchableOpacity>
                      </ScrollView>
                    </View>
                  ))}
              </View>
            ))}
          </ScrollView>
        )}
        {/* <TouchableOpacity
        onPress={toggleModal}
        style={styles.AddButtonContainer}>
        <LinearGradient
          colors={['#E194D3', '#273186']}
          start={{ x: 0.65, y: 0.95 }}
          end={{ x: 0.41, y: 0.01 }}
          locations={[0, 1]}
          style={styles.AddButtonCircular}>
          <Text style={styles.AddText}>+</Text>
        </LinearGradient>
      </TouchableOpacity> */}
        {!isKeyboardVisible && (
          <TouchableOpacity
            onPress={toggleModal}
            style={styles.AddButtonContainer}>
            <LinearGradient
              colors={['#E194D3', '#273186']}
              start={{ x: 0.65, y: 0.95 }}
              end={{ x: 0.41, y: 0.01 }}
              locations={[0, 1]}
              style={styles.AddButtonCircular}>
              <Text style={styles.AddText}>+</Text>
            </LinearGradient>
          </TouchableOpacity>
        )}


        {isModalVisible ? null : (
          <Modal
            isVisible={addModalVisiblee}
            animationIn="slideInUp"
            animationOut="slideOutDown"
            // onBackdropPress={toggleModal}
            useNativeDriver={true}
            hideModalContentWhileAnimating={true}
            animationInTiming={300}
            animationOutTiming={300}
            backdropOpacity={0.3}
            style={{
              margin: 0,
              marginHorizontal: responsiveWidth(4),
              justifyContent: 'flex-end',
              // height: responsiveHeight(80),
              marginTop: responsiveHeight(10),
            }}
          >
            <View style={{
              height: '99%',
              backgroundColor: '#fff',
              borderRadius: responsiveWidth(5),
              overflow: 'hidden',
            }}>
              {/* Gradient Header */}
              <LinearGradient
                colors={['#273186', '#E194D3']}
                start={{ x: 0.1, y: 0.1 }}
                end={{ x: 1, y: 0.5 }}
                style={{
                  borderTopLeftRadius: responsiveWidth(5),
                  borderTopRightRadius: responsiveWidth(5),
                  paddingVertical: responsiveHeight(3),
                  alignItems: 'center',
                }}
              >
                <Text style={{
                  color: '#fff',
                  fontSize: responsiveFontSize(2.5),
                  fontWeight: '700',
                }}>Add Service</Text>
              </LinearGradient>

              {/* White Box */}
              <ScrollView
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                style={{
                  backgroundColor: '#fff',
                  borderBottomLeftRadius: responsiveWidth(5),
                  borderBottomRightRadius: responsiveWidth(5),
                  paddingTop: responsiveHeight(2),
                  paddingBottom: 5,
                  shadowColor: '#000',
                  shadowOpacity: 0.08,
                  shadowRadius: 8,
                  elevation: 5,
                  height: responsiveHeight(80),
                }}>
                <ScrollView
                  // keyboardShouldPersistTaps="handled"
                  contentContainerStyle={{
                    paddingHorizontal: responsiveWidth(3.5), // Restore modal padding
                    paddingBottom: responsiveHeight(12),
                    flexGrow: 1,
                  }}
                // showsVerticalScrollIndicator={false}
                >
                  {/* Category Dropdown + Add Button */}
                  <View style={{ marginBottom: responsiveHeight(1) }}>
                    <Text style={{
                      color: '#666',
                      fontSize: responsiveFontSize(1.6),
                      fontWeight: '500',
                      // marginLeft: responsiveWidth(2),
                      marginTop: responsiveHeight(1),
                      marginBottom: responsiveHeight(1),
                    }}>Service category *</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: responsiveHeight(0) }}>
                      <Dropdown
                        style={{
                          backgroundColor: '#f5f5f5',
                          borderRadius: responsiveWidth(3),
                          paddingHorizontal: responsiveWidth(4),
                          height: responsiveHeight(6),
                          flex: 1,
                          borderWidth: 0,
                        }}
                        itemTextStyle={{
                          color: '#000',
                          fontSize: responsiveFontSize(1.7),
                          paddingVertical: responsiveHeight(0.5)
                        }}
                        placeholderStyle={{
                          color: '#888',
                          fontSize: responsiveFontSize(1.7),
                          paddingVertical: responsiveHeight(0.5)
                        }}
                        selectedTextStyle={{
                          color: '#000',
                          fontSize: responsiveFontSize(1.7),
                          paddingVertical: responsiveHeight(0.5)
                        }}
                        inputSearchStyle={{ color: 'black', fontSize: responsiveFontSize(2), borderRadius: responsiveWidth(3) }}
                        containerStyle={{
                          borderRadius: responsiveWidth(2),
                          marginHorizontal: responsiveWidth(0.5),
                          marginVertical: responsiveHeight(0.2),
                          overflow: 'hidden',
                          width: '71%',
                        }}
                        data={allCategory.length > 0
                          ? allCategory
                            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                            .map(category => ({
                              categoryId: category.serviceCategoryId,
                              // categoryName: category.serviceCategoryName.charAt(0).toUpperCase() + category.serviceCategoryName.slice(1),
                              categoryName: capitalizeFirstLetter(category.serviceCategoryName),
                              disabled: false
                            }))
                          : [{
                            categoryId: 'no-categories',
                            categoryName: 'No categories found',
                            disabled: true
                          }]
                        }
                        maxHeight={responsiveHeight(40)}
                        labelField="categoryName"
                        valueField="categoryId"
                        placeholder="Select service category"
                        search
                        searchPlaceholder='Search category'
                        value={selectedCategory?.categoryId}
                        onFocus={() => setShowDropdown(true)}
                        onBlur={() => setShowDropdown(false)}
                        onChange={item => {
                          if (!item.disabled) {
                            handleCategorySelect(item);
                          }
                        }}
                        disable={isLoadingCategories}
                        iconStyle={{ tintColor: '#6643b5' }}
                        renderItem={(item, selected) => (
                          <View style={{
                            paddingVertical: responsiveHeight(1),
                            paddingHorizontal: responsiveWidth(3),
                            borderRadius: responsiveWidth(2),
                            backgroundColor: selected ? '#E194D3' : 'transparent'
                          }}>
                            <Text style={{
                              color: item.disabled ? '#888' : (selected ? '#000' : '#000'),
                              fontSize: responsiveFontSize(1.7),
                              paddingVertical: responsiveHeight(0.5),
                              paddingLeft: responsiveWidth(2),
                            }}>
                              {item.categoryName}
                            </Text>
                          </View>
                        )}
                      />
                      <TouchableOpacity
                        onPress={toggleAddCategory}
                        style={{
                          marginLeft: responsiveWidth(3),
                          height: responsiveHeight(5),
                          width: responsiveHeight(5),
                          borderRadius: responsiveHeight(2.5),
                          overflow: 'hidden',
                          zIndex: 1,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}>
                        <LinearGradient
                          colors={['#E194D3', '#273186']}
                          start={{ x: 0.65, y: 0.95 }}
                          end={{ x: 0.41, y: 0.01 }}
                          locations={[0, 1]}
                          style={{
                            flex: 1,
                            width: '100%',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          <Text style={{
                            color: '#fff',
                            fontSize: responsiveFontSize(2.5),
                            fontWeight: '400',
                            textAlign: 'center',
                            lineHeight: responsiveHeight(4),
                            height: responsiveHeight(4)
                          }}>+</Text>
                        </LinearGradient>
                      </TouchableOpacity>
                    </View>
                    {vailidationErrors.serviceCategoryName && (
                      <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginTop: responsiveHeight(1) }}>{vailidationErrors.serviceCategoryName}</Text>
                    )}
                  </View>

                  {/* Service Name */}
                  <View style={{ marginBottom: responsiveHeight(0), }}>
                    <Text style={{
                      color: '#666',
                      fontSize: responsiveFontSize(1.6),
                      fontWeight: '500',
                      // marginLeft: responsiveWidth(2),
                      marginTop: responsiveHeight(1),
                      marginBottom: responsiveHeight(1),
                    }}>Service name *</Text>
                    <TextInput
                      style={{
                        backgroundColor: '#f5f5f5',
                        borderRadius: responsiveWidth(3),
                        paddingHorizontal: responsiveWidth(4),
                        height: responsiveHeight(6),
                        marginBottom: responsiveHeight(1),
                        fontSize: responsiveFontSize(1.7),
                        borderWidth: 0,
                        color: '#000',
                        fontWeight: '400'
                      }}
                      placeholder="Enter service name"
                      placeholderTextColor="#888"
                      value={serviceFormData.serviceName}
                      // onChangeText={text => {
                      //   if (text.length <= 30) {
                      //     handleInputChange('serviceName', text);
                      //   }
                      // }}
                      // maxLength={30}
                      onChangeText={text => {
                        handleInputChange('serviceName', text);

                        if (text.trim().length > 100) {
                          setVailidationErrors(prev => ({
                            ...prev,
                            serviceName: 'Service name can’t exceed 100 characters',
                          }));
                        } else if (!text.trim()) {
                          setVailidationErrors(prev => ({
                            ...prev,
                            serviceName: 'This field is required',
                          }));
                        } else {
                          setVailidationErrors(prev => {
                            const updated = { ...prev };
                            delete updated.serviceName;
                            return updated;
                          });
                        }
                      }}
                      // Storing in async storage
                      onBlur={async () => {
                        try {
                          if (serviceFormData.serviceName?.trim()) {
                            await AsyncStorage.setItem('serviceName', serviceFormData.serviceName.trim());
                          }
                        } catch (error) {
                          console.log('Failed to save service name in AsyncStorage:', error);
                        }
                      }}

                    />
                    {vailidationErrors.serviceName && (
                      <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), }}>{vailidationErrors.serviceName}</Text>
                    )}
                  </View>

                  {/* Service amount */}
                  <View style={{ marginBottom: responsiveHeight(0) }}>
                    <Text style={{
                      color: '#666',
                      fontSize: responsiveFontSize(1.6),
                      fontWeight: '500',
                      // marginLeft: responsiveWidth(2),
                      marginTop: responsiveHeight(1),
                      marginBottom: responsiveHeight(1),
                    }}>Service amount *</Text>
                    {/* <TextInput
                    style={{
                      backgroundColor: '#f5f5f5',
                      borderRadius: responsiveWidth(3),
                      paddingHorizontal: responsiveWidth(4),
                      height: responsiveHeight(6),
                      marginBottom: responsiveHeight(1),
                      fontSize: responsiveFontSize(1.7),
                      borderWidth: 0,
                      color: '#000',
                      fontWeight: '400'
                    }}
                    placeholder="Enter service amount"
                    placeholderTextColor="#888"
                    keyboardType="numeric"
                    value={
                      isServiceAmountFocused || serviceFormData.serviceAmount === ''
                        ? serviceFormData.serviceAmount
                        : formatIndianNumber(serviceFormData.serviceAmount)
                    }
                    onFocus={() => setIsServiceAmountFocused(true)}
                    onBlur={() => setIsServiceAmountFocused(false)}
                    onChangeText={text => {
                      // Accept empty string or valid numbers (including 0)
                      if (text === '' || (/^\d*\.?\d{0,2}$/.test(text) && !isNaN(Number(text)))) {
                        handleInputChange('serviceAmount', text);
                      }
                    }}
                  /> */}
                    <TextInput
                      style={{
                        backgroundColor: '#f5f5f5',
                        borderRadius: responsiveWidth(3),
                        paddingHorizontal: responsiveWidth(4),
                        height: responsiveHeight(6),
                        marginBottom: responsiveHeight(1),
                        fontSize: responsiveFontSize(1.7),
                        borderWidth: 0,
                        color: '#000',
                        fontWeight: '400',
                      }}
                      placeholder="Enter service amount"
                      placeholderTextColor="#888"
                      keyboardType="decimal-pad"
                      // value={
                      //   isServiceAmountFocused || serviceFormData.serviceAmount === ''
                      //     ? serviceFormData.serviceAmount
                      //     : formatIndianNumber(serviceFormData.serviceAmount)
                      // }
                      value={serviceFormData.serviceAmount?.toString() ?? ''}

                      onFocus={() => setIsServiceAmountFocused(true)}
                      onBlur={() => setIsServiceAmountFocused(false)}
                      // onChangeText={(text) => {
                      //   handleInputChange('serviceAmount', text);

                      //   const amount = Number(text);

                      //   if (!isNaN(amount) && amount > 999999999999999) {
                      //     setVailidationErrors((prev) => ({
                      //       ...prev,
                      //       serviceAmount: 'Service amount is too large. Use a smaller number',
                      //     }));
                      //   } else {
                      //     setVailidationErrors((prev) => ({
                      //       ...prev,
                      //       serviceAmount: '',
                      //     }));
                      //   }
                      // }}
                      onChangeText={(text) => {
                        const sanitized = sanitizeAmountInput(text);
                        handleInputChange('serviceAmount', sanitized);

                        const amount = Number(sanitized);
                        if (!isNaN(amount) && amount > 999999999999999) {
                          setVailidationErrors((prev) => ({
                            ...prev,
                            serviceAmount: 'Service amount is too large. Use a smaller number',
                          }));
                        } else {
                          setVailidationErrors((prev) => ({
                            ...prev,
                            serviceAmount: '',
                          }));
                        }
                      }}
                    />


                    {vailidationErrors.serviceAmount && (
                      <Text
                        style={{
                          color: 'red',
                          fontSize: responsiveFontSize(1.4),
                          marginBottom: responsiveHeight(1),
                        }}
                      >
                        {vailidationErrors.serviceAmount}
                      </Text>
                    )}
                  </View>


                  {/* Service processing time */}
                  <View style={{ marginBottom: responsiveHeight(0.5) }}>
                    <Text style={{
                      color: '#666',
                      fontSize: responsiveFontSize(1.6),
                      fontWeight: '500',
                      // marginLeft: responsiveWidth(2),
                      marginTop: responsiveHeight(1),
                      marginBottom: responsiveHeight(1),
                    }}>Service duration</Text>

                    <TouchableOpacity
                      onPress={() => setShowTimeModal(true)}
                      style={{
                        backgroundColor: '#f5f5f5',
                        borderRadius: responsiveWidth(3),
                        paddingHorizontal: responsiveWidth(4),
                        height: responsiveHeight(6),
                        justifyContent: 'center',
                        marginBottom: vailidationErrors.avgProcessingTime ? responsiveHeight(0.5) : responsiveHeight(1),
                      }}
                    >
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Text
                          style={{
                            fontSize: responsiveFontSize(1.7),
                            color: serviceFormData.avgProcessingTime ? '#000' : '#888',
                          }}
                        >
                          {/* {serviceFormData.avgProcessingTime
                          ? `${Math.floor(Number(serviceFormData.avgProcessingTime) / 60)} hr ${Number(serviceFormData.avgProcessingTime) % 60} minutes`
                          : 'Select service duration'} */}
                          {serviceFormData.avgProcessingTime
                            ? formatProcessingTime(serviceFormData.avgProcessingTime)
                            : 'Select service duration'}

                        </Text>
                        <Ionicons name="time-outline" size={18} color="#888" style={{ marginLeft: 10 }} />
                        {/* <Image
                                source={require('../../assets/Icons/clock.png')}
                                style={styles.timeIcon}
                              /> */}
                      </View>
                    </TouchableOpacity>


                    <Modal visible={showTimeModal} transparent animationType="slide" style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)', margin: 0, alignItems: 'center', paddingBottom: 0 }}>
                      <View style={{
                        backgroundColor: '#fff',
                        marginTop: responsiveHeight(81),
                        width: responsiveWidth(92),
                        borderTopLeftRadius: responsiveWidth(5),
                        borderTopRightRadius: responsiveWidth(5),
                        paddingBottom: responsiveHeight(-12),
                        height: responsiveHeight(37),

                      }}>
                        <LinearGradient
                          colors={['#273186', '#E194D3']}
                          start={{ x: 0.1, y: 0.1 }}
                          end={{ x: 1, y: 0.5 }}
                          style={{
                            borderTopLeftRadius: responsiveWidth(5),
                            borderTopRightRadius: responsiveWidth(5),
                            paddingVertical: responsiveHeight(3),
                            alignItems: 'center',
                          }}
                        >
                          <Text style={{
                            color: '#fff',
                            fontSize: responsiveFontSize(2.5),
                            fontWeight: '700',
                          }}>Service Duration</Text>
                        </LinearGradient>

                        <View style={{ paddingHorizontal: responsiveWidth(5), paddingTop: responsiveHeight(2) }}>
                          <View style={{ flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center', marginBottom: responsiveHeight(2) }}>
                            <Text style={{
                              color: '#666',
                              fontSize: responsiveFontSize(1.8),
                              fontWeight: '500',
                              width: 100,
                              textAlign: 'center'
                            }}>Hourss</Text>
                            <Text style={{
                              color: '#666',
                              fontSize: responsiveFontSize(1.8),
                              fontWeight: '500',
                              width: 100,
                              textAlign: 'center'
                            }}>Minutes</Text>
                          </View>
                          <View style={{ flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center' }}>
                            <WheelPicker
                              selectedItem={selectedHourss}
                              data={HoursItems}
                              onItemSelected={index => setSelectedHourss(index)}
                              style={{ width: 100, height: 150 }}
                              selectedItemTextFontFamily="System"
                              itemTextFontFamily="System"
                            />
                            <WheelPicker
                              selectedItem={selectedMinutes}
                              data={minuteItems}
                              onItemSelected={index => setSelectedMinutes(index)}
                              style={{ width: 100, height: 150 }}
                              selectedItemTextFontFamily="System"
                              itemTextFontFamily="System"
                            />
                            {/* <WheelPicker
                            selectedItem={selectedSeconds}
                            data={secondItems}
                            onItemSelected={index => setSelectedSeconds(index)}
                            style={{ width: 100, height: 150 }}
                            selectedItemTextFontFamily="System"
                            itemTextFontFamily="System"
                          /> */}
                          </View>

                          {/* Buttons Row */}

                        </View>

                      </View>
                      <View style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        paddingHorizontal: responsiveWidth(0), // Reduced padding
                        paddingBottom: responsiveHeight(1),
                        marginHorizontal: responsiveWidth(4),
                        gap: 4,
                        // borderTopWidth: 1,

                        backgroundColor: '#fff',
                        // marginTop: responsiveHeight(0.6), paddingVertical: responsiveWidth(-2)
                      }}>
                        <TouchableOpacity
                          style={{
                            backgroundColor: '#fff',
                            borderRadius: 10,
                            borderWidth: 1.5,
                            borderColor: '#E8E7E7',
                            flex: 1,
                            height: responsiveHeight(6),
                            justifyContent: 'center',
                            alignItems: 'center',
                            marginHorizontal: responsiveWidth(4),
                            marginRight: 0,
                          }}
                          onPress={() => setShowTimeModal(false)}
                        >
                          <Text style={{ color: '#888282', fontWeight: '700', fontSize: responsiveFontSize(2) }}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={{ flex: 1, height: responsiveHeight(6), borderRadius: 10, overflow: 'hidden', marginHorizontal: responsiveWidth(4), }}
                          // onPress={() => {
                          //   // const totalMinutes = selectedHourss * 60 + selectedMinutes + (selectedSeconds >= 30 ? 1 : 0);
                          //   // handleInputChange('avgProcessingTime', totalMinutes.toString());
                          //   const totalSeconds = selectedHourss * 3600 + selectedMinutes * 60 + selectedSeconds;
                          //   handleInputChange('avgProcessingTime', totalSeconds.toString());

                          //   setShowTimeModal(false);
                          //   setVailidationErrors(prev => ({ ...prev, avgProcessingTime: '' }));
                          // }}
                          onPress={() => {
                            const totalMinutes = selectedHourss * 60 + selectedMinutes;
                            handleInputChange('avgProcessingTime', totalMinutes.toString());

                            setShowTimeModal(false);
                            setVailidationErrors(prev => ({ ...prev, avgProcessingTime: '' }));
                          }}
                        >
                          <LinearGradient
                            colors={['#273186', '#E194D3']}
                            start={{ x: 0.1, y: 0.1 }}
                            end={{ x: 1, y: 0.5 }}
                            style={{
                              borderRadius: responsiveWidth(2),
                              height: responsiveHeight(6),
                              justifyContent: 'center',
                              alignItems: 'center',
                            }}
                          >
                            <Text style={{ color: '#fff', fontWeight: '700', fontSize: responsiveFontSize(2) }}>Add</Text>
                          </LinearGradient>
                        </TouchableOpacity>
                      </View>
                    </Modal>


                    {/* <Text style={{
                    color: '#888', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1),
                    

                  }}>
                    Service duration is calculated in minutes.
                  </Text> */}
                  </View>

                  {/* Repetition interval */}
                  {/* <View style={{ marginBottom: responsiveHeight(1) }}>
                    <TextInput
                      style={{
                        backgroundColor: '#f5f5f5',
                        borderRadius: responsiveWidth(3),
                        paddingHorizontal: responsiveWidth(4),
                        height: responsiveHeight(6),
                        marginBottom: vailidationErrors.repetitionIntervalDays ? responsiveHeight(0.5) : responsiveHeight(1),
                        fontSize: responsiveFontSize(1.8),
                        borderWidth: 0,
                        color: '#000',
                        fontWeight: '400'
                      }}
                      placeholder="Repetition interval "
                      placeholderTextColor="#888"
                      keyboardType="numeric"
                      value={serviceFormData.repetitionIntervalDays}
                      onChangeText={text => {
                        const numericValue = text.replace(/[^0-9]/g, '');
                        handleInputChange('repetitionIntervalDays', numericValue);
                      }}
                    />
                    <Text style={{ color: '#888', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                      Repetition interval is calculated in days.
                    </Text>

                    {serviceFormData.repetitionIntervalDays?.length > 3 && (
                      <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                        Not more than 3 digits can be entered
                      </Text>
                    )}
                  </View> */}

                  <View style={{ marginBottom: responsiveHeight(0), display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', }}>
                    <Text style={{ fontSize: responsiveFontSize(1.7), color: 'grey', marginBottom: responsiveHeight(1) }}>
                      Would you like to repeat this service?
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: responsiveHeight(1), }}>
                      <TouchableOpacity onPress={() => setRepeatService('yes')} style={{ flexDirection: 'row', alignItems: 'center', marginRight: responsiveWidth(5) }}>
                        <View style={{
                          height: 12,
                          width: 12,
                          borderRadius: 12,
                          borderWidth: 1,
                          borderColor: '#7E57C2',
                          alignItems: 'center',
                          justifyContent: 'center',
                          marginRight: 5,
                        }}>
                          {repeatService === 'yes' && <View style={{
                            height: 8,
                            width: 8,
                            borderRadius: 6,
                            backgroundColor: '#7E57C2',
                          }} />}
                        </View>
                        <Text style={{ fontSize: responsiveFontSize(1.6), color: '#000' }}>Yes</Text>
                      </TouchableOpacity>

                      <TouchableOpacity onPress={() => setRepeatService('no')} style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <View style={{
                          height: 12,
                          width: 12,
                          borderRadius: 12,
                          borderWidth: 1,
                          borderColor: '#7E57C2',
                          alignItems: 'center',
                          justifyContent: 'center',
                          marginRight: 5,
                        }}>
                          {repeatService === 'no' && <View style={{
                            height: 8,
                            width: 8,
                            borderRadius: 6,
                            backgroundColor: '#7E57C2',
                          }} />}
                        </View>
                        <Text style={{ fontSize: responsiveFontSize(1.6), color: '#000' }}>No</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  {repeatService === 'yes' && (

                    <View style={{ marginBottom: responsiveHeight(1) }}>
                      <Text style={{
                        color: '#666',
                        fontSize: responsiveFontSize(1.6),
                        fontWeight: '500',
                        marginTop: responsiveHeight(1),
                        marginBottom: responsiveHeight(1),
                      }}>
                        {/* Repetition Interval */}
                        Service repeat count *
                      </Text>
                      <TextInput
                        style={{
                          backgroundColor: '#f5f5f5',
                          borderRadius: responsiveWidth(3),
                          paddingHorizontal: responsiveWidth(4),
                          height: responsiveHeight(6),
                          marginBottom: vailidationErrors.repetitionIntervalDays ? responsiveHeight(0.5) : responsiveHeight(1),
                          fontSize: responsiveFontSize(1.7),
                          borderWidth: 0,
                          color: '#000',
                          fontWeight: '400',
                          // marginTop: responsiveHeight(-2)
                        }}
                        placeholder="Enter service repeat count"
                        placeholderTextColor="#888"
                        keyboardType="numeric"
                        value={serviceFormData.repetitionCount}
                        // onChangeText={text => {
                        //   const numericValue = text.replace(/[^0-9]/g, '');
                        //   handleInputChange('repetitionIntervalDays', numericValue);
                        // }}
                        onChangeText={text => {
                          const numericValue = text.replace(/[^0-9]/g, '');
                          handleInputChange('repetitionCount', numericValue);
                        }}
                      />
                      {vailidationErrors.repetitionCount && (
                        <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginTop: responsiveHeight(0.5) }}>{vailidationErrors.repetitionCount}</Text>
                      )}

                      <Text style={{
                        color: '#666',
                        fontSize: responsiveFontSize(1.6),
                        fontWeight: '500',
                        marginTop: responsiveHeight(1),
                        marginBottom: responsiveHeight(1),
                      }}>
                        {/* Repetition Interval */}
                        Repeat interval (in days) *
                      </Text>
                      <TextInput
                        style={{
                          backgroundColor: '#f5f5f5',
                          borderRadius: responsiveWidth(3),
                          paddingHorizontal: responsiveWidth(4),
                          height: responsiveHeight(6),
                          marginBottom: vailidationErrors.repetitionIntervalDays ? responsiveHeight(0.5) : responsiveHeight(1),
                          fontSize: responsiveFontSize(1.7),
                          borderWidth: 0,
                          color: '#000',
                          fontWeight: '400',
                          // marginTop: responsiveHeight(-2)
                        }}
                        placeholder="Enter number of days (e.g., 15, 30, 45)"
                        placeholderTextColor="#888"
                        keyboardType="numeric"
                        value={serviceFormData.repetitionIntervalDays}
                        // onChangeText={text => {
                        //   const numericValue = text.replace(/[^0-9]/g, '');
                        //   handleInputChange('repetitionIntervalDays', numericValue);
                        // }}
                        onChangeText={text => {
                          const numericValue = text.replace(/[^0-9]/g, '');
                          handleInputChange('repetitionIntervalDays', numericValue);
                        }}
                      />
                      <Text style={{
                        color: '#888', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(0),
                      }}>
                        Repetition interval should be between 1 to 90 days.
                      </Text>
                      {/* {parseInt(serviceFormData.repetitionIntervalDays) > 90 && (
                        <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(0), marginTop: responsiveHeight(1) }}>
                          Service should be repeated within 90 days
                        </Text>
                      )} */}
                      {vailidationErrors.repetitionIntervalDays && (
                        <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(0), marginTop: responsiveHeight(0.5) }}>{vailidationErrors.repetitionIntervalDays}</Text>
                      )}
                    </View>
                  )}


                  <View style={{ marginBottom: responsiveHeight(0) }}>
                    <Text style={{
                      color: '#666',
                      fontSize: responsiveFontSize(1.6),
                      fontWeight: '500',
                      marginTop: responsiveHeight(1),
                      marginBottom: responsiveHeight(1),
                    }}>Select employees</Text>
                    <View style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                    }}>
                      {employeeList.length === 0 ? (
                        <View
                          style={{
                            backgroundColor: '#f5f5f5',
                            borderRadius: responsiveWidth(3),
                            paddingHorizontal: responsiveWidth(4),
                            height: responsiveHeight(6),
                            width: '83%',
                            justifyContent: 'center',
                            marginBottom: responsiveHeight(1)
                          }}>
                          <Text
                            style={{
                              color: '#888',
                              fontSize: responsiveFontSize(1.7),
                            }}>
                            No employees found
                          </Text>
                        </View>
                      ) : (
                        <View style={{ flexDirection: 'row', alignItems: 'center', width: '83%', }}>
                          <View style={{ flex: 1, }}>
                            <Dropdown
                              key={dropdownKey} // ✅ Force re-render when key changes
                              onFocus={fetchEmployees}
                              style={{
                                backgroundColor: '#f5f5f5',
                                borderRadius: responsiveWidth(3),
                                paddingHorizontal: responsiveWidth(4),
                                height: responsiveHeight(6),
                                marginBottom: responsiveHeight(1),
                                borderWidth: 0,
                              }}
                              itemTextStyle={{
                                color: '#000',
                                fontSize: responsiveFontSize(1.7),
                                paddingVertical: responsiveHeight(0.5),
                              }}
                              placeholderStyle={{
                                color: '#888',
                                fontSize: responsiveFontSize(1.7),
                                paddingVertical: responsiveHeight(0.5),
                              }}
                              selectedTextStyle={{
                                color: '#000',
                                fontSize: responsiveFontSize(1.7),
                                paddingVertical: responsiveHeight(0.5),
                              }}
                              containerStyle={{
                                borderRadius: responsiveWidth(3),
                                backgroundColor: '#FFFFFF',
                                marginTop: 2,
                                elevation: 5,
                                shadowColor: '#000',
                                shadowOffset: { width: 0, height: 2 },
                                shadowOpacity: 0.1,
                                shadowRadius: 4,
                              }}
                              inputSearchStyle={{ color: 'black', fontSize: responsiveFontSize(2), borderRadius: responsiveWidth(3) }}
                              data={employeeList
                                // .filter(employee => !serviceFormData.serviceProviderEmployees?.includes(employee.employeeId))
                                .map(employee => ({
                                  label: employee.employeeName,
                                  value: employee.employeeId,
                                }))}
                              maxHeight={180}
                              labelField="label"
                              valueField="value"
                              search
                              searchPlaceholder="Search employee"
                              value={null}
                              // value=''
                              placeholder="Select employees" // ✅ Add explicit placeholder
                              onChange={item => {
                                if (item) {
                                  const currentSelected = serviceFormData.serviceProviderEmployees || [];
                                  const isAlreadySelected = currentSelected.includes(item.value);

                                  let newSelected;
                                  if (isAlreadySelected) {
                                    newSelected = currentSelected.filter(id => id !== item.value);
                                  } else {
                                    newSelected = [...currentSelected, item.value];
                                  }

                                  handleInputChange('serviceProviderEmployees', newSelected);
                                  setVailidationErrors(prev => ({
                                    ...prev,
                                    selectemployees: '',
                                  }));
                                }
                              }}
                              // renderLeftIcon={() => (
                              //   <ScrollView
                              //     horizontal
                              //     showsHorizontalScrollIndicator={false}
                              //     style={{
                              //       flex: 1,
                              //       minWidth: responsiveWidth(50),
                              //       maxWidth: responsiveWidth(80),
                              //     }}
                              //     contentContainerStyle={{
                              //       alignItems: 'center',
                              //       flexGrow: 1,
                              //       paddingRight: responsiveWidth(2),
                              //     }}>
                              //     {serviceFormData.serviceProviderEmployees?.length > 0 ? (
                              //       employeeList
                              //         .filter(emp => serviceFormData.serviceProviderEmployees.includes(emp.employeeId))
                              //         .map(emp => (
                              //           <TouchableOpacity
                              //             key={emp.employeeId}
                              //             onPress={() => {
                              //               const newSelected = serviceFormData.serviceProviderEmployees.filter(
                              //                 id => id !== emp.employeeId
                              //               );
                              //               handleInputChange('serviceProviderEmployees', newSelected);
                              //             }}
                              //             style={{
                              //               backgroundColor: '#F4F6F8',
                              //               paddingHorizontal: responsiveWidth(2),
                              //               paddingVertical: responsiveHeight(0.5),
                              //               borderRadius: responsiveWidth(2),
                              //               marginRight: responsiveWidth(1),
                              //               flexDirection: 'row',
                              //               alignItems: 'center',
                              //               minWidth: responsiveWidth(20),
                              //               maxWidth: responsiveWidth(40),
                              //             }}>
                              //             <Text
                              //               style={{
                              //                 color: '#000',
                              //                 fontSize: responsiveFontSize(1.6),
                              //                 marginRight: responsiveWidth(1),
                              //                 flexShrink: 1,
                              //               }}
                              //               numberOfLines={1}>
                              //               {emp.employeeName}
                              //             </Text>
                              //             <Text
                              //               style={{
                              //                 color: '#6643b5',
                              //                 fontSize: responsiveFontSize(1.8),
                              //                 fontWeight: 'bold',
                              //                 marginLeft: responsiveWidth(1),
                              //               }}>
                              //               ×
                              //             </Text>
                              //           </TouchableOpacity>
                              //         ))
                              //     ) : (
                              //       <Text
                              //         style={{
                              //           color: '#888',
                              //           fontSize: responsiveFontSize(1.7),
                              //           paddingVertical: responsiveHeight(0.5),
                              //         }}>
                              //         Select employees
                              //       </Text>
                              //     )}
                              //   </ScrollView>
                              // )}
                              renderLeftIcon={() => (
                                <ScrollView
                                  horizontal
                                  showsHorizontalScrollIndicator={false}
                                  style={{
                                    flex: 1,
                                    minWidth: responsiveWidth(50),
                                    maxWidth: responsiveWidth(80),
                                  }}
                                  contentContainerStyle={{
                                    alignItems: 'center',
                                    flexGrow: 1,
                                    paddingRight: responsiveWidth(2),
                                  }}>
                                  {serviceFormData.serviceProviderEmployees?.length > 0 ? (
                                    // ✅ Show selected employees as chips
                                    (() => {
                                      const selectedEmployees = employeeList.filter(emp =>
                                        serviceFormData.serviceProviderEmployees.includes(emp.employeeId)
                                      );

                                      // ✅ If no matching employees found, show placeholder
                                      if (selectedEmployees.length === 0) {
                                        return (
                                          <Text
                                            style={{
                                              color: '#888',
                                              fontSize: responsiveFontSize(1.7),
                                              paddingVertical: responsiveHeight(0.5),
                                            }}>
                                            Select employees
                                          </Text>
                                        );
                                      }

                                      // ✅ Show selected employee chips
                                      return selectedEmployees.map(emp => (
                                        <TouchableOpacity
                                          key={emp.employeeId}
                                          onPress={() => {
                                            const newSelected = serviceFormData.serviceProviderEmployees.filter(
                                              id => id !== emp.employeeId
                                            );
                                            handleInputChange('serviceProviderEmployees', newSelected);
                                          }}
                                          style={{
                                            backgroundColor: '#F4F6F8',
                                            paddingHorizontal: responsiveWidth(2),
                                            paddingVertical: responsiveHeight(0.5),
                                            borderRadius: responsiveWidth(2),
                                            marginRight: responsiveWidth(1),
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            minWidth: responsiveWidth(20),
                                            maxWidth: responsiveWidth(40),
                                          }}>
                                          <Text
                                            style={{
                                              color: '#000',
                                              fontSize: responsiveFontSize(1.6),
                                              marginRight: responsiveWidth(1),
                                              flexShrink: 1,
                                            }}
                                            numberOfLines={1}>
                                            {emp.employeeName}
                                          </Text>
                                          <Text
                                            style={{
                                              color: '#6643b5',
                                              fontSize: responsiveFontSize(1.8),
                                              fontWeight: 'bold',
                                              marginLeft: responsiveWidth(1),
                                            }}>
                                            ×
                                          </Text>
                                        </TouchableOpacity>
                                      ));
                                    })()
                                  ) : (
                                    // ✅ Show placeholder only when no employees are selected
                                    <Text
                                      style={{
                                        color: '#888',
                                        fontSize: responsiveFontSize(1.7),
                                        paddingVertical: responsiveHeight(0.5),
                                      }}>
                                      Select employees
                                    </Text>
                                  )}
                                </ScrollView>
                              )}
                              iconStyle={{
                                tintColor: '#6643b5',
                                // marginRight: responsiveWidth(15),
                                marginLeft: responsiveWidth(8),
                                backgroundColor: '#f5f5f5',
                              }}
                              activeColor="#E194D3" // ye line me change kiya h
                              itemContainerStyle={{
                                borderRadius: responsiveWidth(2), // ye line me change kiya h
                                marginHorizontal: responsiveWidth(1), // ye line me change kiya h
                                marginVertical: responsiveHeight(0.2), // ye line me change kiya h
                                overflow: 'hidden', // ye line me change kiya h
                              }}
                              renderItem={(item, selected) => {
                                const isSelected = serviceFormData.serviceProviderEmployees?.includes(item.value);
                                return (
                                  <View
                                    style={{
                                      paddingVertical: responsiveHeight(1), // ye line me change kiya h
                                      paddingHorizontal: responsiveWidth(3), // ye line me change kiya h
                                      borderRadius: responsiveWidth(2), // ye line me change kiya h
                                      backgroundColor: isSelected ? '#E194D3' : 'transparent', // ye line me change kiya h
                                    }}>
                                    <Text
                                      style={{
                                        // color: isSelected ? '#6643b5' : '#000',
                                        color: '#000',
                                        fontSize: responsiveFontSize(1.7),
                                        paddingVertical: responsiveHeight(0.5),
                                        paddingLeft: responsiveWidth(2),
                                      }}>
                                      {item.label}
                                    </Text>
                                  </View>
                                );
                              }}
                              //  placeholder="Select employees"
                              selectedTextProps={{
                                numberOfLines: 1,
                                ellipsizeMode: 'tail',
                              }}
                            />
                          </View>
                        </View>
                      )}

                      {/* ➕ Add button */}
                      <TouchableOpacity
                        // onPress={() => {
                        //   navigation.navigate('Employee', {
                        //     openAddEmployeeModal: true,
                        //     fromAddService: true, // ✅ flag to track source
                        //   });
                        // }}
                        onPress={() => setShowEmployeeModal(true)}
                        style={{
                          marginLeft: responsiveWidth(2),
                          marginTop: responsiveHeight(-1),
                          // backgroundColor: '#6643b5',
                          borderRadius: responsiveWidth(2),
                          width: responsiveHeight(6),
                          height: responsiveHeight(6),
                          justifyContent: 'center',
                          alignItems: 'center',
                        }}>
                        <LinearGradient
                          colors={['#E194D3', '#273186']}
                          start={{ x: 0.65, y: 0.95 }}
                          end={{ x: 0.41, y: 0.01 }}
                          locations={[0, 1]}
                          style={{
                            height: responsiveHeight(5),
                            width: responsiveHeight(5),
                            borderRadius: responsiveHeight(3),
                            justifyContent: 'center',
                            alignItems: 'center',
                            overflow: 'hidden',
                          }}
                        >
                          <Text style={{ color: '#fff', fontSize: responsiveFontSize(2.5), fontWeight: 'bold' }}>+</Text>
                        </LinearGradient>
                      </TouchableOpacity>

                    </View>

                    <Text
                      style={{
                        color: '#888',
                        fontSize: responsiveFontSize(1.4),
                        marginBottom: responsiveHeight(1),
                        marginTop: responsiveHeight(0),
                      }}>
                      Select the employees who will be delivering this service.
                    </Text>
                  </View>

                  <EmployeeFormModal
                    visible={showEmployeeModal}
                    setVisible={setShowEmployeeModal}
                    onClose={() => {
                      setShowEmployeeModal(false);
                      fetchEmployees(); // Refresh employee list after closing
                      setDropdownKey(prev => prev + 1); // ✅ Force dropdown refresh
                    }}
                    onSubmit={async (newEmployee) => {
                      try {
                        // Close the modal first
                        setShowEmployeeModal(false);

                        // Add the new employee to the list
                        setEmployeeList((prev) => [...prev, newEmployee]);

                        // Update selected employees
                        handleInputChange('serviceProviderEmployees', [
                          ...(serviceFormData.serviceProviderEmployees || []),
                          newEmployee.employeeId,
                        ]);

                        // ✅ Force dropdown refresh immediately
                        setDropdownKey(prev => prev + 1);

                        // Refresh the employee list after short delay
                        setTimeout(async () => {
                          await fetchEmployees();
                          // Force another refresh
                          setDropdownKey(prev => prev + 1);
                        }, 100);

                      } catch (error) {
                        console.error('Error handling new employee:', error);
                      }
                    }}
                  />

                  <View style={{ marginBottom: responsiveHeight(0) }}>
                    <Text style={{
                      color: '#666',
                      fontSize: responsiveFontSize(1.6),
                      fontWeight: '500',
                      marginTop: responsiveHeight(1),
                      marginBottom: responsiveHeight(1),
                    }}>Service commission</Text>
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        backgroundColor: '#f5f5f5',
                        borderRadius: responsiveWidth(3),
                        paddingHorizontal: responsiveWidth(4),
                        height: responsiveHeight(6),
                        marginBottom: responsiveHeight(1),
                      }}
                    >
                      <TextInput
                        style={{
                          flex: 1,
                          fontSize: responsiveFontSize(1.7),
                          borderWidth: 0,
                          color: '#000',
                          fontWeight: '400',
                        }}
                        placeholder="Enter service commission"
                        placeholderTextColor="#888"
                        keyboardType="numeric"
                        value={serviceFormData.defaultServiceCommission}
                        onChangeText={text => {
                          const numericValue = text.replace(/[^0-9]/g, '');
                          handleInputChange('defaultServiceCommission', numericValue);
                        }}
                        maxLength={3}
                      />
                      {serviceFormData.defaultServiceCommission?.length > 0 && (
                        <Text style={{ fontSize: responsiveFontSize(1.8), color: '#000' }}>%</Text>
                      )}
                    </View>

                    {Number(serviceFormData.defaultServiceCommission) > 100 && (
                      <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1) }}>
                        Commission can't exceed 100%
                      </Text>
                    )}

                    <Text style={{ color: '#888', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), }}>
                      Service commission should be given in percentage.
                    </Text>

                    {/* {vailidationErrors.defaultServiceCommission && (
    <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
      {vailidationErrors.defaultServiceCommission}
    </Text>
  )} */}
                  </View>


                </ScrollView>
              </ScrollView>
            </View>
            {/* Buttons Row */}
            <View style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              backgroundColor: '#fff',
              marginTop: responsiveHeight(-8),
              marginBottom: responsiveHeight(0),
              padding: 8,
              gap: 2,
            }}>
              <TouchableOpacity
                style={{
                  backgroundColor: '#fff',
                  borderRadius: 10,
                  borderWidth: 1.5,
                  borderColor: '#E8E7E7',
                  flex: 1,
                  height: responsiveHeight(6),
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginHorizontal: responsiveWidth(2),
                  marginRight: 6,
                }}
                onPress={toggleModal}
              >
                <Text style={{ color: '#888282', fontWeight: '700', fontSize: responsiveFontSize(2) }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{ flex: 1, height: responsiveHeight(6), borderRadius: 10, overflow: 'hidden', marginHorizontal: responsiveWidth(2), }}
                onPress={handleSubmit}
                disabled={isAdding || (serviceFormData.repetitionIntervalDays?.length > 3)}
              >
                <LinearGradient
                  colors={['#273186', '#E194D3']}
                  start={{ x: 0.1, y: 0.1 }}
                  end={{ x: 1, y: 0.5 }}
                  style={{
                    borderRadius: responsiveWidth(2),
                    height: responsiveHeight(6),
                    justifyContent: 'center',
                    alignItems: 'center',
                    // opacity: serviceFormData.repetitionIntervalDays?.length > 3 ? 0.5 : 1
                  }}
                >
                  <Text style={{ color: '#fff', fontWeight: '700', fontSize: responsiveFontSize(2) }}>
                    {isAdding ? 'Adding...' : 'Add'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </Modal>
        )}

        <Modal isVisible={updateModalVisible}>
          <View>
            <View style={styles.AddServiceBox}>
              <View>
                <Text style={styles.InputHeading}>Add Category</Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      borderColor: vailidationErrors.serviceCategoryId
                        ? 'red'
                        : 'white',
                    },
                  ]}
                  placeholder="Enter Category"
                  placeholderTextColor="grey"
                  value={
                    updateServiceFormData &&
                    updateServiceFormData.serviceCategoryId
                  }
                  onChange={(item: any) => {
                    setSelectedCategory(item);
                    handleUpdateInputChange(
                      'serviceCategoryId',
                      item.serviceCategoryId,
                    );
                  }}
                />
                {vailidationErrors.serviceCategoryId ? (
                  <Text style={{ color: 'red', marginLeft: 25, marginTop: 5 }}>
                    {vailidationErrors.serviceCategoryId}
                  </Text>
                ) : null}
              </View>
              <View>
                <Text style={styles.InputHeading}> Add Service</Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      borderColor: vailidationErrors.serviceName
                        ? 'red'
                        : 'white',
                    },
                  ]}
                  placeholder="Enter Service"
                  placeholderTextColor={'grey'}
                  value={updateServiceFormData.serviceName}
                  onChangeText={text => {
                    if (text.length <= 30) {
                      handleUpdateInputChange('serviceName', text);
                    }
                  }}
                  maxLength={30}
                />
                <Text style={{ color: '#888', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                  {updateServiceFormData.serviceName?.length || 0}/30 characters
                </Text>
                {vailidationErrors.serviceName ? (
                  <Text style={{ color: 'red', marginLeft: 25, marginTop: 5 }}>
                    {vailidationErrors?.serviceName}
                  </Text>
                ) : null}
              </View>
              <View>
                <Text style={styles.InputHeading}>Amount</Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      borderColor: vailidationErrors.serviceAmount
                        ? 'red'
                        : 'white',
                    },
                  ]}
                  placeholder="Enter Amount"
                  keyboardType="numeric"
                  placeholderTextColor={'grey'}
                  value={updateServiceFormData?.serviceAmount}
                  onChangeText={handleServiceAmountChange}
                />
                {vailidationErrors.serviceAmount ? (
                  <Text style={{ color: 'red', marginLeft: 25, marginTop: 5 }}>
                    {vailidationErrors.serviceAmount}
                  </Text>
                ) : null}
              </View>
              <View style={styles.btnFlex}>
                <TouchableOpacity
                  style={styles.CancalBtn}
                  onPress={() => {
                    setUpdateModalVisible(false),
                      setVailidationErrors({
                        serviceCategoryId: '',
                        serviceName: '',
                        serviceDescription: '',
                        serviceTime: '',
                        selectStaff: [
                          {
                            employeeId: '',
                          },
                        ],
                        serviceAmount: '',
                      });
                  }}>
                  <Text style={styles.CancalText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.UpdateBtn}
                  onPress={() => {
                    debouncedHandleUpdate();
                  }}
                  disabled={isAdding}>
                  <Text style={styles.UpdateText}>
                    {' '}
                    {isAdding ? 'Updating...' : 'Update'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        <Modal isVisible={deleteModalVisible} animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <Text style={styles.modalText}>
                Are you sure you want to delete Service?
              </Text>
              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={[styles.popUpButtons, styles.cancelButton]}
                  onPress={() => setDeleteModalVisible(false)}>
                  <Text style={styles.buttonText}>No</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.popUpButtons, styles.deleteButton]}
                  onPress={() => debouncedHandleDelete()}>
                  <Text style={[styles.buttonTextt, styles.deleteButtonText]}>
                    Yes
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* Custom Exit Modal */}
        <Modal
          isVisible={isExitModalVisible}
          // onBackdropPress={() => setIsExitModalVisible(false)}
          backdropOpacity={0.5}
          animationIn="fadeIn"
          animationOut="fadeOut"
          useNativeDriver={true}  // Add this line
          hideModalContentWhileAnimating={true}  // Add this line
          animationInTiming={300}  // Add this line
          animationOutTiming={300}>
          <View style={styles.modalExitOverlay}>
            <View style={styles.modalExitContainer}>
              <Text style={styles.modalExitText}>
                Are you sure you want to exit ScissorTrack?
              </Text>
              <View style={styles.modalExitButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelExitButton]}
                  onPress={() => setIsExitModalVisible(false)}>
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <LinearGradient colors={['#E194D3', '#273186']}
                  start={{ x: 0.65, y: 0.95 }}
                  end={{ x: 0.41, y: 0.01 }}
                  locations={[0, 1]}
                  style={{
                    borderRadius: 6,
                    alignItems: 'center',
                    justifyContent: 'center',
                    alignSelf: 'center',
                  }}>
                  <TouchableOpacity
                    style={[styles.modalButton,]}
                    onPress={handleExitApp}>
                    <Text style={[styles.buttonExitText, { color: 'white', textAlign: 'center' }]}>Exit</Text>
                  </TouchableOpacity>
                </LinearGradient>
              </View>
            </View>
          </View>
        </Modal>

        {/* Add Category Modal */}
        <Modal
          isVisible={isAddCategoryModalVisible}
          animationIn="slideInUp"
          animationOut="slideOutDown"
          // onBackdropPress={toggleAddCategory}
          useNativeDriver={true}
          hideModalContentWhileAnimating={true}
          animationInTiming={300}
          animationOutTiming={300}
          backdropOpacity={0.3}
          style={{
            margin: 0,
            justifyContent: 'flex-end',
            marginHorizontal: responsiveWidth(4),
          }}
        >
          <View style={styles.container2}>
            <LinearGradient
              colors={['#E194D3', '#273186']}
              start={{ x: 0.65, y: 0.95 }}
              end={{ x: 0.41, y: 0.01 }}
              locations={[0, 1]}
              style={styles.modalHeader}
            >
              <Text style={styles.modalHeaderText}>Add Category</Text>
            </LinearGradient>

            <View style={styles.AddServiceBox}>
              <Text style={{
                color: '#666',
                fontSize: responsiveFontSize(1.6),
                fontWeight: '500',
                marginTop: responsiveHeight(2),
              }}>Service category *</Text>
              <TextInput
                style={{
                  backgroundColor: '#f5f5f5',
                  borderRadius: responsiveWidth(3),
                  paddingHorizontal: responsiveWidth(4),
                  height: responsiveHeight(6),
                  marginBottom: responsiveHeight(1),
                  marginHorizontal: responsiveWidth(0),
                  fontSize: responsiveFontSize(1.8),
                  borderWidth: 0,
                  color: '#000',
                  marginTop: responsiveHeight(1),
                }}
                placeholder="Enter category name"
                value={categoryName}
                placeholderTextColor={'grey'}
                // onChangeText={text => {
                //   if (text.length <= 25) {
                //     setCategoryName(text);
                //     setCategoryNameError('');
                //   }
                // }}
                onChangeText={text => {
                  setCategoryName(text);
                  if (text.trim().length > 50) {
                    setCategoryNameError("Category name can't exceed 50 characters");
                  } else {
                    setCategoryNameError('');
                  }
                }}

              // maxLength={50}
              />
              {categoryNameError ? (
                <Text style={styles.errorText}>{categoryNameError}</Text>
              ) : null}

              {/* <Text style={{ color: '#888', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
              {categoryName?.length || 0}/25 characters
            </Text> */}

              <View style={[styles.btnFlex, {
                paddingBottom: 0,
              }]}>
                <TouchableOpacity
                  // style={[styles.CancalBtn, {
                  //   flex: 1, height: responsiveHeight(6),
                  //   marginRight: responsiveWidth(2),
                  // }]}
                  style={{
                    backgroundColor: '#fff',
                    borderRadius: 10,
                    borderWidth: 1.5,
                    borderColor: '#E8E7E7',
                    flex: 1,
                    height: responsiveHeight(6),
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginHorizontal: responsiveWidth(2),
                    marginRight: 6,
                  }}
                  onPress={toggleAddCategory}>
                  <Text style={styles.CancalText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  // style={[styles.UpdateBtn, {
                  //   flex: 1, height: responsiveHeight(6),
                  // }]}
                  style={{ flex: 1, height: responsiveHeight(6), borderRadius: 10, overflow: 'hidden', marginHorizontal: responsiveWidth(2), }}
                  onPress={handleAddCategory}>
                  <LinearGradient
                    colors={['#E194D3', '#273186']}
                    start={{ x: 0.65, y: 0.95 }}
                    end={{ x: 0.41, y: 0.01 }}
                    locations={[0, 1]}
                    // style={styles.updateBtnGradient}
                    style={{
                      borderRadius: responsiveWidth(2),
                      height: responsiveHeight(6),
                      justifyContent: 'center',
                      alignItems: 'center',
                      // opacity: serviceFormData.repetitionIntervalDays?.length > 3 ? 0.5 : 1
                    }}
                  >
                    <Text style={styles.UpdateText}>
                      {/* Add */}
                      {isAdding ? 'Adding...' : 'Add'}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </KeyboardAvoidingView>
  );
};

export default DashboardServices;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  containerr: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 0, // Removed extra padding

    marginHorizontal: responsiveWidth(-3.2),
    // marginBottom: responsiveHeight(8),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',

  },
  title: {
    fontSize: responsiveFontSize(2.5),
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: responsiveHeight(1),
    marginHorizontal: responsiveWidth(8),
  },
  searchContainer: {
    height: responsiveHeight(5.5),
    backgroundColor: '#F5F5F8',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(2),
    marginTop: responsiveHeight(2),
    marginHorizontal: responsiveWidth(5.2),
    marginBottom: responsiveHeight(1),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: responsiveFontSize(1.7),
    color: '#1A1A1A',
    fontWeight: '400',
    paddingVertical: 0,
    paddingTop: 0,
    paddingBottom: 0,
    marginTop: 0,
    marginBottom: 0,
    height: responsiveHeight(5.5),
  },
  categoryContainer: {
    flexDirection: 'row',
    marginBottom: responsiveHeight(2),
  },
  categoryButton: {
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(1),
    borderRadius: 20,
    marginRight: responsiveWidth(2),
    backgroundColor: '#F5F5F8',
  },
  categoryButtonActive: {
    backgroundColor: '#6643B5',
  },
  categoryText: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
    fontWeight: '500',
  },
  categoryTextActive: {
    color: '#FFF',
  },
  serviceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: responsiveWidth(2),
    paddingHorizontal: responsiveWidth(3.2),
    marginBottom: responsiveHeight(1),
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginHorizontal: responsiveWidth(8), // Matches search bar
    marginTop: responsiveHeight(1),
  },
  serviceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: responsiveHeight(1),
  },
  serviceName: {
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
    color: '#1A1A1A',
  },
  editIcon: {
    width: responsiveWidth(5),
    height: responsiveWidth(5),
    tintColor: '#9CA3AF',
  },
  serviceDescription: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
    marginBottom: responsiveHeight(1),
  },
  serviceFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeIcon: {
    width: responsiveWidth(5),
    height: responsiveWidth(5),
    tintColor: '#6643B5',
    marginRight: responsiveWidth(2),
  },
  timeText: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
  },
  priceContainer: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  priceText: {
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
    color: '#1A1A1A',
    marginRight: responsiveWidth(2),
  },
  discountBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: responsiveWidth(2),
    paddingVertical: responsiveHeight(0.5),
    borderRadius: 12,
  },
  discountText: {
    fontSize: responsiveFontSize(1.4),
    color: '#4CAF50',
    fontWeight: '500',
  },
  categoryTag: {
    backgroundColor: '#F3EEFF',
    paddingHorizontal: responsiveWidth(3),
    paddingVertical: responsiveHeight(0.5),
    borderRadius: 16,
    alignSelf: 'flex-start',
    marginBottom: responsiveHeight(1),
  },
  categoryTagText: {
    color: '#6643B5',
    fontSize: responsiveFontSize(1.4),
    fontWeight: '500',
  },
  input: {
    height: responsiveHeight(5), // Reduced height
    width: '100%',
    borderRadius: responsiveWidth(2),
    backgroundColor: '#f5f5f5',
    paddingHorizontal: responsiveWidth(3), // Reduced padding
    marginTop: responsiveHeight(0.5), // Reduced margin
    color: '#000',
    fontSize: responsiveFontSize(1.5), // Slightly smaller font
    marginHorizontal: responsiveWidth(0),
  },
  inputs: {
    height: responsiveHeight(5), // Reduced height
    width: '105%',
    borderRadius: responsiveWidth(2),
    backgroundColor: '#f5f5f5',
    paddingHorizontal: responsiveWidth(3), // Reduced padding
    marginTop: responsiveHeight(0.5), // Reduced margin
    color: '#000',
    fontSize: responsiveFontSize(1.5), // Slightly smaller font
    marginHorizontal: responsiveWidth(0),
  },
  InputHeading: {
    color: 'rgba(0, 0, 0, 0.5)',
    marginLeft: responsiveWidth(6),
    marginTop: responsiveHeight(3),
    fontWeight: '700',
  },
  InputFlex: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-evenly',
  },
  InputHeadings: {
    color: 'rgba(0, 0, 0, 0.5)',
    marginLeft: responsiveWidth(3),
    marginTop: responsiveHeight(1),
    fontSize: 10,
  },

  AddBtn: {
    height: responsiveHeight(5),
    width: responsiveWidth(20),
    borderRadius: responsiveWidth(10),
    backgroundColor: 'rgba(23, 4, 42, 1)',
    marginTop: responsiveHeight(3),
    marginBottom: responsiveHeight(2),
  },
  AddBtnText: {
    color: 'white',
    alignSelf: 'center',
    marginTop: responsiveHeight(1),
  },
  btnFlex: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(0), // Reduced padding
    paddingVertical: responsiveHeight(1.5),
    // borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    backgroundColor: '#fff',
    marginTop: responsiveHeight(1),
    gap: 4,
  },
  AddServiceBox: {
    backgroundColor: '#fff',
    padding: responsiveWidth(2), // Reduced padding
    paddingHorizontal: responsiveWidth(3), // Slightly more horizontal padding
  },
  addserviceView: {
    backgroundColor: '#fff',
    height: responsiveHeight(8),
    position: 'relative',
    borderRadius: responsiveWidth(5),
  },
  FormHeading: {
    color: '#000' /* Black color */,
    fontSize: responsiveFontSize(2.2),
    fontWeight: '700',
    marginLeft: responsiveWidth(7),
    marginTop: responsiveHeight(3),
    marginBottom: responsiveHeight(1),
  },
  AddServiceBox2: {
    height: responsiveHeight(85),
    width: responsiveWidth(90),
    borderRadius: responsiveWidth(5),
    backgroundColor: 'white',
    alignSelf: 'center',
  },
  button: {
    height: responsiveHeight(6),
    width: responsiveWidth(55),
    backgroundColor: 'rgba(55, 20, 98, 0.9)',
    // alignSelf: 'center',
    borderRadius: responsiveWidth(10),
    marginTop: responsiveHeight(2),
    // marginBottom: responsiveHeight(3),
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
  inputSearchStyle: {
    height: 40,
    width: responsiveWidth(76),
    fontSize: 16,
    color: 'black',
  },
  inputSearchStyles: {
    height: 40,
    width: responsiveWidth(35),
    fontSize: 16,
    color: 'black',
  },
  placeholderStyle: {
    fontSize: responsiveFontSize(1.8),
    color: '#888',
    fontWeight: '400',
  },
  selectedTextStyle: {
    fontSize: responsiveFontSize(1.8),
    color: '#000',
    fontWeight: '400',
  },
  buttonFlex: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginBottom: 10,
  },
  // list: {
  //   height: responsiveHeight(6),
  //   width: responsiveWidth(100),
  //   borderBottomWidth: 1,
  //   borderTopWidth: 1,
  //   borderColor: 'rgba(158, 153, 153, 0.45)',
  //   display: 'flex',
  //   flexDirection: 'row',
  //   justifyContent: 'space-around',
  //   alignItems: 'center',
  //   marginTop: responsiveHeight(2),
  // },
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
  innercart: {
    height: responsiveHeight(5),
    width: responsiveWidth(90),
    backgroundColor: 'white',
    borderRadius: responsiveWidth(3),
    marginVertical: responsiveWidth(4),
    marginTop: 30,
    alignSelf: 'center',
    elevation: 2,
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    // gap: 20,
    shadowColor: '#171717',
    shadowOffset: { width: -2, height: 4 },
    // shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  haircutCardTxt: {
    fontSize: responsiveFontSize(2.3),
    color: '#271447',
    fontWeight: '700',
  },
  Hoursstxt: {
    color: '#271447',
    marginTop: responsiveHeight(1.5),
  },
  amount: {
    color: '#271447',
    fontSize: responsiveFontSize(2.7),
    fontWeight: '600',
  },
  secondamount: {
    color: 'green',
    fontSize: responsiveFontSize(2.5),
  },
  rupeeIcon: {
    color: '#271447',
  },
  discount: {
    color: '#271447',
    fontWeight: '500',
    fontSize: responsiveFontSize(1.7),
    marginTop: responsiveHeight(0.7),
  },

  editIcon: {
    tintColor: 'blue',
    height: responsiveHeight(2.5),
    width: responsiveWidth(4),
  },
  stylistname: {
    color: '#271447',
    marginBottom: responsiveHeight(0.2),
    fontSize: responsiveFontSize(1.7),
    fontWeight: '500',
  },

  Cardtxt: {
    borderWidth: 0.1,
    height: responsiveHeight(50),
    width: responsiveWidth(90),
    left: responsiveWidth(3),
    backgroundColor: '#FFFFFF',
    elevation: 9,
  },

  arrow2: {
    height: responsiveHeight(1),
    width: responsiveWidth(5),
  },
  Cart: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: responsiveWidth(4),
    marginVertical: responsiveHeight(1),
    padding: responsiveWidth(4),
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },

  wapperaddTxt: {
    height: responsiveHeight(5),
    width: responsiveWidth(25),
    justifyContent: 'center',
    borderRadius: 100,
    alignItems: 'center',
    borderColor: '#8E8E8E',
    borderWidth: 0.3,
  },

  modalOverlay: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: 'white',
    borderRadius: 10,
    paddingVertical: responsiveHeight(5),
    paddingHorizontal: responsiveHeight(3),

    justifyContent: 'center',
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
    marginTop: 10,
  },
  cancelBtn: {
    width: responsiveWidth(35),
    height: responsiveHeight(5),
    borderRadius: responsiveWidth(2),
    overflow: 'hidden',
  },
  cancelButton: {
    flex: 1,
    padding: 12,
    backgroundColor: '#F2F2F2',
    borderRadius: 10,
    alignItems: 'center',
    marginRight: 5,
  },
  cancelText: {
    color: 'black',
    fontSize: 16,
  },
  addButton: {
    flex: 1,
    padding: 12,
    backgroundColor: '#6C33A3',
    borderRadius: 10,
    alignItems: 'center',
    marginLeft: 5,
  },
  addText: {
    color: 'white',
    fontSize: 16,
  },
  popUpButtons: {
    borderRadius: 5,
    paddingVertical: 10,
    width: '45%',
    alignItems: 'center',
  },

  modalExitOverlay: {
    // flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalExitContainer: {
    backgroundColor: 'white',
    padding: responsiveWidth(5),
    borderRadius: 10,
    width: responsiveWidth(80),
  },
  modalExitText: {
    fontSize: responsiveFontSize(1.9),
    color: '#666',
    marginBottom: responsiveHeight(3),
    textAlign: 'center',
  },
  modalExitButtons: {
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
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  cancelButtonText: {
    color: '#9D9D9D',
    textAlign: 'center',
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: '#8D4BCD',
  },
  buttonExitText: {
    color: 'black',
    fontSize: 16,
  },
  buttonTextt: {
    color: 'white',
    fontSize: 16,
  },
  deleteButtonText: {
    fontWeight: 'bold',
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
  closeButton: {
    backgroundColor: 'black',
    padding: 10,
    alignItems: 'center',
    borderRadius: responsiveWidth(2),
  },
  InputHeadingss: {
    color: 'black',
    marginLeft: responsiveWidth(5),
    marginTop: responsiveHeight(4),
    fontWeight: '700',
  },
  dropdown1: {
    height: responsiveHeight(5),
    width: responsiveWidth(80),
    borderRadius: 20,
    paddingHorizontal: 8,
    backgroundColor: 'white',
    elevation: 5,
    marginLeft: responsiveWidth(0),
    marginTop: responsiveHeight(1),
  },
  emptyText: {
    color: 'gray',
    textAlign: 'center',
  },

  IconFlex: {
    display: 'flex',
    flexDirection: 'row',
    gap: 18,
  },


  CancalText: {
    color: '#888282',
    fontSize: responsiveFontSize(1.9),
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 0,
  },
  CancalBtn: {
    width: responsiveWidth(35),
    height: responsiveHeight(5),
    backgroundColor: '#fff',
    borderRadius: responsiveWidth(2),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
  },

  UpdateBtn: {
    width: responsiveWidth(35),
    height: responsiveHeight(5),
    borderRadius: responsiveWidth(2),
    overflow: 'hidden',
  },
  cancelBtn: {
    width: responsiveWidth(35),
    height: responsiveHeight(5),
    borderRadius: responsiveWidth(2),
    overflow: 'hidden',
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
    fontSize: responsiveFontSize(1.9),
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 0,
  },
  DeleteText: {
    color: 'rgba(141, 75, 205, 1)',
    alignSelf: 'center',
    fontSize: responsiveFontSize(1.9),
    fontWeight: '800',
    marginTop: responsiveHeight(1.5),
  },
  FirstFlex: {
    marginTop: 0,
    display: 'flex',
    flexDirection: 'row',
    gap: 10,
  },
  AddButton: {
    height: responsiveHeight(5),
    width: responsiveWidth(35),
    backgroundColor: '#6C33A3',
    alignSelf: 'center',
    justifyContent: 'center',

    marginTop: responsiveHeight(2),
    borderRadius: responsiveWidth(2),
  },
  AddButtonContainer: {
    position: 'absolute',
    bottom: responsiveHeight(25),
    right: responsiveWidth(10),
    alignItems: 'center',
    justifyContent: 'center',
  },
  AddButtonCircular: {
    height: responsiveHeight(6),
    width: responsiveHeight(6),
    borderRadius: responsiveHeight(3),
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  AddText: {
    color: '#fff',
    fontSize: responsiveFontSize(3.5),
    fontWeight: '400',
  },
  AddButtonContainerr: {
    marginHorizontal: responsiveWidth(4),

    alignItems: 'center',
  },
  container2: {
    backgroundColor: '#fff',
    borderTopLeftRadius: responsiveWidth(4),
    borderTopRightRadius: responsiveWidth(4),
    overflow: 'hidden',
    maxHeight: responsiveHeight(60),
    width: '100%',
  },
  AddServiceBox: {
    backgroundColor: '#fff',
    padding: responsiveWidth(2), // Reduced padding
    paddingHorizontal: responsiveWidth(3), // Slightly more horizontal padding
  },
  inputField: {
    height: responsiveHeight(5), // Reduced height
    flex: 1,
    borderRadius: responsiveWidth(2),
    backgroundColor: '#f5f5f5',
    paddingHorizontal: responsiveWidth(3), // Reduced padding
    marginTop: responsiveHeight(0.5), // Reduced margin
    color: '#000',
    fontSize: responsiveFontSize(1.5), // Slightly smaller font
  },
  rowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: responsiveHeight(0.5), // Reduced margin
    paddingHorizontal: responsiveWidth(1),
    marginHorizontal: responsiveWidth(-1), // Added margin
    width: responsiveWidth(80),
  },
  errorText: {
    color: 'red',
    fontSize: responsiveFontSize(1.3), // Smaller font
    marginTop: responsiveHeight(-1), // Reduced margin
    marginBottom: responsiveHeight(0.3), // Reduced margin
    marginLeft: responsiveWidth(1),
  },
  helperText: {
    color: '#666',
    fontSize: responsiveFontSize(1.2), // Smaller font
    marginTop: responsiveHeight(0.3), // Reduced margin
    marginLeft: responsiveWidth(1),
  },
  modalHeader: {
    paddingVertical: responsiveHeight(2),
    borderTopLeftRadius: responsiveWidth(4),
    borderTopRightRadius: responsiveWidth(4),
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalHeaderText: {
    color: '#fff',
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
  },
  addCategoryButton: {
    marginLeft: responsiveWidth(3),
    height: responsiveHeight(6),
    width: responsiveHeight(6),
    borderRadius: responsiveHeight(3),
    overflow: 'hidden',
  },
  addCategoryGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addCategoryText: {
    color: '#fff',
    fontSize: responsiveFontSize(2.5),
    fontWeight: '500',
  },
  updateBtnGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerGradient: {
    paddingTop: responsiveHeight(2),
    paddingBottom: responsiveHeight(3),
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    alignItems: 'center',
  },
  menuButton: {
    marginLeft: responsiveWidth(4),
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    // top: responsiveHeight(1),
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
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
  },
  dropdown: {
    borderWidth: 0,
  },
  dropdownItemText: {
    color: '#000',
    fontSize: responsiveFontSize(1.8),
    paddingVertical: responsiveHeight(0.5),
  },
  dropdownPlaceholder: {
    color: '#888',
    fontSize: responsiveFontSize(1.8),
    paddingVertical: responsiveHeight(0.5),
  },
  dropdownSelectedText: {
    color: '#000',
    fontSize: responsiveFontSize(1.8),
    paddingVertical: responsiveHeight(0.5),
  },
  dropdownContainer: {
    borderRadius: responsiveWidth(3),
    backgroundColor: '#FFFFFF',
    marginTop: 2,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  dropdownIcon: {
    tintColor: '#6643b5',
    marginRight: responsiveWidth(2),
  },
  dropdownItem: {
    padding: responsiveHeight(1.5),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  dropdownItemTextSelected: {
    color: '#6643b5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    height: responsiveHeight(80),
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: responsiveHeight(7),
    paddingHorizontal: responsiveWidth(4),
  },
  emptyImage: {
    height: responsiveHeight(20),
    width: responsiveWidth(43),
    marginBottom: responsiveHeight(2),
  },
  emptyTitle: {
    color: '#000',
    fontSize: 15,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: responsiveHeight(1),
  },
  emptySubtitle: {
    color: 'grey',
    textAlign: 'center',
    lineHeight: 20,
    fontSize: responsiveFontSize(1.9)
  },
});
function setCurrentSubOptions(arg0: any) {
  throw new Error('Function not implemented.');
}
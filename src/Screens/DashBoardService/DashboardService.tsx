import React, { useCallback, useContext, useEffect, useState } from 'react';
import * as yup from 'yup';
// import Icon from 'react-native-vector-icons/Ionicons';
import axios from 'axios';
import Delete from 'react-native-vector-icons/MaterialCommunityIcons';
import Toast from 'react-native-toast-message';
import Modal from 'react-native-modal';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useFocusEffect, useRoute } from '@react-navigation/native';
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
} from 'react-native';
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
import { useInitialData } from '../useInitialData';

const serviceFormData = {
  customerId: 'fd30431b-084c-4dbf-b664-391c54d635c3',
  salonId: 'Y6yhn',
  serviceName: 'Foot massage',
  serviceCategoryId: 'yqDXJ',
  serviceProviderEmployees: ['33ftx'], // Add valid employee IDs
  serviceAmount: 1000, // Ensure it's a number
  avgProcessingTime: '45 min', // Keep it consistent with the API
  repetitionCount: 0, // If required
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
  serviceProviderEmployees: yup
    .array()
    .of(yup.string().required('Employee ID is required'))
    .min(1, 'At least one employee must be selected'),
    serviceAmount: yup
    .number()
    .typeError('This field is required')
    .positive('Service amount must be greater than 0')
    .required('This field is required'),
    avgProcessingTime: yup
    .string()
    .required('This field is required'),

  repetitionIntervalDays: yup
    .number()
    .positive('Repetition interval must be positive'),
    // .required('Repetition interval is required'),
  defaultServiceCommission: yup
    .number()
    .transform(value => (isNaN(value) ? undefined : value))
    .min(0, 'Commission must be at least 0%')
    .max(100, 'Commission cannot exceed 100%')
    .nullable(),
});

const DashboardServices = ({ navigation }: AddServiceProps) => {
  const route = useRoute();

  const [updateModalVisible, setUpdateModalVisible] = useState(false);
  interface Employee {
    employeeId: string;
    employeeName: string;
    employeeStatus: string;
  }

  const [showEmployeeDropdown, setShowEmployeeDropdown] = useState(false);

  const [employeeList, setEmployeeList] = useState<Employee[]>([]);
  const [addModalVisible, setAddModalVisiblee] = useState(true);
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

  const [serviceFormData, setServiceFormData] = useState<any>({
    customerId: customerIds,
    salonId: idSalon,
    serviceName: 'wax',
    serviceCategoryId: '',
    serviceProviderEmployees: [], // Changed from selectStaff to serviceProviderEmployees
    serviceAmount: 400,
    avgProcessingTime: '10mint', // Ensure this format is acceptable to API
    repetitionCount: 0,
    repetitionIntervalDays: 5,
    defaultServiceCommission: '20%', // Ensure this is valid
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

  const handleCategorySelect = (item) => {
    setSelectedCategory(item);
    setServiceFormData(prev => ({
      ...prev,
      serviceCategoryId: item.categoryId,
      serviceCategoryName: item.categoryName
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

      setSalonId(idSalon);
      setCustomerIds(customerId);
      getEmployeeList(customerId, idSalon);
    } catch (err) { }
  };
  useEffect(() => {
    getSalonIdFromLocalStorage();
  }, []);
  useEffect(() => {
    setServiceFormData(prevData => ({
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
            serviceCategoryName: category.serviceCategoryName.charAt(0).toUpperCase() + 
                               category.serviceCategoryName.slice(1).toLowerCase()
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
      console.log('getAllEmployeeList API Response:', response);

      if (response?.statuscode === 200) {
        const employeeLists = response.data.filter(
          (d: any) => d.employeeStatus === 'active',
        );
        console.log('Filtered Employee List:', employeeLists);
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
    console.log('Updated Employee List:', employeeList);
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
  //   resetAddServiceForm();
  //   setModalVisible(!isModalVisible);
  //   if (!isModalVisible) {
  //     try{
  //       setIsLoadingEmployees(true);
  //       const response = await getAllEmployeeList(customerIds, idSalon);
  //       if(response?.data){
  //         const activeEmployees = response.data.filter(
  //           (d: any) => d.employeeStatus === 'active',
  //         );
  //         setEmployeeList(activeEmployees);
  //     console.log('Latest Employees List:', JSON.stringify(activeEmployees, null, 2));
  //       }
  //     }catch (error) {
  //       console.error('Error fetching employees:', error);
  //     } finally {
  //       setIsLoadingEmployees(false);
  //     }
  //     if (!isModalVisible) {
  //       setSelectedCategory(null);
  //       getCategory(customerIds, idSalon);
  //     }
  //     setSelectedCategory(null);
  //     getCategory(customerIds, idSalon);
  //   }
  //   setVailidationErrors({
  //     serviceCategoryId: '',
  //     serviceName: '',
  //     serviceDescription: '',
  //     avgProcessingTime: '',
  //     serviceTime: '',
  //     selectStaff: [
  //       {
  //         employeeId: '',
  //       },
  //     ],
  //     serviceAmount: '',
  //     defaultServiceCommission: '',
  //   });
  //   setServiceFormData({
  //     customerId: customerIds,
  //     salonId: idSalon,
  //     serviceCategoryId: '',
  //     avgProcessingTime: '',
  //     serviceName: '',
  //     serviceDescription: '',
  //     serviceTime: '',
  //     selectStaff: [
  //       {
  //         employeeId: '',
  //       },
  //     ],
  //     serviceAmount: '',
  //   });
  // };

  const toggleModal = async () => {
    try {
      // Start loading state
      setIsLoadingEmployees(true);
      setIsLoadingCategories(true);

      // Reset form first
      resetAddServiceForm();

      // Fetch all necessary data in parallel
      const [employeeResponse, categoryResponse] = await Promise.all([
        getAllEmployeeList(customerIds, idSalon),
        getAllServiceCategory(customerIds, idSalon)
      ]);

      // Process employee data
      if (employeeResponse?.data) {
        const activeEmployees = employeeResponse.data.filter(
          (d: any) => d.employeeStatus === 'active'
        );
        setEmployeeList(activeEmployees);
        console.log('Latest Employees List:', JSON.stringify(activeEmployees, null, 2));
      }

      // Process category data
      if (categoryResponse?.data) {
        const activeCategories = categoryResponse.data.filter(
          (d: { serviceCategoryStatus: string }) => d.serviceCategoryStatus === 'active'
        );
        setAllCategory(activeCategories);
      }

      // Only toggle modal visibility after data is loaded
      setModalVisible(!isModalVisible);

      // Reset form data
      setVailidationErrors({
        serviceCategoryId: '',
        serviceName: '',
        serviceDescription: '',
        avgProcessingTime: '',
        serviceTime: '',
        selectStaff: [{ employeeId: '' }],
        serviceAmount: '',
        defaultServiceCommission: '',
      });

      setServiceFormData({
        customerId: customerIds,
        salonId: idSalon,
        serviceCategoryId: '',
        avgProcessingTime: '',
        serviceName: '',
        serviceDescription: '',
        serviceTime: '',
        selectStaff: [{ employeeId: '' }],
        serviceAmount: '',
      });

    } catch (error) {
      console.error('Error loading form data:', error);
      // Toast.show({
      //   text1: 'Error loading form data',
      //   type: 'error',
      //   position: 'top',
      //   visibilityTime: 3000,
      // });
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

      if (customerId !== null && idSalon !== null) {
        setCustomerId(customerId);
        setSalonId(idSalon);
        getEmployeeList(customerId, idSalon);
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
  };



  // const handleSubmit = async () => {
  //   console.log('handleSubmit called');
  //   try {
  //     setIsAdding(true);

  //     // Validate form data
  //     await serviceFormSchema.validate(serviceFormData, { abortEarly: false });

  //     console.log('Validation passed, calling API...');

  //     const formattedData = {
  //       customerId: serviceFormData.customerId,
  //       salonId: serviceFormData.salonId,
  //       serviceName: serviceFormData.serviceName,
  //       serviceCategoryId: serviceFormData.serviceCategoryId,
  //       serviceProviderEmployees: Array.isArray(
  //         serviceFormData.serviceProviderEmployees,
  //       )
  //         ? serviceFormData.serviceProviderEmployees.map((emp: any) => emp)
  //         : [], // Ensure this field is present
  //       serviceAmount: Number(serviceFormData.serviceAmount), // Ensure it's a number
  //       avgProcessingTime: serviceFormData.avgProcessingTime,
  //       repetitionCount: Number(serviceFormData.repetitionCount || 0), // Default to 0
  //       repetitionIntervalDays: Number(serviceFormData.repetitionIntervalDays), // Ensure it's a number
  //       defaultServiceCommission: serviceFormData.defaultServiceCommission,
  //     };

  //     console.log('Final API Payload:', JSON.stringify(formattedData, null, 2));

  //     const response = await createService(formattedData);

  //     if (response.status === 200) {
  //       Toast.show({
  //         text1: 'Service created successfully',
  //         type: 'success',
  //         position: 'top',
  //         visibilityTime: 5000,
  //       });

  //       resetAddServiceForm();
  //       await getAllList(customerIds, idSalon);
  //       toggleModal();
  //     }


  //     console.log('API Response:', response);

  //     console.log('Service created successfully!');

  //     setServiceFormData({
  //       customerId: customerIds,
  //       salonId: idSalon,
  //       serviceName: '',
  //       serviceCategoryId: '',
  //       serviceProviderEmployees: [],
  //       serviceAmount: 0,
  //       avgProcessingTime: '10mint',
  //       repetitionCount: 0,
  //       repetitionIntervalDays: 5,
  //       defaultServiceCommission: '20%',
  //     });

  //     resetAddServiceForm();
  //     setSelectedCategory(null);
  //     setTimeout(() => {
  //       toggleModal();
  //     }, 500);

  //     // await getAllList(customerIds, idSalon);

  //   } catch (error: any) {
  //     console.error('Error:', error);

  //     // Toast.show({
  //     //   text1: 'Error Creating Service',
  //     //   text2: error.message || 'Something went wrong!',
  //     //   type: 'error',
  //     //   position: 'top',
  //     //   visibilityTime: 5000,
  //     // });
  //   } finally {
  //     setIsAdding(false);
  //   }
  // };
  

  const handleSubmit = async () => {
    console.log('handleSubmit called');
    try {
      setIsAdding(true);
      // Clear previous validation errors
    setVailidationErrors({});


    try {
      // Validate form data
      await serviceFormSchema.validate(serviceFormData, { abortEarly: false });
    } catch (validationError) {
      if (validationError instanceof yup.ValidationError) {
        const errors = {};
        validationError.inner.forEach((error) => {
          errors[error.path] = error.message;
        });
        setVailidationErrors(errors);
        setIsAdding(false);
        return; // Stop submission if validation fails
      }
    }

      const errors: any = {};
    if (!serviceFormData.serviceName?.trim()) {
      errors.serviceName = 'This field is required';
    }
    if (!serviceFormData.serviceAmount) {
      errors.serviceAmount = 'This field is required';
    }
    if (!serviceFormData.avgProcessingTime?.trim()) {
      errors.avgProcessingTime = 'This field is required';
    }

    // If there are errors, show them and stop submission
    if (Object.keys(errors).length > 0) {
      setVailidationErrors(errors);
      return;
    }

      console.log('Validation passed, calling API...');

      const formattedData = {
        customerId: serviceFormData.customerId,
        salonId: serviceFormData.salonId,
        serviceName: serviceFormData.serviceName,
        serviceCategoryId: serviceFormData.serviceCategoryId,
        serviceProviderEmployees: Array.isArray(serviceFormData.serviceProviderEmployees)
          ? serviceFormData.serviceProviderEmployees.map(emp => emp)
          : [],
        serviceAmount: Number(serviceFormData.serviceAmount),
        avgProcessingTime: serviceFormData.avgProcessingTime,
        repetitionCount: Number(serviceFormData.repetitionCount || 0),
        repetitionIntervalDays: Number(serviceFormData.repetitionIntervalDays),
        defaultServiceCommission: serviceFormData.defaultServiceCommission,
      };

      console.log('Final API Payload:', JSON.stringify(formattedData, null, 2));

      const response = await createService(formattedData);

      console.log('API Response:', response);

      // Check if response was successful
      if (response?.status === 200 || response?.status === 201 || response?.data) {
        // ✅ Show success toast
        Toast.show({
          text1: 'Service created successfully',
          type: 'success',
          position: 'top',
          visibilityTime: 3000,
        });

        // ✅ Refresh service list immediately
        await getAllList(customerIds, idSalon); // This should update the service list state

        // ✅ Clear form
        setServiceFormData({
          customerId: customerIds,
          salonId: idSalon,
          serviceName: '',
          serviceCategoryId: '',
          serviceProviderEmployees: [],
          serviceAmount: 0,
          avgProcessingTime: '10mint',
          repetitionCount: 0,
          repetitionIntervalDays: 5,
          defaultServiceCommission: '20%',
        });

        resetAddServiceForm();
        setSelectedCategory(null);

        // ✅ Close modal *after* everything is done
        setTimeout(() => {
          toggleModal();
        }, 500);
      } else {
        throw new Error('Service creation failed');
      }
    } catch (error: any) {
      console.error('Error:', error);

      // Toast.show({
      //   text1: 'Error Creating Service',
      //   text2: error?.message || 'Something went wrong!',
      //   type: 'error',
      //   position: 'top',
      //   visibilityTime: 4000,
      // });
    } finally {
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
          position: 'top',
          visibilityTime: 5000,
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

  const resetAddServiceForm = () => {
    // Reset main form data
    setServiceFormData({
      customerId: customerIds,
      salonId: idSalon,
      serviceName: '',
      serviceCategoryId: '',
      serviceProviderEmployees: [],
      serviceAmount: '',
      avgProcessingTime: '',
      repetitionCount: 0,
      repetitionIntervalDays: '',
      defaultServiceCommission: '',
    });

    // Reset all selections and search states
    setSelectedCategory(null);
    setSelectedEmployees([]);
    setSelectedEmployeeNames('');
    setSearchQuery('');
    setCategoryName('');
    setServiceName('');
    setServiceAmount('');
    setavgProcessingTime('');
    setSelectedCategoryName('');

    // Reset all validation errors
    setVailidationErrors({
      serviceCategoryId: '',
      serviceCategoryName: '',
      serviceName: '',
      serviceDescription: '',
      serviceTime: '',
      serviceProviderEmployees: '',
      serviceAmount: '',
      avgProcessingTime: '',
      repetitionIntervalDays: '',
      selectemployees: '',
      defaultServiceCommission: '',
    });

    // Reset modal states
    setShowDropdown(false);
    setCategoryModalVisible(false);
    setemployeeModalVisible(false);

    // Reset any error states
    setCategoryNameError('');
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
  const filterList = allList.filter(
    (value: any) =>
      value.serviceName.toLowerCase().includes(search.toLowerCase()) ||
      value.currentServiceAmount.toString().includes(search.toLowerCase()) ||
      value.avgProcessingTime.toLowerCase().includes(search.toLowerCase()),
  );
  const filteredEmployees = employeeList.filter(employee =>
    employee.employeeName.toLowerCase().includes(searchQuery.toLowerCase()),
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
  const filteredCategories = allCategory.filter(category =>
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
  }, []);


  const handleAddCategory = async () => {
    if (!categoryName.trim()) {
      setCategoryNameError('This field is required');
      return;
    }

     // Check if category already exists (case-insensitive)
  const categoryExists = allCategory.some(
    category => category.serviceCategoryName.toLowerCase() === categoryName.trim().toLowerCase()
  );

  if (categoryExists) {
    setCategoryNameError('This category already exists');
    return;
  }

    setCategoryNameError('');

    try {
      // Assuming you have an API function to add a category
      await createCategoryService(customerIds, idSalon, {
        serviceCategoryName: categoryName.trim(), // Correct key name
      });

      Toast.show({
        text1: 'Category added successfully',
        text1Style: { fontSize: 16 },
        type: 'success',
        position: 'top',
        visibilityTime: 5000,
      });

      // Refresh the category list
      await getCategory(customerIds, idSalon);
      setCategoryName('');
      toggle();
    } catch (error) {
      Toast.show({
        text1: 'Failed to add category',
        text1Style: { fontSize: 14, color: 'red' },
        type: 'error',
        position: 'top',
        visibilityTime: 5000,
      });
    }
  };
  // useEffect(() => {
  //   fetchServiceCategories();
  //   // fetchEmployees();
  // }, []);

  // const fetchServiceCategories = async () => {
  //   try {
  //     const response = await axios.get(
  //       'https://scissor-track-apim-dev.azure-api.net/categoryService/getAllCategoryService',
  //     );
  //     setServiceCategories(response.data.categories); // Adjust according to API response
  //   } catch (error) {
  //     console.error('Error fetching categories:', error);
  //   }
  // };
  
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

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        {/* <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}>
          <Image
            source={require('../../assets/Icons/arrowleft.png')}
            style={{
              height: responsiveHeight(4),
              width: responsiveWidth(8),
            }}
          />
        </TouchableOpacity> */}
        <Text style={styles.title}>Services</Text>
      </View>
      {/* Search bar */}
      <View style={styles.FirstFlex}>
        <View style={styles.searchInput}>
          <Image
            source={require('../../assets/Icons/search-icon.png')}
            style={styles.searchImg}
          />
          <TextInput
            style={styles.textInput}
            placeholder="Search by name"
            placeholderTextColor={'grey'}
            onChangeText={handleSearch}
            value={searchText}
          />
        </View>
      </View>
      {isModalVisible && (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1 }}
          style={{ flex: 1 }}
        >
          <View style={{ marginBottom: responsiveHeight(5), }}>
            {isLoadingServices ? (
              <View
                style={{
                  justifyContent: 'center',
                  alignItems: 'center',
                  height: responsiveHeight(70),
                  paddingHorizontal: responsiveWidth(5),
                }}>
                <ActivityIndicator size="large" color="#8A2BE2" />
                <Text
                  style={{
                    color: '#8A2BE2',
                    fontSize: responsiveFontSize(1.8),
                    fontWeight: '500',
                    marginTop: responsiveHeight(2),
                  }}>
                  Loading services...
                </Text>
              </View>
            ) : allList.length === 0 ? (
              <View
                style={{
                  justifyContent: 'center',
                  alignItems: 'center',
                  height: responsiveHeight(70),
                  paddingHorizontal: responsiveWidth(5),
                }}>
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
                    fontSize: responsiveFontSize(1.6),
                    fontWeight: '500',
                    marginTop: responsiveHeight(2),
                  }}>
                  No service added yet
                </Text>
                <Text
                  style={{
                    color: 'grey',
                    marginTop: responsiveHeight(1),
                    textAlign: 'center',
                    lineHeight: 22,
                  }}>
                  Looks like you haven't added any services yet.{'\n'}
                  Tap '+' to create service!
                </Text>
              </View>
            ) : (
              <View style={{ marginVertical: responsiveHeight(4) }}>
                {Object.entries(
                  filterList.reduce(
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
                ).map(([_categoryId, services], index) => (
                  <View key={index} style={{}}>


                    {/* Services List */}
                    {services
                      .sort((a, b) => {
                        const dateA = new Date(a.createdAt).getTime();
                        const dateB = new Date(b.createdAt).getTime();
                        return dateB - dateA; // Sort in descending order (newest to oldest)
                      })
                      .map((value, idx) => (
                        <>
                          <ScrollView>
                            <TouchableOpacity
                              style={styles.Cart}
                              key={idx}
                              onPress={() =>
                                singleService(value)
                              }>
                              <View
                                style={{
                                  flexDirection: 'row',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',

                                  // marginHorizontal: responsiveWidth(4),
                                }}>

                                {/* <View
                              style={{
                                flexDirection: 'coloumn',
                                alignItems: 'flex-start',
                              }}>
                              <Text
                                style={{
                                  color: 'black',
                                  fontSize: 16,
                                  fontWeight: '600',
                                }}>
                                {value?.serviceName}
                              </Text>
                              <Text
                                style={{
                                  color: '#ABAFB4',
                                  fontSize: 14,
                                  fontWeight: '400',
                                  marginTop: 2,
                                }}>
                                {value?.serviceCategoryName}
                              </Text>
                            </View>
                            <View style={{flexDirection: 'row', }}>
                              <Text
                                style={{
                                  color: 'black',
                                  fontSize: 14,
                                  fontWeight: '600',
                                  marginTop: 2,
                                }}>
                                {'\u20B9'}

                                {value?.currentServiceAmount}
                              </Text>
                              <Ionicons
                                name="chevron-forward"
                                size={20}
                                color="grey"
                              />
                            
                            </View> */}

                                <View style={styles.list}>
                                  <View style={styles.underFlex}>
                                    {/* Name and date */}
                                    <View
                                      style={{
                                        marginLeft: responsiveWidth(1),
                                        display: 'flex',
                                        flexDirection: 'column',
                                      }}>
                                      <Text style={styles.serviceNameStyle}>
                                        {value.serviceName.charAt(0).toUpperCase() + value.serviceName.slice(1)}
                                      </Text>
                                      <Text style={styles.serviceCategoryStyle}>
                                        {value.serviceCategoryName}
                                      </Text>
                                    </View>
                                  </View>

                                  {/* Navigation arrow and amount */}
                                  <View style={styles.outerFlex}>
                                    <Text style={styles.serviceAmountStyle}>
                                      ₹{value.currentServiceAmount}
                                    </Text>
                                    <Image
                                      source={require('../../assets/Icons/arrowright.png')}
                                      style={{
                                        height: responsiveHeight(3),
                                        width: responsiveWidth(6),
                                        marginRight: 4,
                                      }}
                                    />
                                  </View>
                                </View>
                              </View>
                            </TouchableOpacity>
                          </ScrollView>
                        </>
                      ))}
                  </View>
                ))}
              </View>
            )}
          </View>
        </ScrollView>
      )}
      <TouchableOpacity
        onPress={toggleModal}
        style={styles.AddButtonContainer}>
        <View style={styles.AddButtonCircular}>
          <Text style={styles.AddText}>+</Text>
        </View>
      </TouchableOpacity>

      {isModalVisible ? null : (
        <Modal isVisible={addModalVisible}>
          <KeyboardAvoidingView
          // style={styles.container2}
          // behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          // keyboardVerticalOffset={100}
          >
            <View style={styles.container2}>
              <View style={styles.AddServiceBox}>
                <View style={styles.addserviceView}>
                  <Text style={styles.FormHeading}>Add Service</Text>
                </View>
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  // contentContainerStyle={styles.scrollViewContent}
                  contentContainerStyle={{ paddingBottom: responsiveHeight(5) }}>
                  {/* {vailidationErrors?.serviceCategoryId && (
                    <Text
                      style={{
                        color: 'red',
                        marginLeft: responsiveWidth(6),
                        marginTop: 5,
                      }}>
                      {vailidationErrors.serviceCategoryId}
                    </Text>
                  )} */}
                  {/* <View style={{flexDirection: 'row', alignItems: 'center'}}>
                    <TouchableOpacity
                      style={[
                        styles.inputt,
                        {
                          borderColor: vailidationErrors.serviceName
                            ? 'red'
                            : 'grey',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          flexDirection: 'row',
                          width: '75%',
                          height: responsiveHeight(5), // Adjust as per your design
                          borderWidth: 0, // Keeps a subtle border
                          borderRadius: responsiveWidth(2), // Rounded corners
                          backgroundColor: '#f5f5f5', // Light gray background
                          color: 'black', // Text color
                          marginLeft: responsiveHeight(2.5),
                          paddingLeft: responsiveWidth(6), // Adjust spacing for text
                          fontSize: responsiveFontSize(1.5), // Adjust font size if required
                          elevation: 0, // Remove shadow on Android
                          shadowOpacity: 0, // No shadow opacity on iOS
                          shadowRadius: 0, // No shadow radius on iOS
                          shadowOffset: {width: 0, height: 0}, // No shadow offset on iOS
                        },
                      ]}
                      onPress={toggleCategoryModal}>
                      <Text
                        style={{
                          color: selectedCategoryName ? 'black' : 'grey',
                        }}>
                        {selectedCategoryName || 'Service category *'}
                      </Text>
                      <Icon
                        name="arrow-drop-down"
                        size={24}
                        color="black"
                        style={{marginRight: responsiveWidth(2)}}
                      />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={toggle}
                      style={styles.AddButtonContainerr}>
                      <View style={styles.AddButtonCircularr}>
                        <Text style={styles.AddTextt}>+</Text>
                      </View>
                    </TouchableOpacity>
                  </View> */}

                  <View>
                    <View style={styles.rowContainer}>
                      <Dropdown
                        style={[styles.inputField,
                        {
                          borderColor: vailidationErrors.serviceCategoryName ? 'red' : 'white',
                        },]}
                        itemTextStyle={{ color: 'black' }}
                        placeholderStyle={styles.placeholderStyle}
                        selectedTextStyle={styles.selectedTextStyle}
                        data={allCategory
                          .sort((a, b) => {
                            const dateA = new Date(a.createdAt).getTime();
                            const dateB = new Date(b.createdAt).getTime();
                            return dateB - dateA; // Changed to show oldest categories last
                          })
                          .map(category => ({
                            categoryId: category.serviceCategoryId,
                            categoryName: category.serviceCategoryName.charAt(0).toUpperCase() + category.serviceCategoryName.slice(1)
                          }))}
                        maxHeight={300}
                        labelField="categoryName"
                        valueField="categoryId"
                        // placeholder={
                        //   isLoadingCategories
                        //     ? 'Loading categories...'
                        //     : 'Select category'
                        // }
                        placeholder="Select category"
                        search
                        searchPlaceholder='Search category'
                        value={selectedCategory?.categoryId}
                        onFocus={() => setShowDropdown(true)}
                        onBlur={() => setShowDropdown(false)}
                        onChange={handleCategorySelect}
                        disable={isLoadingCategories}
                        iconStyle={{
                          tintColor: '#8A2BE2',
                          marginRight: responsiveWidth(5),
                        }}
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
                              {item.categoryName.charAt(0).toUpperCase() + item.categoryName.slice(1).toLowerCase()}
                            </Text>
                          </View>
                        )}
                      />
                      {/* {vailidationErrors.serviceCategoryName && (
                        <Text style={{
                          color: 'red',
                          marginLeft: responsiveWidth(7),
                          marginBottom: responsiveHeight(1),
                          fontSize: responsiveFontSize(1.3),
                        }}>
                          {vailidationErrors.serviceCategoryName}
                        </Text>
                      )} */}

                      {/* Add Category Button */}
                      <TouchableOpacity
                        // onPress={() => setShowAddCategoryModal(true)}
                        onPress={toggle}
                        style={styles.AddButtonWithInputField}>
                        <View style={styles.AddButtonWithInputFieldCircular}>
                          <Text style={styles.AddBtnTextWithInputField}>+</Text>
                        </View>
                      </TouchableOpacity>
                    </View>
                    {/* {vailidationErrors.serviceCategoryName && (
                      <Text style={{
                        color: 'red',
                        marginLeft: responsiveWidth(7),
                        marginBottom: responsiveHeight(1),
                        fontSize: responsiveFontSize(1.3),
                      }}>
                        {vailidationErrors.serviceCategoryName}
                      </Text>
                    )} */}
                  </View>

                  <Modal
                    isVisible={isAddModalVisible}
                    animationIn="slideInUp"
                    animationOut="slideOutDown"
                    onBackdropPress={toggle}
                    useNativeDriver={true}
                    hideModalContentWhileAnimating={true}
                    animationInTiming={300}
                    animationOutTiming={300}
                    backdropOpacity={0.1}
                  >
                    <View
                      style={{
                        backgroundColor: 'white',
                        borderRadius: 10,
                        padding: 20,
                        width: '80%',
                        height: responsiveHeight(20),
                        alignSelf: 'center',
                      }}>
                      {/* Search Input */}
                      <TextInput
                        placeholder="Search category"
                        placeholderTextColor="grey"
                        style={{
                          borderWidth: 1,
                          borderColor: '#ccc',
                          borderRadius: 10,
                          padding: 10,
                          marginBottom: 10,
                          color: 'black',
                        }}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                      />
                      {/* Category List */}
                      <ScrollView>
                        {filteredCategories.length > 0 ? (
                          filteredCategories.map(
                            (
                              category: {
                                serviceCategoryId(
                                  arg0: string,
                                  serviceCategoryId: any,
                                ): unknown;
                                serviceCategoryName(
                                  serviceCategoryName: any,
                                ): unknown;
                                id: any;
                                name:
                                | number
                                | boolean
                                | React.ReactElement<
                                  any,
                                  string | React.JSXElementConstructor<any>
                                >
                                | Iterable<React.ReactNode>
                                | React.SetStateAction<string>
                                | null
                                | undefined;
                              },
                              index: React.Key | null | undefined,
                            ) => (
                              <TouchableOpacity
                                key={index}
                                onPress={() => {
                                  handleInputChange(
                                    'serviceCategoryId',
                                    category.serviceCategoryId,
                                  );
                                  setSelectedCategoryName(
                                    String(category.serviceCategoryName),
                                  );
                                  toggleCategoryModal();
                                }}
                                style={{
                                  padding: 10,
                                  borderBottomWidth: 1,
                                  borderBottomColor: '#ccc',
                                }}>
                                <Text style={{ fontSize: 16, color: 'black' }}>
                                  {category.serviceCategoryName || 'No Name'}
                                </Text>
                              </TouchableOpacity>
                            ),
                          )
                        ) : (
                          <Text style={{ textAlign: 'center', color: 'grey' }}>
                            No categories found
                          </Text>
                        )}
                      </ScrollView>
                    </View>
                  </Modal>

                  <Modal
                    isVisible={isAddModalVisible}
                    animationIn="slideInUp"
                    animationOut="slideOutDown"
                    onBackdropPress={toggle}
                    useNativeDriver={true}
                    hideModalContentWhileAnimating={true}
                    animationInTiming={300}
                    animationOutTiming={300}
                    backdropOpacity={0.3}
                  >
                    <View style={styles.modalOverlay}>
                      <View style={styles.modalContainer}>
                        <Text
                          style={{
                            color: 'black',
                            fontWeight: 'bold',
                            fontSize: 20,
                            bottom: 20,
                            left: 20,
                          }}>
                          Add Category
                        </Text>

                        {/* Input Field */}
                        <TextInput
                          placeholder="Category name"
                          placeholderTextColor="grey"
                          style={{
                            width: responsiveWidth(65),
                            height: responsiveHeight(5), // Keep the height as is

                            borderRadius: responsiveWidth(2), // Keep rounded corners
                            backgroundColor: '#f5f5f5', // Light gray background
                            marginHorizontal: '5%', // Center horizontally with margin on both sides
                            marginVertical: '7%', // Center horizontally with margin on both sides
                            color: 'black', // Change text color to black for better readability

                            paddingHorizontal: responsiveWidth(6), // Add horizontal padding for text
                            marginTop: 0, // Remove the top margin to align with the header
                            elevation: 0, // Remove elevation for no shadow
                            shadowOpacity: 0, // Disable shadow opacity
                            shadowRadius: 0, // Remove shadow radius
                            shadowOffset: { width: 0, height: 0 }, // No shadow offset
                            display: 'flex',
                            flexDirection: 'row', // Keep row flex for potential icons/text
                          }}
                          value={categoryName}
                          onChangeText={(text) => {
                            setCategoryName(text);
                            setCategoryNameError('');
                          }}
                        />
                        {categoryNameError ? (
                          <Text style={{
                            color: 'red',
                            marginLeft: responsiveWidth(7),
                            marginTop: -responsiveHeight(2),
                            marginBottom: responsiveHeight(2),
                            fontSize: responsiveFontSize(1.3),
                          }}>
                            {categoryNameError}
                          </Text>
                        ) : null}

                        {/* Buttons */}
                        <View style={styles.buttonContainer}>
                          <TouchableOpacity
                            onPress={toggle}
                            style={styles.cancelButton}>
                            <Text style={styles.cancelText}>Cancel</Text>
                          </TouchableOpacity>

                          <TouchableOpacity
                            onPress={handleAddCategory}
                            style={[
                              styles.addButton,
                              // {
                              //   opacity: categoryName.trim() ? 1 : 0.5,
                              // },
                            ]}
                          // disabled={!categoryName.trim()}
                          >
                            <Text style={styles.addText}>Add</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>
                  </Modal>
                  {/* {vailidationErrors.serviceName ? (
                    <Text style={{ color: 'red', marginLeft: 25, marginTop: 5 }}>
                      {vailidationErrors.serviceName}
                    </Text>
                  ) : null} */}
                  <View>
                    {/* <Text style={styles.InputHeading}> Add Service</Text> */}
                    <TextInput
                      style={[
                        styles.input,
                        {
                          borderColor: vailidationErrors.serviceName
                            ? 'red'
                            : 'grey',
                        },
                      ]}
                      placeholder="Service name *"
                      placeholderTextColor={'grey'}
                      onChangeText={text =>
                        handleInputChange('serviceName', text)
                      }
                      value={serviceFormData.serviceName}
                    />
                    
                  </View>
                  {vailidationErrors?.serviceAmount ? (
                    <Text style={{ color: 'red', marginLeft: 25, marginTop: 5, fontSize: responsiveFontSize(1.3), }}>
                      {vailidationErrors?.serviceName}
                    </Text>
                  ) : null}
                  <View>
                    {/* <Text style={styles.InputHeadings}>Amount</Text> */}
                    <TextInput
                      style={[
                        styles.input,
                        {
                          borderColor: vailidationErrors.serviceAmount
                            ? 'red'
                            : 'white',
                        },
                      ]}
                      placeholder="Price *"
                      keyboardType="numeric"
                      placeholderTextColor={'grey'}
                      onChangeText={text =>
                        handleInputChange('serviceAmount', text)
                      }

                    // onChangeText={text => handleInputChange('amountHistory', text)}
                    />
                  </View>
                  {vailidationErrors.serviceAmount && (
    <Text style={styles.errorText}>
      {vailidationErrors.serviceAmount}
    </Text>
  )}
                  <View>
                    <TextInput
                      style={[
                        styles.input,
                        {
                          borderColor: vailidationErrors.avgProcessingTime
                            ? 'red'
                            : 'grey',
                        },
                      ]}
                      placeholder="Service processing time *"
                      keyboardType="numeric"
                      placeholderTextColor={'grey'}
                      onChangeText={text =>
                        handleInputChange('avgProcessingTime', text)
                      }

                    // onChangeText={text => handleInputChange('amountHistory', text)}
                    />
                    {vailidationErrors.avgProcessingTime && (
    <Text style={styles.errorText}>
      {vailidationErrors.avgProcessingTime}
    </Text>
  )}
                  </View>
                  <View
                    style={{
                      top: responsiveHeight(0.2),
                      left: responsiveWidth(4.2),
                    }}>
                    <Text style={[styles.InputHeadings, {}]}>
                      Service processing time is calculated in days.
                    </Text>
                  </View>
                  {vailidationErrors?.repetitionIntervalDays ? (
                    <Text style={{ color: 'red', marginLeft: 25, marginTop: 5 }}>
                      {vailidationErrors?.repetitionIntervalDays}
                    </Text>
                  ) : null}
                  <View>
                    <TextInput
                      style={[
                        styles.input,
                        {
                          borderColor: vailidationErrors.repetitionIntervalDays
                            ? 'red'
                            : 'grey',
                        },
                      ]}
                      placeholder="Repitition interval"
                      keyboardType="numeric"
                      placeholderTextColor={'grey'}
                      onChangeText={text =>
                        handleInputChange('repetitionIntervalDays', text)
                      }

                    // onChangeText={text => handleInputChange('amountHistory', text)}
                    />
                  </View>
                  {vailidationErrors?.serviceProviderEmployees ? (
                    <Text style={{ color: 'red', marginLeft: 25, marginTop: 5 }}>
                      {vailidationErrors?.serviceProviderEmployees}
                    </Text>
                  ) : null}

                  <View>
                    <View style={styles.rowContainer}>
                      <Dropdown
                        style={[styles.input,
                        {
                          borderColor: vailidationErrors.serviceProviderEmployees ? 'red' : 'white',
                        },
                        ]}
                        itemTextStyle={{ color: 'black' }}
                        placeholderStyle={styles.placeholderStyle}
                        selectedTextStyle={styles.selectedTextStyle}
                        data={employeeList.map(employee => ({
                          label: employee.employeeName,
                          value: employee.employeeId
                        }))}
                        maxHeight={180}
                        labelField="label"
                        valueField="value"
                        placeholder={
                          Array.isArray(selectedEmployees) && selectedEmployees.length > 0
                            ? selectedEmployees.length > 3
                              ? employeeList.filter(emp => selectedEmployees.includes(emp.employeeId))
                                .slice(0, 3)
                                .map(emp => emp.employeeName)
                                .join(', ') + '...'
                              : employeeList.filter(emp => selectedEmployees.includes(emp.employeeId))
                                .map(emp => emp.employeeName)
                                .join(', ')
                            : "Select employees "
                        }
                        search
                        searchPlaceholder="Search employee"
                        value={selectedEmployees}
                        multiple={true}
                        onChange={items => {
                          if (items) {
                            const selectedIds = Array.isArray(items) ? items.map(item => item.value) : [items.value];
                            setSelectedEmployees(selectedIds);
                            handleInputChange('serviceProviderEmployees', selectedIds);
                          }
                        }}

                        renderItem={(item, selected) => (
                          <View style={{
                            padding: responsiveHeight(1.5),
                            backgroundColor: selected ? '#F4F6F8' : '#FFFFFF',
                          }}>
                            <Text style={{
                              color: selected ? '#8A2BE2' : 'black',
                              fontSize: responsiveFontSize(1.5),
                            }}>
                              {item.label}
                            </Text>
                          </View>
                        )}
                      />
                    </View>
                    {vailidationErrors.serviceProviderEmployees && (
                      <Text style={{
                        color: 'red',
                        marginLeft: responsiveWidth(7),
                        marginBottom: responsiveHeight(1),
                        fontSize: responsiveFontSize(1.3),
                      }}>
                        {vailidationErrors.serviceProviderEmployees}
                      </Text>
                    )}
                  </View>
                  <View
                    style={{
                      top: responsiveHeight(0.5),
                      left: responsiveWidth(4.2),
                    }}>
                    <Text style={[styles.InputHeadings, {}]}>
                      Select the employees who will be delivering this service.
                    </Text>
                  </View>

                  <Modal
                    isVisible={isemployeeModalVisible}
                    animationIn="slideInUp"
                    animationOut="slideOutDown"
                    onBackdropPress={toggleemployeeModal} // Modal dismiss on outside tap
                  >
                    <View
                      style={{
                        backgroundColor: 'white',
                        borderRadius: 10,
                        padding: 20,
                        width: '80%',
                        height: responsiveHeight(20),
                        alignSelf: 'center',
                      }}>
                      {/* Search Input */}
                      <TextInput
                        placeholder="Search employee"
                        placeholderTextColor="grey"
                        style={{
                          borderWidth: 1,
                          borderColor: '#ccc',
                          borderRadius: 10,
                          padding: 10,
                          marginBottom: 10,
                          color: 'black',
                        }}
                        value={searchQuery}
                        onChangeText={text => {
                          setSearchQuery(text);
                        }}
                      />

                      {/* Category List */}

                      <FlatList
                        data={employeeList}
                        keyExtractor={item => item.employeeId}
                        renderItem={({ item }) => (
                          <TouchableOpacity
                            onPress={() => onSelect(item)}
                            style={{
                              padding: 10,
                              borderBottomWidth: 1,
                              borderBottomColor: '#ccc',
                              backgroundColor: selectedEmployees.includes(
                                item.employeeId,
                              )
                                ? '#e0e0e0'
                                : 'white',
                            }}>
                            <Text style={{ fontSize: 16, color: 'black' }}>
                              {item.employeeName}
                            </Text>
                          </TouchableOpacity>
                        )}
                        ListEmptyComponent={
                          <Text style={{ textAlign: 'center', color: 'grey' }}>
                            No employee found
                          </Text>
                        }
                      />
                    </View>
                  </Modal>
                  {vailidationErrors?.defaultServiceCommission ? (
                    <Text style={{ color: 'red', marginLeft: 25, marginTop: 5 }}>
                      {vailidationErrors?.defaultServiceCommission}
                    </Text>
                  ) : null}
                  <View style={{ marginTop: 10 }}>
                    <TextInput
                      style={[
                        styles.input,
                        {
                          borderColor:
                            vailidationErrors.defaultServiceCommission
                              ? 'red'
                              : 'grey',
                        },
                      ]}
                      placeholder="Service commission (%)"
                      keyboardType="numeric"
                      placeholderTextColor={'grey'}
                      onChangeText={text =>
                      // handleInputChange('defaultServiceCommission', text)
                      {
                        const numericValue = text.replace(/[^0-9]/g, '');
                        handleInputChange(
                          'defaultServiceCommission',
                          numericValue,
                        );
                      }
                      }
                      maxLength={3}
                    // onChangeText={text => handleInputChange('amountHistory', text)}
                    />
                    {serviceFormData.defaultServiceCommission > 100 && (
                      <Text
                        style={{
                          color: 'red',
                          marginLeft: 25,
                          marginTop: 5,
                          fontSize: responsiveFontSize(1.5),
                        }}>
                        Commission cannot exceed 100%
                      </Text>
                    )}
                    <Text
                      style={[

                        {
                          marginTop: responsiveHeight(1), marginLeft: responsiveWidth(7), color: 'rgba(0, 0, 0, 0.5)',

                          fontSize: 10,
                        }
                      ]}>
                      Service commission should be given in percentage.
                    </Text>
                  </View>
                  <View style={styles.InputFlex}></View>
                </ScrollView>
                <View style={styles.btnFlex}>
                  <TouchableOpacity
                    style={styles.CancalBtn}
                    onPress={toggleModal}>
                    <Text style={styles.CancalText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.UpdateBtn}
                    onPress={handleSubmit}
                    disabled={isAdding}>
                    <Text style={styles.UpdateText}>
                      {' '}
                      {isAdding ? 'Adding...' : 'Add'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </KeyboardAvoidingView>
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
                onChangeText={text =>
                  handleUpdateInputChange('serviceName', text)
                }
              />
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
        onBackdropPress={() => setIsExitModalVisible(false)}
        backdropOpacity={0.5}
        animationIn="fadeIn"
        animationOut="fadeOut"
        useNativeDriver={true}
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
                style={[styles.modalExitButton, styles.cancelExitButton]}
                onPress={() => setIsExitModalVisible(false)}>
                <Text style={styles.cancelExitButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalExitButton, styles.deleteExitButton]}
                onPress={handleExitApp}>
                <Text style={[styles.buttonText, { color: 'white' }]}>Exit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default DashboardServices;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',

    width: responsiveWidth(100),
  },
  backButton: {
    marginHorizontal: responsiveWidth(4),
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
    color: '#7A41B2',
    marginRight: responsiveWidth(2), // Adjust for the back button space
  },

  input: {
    height: responsiveHeight(5), // Adjust as per your design
    width: responsiveWidth(80),
    borderWidth: 0, // Keeps a subtle border
    borderColor: '#e5e5e5', // Light gray for border
    borderRadius: responsiveWidth(2), // Rounded corners
    backgroundColor: '#f5f5f5', // Light gray background
    color: 'black', // Text color
    marginTop: responsiveHeight(2),
    marginLeft: responsiveHeight(2.5),
    paddingLeft: 25, // Adjust spacing for text
    fontSize: responsiveFontSize(1.5), // Adjust font size if required
    elevation: 0, // Remove shadow on Android
    shadowOpacity: 0, // No shadow opacity on iOS
    shadowRadius: 0, // No shadow radius on iOS
    shadowOffset: { width: 0, height: 0 }, // No shadow offset on iOS
  },
  inputs: {
    height: responsiveHeight(12),
    width: responsiveWidth(80),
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
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    marginBottom: responsiveHeight(6),
  },
  AddServiceBox: {
    height: responsiveHeight(80),
    width: responsiveWidth(90),
    borderStyle: 'dashed',
    alignSelf: 'center',
    marginTop: responsiveHeight(20),
    borderRadius: responsiveWidth(5),
    backgroundColor: 'white',
    marginVertical: responsiveHeight(2),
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
    fontSize: responsiveFontSize(1.5),
    color: 'gray',
    paddingLeft: 10,
  },
  selectedTextStyle: {
    fontSize: responsiveFontSize(1.5),
    color: 'black',
    paddingLeft: 10,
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
  hourstxt: {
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
    backgroundColor: 'white',
    marginHorizontal: responsiveWidth(1),
    marginLeft: responsiveHeight(2),
    padding: responsiveWidth(2),
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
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

  deleteButton: {
    backgroundColor: '#8D4BCD',
    borderRadius: 15,
  },
  buttonText: {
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
    marginTop: 20, // Remove the top margin to align with the header
    elevation: 0, // Remove elevation for no shadow
    shadowOpacity: 0, // Disable shadow opacity
    shadowRadius: 0, // Remove shadow radius
    shadowOffset: { width: 0, height: 0 }, // No shadow offset
    display: 'flex',
    flexDirection: 'row', // Keep row flex for potential icons/text
  },

  CancalText: {
    color: '#888282',
    alignSelf: 'center',
    fontSize: responsiveFontSize(1.9),
    fontWeight: '800',
    marginTop: responsiveHeight(1.5),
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

  UpdateBtn: {
    height: responsiveHeight(6),
    width: responsiveWidth(30),
    backgroundColor: '#6C33A3',
    marginTop: responsiveHeight(5),
    borderRadius: responsiveWidth(3),
    alignSelf: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5, // For Android shadow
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
    bottom: responsiveHeight(14),
    right: responsiveWidth(8),
    alignItems: 'center',
    justifyContent: 'center',
  },
  AddButtonContainerr: {
    marginHorizontal: responsiveWidth(4),

    alignItems: 'center',
  },
  container2: {
    height: responsiveHeight(100),
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  AddButtonCircular: {
    height: responsiveHeight(6), // Adjust size for a circular shape
    width: responsiveHeight(6), // Match width to height for a perfect circle
    backgroundColor: '#7A41B2', // Button background color
    justifyContent: 'center', // Center the "+" sign vertically
    alignItems: 'center', // Center the "+" sign horizontally
    borderRadius: responsiveHeight(3.5), // Half of height for a perfect circle
    // elevation: 5, // Add shadow for depth (optional for Android)
    // shadowColor: '#000', // Shadow for iOS
    // shadowOffset: {width: 0, height: 2},
    // shadowOpacity: 0.3,
    // shadowRadius: 3.84,
  },
  AddButtonCircularr: {
    height: responsiveHeight(3), // Adjust size for a circular shape
    width: responsiveHeight(3), // Match width to height for a perfect circle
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

  AddText: {
    color: 'white', // "+" sign color
    fontSize: responsiveFontSize(3.5), // Size of the "+" sign
    fontWeight: '400', // Bold text
    textAlign: 'center',
  },
  AddTextt: {
    color: 'white', // "+" sign color
    fontSize: responsiveFontSize(2), // Size of the "+" sign
    fontWeight: '300', // Bold text
    textAlign: 'center',
  },
  InputHeadingName: {
    color: 'black',
    paddingLeft: responsiveWidth(6),
    marginTop: responsiveHeight(3),
    fontWeight: '700',
  },
  HeadingText: {
    color: '#000',
    textAlign: 'left', // Align text to the left
    fontWeight: '500', // Font weight
    fontSize: responsiveFontSize(2.5), // Font size using responsive scaling
    marginLeft: 20, // Optional: Adds space from the left edge
    marginTop: 0, // Removes any additional margin from the top
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#7D3C98',
    textAlign: 'center',
  },

  list: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: responsiveHeight(1),
    // paddingHorizontal: responsiveWidth(3),
    // borderBottomWidth: 1,
    // borderBottomColor: '#E0E0E0',
    // backgroundColor: 'blue',
    width: responsiveWidth(87),
  },
  underFlex: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  outerFlex: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: responsiveWidth(-1),
  },
  serviceNameStyle: {
    fontSize: responsiveFontSize(1.9),
    fontWeight: '600',
    color: '#333', // Dark color for better contrast
    // flex: 1, // Allow the name to take up available space
  },
  serviceCategoryStyle: {
    fontSize: responsiveFontSize(1.5),
    fontWeight: '500',
    color: '#898282', // You can change this to a color that represents amount (e.g., green for positive, red for negative)
    // textAlign: 'right', // Align the amount to the right side
    minWidth: 80, // Ensures the amount has enough space to be displayed properly
  },
  serviceAmountStyle: {
    fontSize: responsiveFontSize(1.7),
    color: '#000',
    marginRight: 10,
  },

  // exit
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
  modalExitButton: {
    paddingVertical: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(8),
    borderRadius: 5,
    minWidth: responsiveWidth(25),
  },
  cancelExitButton: {
    backgroundColor: '#f0f0f0',
  },
  cancelExitButtonText: {
    color: '#9D9D9D',
  },
  deleteExitButton: {
    backgroundColor: '#8D4BCD',
  },

  rowContainer: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 35,
  },
  inputField: {
    height: responsiveHeight(5),
    width: responsiveWidth(66),
    borderWidth: 0,
    borderColor: '#e5e5e5',
    borderRadius: responsiveWidth(2),
    backgroundColor: '#f5f5f5',
    color: 'black',
    marginTop: responsiveHeight(1),
    marginBottom: responsiveHeight(1),
    marginLeft: responsiveHeight(2.5),
    paddingLeft: 25,
    fontSize: responsiveFontSize(1.5),
    elevation: 0,
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
  },
  AddButtonWithInputField: {
    right: responsiveWidth(5),
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    marginTop: responsiveHeight(1),
  },
  AddButtonWithInputFieldCircular: {
    height: responsiveHeight(4),
    width: responsiveHeight(4),
    backgroundColor: '#7A41B2',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: responsiveHeight(3.5),
  },
  AddBtnTextWithInputField: {
    color: 'white',
    fontSize: responsiveFontSize(2.5),
    fontWeight: '400',
    textAlign: 'center',
  },
  errorText: {
    color: 'red',
    fontSize: responsiveFontSize(1.3),
    marginLeft: responsiveWidth(4),
    marginTop: responsiveHeight(0.5),
  },
});
function setCurrentSubOptions(arg0: any) {
  throw new Error('Function not implemented.');
}

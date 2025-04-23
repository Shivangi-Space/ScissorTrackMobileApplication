import React, { useEffect, useState } from 'react';
import { useRoute } from '@react-navigation/native';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
} from 'react-native';
import { Appbar, Card, Title, Divider } from 'react-native-paper';
import Modal from 'react-native-modal';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import { createCategoryService, deleteService, updateService } from '../../Store/Api';
import {
  getAllServiceCategory,
  createService,
  getAllServiceList,
  getAllEmployeeList,
  getSingleServiceData,
  createCategory,
  getAllClientList, // Add this import
} from '../../Store/Api';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
  responsiveScreenWidth,
} from 'react-native-responsive-dimensions';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';
import * as yup from 'yup';
import { Dropdown } from 'react-native-element-dropdown';

// Add type for route params at the top of the file after imports
type SingleServiceRouteParams = {
  service: any;
  onDelete?: () => void;
  onUpdate?: () => void;
};

const SingleService = () => {
  const navigation = useNavigation();
  const [selectedTab, setSelectedTab] = useState<string>('Customer');
  const [isAddModalVisible, setAddModalVisible] = useState(false);
  const [categoryName, setCategoryName] = useState('');
  const [selectedEmployeeIds, setSelectedEmployeeIds] = useState<string[]>([]);
  const [categoryNameError, setCategoryNameError] = useState('');
  const [updateModalVisible, setUpdateModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [customerIds, setCustomerIds] = useState<string | null>('');
  const [serviceId, setServiceId] = useState<any>('');
  const [idSalon, setIdSalon] = useState<any>();
  const route = useRoute();
  const params = route.params as SingleServiceRouteParams;
  const { service } = params || {};
  const serviceName = service?.serviceName || 'Service Details';
  const category = service?.serviceCategoryName || 'Uncategorized';
  const [serviceAmount, setServiceAmount] = useState('');
  const [serviceAmountId, setServiceAmountId] = useState('');
  const [deleteData, setDeleteData] = useState({});
  const [allList, setAllList] = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [salonId, setSalonId] = useState<string | null>('');
  const [employeeList, setEmployeeList] = useState([]);
  const [allCategory, setAllCategory] = useState<any>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [customerList, setCustomerList] = useState([]);
  const [isLoadingList, setIsLoadingList] = useState(true);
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
    repetitionIntervalDays: '', // Add this field
  });

  // Add logging for single service data
  useEffect(() => {
    if (service) {
      console.log('Single Service Data:', {
        serviceName: service.serviceName,
        serviceId: service.serviceId,
        categoryName: service.serviceCategoryName,
        categoryId: service.serviceCategoryId,
        serviceAmount: service.currentServiceAmount,
        avgProcessingTime: service.avgProcessingTime,
        repetitionIntervalDays: service.repetitionIntervalDays,
        serviceProviderEmployees: service.serviceProviderEmployees,
        defaultServiceCommission: service.defaultServiceCommission,
        customerId: service.customerId,
        salonId: service.salonId
      });

      setUpdateServiceFormData({
        customerId: service.customerId || '',
        salonId: service.salonId || '',
        serviceId: service.serviceId || '',
        serviceName: service.serviceName || '',
        serviceCategoryId: service.categoryId || '',  // Updated to match the response
        serviceCategoryName: service.categoryName || '',  // Added to match the response
        serviceProviderEmployees: service.serviceProviderEmployees?.map((emp: any) => emp.employeeId) || [],
        serviceAmount: service.currentServiceAmount?.toString() || '',
        avgProcessingTime: service.avgProcessingTime || '',
        repetitionIntervalDays: service.repetitionIntervalDays?.toString() || '',
        defaultServiceCommission: service.defaultServiceCommission || '',
      });

      if (service.serviceProviderEmployees) {
        const employeeIds = service.serviceProviderEmployees.map((emp: any) => emp.employeeId);
        setSelectedEmployeeIds(employeeIds);
      }

      // Log the form data after setting
      console.log('Form Data Set:', updateServiceFormData);
    }
  }, [service]);

  const toggle = () => {
    setAddModalVisible(!isAddModalVisible);
    setCategoryName('');
    setCategoryNameError('');
  };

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
      await createCategoryService(customerId, idSalon, {
        serviceCategoryName: categoryName.trim(),
      });

      Toast.show({
        text1: 'Category added successfully',
        text1Style: { fontSize: 16 },
        type: 'success',
        position: 'top',
        visibilityTime: 5000,
      });

      // Refresh the category list
      await getCategory(customerId, idSalon);
      // Reset states and close modal
      setCategoryName('');
      setCategoryNameError('');
      setAddModalVisible(false);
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
  const handleCategorySelect = (item: any) => {
    if (item) {
      setUpdateServiceFormData(prev => ({
        ...prev,
        serviceCategoryId: item.categoryId,
        serviceCategoryName: item.categoryName
      }));

      // Clear validation error if a category is selected
      setVailidationErrors(prev => ({
        ...prev,
        serviceCategoryId: '',
        serviceCategoryName: ''
      }));
    }
  };

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        if (customerId && idSalon) {
          const response = await getAllEmployeeList(customerId, idSalon);
          if (response && Array.isArray(response.data)) {
            const activeEmployees = response.data.filter(
              (emp: any) => emp.employeeStatus === 'active'
            );
            setEmployeeList(activeEmployees);
          }
        }
      } catch (error) {
        console.error('Error fetching employees:', error);
        Toast.show({
          text1: 'Failed to fetch employees',
          type: 'error',
          position: 'top',
        });
      }
    };

    fetchEmployees();
  }, [customerId, idSalon]);

  // Add this useEffect after your other useEffects
  useEffect(() => {
    const fetchSingleServiceData = async () => {
      try {
        if (service?.serviceId && customerId && idSalon) {
          const response = await getSingleServiceData(
            customerId,
            idSalon,
            service.serviceId
          );

          // Log the complete response
          console.log('Single Service API Response:', {
            status: response?.status,
            data: response?.data,
            complete: response
          });

          // Log specific data points
          if (response?.data) {
            console.log('Service Details:', {
              name: response.data.serviceName,
              category: response.data.serviceCategoryName,
              amount: response.data.currentServiceAmount,
              employees: response.data.serviceProviderEmployees,
              processingTime: response.data.avgProcessingTime,
              commission: response.data.defaultServiceCommission
            });
          }
        }
      } catch (error) {
        console.error('Error fetching single service data:', error);
      }
    };

    fetchSingleServiceData();
  }, [service?.serviceId, customerId, idSalon]);

  // useEffect(() => {
  //   if (service) {
  //     setUpdateServiceFormData({
  //       customerId: service.customerId || '',
  //       salonId: service.salonId || '',
  //       serviceId: service.serviceId || '',
  //       serviceName: service.serviceName || '',
  //       serviceCategoryId: service.serviceCategoryId || '',
  //       serviceProviderEmployees: service.serviceProviderEmployees?.map((emp: any) => emp.employeeId) || [],
  //       serviceAmount: service.serviceAmount?.toString() || '',
  //       avgProcessingTime: service.avgProcessingTime || '',
  //       repetitionCount: service.repetitionCount || 0,
  //       // Fix the repetitionIntervalDays value
  //       repetitionIntervalDays: service.repetitionIntervalDays ? service.repetitionIntervalDays.toString() : '',
  //       defaultServiceCommission: service.defaultServiceCommission ? service.defaultServiceCommission.toString() : '',
  //     });
  //   }
  // }, [service]);

  useEffect(() => {
    if (service?.serviceProviderEmployees) {
      setSelectedEmployeeIds(service.serviceProviderEmployees);
    }
  }, [service]);


  // Add validation schema
  const serviceUpdateSchema = yup.object().shape({
    serviceName: yup.string()
      .trim()
      .required('Service name is required')
      .min(2, 'Service name must be at least 2 characters'),
    serviceCategoryId: yup.string().required('Service Category is required'),
    serviceProviderEmployees: yup
      .array()
      .of(yup.string())
      .min(1, 'At least one employee must be selected'),
    serviceAmount: yup
      .number()
      .typeError('Service Amount must be a number')
      .positive('Service Amount must be greater than 0')
      .required('Service Amount is required'),
    avgProcessingTime: yup.string().required('Processing time is required'),
  });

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

  // Modify the existing useEffect that handles initial data loading
  useEffect(() => {
    if (customerId && idSalon) {
      console.log('Initializing data with:', { customerId, idSalon });
      // Fetch categories along with other data
      getCategory(customerId, idSalon);

      if (selectedTab === 'Customer') {
        getCustomerList(customerId, idSalon);
      } else {
        getEmployeeList(customerId, idSalon);
      }
    }
  }, [customerId, idSalon]);

  const getCustomerList = async (customerId: any, idSalon: any) => {
    try {
      console.log('Fetching customer list for:', { customerId, idSalon });

      setCustomerList([]);

      const response = await getAllClientList(customerId, idSalon, '');
      console.log('Customer API Response:', response);

      if (response && response.data && response.data.length > 0) {
        console.log('Customers found:', response.data.length);
        setCustomerList(response.data);
      } else {
        console.warn('No customers found in API response');
        setCustomerList([]);
      }
    } catch (error: any) {
      console.error('Error fetching customer list:', error);
      // Toast.show({
      //   text1: 'Error fetching customer list',
      //   text1Style: {fontSize: 14, color: 'red'},
      //   type: 'error',
      //   position: 'top',
      //   visibilityTime: 3000,
      // });
    } finally {
      setIsLoading(false);
    }
  };

  const getEmployeeList = async (customerIds: any, idSalon: any) => {
    try {
      console.log('Fetching employee list for:', { customerIds, idSalon });

      setEmployeeList([]);

      const response = await getAllEmployeeList(customerIds, idSalon);
      console.log('Employee API Response:', response);

      const employeeLists = response.data.filter(
        (d: any) => d.employeeStatus === 'active',
      );

      if (employeeLists.length > 0) {
        console.log('Active Employees found:', employeeLists.length);
        setEmployeeList(employeeLists);
      } else {
        console.warn('No active employees found');
        setEmployeeList([]);
      }
    } catch (error: any) {
      console.error('Error fetching employee list:', error);
      // Toast.show({
      //   text1: 'Error fetching employee list',
      //   text1Style: {fontSize: 14, color: 'red'},
      //   type: 'error',
      //   position: 'top',
      //   visibilityTime: 3000,
      // });
    }
  };


  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      if (customerId && idSalon) {
        setIsLoadingList(true);
        console.log('Tab changed to:', selectedTab);

        if (selectedTab === 'Customer') {
          // Clear the list first
          setCustomerList([]);

          try {
            const response = await getAllClientList(customerId, idSalon, '');

            // Only update state if component is still mounted
            if (isMounted && response && response.data) {
              console.log('Customers found:', response.data.length);
              setCustomerList(response.data);
            }
          } catch (error) {
            console.error('Error fetching customer list:', error);
            if (isMounted) {
              // Toast.show({
              //   text1: 'Error fetching customer list',
              //   text1Style: { fontSize: 14, color: 'red' },
              //   type: 'error',
              //   position: 'top',
              //   visibilityTime: 3000,
              // });
            }
          }
        } else if (selectedTab === 'Employees') {
          // Clear the list first
          setEmployeeList([]);

          try {
            const response = await getAllEmployeeList(customerId, idSalon);

            // Only update state if component is still mounted
            if (isMounted && response && response.data) {
              const employeeLists = response.data.filter(
                (d: any) => d.employeeStatus === 'active',
              );

              console.log('Active Employees found:', employeeLists.length);
              setEmployeeList(employeeLists);
            }
          } catch (error) {
            console.error('Error fetching employee list:', error);
            if (isMounted) {
              // Toast.show({
              //   text1: 'Error fetching employee list',
              //   text1Style: {fontSize: 14, color: 'red'},
              //   type: 'error',
              //   position: 'top',
              //   visibilityTime: 3000,
              // });
            }
          }
        }
        if (isMounted) {
          setIsLoadingList(false);
        }
      }
    };

    fetchData();

    // Cleanup function to prevent state updates after unmount
    return () => {
      isMounted = false;
    };
  }, [selectedTab, customerId, idSalon]);

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      if (customerId && idSalon) {
        if (selectedTab === 'Employees') {
          setEmployeeList([]);

          try {
            const response = await getAllEmployeeList(customerId, idSalon);

            if (isMounted && response && response.data) {
              const employeeLists = response.data.filter(
                (d: any) => d.employeeStatus === 'active',
              );

              setEmployeeList(employeeLists);

              // If we have service data and employee IDs, pre-select them
              if (service?.serviceProviderEmployees) {
                setSelectedEmployeeIds(service.serviceProviderEmployees);
              }
            }
          } catch (error) {
            console.error('Error fetching employee list:', error);
          }
        }
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [selectedTab, customerId, idSalon, service]);

  // Keep only one useEffect for initial data loading
  useEffect(() => {
    getCustomerIdFromLocalStorage();
  }, []);


  const debounce = (func: any, wait: number) => {
    let timeout: NodeJS.Timeout;
    return function (...args: any) {
      clearTimeout(timeout);
      timeout = setTimeout(() => func(...args), wait);
    };
  };

  const [vailidationErrors, setVailidationErrors] = useState({
    serviceCategoryId: '',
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

  // useEffect(() => {
  //   setUpdateServiceFormData({
  //     ...updateServiceFormData,
  //     // serviceAmountId: serviceAmountId,
  //   });
  // }, [serviceAmountId]);
  useEffect(() => {
    if (service) {
      setUpdateServiceFormData({
        customerId: service.customerId || '',
        salonId: service.salonId || '',
        serviceId: service.serviceId || '',
        serviceName: service.serviceName || '',
        serviceCategoryId: service.serviceCategoryId || '',
        serviceCategoryName: service.serviceCategoryName || '',
        serviceProviderEmployees: service.serviceProviderEmployees?.map((emp: any) => emp.employeeId) || [],
        serviceAmount: service.currentServiceAmount?.toString() || '',
        avgProcessingTime: service.avgProcessingTime || '',
        repetitionIntervalDays: service.repetitionIntervalDays?.toString() || '',
        defaultServiceCommission: service.defaultServiceCommission?.toString() || '',
      });

      // Set selected employee IDs and names
      if (service.serviceProviderEmployees) {
        const employeeIds = service.serviceProviderEmployees.map((emp: any) => emp.employeeId);
        setSelectedEmployeeIds(employeeIds);
      }
    }
  }, [service]);

  const [selectedCategory, setSelectedCategory] = useState(null);

  const getCustomerIdFromLocalStorage = async () => {
    try {
      const customerId = await AsyncStorage.getItem('customerId');
      const salonId = await AsyncStorage.getItem('salonId');

      if (customerId !== null && salonId !== null) {
        setCustomerId(customerId);
        setIdSalon(salonId);
        console.log('Retrieved from storage:', { customerId, salonId });
      } else {
        console.warn('Customer ID or Salon ID not found in storage');
      }
    } catch (error) {
      console.error('Error retrieving from AsyncStorage:', error);
    }
  };

  // Keep only one useEffect for initial data loading
  useEffect(() => {
    getCustomerIdFromLocalStorage();
  }, []);

  // Add this useEffect to initialize data when component mounts
  useEffect(() => {
    if (customerId && idSalon) {
      console.log('Initializing data with:', { customerId, idSalon });
      if (selectedTab === 'Customer') {
        getCustomerList(customerId, idSalon);
      } else {
        getEmployeeList(customerId, idSalon);
      }
    }
  }, [customerId, idSalon]);

  // Remove the extra closing curly brace that was here

  const deleteServicePopUp = async (data: any) => {
    const obj = {
      customerId: data.customerId,
      salonId: data.salonId,
      serviceId: data.serviceId,
      serviceStatus: 'Inactive',
    };
    setDeleteData(obj);
    setDeleteModalVisible(true);
  };

  const handleDeletService = async () => {
    try {
      setIsLoading(true);
      const response = await deleteService(deleteData);

      Toast.show({
        text1: 'Service deleted successfully',
        text1Style: { fontSize: 16 },
        type: 'success',
        position: 'top',
        visibilityTime: 3000,
      });
      setDeleteModalVisible(false);

      // Call onDelete callback before navigating back
      if (params?.onDelete) {
        params.onDelete();
      }
      navigation.goBack();
    } catch (err) {
      console.error('Delete error:', err);
      Toast.show({
        text1: 'Error Deleting Service',
        text1Style: { fontSize: 14, color: 'red' },
        type: 'error',
        position: 'top',
        visibilityTime: 3000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const debouncedHandleDelete = debounce(handleDeletService, 100);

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

  // Add the missing handleUpdateInputChange function
  const handleUpdateInputChange = (field: string, value: any) => {
    setUpdateServiceFormData({
      ...updateServiceFormData,
      [field]: value,
    });

    // Clear validation error for this field if it has a value
    if (value) {
      setVailidationErrors({
        ...vailidationErrors,
        [field]: '',
      });
    }
  };

  // Add the missing debouncedHandleUpdate function
  // Improve the handleUpdateService function
  const handleUpdateService = async () => {
    try {
      // Validate required fields
      if (!updateServiceFormData.serviceName) {
        setVailidationErrors({
          ...vailidationErrors,
          serviceName: 'Service name is required',
        });
        return;
      }

      if (!updateServiceFormData.serviceAmount) {
        setVailidationErrors({
          ...vailidationErrors,
          serviceAmount: 'Amount is required',
        });
        return;
      }

      setIsAdding(true);
      const response = await updateService(updateServiceFormData);

      if (response) {
        Toast.show({
          text1: 'Service updated successfully',
          text1Style: { fontSize: 16 },
          type: 'success',
          position: 'top',
          visibilityTime: 3000,
        });
        setUpdateModalVisible(false);

        // Call onUpdate callback before navigating back
        if (params?.onUpdate) {
          params.onUpdate();
        }
        navigation.goBack();
      }
    } catch (error) {
      console.error('Error updating service:', error);
      Toast.show({
        text1: 'Error Updating Service',
        text1Style: { fontSize: 14, color: 'red' },
        type: 'error',
        position: 'top',
        visibilityTime: 3000,
      });
    } finally {
      setIsAdding(false);
    }
  };

  // const debouncedHandleUpdate = debounce((service) => {
  //   if (!service) {
  //     console.error('Cannot update undefined service');
  //     Toast.show({
  //       text1: 'Error: Service data is missing',
  //       text1Style: { fontSize: 14, color: 'red' },
  //       type: 'error',
  //       position: 'top',
  //       visibilityTime: 3000,
  //     });
  //     return;
  //   }

  //   // Fetch categories when opening the update modal
  //   if (customerId && idSalon) {
  //     getCategory(customerId, idSalon);
  //   }

  //   // Pre-fill the form with existing service data
  //   // Convert any numeric values to strings for TextInput
  //   setUpdateServiceFormData({
  //     customerId: service.customerId || '',
  //     salonId: service.salonId || '',
  //     serviceId: service.serviceId || '',
  //     serviceCategoryId: service.serviceCategoryId || '',
  //     serviceCategoryName: service.serviceCategoryName || '',
  //     avgProcessingTime: service.avgProcessingTime ? String(service.avgProcessingTime) : '',
  //     serviceAmountId: service.serviceAmountId || '',
  //     serviceName: service.serviceName || '',
  //     serviceDescription: service.serviceDescription || '',
  //     selectStaff: service.selectStaff || [{ employeeId: '' }],
  //     serviceAmount: service.currentServiceAmount ? String(service.currentServiceAmount) : '',
  //   });
  //   setUpdateModalVisible(true);
  // }, 300);

  const debouncedHandleUpdate = debounce((service) => {
    if (!service) {
      console.error('Cannot update undefined service');
      Toast.show({
        text1: 'Error: Service data is missing',
        type: 'error',
        position: 'top',
        visibilityTime: 3000,
      });
      return;
    }
  
    // Fetch categories when opening the update modal
    if (customerId && idSalon) {
      getCategory(customerId, idSalon);
    }
  
    // Pre-fill the form with existing service data
    setUpdateServiceFormData({
      customerId: service.customerId,
      salonId: service.salonId,
      serviceId: service.serviceId,
      serviceCategoryId: service.serviceCategoryId,
      serviceCategoryName: service.serviceCategoryName,
      serviceName: service.serviceName,
      serviceAmount: service.currentServiceAmount?.toString(),
      avgProcessingTime: service.avgProcessingTime?.toString(),
      repetitionIntervalDays: service.repetitionIntervalDays?.toString(),
      serviceProviderEmployees: service.serviceProviderEmployees?.map((emp: any) => emp.employeeId) || [],
      defaultServiceCommission: service.defaultServiceCommission?.toString(),
      serviceDescription: service.serviceDescription,
    });
  
    // Set selected employee IDs
    if (service.serviceProviderEmployees) {
      const employeeIds = service.serviceProviderEmployees.map((emp: any) => emp.employeeId);
      setSelectedEmployeeIds(employeeIds);
    }
  
    setUpdateModalVisible(true);
  }, 300);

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
              width: responsiveWidth(9),
            }}
          />
        </TouchableOpacity>
      </View>
      <Appbar.Header style={{ backgroundColor: '#fff' }}>
        <Appbar.Content
          title={serviceName}
          subtitle={category}
          titleStyle={{
            fontSize: 18,
            fontWeight: 'bold',
            color: '#7D3C98',
            marginHorizontal: 20,
          }}
          subtitleStyle={{
            fontSize: 14,
            color: '#7D3C98',
            marginLeft: responsiveWidth(10),
          }}
        />
        <TouchableOpacity onPress={() => debouncedHandleUpdate(service)}>
          <Image
            source={require('../../assets/Icons/commonEdit.png')}
            style={{
              height: 24,
              width: 24,
            }}
          />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => deleteServicePopUp(service)} style={{ marginHorizontal: responsiveWidth(6) }}>
          <Image
            source={require('../../assets/Icons/commonDelete.png')}
            style={{
              height: 24,
              width: 24,
            }}
          />
        </TouchableOpacity>
      </Appbar.Header>
      <Modal
        isVisible={deleteModalVisible}
        useNativeDriver={true}
        hideModalContentWhileAnimating={true}
        onBackdropPress={() => setDeleteModalVisible(false)}
      >
        <View style={styles.deleteModalContainer}>
          {/* <Text style={styles.deleteModalTitle}>Delete Service</Text> */}
          <Text style={styles.deleteModalText}>
            Are you sure you want to delete this service?
          </Text>
          <View style={styles.deleteModalButtons}>
            <TouchableOpacity
              style={[styles.deleteModalButton, styles.cancelButton]}
              onPress={() => setDeleteModalVisible(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.deleteModalButton, styles.yesBtn]}
              onPress={handleDeletService}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Text style={styles.deleteButtonText}>Yes</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <View style={styles.cardContainer}>
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.label}>Service Income</Title>
            <Text style={styles.value}>
              ₹ {service?.currentServiceAmount || 0}
            </Text>
          </Card.Content>
        </Card>
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.label}>Customer Count</Title>
            <Text style={styles.value}>{service?.serviceCount || 0}</Text>
          </Card.Content>
        </Card>
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.label}>Service Provided</Title>
            <Text style={styles.value}>{service?.serviceCount || 0}</Text>
          </Card.Content>
        </Card>
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'Customer' && styles.activeTab]}
          onPress={() => setSelectedTab('Customer')}>
          <Text
            style={[
              styles.tabText,
              selectedTab === 'Customer' && styles.activeTabText,
            ]}>
            Customer
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'Employees' && styles.activeTab]}
          onPress={() => setSelectedTab('Employees')}>
          <Text
            style={[
              styles.tabText,
              selectedTab === 'Employees' && styles.activeTabText,
            ]}>
            Employees
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={selectedTab === 'Customer' ? (customerList || []) : (employeeList || [])}
        keyExtractor={(item, index) => {
          if (!item) return `empty-${index}`;

          if (selectedTab === 'Customer') {
            return item?.clientId ? `${item.clientId}-${index}` : `Customer-${index}`;
          } else {
            return item?.employeeId ? `${item.employeeId}-${index}` : `employee-${index}`;
          }
        }}
        renderItem={({ item }) => {
          if (!item) return null;

          // Determine which gender-specific avatar to show
          const getAvatarSource = () => {
            const gender = selectedTab === 'Customer' ? item?.clientGender : item?.employeeGender;
            if (gender?.toLowerCase() === 'male') {
              return require('../../assets/Icons/maleAvatar.png');
            } else if (gender?.toLowerCase() === 'female') {
              return require('../../assets/Icons/femaleAvatar.png');
            }
            return require('../../assets/Icons/userAvatar.png');
          };

          return (
            <TouchableOpacity
              style={styles.listItem}
              onPress={() => {
                if (selectedTab === 'Customer' && item?.clientId) {
                  console.log('Navigating to client details:', item.clientId);
                } else if (selectedTab === 'Employees' && item?.employeeId) {
                  console.log('Navigating to employee details:', item.employeeId);
                }
              }}
            >
              <View
                style={{
                  marginRight: responsiveWidth(3),
                  justifyContent: 'center',
                  alignItems: 'center',
                  backgroundColor: '#F4F6F8',
                  borderRadius: 60,
                  width: 30,
                  height: 30,
                }}>
                <Image
                  source={getAvatarSource()}
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 12
                  }}
                />
              </View>

              <Text style={styles.listText}>
                {selectedTab === 'Customer'
                  ? ((item?.clientName || item?.name || 'Unknown Customer').charAt(0).toUpperCase() + (item?.clientName || item?.name || 'Unknown Customer').slice(1))
                  : ((item?.employeeName || item?.name || 'Unknown Employee').charAt(0).toUpperCase() + (item?.employeeName || item?.name || 'Unknown Employee').slice(1))}
              </Text>
              {/* Import Icon here */}
              {/* <Icon name="chevron-right" size={24} color="#ccc" /> */}
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            {isLoadingList ? (
              <View style={styles.loaderContainer}>
                <ActivityIndicator size="large" color="#7D3C98" />
                <Text style={styles.loadingText}>
                  Loading {selectedTab === 'Customer' ? 'customers' : 'employees'}...
                </Text>
              </View>
            ) : (
              <Text style={styles.emptyText}>
                No {selectedTab === 'Customer' ? 'customers' : 'employees'} found
              </Text>
            )}
          </View>
        )}
      />


      <Modal isVisible={updateModalVisible}>
        <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
          <View style={styles.AddServiceBox}>
            <Text style={styles.FormHeading}>Update Service</Text>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ paddingBottom: responsiveHeight(5) }}>

              {/* Category Dropdown */}
              <View>
                <View style={styles.rowContainer}>
                  <Dropdown
                    style={[styles.inputField,
                    {
                      borderColor: vailidationErrors.serviceCategoryName ? 'red' : 'white',
                    },
                    ]}
                    itemTextStyle={{ color: 'black' }}
                    placeholderStyle={styles.placeholderStyle}
                    selectedTextStyle={styles.selectedTextStyle}
                    data={allCategory.map(category => ({
                      categoryId: category.serviceCategoryId,
                      categoryName: category.serviceCategoryName
                    }))}
                    maxHeight={300}
                    labelField="categoryName"
                    valueField="categoryId"
                    placeholder="Select category"
                    search
                    searchPlaceholder="Search category"
                    value={updateServiceFormData.serviceCategoryId}
                    onChange={handleCategorySelect}
                    renderItem={(item, selected) => (
                      <View style={{
                        padding: responsiveHeight(1.5),
                        backgroundColor: selected ? '#F4F6F8' : '#FFFFFF',
                      }}>
                        <Text style={{
                          color: selected ? '#8A2BE2' : 'black',
                          fontSize: responsiveFontSize(1.5),
                        }}>
                          {item.categoryName.charAt(0).toUpperCase() + item.categoryName.slice(1).toLowerCase()}
                        </Text>
                      </View>
                    )}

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
                          {item.categoryName}
                        </Text>
                      </View>
                    )}
                  />

                  <TouchableOpacity
                    onPress={toggle}
                    style={{
                      backgroundColor: '#8A2BE2',
                      borderRadius: 50,
                      padding: 8,
                      // marginTop: responsiveHeight(2),
                      marginLeft: responsiveWidth(-6),
                    }}>
                    <Icon name="plus" size={20} color="white" />
                  </TouchableOpacity>
                </View>
              </View>
              {/* Add Category Modal */}
              <Modal isVisible={isAddModalVisible}>
                <View style={[styles.modalContainer, {

                }]}>
                  <Text style={[styles.FormHeading, { marginBottom: 20, marginTop: responsiveHeight(0) }]}>Add Category</Text>
                  <TextInput
                    style={[
                      styles.inputModal,
                      {
                        borderColor: categoryNameError ? 'red' : '#e5e5e5',
                        marginBottom: responsiveHeight(2),
                      },
                    ]}
                    placeholder="Category name"
                    value={categoryName}
                    onChangeText={(text) => {
                      setCategoryName(text);
                      setCategoryNameError('');
                    }}
                  />
                  {categoryNameError ? (
                    <Text style={styles.errorText}>{categoryNameError}</Text>
                  ) : null}
                  <View style={styles.modalButtons}>
                    <TouchableOpacity
                      style={[styles.modalButton, styles.cancelButton]}
                      onPress={toggle}>
                      <Text style={[styles.buttonText, { color: '#666' }]}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.modalButton, styles.deleteButton]}
                      onPress={handleAddCategory}>
                      <Text style={[styles.buttonText, { color: 'white' }]}>Add</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </Modal>


              {/* Service Name */}
              <View>
                <TextInput
                  style={[styles.input,
                  {
                    borderColor: vailidationErrors.serviceName ? 'red' : 'white',
                  },
                  ]}
                  placeholder="Service name *"
                  placeholderTextColor={'grey'}
                  value={updateServiceFormData.serviceName}
                  onChangeText={text => handleUpdateInputChange('serviceName', text)}
                />
                {vailidationErrors.serviceName && (
                  <Text style={{
                    color: 'red',
                    marginLeft: responsiveWidth(7),
                    fontSize: responsiveFontSize(1.3),
                  }}>
                    {vailidationErrors.serviceName}
                  </Text>
                )}

              </View>

              {/* Service Amount */}
              <View>
                <TextInput
                  style={[styles.input,
                  {
                    borderColor: vailidationErrors.serviceAmount ? 'red' : 'white',
                  },
                  ]}
                  placeholder="Price *"
                  keyboardType="numeric"
                  placeholderTextColor={'grey'}
                  value={String(updateServiceFormData.serviceAmount)}
                  onChangeText={text => handleUpdateInputChange('serviceAmount', text)}
                />
              </View>

              {/* Processing Time */}
              <View>
                <TextInput
                  style={[styles.input,
                  {
                    borderColor: vailidationErrors.avgProcessingTime ? 'red' : 'white',
                  },
                  ]}
                  placeholder="Service processing time *"
                  keyboardType="numeric"
                  placeholderTextColor={'grey'}
                  value={updateServiceFormData.avgProcessingTime}
                  onChangeText={text => handleUpdateInputChange('avgProcessingTime', text)}
                />
                <Text style={[styles.InputHeadings, { marginLeft: responsiveWidth(4.2) }]}>
                  Service processing time is calculated in days.
                </Text>
              </View>

              {/* Repetition Interval */}
              <View>
                <TextInput
                  style={[styles.input,
                  {
                    borderColor: vailidationErrors.repetitionIntervalDays ? 'red' : 'white',
                  },
                  ]}
                  placeholder="Repetition interval"
                  keyboardType="numeric"
                  placeholderTextColor={'grey'}
                  value={updateServiceFormData.repetitionIntervalDays || '-'}
                  onChangeText={text => handleUpdateInputChange('repetitionIntervalDays', text)}
                />
              </View>

              {/* Employee Selection */}
              <View>
                <View style={styles.rowContainer}>
                  <Dropdown
                    style={[styles.input,
                    {
                      borderColor: vailidationErrors.serviceProviderEmployees ? 'red' : 'white',
                      paddingHorizontal: responsiveWidth(2),
                      justifyContent: 'flex-start',
                    },
                    ]}
                    itemTextStyle={{ color: 'black' }}
                    placeholderStyle={[
                      styles.placeholderStyle, {
                        justifyContent: 'flex-start',
                        color: 'black',
                        fontSize: responsiveFontSize(1.5),
                        textAlign: 'left',
                      }
                    ]}
                    selectedTextStyle={{
                      fontSize: responsiveFontSize(1.5),
                      color: 'black',
                      marginLeft: 0,
                      textAlign: 'left',
                      paddingRight: responsiveWidth(8),
                    }}
                    data={employeeList.map(employee => ({
                      label: employee.employeeName,
                      value: employee.employeeId
                    }))}
                    maxHeight={180}
                    labelField="label"
                    valueField="value"
                    // placeholder="Select employees"
                    search
                    searchPlaceholder="Search employee"
                    // value={selectedEmployeeIds}
                    value={updateServiceFormData.serviceProviderEmployees} 
                    multiple={true}
                    onChange={items => {
                      if (items) {
                        const selectedIds = Array.isArray(items) 
                          ? items.map(item => item.value)
                          : [items.value];
                        setSelectedEmployeeIds(selectedIds);
                        handleUpdateInputChange('serviceProviderEmployees', selectedIds);
                      }
                    }}
                    renderLeftIcon={() => (
                      <Text style={{
                        color: updateServiceFormData.serviceProviderEmployees?.length > 0 ? 'black' : 'grey',
                        fontSize: responsiveFontSize(1.5),
                        marginRight: responsiveWidth(2),
                        paddingLeft: responsiveWidth(2.5),
                      }}>
                        {updateServiceFormData.serviceProviderEmployees?.length > 0
                          ? employeeList
                              .filter(emp => updateServiceFormData.serviceProviderEmployees.includes(emp.employeeId))
                              .map(emp => emp.employeeName)
                              .join(', ')
                          : "Select employees"}
                      </Text>
                    )}
                    iconStyle={{
                      tintColor: '#8A2BE2',
                      marginLeft: responsiveWidth(35),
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
                        backgroundColor: selected ? '#F4F6F8' : '#FFFFFF',
                      }}>
                        <Text style={{
                          color: selected ? '#8A2BE2' : 'black',
                          fontSize: responsiveFontSize(1.5),
                          fontWeight: selected ? '600' : '400',
                          paddingLeft: responsiveWidth(2),
                        }}>
                          {item.label}
                        </Text>
                      </View>
                    )}
                  />
                </View>
                <Text style={[styles.InputHeadings, { marginLeft: responsiveWidth(4.2) }]}>
                  Select the employees who will be delivering this service.
                </Text>
              </View>

              {/* Service Commission */}
              <View style={{ marginTop: 10 }}>
                <TextInput
                  style={[styles.input,
                  {
                    borderColor: vailidationErrors.defaultServiceCommission ? 'red' : 'white',
                  },
                  ]}
                  placeholder="Service commission (%)"
                  keyboardType="numeric"
                  placeholderTextColor={'grey'}
                  value={updateServiceFormData.defaultServiceCommission || ''}
                  onChangeText={text => {
                    const numericValue = text.replace(/[^0-9]/g, '');
                    handleUpdateInputChange('defaultServiceCommission', numericValue);
                  }}
                  maxLength={3}
                />
                {Number(updateServiceFormData.defaultServiceCommission) > 100 && (
                  <Text style={styles.errorText}>
                    Commission cannot exceed 100%
                  </Text>
                )}
                <Text style={[styles.InputHeadings, { marginLeft: responsiveWidth(4.2) }]}>
                  Service commission should be given in percentage.
                </Text>
              </View>
            </ScrollView>

            {/* Buttons */}
            <View style={styles.btnFlex}>
              <TouchableOpacity
                style={styles.CancalBtn}
                onPress={() => {
                  setUpdateModalVisible(false);
                  setVailidationErrors({});
                }}>
                <Text style={styles.CancalText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.UpdateBtn}
                onPress={handleUpdateService}
                disabled={isAdding}>
                <Text style={styles.UpdateText}>
                  {isAdding ? 'Updating...' : 'Update'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

export default SingleService;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    width: responsiveWidth(100),
    height: responsiveHeight(10),
    marginLeft: responsiveWidth(2),
  },
  backButton: {
    marginHorizontal: responsiveWidth(4),
  },
  cardContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginHorizontal: responsiveWidth(1),
  },
  card: {
    width: responsiveWidth(30),
    marginTop: responsiveHeight(1),
    backgroundColor: 'white',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#7D3C98',
  },
  label: {
    fontSize: responsiveFontSize(1.2),
    color: '#7D3C98',
    fontWeight: '500',
  },
  value: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: 'bold',
    color: 'black',
  },
  tabContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    marginTop: '10%',
  },
  tab: {
    flex: 1,
    padding: 10,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#7D3C98',
  },
  tabText: {
    fontSize: 16,
    color: '#777',
    fontWeight: 'bold',
  },
  activeTabText: {
    color: '#7D3C98',
    fontWeight: 'bold',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    marginHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  listText: {
    flex: 1,
    fontSize: responsiveFontSize(1.8),
    marginLeft: 10,
    color: 'black',
    // fontWeight: 'bold',
  },
  InputHeadings: {
    color: 'rgba(0, 0, 0, 0.5)',
    marginLeft: responsiveWidth(7),
    fontSize: 10,
  },
  CancalText: {
    color: '#888282',
    alignSelf: 'center',
    fontSize: responsiveFontSize(1.9),
    fontWeight: '800',
    marginTop: responsiveHeight(1.5),
  },
  UpdateBtn: {
    height: responsiveHeight(6),
    width: responsiveWidth(30),
    backgroundColor: '#6C33A3',
    marginTop: responsiveHeight(2),
    borderRadius: responsiveWidth(3),
    alignSelf: 'center',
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
  btnFlex: {
    bottom: 35, // Keeps it at the bottom of the screen
    left: 0,
    right: 0,
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 60,
    paddingBottom: responsiveHeight(5),
    paddingTop: -5,
    // backgroundColor: 'red',
    marginTop: responsiveHeight(3),
  },
  CancalBtn: {
    height: responsiveHeight(6),
    width: responsiveWidth(30),
    backgroundColor: 'white',
    marginTop: responsiveHeight(2),
    borderRadius: responsiveWidth(3),
    // borderWidth: 2,
    borderColor: 'rgba(141, 75, 205, 1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5, // For Android shadow
  },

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
    marginLeft: responsiveWidth(5),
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
  deleteButton: {
    backgroundColor: '#8D4BCD',
  },
  buttonText: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '500',
    textAlign: 'center',
  },
  deleteButtonText: {
    fontWeight: 'bold',
  },
  buttonTextt: {
    color: 'white',
    fontSize: 16,
  },
  AddServiceBox: {
    height: responsiveHeight(85),
    width: responsiveWidth(90),
    borderStyle: 'dashed',
    alignSelf: 'center',
    marginTop: responsiveHeight(20),
    borderRadius: responsiveWidth(5),
    backgroundColor: 'white',
    marginVertical: responsiveHeight(-3),
  },
  FormHeading: {
    color: '#8A2BE2',
    fontSize: responsiveFontSize(2.2),
    fontWeight: '700',
    marginLeft: responsiveWidth(7),
    marginTop: responsiveHeight(3),
    marginBottom: responsiveHeight(1),
  },
  InputHeading: {
    color: 'rgba(0, 0, 0, 0.5)',
    marginLeft: responsiveWidth(6),
    marginTop: responsiveHeight(3),
    fontWeight: '700',
  },
  input: {
    height: responsiveHeight(5), // Keep the height as is
    width: responsiveWidth(80),
    borderRadius: responsiveWidth(2), // Keep rounded corners
    backgroundColor: '#f5f5f5', // Light gray background
    marginHorizontal: '5%', // Center horizontally with margin on both sides

    color: 'black', // Change text color to black for better readability

    paddingHorizontal: responsiveWidth(6), // Add horizontal padding for text
    marginTop: 0, // Remove the top margin to align with the header
    marginBottom: responsiveHeight(1),
    elevation: 0, // Remove elevation for no shadow
    shadowOpacity: 0, // Disable shadow opacity
    shadowRadius: 0, // Remove shadow radius
    shadowOffset: { width: 0, height: 0 }, // No shadow offset
    display: 'flex',
    flexDirection: 'row', // Keep row flex for potential icons/text
  },
  inputModal: {
    height: responsiveHeight(5), // Keep the height as is
    width: responsiveWidth(65),
    borderRadius: responsiveWidth(2), // Keep rounded corners
    backgroundColor: '#f5f5f5', // Light gray background
    // marginHorizontal: '5%', // Center horizontally with margin on both sides

    color: 'black', // Change text color to black for better readability

    paddingHorizontal: responsiveWidth(6), // Add horizontal padding for text
    marginTop: 0, // Remove the top margin to align with the header
    marginBottom: responsiveHeight(1),
    elevation: 0, // Remove elevation for no shadow
    shadowOpacity: 0, // Disable shadow opacity
    shadowRadius: 0, // Remove shadow radius
    shadowOffset: { width: 0, height: 0 }, // No shadow offset
    display: 'flex',
    flexDirection: 'row', // Keep row flex for potential icons/text
  },
  inputField: {
    height: responsiveHeight(5), // Adjust as per your design
    width: responsiveWidth(66),
    borderWidth: 0, // Keeps a subtle border
    borderColor: '#e5e5e5', // Light gray for border
    borderRadius: responsiveWidth(2), // Rounded corners
    backgroundColor: '#f5f5f5', // Light gray background
    color: 'black', // Text color
    marginTop: responsiveHeight(2),
    marginLeft: responsiveHeight(2.5),
    marginBottom: responsiveHeight(1),
    paddingLeft: 25, // Adjust spacing for text
    fontSize: responsiveFontSize(1.5), // Adjust font size if required
    elevation: 0, // Remove shadow on Android
    shadowOpacity: 0, // No shadow opacity on iOS
    shadowRadius: 0, // No shadow radius on iOS
    shadowOffset: { width: 0, height: 0 }, // No shadow offset on iOS
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    marginTop: 20,
  },
  emptyText: {
    fontSize: 16,
    color: '#777',
    textAlign: 'center',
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

  errorText: {
    color: 'red',
    marginLeft: responsiveWidth(3),
    marginTop: responsiveHeight(-1),
    marginBottom: responsiveHeight(2),
    fontSize: responsiveFontSize(1.3),
  },
  rowContainer: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 35,
  },
  placeholderStyle: {
    justifyContent: 'center',
    alignItems: 'center',
    fontSize: responsiveFontSize(1.5),
    color: 'grey', // Subtle gray 
    marginLeft: 50,
  },
  selectedTextStyle: {
    fontSize: responsiveFontSize(1.6),
    color: 'black',
  },

  deleteModalContainer: {
    backgroundColor: 'white',
    paddingTop: 25,
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
  },
  deleteModalTitle: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 15,
  },
  deleteModalText: {
    fontSize: responsiveFontSize(1.8),
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  deleteModalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 20,
  },
  deleteModalButton: {
    padding: 12,
    borderRadius: 8,
    width: '45%',
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  yesBtn: {
    backgroundColor: '#8D4BCD'
  },
  cancelButtonText: {
    color: '#666',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
  },
  deleteButtonText: {
    color: 'white',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
  },
  editBtn: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#F4F6F8',
  },

});






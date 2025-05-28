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
import LinearGradient from 'react-native-linear-gradient';
import axios from 'axios';

// Add type for route params at the top of the file after imports
type SingleServiceRouteParams = {
  service: any;
  onDelete?: () => void;
  onUpdate?: () => void;
};

// Add types for customer and employee list items
interface CustomerItem {
  clientId?: string;
  clientName?: string;
  name?: string;
  clientGender?: string;
  lastVisit?: string; // Add last visit date
  invoiceDate?: string; // Add invoice date
}
interface EmployeeItem {
  employeeId?: string;
  employeeName?: string;
  name?: string;
  employeeGender?: string;
}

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
  const [priceDecimalError, setPriceDecimalError] = useState<string>('');
  const [idSalon, setIdSalon] = useState<any>();
  const route = useRoute();
  const params = route.params as SingleServiceRouteParams;
  const { service } = params || {};
  const serviceName = service?.serviceName || 'Service Details';
  const category = (service?.serviceCategoryName || 'Uncategorized').charAt(0).toUpperCase() + (service?.serviceCategoryName || 'Uncategorized').slice(1);
  const [serviceAmount, setServiceAmount] = useState('');
  const [serviceAmountId, setServiceAmountId] = useState('');
  const [deleteData, setDeleteData] = useState({});
  const [allList, setAllList] = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [salonId, setSalonId] = useState<string | null>('');
  const [employeeList, setEmployeeList] = useState<EmployeeItem[]>([]);
  const [allCategory, setAllCategory] = useState<any>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [customerList, setCustomerList] = useState<CustomerItem[]>([]);
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [serviceProviderEmployees, setServiceProviderEmployees] = useState([]);
  const [customerInvoices, setCustomerInvoices] = useState<any[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<CustomerItem[]>([]);
  const [customerCount, setCustomerCount] = useState(0);

  // Add logging for single service data

  const [updateServiceFormData, setUpdateServiceFormData] = useState<any>({
    customerId: customerIds,
    salonId: idSalon,
    serviceId: serviceId,
    serviceCategoryId: '',
    serviceName: '',
    serviceAmount: '',
    avgProcessingTime: '',
    repetitionIntervalDays: '',
    serviceProviderEmployees: [],
    defaultServiceCommission: '',
  });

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
        serviceCategoryId: service.serviceCategoryId || '',
        serviceProviderEmployees: service.serviceProviderEmployees?.map((emp: any) => emp.employeeId) || [],
        serviceAmount: service.currentServiceAmount?.toString() || '',
        avgProcessingTime: service.avgProcessingTime || '',
        repetitionIntervalDays: service.repetitionIntervalDays?.toString() || '',
        defaultServiceCommission: service.defaultServiceCommission?.toString() || '',
      });

      // Set selected employee IDs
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
    const exists = allCategory.some(
      (cat: { serviceCategoryName: string }) => cat.serviceCategoryName.toLowerCase() === categoryName.trim().toLowerCase()
    );

    if (exists) {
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
  const handleCategorySelect = (category: any) => {
    if (category) {
      setUpdateServiceFormData((prev: typeof updateServiceFormData) => ({
        ...prev,
        serviceCategoryId: category.categoryId,
        // serviceCategoryName: category.categoryName // Remove if not in state
      }));

      // Clear validation error if a category is selected
      setVailidationErrors(prev => ({
        ...prev,
        serviceCategoryId: '',
        // serviceCategoryName: '' // Remove if not in state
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
        // Toast.show({
        //   text1: 'Failed to fetch employees',
        //   type: 'error',
        //   position: 'top',
        // });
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
          if (response?.data?.serviceProviderEmployees) {
            setServiceProviderEmployees(response.data.serviceProviderEmployees);
          }

          if (response?.data?.customers) {
            setCustomers(response.data.customers);
          }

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
    serviceAmount: '',
    avgProcessingTime: '',
    serviceProviderEmployees: '',
    defaultServiceCommission: '',
    repetitionIntervalDays: '', // Add this line
  });

  useEffect(() => {
    if (service) {
      setUpdateServiceFormData({
        customerId: service.customerId || '',
        salonId: service.salonId || '',
        serviceId: service.serviceId || '',
        serviceName: service.serviceName || '',
        serviceCategoryId: service.serviceCategoryId || '',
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
    setUpdateServiceFormData((prev: typeof updateServiceFormData) => ({
      ...prev,
      [field]: value,
    }));

    // Clear validation error for this field if it has a value
    if (value) {
      setVailidationErrors({
        ...vailidationErrors,
        [field]: '',
      });
    }
  };

  const handlePriceInput = (text: string, isUpdate: boolean = false) => {
    if (text === '' || (/^\d*\.?\d{0,2}$/.test(text) && !isNaN(Number(text)))) {
      if (isUpdate) {
        handleUpdateInputChange('serviceAmount', text);
      } else {
        handleInputChange('serviceAmount', text);
      }
    }
  };

  // Add the missing debouncedHandleUpdate function
  // Improve the handleUpdateService function
  const handleUpdateService = async () => {
    const errors = {
      serviceCategoryId: '',
      serviceName: '',
      serviceAmount: '',
      avgProcessingTime: '',
      serviceProviderEmployees: '',
      defaultServiceCommission: '',
      repetitionIntervalDays: '',
    };
    // Validate required fields
    if (!updateServiceFormData.serviceCategoryId) {
      errors.serviceCategoryId = 'This field is required';
    }
    if (!updateServiceFormData.serviceName) {
      errors.serviceName = 'This field is required';
    }
    if (!updateServiceFormData.serviceAmount) {
      errors.serviceAmount = 'This field is required';
    }
    if (!updateServiceFormData.avgProcessingTime) {
      errors.avgProcessingTime = 'This field is required';
    }
    if (!updateServiceFormData.repetitionIntervalDays) {
      errors.repetitionIntervalDays = 'This field is required';
    }
    if (!updateServiceFormData.serviceProviderEmployees?.length) {
      errors.serviceProviderEmployees = 'This field is required';
    }
    if (!updateServiceFormData.defaultServiceCommission) {
      errors.defaultServiceCommission = 'This field is required';
    } else {
      const commission = parseInt(updateServiceFormData.defaultServiceCommission, 10);
      if (isNaN(commission) || commission < 0 || commission > 100) {
        errors.defaultServiceCommission = 'Commission must be between 0 and 100';
      }
    }

    // Check if there are any errors
    if (Object.values(errors).some(error => error !== '')) {
      setVailidationErrors(errors);
      return;
    }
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

  const debouncedHandleUpdate = debounce((service: any) => {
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

  // Add Service Modal
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [serviceFormData, setServiceFormData] = useState({
    customerId: '',
    salonId: '',
    serviceId: '',
    serviceCategoryId: '',
    avgProcessingTime: '',
    serviceAmount: '',
    serviceName: '',
    serviceDescription: '',
    selectStaff: [{ employeeId: '' }],
    repetitionIntervalDays: '',
    defaultServiceCommission: '',
  });

  const toggleModal = () => {
    setIsModalVisible(!isModalVisible);
    setServiceFormData({
      customerId: '',
      salonId: '',
      serviceId: '',
      serviceCategoryId: '',
      avgProcessingTime: '',
      serviceAmount: '',
      serviceName: '',
      serviceDescription: '',
      selectStaff: [{ employeeId: '' }],
      repetitionIntervalDays: '',
      defaultServiceCommission: '',
    });
    setVailidationErrors({
      serviceCategoryId: '',
      serviceName: '',
      serviceDescription: '',
      serviceTime: '',
      serviceProviderEmployees: [{ employeeId: '' }],
      serviceAmount: '',
      avgProcessingTime: '',
      repetitionIntervalDays: '',
      selectemployees: '',
      defaultServiceCommission: '',
    });
  };

  const handleInputChange = (field: string, value: any) => {
    // setServiceFormData({
    //   ...serviceFormData,
    //   [field]: value,
    // });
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

  const handleSubmit = async () => {
    try {
      const errors = {
        serviceCategoryId: '',
        serviceName: '',
        serviceAmount: '',
        avgProcessingTime: '',
        serviceProviderEmployees: '',
        defaultServiceCommission: '',
        repetitionIntervalDays: '',
      };

      // Validate required fields
      if (!serviceFormData.serviceName) {
        errors.serviceName = 'Service name is required';
      }
      if (!serviceFormData.serviceAmount) {
        errors.serviceAmount = 'Amount is required';
      }
      if (!serviceFormData.defaultServiceCommission) {
        errors.defaultServiceCommission = 'Commission is required';
      } else {
        const commission = parseInt(serviceFormData.defaultServiceCommission, 10);
        if (isNaN(commission) || commission < 0 || commission > 100) {
          errors.defaultServiceCommission = 'Commission must be between 0 and 100';
        }
      }

      // Check if there are any errors
      if (Object.values(errors).some(error => error !== '')) {
        setVailidationErrors(errors);
        return;
      }

      setIsAdding(true);
      const response = await createService(serviceFormData);

      if (response) {
        Toast.show({
          text1: 'Service added successfully',
          text1Style: { fontSize: 16 },
          type: 'success',
          position: 'top',
          visibilityTime: 3000,
        });
        setIsModalVisible(false);
        navigation.goBack();
      }
    } catch (error) {
      console.error('Error adding service:', error);
      Toast.show({
        text1: 'Error Adding Service',
        text1Style: { fontSize: 14, color: 'red' },
        type: 'error',
        position: 'top',
        visibilityTime: 3000,
      });
    } finally {
      setIsAdding(false);
    }
  };

  // Add function to fetch invoices for this service
  const fetchServiceInvoices = async () => {
    try {
      const response = await axios.get(`/api/invoices/service/${service.serviceId}`);
      if (response.data) {
        setCustomerInvoices(response.data);
        // Get unique customers from invoices
        const uniqueCustomers = new Set(response.data.map((invoice: any) => invoice.clientId));
        setCustomerCount(uniqueCustomers.size);
        
        const customersWithInvoices = response.data.map((invoice: any) => ({
          clientId: invoice.clientId,
          clientName: invoice.clientName,
          name: invoice.clientName,
          clientGender: invoice.clientGender,
          lastVisit: invoice.invoiceDate,
          invoiceDate: invoice.invoiceDate
        }));
        setFilteredCustomers(customersWithInvoices);
      }
    } catch (error) {
      console.error('Error fetching service invoices:', error);
      Toast.show({
        text1: 'Error fetching customer data',
        type: 'error',
        position: 'top',
        visibilityTime: 3000,
      });
    }
  };

  // Update useEffect to fetch invoices when service data is loaded
  useEffect(() => {
    if (service?.serviceId) {
      fetchServiceInvoices();
    }
  }, [service?.serviceId]);

  // Update the renderItem function for the customer list
  const renderCustomerItem = ({ item }: { item: CustomerItem }) => (
    <View style={styles.listItem}>
      <View style={styles.listItemContent}>
        <View style={styles.avatarContainer}>
          <Text style={styles.avatarText}>
            {(item.clientName || item.name || 'Unknown Customer').charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={styles.listItemTextContainer}>
          <Text style={styles.listItemText}>
            {(item.clientName || item.name || 'Unknown Customer').charAt(0).toUpperCase() +
              (item.clientName || item.name || 'Unknown Customer').slice(1)}
          </Text>
          <Text style={styles.listItemSubtext}>
            Last visit: {item.lastVisit ? new Date(item.lastVisit).toLocaleDateString() : 'N/A'}
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#E194D3', '#273186']}
        start={{ x: 0.65, y: 0.95 }}
        end={{ x: 0.41, y: 0.01 }}
        locations={[0, 1]}
        style={styles.headerGradient}
      >
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}>
            <Image
              source={require('../../assets/Icons/arrowleft.png')}
              style={{
                height: responsiveHeight(4.2),
                width: responsiveWidth(9),

              }}
            />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>{serviceName}</Text>
            <Text style={styles.headerSubtitle}>{category}</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity onPress={() => debouncedHandleUpdate(service)} style={styles.headerButton}>
              <Image
                source={require('../../assets/Icons/commonEdit.png')}
                style={{
                  height: 24,
                  width: 24,
                  tintColor: '#fff'
                }}
              />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => deleteServicePopUp(service)} style={[styles.headerButton, { marginLeft: responsiveWidth(4) }]}>
              <Image
                source={require('../../assets/Icons/commonDelete.png')}
                style={{
                  height: 24,
                  width: 24,
                  tintColor: '#fff'
                }}
              />
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.cardContainer}>
        <View style={styles.cardRow}>
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>Service Income</Text>
              <Text style={styles.cardValue}>₹ {service?.currentServiceAmount || 0}</Text>
            </View>
          </View>
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>Customer Count</Text>
              <Text style={styles.cardValue}>{customerCount}</Text>
            </View>
          </View>
        </View>
        <View style={styles.cardRow}>
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>Service Provided</Text>
              <Text style={styles.cardValue}>{customerInvoices.length || 0}</Text>
            </View>
          </View>
        </View>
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

      {selectedTab === 'Customer' && (
        <FlatList
          data={filteredCustomers}
          renderItem={renderCustomerItem}
          keyExtractor={(item, index) => `${item.clientId}-${index}`}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={() => (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No customers have used this service yet</Text>
            </View>
          )}
        />
      )}

      <Modal
        isVisible={deleteModalVisible}
        useNativeDriver={true}
        hideModalContentWhileAnimating={true}
        onBackdropPress={() => setDeleteModalVisible(false)}
      >
        <View style={styles.deleteModalContainer}>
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

      <Modal
        isVisible={updateModalVisible}
        animationIn="slideInUp"
        animationOut="slideOutDown"
        onBackdropPress={() => setUpdateModalVisible(false)}
        useNativeDriver={true}
        hideModalContentWhileAnimating={true}
        animationInTiming={300}
        animationOutTiming={300}
        backdropOpacity={0.3}
        style={{
          margin: 0,
          marginHorizontal: responsiveWidth(4),
          justifyContent: 'flex-end',
        }}
      >
        <KeyboardAvoidingView behavior="padding"
            keyboardVerticalOffset={0}
            style={{ maxHeight: '90%' }}>
            <View style={{ borderRadius: responsiveWidth(5), overflow: 'hidden', backgroundColor: 'transparent' }}>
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
              }}>Update Service</Text>
            </LinearGradient>

            <View style={{
              backgroundColor: '#fff',
              borderBottomLeftRadius: responsiveWidth(5),
              borderBottomRightRadius: responsiveWidth(5),
              paddingTop: responsiveHeight(2),
              paddingBottom: 0,
              shadowColor: '#000',
              shadowOpacity: 0.08,
              shadowRadius: 8,
              elevation: 5,
              height: responsiveHeight(80)
            }}>
              <ScrollView
                  contentContainerStyle={{
                    paddingHorizontal: responsiveWidth(5), // Restore modal padding
                    paddingBottom: responsiveHeight(15),
                    marginBottom: responsiveHeight(10),
                    flexGrow: 1,
                  }}
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                >
                {/* Category Dropdown + Add Button */}
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: responsiveHeight(2) }}>
                  <Dropdown
                    style={{
                      backgroundColor: '#f5f5f5',
                      borderRadius: responsiveWidth(3),
                      paddingHorizontal: responsiveWidth(4),
                      height: responsiveHeight(6),
                      flex: 1,
                      borderWidth: 0,
                    }}
                    itemTextStyle={{ color: '#000', fontSize: responsiveFontSize(1.8) }}
                    placeholderStyle={{ color: '#888', fontSize: responsiveFontSize(1.8) }}
                    selectedTextStyle={{ color: '#000', fontSize: responsiveFontSize(1.8) }}
                    containerStyle={{ borderRadius: responsiveWidth(3), backgroundColor: '#FFFFFF', marginTop: 2 }}
                    activeColor="#F4F6F8"
                    data={allCategory.map((category: any) => ({
                      categoryId: category.serviceCategoryId,
                      categoryName: category.serviceCategoryName.charAt(0).toUpperCase() + category.serviceCategoryName.slice(1)
                    }))}
                    maxHeight={responsiveHeight(40)}
                    labelField="categoryName"
                    valueField="categoryId"
                    placeholder="Select category *"
                    search
                    searchPlaceholder='Search category'
                    value={updateServiceFormData.serviceCategoryId}
                    onChange={(item) => {
                      if (item) {
                        setUpdateServiceFormData(prev => ({
                          ...prev,
                          serviceCategoryId: item.categoryId
                        }));
                        setVailidationErrors(prev => ({
                          ...prev,
                          serviceCategoryId: ''
                        }));
                      }
                    }}
                    disable={isLoading}
                    iconStyle={{ tintColor: '#6643b5' }}
                  />
                  <TouchableOpacity
                    onPress={toggle}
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
                {vailidationErrors.serviceCategoryId && (
                  <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                    {vailidationErrors.serviceCategoryId}
                  </Text>
                )}

                {/* Service Name */}
                <View style={{marginBottom: responsiveHeight(1)}}>
                <TextInput
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: responsiveHeight(1),
                    fontSize: responsiveFontSize(1.8),
                    borderWidth: 0,
                    color: '#000',
                  }}
                  placeholder="Service name *"
                  placeholderTextColor={'grey'}
                  value={updateServiceFormData.serviceName}
                  onChangeText={text => handleInputChange('serviceName', text)}
                />
                {vailidationErrors.serviceName && (
                  <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>{vailidationErrors.serviceName}</Text>
                )}
                </View>

                {/* Price */}
                <View style={{marginBottom: responsiveHeight(1)}}>
                <TextInput
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: responsiveHeight(1),
                    fontSize: responsiveFontSize(1.8),
                    borderWidth: 0,
                    color: '#000',
                  }}
                  placeholder="Price *"
                  keyboardType="numeric"
                  placeholderTextColor={'grey'}
                  value={updateServiceFormData.serviceAmount}
                  onChangeText={(text) => handlePriceInput(text, true)}
                />
                {vailidationErrors.serviceAmount && (
                  <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                    {vailidationErrors.serviceAmount}
                  </Text>
                )}
                </View>

                {/* Service processing time */}
                <View style={{marginBottom: responsiveHeight(1)}}>
                <TextInput
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: responsiveHeight(1),
                    fontSize: responsiveFontSize(1.8),
                    borderWidth: 0,
                    color: '#000',
                  }}
                  placeholder="Service processing time *"
                  keyboardType="numeric"
                  placeholderTextColor={'grey'}
                  value={updateServiceFormData.avgProcessingTime}
                  onChangeText={text => {
                    const numericValue = text.replace(/[^0-9]/g, '');
                    handleUpdateInputChange('avgProcessingTime', numericValue);
                  }}
                />
                <Text style={{ color: '#888', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                  Service processing time is calculated in minutes.
                </Text>
                {vailidationErrors.avgProcessingTime && (
                  <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                    {vailidationErrors.avgProcessingTime}
                  </Text>
                )}
                </View>

                {/* Repetition interval */}
                <View style={{marginBottom: responsiveHeight(1)}}>
                <TextInput
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: responsiveHeight(1),
                    fontSize: responsiveFontSize(1.8),
                    borderWidth: 0,
                    color: '#000',
                  }}
                  placeholder="Repetition interval *"
                  keyboardType="numeric"
                  placeholderTextColor={'grey'}
                  value={updateServiceFormData.repetitionIntervalDays}
                  onChangeText={text => {
                    const numericValue = text.replace(/[^0-9]/g, '');
                    handleUpdateInputChange('repetitionIntervalDays', numericValue);
                  }}
                />
                 <Text style={{ color: '#888', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                      Repetition interval is calculated in days.
                    </Text>

                {vailidationErrors.repetitionIntervalDays && (
                  <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                    {vailidationErrors.repetitionIntervalDays}
                  </Text>
                )}

{updateServiceFormData.repetitionIntervalDays?.length > 3 && (
  <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
    Not more than 3 digits can be entered
  </Text>
)}
                </View>

                {/* Select employees */}
                <View style={{marginBottom: responsiveHeight(1)}}>
                <Dropdown
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: responsiveHeight(1),
                    borderWidth: 0,
                    minHeight: responsiveHeight(6), // Add minimum height
                  }}
                  itemTextStyle={{ 
                    color: '#000', 
                    fontSize: responsiveFontSize(1.8),
                    paddingVertical: responsiveHeight(0.5)
                  }}
                  placeholderStyle={{
                    color: 'transparent', 
                    fontSize: responsiveFontSize(1.8),
                    paddingVertical: responsiveHeight(0.5)
                  }}
                  selectedTextStyle={{ 
                    color: 'transparent', 
                    fontSize: responsiveFontSize(1.8),
                    paddingVertical: responsiveHeight(0.5)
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
                  data={employeeList
                    .filter(employee => !updateServiceFormData.serviceProviderEmployees?.includes(employee.employeeId))
                    .map(employee => ({
                    label: employee.employeeName,
                    value: employee.employeeId
                  }))}
                  maxHeight={180}
                  labelField="label"
                  valueField="value"
                  search
                  searchPlaceholder="Search employee"
                  value={null}
                  placeholder=""
                  onChange={item => {
                    if (item) {
                      const newSelectedIds = [...(updateServiceFormData.serviceProviderEmployees || []), item.value];
                      handleUpdateInputChange('serviceProviderEmployees', newSelectedIds);
                      setVailidationErrors(prev => ({
                        ...prev,
                        serviceProviderEmployees: ''
                      }));
                    }
                  }}
                  renderLeftIcon={() => (
                    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
                      <ScrollView 
                        horizontal 
                        showsHorizontalScrollIndicator={false}
                        style={{ 
                          flex: 1,
                      marginRight: responsiveWidth(2),
                          width: responsiveWidth(70),
                         
                        }}
                        contentContainerStyle={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: responsiveWidth(2),
                          paddingRight: responsiveWidth(2)
                        }}
                      >
                        {updateServiceFormData.serviceProviderEmployees?.length > 0 ? (
                          employeeList
                            .filter(emp => updateServiceFormData.serviceProviderEmployees?.includes(emp.employeeId))
                            .map(emp => (
                              <TouchableOpacity
                                key={emp.employeeId}
                                onPress={() => {
                                  const newSelectedIds = updateServiceFormData.serviceProviderEmployees?.filter(
                                    id => id !== emp.employeeId
                                  );
                                  handleUpdateInputChange('serviceProviderEmployees', newSelectedIds);
                                }}
                                style={{
                                  backgroundColor: '#6643b5',
                                  paddingHorizontal: responsiveWidth(3),
                                  paddingVertical: responsiveHeight(0.5),
                                  borderRadius: responsiveWidth(2),
                                  flexDirection: 'row',
                                  alignItems: 'center',
                                  gap: responsiveWidth(1),
                                  marginRight: responsiveWidth(1),
                                }}
                              >
                                <Text style={{ 
                                  color: '#fff', 
                                  fontSize: responsiveFontSize(1.6),
                                  marginRight: responsiveWidth(1)
                                }}>
                                  {emp.employeeName}
                    </Text>
                                <Text style={{ 
                                  color: '#fff', 
                                  fontSize: responsiveFontSize(1.8),
                                  fontWeight: 'bold'
                                }}>×</Text>
                              </TouchableOpacity>
                            ))
                        ) : (
                          <View style={{ width: responsiveWidth(2) }} />
                        )}
                      </ScrollView>
                    </View>
                  )}
                  iconStyle={{
                    tintColor: '#6643b5',
                    marginRight: responsiveWidth(2),
                  }}
                  activeColor="#F4F6F8"
                  renderItem={(item, selected) => (
                    <View style={{
                      padding: responsiveHeight(1.5),
                      borderBottomWidth: 1,
                      borderBottomColor: '#f0f0f0',
                    }}>
                      <Text style={{
                        color: selected ? '#6643b5' : '#000',
                        fontSize: responsiveFontSize(1.8),
                        paddingVertical: responsiveHeight(0.5),
                        paddingLeft: responsiveWidth(2),
                      }}>
                        {item.label}
                      </Text>
                    </View>
                  )}
                />
                <Text style={{ color: '#888', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                  Select the employees who will be delivering this service.
                </Text>
                {vailidationErrors.serviceProviderEmployees && (
                  <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                    {vailidationErrors.serviceProviderEmployees}
                  </Text>
                )}
                </View>


                {/* Service commission */}
                <View style={{marginBottom: responsiveHeight(1)}}>
                <TextInput
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: responsiveHeight(1),
                    fontSize: responsiveFontSize(1.8),
                    borderWidth: 0,
                    color: Number(updateServiceFormData.defaultServiceCommission) > 100 ? 'red' : '#000',
                  }}
                  placeholder="Service commission *"
                  keyboardType="numeric"
                  placeholderTextColor={'grey'}
                  value={updateServiceFormData.defaultServiceCommission}
                  onChangeText={text => {
                    // Only allow numbers
                    const numericValue = text.replace(/[^0-9]/g, '');
                    
                    // If empty, allow it (for backspace)
                    if (numericValue === '') {
                      handleUpdateInputChange('defaultServiceCommission', '');
                      return;
                    }

                    // Convert to number and validate range
                    const numValue = parseInt(numericValue, 10);
                    if (numValue >= 0 && numValue <= 100) {
                    handleUpdateInputChange('defaultServiceCommission', numericValue);
                      setVailidationErrors(prev => ({
                        ...prev,
                        defaultServiceCommission: ''
                      }));
                    } else if (numValue > 100) {
                      // Keep the previous valid value
                      handleUpdateInputChange('defaultServiceCommission', '100');
                      setVailidationErrors(prev => ({
                        ...prev,
                        defaultServiceCommission: 'Commission cannot exceed 100%'
                      }));
                    }
                  }}
                  maxLength={3}
                />
                <Text style={{ color: '#888', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                  Service commission should be given in percentage (0-100).
                </Text>
                {vailidationErrors.defaultServiceCommission && (
                  <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                    {vailidationErrors.defaultServiceCommission}
                  </Text>
                )}
                </View>

              </ScrollView>

                            {/* Buttons Row */}
                            <View style={{
                  flexDirection: 'row',
                  height: responsiveHeight(12),
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingHorizontal: responsiveWidth(5),
                  paddingBottom: responsiveHeight(2),
                  marginTop: responsiveHeight(1),
                  backgroundColor: '#fff'
                }}>
                <TouchableOpacity
                  style={{
                    backgroundColor: '#fff',
                    borderRadius: responsiveWidth(2),
                    borderWidth: 1,
                    borderColor: '#E8E7E7',
                    flex: 1,
                    marginRight: responsiveWidth(2),
                    height: responsiveHeight(6),
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                  onPress={() => {
                    setUpdateModalVisible(false);
                    setVailidationErrors({});
                  }}
                >
                  <Text style={{ color: '#888282', fontWeight: '700', fontSize: responsiveFontSize(2) }}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={{ flex: 1, height: responsiveHeight(6) }}
                  onPress={handleUpdateService}
                  disabled={isAdding || updateServiceFormData.repetitionIntervalDays?.length > 3}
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
                     <Text style={{ color: '#fff', fontWeight: '700', fontSize: responsiveFontSize(2) }}>
      {isAdding ? 'Updating...' : 'Update'}
    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Add Service Modal */}
      <Modal
        isVisible={isModalVisible}
        animationIn="slideInUp"
        animationOut="slideOutDown"
        onBackdropPress={toggleModal}
        useNativeDriver={true}
        hideModalContentWhileAnimating={true}
        animationInTiming={300}
        animationOutTiming={300}
        backdropOpacity={0.3}
        style={{
          margin: 0,
          justifyContent: 'flex-end'
        }}
      >
        <KeyboardAvoidingView>
          <View style={styles.container2}>
            <View style={styles.AddServiceBox}>
              <View style={styles.addserviceView}>
                <Text style={styles.FormHeading}>Add Service</Text>
              </View>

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
                        borderColor: vailidationErrors.serviceCategoryName ? 'red' : '#f5f5f5',
                        backgroundColor: '#f5f5f5',
                      },]}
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
                      placeholder="Select category *"
                      search
                      searchPlaceholder="Search category"
                      value={serviceFormData.serviceCategoryId}
                      onChange={handleInputChange}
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
                      style={styles.AddButtonWithInputField}>
                      <View style={styles.AddButtonWithInputFieldCircular}>
                        <Text style={styles.AddBtnTextWithInputField}>+</Text>
                      </View>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Service Name */}
                <View style={{ marginBottom: responsiveHeight(1) }}>
                  <TextInput
                    style={{
                      backgroundColor: '#f5f5f5',
                      borderRadius: responsiveWidth(3),
                      paddingHorizontal: responsiveWidth(4),
                      height: responsiveHeight(6),
                      marginBottom: responsiveHeight(1),
                      fontSize: responsiveFontSize(1.8),
                      borderWidth: 0,
                      color: '#000'
                    }}
                    placeholder="Service name *"
                    placeholderTextColor={'grey'}
                    value={serviceFormData.serviceName}
                    onChangeText={text => {
                      if (text.length <= 30) {
                        handleInputChange('serviceName', text);
                      }
                    }}
                    maxLength={30}
                  />
                  <Text style={{ color: '#888', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                    {serviceFormData.serviceName?.length || 0}/30 characters
                    </Text>
                  {vailidationErrors.serviceName && (
                    <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>{vailidationErrors.serviceName}</Text>
                  )}
                </View>

                {/* Service Amount */}
                {/* <View>
                  <TextInput
                    style={[styles.input,
                    {
                      borderColor: vailidationErrors.serviceAmount ? 'red' : '#f5f5f5',
                      backgroundColor: '#f5f5f5',
                    },
                    ]}
                    placeholder="Price *"
                    keyboardType="numeric"
                    placeholderTextColor={'grey'}
                    value={String(serviceFormData.serviceAmount)}
                    onChangeText={text => {
                      if (text === '' || (/^\d*\.?\d{0,2}$/.test(text) && !isNaN(Number(text)))) {
                        handleUpdateInputChange('serviceAmount', text);
                      }
                    }}
                  />
                  {vailidationErrors.serviceAmount && (
                    <Text style={styles.errorText}>
                      {vailidationErrors.serviceAmount}
                    </Text>
                  )}
                </View> */}
                <View style={{marginBottom: responsiveHeight(1)}}>
<TextInput
  style={{
    backgroundColor: '#f5f5f5',
    borderRadius: responsiveWidth(3),
    paddingHorizontal: responsiveWidth(4),
    height: responsiveHeight(6),
    marginBottom: responsiveHeight(1),
    fontSize: responsiveFontSize(1.8),
    borderWidth: 0,
  }}
  placeholder="Price *"
  keyboardType="numeric"
  placeholderTextColor={'grey'}
  value={updateServiceFormData.serviceAmount}
  onChangeText={(text) => handlePriceInput(text, true)}
/>
{vailidationErrors.serviceAmount && (
  <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
    {vailidationErrors.serviceAmount}
  </Text>
)}
</View>

                {/* Processing Time */}
                <View>
                  <TextInput
                    style={[styles.input,
                    {
                      borderColor: vailidationErrors.avgProcessingTime ? 'red' : '#f5f5f5',
                      backgroundColor: '#f5f5f5',
                    },
                    ]}
                    placeholder="Service processing time *"
                    keyboardType="numeric"
                    placeholderTextColor={'grey'}
                    value={updateServiceFormData.avgProcessingTime}
                    onChangeText={text => {
                      const numericValue = text.replace(/[^0-9]/g, '');
                      handleUpdateInputChange('avgProcessingTime', numericValue);
                    }}
                  />
                  <Text style={styles.helperText}>
                    Service processing time is calculated in hours.
                  </Text>
                </View>

                {/* Repetition Interval */}
                <View>
                  <TextInput
                    style={[styles.input,
                    {
                      borderColor: vailidationErrors.repetitionIntervalDays ? 'red' : '#f5f5f5',
                      backgroundColor: '#f5f5f5',
                    },
                    ]}
                    placeholder="Repetition interval"
                    keyboardType="numeric"
                    placeholderTextColor={'grey'}
                    value={serviceFormData.repetitionIntervalDays}
                    onChangeText={text => {
                      const numericValue = text.replace(/[^0-9]/g, '');
                      handleUpdateInputChange('repetitionIntervalDays', numericValue);
                    }}
                  />
                  <Text style={{ color: '#888', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                      Repetition interval is calculated in minutes.
                    </Text>
                </View>

                {/* Employee Selection */}
                <View>
                  <View style={styles.rowContainer}>
                    <Dropdown
                      style={{
                        backgroundColor: '#f5f5f5',
                        borderRadius: responsiveWidth(3),
                        paddingHorizontal: responsiveWidth(4),
                        height: responsiveHeight(6),
                        marginBottom: responsiveHeight(1),
                        borderWidth: 0,
                        minHeight: responsiveHeight(6), // Add minimum height
                      }}
                      itemTextStyle={{ 
                        color: '#000', 
                        fontSize: responsiveFontSize(1.8),
                        paddingVertical: responsiveHeight(0.5)
                      }}
                      placeholderStyle={{ 
                        color: 'transparent', 
                        fontSize: responsiveFontSize(1.8),
                        paddingVertical: responsiveHeight(0.5)
                      }}
                      selectedTextStyle={{ 
                        color: 'transparent', 
                        fontSize: responsiveFontSize(1.8),
                        paddingVertical: responsiveHeight(0.5)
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
                      data={employeeList
                        .filter(employee => !serviceFormData.serviceProviderEmployees?.includes(employee.employeeId))
                        .map(employee => ({
                        label: employee.employeeName,
                        value: employee.employeeId
                      }))}
                      maxHeight={180}
                      labelField="label"
                      valueField="value"
                      search
                      searchPlaceholder="Search employee"
                      value={null}
                      placeholder=""
                      onChange={item => {
                        if (item) {
                          const newSelectedIds = [...(serviceFormData.serviceProviderEmployees || []), item.value];
                          handleInputChange('serviceProviderEmployees', newSelectedIds);
                          setVailidationErrors(prev => ({
                            ...prev,
                            serviceProviderEmployees: ''
                          }));
                        }
                      }}
                      renderLeftIcon={() => (
                        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
                          <ScrollView 
                            horizontal 
                            showsHorizontalScrollIndicator={false}
                            style={{ 
                              flex: 1,
                              marginRight: responsiveWidth(2),
                              maxWidth: responsiveWidth(70) // Limit width to allow space for dropdown icon
                            }}
                            contentContainerStyle={{
                              flexDirection: 'row',
                              alignItems: 'center',
                              gap: responsiveWidth(2),
                              paddingRight: responsiveWidth(2)
                            }}
                          >
                            {serviceFormData.serviceProviderEmployees?.length > 0 ? (
                              employeeList
                                .filter(emp => serviceFormData.serviceProviderEmployees?.includes(emp.employeeId))
                                .map(emp => (
                                  <TouchableOpacity
                                    key={emp.employeeId}
                                    onPress={() => {
                                      const newSelectedIds = serviceFormData.serviceProviderEmployees?.filter(
                                        id => id !== emp.employeeId
                                      );
                                      handleInputChange('serviceProviderEmployees', newSelectedIds);
                                    }}
                                    style={{
                                      backgroundColor: '#6643b5',
                                      paddingHorizontal: responsiveWidth(3),
                                      paddingVertical: responsiveHeight(0.5),
                                      borderRadius: responsiveWidth(2),
                                      flexDirection: 'row',
                                      alignItems: 'center',
                                      gap: responsiveWidth(1),
                                      marginRight: responsiveWidth(1),
                                    }}
                                  >
                                    <Text style={{ 
                                      color: '#fff', 
                                      fontSize: responsiveFontSize(1.6),
                                      marginRight: responsiveWidth(1)
                                    }}>
                                      {emp.employeeName}
                                    </Text>
                                    <Text style={{ 
                                      color: '#fff', 
                                      fontSize: responsiveFontSize(1.8),
                                      fontWeight: 'bold'
                                    }}>×</Text>
                                  </TouchableOpacity>
                                ))
                            ) : (
                              <View style={{ width: responsiveWidth(2) }} />
                            )}
                          </ScrollView>
                        </View>
                      )}
                      iconStyle={{
                        tintColor: '#6643b5',
                        marginRight: responsiveWidth(2),
                      }}
                      activeColor="#F4F6F8"
                      renderItem={(item, selected) => (
                        <View style={{
                          padding: responsiveHeight(1.5),
                          borderBottomWidth: 1,
                          borderBottomColor: '#f0f0f0',
                        }}>
                          <Text style={{
                            color: selected ? '#6643b5' : '#000',
                            fontSize: responsiveFontSize(1.8),
                            paddingVertical: responsiveHeight(0.5),
                            paddingLeft: responsiveWidth(2),
                          }}>
                            {item.label}
                          </Text>
                        </View>
                      )}
                    />
                  </View>
                  <Text style={styles.helperText}>
                    Select the employees who will be delivering this service.
                  </Text>
                </View>

                {/* Service Commission */}
                <View style={{ marginTop: 10 }}>
                  <TextInput
                    style={[styles.input,
                    {
                      borderColor: vailidationErrors.defaultServiceCommission ? 'red' : '#f5f5f5',
                      backgroundColor: '#f5f5f5',
                      color: Number(serviceFormData.defaultServiceCommission) > 100 ? 'red' : '#000',
                    },
                    ]}
                    placeholder="Service commission (%)"
                    keyboardType="numeric"
                    placeholderTextColor={'grey'}
                    value={serviceFormData.defaultServiceCommission}
                    onChangeText={text => {
                      // Only allow numbers
                      const numericValue = text.replace(/[^0-9]/g, '');
                      
                      // If empty, allow it (for backspace)
                      if (numericValue === '') {
                        handleInputChange('defaultServiceCommission', '');
                        return;
                      }

                      // Convert to number and validate range
                      const numValue = parseInt(numericValue, 10);
                      if (numValue >= 0 && numValue <= 100) {
                      handleInputChange('defaultServiceCommission', numericValue);
                        setVailidationErrors(prev => ({
                          ...prev,
                          defaultServiceCommission: ''
                        }));
                      } else if (numValue > 100) {
                        // Keep the previous valid value
                        handleInputChange('defaultServiceCommission', '100');
                        setVailidationErrors(prev => ({
                          ...prev,
                          defaultServiceCommission: 'Commission cannot exceed 100%'
                        }));
                      }
                    }}
                    maxLength={3}
                  />
                  <Text style={styles.helperText}>
                    Service commission should be given in percentage (0-100).
                  </Text>
                  {vailidationErrors.defaultServiceCommission && (
                    <Text style={styles.errorText}>
                      {vailidationErrors.defaultServiceCommission}
                    </Text>
                  )}
                </View>
              </ScrollView>

              {/* Action Buttons */}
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
                    {isAdding ? 'Adding...' : 'Add'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Add Category Modal */}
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
        style={{
          margin: 0,
          justifyContent: 'flex-end',
        }}
      >
        <View style={{
          backgroundColor: '#fff',
          borderTopLeftRadius: responsiveWidth(4),
          borderTopRightRadius: responsiveWidth(4),
          overflow: 'hidden',
          maxHeight: responsiveHeight(60),
          width: '100%',
        }}>
          <LinearGradient
            colors={['#E194D3', '#273186']}
            start={{ x: 0.65, y: 0.95 }}
            end={{ x: 0.41, y: 0.01 }}
            locations={[0, 1]}
            style={{
              paddingVertical: responsiveHeight(2),
              borderTopLeftRadius: responsiveWidth(4),
              borderTopRightRadius: responsiveWidth(4),
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ color: '#fff', fontSize: responsiveFontSize(2), fontWeight: '600' }}>Add Category</Text>
          </LinearGradient>
          <View style={{ padding: responsiveWidth(5), backgroundColor: '#fff' }}>
            <TextInput
              style={{
                backgroundColor: '#f5f5f5',
                borderRadius: responsiveWidth(3),
                paddingHorizontal: responsiveWidth(4),
                height: responsiveHeight(6),
                marginBottom: responsiveHeight(2),
                fontSize: responsiveFontSize(1.8),
                borderWidth: 0,
                color: '#000',
              }}
              placeholder="Enter category name*"
              placeholderTextColor={'grey'}
              value={categoryName}
              onChangeText={text => {
                setCategoryName(text);
                setCategoryNameError('');
              }}
            />
            {categoryNameError ? (
              <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginTop: responsiveHeight(-1) }}>{categoryNameError}</Text>
            ) : null}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: responsiveHeight(2) }}>
              <TouchableOpacity
                style={{
                  backgroundColor: '#fff',
                  borderRadius: responsiveWidth(2),
                  borderWidth: 1,
                  borderColor: '#E8E7E7',
                  flex: 1,
                  marginRight: responsiveWidth(2),
                  height: responsiveHeight(6),
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
                onPress={toggle}
              >
                <Text style={{ color: '#888282', fontWeight: '700', fontSize: responsiveFontSize(2) }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{ flex: 1, height: responsiveHeight(6) }}
                onPress={async () => {
                  if (!categoryName.trim()) {
                    setCategoryNameError('This field is required');
                    return;
                  }
                  // Check for duplicate
                  const exists = allCategory.some(
                    (cat: { serviceCategoryName: string }) => cat.serviceCategoryName.toLowerCase() === categoryName.trim().toLowerCase()
                  );
                  if (exists) {
                    setCategoryNameError('This category already exists');
                    return;
                  }
                  try {
                    await createCategoryService(customerId, idSalon, {
                      serviceCategoryName: categoryName.trim(),
                    });
                    Toast.show({
                      text1: 'Category added successfully',
                      type: 'success',
                      position: 'top',
                      visibilityTime: 3000,
                    });
                    setCategoryName('');
                    setCategoryNameError('');
                    setAddModalVisible(false);
                    // Refresh category list
                    getCategory(customerId, idSalon);
                  } catch (error) {
                    setCategoryNameError('Failed to add category');
                  }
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
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default SingleService;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FB',
  },
  headerGradient: {
    paddingTop: responsiveHeight(2),
    paddingBottom: responsiveHeight(3),
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(4),
    marginTop: responsiveHeight(1),
  },
  headerContent: {
    flex: 1,
    marginLeft: responsiveWidth(4),
  },
  headerTitle: {
    fontSize: responsiveFontSize(2.4),
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: responsiveFontSize(1.6),
    color: '#fff',
    opacity: 0.8,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    padding: responsiveWidth(2),
  },
  cardContainer: {
    padding: responsiveWidth(4),
    marginTop: responsiveHeight(1),
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: responsiveHeight(2),
  },
  card: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: responsiveWidth(4),
    marginHorizontal: responsiveWidth(2),
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardContent: {
    alignItems: 'center',
  },
  cardLabel: {
    fontSize: responsiveFontSize(1.4),
    color: '#666',
    marginBottom: 4,
  },
  cardValue: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: 'bold',
    color: '#2D2D2D',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: responsiveWidth(4),
    borderRadius: 12,
    padding: 4,
    marginBottom: responsiveHeight(2),
  },
  tab: {
    flex: 1,
    paddingVertical: responsiveHeight(1.5),
    alignItems: 'center',
    borderRadius: 10,
  },
  activeTab: {
    backgroundColor: '#E194D3',
  },
  tabText: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#fff',
    fontWeight: '600',
  },
  list: {
    flex: 1,
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: responsiveHeight(2),

  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: responsiveWidth(4),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    marginBottom: responsiveHeight(1),
  },
  avatarContainer: {
    width: responsiveWidth(12),
    height: responsiveWidth(12),
    borderRadius: responsiveWidth(6),
    backgroundColor: '#F4F6F8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: responsiveWidth(8),
    height: responsiveWidth(8),
  },
  listItemContent: {
    flex: 1,
    marginLeft: responsiveWidth(3),
  },
  listItemName: {
    fontSize: responsiveFontSize(1.6),
    fontWeight: '500',
    color: '#2D2D2D',
  },
  listItemSubtext: {
    fontSize: responsiveFontSize(1.4),
    color: '#666',
    marginTop: 2,
  },
  chevronIcon: {
    width: responsiveWidth(5),
    height: responsiveWidth(5),
    tintColor: '#ccc',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: responsiveHeight(4),
  },
  emptyText: {
    color: '#888',
    fontSize: responsiveFontSize(1.8),
    textAlign: 'center',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: responsiveHeight(2),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    backgroundColor: '#fff',
  },
  listItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarContainer: {
    width: responsiveWidth(10),
    height: responsiveWidth(10),
    borderRadius: responsiveWidth(5),
    backgroundColor: '#6643b5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: responsiveWidth(3),
  },
  avatarText: {
    color: '#fff',
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
  },
  listItemTextContainer: {
    flex: 1,
  },
  listItemText: {
    fontSize: responsiveFontSize(1.8),
    color: '#000',
    fontWeight: '500',
    marginBottom: responsiveHeight(0.5),
  },
  listItemSubtext: {
    fontSize: responsiveFontSize(1.4),
    color: '#888',
  },
  listContainer: {
    flexGrow: 1,
    paddingBottom: responsiveHeight(2),
  },
  errorText: {
    color: 'red',
    marginLeft: responsiveWidth(7),
    fontSize: responsiveFontSize(1.3),
    marginTop: -responsiveHeight(0.5),
  },
  rowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: responsiveHeight(0.5),
    paddingHorizontal: responsiveWidth(1),
  },
  placeholderStyle: {
    fontSize: responsiveFontSize(1.6),
    color: 'grey',
  },
  selectedTextStyle: {
    fontSize: responsiveFontSize(1.6),
    color: 'black',
  },
  btnFlex: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: responsiveWidth(8),
    paddingVertical: responsiveHeight(1.5),
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  CancalBtn: {
    height: responsiveHeight(5),
    width: responsiveWidth(35),
    backgroundColor: '#fff',
    borderRadius: responsiveWidth(2),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  CancalText: {
    color: '#888282',
    fontSize: responsiveFontSize(1.9),
    fontWeight: '600',
    textAlign: 'center',
  },
  UpdateBtn: {
    height: responsiveHeight(5),
    width: responsiveWidth(35),
    borderRadius: responsiveWidth(2),
    overflow: 'hidden',
  },
  UpdateText: {
    color: '#fff',
    fontSize: responsiveFontSize(1.9),
    fontWeight: '600',
    textAlign: 'center',
  },
  modalHeader: {
    paddingVertical: responsiveHeight(1.5),
    alignItems: 'center',
    justifyContent: 'center',
    borderTopLeftRadius: responsiveWidth(4),
    borderTopRightRadius: responsiveWidth(4),
  },
  modalHeaderText: {
    color: '#fff',
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
  },
  updateBtnGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  container2: {
    backgroundColor: '#fff',
    borderTopLeftRadius: responsiveWidth(4),
    borderTopRightRadius: responsiveWidth(4),
    overflow: 'hidden',
    maxHeight: responsiveHeight(90),
  },
  AddServiceBox: {
    backgroundColor: '#fff',
    padding: responsiveWidth(3),
    paddingBottom: 0,
  },
  input: {
    height: responsiveHeight(5),
    width: '100%',
    borderRadius: responsiveWidth(2),
    backgroundColor: '#f5f5f5',
    paddingHorizontal: responsiveWidth(4),
    marginBottom: responsiveHeight(1),
    color: '#000',
    fontSize: responsiveFontSize(1.6),
  },
  inputField: {
    height: responsiveHeight(5),
    flex: 1,
    borderRadius: responsiveWidth(2),
    backgroundColor: '#f5f5f5',
    paddingHorizontal: responsiveWidth(4),
    marginBottom: responsiveHeight(1),
    color: '#000',
    fontSize: responsiveFontSize(1.6),
  },
  helperText: {
    color: 'rgba(0, 0, 0, 0.5)',
    fontSize: responsiveFontSize(1.2),
    marginTop: responsiveHeight(0.2),
    marginBottom: responsiveHeight(0.5),
  },
  errorText: {
    color: 'red',
    fontSize: responsiveFontSize(1.3),
    marginTop: responsiveHeight(0.5),
  },
  addserviceView: {
    backgroundColor: '#fff',
    height: responsiveHeight(8),
    position: 'relative',
    borderRadius: responsiveWidth(5),
  },
  FormHeading: {
    color: '#8A2BE2',
    fontSize: responsiveFontSize(2.2),
    fontWeight: '700',
    marginLeft: responsiveWidth(7),
    marginTop: responsiveHeight(3),
    marginBottom: responsiveHeight(1),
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
  deleteModalContainer: {
    backgroundColor: '#fff',
    borderRadius: responsiveWidth(4),
    padding: responsiveWidth(6),
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteModalText: {
    fontSize: responsiveFontSize(2),
    color: '#2D2D2D',
    textAlign: 'center',
    marginBottom: responsiveHeight(3),
    fontWeight: '600',
  },
  deleteModalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: responsiveHeight(2),
  },
  deleteModalButton: {
    flex: 1,
    height: responsiveHeight(5.5),
    borderRadius: responsiveWidth(2),
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: responsiveWidth(1.5),
  },
  cancelButton: {
    backgroundColor: '#F2F2F2',
  },
  yesBtn: {
    backgroundColor: '#E194D3',
  },
  cancelButtonText: {
    color: '#888282',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '700',
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '700',
  },
  backButton: {
    padding: responsiveWidth(2),
  },
});






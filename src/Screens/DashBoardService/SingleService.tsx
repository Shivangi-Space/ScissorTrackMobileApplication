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
import { showToast } from '../../utils/toast';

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
  lastVisit?: string;
  serviceCount?: number;
}
interface EmployeeItem {
  employeeId?: string;
  employeeName?: string;
  name?: string;
  employeeGender?: string;
}

// Add these type definitions at the top of the file after imports
interface ServiceProviderEmployee {
  employeeId: string;
  employeeName?: string;
  employeeStatus?: string;
  employeeGender?: string;
}

interface ValidationErrors {
  serviceCategoryId: string;
  serviceName: string;
  serviceAmount: string;
  avgProcessingTime: string;
  serviceProviderEmployees: string;
  defaultServiceCommission: string;
  repetitionInterval: string; // Use this for update modal
  selectemployees: string;
  general?: string; // Added general error field
}

// Move styles declaration to the top of the file, after imports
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
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: responsiveHeight(10),
    height: responsiveHeight(40), 
  },
  loaderContainer: {
    alignItems: 'center',
  },
  loadingText: {
    marginTop: responsiveHeight(2),
    fontSize: responsiveFontSize(1.6),
    color: '#666',
  },
  emptyText: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
    textAlign: 'center',
    alignSelf: 'center',
  },
  errorText: {
    color: 'red',
    fontSize: responsiveFontSize(1.3),
    marginTop: responsiveHeight(0.5),
    marginLeft: responsiveWidth(2),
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

// Define the type for updateServiceFormData
interface UpdateServiceFormData {
  customerId: string;
  salonId: string;
  serviceId: string;
  serviceCategoryId: string;
  serviceName: string;
  serviceAmount: string;
  avgProcessingTime: string;
  repetitionInterval: string;
  serviceProviderEmployees: string[];
  employeeCommission: { [key: string]: string };
  serviceDescription: string;
  defaultServiceCommission: string; // Added this field
}

// Add the singleService function definition
const singleService = async (service: any) => {
  try {
    const response = await getSingleServiceData(
      service.customerId,
      service.salonId,
      service.serviceId
    );
    if (response?.data) {
      setCurrentServiceData(response.data);
    }
  } catch (error) {
    console.error('Error fetching service data:', error);
    Toast.show({
      type: 'error',
      text1: 'Error Loading Service',
      text2: 'Please try again later',
      position: 'bottom',
      visibilityTime: 3000,
      autoHide: true,
    });
  }
};

// Add the handlePriceInput function definition
const handlePriceInput = (text: string) => {
  // Remove any non-numeric characters except decimal point
  const numericValue = text.replace(/[^0-9.]/g, '');
  
  // Ensure only one decimal point
  const parts = numericValue.split('.');
  if (parts.length > 2) {
    return;
  }
  
  // Limit to 2 decimal places
  if (parts[1] && parts[1].length > 2) {
    return;
  }
  
  handleUpdateInputChange('serviceAmount', numericValue);
};

// Update the toggleUpdateModal function
const toggleUpdateModal = async (value: any) => {
  if (!value?.serviceId) return;
  
  setServiceId(value.serviceId);
  setUpdateModalVisible(true);
  
  // Get employee IDs from serviceProviderEmployees
  const employeeIds = (value.serviceProviderEmployees || [])
    .filter((emp: any) => emp?.employeeId)
    .map((emp: any) => emp.employeeId);
  
  // Set selected employee IDs state
  setSelectedEmployeeIds(employeeIds);
  
  // Clear previous commission values
  setEmployeeCommissionValues({});
  
  // Set initial form data with commission only if it exists
  setUpdateServiceFormData({
    customerId: value.customerId || '',
    salonId: value.salonId || '',
    serviceId: value.serviceId || '',
    serviceCategoryId: value.serviceCategoryId || '',
    serviceName: value.serviceName || '',
    serviceAmount: value.serviceAmount?.toString() || '',
    avgProcessingTime: value.avgProcessingTime || '',
    repetitionInterval: value.repetitionInterval?.toString() || '1',
    serviceProviderEmployees: employeeIds,
    employeeCommission: {},
    serviceDescription: value.serviceDescription || '',
    defaultServiceCommission: value.defaultServiceCommission || '' // Only set if it exists
  });

  // Set initial commission values only if they exist
  if (value.serviceProviderEmployees) {
    const initialCommissionValues = value.serviceProviderEmployees.reduce((acc: any, emp: any) => {
      if (emp.employeeId && emp.employeeCommission) {
        acc[emp.employeeId] = emp.employeeCommission.replace('%', '');
      }
      return acc;
    }, {});
    setEmployeeCommissionValues(initialCommissionValues);
  }
};

const SingleService = () => {
  const route = useRoute();
  const params = route.params as SingleServiceRouteParams;
  const navigation = useNavigation();
  const service = params?.service;

  // Add missing state variables
  const [currentServiceData, setCurrentServiceData] = useState<any>(null);
  const [serviceId, setServiceId] = useState<string>(service?.serviceId || '');
  const [updateModalVisible, setUpdateModalVisible] = useState(false);
  const [selectedEmployeeIds, setSelectedEmployeeIds] = useState<string[]>([]);
  const [updateServiceFormData, setUpdateServiceFormData] = useState<UpdateServiceFormData>({
    customerId: '',
    salonId: '',
    serviceId: '',
    serviceCategoryId: '',
    serviceName: '',
    serviceAmount: '',
    avgProcessingTime: '',
    repetitionInterval: '',
    serviceProviderEmployees: [],
    employeeCommission: {},
    serviceDescription: '',
    defaultServiceCommission: ''
  });
  const [employeeCommissionValues, setEmployeeCommissionValues] = useState<{ [key: string]: string }>({});

  // Initialize state variables
  const [allCategory, setAllCategory] = useState<any[]>([]);
  const [selectedTab, setSelectedTab] = useState<string>('Customer');
  const [isAddModalVisible, setAddModalVisible] = useState(false);
  const [categoryName, setCategoryName] = useState('');
  const [categoryNameError, setCategoryNameError] = useState('');
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [customerIds, setCustomerIds] = useState<string | null>('');
  const [priceDecimalError, setPriceDecimalError] = useState<string>('');
  const [idSalon, setIdSalon] = useState<string>(service?.salonId || '');
  const [customerId, setCustomerId] = useState<string>(service?.customerId || '');
  const [isLoading, setIsLoading] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [customerList, setCustomerList] = useState<CustomerItem[]>([]);
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [employeeList, setEmployeeList] = useState<EmployeeItem[]>([]);
  const [serviceProviderEmployees, setServiceProviderEmployees] = useState([]);
  const [deleteData, setDeleteData] = useState<any>({});

  // Initialize serviceId from route params
  useEffect(() => {
    if (service?.serviceId) {
      console.log('Setting serviceId from route params:', service.serviceId);
      setServiceId(service.serviceId);
    }
  }, [service]);

  // Move fetchServiceData outside useEffect
  const fetchServiceData = async () => {
    try {
      if (!service?.serviceId || !service?.customerId || !service?.salonId) {
        console.log('Missing required IDs for fetching service data:', {
          serviceId: service?.serviceId,
          customerId: service?.customerId,
          salonId: service?.salonId
        });
        return;
      }

      console.log('Fetching complete service data with:', {
        customerId: service.customerId,
        salonId: service.salonId,
        serviceId: service.serviceId
      });

      setIsLoading(true);
      const response = await getSingleServiceData(
        service.customerId,
        service.salonId,
        service.serviceId
      );

      console.log('Single Service API Response:', response);

      if (response?.data) {
        console.log('Complete service data received:', response.data);
        setCurrentServiceData(response.data);

        // Set service provider employees
        if (response.data.serviceProviderEmployees && Array.isArray(response.data.serviceProviderEmployees)) {
          const activeEmployees = response.data.serviceProviderEmployees.filter(
            (emp: any) => emp.employeeStatus === 'active' || !emp.employeeStatus
          );
          console.log('Setting service provider employees:', activeEmployees);
          setServiceProviderEmployees(activeEmployees);
        }

        // Set selected employee IDs and commission values
        if (response.data.serviceProviderEmployees) {
          const employeeIds = response.data.serviceProviderEmployees
            .filter((emp: any) => emp?.employeeId)
            .map((emp: any) => emp.employeeId);
          
          setSelectedEmployeeIds(employeeIds);
          
          // Initialize commission values
          const commissionValues: { [key: string]: string } = {};
          response.data.serviceProviderEmployees.forEach((emp: any) => {
            if (emp?.employeeId && emp?.employeeCommission) {
              commissionValues[emp.employeeId] = emp.employeeCommission.replace('%', '');
            }
          });
          setEmployeeCommissionValues(commissionValues);
        }

        // Handle customer list
        if (response.data.customerList && Array.isArray(response.data.customerList)) {
          const formattedCustomers = response.data.customerList.map((customer: any) => ({
            clientId: customer.clientId,
            clientName: customer.clientName,
            name: customer.clientName,
            clientGender: customer.clientGender || '',
            lastVisit: 'Today',
            serviceCount: customer.services?.filter((s: any) => s.serviceId === service.serviceId).length || 1
          }));
          setCustomerList(formattedCustomers);
          setCustomers(formattedCustomers);
        }
      }
    } catch (error: any) {
      console.error('Error fetching complete service data:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      
      Toast.show({
        type: 'error',
        text1: 'Error Loading Service',
        text2: error.response?.data?.message || 'Please check your connection and try again',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Update useEffect to use the component-level fetchServiceData
  useEffect(() => {
    fetchServiceData();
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

    if (categoryName.length > 25) {
      setCategoryNameError('Category name cannot exceed 25 characters');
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
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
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
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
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
        Toast.show({
          text1: 'Failed to fetch employees',
          type: 'error',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
      }
    };

    fetchEmployees();
  }, [customerId, idSalon]);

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
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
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
        getCustomerList(customerId, idSalon, serviceId);
      } else {
        getEmployeeList(customerId, idSalon);
      }
    }
  }, [customerId, idSalon]);

  const getCustomerList = async (customerId: any, idSalon: any, serviceId: any) => {
    try {
      console.log('Fetching customer list for single service:', { customerId, idSalon, serviceId });
  
      setCustomerList([]);
      setCustomers([]);
  
      // Call the single service API directly
      const response = await getSingleServiceData(customerId, idSalon, serviceId);
      console.log('Single Service API Response:', response);
  
      if (response?.data?.customerList && Array.isArray(response.data.customerList)) {
        console.log('Customer list from API:', response.data.customerList);
  
        const formattedCustomers = response.data.customerList.map((customer: any) => ({
          clientId: customer.clientId,
          clientName: customer.clientName,
          name: customer.clientName,
          clientGender: customer.clientGender || '',
          lastVisit: 'Today', // or actual data if available
          serviceCount: 1, // default
        }));
  
        setCustomerList(formattedCustomers);
        setCustomers(formattedCustomers);
      } else {
        console.warn('No customer list in single service API response');
        setCustomerList([]);
        setCustomers([]);
      }
    } catch (error: any) {
      console.error('Error fetching single service customer list:', error);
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
    }
  };


  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      if (customerId && idSalon) {
        setIsLoading(true);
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
          setIsLoading(false);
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

  // Update the validation errors state
  const [vailidationErrors, setVailidationErrors] = useState<ValidationErrors>({
    serviceCategoryId: '',
    serviceName: '',
    serviceAmount: '',
    avgProcessingTime: '',
    serviceProviderEmployees: '',
    defaultServiceCommission: '',
    repetitionInterval: '',
    selectemployees: ''
  });

  useEffect(() => {
    if (service) {
      try {
        // Safely handle serviceProviderEmployees with null checks
        const employeeIds = Array.isArray(service.serviceProviderEmployees) 
          ? service.serviceProviderEmployees
              .filter((emp: any) => emp && typeof emp === 'object' && emp.employeeId)
              .map((emp: any) => emp.employeeId)
          : [];

        console.log('Setting service data with employeeIds:', employeeIds);

        setUpdateServiceFormData({
          customerId: service.customerId || '',
          salonId: service.salonId || '',
          serviceId: service.serviceId || '',
          serviceName: service.serviceName || '',
          serviceCategoryId: service.serviceCategoryId || '',
          serviceProviderEmployees: employeeIds,
          serviceAmount: service.currentServiceAmount?.toString() || '',
          avgProcessingTime: service.avgProcessingTime || '',
          repetitionInterval: service.repetitionIntervalDays?.toString() || '1',
          employeeCommission: {},
          serviceDescription: service.serviceDescription || '',
          defaultServiceCommission: service.defaultServiceCommission || ''
        });

        // Only set selected employee IDs if we have valid IDs
        if (employeeIds.length > 0) {
          console.log('Setting selected employee IDs:', employeeIds);
          setSelectedEmployeeIds(employeeIds);
        }
      } catch (error) {
        console.error('Error setting service data:', error);
        // Set default values if there's an error
        setUpdateServiceFormData({
          customerId: service.customerId || '',
          salonId: service.salonId || '',
          serviceId: service.serviceId || '',
          serviceName: service.serviceName || '',
          serviceCategoryId: service.serviceCategoryId || '',
          serviceProviderEmployees: [],
          serviceAmount: '',
          avgProcessingTime: '',
          repetitionInterval: '',
          employeeCommission: {},
          serviceDescription: '',
          defaultServiceCommission: ''
        });
        setSelectedEmployeeIds([]);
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
        getCustomerList(customerId, idSalon, serviceId);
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
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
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
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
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

  // Move handleUpdateInputChange above its first use
  const handleUpdateInputChange = (field: string, value: any) => {
    setUpdateServiceFormData(prev => ({
      ...prev,
      [field]: value,
    }));

    // Clear validation error for this field if it has a value
    if (value !== undefined && value !== '') {
      setVailidationErrors(prev => ({
        ...prev,
        [field]: '',
      }));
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
    try {
      // Validate all required fields
      const errors: Partial<ValidationErrors> = {};
      
      if (!updateServiceFormData.serviceName?.trim()) {
        errors.serviceName = 'Service name is required';
      }
      if (!updateServiceFormData.serviceCategoryId) {
        errors.serviceCategoryId = 'Service category is required';
      }
      if (!updateServiceFormData.serviceAmount) {
        errors.serviceAmount = 'Service amount is required';
      }
      if (!updateServiceFormData.avgProcessingTime) {
        errors.avgProcessingTime = 'Processing time is required';
      }
      if (!updateServiceFormData.repetitionInterval) {
        errors.repetitionInterval = 'Repetition interval is required';
      }
      if (!updateServiceFormData.serviceProviderEmployees?.length) {
        errors.serviceProviderEmployees = 'At least one employee must be selected';
      }
      if (!updateServiceFormData.defaultServiceCommission) {
        errors.defaultServiceCommission = 'Service commission is required';
      } else {
        const commission = Number(updateServiceFormData.defaultServiceCommission);
        if (commission < 0 || commission > 100) {
          errors.defaultServiceCommission = 'Commission must be between 0 and 100';
        }
      }

      if (Object.keys(errors).length > 0) {
        setVailidationErrors(errors as ValidationErrors);
        return;
      }

      // Get current service data to compare
      const currentEmployees = currentServiceData?.serviceProviderEmployees || [];
      const currentEmployeeIds = currentEmployees.map((emp: any) => emp.employeeId);
      const selectedEmployeeIds = updateServiceFormData.serviceProviderEmployees;

      // Calculate employees to add and remove
      const employeesToAdd = selectedEmployeeIds.filter(id => !currentEmployeeIds.includes(id));
      const employeesToRemove = currentEmployeeIds.filter(id => !selectedEmployeeIds.includes(id));

      // Format employee commission
      const employeeCommission = selectedEmployeeIds.reduce((acc: any, employeeId: string, index: number) => {
        // Only include commission if it exists and is not empty
        const commission = employeeCommissionValues[employeeId];
        if (commission && commission !== '') {
          acc[`employee${index + 1}`] = commission;
        }
        return acc;
      }, {});

      const updateData = {
        customerId: updateServiceFormData.customerId,
        salonId: updateServiceFormData.salonId,
        serviceId: updateServiceFormData.serviceId,
        serviceName: updateServiceFormData.serviceName,
        serviceCategoryId: updateServiceFormData.serviceCategoryId,
        serviceProviderEmployees: employeesToAdd,
        serviceProviderEmployeesToRemove: employeesToRemove,
        serviceAmount: updateServiceFormData.serviceAmount,
        avgProcessingTime: updateServiceFormData.avgProcessingTime,
        repetitionInterval: Number(updateServiceFormData.repetitionInterval) || 1,
        employeeCommission,
        serviceDescription: updateServiceFormData.serviceDescription,
        defaultServiceCommission: updateServiceFormData.defaultServiceCommission || '' // Clear if empty
      };

      console.log('Update Service Request:', updateData);
      const response = await updateService(updateData);
      
      if (response.success) {
        // Close the modal
        setUpdateModalVisible(false);

        // Show success message
        Toast.show({
          text1: 'Service updated successfully',
          text1Style: { fontSize: 16 },
          type: 'success',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });

        // Refresh the current service data
        await fetchServiceData();

        // Update the service data in the parent component
        if (params?.onUpdate) {
          params.onUpdate();
        }

        // Update the local service data to reflect changes immediately
        if (service) {
          const updatedService = {
            ...service,
            serviceName: updateServiceFormData.serviceName,
            serviceCategoryId: updateServiceFormData.serviceCategoryId,
            serviceAmount: updateServiceFormData.serviceAmount,
            avgProcessingTime: updateServiceFormData.avgProcessingTime,
            repetitionInterval: updateServiceFormData.repetitionInterval,
            serviceProviderEmployees: selectedEmployeeIds.map(id => ({
              employeeId: id,
              employeeCommission: employeeCommissionValues[id] || '0'
            })),
            defaultServiceCommission: updateServiceFormData.defaultServiceCommission,
            serviceDescription: updateServiceFormData.serviceDescription
          };

          // Update the route params with new service data
          navigation.setParams({ service: updatedService });
        }

        // Refresh customer and employee lists if needed
        if (customerId && idSalon) {
          await Promise.all([
            getCustomerList(customerId, idSalon, service?.serviceId),
            getEmployeeList(customerId, idSalon)
          ]);
        }
      } else {
        throw new Error(response.error?.message || 'Failed to update service');
      }
    } catch (error: any) {
      console.error('Update Service Error:', error);
      setVailidationErrors(prev => ({
        ...prev,
        general: error.message || 'Failed to update service'
      }));
    }
  };

  // Update the commission input handler
  const handleCommissionChange = (text: string) => {
    const numericValue = text.replace(/[^0-9]/g, '');
    const commission = Number(numericValue);
    
    // Update the form data - if empty, set to empty string
    handleUpdateInputChange('defaultServiceCommission', numericValue === '' ? '' : numericValue);
    
    // Validate commission value
    if (numericValue === '') {
      setVailidationErrors(prev => ({
        ...prev,
        defaultServiceCommission: 'Service commission is required'
      }));
    } else if (commission < 0 || commission > 100) {
      setVailidationErrors(prev => ({
        ...prev,
        defaultServiceCommission: 'Commission must be between 0 and 100'
      }));
    } else {
      setVailidationErrors(prev => ({
        ...prev,
        defaultServiceCommission: ''
      }));
    }
  };

  const debouncedHandleUpdate = debounce((service: any) => {
    if (!service) {
      console.error('Cannot update undefined service');
      Toast.show({
        text1: 'Error: Service data is missing',
        type: 'error',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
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
      repetitionInterval: service.repetitionIntervalDays?.toString() || '1',
      serviceProviderEmployees: service.serviceProviderEmployees?.map((emp: any) => emp.employeeId) || [],
      employeeCommission: {},
      serviceDescription: service.serviceDescription,
      defaultServiceCommission: service.defaultServiceCommission || ''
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
    selectStaff: [] as string[], // Changed from { employeeId: string }[] to string[]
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
      selectStaff: [],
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
      // Validate required fields
      if (!serviceFormData.serviceName) {
        setVailidationErrors({
          ...vailidationErrors,
          serviceName: 'Service name is required',
        });
        return;
      }

      if (!serviceFormData.serviceAmount) {
        setVailidationErrors({
          ...vailidationErrors,
          serviceAmount: 'Amount is required',
        });
        return;
      }

      setIsAdding(true);
      const response = await createService(serviceFormData);

      if (response) {
        Toast.show({
          text1: 'Service added successfully',
          text1Style: { fontSize: 16 },
          type: 'success',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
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
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    } finally {
      setIsAdding(false);
    }
  };

  const toggleUpdateModal = async (value: any) => {
    if (!value?.serviceId) return;
    
    setServiceId(value.serviceId);
    setUpdateModalVisible(true);
    
    // Get employee IDs from serviceProviderEmployees
    const employeeIds = (value.serviceProviderEmployees || [])
      .filter((emp: any) => emp?.employeeId)
      .map((emp: any) => emp.employeeId);
    
    // Set selected employee IDs state
    setSelectedEmployeeIds(employeeIds);
    
    // Clear previous commission values
    setEmployeeCommissionValues({});
    
    // Set initial form data with commission only if it exists
    setUpdateServiceFormData({
      customerId: value.customerId || '',
      salonId: value.salonId || '',
      serviceId: value.serviceId || '',
      serviceCategoryId: value.serviceCategoryId || '',
      serviceName: value.serviceName || '',
      serviceAmount: value.serviceAmount?.toString() || '',
      avgProcessingTime: value.avgProcessingTime || '',
      repetitionInterval: value.repetitionInterval?.toString() || '1',
      serviceProviderEmployees: employeeIds,
      employeeCommission: {},
      serviceDescription: value.serviceDescription || '',
      defaultServiceCommission: value.defaultServiceCommission || '' // Only set if it exists
    });

    // Set initial commission values only if they exist
    if (value.serviceProviderEmployees) {
      const initialCommissionValues = value.serviceProviderEmployees.reduce((acc: any, emp: any) => {
        if (emp.employeeId && emp.employeeCommission) {
          acc[emp.employeeId] = emp.employeeCommission.replace('%', '');
        }
        return acc;
      }, {});
      setEmployeeCommissionValues(initialCommissionValues);
    }
  };

  // Update the FlatList refresh handler to use the same filtering
  const handleRefresh = () => {
    if (service?.serviceId && customerId && idSalon) {
      setIsLoading(true);
      getSingleServiceData(customerId, idSalon, service.serviceId)
        .then(response => {
          if (response?.data) {
            setCurrentServiceData(response.data);
            
            if (selectedTab === 'Customer' && response.data.customerList) {
              // Filter customers to only include those who have used this service
              const serviceCustomers = response.data.customerList.filter((customer: any) => {
                const hasUsedService = customer.services && 
                  Array.isArray(customer.services) && 
                  customer.services.some((service: any) => service.serviceId === service.serviceId);
                
                console.log(`Customer ${customer.clientName} has used service:`, hasUsedService);
                return hasUsedService;
              });
              
              const formattedCustomers = serviceCustomers.map((customer: any) => ({
                clientId: customer.clientId,
                clientName: customer.clientName,
                name: customer.clientName,
                clientGender: customer.clientGender || '',
                lastVisit: 'Today',
                serviceCount: customer.services?.filter((s: any) => s.serviceId === service.serviceId).length || 1
              }));
              
              setCustomerList(formattedCustomers);
              setCustomers(formattedCustomers);
            } else if (selectedTab === 'Employees' && response.data.serviceProviderEmployees) {
              const activeEmployees = response.data.serviceProviderEmployees.filter(
                (emp: any) => emp.employeeStatus === 'active'
              );
              setServiceProviderEmployees(activeEmployees);
            }
          }
        })
        .catch(error => {
          console.error('Error refreshing data:', error);
          Toast.show({
            text1: 'Error refreshing data',
            type: 'error',
            position: 'bottom',
            visibilityTime: 3000,
            autoHide: true,
          });
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  };

  // Update the handleEmployeeSelection function
  const handleEmployeeSelection = (employeeId: string) => {
    const isSelected = selectedEmployeeIds.includes(employeeId);
    if (isSelected) {
      const newSelectedIds = selectedEmployeeIds.filter((id: string) => id !== employeeId);
      setSelectedEmployeeIds(newSelectedIds);
      handleUpdateInputChange('serviceProviderEmployees', newSelectedIds);
      const newCommissionValues = { ...employeeCommissionValues };
      delete newCommissionValues[employeeId];
      setEmployeeCommissionValues(newCommissionValues);
    } else {
      const newSelectedIds = [...selectedEmployeeIds, employeeId];
      setSelectedEmployeeIds(newSelectedIds);
      handleUpdateInputChange('serviceProviderEmployees', newSelectedIds);
      setEmployeeCommissionValues(prev => ({
        ...prev,
        [employeeId]: '0'
      }));
    }
    setVailidationErrors(prev => ({
      ...prev,
      selectemployees: ''
    }));
  };

  // Fix any string | undefined assignment issues
  const safeString = (value: string | undefined) => value || '';

  // Example usage:
  // setUpdateServiceFormData({ ...updateServiceFormData, serviceName: safeString(service?.serviceName) });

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
            <Text style={styles.headerTitle}>{service?.serviceName || 'Service Details'}</Text>
            <Text style={styles.headerSubtitle}>{service?.serviceCategoryName || 'Uncategorized'}</Text>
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
              <Text style={styles.cardValue}>₹ {currentServiceData?.currentServiceAmount || 0}</Text>
            </View>
          </View>
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>Customer Count</Text>
              <Text style={styles.cardValue}>
                {currentServiceData?.customerCount || 0}
              </Text>
            </View>
          </View>
        </View>
        <View style={styles.cardRow}>
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>Service Provided</Text>
              <Text style={styles.cardValue}>
                {currentServiceData?.serviceCount || 0}
              </Text>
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

      <FlatList
        data={selectedTab === 'Customer' ? customerList : serviceProviderEmployees}
        extraData={[selectedTab, customerList, serviceProviderEmployees]}
        refreshing={isLoading}
        onRefresh={handleRefresh}
        ListEmptyComponent={() => {
          console.log('Rendering empty state:', {
            selectedTab,
            isLoading,
            customersLength: customers.length,
            employeesLength: serviceProviderEmployees.length,
            currentServiceData: currentServiceData
          });
          
          return (
            <View style={styles.emptyContainer}>
              {isLoading ? (
                <View style={styles.loaderContainer}>
                  <ActivityIndicator size="large" color="#7D3C98" />
                  <Text style={styles.loadingText}>
                    Loading {selectedTab === 'Customer' ? 'customers' : 'service employees'}...
                  </Text>
                </View>
              ) : (
                <Text style={styles.emptyText}>
                  {selectedTab === 'Customer' 
                    ? 'No customers have used this service yet' 
                    : 'No employees are assigned to this service'}
                </Text>
              )}
            </View>
          );
        }}
        keyExtractor={(item, index) => {
          if (!item) return `empty-${index}`;
          if (selectedTab === 'Customer' && (item as CustomerItem)?.clientId) {
            return `${(item as CustomerItem).clientId}-${index}`;
          }
          if (selectedTab === 'Employees' && (item as EmployeeItem)?.employeeId) {
            return `${(item as EmployeeItem).employeeId}-${index}`;
          }
          return `item-${index}`;
        }}
        renderItem={({ item }: { item: CustomerItem | EmployeeItem }) => {
          if (!item) {
            console.log('Item is null or undefined in renderItem');
            return null;
          }

          try {
            const getAvatarSource = () => {
              const gender = selectedTab === 'Customer' 
                ? (item as CustomerItem)?.clientGender 
                : (item as EmployeeItem)?.employeeGender;
              
              if (!gender) return require('../../assets/Icons/userAvatar.png');
              
              return gender.toLowerCase() === 'male' 
                ? require('../../assets/Icons/maleAvatar.png')
                : require('../../assets/Icons/femaleAvatar.png');
            };

            const getName = () => {
              if (selectedTab === 'Customer') {
                const customer = item as CustomerItem;
                const name = customer?.clientName || customer?.name || 'Unknown Customer';
                return name.charAt(0).toUpperCase() + name.slice(1);
              } else {
                const employee = item as EmployeeItem;
                const name = employee?.employeeName || 'Unknown Employee';
                return name.charAt(0).toUpperCase() + name.slice(1);
              }
            };

            const getSubtext = () => {
              if (selectedTab === 'Customer') {
                const customer = item as CustomerItem;
                return `Last visit: ${customer?.lastVisit || 'Today'}`;
              }
              return 'Active';
            };

            return (
              <TouchableOpacity 
                style={styles.listItem}
                onPress={() => {
                  console.log('Item pressed:', item);
                }}
              >
                <View style={styles.avatarContainer}>
                  <Image
                    source={getAvatarSource()}
                    style={styles.avatar}
                  />
                </View>
                <View style={styles.listItemContent}>
                  <Text style={styles.listItemName}>
                    {getName()}
                  </Text>
                  <Text style={styles.listItemSubtext}>
                    {getSubtext()}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          } catch (error) {
            console.error('Error rendering item:', error);
            return null;
          }
        }}
        style={styles.list}
      />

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
                    data={allCategory.map(category => ({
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
                      console.log('Selected category:', item);
                      if (item) {
                        handleUpdateInputChange('serviceCategoryId', item.categoryId);
                        // Clear validation error when category is selected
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
                  style={[
                    {
                      backgroundColor: '#f5f5f5',
                      borderRadius: responsiveWidth(3),
                      paddingHorizontal: responsiveWidth(4),
                      height: responsiveHeight(6),
                      marginBottom: responsiveHeight(1),
                      fontSize: responsiveFontSize(1.8),
                      borderWidth: 1,
                      borderColor: vailidationErrors.serviceName ? 'red' : '#f5f5f5',
                    }
                  ]}
                  placeholder="Service name *"
                  placeholderTextColor={'grey'}
                  value={updateServiceFormData.serviceName}
                  onChangeText={text => {
                    if (text.length <= 30) {
                      handleUpdateInputChange('serviceName', text);
                      // Clear validation error if text is valid
                      if (text.length <= 30) {
                        setVailidationErrors(prev => ({
                          ...prev,
                          serviceName: ''
                        }));
                      }
                    }
                  }}
                  maxLength={30}
                />
                {vailidationErrors.serviceName && (
                  <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                    {vailidationErrors.serviceName}
                  </Text>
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
                  value={updateServiceFormData.repetitionInterval}
                  onChangeText={text => {
                    const numericValue = text.replace(/[^0-9]/g, '');
                    handleUpdateInputChange('repetitionInterval', numericValue);
                    if (numericValue) {
                      setVailidationErrors(prev => ({ ...prev, repetitionInterval: '' }));
                    }
                  }}
                />
                 <Text style={{ color: '#888', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                      Repetition interval is calculated in days.
                    </Text>

                {vailidationErrors.repetitionInterval && (
                  <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                    {vailidationErrors.repetitionInterval}
                  </Text>
                )}

{updateServiceFormData.repetitionInterval?.length > 3 && (
  <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
    Not more than 3 digits can be entered
  </Text>
)}
                </View>

                {/* Select employees dropdown */}
                <View style={{ marginBottom: responsiveHeight(1) }}>
                  <Dropdown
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
                      fontSize: responsiveFontSize(1.8),
                      paddingVertical: responsiveHeight(0.5)
                    }}
                    placeholderStyle={{ 
                      color: '#888', 
                      fontSize: responsiveFontSize(1.8),
                      paddingVertical: responsiveHeight(0.5)
                    }}
                    selectedTextStyle={{ 
                      color: '#000', 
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
                    onChange={item => {
                      if (item) {
                        const currentSelected = updateServiceFormData.serviceProviderEmployees || [];
                        const isAlreadySelected = currentSelected.includes(item.value);
                        
                        let newSelected;
                        if (isAlreadySelected) {
                          // Remove if already selected
                          newSelected = currentSelected.filter(id => id !== item.value);
                        } else {
                          // Add if not selected
                          newSelected = [...currentSelected, item.value];
                        }
                        
                        handleUpdateInputChange('serviceProviderEmployees', newSelected);
                        // Clear validation error when employees are selected
                        setVailidationErrors(prev => ({
                          ...prev,
                          selectemployees: ''
                        }));
                      }
                    }}
                    renderLeftIcon={() => (
                      <ScrollView 
                        horizontal 
                        showsHorizontalScrollIndicator={false}
                        style={{ 
                          flex: 1,
                          minWidth: responsiveWidth(60),
                          maxWidth: responsiveWidth(80),
                        }}
                        contentContainerStyle={{ 
                          alignItems: 'center',
                          flexGrow: 1,
                          paddingRight: responsiveWidth(2)
                        }}
                      >
                        {updateServiceFormData.serviceProviderEmployees?.length > 0 ? (
                          employeeList
                            .filter(emp => updateServiceFormData.serviceProviderEmployees.includes(emp.employeeId))
                            .map((emp) => (
                              <TouchableOpacity
                                key={emp.employeeId}
                                onPress={() => {
                                  const newSelected = updateServiceFormData.serviceProviderEmployees.filter(
                                    id => id !== emp.employeeId
                                  );
                                  handleUpdateInputChange('serviceProviderEmployees', newSelected);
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
                                }}
                              >
                                <Text style={{
                                  color: '#000',
                                  fontSize: responsiveFontSize(1.6),
                                  marginRight: responsiveWidth(1),
                                  flexShrink: 1,
                                }} numberOfLines={1}>
                                  {emp.employeeName}
                                </Text>
                                <Text style={{
                                  color: '#6643b5',
                                  fontSize: responsiveFontSize(1.8),
                                  fontWeight: 'bold',
                                  marginLeft: responsiveWidth(1),
                                }}>×</Text>
                              </TouchableOpacity>
                            ))
                        ) : (
                          <Text style={{
                            color: '#888',
                            fontSize: responsiveFontSize(1.8),
                            paddingVertical: responsiveHeight(0.5),
                          }}>
                            Select employees *
                          </Text>
                        )}
                      </ScrollView>
                    )}
                    iconStyle={{
                      tintColor: '#6643b5',
                      marginRight: responsiveWidth(2),
                    }}
                    activeColor="#F4F6F8"
                    renderItem={(item, selected) => {
                      const isSelected = updateServiceFormData.serviceProviderEmployees?.includes(item.value);
                      return (
                        <View style={{
                          padding: responsiveHeight(1.5),
                          borderBottomWidth: 1,
                          borderBottomColor: '#f0f0f0',
                          backgroundColor: isSelected ? '#F4F6F8' : 'transparent',
                        }}>
                          <Text style={{
                            color: isSelected ? '#6643b5' : '#000',
                            fontSize: responsiveFontSize(1.8),
                            paddingVertical: responsiveHeight(0.5),
                            paddingLeft: responsiveWidth(2),
                          }}>
                            {item.label}
                          </Text>
                        </View>
                      );
                    }}
                    placeholder=""
                    selectedTextProps={{
                      numberOfLines: 1,
                      ellipsizeMode: 'tail'
                    }}
                  />
                  <Text style={{ color: '#888', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(2), marginLeft: responsiveWidth(2) }}>
                    Select the employees who will be delivering this service.
                  </Text>

                  {vailidationErrors.selectemployees && (
  <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2), marginTop: responsiveHeight(-1) }}>
    {vailidationErrors.selectemployees}
  </Text>
)}

                </View>

                {/* Service commission */}
                <View style={{marginBottom: responsiveHeight(1)}}>
                <TextInput
                  style={[
                    {
                      backgroundColor: '#f5f5f5',
                      borderRadius: responsiveWidth(3),
                      paddingHorizontal: responsiveWidth(4),
                      height: responsiveHeight(6),
                      marginBottom: responsiveHeight(1),
                      fontSize: responsiveFontSize(1.8),
                      borderWidth: 1,
                      borderColor: vailidationErrors.defaultServiceCommission ? 'red' : '#f5f5f5',
                    }
                  ]}
                  placeholder="Service commission* (%)"
                  keyboardType="numeric"
                  placeholderTextColor={'grey'}
                  value={updateServiceFormData.defaultServiceCommission}
                  onChangeText={handleCommissionChange}
                  maxLength={3}
                />
                <Text style={{ color: '#888', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                  Service commission should be between 0 and 100%.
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
                  disabled={isAdding || updateServiceFormData.repetitionInterval?.length > 3}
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
                <View>
                  <TextInput
                    style={[styles.input,
                    {
                      borderColor: vailidationErrors.serviceName ? 'red' : '#f5f5f5',
                      backgroundColor: '#f5f5f5',
                    },
                    ]}
                    placeholder="Service name *"
                    placeholderTextColor={'grey'}
                    value={serviceFormData.serviceName}
                    onChangeText={text => handleInputChange('serviceName', text)}
                  />
                  {vailidationErrors.serviceName && (
                    <Text style={styles.errorText}>
                      {vailidationErrors.serviceName}
                    </Text>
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
                      style={[styles.input,
                      {
                        borderColor: vailidationErrors.serviceProviderEmployees ? 'red' : '#f5f5f5',
                        backgroundColor: '#f5f5f5',
                        paddingHorizontal: responsiveWidth(2),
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
                      placeholder="Select employees *"
                      search
                      searchPlaceholder="Search employee"
                      value={serviceFormData.serviceProviderEmployees}
                      onChange={(items: any, _?: any) => {
                        if (items) {
                          const selectedIds = Array.isArray(items) ? items.map((item: any) => item.value) : [items.value];
                          handleInputChange('serviceProviderEmployees', selectedIds);
                        }
                      }}
                      renderItem={(item, selected) => (
                        <View style={{
                          padding: responsiveHeight(1.5),
                          backgroundColor: selected ? '#F4F6F8' : '#FFFFFF',
                        }}>
                          <Text style={{
                            color: selected ? '#8A2BE2' : '#000',
                            fontSize: responsiveFontSize(1.5),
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
                    },
                    ]}
                    placeholder="Service commission (%)"
                    keyboardType="numeric"
                    placeholderTextColor={'grey'}
                    value={serviceFormData.defaultServiceCommission}
                    onChangeText={text => {
                      const numericValue = text.replace(/[^0-9]/g, '');
                      handleInputChange('defaultServiceCommission', numericValue);
                    }}
                    maxLength={3}
                  />
                  {Number(serviceFormData.defaultServiceCommission) > 100 && (
                    <Text style={styles.errorText}>
                      Commission cannot exceed 100%
                    </Text>
                  )}
                  <Text style={styles.helperText}>
                    Service commission should be given in percentage.
                  </Text>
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
                borderColor: categoryNameError ? 'red' : '#f5f5f5',
              }}
              placeholder="Enter category name*"
              placeholderTextColor={'grey'}
              value={categoryName}
              maxLength={25}
              onChangeText={text => {
                if (text.length <= 25) {
                  setCategoryName(text);
                  setCategoryNameError('');
                }
              }}
            />
            {categoryNameError ? (
              <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginTop: responsiveHeight(-1) }}>
                {categoryNameError}
              </Text>
            ) : null}
            <Text style={{ color: '#888', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
              {categoryName?.length || 0}/25 characters
            </Text>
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
                      position: 'bottom',
                      visibilityTime: 3000,
                      autoHide: true,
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





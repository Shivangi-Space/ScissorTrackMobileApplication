import React, { useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';
import { RouteProp, useRoute } from '@react-navigation/native';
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
  ToastAndroid,
  Platform,
} from 'react-native';
import { Appbar, Card, Title, Divider } from 'react-native-paper';
import Modal from 'react-native-modal';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import { createCategoryService, deleteService, getSingleEmployee, updateService } from '../../Store/Api';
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
import { WheelPicker } from 'react-native-wheel-picker-android';
import EmployeeFormModal from '../EmployeeFormModal';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AppProfileScreenHeader from '../../@ui/app-header/AppProfileScreenHeader';
import DropdownComponent from 'react-native-element-dropdown/lib/typescript/components/Dropdown';
import DropdownComponentUI from '../../@ui/dropdownUI/DropdownComponent';


// Add type for route params at the top of the file after imports
type SingleServiceRouteParams = {
  service: any;
  onDelete?: () => void;
  onUpdate?: () => void;
};

// Define your navigation stack param list (if you have one, or just for this screen)
type RootStackParamList = {
  SingleService: SingleServiceRouteParams;
  // other screens...
};
// Then get the route prop type for this screen:
type SingleServiceRouteProp = RouteProp<RootStackParamList, 'SingleService'>;

// Add types for customer and employee list items
interface CustomerItem {
  clientId?: string;
  clientName?: string;
  clientPhoneNumber?: string;
  name?: string;
  clientGender?: string;
  lastVisit?: string;
  serviceCount?: number;
  clientStatus?: string; // ✅ Add this field
}
interface EmployeeItem {
  employeeId?: string;
  employeeName?: string;
  name?: string;
  employeeGender?: string;
  employeeStatus?: string;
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
  repetitionCount: string;
  repetitionIntervalDays: string;
  selectemployees: string;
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
    alignItems: 'flex-start',
    paddingHorizontal: responsiveWidth(3),
    marginTop: responsiveHeight(0),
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
    // alignItems: 'center',
    alignItems: 'flex-start', // align buttons to top
  },
  headerButton: {
    padding: responsiveWidth(2),
  },
  cardContainer: {
    //  backgroundColor: 'red',
    padding: responsiveWidth(3),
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
  specializationTag: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: responsiveWidth(2),
    paddingVertical: responsiveHeight(0.5),
    borderRadius: 12,
    alignSelf: 'flex-start', // ensures it doesn't stretch across
    marginTop: responsiveHeight(0.5),
  },

  specializationText: {
    fontSize: 13,
    color: '#2E7D32', // Optional: a matching green color
    fontWeight: '500',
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
    backgroundColor: '#FFFFFF',
    height: responsiveHeight(55)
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
    // padding: responsiveWidth(2),
    marginLeft: responsiveWidth(3.3),
  },
  employeeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: responsiveWidth(3),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  employeeInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  employeeName: {
    fontSize: responsiveFontSize(1.8),
    color: '#333',
  },
  assignedBadge: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: responsiveWidth(2),
    paddingVertical: responsiveHeight(0.5),
    borderRadius: responsiveWidth(1),
  },
  assignedText: {
    color: '#1976D2',
    fontSize: responsiveFontSize(1.4),
    fontWeight: '500',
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
  repetitionCount: string;
  repetitionIntervalDays: string; // Changed from repetitionIntervalDays to match API
  serviceProviderEmployees: string[]; // Array of employee IDs
  employeeCommission: { [key: string]: string }; // Object with commission values
  serviceDescription: string;
  defaultServiceCommission: string;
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

  // Set initial form data
  setUpdateServiceFormData({
    customerId: value.customerId || '',
    salonId: value.salonId || '',
    serviceId: value.serviceId || '',
    serviceCategoryId: value.serviceCategoryId || '',
    serviceName: value.serviceName || '',
    serviceAmount: value.serviceAmount?.toString() || '',
    avgProcessingTime: value.avgProcessingTime || '',
    repetitionCount: value.repetitionCount?.toString() || '',
    repetitionIntervalDays: value.repetitionIntervalDays?.toString() || '',
    serviceProviderEmployees: employeeIds,
    employeeCommission: {},
    serviceDescription: value.serviceDescription || '',
    defaultServiceCommission: value.defaultServiceCommission || ''
  });

  // Set initial commission values
  const initialCommissionValues = (value.serviceProviderEmployees || [])
    .reduce((acc: any, emp: any) => {
      if (emp.employeeId) {
        acc[emp.employeeId] = emp.commission || '0%';
      }
      return acc;
    }, {});
  setEmployeeCommissionValues(initialCommissionValues);

  // Log the states for debugging
  console.log('Update Modal - Selected Employee IDs:', employeeIds);
  console.log('Update Modal - Form Data:', {
    ...value,
    serviceProviderEmployees: employeeIds
  });
  console.log('Update Modal - Commission Values:', initialCommissionValues);
};

const SingleService = () => {
  const navigation = useNavigation();
  // const route = useRoute();
  const route = useRoute<SingleServiceRouteProp>();
  const params = route.params as SingleServiceRouteParams;
  const { service, onUpdate } = params || {};
  const serviceName = service?.serviceName || 'Service Details';
  const category = service?.serviceCategoryName || 'Uncategorized';
  const [updateDropdownKey, setUpdateDropdownKey] = useState(0);

  const [showEmployeeModal, setShowEmployeeModal] = useState(false);

  // Initialize state variables
  const [allCategory, setAllCategory] = useState<any[]>([]);
  const [selectedTab, setSelectedTab] = useState<string>('Customer');
  const [isAddModalVisible, setAddModalVisible] = useState(false);
  const [categoryName, setCategoryName] = useState('');
  const [selectedEmployeeIds, setSelectedEmployeeIds] = useState<string[]>([]);
  const [categoryNameError, setCategoryNameError] = useState('');
  const [updateModalVisible, setUpdateModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [customerIds, setCustomerIds] = useState<string | null>('');
  const [serviceId, setServiceId] = useState<string>(service?.serviceId || '');
  const [priceDecimalError, setPriceDecimalError] = useState<string>('');
  const [idSalon, setIdSalon] = useState<string>(service?.salonId || '');
  const [currentServiceData, setCurrentServiceData] = useState<any>(null);
  const [customerId, setCustomerId] = useState<string>(service?.customerId || '');
  const [isLoading, setIsLoading] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [combinedEmployees, setCombinedEmployees] = useState<EmployeeItem[]>([]);
  const [originalUpdateServiceFormData, setOriginalUpdateServiceFormData] = useState<any>(null);



  const [customerList, setCustomerList] = useState<CustomerItem[]>([]);
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [employeeList, setEmployeeList] = useState<EmployeeItem[]>([]);
  const [serviceProviderEmployees, setServiceProviderEmployees] = useState([]);
  const [updateServiceFormData, setUpdateServiceFormData] = useState<UpdateServiceFormData>({
    customerId: '',
    salonId: '',
    serviceId: '',
    serviceCategoryId: '',
    serviceName: '',
    serviceAmount: '',
    avgProcessingTime: '',
    repetitionCount: '',
    repetitionIntervalDays: '',
    serviceProviderEmployees: [],
    employeeCommission: {},
    serviceDescription: '',
    defaultServiceCommission: '',
  });
  const [deleteData, setDeleteData] = useState<any>({});
  // Add state for employee commission values
  const [employeeCommissionValues, setEmployeeCommissionValues] = useState<{ [key: string]: string }>({});
  const [repeatService, setRepeatService] = useState<'yes' | 'no' | ''>('');
  const [originalServiceData, setOriginalServiceData] = useState<any>(null);

  // Initialize serviceId from route params
  useEffect(() => {
    if (service?.serviceId) {
      console.log('Setting serviceId from route params:', service.serviceId);
      setServiceId(service.serviceId);
    }
  }, [service]);

  const getAvatarByGender = (gender?: string) => {
    if (!gender) return require('../../assets/Icons/userAvatar.png');
    const g = gender.toLowerCase();
    if (g === 'male') return require('../../assets/Icons/maleAvatar.png');
    if (g === 'female') return require('../../assets/Icons/femaleAvatar.png');
    return require('../../assets/Icons/userAvatar.png');
  };


  // Move fetchServiceData outside useEffect
  // const fetchServiceData = async () => {
  //   try {
  //     if (!service?.serviceId || !service?.customerId || !service?.salonId) {
  //       console.log('Missing required IDs for fetching service data:', {
  //         serviceId: service?.serviceId,
  //         customerId: service?.customerId,
  //         salonId: service?.salonId
  //       });
  //       return;
  //     }

  //     console.log('Fetching complete service data with:', {
  //       customerId: service.customerId,
  //       salonId: service.salonId,
  //       serviceId: service.serviceId
  //     });

  //     setIsLoading(true);
  //     const response = await getSingleServiceData(
  //       service.customerId,
  //       service.salonId,
  //       service.serviceId
  //     );

  //     console.log('Single Service API Response:', response);

  //     if (response?.data) {
  //       console.log('Complete service data received:', response.data);
  //       // Update the commission field in the form data
  //       setUpdateServiceFormData(prev => ({
  //         ...prev,
  //         defaultServiceCommission: response.data.defaultServiceCommission?.toString() || '',
  //         // Other fields...
  //       }));
  //       setCurrentServiceData(response.data);
  //       console.log('Raw serviceProviderEmployees from API:', response.data.serviceProviderEmployees);


  //       // Set service provider employees
  //       // if (response.data.serviceProviderEmployees && Array.isArray(response.data.serviceProviderEmployees)) {
  //       //   const activeEmployees = response.data.serviceProviderEmployees.filter(
  //       //     (emp: any) => emp.employeeStatus === 'active' || !emp.employeeStatus
  //       //   );
  //       //   // Log each employee's name and gender
  //       //   activeEmployees.forEach((emp: any, index: number) => {
  //       //     console.log(`Employee ${index + 1}: Name = ${emp.employeeName}, Gender = ${emp.employeeGender}`);
  //       //   });
  //       //   console.log('Setting service provider employees:', activeEmployees);
  //       //   setServiceProviderEmployees(activeEmployees);
  //       // }
  //       if (response.data.serviceProviderEmployees && Array.isArray(response.data.serviceProviderEmployees)) {
  //         response.data.serviceProviderEmployees.forEach((emp: any, index: number) => {
  //           console.log(`Employee ${index + 1}: Name = ${emp.employeeName}, Status = ${emp.employeeStatus}`);
  //         });
  //         console.log('Setting all service provider employees:', response.data.serviceProviderEmployees);
  //         setServiceProviderEmployees(response.data.serviceProviderEmployees);
  //       }
  //       if (response.data.serviceProviderEmployees || response.data.employeeFromInvoice) {
  //         const serviceEmployees = response.data.serviceProviderEmployees || [];
  //         const invoiceEmployees = response.data.employeeFromInvoice || [];

  //         const combined = [
  //           ...serviceEmployees,
  //           ...invoiceEmployees.map((emp: any) => ({
  //             ...emp,
  //             employeeStatus: emp.employeeStatus || 'fromInvoice',
  //           })),
  //         ];

  //         console.log('Combined Employees:', combined);
  //         setCombinedEmployees(combined);
  //       }



  //       // Set selected employee IDs and commission values
  //       if (response.data.serviceProviderEmployees) {
  //         const employeeIds = response.data.serviceProviderEmployees
  //           .filter((emp: any) => emp?.employeeId)
  //           .map((emp: any) => emp.employeeId);

  //         setSelectedEmployeeIds(employeeIds);

  //         // Initialize commission values
  //         const commissionValues: { [key: string]: string } = {};
  //         response.data.serviceProviderEmployees.forEach((emp: any) => {
  //           if (emp?.employeeId && emp?.employeeCommission) {
  //             commissionValues[emp.employeeId] = emp.employeeCommission.replace('%', '');
  //           }
  //         });
  //         setEmployeeCommissionValues(commissionValues);
  //       }

  //       // Handle customer list
  //       if (response.data.customerList && Array.isArray(response.data.customerList)) {
  //         const formattedCustomers = response.data.customerList.map((customer: any) => ({
  //           clientId: customer.clientId,
  //           clientName: customer.clientName,
  //           clientPhoneNumber: customer.clientPhonenUmber,
  //           name: customer.clientName,
  //           clientGender: customer.clientGender || '',
  //           lastVisit: 'Today',
  //           serviceCount: customer.services?.filter((s: any) => s.serviceId === service.serviceId).length || 1,
  //           clientStatus:
  //             customer.clientStatus && customer.clientStatus.trim()
  //               ? customer.clientStatus
  //               : customer.status && customer.status.trim()
  //                 ? customer.status
  //                 : 'active',
  //         }));
  //         setCustomerList(formattedCustomers);
  //         setCustomers(formattedCustomers);
  //       }
  //     }
  //     // if (typeof response.data.repetitionIntervalDays === 'number' && response.data.repetitionIntervalDays > 0) {
  //     //   setRepeatService('yes');
  //     //   setUpdateServiceFormData(prev => ({
  //     //     ...prev,
  //     //     repetitionIntervalDays: response.data.repetitionIntervalDays.toString(),
  //     //   }));
  //     // } else {
  //     //   setRepeatService('no');
  //     //   setUpdateServiceFormData(prev => ({
  //     //     ...prev,
  //     //     repetitionIntervalDays: '',
  //     //   }));
  //     // }
  //     if (typeof response.data.repetitionIntervalDays === 'number' && response.data.repetitionIntervalDays > 0) {
  //       setRepeatService('yes');
  //       setUpdateServiceFormData(prev => ({
  //         ...prev,
  //         repetitionIntervalDays: response.data.repetitionIntervalDays.toString(),
  //       }));
  //     } else {
  //       // ❌ don't set to 'no' by default
  //       setRepeatService('');
  //       setUpdateServiceFormData(prev => ({
  //         ...prev,
  //         repetitionIntervalDays: '',
  //       }));
  //     }

  //   } catch (error: any) {
  //     console.error('Error fetching complete service data:', {
  //       message: error.message,
  //       response: error.response?.data,
  //       status: error.response?.status
  //     });

  //     Toast.show({
  //       type: 'error',
  //       text1: 'Error Loading Service',
  //       text2: error.response?.data?.message || 'Please check your connection and try again',
  //       position: 'bottom',
  //       visibilityTime: 3000,
  //       autoHide: true,
  //     });
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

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

      const startTime = Date.now(); // Start timer

      const response = await getSingleServiceData(
        service.customerId,
        service.salonId,
        service.serviceId
      );

      const endTime = Date.now(); // End timer
      const duration = endTime - startTime; // ms
      console.log(`⏱ API response time: ${duration} ms (${(duration / 1000).toFixed(2)} seconds)`);

      console.log('Single Service API Response:', response);

      if (response?.data) {
        console.log('Complete service data received:', response.data);

        setUpdateServiceFormData(prev => ({
          ...prev,
          defaultServiceCommission: response.data.defaultServiceCommission?.toString() || '',
        }));
        setCurrentServiceData(response.data);

        if (response.data.serviceProviderEmployees && Array.isArray(response.data.serviceProviderEmployees)) {
          response.data.serviceProviderEmployees.forEach((emp: any, index: number) => {
            console.log(`Employee ${index + 1}: Name = ${emp.employeeName}, Status = ${emp.employeeStatus}`);
          });
          setServiceProviderEmployees(response.data.serviceProviderEmployees);
        }

        if (response.data.serviceProviderEmployees || response.data.employeeFromInvoice) {
          const serviceEmployees = response.data.serviceProviderEmployees || [];
          const invoiceEmployees = response.data.employeeFromInvoice || [];

          const combined = [
            ...serviceEmployees,
            ...invoiceEmployees.map((emp: any) => ({
              ...emp,
              employeeStatus: emp.employeeStatus || 'fromInvoice',
            })),
          ];

          console.log('Combined Employees:', combined);
          setCombinedEmployees(combined);
        }

        if (response.data.serviceProviderEmployees) {
          const employeeIds = response.data.serviceProviderEmployees
            .filter((emp: any) => emp?.employeeId)
            .map((emp: any) => emp.employeeId);

          setSelectedEmployeeIds(employeeIds);

          const commissionValues: { [key: string]: string } = {};
          response.data.serviceProviderEmployees.forEach((emp: any) => {
            if (emp?.employeeId && emp?.employeeCommission) {
              commissionValues[emp.employeeId] = emp.employeeCommission.replace('%', '');
            }
          });
          setEmployeeCommissionValues(commissionValues);
        }

        if (response.data.customerList && Array.isArray(response.data.customerList)) {
          const formattedCustomers = response.data.customerList.map((customer: any) => ({
            clientId: customer.clientId,
            clientName: customer.clientName,
            clientPhoneNumber: customer.clientPhonenUmber,
            name: customer.clientName,
            clientGender: customer.clientGender || '',
            lastVisit: 'Today',
            serviceCount: customer.services?.filter((s: any) => s.serviceId === service.serviceId).length || 1,
            clientStatus:
              customer.clientStatus && customer.clientStatus.trim()
                ? customer.clientStatus
                : customer.status && customer.status.trim()
                  ? customer.status
                  : 'active',
          }));
          setCustomerList(formattedCustomers);
          setCustomers(formattedCustomers);
        }

        if (typeof response.data.repetitionIntervalDays === 'number' && response.data.repetitionIntervalDays > 0) {
          setRepeatService('yes');
          setUpdateServiceFormData(prev => ({
            ...prev,
            repetitionIntervalDays: response.data.repetitionIntervalDays.toString(),
          }));
        } else {
          setRepeatService('');
          setUpdateServiceFormData(prev => ({
            ...prev,
            repetitionIntervalDays: '',
          }));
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
  // useEffect(() => {
  //   fetchServiceData();
  // }, [service]);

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


  const handleNewEmployeeCreated = async (newEmployee: any) => {
    await fetchEmployees(); // 🔁 Refresh list from backend

    // Optionally auto-select the new employee
    handleInputChange('serviceProviderEmployees', [
      ...(updateServiceFormData.serviceProviderEmployees || []),
      newEmployee.employeeId
    ]);

    setShowEmployeeModal(false); // ❌ Close modal
  };

  // Add this useEffect to refresh employee list
  useEffect(() => {
    if (service?.serviceId) {
      fetchEmployees();
    }
  }, [service?.serviceId]);

  // const fetchEmployees = async () => {
  //   try {
  //     if (customerId && idSalon) {
  //       const response = await getAllEmployeeList(customerId, idSalon);
  //       if (response && Array.isArray(response.data)) {
  //         const activeEmployees = response.data.filter(
  //           (emp: any) => emp.employeeStatus === 'active'
  //         );
  //         setEmployeeList(activeEmployees);
  //       }
  //     }
  //   } catch (error) {
  //     console.error('Error fetching employees:', error);
  //     Toast.show({
  //       text1: 'Failed to fetch employees',
  //       type: 'error',
  //       position: 'bottom',
  //       visibilityTime: 3000,
  //       autoHide: true,
  //     });
  //   }
  // };
  // useEffect(() => {
  //   fetchEmployees();
  // }, [customerId, idSalon]);

  // Modify fetchEmployees to also get service assignments
  const fetchEmployees = async () => {
    try {
      if (!customerId || !idSalon) return;

      // First get fresh service data to ensure we have latest assignments
      const serviceResponse = await getSingleServiceData(customerId, idSalon, serviceId);
      if (!serviceResponse?.data) {
        console.error('Failed to fetch service data');
        return;
      }

      // Log the complete service data for debugging
      console.log('Complete service data:', JSON.stringify(serviceResponse.data, null, 2));
      console.log('Service Provider Employees:', JSON.stringify(serviceResponse.data.serviceProviderEmployees, null, 2));

      // Get all employees
      const response = await getAllEmployeeList(customerId, idSalon);
      if (response?.data) {
        // Get current service's employee assignments
        const serviceEmployees = serviceResponse.data.serviceProviderEmployees || [];

        // Extract employee IDs, handling both object and string formats
        const assignedEmployeeIds = serviceEmployees.map((emp: any) => {
          if (typeof emp === 'object' && emp !== null) {
            const id = emp.employeeId || emp.id;
            console.log('Processing employee:', emp, 'Extracted ID:', id);
            return id;
          }
          console.log('Processing employee (string):', emp);
          return emp;
        }).filter(Boolean);

        console.log('Final assigned employee IDs:', assignedEmployeeIds);

        // Update employee list with service assignments and active status
        const updatedEmployees = response.data
          .filter((emp: any) => emp.employeeStatus === 'active')
          .map((emp: any) => {
            const isAssigned = assignedEmployeeIds.includes(emp.employeeId);
            console.log(`Employee ${emp.employeeName} (${emp.employeeId}) assigned:`, isAssigned);
            return {
              ...emp,
              isAssigned,
              // Add a visual indicator for assigned employees
              assignedToService: isAssigned
            };
          });

        console.log('Final employee list with assignments:', updatedEmployees);

        // Update both states
        setEmployeeList(updatedEmployees);
        setServiceProviderEmployees(serviceEmployees);

        // Also update selected employee IDs
        setSelectedEmployeeIds(assignedEmployeeIds);
      }
    } catch (error) {
      console.error('Error fetching employees:', error);
      Toast.show({
        text1: 'Error fetching employees',
        type: 'error',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    }
  };

  useEffect(() => {
    if (service?.serviceProviderEmployees) {
      setSelectedEmployeeIds(service.serviceProviderEmployees);
    }
  }, [service]);

  useEffect(() => {
    if (service?.serviceProviderEmployees) {
      setSelectedEmployeeIds(service.serviceProviderEmployees);
    }
  }, [service]);


  // Add validation schema
  const serviceUpdateSchema = yup.object().shape({
    serviceName: yup.string()
      .trim()
      .required('This field is required')
      .min(2, 'Service name must be at least 2 characters'),
    serviceCategoryId: yup.string().required('This field is required'),
    // serviceProviderEmployees: yup
    //   .array()
    //   .of(yup.string())
    //   .min(1, 'At least one employee must be selected'),
    serviceAmount: yup
      .number()
      .typeError('Service Amount must be a number')
      .positive('Service Amount must be greater than 0')
      .required('This field is required'),
    // avgProcessingTime: yup.string().required('Processing time is required'),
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
  // useEffect(() => {
  //   if (customerId && idSalon) {
  //     console.log('Initializing data with:', { customerId, idSalon });
  //     // Fetch categories along with other data
  //     getCategory(customerId, idSalon);

  //     if (selectedTab === 'Customer') {
  //       getCustomerList(customerId, idSalon, serviceId);
  //     } else {
  //       getEmployeeList(customerId, idSalon);
  //     }
  //   }
  // }, [customerId, idSalon]);
  useFocusEffect(
    useCallback(() => {
      if (customerId && idSalon) {
        console.log('Screen focused. Refreshing data with:', { customerId, idSalon });

        getCategory(customerId, idSalon);

        if (selectedTab === 'Customer') {
          getCustomerList(customerId, idSalon, serviceId);
        } else {
          getEmployeeList(customerId, idSalon);
        }
      }

      // optional: you can return a cleanup function here if needed
    }, [customerId, idSalon, selectedTab, serviceId])
  );

  const getCustomerList = async (customerId: any, idSalon: any, serviceId: any) => {
    try {
      console.log('Fetching customer list for single service:', { customerId, idSalon, serviceId });

      // setCustomerList([]);
      // setCustomers([]);
      setIsLoading(true);  // ✅ loader starts

      const response = await getSingleServiceData(customerId, idSalon, serviceId);
      console.log('Single Service API Response:', response);

      if (response?.data?.customerList && Array.isArray(response.data.customerList)) {
        console.log('Customer list from API:', response.data.customerList);

        const formattedCustomers = response.data.customerList.map((customer: any) => ({
          clientId: customer.clientId,
          clientName: customer.clientName,
          clientPhoneNumber: customer.clientPhoneNumber,
          name: customer.clientName,
          clientGender: customer.clientGender || '',
          lastVisit: 'Today',
          serviceCount: 1,
          // clientStatus: customer.clientStatus || customer.status || 'active', // ✅ Add status mapping
          clientStatus:
            customer.clientStatus && customer.clientStatus.trim()
              ? customer.clientStatus
              : customer.status && customer.status.trim()
                ? customer.status
                : 'active',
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
      console.log('Stopping loader for customer tab'); // ✅ Add this
      setIsLoading(false); // ✅ Must be here
    }
  };

  const getEmployeeList = async (customerIds: any, idSalon: any) => {
    try {
      console.log('Fetching employee list for:', { customerIds, idSalon });

      // setEmployeeList([]);

      setIsLoading(true);  // ✅ loader starts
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
    } finally {
      setIsLoading(false);  // ✅ loader ends
    }
  };

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      if (customerId && idSalon) {
        setIsLoading(true);
        console.log('Tab changed to:', selectedTab);

        if (selectedTab === 'Customer') {
          setIsLoading(true);
          // ❌ REMOVE this code:
          // setCustomerList([]);
          // try {
          //   const response = await getAllClientList(customerId, idSalon, '');
          //   if (isMounted && response && response.data) {
          //     console.log('Customers found:', response.data.length);
          //     setCustomerList(response.data);
          //   }
          // } catch (error) {
          //   console.error('Error fetching customer list:', error);
          // }

          // ✅ INSTEAD, call getCustomerList() which calls getSingleServiceData
          getCustomerList(customerId, idSalon, serviceId);
        } else if (selectedTab === 'Employees') {
          // No change
          setEmployeeList([]);

          try {
            const response = await getAllEmployeeList(customerId, idSalon);
            if (isMounted && response && response.data) {
              const employeeLists = response.data.filter(
                (d: any) => d.employeeStatus === 'active',
              );
              console.log('Active Employees found:', employeeLists.length);
              setEmployeeList(employeeLists);
            }
          } catch (error) {
            console.error('Error fetching employee list:', error);
          } finally {
            if (isMounted) {
              setIsLoading(false); // ✅ loader ends properly here
            }
          }
        }
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [selectedTab, customerId, idSalon, serviceId]);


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

  const capitalizeFirstLetter = (str: string) => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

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
  const [vailidationErrors, setVailidationErrors] = useState({
    serviceCategoryId: '',
    serviceName: '',
    serviceAmount: '',
    // avgProcessingTime: '',
    // serviceProviderEmployees: '',
    defaultServiceCommission: '',
    repetitionCount: '',
    repetitionIntervalDays: '',
    // selectemployees: '',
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
          repetitionCount: service.repetitionCount?.toString() || '',
          repetitionIntervalDays: service.repetitionIntervalDays?.toString() || '',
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
          repetitionCount: '',
          repetitionIntervalDays: '',
          employeeCommission: {},
          serviceDescription: '',
          defaultServiceCommission: service.defaultServiceCommission || ''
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
  // useEffect(() => {
  //   if (customerId && idSalon) {
  //     console.log('Initializing data with:', { customerId, idSalon });
  //     if (selectedTab === 'Customer') {
  //       getCustomerList(customerId, idSalon, serviceId);
  //     } else {
  //       getEmployeeList(customerId, idSalon);
  //     }
  //   }
  // }, [customerId, idSalon]);
  useFocusEffect(
    useCallback(() => {
      // Hard refresh service data and tabs whenever screen is re-focused
      fetchServiceData();

      // Also refresh based on selected tab
      if (selectedTab === 'Customer') {
        getCustomerList(customerId, idSalon, serviceId);
      } else if (selectedTab === 'Employees') {
        getEmployeeList(customerId, idSalon);
      }

      // No cleanup needed
    }, [selectedTab, customerId, idSalon, serviceId])
  );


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

  // const handleUpdateInputChange = (field: string, value: any) => {
  //   if (field === 'serviceProviderEmployees' && Array.isArray(value)) {
  //     setUpdateServiceFormData(prev => ({
  //       ...prev,
  //       [field]: value.map(emp => emp.employeeId || emp),
  //     }));
  //   } else {
  //     setUpdateServiceFormData(prev => ({
  //       ...prev,
  //       [field]: value,
  //     }));
  //   }
  // };

  const handleUpdateInputChange = (field: string, value: any) => {
    if (field === 'serviceProviderEmployees' && Array.isArray(value)) {
      // ✅ Simple and safe approach
      setUpdateServiceFormData(prev => ({
        ...prev,
        [field]: value.filter(emp => emp != null).map(emp => {
          // If it's already an ID, return it
          if (typeof emp === 'string' || typeof emp === 'number') {
            return emp;
          }
          // If it's an object with employeeId, return the ID
          return emp?.employeeId || emp;
        }).filter(id => id != null),
      }));
    } else {
      setUpdateServiceFormData(prev => ({
        ...prev,
        [field]: value,
      }));
    }

    if (field === 'repetitionIntervalDays') {
      const intervalValue = parseInt(value, 10);

      if (!isNaN(intervalValue) && intervalValue > 90) {
        setVailidationErrors(prev => ({
          ...prev,
          repetitionIntervalDays: 'Service should be repeated within 90 days',
        }));
      } else {
        setVailidationErrors(prev => ({
          ...prev,
          repetitionIntervalDays: '',
        }));
      }
    }


    // ✅ Real-time validation for repetitionCount
    if (field === 'repetitionCount') {
      const countVal = parseInt(value, 10);
      if (!isNaN(countVal) && countVal > 60) {
        setVailidationErrors(prev => ({
          ...prev,
          repetitionCount: 'Service repeat count should not be more than 60',
        }));
      } else {
        setVailidationErrors(prev => ({
          ...prev,
          repetitionCount: '',
        }));
      }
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

  // Call this function when you want to open the Update Modal for a specific service:
  const openUpdateModal = async (serviceId: string) => {
    // Fetch fresh data before opening modal
    try {
      const response = await getSingleServiceData(
        updateServiceFormData.customerId,
        updateServiceFormData.salonId,
        serviceId
      );
      if (response?.data) {
        const data = response.data;
        setCurrentServiceData(data);

        // Extract employee IDs
        const employeeIds = (data.serviceProviderEmployees || []).map((emp: any) => emp.employeeId);

        // Set fresh form data
        // setUpdateServiceFormData({
        //   serviceId: data.serviceId,
        //   customerId: data.customerId,
        //   salonId: data.salonId,
        //   serviceName: data.serviceName || '',
        //   serviceCategoryId: data.serviceCategoryId || '',
        //   serviceProviderEmployees: employeeIds,
        //   serviceAmount: data.currentServiceAmount?.toString() || '',
        //   avgProcessingTime: data.avgProcessingTime || '',
        //   repetitionCount: data.repetitionCount?.toString() || '',
        //   repetitionIntervalDays: data.repetitionIntervalDays?.toString() || '',
        //   serviceDescription: data.serviceDescription || '',
        //   defaultServiceCommission: data.defaultServiceCommission || '',
        // });
        // ✅ Define fresh form data first
        const freshFormData = {
          serviceId: data.serviceId,
          customerId: data.customerId,
          salonId: data.salonId,
          serviceName: data.serviceName || '',
          serviceCategoryId: data.serviceCategoryId || '',
          serviceProviderEmployees: employeeIds,
          serviceAmount: data.currentServiceAmount?.toString() || '',
          avgProcessingTime: data.avgProcessingTime || '',
          repetitionCount: data.repetitionCount?.toString() || '',
          repetitionIntervalDays: data.repetitionIntervalDays?.toString() || '',
          serviceDescription: data.serviceDescription || '',
          defaultServiceCommission: data.defaultServiceCommission || '',
        };

        setUpdateServiceFormData(freshFormData);
        setOriginalUpdateServiceFormData(freshFormData);  // ✅ Store original data

        setSelectedEmployeeIds(employeeIds);

        // Now open the modal after data is loaded
        setUpdateModalVisible(true);
      } else {
        // Handle error or no data
        console.warn('Failed to fetch service data for update modal');
      }
    } catch (error) {
      console.error('Error fetching service data for update modal:', error);
    }
  };

  const handleUpdateService = async () => {
    try {
      setIsAdding(true);
      // Clear validation errors before validation
      setVailidationErrors({});
      // Validate required fields
      const errors: Partial<ValidationErrors> = {};
      // if (!updateServiceFormData.serviceName) errors.serviceName = 'This field is required';
      if (!updateServiceFormData.serviceName) {
        errors.serviceName = 'This field is required';
      } else if (updateServiceFormData.serviceName.trim().length > 100) {
        errors.serviceName = "Service name can't exceed 100 characters";
      }

      // ✅ Service Amount validation
      const serviceAmount = parseFloat(updateServiceFormData.serviceAmount || '0');
      if (!updateServiceFormData.serviceAmount) {
        errors.serviceAmount = 'This field is required';
      } else if (serviceAmount > 999999999999999) {
        errors.serviceAmount = 'Service amount is too large. Use a smaller number';
      }
      // Validate repetition interval
      // ✅ Enhanced repetition interval validation
      // const interval = updateServiceFormData.repetitionIntervalDays || '';

      // // Only validate if repeat service is "yes"
      // if (repeatService === 'yes') {
      //   if (!interval) {
      //     errors.repetitionIntervalDays = 'This field is required';
      //   } else {
      //     const intervalValue = parseInt(interval, 10);

      //     if (isNaN(intervalValue) || intervalValue <= 0) {
      //       errors.repetitionIntervalDays = 'Please enter a valid number';
      //     } else if (intervalValue > 90) {
      //       errors.repetitionIntervalDays = 'Service should be repeated within 90 days';
      //     }
      //   }
      // }

      if (repeatService === 'yes') {
        // Validate repetitionCount
        const count = updateServiceFormData.repetitionCount || '';
        if (!count) {
          errors.repetitionCount = 'This field is required';
        } else {
          const countValue = parseInt(count, 10);
          if (isNaN(countValue) || countValue <= 0) {
            errors.repetitionCount = 'Please enter a valid number';
          } else if (countValue > 60) {
            errors.repetitionCount = 'Service repeat count should not be more than 60'
          }
        }

        // Validate repetitionIntervalDays
        const interval = updateServiceFormData.repetitionIntervalDays || '';
        if (!interval) {
          errors.repetitionIntervalDays = 'This field is required';
        } else {
          const intervalValue = parseInt(interval, 10);
          if (isNaN(intervalValue) || intervalValue <= 0) {
            errors.repetitionIntervalDays = 'Please enter a valid number';
          } else if (intervalValue > 90) {
            errors.repetitionIntervalDays = 'Service should be repeated within 90 days';
          }
        }
      }

      // Select Employees validation
      // if (!updateServiceFormData.serviceProviderEmployees || updateServiceFormData.serviceProviderEmployees.length === 0) {
      //   errors.selectemployees = 'At least one employee must be selected';
      // }

      // Validate service commission
      // const commission = updateServiceFormData.defaultServiceCommission || '';
      // const commissionValue = parseFloat(commission);
      // if (commission && (commissionValue < 0 || commissionValue > 100)) {
      //   errors.defaultServiceCommission = 'Service commission must be between 0 and 100';
      // }
      // Service commission validation
      const commissionRaw = updateServiceFormData.defaultServiceCommission || '';
      const commission = parseFloat(commissionRaw);

      if (commissionRaw && !/^\d+(\.\d{1,2})?$/.test(commissionRaw)) {
        errors.defaultServiceCommission = 'Invalid percentage format';
      } else if (commission > 100) {
        errors.defaultServiceCommission = "Commission can't exceed 100%";
      } else if (commission < 0) {
        errors.defaultServiceCommission = "Commission can't be negative";
      }



      if (Object.keys(errors).length > 0) {
        setVailidationErrors(errors as ValidationErrors);
        setIsAdding(false); // ❗ Stop updating state if validation fails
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
        const commission = employeeCommissionValues[employeeId] || '0%';
        acc[`employee${index + 1}`] = commission;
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
        // repetitionInterval: Number(updateServiceFormData.repetitionInterval),
        employeeCommission,
        serviceDescription: updateServiceFormData.serviceDescription,
        defaultServiceCommission: updateServiceFormData.defaultServiceCommission,
      };
      // ✅ Conditionally add repetitionInterval
      // if (repeatService === 'yes') {
      //   updateData.repetitionIntervalDays = Number(updateServiceFormData.repetitionIntervalDays || '0');
      // }
      if (repeatService === 'yes') {
        updateData.repetitionIntervalDays = Number(updateServiceFormData.repetitionIntervalDays);
        updateData.repetitionCount = Number(updateServiceFormData.repetitionCount);
      }

      console.log('Update Service Request:', updateData);
      const response = await updateService(updateData);

      if (response.success) {
        Toast.show({
          text1: 'Service updated successfully',
          type: 'success',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
        // Fetch fresh service data after update
        //   const refreshedResponse = await getSingleServiceData(
        //     updateServiceFormData.customerId,
        //     updateServiceFormData.salonId,
        //     updateServiceFormData.serviceId
        //   );

        //   if (refreshedResponse?.data) {
        //     const refreshed = refreshedResponse.data;

        //     // Extract employee IDs as fresh array to avoid stale refs
        //     const refreshedEmployeeIds = (refreshed.serviceProviderEmployees || [])
        //       .map((emp: any) => emp.employeeId);

        //     // Update current service data state
        //     setCurrentServiceData(refreshed);

        //     // IMPORTANT: Update form state **with new object references** to trigger rerender
        //     setUpdateServiceFormData(prev => ({
        //       ...updateServiceFormData,
        //       ...prev,
        //       serviceName: refreshed.serviceName || '',
        //       serviceAmount: refreshed.currentServiceAmount?.toString() || '',
        //       avgProcessingTime: refreshed.avgProcessingTime || '',
        //       repetitionIntervalDays: refreshed.repetitionIntervalDays?.toString() || '',
        //       serviceProviderEmployees: [...refreshedEmployeeIds],  // new array triggers rerender
        //       serviceDescription: refreshed.serviceDescription || '',
        //       defaultServiceCommission: refreshed.defaultServiceCommission || '',
        //       serviceCategoryId: refreshed.serviceCategoryId || '',
        //     }));

        //     // Update employee selection state separately (if used)
        //     setSelectedEmployeeIds([...refreshedEmployeeIds]); // new array triggers rerender
        //     setIsAdding(false); // ✅ done updating
        //     // ✅ Close the modal
        //     setUpdateModalVisible(false);


        //     // Call parent callback if any
        //     if (route.params?.onUpdate) {
        //       route.params.onUpdate();
        //     }
        //   }
        // }
        // Close modal first
        setUpdateModalVisible(false);

        // Refresh all data
        await Promise.all([
          fetchServiceData(),  // Refresh service data
          // fetchEmployees(),    // Refresh employee list
          getEmployeeList(customerId, idSalon),  // Refresh employee list
          getCustomerList(customerId, idSalon, serviceId)  // Refresh customer list
        ]);

        // Call parent callback if any
        if (route.params?.onUpdate) {
          route.params.onUpdate();
        }
      }
      else {
        console.log('API returned unsuccessful response:', response);
        throw new Error(response.error?.message || 'Failed to update service');
      }
    } catch (error: any) {
      console.error('Update Service Error:', error);
      setIsAdding(false);
      setVailidationErrors({
        ...vailidationErrors,
        general: error.message || 'Failed to update service'
      });
    } finally {
      setIsAdding(false);
    }
  };

  const removeFieldError = (field: keyof ValidationErrors) => {
    setVailidationErrors(prevErrors => {
      const updatedErrors = { ...prevErrors };
      delete updatedErrors[field]; // Remove that specific field's error
      return updatedErrors;
    });
  };


  // Update the commission input handler
  // const handleCommissionChange = (text: string) => {
  //   const numericValue = text.replace(/[^0-9]/g, '');
  //   const commission = Number(numericValue);

  //   // Only update if the value is valid
  //   if (numericValue === '' || (commission >= 0 && commission <= 100)) {
  //     handleUpdateInputChange('defaultServiceCommission', numericValue);

  //     // Clear validation error if value is valid
  //     if (numericValue === '' || (commission >= 0 && commission <= 100)) {
  //       setVailidationErrors(prev => ({
  //         ...prev,
  //         defaultServiceCommission: ''
  //       }));
  //     }
  //   } else {
  //     // Show error for invalid commission
  //     setVailidationErrors(prev => ({
  //       ...prev,
  //       defaultServiceCommission: "Commission can't exceed 100%"
  //     }));
  //   }
  // };

  const handleCommissionChange = (text: string) => {
    const sanitized = text.replace(/[^0-9.]/g, '');
    handleUpdateInputChange('defaultServiceCommission', sanitized);

    const value = parseFloat(sanitized);

    // Show error if > 100
    if (!isNaN(value) && value > 100) {
      setVailidationErrors(prev => ({
        ...prev,
        defaultServiceCommission: "Commission can't exceed 100%",
      }));
    } else if (!isNaN(value) && value < 0) {
      setVailidationErrors(prev => ({
        ...prev,
        defaultServiceCommission: "Commission can't be negative",
      }));
    } else {
      // Clear error if valid
      setVailidationErrors(prev => ({
        ...prev,
        defaultServiceCommission: '',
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
      repetitionCount: service.repetitionCount?.toString() || '',
      repetitionIntervalDays: service.repetitionIntervalDays?.toString() || '',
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
    selectStaff: [{ employeeId: '' }],
    repetitionCount: '',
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
      repetitionCount: '',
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
      repetitionCount: '',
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
          serviceName: 'This field is required',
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

    // Set initial form data
    setUpdateServiceFormData({
      customerId: value.customerId || '',
      salonId: value.salonId || '',
      serviceId: value.serviceId || '',
      serviceCategoryId: value.serviceCategoryId || '',
      serviceName: value.serviceName || '',
      serviceAmount: value.serviceAmount?.toString() || '',
      avgProcessingTime: value.avgProcessingTime || '',
      repetitionCount: value.repetitionCount?.toString() || '',
      repetitionIntervalDays: value.repetitionIntervalDays?.toString() || '',
      serviceProviderEmployees: employeeIds,
      employeeCommission: {},
      serviceDescription: value.serviceDescription || '',
      defaultServiceCommission: value.defaultServiceCommission || ''
    });

    // Set initial commission values
    const initialCommissionValues = (value.serviceProviderEmployees || [])
      .reduce((acc: any, emp: any) => {
        if (emp.employeeId) {
          acc[emp.employeeId] = emp.commission || '0%';
        }
        return acc;
      }, {});
    setEmployeeCommissionValues(initialCommissionValues);

    // Log the states for debugging
    console.log('Update Modal - Selected Employee IDs:', employeeIds);
    console.log('Update Modal - Form Data:', {
      ...value,
      serviceProviderEmployees: employeeIds
    });
    console.log('Update Modal - Commission Values:', initialCommissionValues);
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
                clientPhoneNumber: customer.clientPhoneNumber,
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
    console.log('Handling employee selection:', {
      employeeId,
      currentSelected: selectedEmployeeIds,
      currentCommissionValues: employeeCommissionValues
    });

    // Check if employee is already selected
    const isSelected = selectedEmployeeIds.includes(employeeId);

    if (isSelected) {
      // Remove employee
      const newSelectedIds = selectedEmployeeIds.filter(id => id !== employeeId);
      setSelectedEmployeeIds(newSelectedIds);

      // Remove from commission values
      const newCommissionValues = { ...employeeCommissionValues };
      delete newCommissionValues[employeeId];
      setEmployeeCommissionValues(newCommissionValues);

      // Update form data
      handleUpdateInputChange('serviceProviderEmployees', newSelectedIds);
    } else {
      // Add employee
      const newSelectedIds = [...selectedEmployeeIds, employeeId];
      setSelectedEmployeeIds(newSelectedIds);

      // Set default commission value
      setEmployeeCommissionValues(prev => ({
        ...prev,
        [employeeId]: '0'
      }));

      // Update form data
      handleUpdateInputChange('serviceProviderEmployees', newSelectedIds);
    }

    // Clear validation error
    setVailidationErrors(prev => ({
      ...prev,
      selectemployees: ''
    }));
  };

  // const formatToINR = (input: string | number | undefined | null): string => {
  //   if (input === undefined || input === null) return '';

  //   const inputStr = input.toString();
  //   const cleaned = inputStr.replace(/[^0-9.]/g, '');

  //   // Handle multiple decimals by keeping only the first
  //   const parts = cleaned.split('.');
  //   const integerPart = parts[0];
  //   const decimalPart = parts[1] ? parts[1].slice(0, 2) : ''; // optional: limit to 2 decimals

  //   const number = parseInt(integerPart, 10);
  //   if (isNaN(number)) return '';

  //   const formattedInteger = number.toLocaleString('en-IN');
  //   return decimalPart ? `${formattedInteger}.${decimalPart}` : formattedInteger;
  // };

  const formatToINR = (input: string | number | undefined | null): string => {
    if (input === undefined || input === null || input === '') return '';

    let inputStr = input.toString().replace(/[^0-9.]/g, '');

    const parts = inputStr.split('.');
    const integerPart = parts[0];
    const decimalPart = parts[1] !== undefined ? parts[1].slice(0, 2) : undefined;

    let formattedInteger = Number(integerPart).toLocaleString('en-IN');

    if (inputStr.endsWith('.') && decimalPart === undefined) {
      return `${formattedInteger}.`;
    }

    return decimalPart !== undefined ? `${formattedInteger}.${decimalPart}` : formattedInteger;
  };

  // const sanitizeAmountInput = (input: string): string => {
  //   // Remove invalid characters except digits and dot
  //   let sanitized = input.replace(/[^0-9.]/g, '');

  //   // Allow only the first dot
  //   const firstDotIndex = sanitized.indexOf('.');
  //   if (firstDotIndex !== -1) {
  //     sanitized =
  //       sanitized.slice(0, firstDotIndex + 1) +
  //       sanitized.slice(firstDotIndex + 1).replace(/\./g, '');
  //   }

  //   // Split into integer and decimal parts
  //   const parts = sanitized.split('.');
  //   let integerPart = parts[0];
  //   let decimalPart = parts[1] || '';

  //   // Limit decimal part to 2 digits
  //   decimalPart = decimalPart.slice(0, 2);

  //   // Restrict total digits (excluding dot) to 15
  //   let totalDigits = integerPart.length + decimalPart.length;
  //   if (totalDigits > 15) {
  //     const allowedDecimalLength = Math.max(0, 15 - integerPart.length);
  //     decimalPart = decimalPart.slice(0, allowedDecimalLength);
  //     integerPart = integerPart.slice(0, 15 - decimalPart.length);
  //   }

  //   // Preserve the dot if user typed it
  //   if (firstDotIndex !== -1) {
  //     return `${integerPart}.${decimalPart}`;
  //   } else {
  //     return integerPart;
  //   }
  // };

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

  // const formatProcessingTime = (timeInSeconds) => {
  //   const total = parseInt(timeInSeconds);
  //   if (isNaN(total) || total === 0) return '-';

  //   const hrs = Math.floor(total / 3600);
  //   const mins = Math.floor((total % 3600) / 60);
  //   // const secs = total % 60;

  //   let formatted = '';
  //   if (hrs) formatted += `${hrs} hr${hrs > 1 ? 's' : ''} `;
  //   if (mins) formatted += `${mins} min${mins > 1 ? 's' : ''} `;
  //   // if (secs) formatted += `${secs} sec${secs > 1 ? 's' : ''}`;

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

  const [showUpdateTimeModal, setShowUpdateTimeModal] = useState(false);
  const [selectedHours, setSelectedHours] = useState(0);
  const [selectedMinutes, setSelectedMinutes] = useState(0);
  const [selectedSeconds, setSelectedSeconds] = useState(0);

  // const hourItems = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'));
  // const minuteItems = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'));
  // const secondItems = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'));

  const hourItems = Array.from({ length: 24 }, (_, i) => i.toString());
  const minuteItems = Array.from({ length: 60 }, (_, i) => i.toString());
  const secondItems = Array.from({ length: 60 }, (_, i) => i.toString());

  const handleCustomerPress = async (customer: CustomerItem) => {
    try {
      // Check if customer has valid ID
      if (!customer?.clientId) {
        ToastAndroid.show(`This customer doesn't exist`, ToastAndroid.SHORT);
        return;
      }

      // Check status from current data first
      if (customer?.clientStatus?.toLowerCase() === 'inactive' ||
        customer?.clientStatus?.toLowerCase() === 'deleted') {
        ToastAndroid.show(`This customer doesn't exist`, ToastAndroid.SHORT);
        return;
      }

      // Optional: Fetch fresh customer data to double-check status
      // const customerResponse = await getSingleCustomer(customerId, idSalon, customer.clientId);
      // 
      // if (customerResponse?.statuscode === 404 || 
      //     !customerResponse?.data ||
      //     customerResponse.data.clientStatus?.toLowerCase() === 'inactive' ||
      //     customerResponse.data.clientStatus?.toLowerCase() === 'deleted') {
      //   ToastAndroid.show(`This customer doesn't exist`, ToastAndroid.SHORT);
      //   return;
      // }

      // Navigate if all checks pass
      navigation.navigate('SingleCustomer', {
        client: {
          ...customer,
          customerId,
          salonId: idSalon,
        },
      });
    } catch (error) {
      console.error('Error checking customer status:', error);
      ToastAndroid.show('Something went wrong', ToastAndroid.SHORT);
    }
  };

  return (
    <View style={styles.container}>
      {/* <LinearGradient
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
              style={{ width: 28, height: 28 }}
            />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>{capitalizeFirstLetter(currentServiceData?.serviceName)}</Text>
            <Text style={styles.headerSubtitle}>
              {capitalizeFirstLetter(currentServiceData?.serviceCategoryName)}
            </Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              // onPress={() => debouncedHandleUpdate(service)} 
              onPress={() => openUpdateModal(service.serviceId)}
              style={styles.headerButton}>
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
      </LinearGradient> */}

      <AppProfileScreenHeader
        title={currentServiceData?.serviceName || ''}
        subtitle={currentServiceData?.serviceCategoryName}
        renderRight={
          <>
            <TouchableOpacity onPress={() => openUpdateModal(service.serviceId)}>
              <Image
                source={require('../../assets/Icons/commonEdit.png')}
                style={{ height: 24, width: 24, tintColor: '#fff' }}
              />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => deleteServicePopUp(service)} style={{ marginLeft: responsiveWidth(4) }}>
              <Image
                source={require('../../assets/Icons/commonDelete.png')}
                style={{ height: 24, width: 24, tintColor: '#fff' }}
              />
            </TouchableOpacity>
          </>
        }
      />


      <View style={styles.cardContainer}>
        <View style={styles.cardRow}>
          <View style={styles.card}>
            <View style={styles.cardContent}>
              {/* <Text style={styles.cardLabel}>Service Income</Text> */}
              <Text style={styles.cardLabel}>Service Amount</Text>
              <Text style={styles.cardValue}>
                ₹ {formatToINR(String(currentServiceData?.currentServiceAmount || '0'))}
              </Text>

            </View>
          </View>
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>Customers Served</Text>
              <Text style={styles.cardValue}>
                {currentServiceData?.customerCount || 0}
              </Text>
            </View>
          </View>
        </View>
        <View style={styles.cardRow}>
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>Service Income</Text>
              <Text style={styles.cardValue}>
                {/* {currentServiceData?.customerCount || 0} */}
                {formatToINR(currentServiceData?.totalIncomeFromService || '0')}
              </Text>
            </View>
          </View>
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
            Customers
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

      {isLoading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#7D3C98" />
          <Text style={styles.loadingText}>
            Loading {selectedTab === 'Customer' ? 'customers' : 'service employees'}...
          </Text>
        </View>
      ) : (
        <FlatList
          data={selectedTab === 'Customer' ? customerList : combinedEmployees}
          // extraData={[selectedTab, customerList, serviceProviderEmployees]}
          extraData={selectedTab}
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
            if (!item) return null;

            if (selectedTab === 'Customer') {
              const customer = item as CustomerItem;
              console.log('Rendering customer:', customer.clientName, 'Status:', customer.clientStatus); // ✅ Debug

              return (
                <TouchableOpacity
                  style={styles.listItem}
                  // onPress={() => {
                  //   navigation.navigate('CustomerProfile', {
                  //     client: {
                  //       ...customer,
                  //       customerId,
                  //       salonId: idSalon,
                  //     },
                  //   });
                  // }}
                  // onPress={() => {
                  //   if (!customer?.clientId) {
                  //     ToastAndroid.show(`This customer doesn't exist`, ToastAndroid.SHORT);
                  //     return;
                  //   }

                  //   navigation.navigate('CustomerProfile', {
                  //     client: {
                  //       ...customer,
                  //       customerId,
                  //       salonId: idSalon,
                  //     },

                  //   });
                  // }}

                  onPress={() => handleCustomerPress(customer)}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                    {/* Left side: Avatar + Name + Phone */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                      <View style={styles.avatarContainer}>
                        <Image
                          source={
                            customer?.clientGender?.toLowerCase() === 'male'
                              ? require('../../assets/Icons/maleAvatar.png')
                              : customer?.clientGender?.toLowerCase() === 'female'
                                ? require('../../assets/Icons/femaleAvatar.png')
                                : require('../../assets/Icons/userAvatar.png')
                          }
                          style={styles.avatar}
                        />
                      </View>
                      <View style={styles.listItemContent}>
                        <Text style={styles.listItemName}>
                          {(customer?.clientName || customer?.name || 'Unknown Customer')
                            .replace(/^./, str => str.toUpperCase())}
                        </Text>
                        <Text style={styles.listItemSubtext}>
                          {/* {(customer?.clientStatus && customer.clientStatus.trim()) || customer?.clientStatus} */}
                          {customer?.clientStatus
                            ? capitalizeFirstLetter(customer.clientStatus.trim())
                            : ''}
                        </Text>
                      </View>
                    </View>

                    {/* Right side: Edit icon */}
                    <Image
                      source={require('../../assets/Icons/arrowleft.png')}
                      style={{ width: 25, height: 25, transform: [{ rotate: '180deg' }], marginRight: responsiveWidth(4) }}
                    />
                  </View>
                </TouchableOpacity>

              );
            }

            // Employee tab
            const employee = item as EmployeeItem;
            console.log('Rendering employee:', employee.employeeName, 'Status:', employee.employeeStatus); // ✅ Debug

            return (
              <TouchableOpacity
                style={styles.listItem}
                // onPress={() => {
                //   navigation.navigate('EmployeeProfile', {
                //     employeeId: employee.employeeId,
                //   });
                // }}
                onPress={async () => {
                  try {
                    const response = await getSingleEmployee(customerId, idSalon, employee.employeeId);
                    if (
                      response?.statuscode === 404 ||
                      !response?.data ||
                      Object.keys(response.data).length === 0
                      || response.data.employeeStatus?.toLowerCase() === 'deleted' ||
                      response.data.employeeStatus?.toLowerCase() === 'inactive'
                    ) {
                      ToastAndroid.show(`This employee doesn't exist`, ToastAndroid.SHORT);
                      return;
                    }

                    // Navigate only if data is found
                    navigation.navigate('EmployeeProfile', {
                      employeeId: response.data.employeeId,
                    });
                  } catch (error) {
                    console.error('Error fetching employee detail:', error);
                    ToastAndroid.show('Something went wrong', ToastAndroid.SHORT);
                  }
                }}

              >
                <View style={styles.avatarContainer}>
                  {/* <Image
                    source={
                      employee?.employeeGender?.toLowerCase() === 'male'
                        ? require('../../assets/Icons/maleAvatar.png')
                        : employee?.employeeGender?.toLowerCase() === 'female'
                          ? require('../../assets/Icons/femaleAvatar.png')
                          : require('../../assets/Icons/userAvatar.png')
                    }
                    style={styles.avatar}
                  /> */}
                  <Image
                    source={
                      employee?.employeeGender?.toLowerCase() === 'male'
                        ? require('../../assets/Icons/maleAvatar.png')
                        : employee?.employeeGender?.toLowerCase() === 'female'
                          ? require('../../assets/Icons/femaleAvatar.png')
                          : require('../../assets/Icons/userAvatar.png')
                    }
                    style={styles.avatar}
                  />

                </View>
                <View style={styles.listItemContent}>
                  {/* <Text style={styles.listItemName}>
                    {(employee?.employeeName || 'Unknown Employee').replace(/^./, str => str.toUpperCase())}
                  </Text> */}
                  <View style={{
                    // flexDirection: 'row',
                    // alignItems: 'center',
                    // gap: 15,
                  }}>
                    <Text style={styles.listItemName}>
                      {(employee?.employeeName || 'Unknown Employee').replace(/^./, str => str.toUpperCase())}
                    </Text>

                    {/* {employee?.employeeSpecialization ? (
                      <View style={styles.specializationTag}>
                        <Text style={styles.specializationText}>
                          Specialization: {employee.employeeSpecialization}
                        </Text>
                      </View>
                    ) : (
                      <Text style={styles.listItemSubtext}>Specialist</Text>
                    )} */}
                    {/* {employee?.isServiceProvider ? (
  <View style={styles.specializationTag}>
    <Text style={styles.specializationText}>
      Specialist
    </Text>
  </View>
) : null} */}


                  </View>

                  <Text style={styles.listItemSubtext}>
                    {/* Active   */}
                    {employee?.employeeStatus?.toLowerCase() === 'active'
                      ? 'Active'
                      : 'Inactive'}

                  </Text>
                </View>
                <Image
                  source={require('../../assets/Icons/arrowleft.png')}
                  style={{ width: 25, height: 25, transform: [{ rotate: '180deg' }], marginRight: responsiveWidth(4) }}
                />
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={() => {
            if (isLoading) {
              return (
                <View style={styles.loaderContainer}>
                  <ActivityIndicator size="large" color="#fff" />
                </View>
              );
            }
            const isCustomerEmpty = selectedTab === 'Customer' && customerList.length === 0;
            const isEmployeeEmpty = selectedTab === 'Employees' && serviceProviderEmployees.length === 0;

            if (isCustomerEmpty || isEmployeeEmpty) {
              return (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyText}>
                    {selectedTab === 'Customer'
                      ? 'No customers have used this service yet'
                      : 'No employees are assigned to this service'}
                  </Text>
                </View>
              );
            }
            return null;
          }}
          style={styles.list}
        />

      )}


      <Modal
        isVisible={deleteModalVisible}
        useNativeDriver={true}
        hideModalContentWhileAnimating={true}
      // onBackdropPress={() => setDeleteModalVisible(false)}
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
        // onBackdropPress={() => setUpdateModalVisible(false)}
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
        <View style={{ height: '90%', overflow: 'hidden', backgroundColor: 'fff' }}>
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

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            style={{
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
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{
                paddingHorizontal: responsiveWidth(3.5), // Restore modal padding
                paddingBottom: responsiveHeight(5),
                marginBottom: responsiveHeight(10),
                flexGrow: 1,
              }}
            >
              {/* Category Dropdown + Add Button */}
              <View style={{
                marginBottom: responsiveHeight(0)

              }}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  // marginLeft: responsiveWidth(2),
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1),
                }}>Service category *</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: responsiveHeight(1) }}>
                  {/* <Dropdown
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
                    containerStyle={{
                      borderRadius: responsiveWidth(3), backgroundColor: '#FFFFFF', marginTop: 2
                    }}
                    inputSearchStyle={{ color: 'black', fontSize: responsiveFontSize(2), borderRadius: responsiveWidth(3) }}
                    activeColor="#F4F6F8"
                    data={allCategory.map(category => ({
                      categoryId: category.serviceCategoryId,
                      categoryName: category.serviceCategoryName.charAt(0).toUpperCase() + category.serviceCategoryName.slice(1)
                    }))}
                    maxHeight={responsiveHeight(40)}
                    labelField="categoryName"
                    valueField="categoryId"
                    placeholder="Select service category"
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
                    renderItem={(item, selected) => ( // ye line me change kiya h
                      <View
                        style={{
                          paddingVertical: responsiveHeight(1), // ye line me change kiya h
                          paddingHorizontal: responsiveWidth(3), // ye line me change kiya h
                          borderRadius: responsiveWidth(2), // ye line me change kiya h
                          backgroundColor: selected ? '#E194D3' : 'transparent', // ye line me change kiya h
                        }}>
                        <Text
                          style={{
                            color: item.disabled ? '#888' : selected ? '#000' : '#000', // ye line me change kiya h
                            fontSize: responsiveFontSize(1.7), // ye line me change kiya h
                            paddingVertical: responsiveHeight(0.5), // ye line me change kiya h
                            paddingLeft: responsiveWidth(2), // ye line me change kiya h
                          }}>
                          {item.categoryName}
                        </Text>
                      </View>
                    )}
                  /> */}

                  <DropdownComponentUI 
                    data={
                      allCategory.map(category => ({
                        categoryId: category.serviceCategoryId,
                        categoryName:  category.serviceCategoryName.charAt(0).toUpperCase() +
                        category.serviceCategoryName.slice(1),
                      }))
                    }
                    value={updateServiceFormData.serviceCategoryId}
                    placeholder="Select service category"
                    searchPlaceholder="Search category"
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
                    widthPercent={70} // or adjust as needed
                    labelField="categoryName"
                    valueField="categoryId"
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
                  <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), }}>
                    {vailidationErrors.serviceCategoryId}
                  </Text>
                )}
              </View>

              {/* Service Name */}
              <View style={{ marginBottom: responsiveHeight(0) }}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1),
                }}>Service name *</Text>
                <TextInput
                  style={[
                    {
                      backgroundColor: '#f5f5f5',
                      borderRadius: responsiveWidth(3),
                      paddingHorizontal: responsiveWidth(4),
                      height: responsiveHeight(6),
                      marginBottom: responsiveHeight(1),
                      fontSize: responsiveFontSize(1.7),
                      borderWidth: 1,
                      borderColor: vailidationErrors.serviceName ? 'red' : '#f5f5f5',
                      color: '#000'
                    }
                  ]}
                  placeholder="Enter service name"
                  placeholderTextColor={'grey'}
                  value={updateServiceFormData.serviceName}
                  // onChangeText={text => {
                  //   if (text.length <= 30) {
                  //     handleUpdateInputChange('serviceName', text);
                  //     // Clear validation error if text is valid
                  //     if (text.length <= 30) {
                  //       setVailidationErrors(prev => ({
                  //         ...prev,
                  //         serviceName: ''
                  //       }));
                  //     }
                  //   }
                  // }}
                  // maxLength={30}
                  onChangeText={text => {
                    handleUpdateInputChange('serviceName', text);
                    if (text.trim().length > 100) {
                      setVailidationErrors(prev => ({
                        ...prev,
                        serviceName: "Service name can't exceed 100 characters",
                      }));
                    } else {
                      setVailidationErrors(prev => ({
                        ...prev,
                        serviceName: '',
                      }));
                    }
                  }}
                />
                {vailidationErrors.serviceName && (
                  <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), }}>
                    {vailidationErrors.serviceName}
                  </Text>
                )}

              </View>

              {/* Service amount */}
              {/* <View style={{ marginBottom: responsiveHeight(0) }}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  marginLeft: responsiveWidth(2),
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1),
                }}>Service amount *</Text>
                <TextInput
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: responsiveHeight(1),
                    fontSize: responsiveFontSize(1.7),
                    borderWidth: 0,
                    borderColor: vailidationErrors.serviceAmount ? 'red' : '#f5f5f5',
                    color: '#000',
                  }}
                  placeholder="Enter service amount"
                  keyboardType="decimal-pad" // ✅ use decimal-pad for mobile decimal input
                  placeholderTextColor={'grey'}
                  value={formatToINR(updateServiceFormData.serviceAmount)}
                  // onChangeText={text => {
                  //   const rawValue = text.replace(/[^0-9]/g, '');
                  //   handleUpdateInputChange('serviceAmount', rawValue); // Save raw for API
                  //   setVailidationErrors(prev => ({
                  //     ...prev,
                  //     serviceAmount: '',
                  //   }));
                  // }}
                  onChangeText={text => {
                    // ✅ Allow only digits and one optional decimal point
                    const formatted = text.replace(/[^0-9.]/g, '');
                
                    // ✅ Prevent multiple dots
                    const clean = formatted.split('.').length > 2
                      ? formatted.substring(0, formatted.lastIndexOf('.'))
                      : formatted;
                
                    // handleUpdateInputChange('serviceAmount', clean); // ✅ Save raw value (including decimal)
                    handleUpdateInputChange('serviceAmount', clean.toString());
                    
                    setVailidationErrors(prev => ({
                      ...prev,
                      serviceAmount: '',
                    }));
                  }}
                />
              </View> */}
              <View style={{ marginBottom: responsiveHeight(0) }}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1),
                }}>
                  Service amount *
                </Text>

                <TextInput
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: responsiveHeight(1),
                    fontSize: responsiveFontSize(1.7),
                    borderWidth: 1,
                    borderColor: vailidationErrors.serviceAmount ? 'red' : '#f5f5f5',
                    color: '#000',
                  }}
                  placeholder="Enter service amount"
                  placeholderTextColor="#888"
                  keyboardType="decimal-pad"
                  value={updateServiceFormData.serviceAmount}
                  // onChangeText={text => {
                  //   let formatted = text.replace(/[^0-9.]/g, '');

                  //   const dotCount = (formatted.match(/\./g) || []).length;
                  //   if (dotCount > 1) {
                  //     formatted = formatted.substring(0, formatted.lastIndexOf('.'));
                  //   }

                  //   const parts = formatted.split('.');
                  //   let integerPart = parts[0];
                  //   let decimalPart = parts[1] || '';

                  //   const totalDigits = integerPart.length + decimalPart.length;
                  //   if (totalDigits > 15) {
                  //     const allowedDecimalLength = Math.max(0, 15 - integerPart.length);
                  //     decimalPart = decimalPart.slice(0, allowedDecimalLength);
                  //     integerPart = integerPart.slice(0, 15 - decimalPart.length);
                  //   }

                  //   decimalPart = decimalPart.slice(0, 2);

                  //   const clean = decimalPart.length > 0 ? `${integerPart}.${decimalPart}` : integerPart;

                  //   handleUpdateInputChange('serviceAmount', clean);

                  //   setVailidationErrors(prev => ({
                  //     ...prev,
                  //     serviceAmount: '',
                  //   }));
                  // }}
                  onChangeText={text => {
                    const clean = sanitizeAmountInput(text);

                    handleUpdateInputChange('serviceAmount', clean);

                    setVailidationErrors(prev => ({
                      ...prev,
                      serviceAmount: '',
                    }));
                  }}

                />


                {vailidationErrors.serviceAmount ? (
                  <Text style={{ color: 'red', marginBottom: responsiveHeight(1), fontSize: responsiveFontSize(1.4) }}>
                    {vailidationErrors.serviceAmount}
                  </Text>
                ) : null}
              </View>



              {/* Service processing time / Service duration */}
              <View style={{ marginBottom: responsiveHeight(0.5) }}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1),
                }}>Service duration</Text>
                <TouchableOpacity
                  // onPress={() => setShowUpdateTimeModal(true)} // ⬅️ make sure this state exists
                  onPress={() => {
                    const totalMinutes = parseInt(updateServiceFormData.avgProcessingTime || '0');
                    const hrs = Math.floor(totalMinutes / 60);
                    const mins = totalMinutes % 60;

                    setSelectedHours(hrs);
                    setSelectedMinutes(mins);
                    setSelectedSeconds(0); // optional default
                    setShowUpdateTimeModal(true);
                  }}
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: vailidationErrors.avgProcessingTime ? responsiveHeight(0.5) : responsiveHeight(1),
                    borderColor: vailidationErrors.avgProcessingTime ? 'red' : '#f5f5f5',
                    borderWidth: 1,
                  }}
                >
                  <Text
                    style={{
                      fontSize: responsiveFontSize(1.7),
                      color: updateServiceFormData.avgProcessingTime ? '#000' : '#888',
                    }}
                  >
                    {updateServiceFormData.avgProcessingTime
                      ? formatProcessingTime(updateServiceFormData.avgProcessingTime)
                      : 'Select service duration'}
                  </Text>
                  <Ionicons name="time-outline" size={18} color="#888" style={{ marginLeft: 10 }} />
                  {/* <Image
                                                    source={require('../../assets/Icons/clock.png')}
                                                    style={styles.timeIcon}
                                                  /> */}
                </TouchableOpacity>


                <Modal visible={showUpdateTimeModal} transparent animationType="slide" style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)', margin: 0, alignItems: 'center', paddingBottom: 0 }}>

                  <View style={{
                    backgroundColor: '#fff',
                    marginTop: responsiveHeight(81),
                    width: responsiveWidth(92),
                    borderTopLeftRadius: responsiveWidth(5),
                    borderTopRightRadius: responsiveWidth(5),
                    paddingBottom: responsiveHeight(-1),
                    marginBottom: responsiveHeight(-1),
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

                    <View style={{ paddingHorizontal: responsiveWidth(5), paddingTop: responsiveHeight(2), paddingBottom: responsiveHeight(1) }}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center', marginBottom: responsiveHeight(2) }}>
                        <Text style={{
                          color: '#666',
                          fontSize: responsiveFontSize(1.8),
                          fontWeight: '500',
                          width: 100,
                          textAlign: 'center'
                        }}>Hours</Text>
                        <Text style={{
                          color: '#666',
                          fontSize: responsiveFontSize(1.8),
                          fontWeight: '500',
                          width: 100,
                          textAlign: 'center'
                        }}>Minutes</Text>
                        {/* <Text style={{
                            color: '#666',
                            fontSize: responsiveFontSize(1.8),
                            fontWeight: '500',
                            width: 100,
                            textAlign: 'center'
                          }}>Seconds</Text> */}
                      </View>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center' }}>
                        <WheelPicker
                          selectedItem={selectedHours}
                          data={hourItems}
                          onItemSelected={index => setSelectedHours(index)}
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
                          /> */}
                      </View>

                      {/* Buttons Row */}

                    </View>
                  </View>
                  <View style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingHorizontal: responsiveWidth(-0.7), // Reduced padding
                    paddingBottom: responsiveHeight(-1),
                    marginHorizontal: responsiveWidth(4),

                    // borderTopWidth: 1,

                    backgroundColor: '#fff',
                    gap: 4,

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
                        marginRight: -6,
                        marginBottom: responsiveHeight(1),
                      }}
                      onPress={() => setShowUpdateTimeModal(false)}
                    >
                      <Text style={{ color: '#888282', fontWeight: '700', fontSize: responsiveFontSize(2) }}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={{ flex: 1, height: responsiveHeight(6), borderRadius: 10, overflow: 'hidden', marginHorizontal: responsiveWidth(4), marginBottom: responsiveHeight(1), }}
                      // onPress={() => {
                      //   // const totalMinutes = selectedHours * 60 + selectedMinutes + (selectedSeconds >= 30 ? 1 : 0);
                      //   // handleInputChange('avgProcessingTime', totalMinutes.toString());
                      //   const totalSeconds = selectedHours * 3600 + selectedMinutes * 60 + selectedSeconds;
                      //   handleInputChange('avgProcessingTime', totalSeconds.toString());
                      //   setShowUpdateTimeModal(false);
                      //   setVailidationErrors(prev => ({ ...prev, avgProcessingTime: '' }));

                      // }}
                      onPress={() => {
                        const totalMinutes = selectedHours * 60 + selectedMinutes;
                        handleInputChange('avgProcessingTime', totalMinutes.toString());
                        setShowUpdateTimeModal(false);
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


                {/* <Text style={{ color: '#888', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), }}>
                  Service duration is calculated in minutes.
                </Text> */}
              </View>


              {/* Repetition interval */}
              <View style={{ marginBottom: responsiveHeight(1), display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', }}>
                <Text style={{ fontSize: responsiveFontSize(1.7), color: 'grey', marginBottom: responsiveHeight(0), }}>
                  {/* Do you want to repeat this service? */}
                  Would you like to repeat this service?
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: responsiveHeight(0), }}>
                  <TouchableOpacity
                    onPress={() => setRepeatService('yes')}
                    style={{
                      marginRight: responsiveWidth(5),
                      flexDirection: 'row',
                      alignItems: 'center',
                    }}
                  >
                    <View style={{
                      height: 12, width: 12, borderRadius: 12,
                      borderWidth: 1, borderColor: '#7E57C2',
                      alignItems: 'center', justifyContent: 'center',
                      marginRight: 5,
                    }}>
                      {/* {repeatService === 'yes' && (
                        <View style={{
                          height: 8, width: 8, borderRadius: 6,
                          backgroundColor: '#7E57C2',
                        }} />
                      )} */}
                      {repeatService === 'yes' && updateServiceFormData.repetitionCount !== '' && updateServiceFormData.repetitionCount !== '0' && (
                        <View style={{
                          height: 8, width: 8, borderRadius: 6,
                          backgroundColor: '#7E57C2',
                        }} />
                      )}
                    </View>
                    <Text style={{ fontSize: responsiveFontSize(1.6), color: '#000' }}>Yes</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => {
                      setRepeatService('no');
                      handleUpdateInputChange('repetitionIntervalDays', '');
                    }}
                    style={{ flexDirection: 'row', alignItems: 'center' }}
                  >
                    <View style={{
                      height: 12, width: 12, borderRadius: 12,
                      borderWidth: 1, borderColor: '#7E57C2',
                      alignItems: 'center', justifyContent: 'center',
                      marginRight: 5,
                    }}>
                      {/* {repeatService === 'no' && (
                        <View style={{
                          height: 8, width: 8, borderRadius: 6,
                          backgroundColor: '#7E57C2',
                        }} />
                      )} */}
                      {(repeatService === 'no' || updateServiceFormData.repetitionCount === '' || updateServiceFormData.repetitionCount === '0') && (
                        <View style={{
                          height: 8, width: 8, borderRadius: 6,
                          backgroundColor: '#7E57C2',
                        }} />
                      )}
                    </View>
                    <Text style={{ fontSize: responsiveFontSize(1.6), color: '#000' }}>No</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Repetition Interval Input */}
              {repeatService === 'yes' && (
                <View>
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
                    style={[styles.input, {
                      borderColor: vailidationErrors.repetitionCount ? 'red' : '#f5f5f5',
                      backgroundColor: '#f5f5f5',
                      marginTop: responsiveHeight(0),
                      fontSize: responsiveFontSize(1.7),
                    }]}
                    placeholder="Enter service repeat count"
                    keyboardType="numeric"
                    placeholderTextColor={'grey'}
                    // value={updateServiceFormData.repetitionIntervalDays || ''}
                    value={updateServiceFormData.repetitionCount}
                    onChangeText={text => {
                      const numericValue = text.replace(/[^0-9]/g, '');
                      handleUpdateInputChange('repetitionCount', numericValue);

                      // ✅ Clear validation error on change
                      if (vailidationErrors.repetitionCount) {
                        setVailidationErrors(prev => ({
                          ...prev,
                          repetitionCount: '',
                        }));
                      }
                    }}
                  />
                  {vailidationErrors.repetitionCount && (
                    <Text style={{
                      color: 'red',
                      fontSize: responsiveFontSize(1.4),
                      marginTop: responsiveHeight(0),
                      marginBottom: responsiveHeight(0.5),
                    }}>
                      {vailidationErrors.repetitionCount}
                    </Text>
                  )}
                  <Text style={{
                    color: '#666',
                    fontSize: responsiveFontSize(1.6),
                    fontWeight: '500',
                    marginTop: responsiveHeight(1),
                    marginBottom: responsiveHeight(1),
                  }}>
                    {/* Repetition Interval */}
                    Repeat interval (in days)
                  </Text>
                  <TextInput
                    style={[styles.input, {
                      borderColor: vailidationErrors.repetitionIntervalDays ? 'red' : '#f5f5f5',
                      backgroundColor: '#f5f5f5',
                      marginTop: responsiveHeight(0),
                      fontSize: responsiveFontSize(1.7),
                    }]}
                    placeholder="Enter number of days (e.g., 15, 30, 45)"
                    keyboardType="numeric"
                    placeholderTextColor={'grey'}
                    // value={updateServiceFormData.repetitionIntervalDays || ''}
                    value={updateServiceFormData.repetitionIntervalDays}

                    // onChangeText={text => {
                    //   const numericValue = text.replace(/[^0-9]/g, '');
                    //   handleUpdateInputChange('repetitionIntervalDays', numericValue);
                    // }}
                    onChangeText={text => {
                      const numericValue = text.replace(/[^0-9]/g, '');
                      handleUpdateInputChange('repetitionIntervalDays', numericValue);

                      // ✅ Clear validation error on change
                      if (vailidationErrors.repetitionIntervalDays) {
                        setVailidationErrors(prev => ({
                          ...prev,
                          repetitionIntervalDays: '',
                        }));
                      }
                    }}
                  />
                  <Text style={{
                    color: '#888',
                    fontSize: responsiveFontSize(1.4),
                    marginBottom: responsiveHeight(0.5),
                  }}>
                    Repetition interval should be between 1 to 90 days.
                  </Text>
                  {/* ✅ Show validation error message */}
                  {vailidationErrors.repetitionIntervalDays && (
                    <Text style={{
                      color: 'red',
                      fontSize: responsiveFontSize(1.4),
                      marginTop: responsiveHeight(0.5),
                      marginBottom: responsiveHeight(0.5),
                    }}>
                      {vailidationErrors.repetitionIntervalDays}
                    </Text>
                  )}
                </View>
              )}


              {/* Select employees dropdown */}
              <View style={{ marginBottom: responsiveHeight(0) }}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1),
                }}>
                  Select employees
                </Text>

                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  {employeeList.length === 0 ? (
                    <View style={{
                      backgroundColor: '#f5f5f5',
                      borderRadius: responsiveWidth(3),
                      paddingHorizontal: responsiveWidth(4),
                      height: responsiveHeight(6),
                      width: '83%',
                      justifyContent: 'center',
                      marginBottom: responsiveHeight(1)
                    }}>
                      <Text style={{ color: '#888', fontSize: responsiveFontSize(1.7) }}>
                        No employees found.
                      </Text>
                    </View>
                  ) : (
                    <View style={{ flexDirection: 'row', alignItems: 'center', width: '83%' }}>
                      <View style={{ flex: 1 }}>
                        {/* <Dropdown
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
                            // fontSize: responsiveFontSize(1.7),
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
                            borderColor: vailidationErrors.selectemployees ? 'red' : '#f5f5f5',
                          }}
                          inputSearchStyle={{
                            color: 'black',
                            fontSize: responsiveFontSize(2),
                            borderRadius: responsiveWidth(3),
                          }}
                          data={employeeList.map(emp => ({
                            label: emp.employeeName,
                            value: emp.employeeId,
                          }))}
                          maxHeight={180}
                          labelField="label"
                          valueField="value"
                          search
                          searchPlaceholder="Search employee"
                          value={null} // Or any non-null dummy value
                          onChange={item => {
                            if (item) {
                              const currentSelected = updateServiceFormData.serviceProviderEmployees || [];
                              const isAlreadySelected = currentSelected.includes(item.value);

                              const newSelected = isAlreadySelected
                                ? currentSelected.filter(id => id !== item.value)
                                : [...currentSelected, item.value];

                              handleUpdateInputChange('serviceProviderEmployees', newSelected);

                              setVailidationErrors(prev => ({
                                ...prev,
                                selectemployees: '',
                              }));
                            }
                          }}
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
                              }}
                            >
                              {updateServiceFormData.serviceProviderEmployees?.length > 0 ? (
                                employeeList
                                  .filter(emp =>
                                    updateServiceFormData.serviceProviderEmployees.includes(emp.employeeId)
                                  )
                                  .map(emp => (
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
                                        color: '#000',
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
                                  Select employees
                                </Text>
                              )}
                            </ScrollView>
                          )}
                          iconStyle={{
                            tintColor: '#6643b5',
                            marginLeft: responsiveWidth(-5),
                            backgroundColor: '#f5f5f5',
                            width: responsiveWidth(7)
                          }}
                          activeColor="#E194D3"
                          itemContainerStyle={{
                            borderRadius: responsiveWidth(2),
                            marginHorizontal: responsiveWidth(1),
                            marginVertical: responsiveHeight(0.2),
                            overflow: 'hidden',
                          }}
                          renderItem={(item) => {
                            const isSelected = updateServiceFormData.serviceProviderEmployees?.includes(item.value);
                            return (
                              <View style={{
                                paddingVertical: responsiveHeight(1),
                                paddingHorizontal: responsiveWidth(3),
                                borderRadius: responsiveWidth(2),
                                backgroundColor: isSelected ? '#E194D3' : 'transparent',
                              }}>
                                <Text style={{
                                  color: '#000',
                                  fontSize: responsiveFontSize(1.8),
                                  paddingVertical: responsiveHeight(0.5),
                                  paddingLeft: responsiveWidth(2),
                                }}>
                                  {item.label}
                                </Text>
                              </View>
                            );
                          }}
                          placeholder="Select employees"
                          selectedTextProps={{
                            numberOfLines: 1,
                            ellipsizeMode: 'tail',
                          }}
                        /> */}

                        <Dropdown
                          key={updateDropdownKey} // ✅ Add this key for force re-render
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
                            // backgroundColor: 'red',
                            // marginLeft: responsiveWidth(-54)
                          }}
                          selectedTextStyle={{
                            color: '#000',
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
                            borderColor: vailidationErrors.selectemployees ? 'red' : '#f5f5f5',
                          }}
                          inputSearchStyle={{
                            color: 'black',
                            fontSize: responsiveFontSize(2),
                            borderRadius: responsiveWidth(3),
                          }}
                          data={employeeList.map(emp => ({
                            label: emp.employeeName,
                            value: emp.employeeId,
                          }))}
                          maxHeight={180}
                          labelField="label"
                          valueField="value"
                          search
                          searchPlaceholder="Search employee"
                          // value={updateServiceFormData.serviceProviderEmployees?.length > 0 ? 
                          //   employeeList
                          //     .filter(emp => updateServiceFormData.serviceProviderEmployees.includes(emp.employeeId))
                          //     .map(emp => emp.employeeName)
                          //     .join(', ') 
                          //   : null}
                          value={null}
                          onChange={item => {
                            if (item) {
                              const currentSelected = updateServiceFormData.serviceProviderEmployees || [];
                              const isAlreadySelected = currentSelected.includes(item.value);

                              const newSelected = isAlreadySelected
                                ? currentSelected.filter(id => id !== item.value)
                                : [...currentSelected, item.value];

                              handleUpdateInputChange('serviceProviderEmployees', newSelected);

                              setVailidationErrors(prev => ({
                                ...prev,
                                selectemployees: '',
                              }));
                            }
                          }}
                          // Custom render function for the dropdown field content
                          renderItem={(item) => {
                            const isSelected = updateServiceFormData.serviceProviderEmployees?.includes(item.value);
                            return (
                              <View style={{
                                paddingVertical: responsiveHeight(1),
                                paddingHorizontal: responsiveWidth(3),
                                borderRadius: responsiveWidth(2),
                                backgroundColor: isSelected ? '#E194D3' : 'transparent',
                              }}>
                                <Text style={{
                                  color: '#000',
                                  fontSize: responsiveFontSize(1.8),
                                  paddingVertical: responsiveHeight(0.5),
                                  paddingLeft: responsiveWidth(2),
                                }}>
                                  {item.label}
                                </Text>
                              </View>
                            );
                          }}
                          // Chips display using renderLeftIcon instead of renderField
                          // renderLeftIcon={() => {
                          //   const selected = updateServiceFormData.serviceProviderEmployees || [];
                          //   const selectedEmps = employeeList.filter(emp => selected.includes(emp.employeeId));

                          //   return (
                          //     <ScrollView
                          //       horizontal
                          //       showsHorizontalScrollIndicator={false}
                          //       style={{
                          //         flex: 1,
                          //         maxWidth: responsiveWidth(60),
                          //       }}
                          //       contentContainerStyle={{
                          //         alignItems: 'center',
                          //         paddingRight: responsiveWidth(2),
                          //         paddingLeft: responsiveWidth(2),
                          //       }}
                          //     >
                          //       {selectedEmps.length === 0 ? (
                          //         <Text
                          //           style={{
                          //             color: '#888',
                          //             fontSize: responsiveFontSize(1.7),
                          //           }}
                          //         >
                          //           Select employees
                          //         </Text>
                          //       ) : (
                          //         selectedEmps.map(emp => (
                          //           <TouchableOpacity
                          //             key={emp.employeeId}
                          //             onPress={() => {
                          //               const newSelected = selected.filter(id => id !== emp.employeeId);
                          //               handleUpdateInputChange('serviceProviderEmployees', newSelected);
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
                          //             }}
                          //           >
                          //             <Text
                          //               style={{
                          //                 color: '#000',
                          //                 fontSize: responsiveFontSize(1.6),
                          //                 marginRight: responsiveWidth(1),
                          //                 flexShrink: 1,
                          //               }}
                          //               numberOfLines={1}
                          //             >
                          //               {emp.employeeName}
                          //             </Text>
                          //             <Text
                          //               style={{
                          //                 color: '#000',
                          //                 fontSize: responsiveFontSize(1.8),
                          //                 fontWeight: 'bold',
                          //                 marginLeft: responsiveWidth(1),
                          //               }}
                          //             >
                          //               ×
                          //             </Text>
                          //           </TouchableOpacity>
                          //         ))
                          //       )}
                          //     </ScrollView>
                          //   );
                          // }}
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
                              {updateServiceFormData.serviceProviderEmployees?.length > 0 ? (
                                // ✅ Show selected employees as chips
                                (() => {
                                  const selectedEmployees = employeeList.filter(emp =>
                                    updateServiceFormData.serviceProviderEmployees.includes(emp.employeeId)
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
                            width: responsiveWidth(7)
                          }}
                          activeColor="#E194D3"
                          itemContainerStyle={{
                            borderRadius: responsiveWidth(2),
                            marginHorizontal: responsiveWidth(1),
                            marginVertical: responsiveHeight(0.2),
                            overflow: 'hidden',
                          }}
                          placeholder=""
                          selectedTextProps={{
                            numberOfLines: 1,
                            ellipsizeMode: 'tail',
                          }}
                        />
                      </View>
                    </View>
                  )}

                  {/* ➕ Add Button */}
                  <TouchableOpacity
                    onPress={() => setShowEmployeeModal(true)}
                    style={{
                      marginLeft: responsiveWidth(2),
                      marginTop: responsiveHeight(-1),
                      borderRadius: responsiveWidth(2),
                      width: responsiveHeight(6),
                      height: responsiveHeight(6),
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                  >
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

                <Text style={{
                  color: '#888',
                  fontSize: responsiveFontSize(1.4),
                  marginBottom: responsiveHeight(1),
                }}>
                  Select the employees who will be delivering this service.
                </Text>

                {/* 👤 Employee Modal */}
                <EmployeeFormModal
                  visible={showEmployeeModal}
                  setVisible={setShowEmployeeModal}
                  onClose={() => {
                    setShowEmployeeModal(false);
                    setUpdateDropdownKey(prev => prev + 1);
                  }}
                  onSubmit={async (newEmployee) => {
                    try {
                      const updatedList = [...employeeList, newEmployee];
                      setEmployeeList(updatedList);

                      // Auto-select the newly created employee
                      handleUpdateInputChange('serviceProviderEmployees', [
                        ...(updateServiceFormData.serviceProviderEmployees || []),
                        newEmployee.employeeId,
                      ]);

                      setShowEmployeeModal(false);

                      // Optional: re-fetch from backend
                      await fetchEmployees();
                    } catch (error) {
                      console.error('Error adding new employee:', error);
                    }
                  }}
                />
              </View>


              {/* Service commission */}
              <View style={{ marginBottom: responsiveHeight(0) }}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1),
                }}>Service commission</Text>
                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  backgroundColor: '#f5f5f5',
                  borderRadius: responsiveWidth(3),
                  paddingHorizontal: responsiveWidth(4),
                  height: responsiveHeight(6),
                  // borderWidth: 1,
                  // borderColor: vailidationErrors.defaultServiceCommission ? 'red' : '#f5f5f5',
                }}>
                  <TextInput
                    style={{
                      flex: 1,
                      fontSize: responsiveFontSize(1.7),
                      color: '#000',
                    }}
                    placeholder="Enter service commission"
                    keyboardType="numeric"
                    placeholderTextColor={'grey'}
                    value={updateServiceFormData.defaultServiceCommission}
                    // onChangeText={handleCommissionChange}
                    onChangeText={(text) => {
                      // ✅ Remove any decimal points and allow only numbers
                      const numericValue = text.replace(/[^0-9]/g, '');
                      handleCommissionChange(numericValue);
                    }}
                  />
                  {/* % Icon */}
                  {updateServiceFormData.defaultServiceCommission !== '' && (
                    <Text style={{ fontSize: responsiveFontSize(1.7), color: '#000' }}>%</Text>
                  )}

                </View>

                <Text style={{ color: '#888', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginTop: responsiveHeight(1) }}>
                  Service commission should be given in percentage.
                </Text>


                {vailidationErrors.defaultServiceCommission && (
                  <Text style={{
                    color: 'red',
                    fontSize: responsiveFontSize(1.4),
                    marginBottom: responsiveHeight(1),
                  }}>
                    {vailidationErrors.defaultServiceCommission}
                  </Text>
                )}
              </View>


            </ScrollView>
          </ScrollView>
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
              onPress={() => {
                setUpdateModalVisible(false);
                setVailidationErrors({});
                setRepeatService(originalUpdateServiceFormData?.repetitionIntervalDays ? 'yes' : 'no'); // ✅ Restore repeat selection
                if (originalUpdateServiceFormData) {
                  setUpdateServiceFormData(originalUpdateServiceFormData); // ✅ Restore original form data
                }
              }}
            >
              <Text style={{ color: '#888282', fontWeight: '700', fontSize: responsiveFontSize(2) }}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{ flex: 1, height: responsiveHeight(6), borderRadius: 10, overflow: 'hidden', marginHorizontal: responsiveWidth(2), }}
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

      </Modal>

      {/* Add Service Modal */}
      <Modal
        isVisible={isModalVisible}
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
                    placeholder="Service name"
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
                    }}
                    placeholder="Price"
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
                    placeholder="Service duration"
                    keyboardType="numeric"
                    placeholderTextColor={'grey'}
                    value={updateServiceFormData.avgProcessingTime}
                    onChangeText={text => {
                      const numericValue = text.replace(/[^0-9]/g, '');
                      handleUpdateInputChange('avgProcessingTime', numericValue);
                    }}
                  />
                  {/* <Text style={styles.helperText}>
                    Service duration time is calculated in hours.
                  </Text> */}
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
                      placeholder="Select employees"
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
        // onBackdropPress={toggle}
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
            <Text style={{
              color: '#666',
              fontSize: responsiveFontSize(1.6),
              fontWeight: '500',
              marginTop: responsiveHeight(1),
              marginBottom: responsiveHeight(1),
            }}>Service category *</Text>
            <TextInput
              style={{
                backgroundColor: '#f5f5f5',
                borderRadius: responsiveWidth(3),
                paddingHorizontal: responsiveWidth(4),
                height: responsiveHeight(6),
                marginHorizontal: responsiveWidth(-1),
                marginBottom: responsiveHeight(1),
                fontSize: responsiveFontSize(1.8),
                borderWidth: 0,
                color: '#000',
                borderColor: categoryNameError ? 'red' : '#f5f5f5',
              }}
              placeholder="Enter category name"
              placeholderTextColor={'grey'}
              value={categoryName}
              // maxLength={30}
              // onChangeText={text => {
              //   if (text.length <= 25) {
              //     setCategoryName(text);
              //     setCategoryNameError('');
              //   }
              // }}
              onChangeText={text => {
                setCategoryName(text);
                // Set error if length exceeds 25
                if (text.length > 50) {
                  setCategoryNameError("Category name can't exceed 50 characters");
                } else {
                  setCategoryNameError('');
                }
              }}
            />
            {categoryNameError ? (
              <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginTop: responsiveHeight(-1) }}>
                {categoryNameError}
              </Text>
            ) : null}
            {/* <Text style={{ color: '#888', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
              {categoryName?.length || 0}/25 characters
            </Text> */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: responsiveHeight(2), gap: 4, backgroundColor: '#fff', marginBottom: responsiveHeight(-1.4) }}>
              <TouchableOpacity
                style={{
                  backgroundColor: '#fff',
                  borderRadius: 10,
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
                style={{ flex: 1, height: responsiveHeight(6), borderRadius: 10, }}
                // onPress={async () => {
                //   if (!categoryName.trim()) {
                //     setCategoryNameError('This field is required');
                //     return;
                //   }
                //   // Check for duplicate
                //   const exists = allCategory.some(
                //     (cat: { serviceCategoryName: string }) => cat.serviceCategoryName.toLowerCase() === categoryName.trim().toLowerCase()
                //   );
                //   if (exists) {
                //     setCategoryNameError('This category already exists');
                //     return;
                //   }
                //   try {
                //     setIsAddingCategory(true); // ✅ show Adding...
                //     await createCategoryService(customerId, idSalon, {
                //       serviceCategoryName: categoryName.trim(),
                //     });
                //     Toast.show({
                //       text1: 'Category added successfully',
                //       type: 'success',
                //       position: 'bottom',
                //       visibilityTime: 3000,
                //       autoHide: true,
                //     });
                //     setCategoryName('');
                //     setCategoryNameError('');
                //     setAddModalVisible(false);
                //     // Refresh category list
                //     getCategory(customerId, idSalon);
                //   } catch (error) {
                //     setCategoryNameError('Failed to add category');
                //   } finally {
                //     setIsAddingCategory(false); // ✅ always stop loading
                //   }
                // }}
                onPress={async () => {
                  const trimmedName = categoryName.trim();

                  if (!trimmedName) {
                    setCategoryNameError('This field is required');
                    return;
                  }

                  if (trimmedName.length > 50) {
                    setCategoryNameError("Category name can't exceed 50 characters");
                    return;
                  }

                  const exists = allCategory.some(
                    (cat: { serviceCategoryName: string }) =>
                      cat.serviceCategoryName.toLowerCase() === trimmedName.toLowerCase()
                  );
                  if (exists) {
                    setCategoryNameError('This category already exists');
                    return;
                  }

                  try {
                    setIsAddingCategory(true);
                    await createCategoryService(customerId, idSalon, {
                      serviceCategoryName: trimmedName,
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
                    getCategory(customerId, idSalon);
                  } catch (error) {
                    setCategoryNameError('Failed to add category');
                  } finally {
                    setIsAddingCategory(false);
                  }
                }}

              >
                <LinearGradient
                  colors={['#273186', '#E194D3']}
                  start={{ x: 0.1, y: 0.1 }}
                  end={{ x: 1, y: 0.5 }}
                  style={{
                    borderRadius: 10,
                    height: responsiveHeight(6),
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ color: '#fff', fontWeight: '700', fontSize: responsiveFontSize(2) }}>
                    {isAddingCategory ? 'Adding...' : 'Add'}
                  </Text>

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
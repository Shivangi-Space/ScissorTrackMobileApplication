import React, { useContext, useEffect, useState, useMemo, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  TextInput,
  Platform,
  KeyboardAvoidingView,
  Alert,
  ActivityIndicator,
  TextStyle,
  ViewStyle,
  ImageStyle,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import axios, { AxiosError, AxiosResponse } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import * as yup from 'yup';
import { RootStackParamList } from '../../Navigation/AuthStack';
import { AuthContext } from '../Context/authContext';
import { Calendar } from 'react-native-calendars';
import {
  getSingleEmployee,
  deleteEmployee,
  getAllEmployeeList,
  UpdateEmployee,
  getAllEmployeeSkillsList,
  getAllServiceList
} from '../../Store/Api';
import DateTimePicker from '@react-native-community/datetimepicker';
import DateTimePickerModal from "react-native-modal-datetime-picker";
import Employee from './Employee';
import { get } from 'react-native/Libraries/TurboModule/TurboModuleRegistry';
import Modal from 'react-native-modal';
import Toast from 'react-native-toast-message';
import { Image as RNImage } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import moment from 'moment';
import * as ImagePicker from 'react-native-image-picker';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BASE_URL } from '../../config';
import LinearGradient from 'react-native-linear-gradient';


//To print
import RNPrint from 'react-native-print';
import FileViewer from 'react-native-file-viewer';
import RNFS from 'react-native-fs';
import CustomDatePicker from '../CustomDatePicker';
import { Dropdown } from 'react-native-element-dropdown';
import DocumentPicker from 'react-native-document-picker';
import { SlideInUp } from 'react-native-reanimated';
import Ionicons from 'react-native-vector-icons/Ionicons';

// import RNFetchBlob from 'react-native-blob-util';

// Add at the top of the file after imports
type EmployeeType = 'Full-time' | 'Freelance';
type DayOfWeek = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';
type TimeField = 'start' | 'end';

interface WorkingHourSlot {
  start: string;
  end: string;
  period: string;
}
interface ValidationErrors {
  employeeName?: string;
  employeeEmail?: string;
  employeeMobileNumber?: string;
  employeeJobRole?: string;
  employeeType?: string;
  salaryType?: string;
  fixedSalary?: string;
  commissionSalary?: string;
  hourlySalary?: string;
  employeeAddress?: string;
  employeeGender?: string;
  employeeDOB?: string;
  employeeJoiningDate?: string;
}


interface WorkingHours {
  Mon: WorkingHourSlot;
  Tue: WorkingHourSlot;
  Wed: WorkingHourSlot;
  Thu: WorkingHourSlot;
  Fri: WorkingHourSlot;
  Sat: WorkingHourSlot;
  Sun: WorkingHourSlot;
}

interface ActiveTimeField {
  day: DayOfWeek;
  field: TimeField;
}

interface Skill {
  _id: string;
  skillId: string;
  skillName: string;
}

interface Certificate {
  _id: string;
  certificateName: string;
  certificateURL: string;
}

interface ShiftTime {
  day: string;
  startTime: string;
  endTime: string;
  period: string;
}

interface Service {
  serviceId: string;
  serviceName: string;
  serviceAmount?: number;
}

interface Skill {
  skillId?: string; // skillId is optional for manual skills
  skillName: string;
}

interface EmployeeData {
  employeeId: string;
  employeeName: string;
  employeeEmail: string;
  employeeMobileNumber: string;
  employeeAddress: string;
  employeeGender: string;
  employeeJobRole: string;
  employeeDOB: string;
  employeeJoiningDate: string;
  employeeType: EmployeeType;
  employeeSkills: EmployeeSkill[];
  employeeCertificates: Certificate[];
  employeeShiftTime: ShiftTime[];
  employeeSalaryDetails: {
    type: string;
    salaryType: {
      fixedSalary: {
        fixedSalaryValue: string;
      };
      commissionSalary: {
        targetBased: string;
        services: Service[];
        commissionValue: string;
      };
      hourlySalary: {
        perHourSalary: string;
      };
    };
  };
}

// type EmployeeProfileRouteProp = RouteProp<
//   {
//     EmployeeProfile: {
//       employeeId: string;
//       refreshEmployeeList?: () => Promise<void>;
//     };
//   },
//   'EmployeeProfile'
// >;

type EmployeeProfileRouteProp = RouteProp<
  RootStackParamList,
  'EmployeeProfile'
>;

type EmployeeScreenNavigationProp = NativeStackNavigationProp<
  {
    Employee: {
      refresh?: boolean;
    };
    EmployeeProfile: {
      employeeId: string;
      refreshEmployeeList?: () => Promise<void>;
    };
  },
  'Employee'
>;

// Add at the top of the file after imports
interface RouteParams {
  employeeId: string;
  refreshEmployeeList?: () => Promise<void>;
}

// Add these type definitions at the top of the file
type ApiResponse<T> = {
  data: T;
  success: boolean;
  message?: string;
};

type EmployeeResponse = ApiResponse<EmployeeData>;

// Add error handling utility
const handleError = (error: unknown) => {
  const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
  Toast.show({
    type: 'error',
    text1: 'Error',
    text2: errorMessage,
    position: 'top',
  });
};

// Add these type definitions near the top of the file, after the imports
interface ValidationErrors {
  employeeName?: string;
  employeeEmail?: string;
  employeeMobileNumber?: string;
  employeeJobRole?: string;
  employeeType?: string;
  salaryType?: string;
  fixedSalary?: string;
  commissionSalary?: string;
  hourlySalary?: string;
  employeeAddress?: string;
  employeeGender?: string;
  employeeDOB?: string;
  employeeJoiningDate?: string;
}

// Add these type definitions at the top of the file
type GenderOption = 'Male' | 'Female' | 'Other';
type EmployeeTypeOption = 'Full Time' | 'Part Time' | 'Contract' | 'Temporary';
type SalaryTypeOption = 'Fixed' | 'Commission' | 'Hourly';

const genderData = [
  { label: 'Male', value: 'Male' },
  { label: 'Female', value: 'Female' },
  { label: 'Other', value: 'Other' }
];

const employeeTypeData = [
  { label: 'Full Time', value: 'Full-time' },
  { label: 'Freelance', value: 'Freelance' },
];

const salaryTypeData = [
  { label: 'Fixed', value: 'Fixed' },
  { label: 'Commission', value: 'Commission' },
  { label: 'Hourly', value: 'Hourly' }
];

// Add these type definitions near the top of the file, after the imports
type Styles = {
  container: ViewStyle;
  headerGradient: ViewStyle;
  headerContent: ViewStyle;
  backButton: ViewStyle;
  headerTitle: TextStyle;
  scrollContent: ViewStyle;
  profileCard: ViewStyle;
  profileInfo: ViewStyle;
  profileImage: ImageStyle;
  employeeName: TextStyle;
  employeeRole: TextStyle;
  detailsContainer: ViewStyle;
  sectionTitle: TextStyle;
  detailRow: ViewStyle;
  detailLabel: TextStyle;
  detailValue: TextStyle;
  skillsContainer: ViewStyle;
  skillsList: ViewStyle;
  skillChip: ViewStyle;
  skillText: TextStyle;
  certificatesContainer: ViewStyle;
  certificateCard: ViewStyle;
  certificateIcon: ImageStyle;
  certificateName: TextStyle;
  actionButtons: ViewStyle;
  editButton: ViewStyle;
  gradientButton: ViewStyle;
  buttonText: TextStyle;
  deleteButton: ViewStyle;
  deleteButtonText: TextStyle;
  modal: ViewStyle;
  modalContainer: ViewStyle;
  modalHeader: ViewStyle;
  modalTitle: TextStyle;
  modalContent: ViewStyle;
  modalScrollContent: ViewStyle;
  deleteModalContainer: ViewStyle;
  deleteModalTitle: TextStyle;
  certificateImage: ImageStyle;
  certificateType: TextStyle;
  noCertificatesText: TextStyle;
  loaderContainer: ViewStyle;
  deleteModalText: TextStyle;
  deleteModalButtons: ViewStyle;
  cancelButton: ViewStyle;
  cancelButtonText: TextStyle;
  confirmDeleteButton: ViewStyle;
  confirmDeleteText: TextStyle;
  noDataText: TextStyle;
  formSection: ViewStyle;
  formSectionTitle: TextStyle;
  inputContainer: ViewStyle;
  input: TextStyle;
  inputError: ViewStyle;
  errorText: TextStyle;
  dropdownContainer: ViewStyle;
  dropdown: ViewStyle;
  dropdownError: ViewStyle;
  skillsInputContainer: ViewStyle;
  skillsDropdown: ViewStyle;
  addSkillButton: ViewStyle;
  addSkillButtonText: TextStyle;
  addServiceButton: ViewStyle;
  addServiceButtonText: TextStyle;
  modalActionButtons: ViewStyle;
  cancelModalButton: ViewStyle;
  cancelModalButtonText: TextStyle;
  saveModalButton: ViewStyle;
  saveModalButtonText: TextStyle;
  sectionContainer: ViewStyle;
  skillTag: ViewStyle;
  removeSkillButton: ViewStyle;
  removeSkillText: TextStyle;
  certificateItem: ViewStyle;
  viewCertificateButton: ViewStyle;
  viewCertificateText: TextStyle;
  workingHoursButton: ViewStyle;
  workingHoursButtonText: TextStyle;
  addButton: ViewStyle;
  addButtonText: TextStyle;
  updateButton: ViewStyle;
  buttonContainer: ViewStyle;
  button: ViewStyle;
  avatarContainer: ViewStyle;
};

// Add these validation helper functions at the top of the file after imports
const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePhone = (phone: string): boolean => {
  const phoneRegex = /^\d{10}$/;
  return phoneRegex.test(phone);
};

const validateSalary = (value: string): boolean => {
  const salaryRegex = /^\d+(\.\d{1,2})?$/;
  return salaryRegex.test(value) && parseFloat(value) > 0;
};

// Add these types after the existing type definitions
interface ImagePickerResponse {
  didCancel?: boolean;
  errorCode?: string;
  errorMessage?: string;
  assets?: Array<{
    uri: string;
    type: string;
    fileName: string;
    fileSize: number;
  }>;
}

// Add this function before the EmployeeProfileScreen component
const uploadCertificate = async (fileUri: string, fileName: string, org: any): Promise<string> => {
  if (!org?.customerId || !org?.salonId) {
    throw new Error('Missing organization data');
  }

  try {
    const formData = new FormData();
    formData.append('file', {
      uri: Platform.OS === 'ios' ? fileUri.replace('file://', '') : fileUri,
      type: 'application/pdf',
      name: fileName,
    });

    const response = await axios.post(
      `${BASE_URL}/upload/certificate/${org.customerId}/${org.salonId}`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Accept': 'application/json',
        },
        timeout: 30000, // 30 second timeout
      }
    );

    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Failed to upload certificate');
    }

    return response.data.data.url;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.code === 'ECONNABORTED') {
        throw new Error('Upload timed out. Please try again.');
      }
      throw new Error(error.response?.data?.message || 'Failed to upload certificate');
    }
    throw error;
  }
};

const EmployeeProfileScreen = () => {
  const route = useRoute<EmployeeProfileRouteProp>();

  // Update how we access the employeeId from route params
  const employeeId = route.params?.employeeId;
  console.log('Route params:', route.params); // Add this to debug route params
  const navigation = useNavigation();

  const [org, setOrg]: any = useContext(AuthContext);

  const [isShowShiftTimeModalVisible, setIsShowShiftTimeModalVisible] =
    useState(false);

  const [employee, setEmployee] = useState<any>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [salonId, setSalonId] = useState<string | null>('');
  const [customerId, setCustomerId] = useState<string | null>('');
  const [certificates, setCertificates] = useState<any[]>([]);
  const [showJoiningDatePicker, setShowJoiningDatePicker] = useState(false);


  //Edit Certificate
  const [showAddCertificateModal, setShowAddCertificateModal] = useState(false);
  const [certificateName, setCertificateName] = useState('');
  const [certificateBase64, setCertificateBase64] = useState<string | null>(null);
  const [certificatePreview, setCertificatePreview] = useState<string | null>(null);
  const [date, setDate] = useState(new Date());
<<<<<<< HEAD
  
=======

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0

  // State declarations
  const [selectedSkills, setSelectedSkills] = useState<Skill[]>([]);
  const [newSkill, setNewSkill] = useState<string>('');
  const [isAdding, setIsAdding] = useState(false);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [isLoadingSkills, setIsLoadingSkills] = useState(false);
  const [showAddSkillModal, setShowAddSkillModal] = useState(false);
  const [isSkillsDropdownOpen, setIsSkillsDropdownOpen] = useState(false);
  const [modalValidationErrors, setModalValidationErrors] = useState({
    service: '',
    commission: '',
    target: ''
  });

  //Edit states
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  // const [editableData, setEditableData] = useState(employee || {});
  // const [editableData, setEditableData] = useState({
  //   ...employee,
  //   employeeSalaryDetails: {
  //     type: '',
  //     salaryType: {
  //       fixedSalary: { fixedSalaryValue: '' },
  //       commissionSalary: { 
  //         targetBased: 'No',
  //         services: [],
  //         commissionValue: ''
  //       }
  //     }
  //   }
  // });

  const [editableData, setEditableData] = useState({
    ...employee,
    employeeSalaryDetails: {
      type: '',
      salaryType: {
        fixedSalary: { fixedSalaryValue: '' },
        commissionSalary: {
          targetBased: 'No',
          services: [],
          commissionValue: ''
        },
        hourlySalary: { perHourSalary: '' }
      }
    }
  });
  const [validationErrors, setValidationErrors] = useState({
    employeeName: '',
    employeeEmail: '',
    employeeMobileNumber: '',
    employeeJobRole: '',
    employeeJoiningDate: '',
    employeeType: '',
  });

  const resetUpdateForm = () => {
    setEditableData({
      userCustomerId: '',
      customerId: customerId,
      salonId: idSalon,
      employeeName: '',
      employeeEmail: '',
      employeeGender: '',
      employeeMobileNumber: '',
      employeeAddress: '',
      employeeDOB: '',
      employeeJobRole: '',
      employeeJoiningDate: '',
      employeeShiftTime: [],
      employeeType: '',
      employeeSkills: [],
      employeeCertificates: [],
      employeeStatus: '',
      employeeSalaryDetails: {
        type: '',
        salaryType: {
          fixedSalary: { fixedSalaryValue: 0 },
          commissionSalary: {
            targetBased: 'No',
            services: [{ serviceId: '', commissionValue: 0, targetValue: 0 }],
          },
          hourlySalary: { perHourSalary: 0 },
        },
      },
    });
<<<<<<< HEAD
  
=======

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
    setSelectedSkills([]);
    setSelectedJoiningDate(null);
    setSelectedDOB(null);
    setSelectedDate(null);
    setCertificatePreview(null);
    setCertificateBase64(null);
    setValidationErrors({});
    setSalaryTypeData([]);
    setSelectedService(null);
    setSelectedServiceDetails(null);
    setWorkingHours({
      Mon: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
      Tue: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
      Wed: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
      Thu: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
      Fri: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
      Sat: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
      Sun: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
    });
  };

  const toggleUpdateForm = (open: boolean) => {
    setShowDatePicker(false);
    setCalendarVisible(false);
    setJoiningCalendarVisible(false);
<<<<<<< HEAD
  
    setIsEditModalVisible(open);
  
=======

    setIsEditModalVisible(open);

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
    if (open) {
      // When opening the modal, optionally reset or set editableData from employee info
      setEditableData({
        ...employee, // set with current employee data you want to edit
        employeeSalaryDetails: {
          type: '',
          salaryType: {
            fixedSalary: { fixedSalaryValue: 0 },
            commissionSalary: {
              targetBased: 'No',
              services: [{ serviceId: '', commissionValue: 0, targetValue: 0 }],
            },
            hourlySalary: { perHourSalary: 0 },
          },
        },
      });
<<<<<<< HEAD
  
=======

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
      setValidationErrors({
        employeeName: '',
        employeeEmail: '',
        employeeMobileNumber: '',
        employeeJobRole: '',
        employeeJoiningDate: '',
        employeeType: '',
      });
    }
  };
<<<<<<< HEAD
  
  
  
=======



>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0

  const [selectedDate, setSelectedDate] = useState(
    employee?.employeeJoiningDate || null,
  );
  const dropdownRef = useRef(null);
  const [isServiceModalVisible, setIsServiceModalVisible] = useState(false);
  const [serviceList, setServiceList] = useState<Array<{
    label: string;
    value: string;
    serviceAmount: number;
    serviceName: string;
  }>>([]);
  const [isLoadingServices, setIsLoadingServices] = useState(false);
  const [selectedService, setSelectedService] = useState<{
    serviceId: string;
    serviceName: string;
  } | null>(null);
  const [selectedServiceDetails, setSelectedServiceDetails] = useState<{
    serviceId: string;
    label: string;
    serviceAmount: number;
  } | null>(null);
  const [commissionValue, setCommissionValue] = useState('');
  const [targetValue, setTargetValue] = useState('');
  const [addedServices, setAddedServices] = useState([]);
  const [isDropdownVisible, setIsDropdownVisible] = useState(false);

  const [selectedDOB, setSelectedDOB] = useState(employee?.employeeDOB || null);
  const [selectedJoiningDate, setSelectedJoiningDate] = useState(null);
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [joiningCalendarVisible, setJoiningCalendarVisible] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [shiftTimeModalVisible, setShiftTimeModalVisible] = useState(false);
  const [isTimePickerVisible, setTimePickerVisible] = useState(false);
  const [activeTimeField, setActiveTimeField] = useState<{
    day: string;
    field: string;
  } | null>(null);
  const [workingHours, setWorkingHours] = useState({
    Mon: { start: '', end: '', period: 'AM' },
    Tue: { start: '', end: '', period: 'AM' },
    Wed: { start: '', end: '', period: 'AM' },
    Thu: { start: '', end: '', period: 'AM' },
    Fri: { start: '', end: '', period: 'AM' },
    Sat: { start: '', end: '', period: 'AM' },
    Sun: { start: '', end: '', period: 'AM' },
  });
  const [salaryTypeData, setSalaryTypeData] = useState<
    { label: string; value: string }[]
  >([]);
  const salaryOptions: Record<EmployeeType, { label: string; value: string }[]> =
  {
    'Full-time': [
      { label: 'Fixed', value: 'Fixed' },
      { label: 'Commission', value: 'Commission' },
      { label: 'Fixed + Commission', value: 'Fixed + Commission' },
    ],
    Freelance: [
      { label: 'Hourly', value: 'Hourly' },
      { label: 'Commission', value: 'Commission' },
    ],
  };
  // Add this useEffect to fetch skills
  useEffect(() => {
    fetchSkills();
  }, []);
  const fetchSkills = async () => {
    setIsLoadingSkills(true);
    try {
      const response = await getAllEmployeeSkillsList(org.customerId, org.salonId);
      if (response?.data?.success) {
        const formattedSkills = response.data.data.map(skill => ({
          skillId: skill._id,
          skillName: skill.skillName
        }));
        setSkills(formattedSkills);
      }
    } catch (error) {
      console.error('Error fetching skills:', error);
      Toast.show({
        type: 'error',
        text1: 'Failed to load skills',
        position: 'top',
      });
    } finally {
      setIsLoadingSkills(false);
    }
  };

  // useEffect(() => {
  //   if (employee?.employeeShiftTime) {
  //     const formattedHours = employee.employeeShiftTime.reduce(
  //       (acc, shift) => ({
  //         ...acc,
  //         [shift.day]: {
  //           start: shift.startTime || '',
  //           end: shift.endTime || '',
  //           period: shift.period || 'AM',
  //         },
  //       }),
  //       {},
  //     );
  //     setWorkingHours(prev => ({
  //       ...prev,
  //       ...formattedHours,
  //     }));
  //   }
  // }, [employee]);
  useEffect(() => {
    if (employee?.employeeShiftTime && Array.isArray(employee.employeeShiftTime)) {
      const formattedHours = employee.employeeShiftTime.reduce(
        (acc, shift) => ({
          ...acc,
          [shift.day]: {
            start: shift.startTime || '',
            end: shift.endTime || '',
            period: shift.period || 'AM',
          },
        }),
        {
<<<<<<< HEAD
          Mon: {start: '', end: '', period: 'AM'},
          Tue: {start: '', end: '', period: 'AM'},
          Wed: {start: '', end: '', period: 'AM'},
          Thu: {start: '', end: '', period: 'AM'},
          Fri: {start: '', end: '', period: 'AM'},
          Sat: {start: '', end: '', period: 'AM'},
          Sun: {start: '', end: '', period: 'AM'},
=======
          Mon: { start: '', end: '', period: 'AM' },
          Tue: { start: '', end: '', period: 'AM' },
          Wed: { start: '', end: '', period: 'AM' },
          Thu: { start: '', end: '', period: 'AM' },
          Fri: { start: '', end: '', period: 'AM' },
          Sat: { start: '', end: '', period: 'AM' },
          Sun: { start: '', end: '', period: 'AM' },
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
        }
      );
      setWorkingHours(prev => ({
        ...prev,
        ...formattedHours,
      }));
    } else {
      // Set default working hours if no shift time data exists
      setWorkingHours({
<<<<<<< HEAD
        Mon: {start: '', end: '', period: 'AM'},
        Tue: {start: '', end: '', period: 'AM'},
        Wed: {start: '', end: '', period: 'AM'},
        Thu: {start: '', end: '', period: 'AM'},
        Fri: {start: '', end: '', period: 'AM'},
        Sat: {start: '', end: '', period: 'AM'},
        Sun: {start: '', end: '', period: 'AM'},
=======
        Mon: { start: '', end: '', period: 'AM' },
        Tue: { start: '', end: '', period: 'AM' },
        Wed: { start: '', end: '', period: 'AM' },
        Thu: { start: '', end: '', period: 'AM' },
        Fri: { start: '', end: '', period: 'AM' },
        Sat: { start: '', end: '', period: 'AM' },
        Sun: { start: '', end: '', period: 'AM' },
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
      });
    }
  }, [employee]);

  const [isMounted, setIsMounted] = useState(true);
  const [idSalon, setIdSalon] = useState<any>();
  let customerIdw: any;
  let salonIds: any;

<<<<<<< HEAD
  useEffect(() => {
    const fetchEmployeeProfile = async () => {
      try {
        if (!employeeId || !org?.customerId || !org?.salonId) return;

        setLoading(true);  // Start loading immediately

        const response = await getSingleEmployee(
          org.customerId,
          org.salonId,
          employeeId,
        );

        console.log('API Response:', response);  // Log the entire response
        
        // Add the employee's skills to the skills array if they don't exist
    if (response.data.employeeSkills && Array.isArray(response.data.employeeSkills)) {
      setSkills(prevSkills => {
        const existingSkillIds = new Set(prevSkills.map(skill => skill.skillId));
        const newSkills = response.data.employeeSkills.filter(
          skill => !existingSkillIds.has(skill.skillId)
        );
        return [...prevSkills, ...newSkills];
      });
      setSelectedSkills(response.data.employeeSkills);
    }

        // Set employee data first
        if (response?.data) {
          setEmployee(response.data);
          // setEditableData(response);
          setEditableData({
            ...response.data, // Spread the fetched employee data
            employeeSalaryDetails: response.data.employeeSalaryDetails || { // Ensure salary details exist
              type: '',
              salaryType: {
                fixedSalary: { fixedSalaryValue: '' },
                commissionSalary: { targetBased: 'No', services: [], commissionValue: '' },
                hourlySalary: { perHourSalary: '' }
              }
            },
            employeeSkills: response.data.employeeSkills || [] // Ensure skills array exists
          });
        }


        // Handle certificates
        if (response?.employeeCertificates?.length > 0) {
          setCertificates(response.employeeCertificates);
          // Process each certificate
          response.employeeCertificates.forEach((certificate, index) => {
            if (certificate?.certificateURL) {
              if (certificate.certificateURL.includes('pdf')) {
                setCertificatePreview('pdf');
              } else {
                setCertificatePreview(certificate.certificateURL);
              }
            }
          });
        } else {
          console.warn('No certificates found for the employee.');
          setCertificates([]);
          setCertificatePreview(null);
        }
      } catch (error) {
        console.error('Error fetching employee profile:', error);
      } finally {
        if (isMounted) {
          setLoading(false);  // End loading once data is fetched
        }
      }
    };

    fetchEmployeeProfile();

    return () => {
      setIsMounted(false);
    };
  }, [employeeId, org?.customerId, org?.salonId]);
=======
  // useEffect(() => {
  //   const fetchEmployeeProfile = async () => {
  //     try {
  //       if (!employeeId || !org?.customerId || !org?.salonId) return;

  //       setLoading(true);  // Start loading immediately

  //       const response = await getSingleEmployee(
  //         org.customerId,
  //         org.salonId,
  //         employeeId,
  //       );

  //       console.log('API Response:', response);  // Log the entire response
  //       console.log('Salary details: ', employee?.employeeSalaryDetails);
  //       console.log('Employee DOB: ', employee?.employeeDOB);
  //       console.log('Employee: ', employee);

  //       // Add the employee's skills to the skills array if they don't exist
  //       if (response.data.employeeSkills && Array.isArray(response.data.employeeSkills)) {
  //         setSkills(prevSkills => {
  //           const existingSkillIds = new Set(prevSkills.map(skill => skill.skillId));
  //           const newSkills = response.data.employeeSkills.filter(
  //             skill => !existingSkillIds.has(skill.skillId)
  //           );
  //           return [...prevSkills, ...newSkills];
  //         });
  //         setSelectedSkills(response.data.employeeSkills);
  //       }

  //       // Set employee data first
  //       if (response?.data) {
  //         setEmployee(response.data);
  //         // setEditableData(response);
  //         setEditableData({
  //           ...response.data, // Spread the fetched employee data
  //           employeeSalaryDetails: response.data.employeeSalaryDetails || { // Ensure salary details exist
  //             type: '',
  //             salaryType: {
  //               fixedSalary: { fixedSalaryValue: '' },
  //               commissionSalary: { targetBased: 'No', services: [], commissionValue: '' },
  //               hourlySalary: { perHourSalary: '' }
  //             }
  //           },
  //           employeeSkills: response.data.employeeSkills || [] // Ensure skills array exists
  //         });
  //       }


  //       // Handle certificates
  //       if (response?.employeeCertificates?.length > 0) {
  //         setCertificates(response.employeeCertificates);
  //         // Process each certificate
  //         response.employeeCertificates.forEach((certificate, index) => {
  //           if (certificate?.certificateURL) {
  //             if (certificate.certificateURL.includes('pdf')) {
  //               setCertificatePreview('pdf');
  //             } else {
  //               setCertificatePreview(certificate.certificateURL);
  //             }
  //           }
  //         });
  //       } else {
  //         console.warn('No certificates found for the employee.');
  //         setCertificates([]);
  //         setCertificatePreview(null);
  //       }
  //     } catch (error) {
  //       console.error('Error fetching employee profile:', error);
  //     } finally {
  //       if (isMounted) {
  //         setLoading(false);  // End loading once data is fetched
  //       }
  //     }
  //   };

  //   fetchEmployeeProfile();

  //   return () => {
  //     setIsMounted(false);
  //   };
  // }, [employeeId, org?.customerId, org?.salonId]);
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0


  // useEffect(() => {
  //   const fetchIdsAndEmployee = async () => {
  //     try {
  //       setLoading(true);

  //       // Retrieve customerId and salonId from AsyncStorage
  //       const storedCustomerId = await AsyncStorage.getItem('customerId');
  //       // const storedSalonId = await AsyncStorage.getItem('salonId');
  //       // const storedSalonId = org?.salonId;
  //       const storedSalonId = await AsyncStorage.getItem('salonId');
  //       console.log('Debug values:', {
  //         storedCustomerId,
  //         storedSalonId,
  //         employeeId,
  //         routeParams: route.params,
  //       });

  //       if (!storedCustomerId || !storedSalonId || !employeeId) {
  //         console.error('Missing required data:', {
  //           customerId: storedCustomerId,
  //           salonId: storedSalonId,
  //           employeeId: employeeId,
  //         });
  //         return;
  //       }

  //       setCustomerId(storedCustomerId);
  //       setSalonId(storedSalonId);

  //       // Fetch employee details
  //       const response = await getSingleEmployee(
  //         storedCustomerId,
  //         storedSalonId,
  //         employeeId,
  //       );
  //       console.log(
  //         'Employee Response Structure:',
  //         JSON.stringify(response?.data, null, 2),
  //       );
  //       if (response?.data) {
  //         setEmployee(response?.data); // Set the employee data only if available
  //       } else {
  //         console.error('Employee data is not available');
  //       }
  //     } catch (error) {
  //       console.error('Error fetching employee details: ', error);
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   fetchIdsAndEmployee();
  // }, [employeeId]);

  useEffect(() => {
<<<<<<< HEAD
    const fetchIdsAndEmployee = async () => {
      try {
        setLoading(true);
  
        // ✅ Fetch salonId and customerId from storage
        await getSalonIdFromLocalStorage();
  
=======
    let isMounted = true; // to avoid memory leaks

    const fetchEmployeeProfile = async () => {
      try {
        if (!employeeId || !org?.customerId || !org?.salonId) return;

        setLoading(true);

         // Start timing
      const startTime = performance.now();

        const response = await getSingleEmployee(
          org.customerId,
          org.salonId,
          employeeId,
        );
         // End timing
      const endTime = performance.now();

      // Calculate and log duration
      const duration = (endTime - startTime).toFixed(2); // in milliseconds
      console.log(`API call duration: ${duration} ms`);

        console.log('API Response:', response);

        if (response?.data) {
          // Directly log DOB from response
          console.log('Employee DOB (raw):', response.data.employeeDOB);

          // Update employee
          setEmployee(response.data);

          // Prepare editable data
          setEditableData({
            ...response.data,
            employeeSalaryDetails: response.data.employeeSalaryDetails || {
              type: '',
              salaryType: {
                fixedSalary: { fixedSalaryValue: '' },
                commissionSalary: {
                  targetBased: 'No',
                  services: [],
                  commissionValue: '',
                },
                hourlySalary: { perHourSalary: '' },
              },
            },
            employeeSkills: response.data.employeeSkills || [],
          });

          // Update skills
          if (response.data.employeeSkills && Array.isArray(response.data.employeeSkills)) {
            setSkills(prevSkills => {
              const existingSkillIds = new Set(prevSkills.map(skill => skill.skillId));
              const newSkills = response.data.employeeSkills.filter(
                skill => !existingSkillIds.has(skill.skillId),
              );
              return [...prevSkills, ...newSkills];
            });
            setSelectedSkills(response.data.employeeSkills);
          }

          // Handle certificates
          if (response.data.employeeCertificates?.length > 0) {
            setCertificates(response.data.employeeCertificates);
            response.data.employeeCertificates.forEach(certificate => {
              if (certificate?.certificateURL) {
                if (certificate.certificateURL.includes('pdf')) {
                  setCertificatePreview('pdf');
                } else {
                  setCertificatePreview(certificate.certificateURL);
                }
              }
            });
          } else {
            console.warn('No certificates found for the employee.');
            setCertificates([]);
            setCertificatePreview(null);
          }
        }
      } catch (error) {
        console.error('Error fetching employee profile:', error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchEmployeeProfile();

    return () => {
      isMounted = false;
    };
  }, [employeeId, org?.customerId, org?.salonId]);


  useEffect(() => {
    const fetchIdsAndEmployee = async () => {
      try {
        setLoading(true);

        // ✅ Fetch salonId and customerId from storage
        await getSalonIdFromLocalStorage();

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
        // ✅ employeeId is already available in the hook
        if (!employeeId) {
          console.warn('Missing employeeId');
          return;
        }
<<<<<<< HEAD
  
=======

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
        // ✅ Fetch employee details only if all IDs are available
        if (customerId && salonId && employeeId) {
          const response = await getSingleEmployee(customerId, salonId, employeeId);
          console.log(
            'Employee Response Structure:',
            JSON.stringify(response?.data, null, 2)
          );
<<<<<<< HEAD
  
=======

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
          if (response?.data) {
            setEmployee(response.data);
          } else {
            console.error('Employee data is not available');
          }
        } else {
          console.warn('Missing customerId, salonId, or employeeId');
        }
      } catch (error) {
        console.error('Error fetching employee details:', error);
      } finally {
        setLoading(false);
      }
    };
<<<<<<< HEAD
  
=======

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
    fetchIdsAndEmployee();
  }, [employeeId]);
  useEffect(() => {
    if (employee) {
      setEditableData({
        ...employee,
        employeeSalaryDetails: {
          ...employee.employeeSalaryDetails,
          type: employee.employeeSalaryDetails?.type || '',
          salaryType: {
            fixedSalary: {
              fixedSalaryValue:
                employee.employeeSalaryDetails?.salaryType?.fixedSalary?.fixedSalaryValue?.toString() || '',
            },
            commissionSalary: {
              targetBased:
                employee.employeeSalaryDetails?.salaryType?.commissionSalary?.targetBased || 'No',
              services:
                employee.employeeSalaryDetails?.salaryType?.commissionSalary?.services || [],
              commissionValue:
                employee.employeeSalaryDetails?.salaryType?.commissionSalary?.commissionValue?.toString() || '',
            },
            hourlySalary: {
              perHourSalary:
                employee.employeeSalaryDetails?.salaryType?.hourlySalary?.perHourSalary?.toString() || '',
            },
          },
        },
      });
<<<<<<< HEAD
  
=======

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
      // Dynamically set salary options based on employee type
      const employeeType = employee?.employeeType;
      if (employeeType === 'Full-time' || employeeType === 'Freelance') {
        setSalaryTypeData(salaryOptions[employeeType]);
      }
    }
  }, [employee]);
<<<<<<< HEAD
  
=======

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0

  // useEffect(() => {
  //   const fetchSkills = async () => {
  //     try {
  //       const data = await getAllEmployeeSkillsList(customerId, salonId);
  //       if (data) {
  //         setSkills(data);
  //       }
  //     } catch (error) {
  //       console.error('Error fetching skills:', error);
  //       setSkills([]);
  //     }
  //   };

  //   const loadEmployeeSkills = () => {
  //     if (editableData?.employeeSkills) {
  //       setSelectedSkills(editableData.employeeSkills);
  //     }
  //   };

  //   if (customerId && salonId) {
  //     fetchSkills();
  //   }

  //   loadEmployeeSkills();
  // }, [customerId, salonId, editableData]);

  // const fetchSkills = async () => {
  //   try {
  //     const data = await getAllEmployeeSkillsList(customerId, salonId);
  //     setSkills(Array.isArray(data) ? data : []); // Ensure it's an array
  //   } catch (error) {
  //     console.error('Error fetching skills:', error);
  //     setSkills([]); // Fallback to empty array on error
  //   }
  // };


  // Handle skill selection from the dropdown

  // Handle skill select, add, and remove as before
  const handleSkillSelect = (item: Skill) => {
    const isSelected = selectedSkills.some(
      (skill) => skill.skillId === item.skillId
    );
    const updatedSkills = isSelected
      ? selectedSkills.filter((skill) => skill.skillId !== item.skillId)
      : [...selectedSkills, item];

    setSelectedSkills(updatedSkills);
    setEditableData((prevData) => ({
      ...prevData,
      employeeSkills: updatedSkills,
    }));
  };

  // Handle removing a skill
  const removeSkill = (skillToRemove: Skill) => {
    const updatedSkills = selectedSkills.filter(
      (skill) => skill.skillId !== skillToRemove.skillId
    );
    setSelectedSkills(updatedSkills);
    setEditableData((prevData) => ({
      ...prevData,
      employeeSkills: updatedSkills,
    }));
  };

  const handleAddManualSkill = () => {
    if (newSkill.trim()) {
      const newSkillItem = {
        skillId: `manual_${Date.now()}`,
        skillName: newSkill.trim(),
      };

      const updatedSkills = [...selectedSkills, newSkillItem];
      setSelectedSkills(updatedSkills);
      setSkills((prevSkills) => [...prevSkills, newSkillItem]);
      setEditableData((prevData) => ({
        ...prevData,
        employeeSkills: updatedSkills,
      }));

      setNewSkill('');
      setShowAddSkillModal(false);
    }
  };

  const updateFormSchema = yup.object().shape({
    employeeName: yup.string()
<<<<<<< HEAD
    .matches(
      /^[A-Za-z]+(\s*[A-Za-z]*)*$/,
      'Only alphabet characters are allowed with space between names',
    )
    .max(25, 'Employee name must be 25 characters')
    .required('This field is required'),
=======
      .matches(
        /^[A-Za-z]+(\s*[A-Za-z]*)*$/,
        'Only alphabet characters are allowed with space between names',
      )
      .max(25, 'Employee name must be 25 characters')
      .required('This field is required'),
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0

    employeeEmail: yup
      .string()
      .required('This field is required')
      .matches(
        /^[a-zA-Z0-9._%+-]+@(gmail\.com|yahoo\.com|org)$/i,
        'Invalid email format'
      )
      // .email()
      .required('This field is required'),

<<<<<<< HEAD
      employeeJobRole: yup
=======
    employeeJobRole: yup
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
      .string()
      .matches(
        /^[A-Za-z\s]+$/,
        'Only alphabet characters are allowed in Designation',
      )
      .nullable()
      .transform((curr, orig) => (orig === '' ? null : curr))
      .required('This field is required'),

<<<<<<< HEAD
      employeeJoiningDate: yup
=======
    employeeJoiningDate: yup
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
      .string()
      .matches(
        /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[012])\/(19|20)\d\d$/,
        'Date must be in DD/MM/YYYY format'
      )
      .transform((curr, orig) => (orig === '' ? null : curr))
      .required('This field is required'),

<<<<<<< HEAD
      employeeMobileNumber: yup
=======
    employeeMobileNumber: yup
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
      .string()
      .matches(
        /^[0-9]{10}$/,
        // 'Contact number must be 10 digits long and contain only numbers',
        'Mobile number must be of 10 digits',
      )
      .required('This field is required'),

<<<<<<< HEAD
      employeeType: yup
      .string()
      .oneOf(['Full-time', 'Freelance'], 'Please select a valid employee type')
=======
    employeeType: yup
      .string()
      .oneOf(['Full-time', 'Freelance'], 'This field is required')
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
      .required('This field is required'),
  })


  useEffect(() => {
    if (employee?.employeeCertificates) {
      setCertificates(employee.employeeCertificates);
    }
  }, [employee]);



  //Get salon Id to fetch salon id easily
  const getSalonId = async () => {
    try {
      // Try to get salonId from AsyncStorage first
      const storedSalonId = await AsyncStorage.getItem('salonId');
      if (storedSalonId) {
        return storedSalonId;
      }

      // If not in AsyncStorage, try to get from org context
      if (org?.salonId) {
        return org.salonId;
      }

      // If still not found, try to get from component state
      if (idSalon) {
        return idSalon;
      }

      throw new Error('Salon ID not found in any storage location');
    } catch (error) {
      console.error('Error fetching salon ID:', error);
      throw error;
    }
  };

  const handleEditPress = () => {
    // Pre-fill employee data including salary details
    setEditableData({
      ...employee,
      employeeSalaryDetails: {
        type: employee?.employeeSalaryDetails?.type || '',
        salaryType: {
          fixedSalary: {
            fixedSalaryValue: employee?.employeeSalaryDetails?.salaryType?.fixedSalary?.fixedSalaryValue || '',
          },
          commissionSalary: {
            targetBased: employee?.employeeSalaryDetails?.salaryType?.commissionSalary?.targetBased || 'No',
            services: employee?.employeeSalaryDetails?.salaryType?.commissionSalary?.services || [],
            commissionValue: employee?.employeeSalaryDetails?.salaryType?.commissionSalary?.commissionValue || '',
          },
          hourlySalary: {
            perHourSalary: employee?.employeeSalaryDetails?.salaryType?.hourlySalary?.perHourSalary || '',
          }
        }
      }
    });

    // Set salary type options based on employee type
    if (employee?.employeeType) {
      setSalaryTypeData(salaryOptions[employee.employeeType]);
    }

    setIsEditModalVisible(true);
  };

  // const handleEditPress = () => {
  //   try {
  //     if (!employee) {
  //       console.error('Employee data is undefined or null');
  //       Toast.show({
  //         type: 'error',
  //         text1: 'Error',
  //         text2: 'Employee data not found!',
  //         position: 'top',
  //       });
  //       return;
  //     }

  //     const defaultSalaryDetails = {
  //       type: '',
  //       salaryType: {
  //         fixedSalary: { fixedSalaryValue: '' },
  //         commissionSalary: {
  //           targetBased: 'No',
  //           services: [],
  //           commissionValue: ''
  //         },
  //         hourlySalary: { perHourSalary: '' }
  //       }
  //     };

  //     const defaultWorkingHours = {
  //       Mon: { start: '', end: '', startPeriod: 'AM', endPeriod: 'PM' },
  //       Tue: { start: '', end: '', startPeriod: 'AM', endPeriod: 'PM' },
  //       Wed: { start: '', end: '', startPeriod: 'AM', endPeriod: 'PM' },
  //       Thu: { start: '', end: '', startPeriod: 'AM', endPeriod: 'PM' },
  //       Fri: { start: '', end: '', startPeriod: 'AM', endPeriod: 'PM' },
  //       Sat: { start: '', end: '', startPeriod: 'AM', endPeriod: 'PM' },
  //       Sun: { start: '', end: '', startPeriod: 'AM', endPeriod: 'PM' }
  //     };

  //     const updatedData = {
  //       employeeName: employee?.employeeName || '',
  //       employeeEmail: employee?.employeeEmail || '',
  //       employeeMobileNumber: employee?.employeeMobileNumber || '',
  //       employeeAddress: employee?.employeeAddress || '',
  //       employeeGender: employee?.employeeGender || '',
  //       employeeJobRole: employee?.employeeJobRole || '',
  //       employeeDOB: employee?.employeeDOB || '',
  //       employeeJoiningDate: employee?.employeeJoiningDate || '',
  //       employeeType: employee?.employeeType || '',
  //       employeeSkills: Array.isArray(employee?.employeeSkills) ? employee.employeeSkills : [],
  //       employeeCertificates: employee?.employeeCertificates || [],
  //       employeeSalaryDetails:
  //         employee?.employeeSalaryDetails && typeof employee.employeeSalaryDetails === 'object'
  //           ? employee.employeeSalaryDetails
  //           : defaultSalaryDetails,
  //       employeeShiftTime: employee?.employeeShiftTime || []
  //     };

  //     console.log('Updated Data:', updatedData);
  //     setEditableData(updatedData);

  //     // Set selected skills safely
  //     setSelectedSkills(Array.isArray(employee?.employeeSkills) ? employee.employeeSkills : []);

  //     // Set salary type dropdown options
  //     if (employee?.employeeType) {
  //       setSalaryTypeData(salaryOptions[employee.employeeType] || []);
  //     }

  //     // Format working hours safely
  //     const formattedHours = Array.isArray(employee?.employeeShiftTime)
  //       ? employee.employeeShiftTime.reduce(
  //           (acc, shift) => ({
  //             ...acc,
  //             [shift.day]: {
  //               start: shift.start || '',
  //               end: shift.end || '',
  //               startPeriod: shift.startPeriod || 'AM',
  //               endPeriod: shift.endPeriod || 'PM'
  //             },
  //           }),
  //           defaultWorkingHours
  //         )
  //       : defaultWorkingHours;

  //     setWorkingHours(formattedHours);

  //     // Set dates safely
  //     if (employee?.employeeJoiningDate) {
  //       setSelectedDate(employee.employeeJoiningDate);
  //     }
  //     if (employee?.employeeDOB) {
  //       setSelectedDOB(employee.employeeDOB);
  //     }

  //     setIsEditModalVisible(true);
  //   } catch (error) {
  //     console.error('Error in handleEditPress:', error);
  //     Toast.show({
  //       type: 'error',
  //       text1: 'Error',
  //       text2: 'Failed to open edit form',
  //       position: 'top',
  //     });
  //   }
  // };


  // const handleSalaryTypeChange = (selectedSalaryType: any) => {
  //   setEditableData((prevData: {employeeSalaryDetails: any}) => ({
  //     ...prevData,
  //     employeeSalaryDetails: {
  //       ...prevData.employeeSalaryDetails,
  //       type: selectedSalaryType,
  //     },
  //   }));
  // };

  const handleSalaryTypeChange = (selectedSalaryType: string) => {
    setEditableData(prevData => ({
      ...prevData,
      employeeSalaryDetails: {
        ...prevData.employeeSalaryDetails,
        type: selectedSalaryType,
        salaryType: {
          ...prevData.employeeSalaryDetails.salaryType,
          fixedSalary: selectedSalaryType.includes('Fixed')
            ? prevData.employeeSalaryDetails.salaryType.fixedSalary
            : { fixedSalaryValue: '' },
          commissionSalary: selectedSalaryType.includes('Commission')
            ? prevData.employeeSalaryDetails.salaryType.commissionSalary
            : { targetBased: 'No', services: [], commissionValue: '' },
          hourlySalary: selectedSalaryType === 'Hourly'
            ? prevData.employeeSalaryDetails.salaryType.hourlySalary
            : { perHourSalary: '' }
        }
      }
    }));
  };

  const toggleCalendar = () => {
    setCalendarVisible(!calendarVisible);
  };

  const handleInputChange = (key: string, value: any) => {
    setEditableData(prev => ({
      ...prev,
      [key]: value,
    }));
  };


  // const handleDateChange = (date: Date, type: 'dob' | 'joining') => {
  //   const formattedDate = moment(date).format('DD/MM/YYYY');

  //   if (type === 'joining') {
  //     setSelectedDate(formattedDate);
  //     setEditableData(prev => ({
  //       ...prev,
  //       employeeJoiningDate: formattedDate,
  //     }));
  //     setJoiningCalendarVisible(false);
  //   } else if (type === 'dob') {
  //     setSelectedDOB(formattedDate);
  //     setEditableData(prev => ({
  //       ...prev,
  //       employeeDOB: formattedDate,
  //     }));
  //     setCalendarVisible(false);
  //   }
  // };

  const handleDateChange = (date: string | Date, type: 'dob' | 'joining') => {
    // If date is already a string, use it directly, otherwise format it
    const formattedDate = typeof date === 'string' ? date : moment(date).format('DD/MM/YYYY');

    if (type === 'joining') {
      setSelectedDate(formattedDate);
      setEditableData(prev => ({
        ...prev,
        employeeJoiningDate: formattedDate,
      }));
      setJoiningCalendarVisible(false);
    } else if (type === 'dob') {
      setSelectedDOB(formattedDate);
      setEditableData(prev => ({
        ...prev,
        employeeDOB: formattedDate,
      }));
      setCalendarVisible(false);
    }
  };

  const handleTimeChange = (date: Date) => {
    if (!activeTimeField) return;

    const { day, field } = activeTimeField;
    const formattedTime = moment(date).format('hh:mm A');

    setWorkingHours(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        [field]: formattedTime,
      },
    }));

    setTimePickerVisible(false);
  };

  const handleSaveShiftTimes = () => {
    const formattedShiftTimes = Object.entries(workingHours).map(
      ([day, hours]) => ({
        day,
        startTime: hours.start,
        endTime: hours.end,
        period: hours.period,
      }),
    );

    setEditableData(prev => ({
      ...prev,
      employeeShiftTime: formattedShiftTimes,
    }));

    setShiftTimeModalVisible(false);
  };

  const handleUpdate = async () => {
    try {
      setIsUpdating(true);

      // Step 1: Run schema validation before proceeding
      await updateFormSchema.validate(editableData, { abortEarly: false });
      setValidationErrors({});  // Clear previous errors on successful validation
<<<<<<< HEAD
      await updateFormSchema.validate(editableData, {abortEarly: false});
=======
      await updateFormSchema.validate(editableData, { abortEarly: false });
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
      setValidationErrors({});

      const storedCustomerId = await AsyncStorage.getItem('customerId');
      const storedSalonId = await getSalonId();

      if (!storedCustomerId || !storedSalonId) {
        throw new Error('Missing required customer ID or salon ID');
      }

      const updateData = {
        customerId: storedCustomerId,
        salonId: storedSalonId,
        employeeId: employee?.employeeId,
        employeeName: editableData.employeeName,
        employeeEmail: editableData.employeeEmail,
        employeeMobileNumber: editableData.employeeMobileNumber,
        employeeAddress: editableData.employeeAddress,
        employeeJobRole: editableData.employeeJobRole,
        employeeDOB: editableData.employeeDOB,
        employeeJoiningDate: editableData.employeeJoiningDate,
        employeeGender: editableData.employeeGender,
        employeeType: editableData.employeeType || employee?.employeeType,
        employeeSkills:
          editableData.employeeSkills || employee?.employeeSkills || [],
        // employeeSalaryDetails: employee?.employeeSalaryDetails,
        employeeSalaryDetails: {
          type: editableData.employeeSalaryDetails.type,
          salaryType: {
            fixedSalary: editableData.employeeSalaryDetails.salaryType.fixedSalary,
            commissionSalary: editableData.employeeSalaryDetails.salaryType.commissionSalary,
            hourlySalary: editableData.employeeSalaryDetails.salaryType.hourlySalary
          }
        },
        employeeStatus: 'active',
        // employeeShiftTime: employee?.employeeShiftTime || [],
        employeeShiftTime: editableData?.employeeShiftTime || [],
        // employeeCertificates: employee?.employeeCertificates || [],
        employeeCertificates: editableData?.employeeCertificates || [],
      };

      const response = await UpdateEmployee(updateData);

      if (response?.status === 200) {
        // Refresh employee details
        const refreshedData = await getSingleEmployee(
          storedCustomerId,
          storedSalonId,
          employee?.employeeId,
        );

        if (refreshedData?.data) {
          setEmployee(refreshedData.data);
        }

        Toast.show({
          type: 'success',
<<<<<<< HEAD
          text1: 'Employee Updated Successfully',
=======
          text1: 'Employee updated successfully',
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
          position: 'top',
        });
        setIsEditModalVisible(false);

        // Refresh employee list if needed
        if (route.params?.refreshEmployeeList) {
          await route.params.refreshEmployeeList();
        }
      } else {
        throw new Error(response?.message || 'Failed to update employee');
      }
    } catch (error) {
      console.error('Error updating employee:', error);
      // Toast.show({
      //   type: 'error',
      //   text1: 'Failed to update employee',
      //   text2: error.message || 'Please try again',
      //   position: 'top',
      // });

<<<<<<< HEAD
      if(error instanceof yup.ValidationError) {
=======
      if (error instanceof yup.ValidationError) {
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
        const errors: any = {};
        error.inner.forEach((e: any) => {
          errors[e.path.split('.').pop()] = e.message;
        });
        setValidationErrors(errors);
      }
    } finally {
      setIsUpdating(false);
    }
  };

  const getSalonIdFromLocalStorage = async () => {
    try {
      customerIdw = await AsyncStorage.getItem('customerId');
      salonIds = await AsyncStorage.getItem('salonId');
      console.log('customerIdw: ', customerIdw);
      console.log('salonIds: ', salonIds);
      setSalonId(idSalon);
      setCustomerId(customerIdw);
    } catch (error) {
      console.log('error: ', error);
    }
  };
  useEffect(() => {
    getSalonIdFromLocalStorage();
  }, []);

  const genderData = [
    { label: 'Male', value: 'Male' },
    { label: 'Female', value: 'Female' },
    { label: 'Other', value: 'Other' },
  ];

  const employeeTypeData = [
    { label: 'Full-time', value: 'Full-time' },
    { label: 'Freelance', value: 'Freelance' },
  ];


  // Define possible employee types
  type EmployeeType = 'Full-time' | 'Freelance';

  // Function to handle Employee Type change
  const handleEmployeeTypeChange = (value: EmployeeType) => {
    handleInputChange('employeeType', value); // Update employee type
    setSalaryTypeData(salaryOptions[value]); // Update salary type options based on employee type
    handleInputChange('employeeSalaryType', ''); // Reset salary type when employee type changes

    console.log('Updated salary type data: ', salaryOptions[value]);
  };

  // const handleDeleteEmployee = async () => {
  //   try {
  //     setLoading(true);
  //     const deleteData = {
  //       customerId: customerId,
  //       salonId: org?.salonId,
  //       employeeId: employeeId,
  //       user: {},
  //       employeeStatus: 'delete',
  //     };

  //     const response = await deleteEmployee(deleteData);

  //     if (response) {
  //       Toast.show({
  //         type: 'success',
  //         text1: 'Employee deleted successfully',
  //         position: 'top',
  //       });

  //       // Close the modal and navigate back
  //       setIsDeleteModalVisible(false);
  //       navigation.navigate('Employee', {refresh: true});
  //     }
  //   } catch (error) {
  //     console.error('Error deleting employee:', error);
  //     Toast.show({
  //       type: 'error',
  //       text1: 'Failed to delete employee',
  //       position: 'top',
  //     });
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // const handleDeleteEmployee = async () => {
  //   try {
  //     setLoading(true);
  //     const deleteData = {
  //       customerId: customerId,
  //       salonId: org?.salonId,
  //       employeeId: employeeId,
  //       user: {},
  //       employeeStatus: 'delete',
  //     };
<<<<<<< HEAD
  
  //     const response = await deleteEmployee(deleteData);
  
=======

  //     const response = await deleteEmployee(deleteData);

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
  //     if (response) {
  //       Toast.show({
  //         type: 'success',
  //         text1: 'Employee deleted successfully',
  //         position: 'top',
  //       });
<<<<<<< HEAD
  
  //       // Close the modal
  //       setIsDeleteModalVisible(false);
        
=======

  //       // Close the modal
  //       setIsDeleteModalVisible(false);

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
  //       // Navigate back to Employee screen while preserving tab navigation
  //       navigation.reset({
  //         index: 0,
  //         routes: [
  //           { 
  //             name: 'Employee',
  //             state: {
  //               routes: [{ name: 'Employee' }]
  //             }
  //           }
  //         ],
  //       });
  //     }
  //   } catch (error) {
  //     console.error('Error deleting employee:', error);
  //     Toast.show({
  //       type: 'error',
  //       text1: 'Failed to delete employee',
  //       position: 'top',
  //     });
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const handleDeleteEmployee = async () => {
    try {
      setLoading(true);
      const deleteData = {
        customerId: customerId,
        salonId: org?.salonId,
        employeeId: employeeId,
        user: {},
        employeeStatus: 'delete',
      };
<<<<<<< HEAD
  
      const response = await deleteEmployee(deleteData);
  
=======

      const response = await deleteEmployee(deleteData);

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
      if (response) {
        Toast.show({
          type: 'success',
          text1: 'Employee deleted successfully',
          position: 'top',
        });
<<<<<<< HEAD
  
        // Close the modal
        setIsDeleteModalVisible(false);
        
=======

        // Close the modal
        setIsDeleteModalVisible(false);

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
        // Navigate back to Employee screen while preserving navigation state
        navigation.navigate('MainTabs', {
          screen: 'Employee',
          params: { refresh: true }
        });
      }
    } catch (error) {
      console.error('Error deleting employee:', error);
      Toast.show({
        type: 'error',
        text1: 'Failed to delete employee',
        position: 'top',
      });
    } finally {
      setLoading(false);
    }
  };

<<<<<<< HEAD
//   const handleAddService = () => {
//     if (!selectedServiceDetails) {
//       Alert.alert('Error', 'Please select a service');
//       return;
//     }
//     if (!commissionValue) {
//       Alert.alert('Error', 'Please enter commission value');
//       return;
//     }

//     console.log('Selected Service:', {
//       serviceName: selectedService?.serviceName,
//       serviceId: selectedService?.serviceId,
//       commissionValue: commissionValue
//     });
//     // Reset validation errors
//     setModalValidationErrors({});
//     let hasErrors = false;
//     const newErrors = {
//       service: '',
//       commission: '',
//       target: ''
//     };

//     // Validate service selection
//     if (!selectedService?.serviceId) {
//       newErrors.service = 'Please select a service';
//       hasErrors = true;
//     }

//     // Validate commission
//     if (!commissionValue) {
//       newErrors.commission = 'Please enter commission percentage';
//       hasErrors = true;
//     }



//     if (
//       editableData.employeeSalaryDetails.salaryType.commissionSalary
//         .targetBased === 'Yes' &&
//       !targetValue
//     ) {
//       // Alert.alert('Error', 'Please enter target value');
//       // return;
//       newErrors.target = 'Please enter target value';
//       hasErrors = true;
//     }
//     console.log('Selected Service Details:', selectedServiceDetails);

// if(!hasErrors) {
//   const newService = {
//     serviceId: selectedServiceDetails.serviceId,
//     serviceName: selectedServiceDetails.label,
//     commissionValue: commissionValue,
//     targetValue:
//       editableData.employeeSalaryDetails.salaryType.commissionSalary
//         .targetBased === 'Yes'
//         ? targetValue
//         : null,
//     // targetValue: targetValue || '0',
//   };
//   console.log('New Service being added:', newService);

//   setEditableData(prevData => ({
//     ...prevData,
//     employeeSalaryDetails: {
//       ...prevData.employeeSalaryDetails,
//       salaryType: {
//         ...prevData.employeeSalaryDetails.salaryType,
//         commissionSalary: {
//           ...prevData.employeeSalaryDetails.salaryType.commissionSalary,
//           services: [
//             ...prevData.employeeSalaryDetails.salaryType.commissionSalary
//               .services,
//             newService,
//           ],
//         },
//       },
//     },
//   }));

//   // Clear the form
//   setSelectedService(null);
//   setSelectedServiceDetails(null);
//   setCommissionValue('');
//   setTargetValue('');
//   setIsServiceModalVisible(false);
//   setModalValidationErrors({service: '', commission: '', target: ''});
// }

//     // Show success message
//     Toast.show({
//       type: 'success',
//       text1: 'Service added successfully',
//       position: 'top',
//     });

//     setEditableData(
//       (prevData: {
//         employeeSalaryDetails: { salaryType: { commissionSalary: any } };
//       }) => ({
//         ...prevData,
//         employeeSalaryDetails: {
//           ...prevData.employeeSalaryDetails,
//           salaryType: {
//             ...prevData.employeeSalaryDetails.salaryType,
//             commissionSalary: {
//               ...prevData.employeeSalaryDetails.salaryType.commissionSalary,
//               targetBased: '',
//             },
//           },
//         },
//       }),
//     );
//   };

const handleAddService = () => {
  console.log('Selected Service Details:', selectedServiceDetails);

  // Reset errors
  setModalValidationErrors({});
  let hasErrors = false;
  const newErrors = { service: '', commission: '', target: '' };

  // Validate
  if (!selectedServiceDetails?.serviceId) {
    newErrors.service = 'Please select a service';
    hasErrors = true;
  }
  if (!commissionValue) {
    newErrors.commission = 'Please enter commission percentage';
    hasErrors = true;
  }
  if (
    editableData.employeeSalaryDetails.salaryType.commissionSalary.targetBased === 'Yes' &&
    !targetValue
  ) {
    newErrors.target = 'Please enter target value';
    hasErrors = true;
  }

  setModalValidationErrors(newErrors);

  if (!hasErrors) {
    const newService = {
      serviceId: selectedServiceDetails.serviceId,
      serviceName: selectedServiceDetails.label,
      commissionValue: commissionValue,
      targetValue:
        editableData.employeeSalaryDetails.salaryType.commissionSalary.targetBased === 'Yes'
          ? targetValue
          : null,
    };

    console.log('New Service being added:', newService);

    setEditableData(prevData => ({
      ...prevData,
      employeeSalaryDetails: {
        ...prevData.employeeSalaryDetails,
        salaryType: {
          ...prevData.employeeSalaryDetails.salaryType,
          commissionSalary: {
            ...prevData.employeeSalaryDetails.salaryType.commissionSalary,
            services: [
              ...(prevData.employeeSalaryDetails.salaryType.commissionSalary.services || []),
              newService,
            ],
          },
        },
      },
    }));

    // Clear the form
    setSelectedService(null);
    setSelectedServiceDetails(null);
    setCommissionValue('');
    setTargetValue('');
    setIsServiceModalVisible(false);
    setModalValidationErrors({ service: '', commission: '', target: '' });

    // Show alternative feedback (e.g., Alert)
    Toast.show({
      type: 'success',
      text1: 'Service added successfully',
      position: 'top',
    })
  }
};
=======
  //   const handleAddService = () => {
  //     if (!selectedServiceDetails) {
  //       Alert.alert('Error', 'Please select a service');
  //       return;
  //     }
  //     if (!commissionValue) {
  //       Alert.alert('Error', 'Please enter commission value');
  //       return;
  //     }

  //     console.log('Selected Service:', {
  //       serviceName: selectedService?.serviceName,
  //       serviceId: selectedService?.serviceId,
  //       commissionValue: commissionValue
  //     });
  //     // Reset validation errors
  //     setModalValidationErrors({});
  //     let hasErrors = false;
  //     const newErrors = {
  //       service: '',
  //       commission: '',
  //       target: ''
  //     };

  //     // Validate service selection
  //     if (!selectedService?.serviceId) {
  //       newErrors.service = 'Please select a service';
  //       hasErrors = true;
  //     }

  //     // Validate commission
  //     if (!commissionValue) {
  //       newErrors.commission = 'Please enter commission percentage';
  //       hasErrors = true;
  //     }



  //     if (
  //       editableData.employeeSalaryDetails.salaryType.commissionSalary
  //         .targetBased === 'Yes' &&
  //       !targetValue
  //     ) {
  //       // Alert.alert('Error', 'Please enter target value');
  //       // return;
  //       newErrors.target = 'Please enter target value';
  //       hasErrors = true;
  //     }
  //     console.log('Selected Service Details:', selectedServiceDetails);

  // if(!hasErrors) {
  //   const newService = {
  //     serviceId: selectedServiceDetails.serviceId,
  //     serviceName: selectedServiceDetails.label,
  //     commissionValue: commissionValue,
  //     targetValue:
  //       editableData.employeeSalaryDetails.salaryType.commissionSalary
  //         .targetBased === 'Yes'
  //         ? targetValue
  //         : null,
  //     // targetValue: targetValue || '0',
  //   };
  //   console.log('New Service being added:', newService);

  //   setEditableData(prevData => ({
  //     ...prevData,
  //     employeeSalaryDetails: {
  //       ...prevData.employeeSalaryDetails,
  //       salaryType: {
  //         ...prevData.employeeSalaryDetails.salaryType,
  //         commissionSalary: {
  //           ...prevData.employeeSalaryDetails.salaryType.commissionSalary,
  //           services: [
  //             ...prevData.employeeSalaryDetails.salaryType.commissionSalary
  //               .services,
  //             newService,
  //           ],
  //         },
  //       },
  //     },
  //   }));

  //   // Clear the form
  //   setSelectedService(null);
  //   setSelectedServiceDetails(null);
  //   setCommissionValue('');
  //   setTargetValue('');
  //   setIsServiceModalVisible(false);
  //   setModalValidationErrors({service: '', commission: '', target: ''});
  // }

  //     // Show success message
  //     Toast.show({
  //       type: 'success',
  //       text1: 'Service added successfully',
  //       position: 'top',
  //     });

  //     setEditableData(
  //       (prevData: {
  //         employeeSalaryDetails: { salaryType: { commissionSalary: any } };
  //       }) => ({
  //         ...prevData,
  //         employeeSalaryDetails: {
  //           ...prevData.employeeSalaryDetails,
  //           salaryType: {
  //             ...prevData.employeeSalaryDetails.salaryType,
  //             commissionSalary: {
  //               ...prevData.employeeSalaryDetails.salaryType.commissionSalary,
  //               targetBased: '',
  //             },
  //           },
  //         },
  //       }),
  //     );
  //   };

  const handleAddService = () => {
    console.log('Selected Service Details:', selectedServiceDetails);

    // Reset errors
    setModalValidationErrors({});
    let hasErrors = false;
    const newErrors = { service: '', commission: '', target: '' };

    // Validate
    if (!selectedServiceDetails?.serviceId) {
      newErrors.service = 'This field is required';
      hasErrors = true;
    }
    if (!commissionValue) {
      newErrors.commission = 'This field is required';
      hasErrors = true;
    }
    if (
      editableData.employeeSalaryDetails.salaryType.commissionSalary.targetBased === 'Yes' &&
      !targetValue
    ) {
      newErrors.target = 'This field is required';
      hasErrors = true;
    }

    setModalValidationErrors(newErrors);

    if (!hasErrors) {
      const newService = {
        serviceId: selectedServiceDetails.serviceId,
        serviceName: selectedServiceDetails.label,
        commissionValue: commissionValue,
        targetValue:
          editableData.employeeSalaryDetails.salaryType.commissionSalary.targetBased === 'Yes'
            ? targetValue
            : null,
      };

      console.log('New Service being added:', newService);

      setEditableData(prevData => ({
        ...prevData,
        employeeSalaryDetails: {
          ...prevData.employeeSalaryDetails,
          salaryType: {
            ...prevData.employeeSalaryDetails.salaryType,
            commissionSalary: {
              ...prevData.employeeSalaryDetails.salaryType.commissionSalary,
              services: [
                ...(prevData.employeeSalaryDetails.salaryType.commissionSalary.services || []),
                newService,
              ],
            },
          },
        },
      }));

      // Clear the form
      setSelectedService(null);
      setSelectedServiceDetails(null);
      setCommissionValue('');
      setTargetValue('');
      setIsServiceModalVisible(false);
      setModalValidationErrors({ service: '', commission: '', target: '' });

      // Show alternative feedback (e.g., Alert)
      Toast.show({
        type: 'success',
        text1: 'Service added successfully',
        position: 'top',
      })
    }
  };
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0


  const fetchServices = async () => {
    try {
      setIsLoadingServices(true);
<<<<<<< HEAD
  
=======

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
      // ✅ Fetch customerId and salonId from local storage
      let customerIdw, salonIds;
      try {
        customerIdw = await AsyncStorage.getItem('customerId');
        salonIds = await AsyncStorage.getItem('salonId');
        console.log('Fetched from AsyncStorage:', {
          customerId: customerIdw,
          salonId: salonIds,
        });
<<<<<<< HEAD
  
=======

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
        // ✅ Set them in state if needed elsewhere
        setCustomerId(customerIdw);
        setSalonId(salonIds);
      } catch (error) {
        console.error('Error fetching IDs from local storage:', error);
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Failed to load IDs',
          position: 'top',
        });
        return;
      }
<<<<<<< HEAD
  
=======

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
      // ✅ Check if both are available
      if (!customerIdw || !salonIds) {
        console.error('Missing customerId or salonId:', { customerIdw, salonIds });
        setServiceList([]);
        return;
      }
<<<<<<< HEAD
  
=======

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
      // ✅ Use them in API call
      console.log('customerId:', customerIdw, 'salonId:', salonIds);
      const response = await getAllServiceList(customerIdw, salonIds);
      console.log('API Response:', JSON.stringify(response, null, 2));
<<<<<<< HEAD
  
=======

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
      if (response?.data && Array.isArray(response.data)) {
        const validServices = response.data.filter(
          (service: any) => service.serviceId || service._id
        );
        const formattedServices = validServices.map((service: any) => ({
          label: service.serviceName || 'Unnamed Service',
          value: service.serviceId || service._id,
          serviceAmount: service.currentServiceAmount || service.serviceAmount,
        }));
        console.log('Formatted Services:', formattedServices);
        setServiceList(formattedServices);
      } else {
        console.error('Invalid or empty service data:', response?.data);
        setServiceList([]);
      }
    } catch (error) {
      console.error('Error fetching services:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load services',
        position: 'top',
      });
      setServiceList([]);
    } finally {
      setIsLoadingServices(false);
    }
  };
<<<<<<< HEAD
  
=======

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
  useEffect(() => {
    if (isServiceModalVisible) {
      console.log('Modal opened, calling fetchServices...');
      fetchServices();
    }
  }, [isServiceModalVisible]);
<<<<<<< HEAD
  
=======

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0

  // useEffect(() => {
  //   if (isServiceModalVisible && customerId && salonId) {
  //     fetchServices();
  //   }
  // }, [isServiceModalVisible, customerId, salonId]);

<<<<<<< HEAD
  
  
=======


>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0

  const getAllServicesList = async (customerIds: string, salonIds: string) => {
    try {
      setIsLoadingServices(true);
      const response = await getAllServiceList(customerIds, salonIds);
      console.log('Services API Response:', response);

      if (response?.data?.length > 0) {
        const formattedList = response.data.map((item: any) => ({
          label: item.serviceName,
          value: item._id,
          serviceAmount: item.serviceAmount,
          serviceName: item.serviceName
        }));
        console.log('Formatted Services:', formattedList);
        setServiceList(formattedList);
      } else {
        setServiceList([]);
      }
    } catch (error) {
      console.error('Error fetching service list:', error);
      setServiceList([]);
    } finally {
      setIsLoadingServices(false);
    }
  };
  useEffect(() => {
    if (isServiceModalVisible && customerId && salonId) {
      getAllServicesList(customerId, salonId);
    }
  }, [isServiceModalVisible, customerId, salonId]);

  // Add the capitalizeFirstLetter helper function if not already present
  const capitalizeFirstLetter = (string: string) => {
    return string.charAt(0).toUpperCase() + string.slice(1);
  };

  // Refresh employee list
  const refreshEmployeeList = async () => {
    try {
      const response = await getAllEmployeeList(customerId, idSalon);
      if (response?.data?.length > 0) {
        navigation.navigate('Employee', { refresh: true });
      }
    } catch (error) {
      console.error('Error refreshing employee list:', error);
    }
  };

<<<<<<< HEAD
   // Handle document (PDF) upload
   const handleCertificateUpload = async () => {
    try {
      const result = await DocumentPicker.pick({
        presentationStyle: 'fullScreen',
        allowMultiSelection: false,  // Changed to false to match profile update needs
        type: DocumentPicker.types.allFiles  // Changed to use correct type
=======
  // Handle document (PDF) upload
  // const handleCertificateUpload = async () => {
  //   try {
  //     const result = await DocumentPicker.pick({
  //       presentationStyle: 'fullScreen',
  //       allowMultiSelection: false,  // Changed to false to match profile update needs
  //       type: DocumentPicker.types.allFiles  // Changed to use correct type
  //     });

  //     if (result[0]) {
  //       const file = result[0];

  //       if (file.type === 'application/pdf' || file.name?.toLowerCase().endsWith('.pdf')) {
  //         const filePath = file.uri;
  //         const base64Data = await RNFS.readFile(filePath, 'base64');
  //         const pdfUrl = `data:application/pdf;base64,${base64Data}`;

  //         setEditableData(prev => ({
  //           ...prev,
  //           employeeCertificates: [
  //             ...(prev.employeeCertificates || []),
  //             {
  //               certificateName: file.name,
  //               certificateURL: pdfUrl,
  //               fileType: 'pdf'
  //             },
  //           ],
  //         }));

  //         Toast.show({
  //           type: 'success',
  //           text1: 'Certificate uploaded successfully',
  //           position: 'top',
  //         });
  //       } else {
  //         Toast.show({
  //           type: 'error',
  //           text1: 'Please select a PDF file',
  //           position: 'top',
  //         });
  //       }
  //     }
  //   } catch (error) {
  //     if (!DocumentPicker.isCancel(error)) {
  //       console.error('Error uploading certificate:', error);
  //       Toast.show({
  //         type: 'error',
  //         text1: 'Error uploading certificate',
  //         text2: 'Please try again',
  //         position: 'top',
  //       });
  //     }
  //   }
  // };

  const handleCertificateUpload = async () => {
    try {
      const result = await DocumentPicker.pick({
        presentationStyle: 'fullScreen',
        allowMultiSelection: false,
        type: [DocumentPicker.types.pdf],  // only allow PDF files
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
      });
  
      if (result[0]) {
        const file = result[0];
<<<<<<< HEAD
        
        if (file.type === 'application/pdf' || file.name?.toLowerCase().endsWith('.pdf')) {
          const filePath = file.uri;
          const base64Data = await RNFS.readFile(filePath, 'base64');
          const pdfUrl = `data:application/pdf;base64,${base64Data}`;
          
          setEditableData(prev => ({
            ...prev,
            employeeCertificates: [
              ...(prev.employeeCertificates || []),
              {
                certificateName: file.name,
                certificateURL: pdfUrl,
                fileType: 'pdf'
              },
            ],
          }));
  
          Toast.show({
            type: 'success',
            text1: 'Certificate uploaded successfully',
            position: 'top',
          });
        } else {
          Toast.show({
            type: 'error',
            text1: 'Please select a PDF file',
            position: 'top',
          });
        }
=======
        const filePath = file.uri;
  
        // Read file as base64
        const base64Data = await RNFS.readFile(filePath, 'base64');
        const pdfUrl = `data:application/pdf;base64,${base64Data}`;
  
        setEditableData(prev => ({
          ...prev,
          employeeCertificates: [
            ...(prev.employeeCertificates || []),
            {
              certificateName: file.name,
              certificateURL: pdfUrl,
              fileType: 'pdf',
            },
          ],
        }));
  
        Toast.show({
          type: 'success',
          text1: 'Certificate uploaded successfully',
          position: 'top',
        });
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
      }
    } catch (error) {
      if (!DocumentPicker.isCancel(error)) {
        console.error('Error uploading certificate:', error);
        Toast.show({
          type: 'error',
          text1: 'Error uploading certificate',
          text2: 'Please try again',
          position: 'top',
        });
      }
    }
  };
<<<<<<< HEAD
=======
  
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0

  // Handle image selection for certificate
  const handleImagePicker = () => {
    ImagePicker.launchImageLibrary(
      { mediaType: 'photo', includeBase64: true },
      response => {
        if (response.didCancel) {
          console.log('User cancelled image picker');
        } else if (response.errorMessage) {
          console.log('Image picker error:', response.errorMessage);
        } else if (response.assets && response.assets.length > 0) {
          const selectedImage = response.assets[0].base64;
          setCertificateBase64(selectedImage);
          setCertificatePreview(selectedImage); // Set the selected image for preview
        }
      },
    );
  };


  // To print
  // const handleCertificatePress = async (certificate: { fileType: string; certificateURL: any; certificateName: any; }) => {
  //   try {
  //     // Show loading toast
  //     Toast.show({
  //       type: 'info',
  //       text1: 'Preparing document for print...',
  //       position: 'top',
  //     });

  //     if (certificate.fileType === 'pdf') {
  //       await RNPrint.print({
  //         html: `<iframe src="${certificate.certificateURL}" width="100%" height="100%"></iframe>`,
  //         fileName: certificate.certificateName,
  //       });
  //     } else {
  //       // For images, use direct HTML rendering
  //       await RNPrint.print({
  //         html: `<img src="${certificate.certificateURL}" style="width: 100%; max-width: 100%;" />`,
  //         fileName: certificate.certificateName,
  //       });
  //     }

  //     Toast.show({
  //       type: 'success',
  //       text1: 'Print dialog opened',
  //       position: 'top',
  //     });
  //   } catch (error) {
  //     console.error('Error printing certificate:', error);
  //     Toast.show({
  //       type: 'error',
  //       text1: 'Unable to print certificate',
  //       text2: 'Please try again later',
  //       position: 'top',
  //     });
  //   }
  // };

  const handleCertificatePress = async (certificate: any) => {
<<<<<<< HEAD
  try {
    Toast.show({
      type: 'success',
      text1: 'Opening certificate...',
      position: 'top',
    });

    if (certificate.certificateURL?.includes('pdf')) {
      // Extract base64 data
      const base64Data = certificate.certificateURL.replace('data:application/pdf;base64,', '');
      
      // Create a temporary file path
      const tempFilePath = `${RNFS.CachesDirectoryPath}/temp_${Date.now()}.pdf`;
      
      // Write the PDF to temporary file
      await RNFS.writeFile(tempFilePath, base64Data, 'base64');

      // Open the PDF file using FileViewer
      await FileViewer.open(tempFilePath, {
        showOpenWithDialog: true,
        displayName: certificate.certificateName,
        onDismiss: () => {
          // Clean up the temporary file after viewing
          RNFS.unlink(tempFilePath)
            .then(() => console.log('Temp file cleaned up'))
            .catch(err => console.error('Error cleaning up temp file:', err));
        }
      });
    } else {
      // Handle image certificates
      await RNPrint.print({
        html: `
=======
    try {
      Toast.show({
        type: 'success',
        text1: 'Opening certificate...',
        position: 'top',
      });

      if (certificate.certificateURL?.includes('pdf')) {
        // Extract base64 data
        const base64Data = certificate.certificateURL.replace('data:application/pdf;base64,', '');

        // Create a temporary file path
        const tempFilePath = `${RNFS.CachesDirectoryPath}/temp_${Date.now()}.pdf`;

        // Write the PDF to temporary file
        await RNFS.writeFile(tempFilePath, base64Data, 'base64');

        // Open the PDF file using FileViewer
        await FileViewer.open(tempFilePath, {
          showOpenWithDialog: true,
          displayName: certificate.certificateName,
          onDismiss: () => {
            // Clean up the temporary file after viewing
            RNFS.unlink(tempFilePath)
              .then(() => console.log('Temp file cleaned up'))
              .catch(err => console.error('Error cleaning up temp file:', err));
          }
        });
      } else {
        // Handle image certificates
        await RNPrint.print({
          html: `
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
          <div style="text-align: center; padding: 20px;">
            <h2>${certificate.certificateName}</h2>
            <img src="${certificate.certificateURL}" style="width: 100%; max-width: 500px;" />
          </div>
        `,
<<<<<<< HEAD
      });
    }
  } catch (error) {
    console.error('Error opening certificate:', error);
    Toast.show({
      type: 'error',
      text1: 'Failed to open certificate',
      text2: 'Please try again',
      position: 'top',
    });
  }
};
=======
        });
      }
    } catch (error) {
      console.error('Error opening certificate:', error);
      Toast.show({
        type: 'error',
        text1: 'Failed to open certificate',
        text2: 'Please try again',
        position: 'top',
      });
    }
  };
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0

  // function setIsServiceModalVisible(arg0: boolean) {
  //   throw new Error('Function not implemented.');
  // }

  // function setShiftTimeModalVisible(arg0: boolean): void {
  //   throw new Error('Function not implemented.');
  // }

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#884EA0" />
        <Text style={{
          color: '#884EA0',
          fontSize: 15,
          fontWeight: '500',
          marginTop: 10,
          textAlign: 'center'
        }}>
          Loading Employee Details...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Gradient Header */}
      <LinearGradient
        colors={['#273186', '#E194D3']}
        start={{ x: 0.1, y: 0.1 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.headerGradient}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Image
              source={require('../../assets/Icons/arrowleft.png')}
              style={{
                height: responsiveHeight(4),
                width: responsiveHeight(4),

              }}
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Employee Profile</Text>
        </View>
      </LinearGradient>

      {/* Main Content */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.profileCard}>
          {/* Profile Info */}
          <View style={styles.profileInfo}>
            <View style={styles.avatarContainer}>
              <Image
                source={
                  editableData?.employeeGender === 'Female'
                    ? require('../../assets/Icons/femaleAvatar.png')
                    : editableData?.employeeGender === 'Male'
                      ? require('../../assets/Icons/maleAvatar.png')
                      : require('../../assets/Icons/userAvatar.png')
                }
                style={styles.profileImage}
              />
            </View>
            <Text style={styles.employeeName}>{capitalizeFirstLetter(editableData?.employeeName || 'N/A')}</Text>
            <Text style={styles.employeeRole}>{capitalizeFirstLetter(editableData?.employeeJobRole || 'N/A')}</Text>
          </View>

          {/* Employee Details */}
          <View style={styles.detailsContainer}>
            <Text style={styles.sectionTitle}>Personal Information</Text>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Email</Text>
              <Text style={styles.detailValue}>{editableData?.employeeEmail || 'N/A'}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Phone</Text>
              <Text style={styles.detailValue}>{editableData?.employeeMobileNumber || 'N/A'}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Address</Text>
              <Text style={styles.detailValue}>{editableData?.employeeAddress || 'N/A'}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Date of Birth</Text>
              {/* <Text style={styles.detailValue}>{editableData?.employeeDOB || 'N/A'}</Text> */}

              <Text style={styles.detailValue}>
<<<<<<< HEAD
  {editableData?.employeeDOB
    ? moment(editableData.employeeDOB, 'YYYY-MM-DD').format('DD/MM/YYYY')
    : 'N/A'}
</Text>
=======
                {editableData?.employeeDOB
                  ? moment(editableData.employeeDOB, 'DD/MM/YYYY').format('DD/MM/YYYY')
                  : 'N/A'}
              </Text>
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Joining Date</Text>
              <Text style={styles.detailValue}>{editableData?.employeeJoiningDate || 'N/A'}</Text>
            </View>
<<<<<<< HEAD
          </View>

          {/* Skills Section */}
          <View style={styles.sectionContainer}>
=======

            {/* Salary type */}
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>
                Salary type
              </Text>
              <Text
                style={{
                  fontSize: responsiveFontSize(1.8),
                  color: '#333',
                  flex: 2,
                  textAlign: 'right',
                }}>
                {employee?.employeeSalaryDetails?.type}
              </Text>
            </View>

            {/* If salary type is fixed */}
            {employee?.employeeSalaryDetails?.type === 'Fixed' && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>
                  Fixed salary
                </Text>
                <Text
                  style={{
                    fontSize: responsiveFontSize(1.8),
                    color: '#333',
                    flex: 2,
                    textAlign: 'right',
                  }}>
                  ₹{' '}
                  {employee?.employeeSalaryDetails?.salaryType?.fixedSalary
                    ?.fixedSalaryValue || ''}
                </Text>
              </View>
            )}

            {/* If salary type = commission */}
            {employee?.employeeSalaryDetails?.type === 'Commission' && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>
                  Commission
                </Text>
                <Text
                  style={{
                    fontSize: responsiveFontSize(1.8),
                    color: '#333',
                    flex: 2,
                    textAlign: 'right',
                  }}>
                  {employee?.employeeSalaryDetails?.salaryType?.commissionSalary
                    ?.commissionValue || ''}
                  %
                </Text>
              </View>
            )}

            {/* If salary type = Fixed + commission */}
            {employee?.employeeSalaryDetails?.type === 'Fixed + Commission' && (
              <>
                <View style={[styles.detailRow,]}>
                  <Text style={styles.detailLabel}>
                    Fixed salary
                  </Text>
                  <Text
                    style={{
                      fontSize: responsiveFontSize(1.8),
                      color: '#333',
                      flex: 2,
                      textAlign: 'right',
                    }}>
                    ₹{' '}
                    {employee?.employeeSalaryDetails?.salaryType?.fixedSalary
                      ?.fixedSalaryValue || ''}
                  </Text>
                </View>
              </>
            )}

            {/* If salary type = hourly */}
            {employee?.employeeSalaryDetails?.type === 'Hourly' && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>
                  Hourly Rate:
                </Text>
                <Text
                  style={{
                    fontSize: responsiveFontSize(1.8),
                    color: '#333',
                    flex: 2,
                    textAlign: 'right',
                  }}>
                  ₹{' '}
                  {employee?.employeeSalaryDetails?.salaryType?.hourlySalary
                    ?.perHourSalary || ''}
                  /hr
                </Text>
              </View>
            )}

          </View>

          {/* Skills Section */}
          {/* <View style={styles.sectionContainer}>
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
            <Text style={styles.sectionTitle}>Skills</Text>
            <View style={styles.skillsList}>
              {editableData?.employeeSkills?.map((skill, index) => (
                <View key={index} style={styles.skillChip}>
                  <Text style={styles.skillText}>{skill.skillName}</Text>
                </View>
              )) || <Text style={styles.noDataText}>No skills added</Text>}
            </View>
<<<<<<< HEAD
          </View>

          {/* Certificates Section */}
          <View style={styles.certificatesContainer}>
=======
          </View> */}

          <View style={[styles.sectionContainer]}>
            <Text style={[styles.sectionTitle,]}>Skills</Text>
            <View style={styles.skillsList}>
              {editableData?.employeeSkills?.length > 0 ? (
                editableData.employeeSkills.map((skill, index) => (
                  <View key={index} style={styles.skillChip}>
                    <Text style={styles.skillText}>{skill.skillName}</Text>
                  </View>
                ))
              ) : (
                <Text style={[styles.noDataText, {
                  marginTop: responsiveHeight(-4),
                }]}>No skills available</Text>
              )}
            </View>
          </View>


          {/* Certificates Section */}
          <View style={[styles.certificatesContainer, {
            marginTop: responsiveHeight(-2),
          }]}>
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
            <Text style={styles.sectionTitle}>Certificates</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {editableData?.employeeCertificates?.map((cert, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.certificateCard}
                  onPress={() => handleCertificatePress(cert)}
                >
                  <Image
                    source={require('../../assets/Icons/certificate.png')}
                    style={styles.certificateIcon}
                  />
                  <Text style={styles.certificateName}>{cert.certificateName}</Text>
                </TouchableOpacity>
              )) || <Text style={styles.noDataText}>No certificates added</Text>}
            </ScrollView>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => setIsEditModalVisible(true)}
            >
              <LinearGradient
                colors={['#273186', '#E194D3']}
                start={{ x: 0.1, y: 0.1 }}
                end={{ x: 1, y: 0.5 }}
                style={styles.gradientButton}
              >
                <Text style={styles.buttonText}>Edit Profile</Text>
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => setIsDeleteModalVisible(true)}
            >
              <Text style={styles.deleteButtonText}>Delete Employee</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Edit Modal */}
      {/* Edit modal */}
      <Modal isVisible={isEditModalVisible}
        animationIn="slideInUp"
        animationOut="slideOutDown"
        useNativeDriver={true}
        hideModalContentWhileAnimating={true}  // Add this line
        animationInTiming={300}  // Add this line
        animationOutTiming={300}
        backdropOpacity={0.3}
        style={{
          marginTop: responsiveHeight(15)
        }}>
        {/* <View style={styles.container2}> */}
        <KeyboardAvoidingView>
          <View style={{ borderRadius: responsiveWidth(5), overflow: 'hidden', backgroundColor: 'fff', marginBottom: responsiveHeight(7), }}>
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
              }}>Update Employee</Text>
            </LinearGradient>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ paddingBottom: responsiveHeight(5) }}
              style={{
                backgroundColor: '#fff',
                borderBottomLeftRadius: responsiveWidth(5),
                borderBottomRightRadius: responsiveWidth(5),
                paddingTop: responsiveHeight(2),
                paddingBottom: responsiveHeight(20),
                shadowColor: '#000',
                shadowOpacity: 0.08,
                shadowRadius: 8,
                elevation: 5,
                marginBottom: responsiveHeight(6),
              }}>
              {/* Name Input */}
              <View>
                <TextInput
                  style={styles.input}
                  placeholder="Employee name *"
                  placeholderTextColor={'grey'}
                  value={editableData.employeeName}
                  onChangeText={text =>
                    handleInputChange('employeeName', text)
                  }
                />
<<<<<<< HEAD
                 {validationErrors.employeeName ? (
                <Text
                  style={{
                    color: 'red',
                    fontSize: 10,
                    marginLeft: responsiveWidth(6),
                    marginTop: 4,
                  }}>
                  {validationErrors.employeeName}
                </Text>
              ) : null}
=======
                {validationErrors.employeeName ? (
                  <Text
                    style={{
                      color: 'red',
                      fontSize: 10,
                      marginLeft: responsiveWidth(6),
                      marginTop: 4,
                    }}>
                    {validationErrors.employeeName}
                  </Text>
                ) : null}
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
              </View>

              {/* Mobile Number */}
              <View>
                <TextInput
                  style={styles.input}
                  placeholder="Mobile number *"
                  placeholderTextColor={'grey'}
                  value={editableData.employeeMobileNumber}
                  onChangeText={text =>
                    handleInputChange('employeeMobileNumber', text)
                  }
                  keyboardType="numeric"
                />
                {validationErrors.employeeMobileNumber ? (
<<<<<<< HEAD
                <Text
                  style={{
                    color: 'red',
                    fontSize: 10,
                    marginLeft: responsiveWidth(6),
                    marginTop: 4,
                  }}>
                  {validationErrors.employeeMobileNumber}
                </Text>
              ) : null}
=======
                  <Text
                    style={{
                      color: 'red',
                      fontSize: 10,
                      marginLeft: responsiveWidth(6),
                      marginTop: 4,
                    }}>
                    {validationErrors.employeeMobileNumber}
                  </Text>
                ) : null}
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
              </View>

              {/* Email */}
              <View>
                <TextInput
                  style={styles.input}
                  placeholder="Email *"
                  placeholderTextColor={'grey'}
                  value={editableData.employeeEmail}
                  onChangeText={text =>
                    handleInputChange('employeeEmail', text)
                  }
                  keyboardType="email-address"
                />
                {validationErrors.employeeEmail ? (
<<<<<<< HEAD
                <Text
                  style={{
                    color: 'red',
                    fontSize: 10,
                    marginLeft: responsiveWidth(6),
                    marginTop: 4,
                  }}>
                  {validationErrors.employeeEmail}
                </Text>
              ) : null}
=======
                  <Text
                    style={{
                      color: 'red',
                      fontSize: 10,
                      marginLeft: responsiveWidth(6),
                      marginTop: 4,
                    }}>
                    {validationErrors.employeeEmail}
                  </Text>
                ) : null}
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
              </View>

              {/*  Date of birth */}
              <View style={{ position: 'relative', zIndex: 999 }}>
                <TouchableOpacity
                  //   for calendar -> inputs2
                  style={{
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
                    fontSize: responsiveFontSize(1.8),
                    elevation: 0,
                    shadowOpacity: 0,
                    shadowRadius: 0,
                    shadowOffset: { width: 0, height: 0 },
                    justifyContent: 'space-between',
                  }}
                  onPress={() => setShowDatePicker(true)}>
                  <Text
                    style={{
                      color: editableData.employeeDOB ? 'black' : 'grey',
                      fontSize: responsiveFontSize(1.7),
                      marginLeft: 6,
                    }}>
<<<<<<< HEAD
                    
                    {/* {editableData.employeeDOB || 'Date of birth'} */}
                    {editableData.employeeDOB
    ? moment(editableData.employeeDOB, 'YYYY-MM-DD').format('DD/MM/YYYY')
    : 'Date of birth'}
=======

                    {/* {editableData.employeeDOB || 'Date of birth'} */}
                    {editableData.employeeDOB
                      ? moment(editableData.employeeDOB, 'YYYY-MM-DD').format('DD/MM/YYYY')
                      : 'Date of birth'}
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                  </Text>
                  <Image
                    source={require('../../assets/Icons/inputfieldCalendar.png')}
                    style={{
                      width: 15,
                      height: 15,
                      marginRight: responsiveWidth(1),
                      alignSelf: 'center',
                    }}
                  />
                </TouchableOpacity>

                {showDatePicker && (
<<<<<<< HEAD
                  <DateTimePicker
                    value={
                      editableData.employeeDOB
                        ? moment(editableData.employeeDOB, 'DD/MM/YYYY').toDate()
=======
                  // <DateTimePicker
                  //   value={
                  //     editableData.employeeDOB
                  //       ? moment(editableData.employeeDOB, 'DD/MM/YYYY').toDate()
                  //       : new Date()
                  //   }
                  //   mode="date"
                  //   display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  //   onChange={(event, selectedDate) => {
                  //     setShowDatePicker(false);
                  //     if (selectedDate) {
                  //       setDate(selectedDate);
                  //       const formattedDate = selectedDate.toISOString().split('T')[0];
                  //       const displayFormat = moment(formattedDate).format('DD/MM/YYYY');
                  //       setSelectedDOB(displayFormat);
                  //       handleInputChange('employeeDOB', formattedDate);
                  //     }
                  //   }}
                  //   maximumDate={new Date()}
                  // />
                  <DateTimePicker
                    value={
                      editableData.employeeDOB
                        ? moment(editableData.employeeDOB, 'YYYY-MM-DD').toDate()
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                        : new Date()
                    }
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={(event, selectedDate) => {
<<<<<<< HEAD
                      setShowDatePicker(false);
                      if (selectedDate) {
=======
                      if (event.type === 'set' && selectedDate) {
                        // User picked a date
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                        setDate(selectedDate);
                        const formattedDate = selectedDate.toISOString().split('T')[0];
                        const displayFormat = moment(formattedDate).format('DD/MM/YYYY');
                        setSelectedDOB(displayFormat);
                        handleInputChange('employeeDOB', formattedDate);
                      }
<<<<<<< HEAD
                    }}
                    maximumDate={new Date()}
                  />
=======
                      // For both set/cancel, hide the date picker
                      setShowDatePicker(false);
                    }}
                    maximumDate={new Date()}
                  />

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                )}
              </View>

              {/* Gender Selection */}
              <View>
                <Dropdown
                  style={styles.input}
                  itemTextStyle={{ color: 'black' }}
                  placeholderStyle={{
                    justifyContent: 'center',
                    alignItems: 'center',
                    fontSize: responsiveFontSize(1.8),
                    color: '#999999', // Subtle gray placeholder text
                    fontFamily: 'Roboto-Regular',
                  }}
                  selectedTextStyle={{
                    fontSize: responsiveFontSize(1.6),
                    color: 'black',
                    fontFamily: 'Roboto-Medium',
                  }}
                  data={genderData}
                  maxHeight={300}
                  labelField="label"
                  valueField="value"
                  placeholder="Gender"
                  value={editableData.employeeGender}
                  onChange={item => {
                    handleInputChange('employeeGender', item.value);
                  }}
                  iconStyle={{
                    tintColor: '#8A2BE2',
                    marginRight: responsiveWidth(5),
                  }} // Change the icon color here and applying right margin

                  //added
                  containerStyle={{
                    borderRadius: 10,
                    backgroundColor: '#FFFFFF',
                    // shadowColor: '#000',
                    // shadowOffset: { width: 0, height: 2 },
                    // shadowOpacity: 0.1,
                    // shadowRadius: 4,
                    // elevation: 3,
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

              {/* Address */}
              <View>
                <TextInput
                  style={styles.input}
                  placeholder="Address"
                  placeholderTextColor={'grey'}
                  value={editableData.employeeAddress}
                  onChangeText={text =>
                    handleInputChange('employeeAddress', text)
                  }
                />
              </View>

              {/* Job Role */}
              <View>
                <TextInput
                  style={styles.input}
                  placeholder="Job role *"
                  placeholderTextColor={'grey'}
                  value={editableData.employeeJobRole}
                  onChangeText={text =>
                    handleInputChange('employeeJobRole', text)
                  }
                />
                {validationErrors.employeeJobRole ? (
<<<<<<< HEAD
                <Text
                  style={{
                    color: 'red',
                    fontSize: 10,
                    marginLeft: responsiveWidth(6),
                    marginTop: 4,
                  }}>
                  {validationErrors.employeeJobRole}
                </Text>
              ) : null}
=======
                  <Text
                    style={{
                      color: 'red',
                      fontSize: 10,
                      marginLeft: responsiveWidth(6),
                      marginTop: 4,
                    }}>
                    {validationErrors.employeeJobRole}
                  </Text>
                ) : null}
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
              </View>

              {/* Joining Date */}
              {/* <View>
                <TouchableOpacity
                  onPress={() =>
                    setJoiningCalendarVisible(!joiningCalendarVisible)
                  }
                  style={{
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
                    fontSize: responsiveFontSize(1.8),
                    elevation: 0,
                    shadowOpacity: 0,
                    shadowRadius: 0,
                    shadowOffset: { width: 0, height: 0 },
                    justifyContent: 'space-between',
                  }}>
                  <Text
                    style={{
                      color: editableData.employeeJoiningDate
                        ? 'black'
                        : 'grey',
                      fontSize: responsiveFontSize(1.5),
                      marginLeft: 6,
                    }}>
                    {editableData.employeeJoiningDate || 'Joining Date'}
                  </Text>
                  <Image
                    source={require('../../assets/Icons/inputfieldCalendar.png')}
                    style={{
                      width: 15,
                      height: 15,
                      marginRight: responsiveWidth(1),
                      alignSelf: 'center',
                    }}
                  />
                </TouchableOpacity>

                {joiningCalendarVisible && (
                    <View
                      style={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        zIndex: 999,
                        width: responsiveWidth(80),
                        marginTop: 10,
                        marginLeft: responsiveWidth(6),
                      }}>
                      <CustomDatePicker
                        onDateSelect={date => handleDateChange(date, 'joining')}
                        selectedDate={
                          selectedDate
                            ? moment(selectedDate, 'DD/MM/YYYY').format(
                                'YYYY-MM-DD',
                              )
                            : undefined
                        }
                        onClose={() => setJoiningCalendarVisible(false)}
                      />
                    </View>
                  )}
              </View> */}

<<<<<<< HEAD
<View>
  <TouchableOpacity
    onPress={() => setShowJoiningDatePicker(true)}
    style={{
      height: responsiveHeight(5),
      width: responsiveWidth(80),
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 0,
      borderColor: '#e5e5e5',
      borderRadius: responsiveWidth(2),
      backgroundColor: '#f5f5f5',
      marginTop: responsiveHeight(2),
      marginLeft: responsiveHeight(2.5),
      paddingHorizontal: 15,
      fontSize: responsiveFontSize(1.8),
      elevation: 0,
      shadowOpacity: 0,
      shadowRadius: 0,
      shadowOffset: { width: 0, height: 0 },
      justifyContent: 'space-between',
    }}>
    <Text
      style={{
        color: editableData.employeeJoiningDate ? 'black' : 'grey',
        fontSize: responsiveFontSize(1.7),
        marginLeft: 6,
      }}>
      {editableData.employeeJoiningDate || 'Date of joining *'}
    </Text>
    <Image
      source={require('../../assets/Icons/inputfieldCalendar.png')}
      style={{
        width: 15,
        height: 15,
        marginRight: responsiveWidth(1),
        alignSelf: 'center',
      }}
    />
  </TouchableOpacity>

  {validationErrors.employeeJoiningDate ? (
                <Text
                  style={{
                    color: 'red',
                    fontSize: 10,
                    marginLeft: responsiveWidth(6),
                    marginTop: 4,
                  }}>
                  {validationErrors.employeeJoiningDate}
                </Text>
              ) : null}

  {showJoiningDatePicker && (
    <DateTimePicker
      value={
        editableData.employeeJoiningDate
          ? moment(editableData.employeeJoiningDate, 'DD/MM/YYYY').toDate()
          : new Date()
      }
      mode="date"
      display={Platform.OS === 'ios' ? 'spinner' : 'default'}
      onChange={(event, selectedDate) => {
        setShowJoiningDatePicker(false);
        if (selectedDate) {
          const formattedDate = moment(selectedDate).format('DD/MM/YYYY');
          setEditableData(prev => ({
            ...prev,
            employeeJoiningDate: formattedDate,
          }));
        }
      }}
      maximumDate={new Date()}
    />
  )}
</View>
=======
              <View>
                <TouchableOpacity
                  onPress={() => setShowJoiningDatePicker(true)}
                  style={{
                    height: responsiveHeight(5),
                    width: responsiveWidth(80),
                    flexDirection: 'row',
                    alignItems: 'center',
                    borderWidth: 0,
                    borderColor: '#e5e5e5',
                    borderRadius: responsiveWidth(2),
                    backgroundColor: '#f5f5f5',
                    marginTop: responsiveHeight(2),
                    marginLeft: responsiveHeight(2.5),
                    paddingHorizontal: 15,
                    fontSize: responsiveFontSize(1.8),
                    elevation: 0,
                    shadowOpacity: 0,
                    shadowRadius: 0,
                    shadowOffset: { width: 0, height: 0 },
                    justifyContent: 'space-between',
                  }}>
                  <Text
                    style={{
                      color: editableData.employeeJoiningDate ? 'black' : 'grey',
                      fontSize: responsiveFontSize(1.7),
                      marginLeft: 6,
                    }}>
                    {editableData.employeeJoiningDate || 'Date of joining *'}
                  </Text>
                  <Image
                    source={require('../../assets/Icons/inputfieldCalendar.png')}
                    style={{
                      width: 15,
                      height: 15,
                      marginRight: responsiveWidth(1),
                      alignSelf: 'center',
                    }}
                  />
                </TouchableOpacity>

                {validationErrors.employeeJoiningDate ? (
                  <Text
                    style={{
                      color: 'red',
                      fontSize: 10,
                      marginLeft: responsiveWidth(6),
                      marginTop: 4,
                    }}>
                    {validationErrors.employeeJoiningDate}
                  </Text>
                ) : null}

                {showJoiningDatePicker && (
                  <DateTimePicker
                    value={
                      editableData.employeeJoiningDate
                        ? moment(editableData.employeeJoiningDate, 'DD/MM/YYYY').toDate()
                        : new Date()
                    }
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={(event, selectedDate) => {
                      setShowJoiningDatePicker(false);
                      if (selectedDate) {
                        const formattedDate = moment(selectedDate).format('DD/MM/YYYY');
                        setEditableData(prev => ({
                          ...prev,
                          employeeJoiningDate: formattedDate,
                        }));
                      }
                    }}
                    maximumDate={new Date()}
                  />
                )}
              </View>
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0


              {/* Shift Time */}
              <View style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 35, //Adjust spacing between elements if needed
              }}>
                <TouchableOpacity
                  style={{
                    height: responsiveHeight(5),
                    width: responsiveWidth(80),
                    borderWidth: 0,
                    borderColor: '#e5e5e5',
                    borderRadius: responsiveWidth(2),
                    backgroundColor: '#f5f5f5',
                    color: 'black',
                    marginTop: responsiveHeight(2),
                    marginLeft: responsiveHeight(2.5),

                    paddingLeft: 25, // Adjust spacing for text
                    fontSize: responsiveFontSize(1.8),
                    elevation: 0, // Remove shadow on Android
                    shadowOpacity: 0, // No shadow opacity on iOS
                    shadowRadius: 0, // No shadow radius on iOS
                    shadowOffset: { width: 0, height: 0 }, // No shadow offset on iOS
                  }}
                  onPress={() => setShiftTimeModalVisible(true)}>
                  <Text
                    style={[
                      {
                        fontSize: responsiveFontSize(1.8),
                        color: '#999999', // Subtle gray placeholder text
                        fontFamily: 'Roboto-Regular',
                        justifyContent: 'center',
                        alignItems: 'center',
                        marginTop: responsiveHeight(1.5),
                      },
                      {
                        color: editableData?.employeeShiftTime?.length
                          ? 'black'
                          : 'grey',
                      },
                    ]}>
                    {editableData?.employeeShiftTime?.length
                      ? 'View shift time'
                      : 'Shift time '}
                  </Text>
                </TouchableOpacity>

                <Modal
                  visible={shiftTimeModalVisible}
                  transparent={true}
                  animationType="slide"
                  onRequestClose={() => setShiftTimeModalVisible(false)}>
                  <View style={{
                    flex: 1,
                    justifyContent: 'center',
                    alignItems: 'center',
                    backgroundColor: 'rgba(0, 0, 0, 0.3)',
                    // backgroundColor: 'red',
                    maxHeight: '100%',
                    marginBottom: -40,
                  }}>
                    <View style={{
<<<<<<< HEAD
                       backgroundColor: 'white',
                       borderRadius: 10,
                       width: '90%',
                       maxHeight: '80%',
                    }}>
                      <View style={{
                         padding: 15,
                         // borderBottomWidth: 1,
                         // borderBottomColor: '#eee',
                         display: 'flex',
                         flexDirection: 'row',
                         justifyContent: 'space-between',
=======
                      backgroundColor: 'white',
                      borderRadius: 10,
                      width: '90%',
                      maxHeight: '80%',
                    }}>
                      <View style={{
                        padding: 15,
                        // borderBottomWidth: 1,
                        // borderBottomColor: '#eee',
                        display: 'flex',
                        flexDirection: 'row',
                        justifyContent: 'space-between',
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                      }}>
                        <Text style={{
                          fontSize: 16,
                          fontWeight: '600',
                          color: '#000',
                        }}>
                          Add Shift Time
                        </Text>
                        <TouchableOpacity
                          onPress={() => setShiftTimeModalVisible(false)}
                          style={{
                            height: responsiveHeight(3),
                            width: responsiveWidth(6),
                            backgroundColor: '#F4F6F8',
                            borderRadius: 20,
                            alignItems: 'center',
                            justifyContent: 'center', // Added this to center vertically
                            display: 'flex', // Added to ensure proper flexbox behavior
                          }}>
                          <Text style={{
                            color: 'black',
                            fontWeight: '800',
                            fontSize: responsiveFontSize(1.3),
                          }}>✕</Text>
                        </TouchableOpacity>
                      </View>

                      <ScrollView style={{
                        padding: 15,
                      }}>
                        {Object.entries(workingHours).map(([day, hours]) => (
                          <View key={day} style={{
                            flexDirection: 'row',
<<<<<<< HEAD
    alignItems: 'center',
    marginBottom: 15,
=======
                            alignItems: 'center',
                            marginBottom: 15,
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                          }}>
                            <Text style={{
                              width: 40,
                              fontSize: 12,
                              color: '#000',
                            }}>{day}</Text>
                            <View style={{
                              flex: 1,
                              flexDirection: 'row',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                            }}>
                              <TouchableOpacity
                                style={{
                                  borderWidth: 1,
<<<<<<< HEAD
    borderColor: '#ddd',
    borderRadius: 5,
    padding: 5,
    width: 50,
    height: 30,
    textAlign: 'center',
    justifyContent: 'center',
    fontSize: 12,
=======
                                  borderColor: '#ddd',
                                  borderRadius: 5,
                                  padding: 5,
                                  width: 50,
                                  height: 30,
                                  textAlign: 'center',
                                  justifyContent: 'center',
                                  fontSize: 12,
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                                }}
                                onPress={() => {
                                  setActiveTimeField({ day, field: 'start' });
                                  setTimePickerVisible(true);
                                }}>
                                <Text style={{
<<<<<<< HEAD
                                      color: 'grey',
                                    }}>
=======
                                  color: 'grey',
                                }}>
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                                  {hours.start ||
                                    // employee?.employeeShiftTime?.find(
                                    //   shift => shift.day === day,
                                    // )?.start
                                    employee?.employeeShiftTime &&
                                    Array.isArray(employee.employeeShiftTime) &&
                                    employee.employeeShiftTime.find(shift => shift.day === day)?.start
                                    ||
                                    '00:00'}
                                </Text>
                              </TouchableOpacity>

                              <TouchableOpacity
                                style={{
                                  backgroundColor: '#f0f0f0',
<<<<<<< HEAD
    padding: 5,
    borderRadius: 5,
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
=======
                                  padding: 5,
                                  borderRadius: 5,
                                  width: 30,
                                  height: 30,
                                  alignItems: 'center',
                                  justifyContent: 'center',
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                                }}
                                onPress={() => {
                                  setWorkingHours(prev => ({
                                    ...prev,
                                    [day]: {
                                      ...prev[day],
                                      period:
                                        prev[day].period === 'AM'
                                          ? 'PM'
                                          : 'AM',
                                    },
                                  }));
                                }}>
                                <Text style={{
                                  color: '#000',
                                  fontSize: 10,
                                }}>
                                  {hours.period ||
                                    employee?.employeeShiftTime?.find(
                                      shift => shift.day === day,
                                    )?.startPeriod ||
                                    'AM'}
                                </Text>
                              </TouchableOpacity>

                              <Text style={{
                                marginHorizontal: 10,
                                color: '#000',
                              }}>to</Text>

                              <TouchableOpacity
                                style={{
                                  borderWidth: 1,
<<<<<<< HEAD
    borderColor: '#ddd',
    borderRadius: 5,
    padding: 5,
    width: 50,
    height: 30,
    textAlign: 'center',
    justifyContent: 'center',
    fontSize: 12,
=======
                                  borderColor: '#ddd',
                                  borderRadius: 5,
                                  padding: 5,
                                  width: 50,
                                  height: 30,
                                  textAlign: 'center',
                                  justifyContent: 'center',
                                  fontSize: 12,
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                                }}
                                onPress={() => {
                                  setActiveTimeField({ day, field: 'end' });
                                  setTimePickerVisible(true);
                                }}>
                                {/* <Text style={styles.timeText}>
                                    {hours.end ||
                                      employee?.employeeShiftTime?.find(
                                        shift => shift.day === day,
                                      )?.end ||
                                      '00:00'}
                                  </Text> */}
                                <Text style={{
<<<<<<< HEAD
                                      color: 'grey',
                                    }}>
=======
                                  color: 'grey',
                                }}>
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                                  {hours.end ||
                                    (Array.isArray(employee?.employeeShiftTime) &&
                                      employee.employeeShiftTime.find(shift => shift.day === day)?.end) ||
                                    '00:00'}
                                </Text>

                              </TouchableOpacity>

                              <TouchableOpacity
                                style={{
                                  backgroundColor: '#f0f0f0',
<<<<<<< HEAD
    padding: 5,
    borderRadius: 5,
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
=======
                                  padding: 5,
                                  borderRadius: 5,
                                  width: 30,
                                  height: 30,
                                  alignItems: 'center',
                                  justifyContent: 'center',
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                                }}
                                onPress={() => {
                                  setWorkingHours(prev => ({
                                    ...prev,
                                    [day]: {
                                      ...prev[day],
                                      period:
                                        prev[day].period === 'AM'
                                          ? 'PM'
                                          : 'AM',
                                    },
                                  }));
                                }}>
                                <Text style={{
                                  color: '#000',
                                  fontSize: 10,
                                }}>
                                  {hours.period ||
                                    employee?.employeeShiftTime?.find(
                                      shift => shift.day === day,
                                    )?.endPeriod ||
                                    'AM'}
                                </Text>
                              </TouchableOpacity>
                            </View>
                          </View>
                        ))}
                      </ScrollView>

                      <View
                        style={{
                          bottom: 0,
                          left: 0,
                          right: 0,
                          display: 'flex',
                          flexDirection: 'row',
                          justifyContent: 'space-between',
                          paddingHorizontal: responsiveWidth(4),
                          // gap: 60,
                          paddingBottom: responsiveHeight(4),
                          height: responsiveHeight(10),
                        }}>
                        <TouchableOpacity
                          onPress={() => setShiftTimeModalVisible(false)}>
                          <View style={{
<<<<<<< HEAD
                backgroundColor: '#fff',
                borderRadius: 10,
                borderWidth: 1.5,
                borderColor: '#E8E7E7',
                flex: 1,
                height: 48,
                justifyContent: 'center',
                alignItems: 'center',
                marginHorizontal: responsiveWidth(2),
                marginRight: 6,
                paddingHorizontal: responsiveWidth(5),
              }}>
=======
                            backgroundColor: '#fff',
                            borderRadius: 10,
                            borderWidth: 1.5,
                            borderColor: '#E8E7E7',
                            flex: 1,
                            height: 48,
                            justifyContent: 'center',
                            alignItems: 'center',
                            marginHorizontal: responsiveWidth(2),
                            marginRight: 6,
                            paddingHorizontal: responsiveWidth(5),
                          }}>
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                            <Text style={{ color: '#888282', fontWeight: '700', fontSize: 14 }}>Cancel</Text>
                          </View>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={{
                            height: responsiveHeight(6),
<<<<<<< HEAD
    width: responsiveWidth(30),
    backgroundColor: '#ffffff',
    marginTop: responsiveHeight(1),
    borderRadius: responsiveWidth(3),
    // borderWidth: 2,
    justifyContent: 'center',
    // borderColor: 'rgba(141, 75, 205, 1)',
    borderColor: '#E8E7E7',
    // shadowColor: '#000',
    // shadowOffset: {width: 0, height: 2},
    // shadowOpacity: 0.25,
    // shadowRadius: 3.84,
    elevation: 2, // For Android shadow
                          }}
                          onPress={handleSaveShiftTimes}>

<LinearGradient
                  colors={['#273186', '#E194D3']}
                  start={{ x: 0.1, y: 0.1 }}
                  end={{ x: 1, y: 0.5 }}
                  style={{
                    borderRadius: 10,
                    height: 48,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                          <Text style={{
                            color: 'white',
                            textAlign: 'center',
                            fontWeight: '800',
                            fontSize: responsiveFontSize(2),
                            // marginTop: responsiveHeight(1.5),
                            justifyContent: 'center',
                            alignItems: 'center',
                          }}>Add</Text>
=======
                            width: responsiveWidth(30),
                            backgroundColor: '#ffffff',
                            marginTop: responsiveHeight(1),
                            borderRadius: responsiveWidth(3),
                            // borderWidth: 2,
                            justifyContent: 'center',
                            // borderColor: 'rgba(141, 75, 205, 1)',
                            borderColor: '#E8E7E7',
                            // shadowColor: '#000',
                            // shadowOffset: {width: 0, height: 2},
                            // shadowOpacity: 0.25,
                            // shadowRadius: 3.84,
                            elevation: 2, // For Android shadow
                          }}
                          onPress={handleSaveShiftTimes}>

                          <LinearGradient
                            colors={['#273186', '#E194D3']}
                            start={{ x: 0.1, y: 0.1 }}
                            end={{ x: 1, y: 0.5 }}
                            style={{
                              borderRadius: 10,
                              height: 48,
                              justifyContent: 'center',
                              alignItems: 'center',
                            }}
                          >
                            <Text style={{
                              color: 'white',
                              textAlign: 'center',
                              fontWeight: '800',
                              fontSize: responsiveFontSize(2),
                              // marginTop: responsiveHeight(1.5),
                              justifyContent: 'center',
                              alignItems: 'center',
                            }}>Add</Text>
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                          </LinearGradient>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </Modal>

                <DateTimePickerModal
                  isVisible={isTimePickerVisible}
                  mode="time"
                  onConfirm={handleTimeChange}
                  onCancel={() => setTimePickerVisible(false)}
                />
              </View>

              {/* Skill */}
              {/* Add Skill Section */}
              <View style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 35, //Adjust spacing between elements if needed
              }}>
                <Dropdown
                  style={{
                    height: responsiveHeight(5), // Adjust as per your design
                    width: responsiveWidth(66),
                    borderWidth: 0, // Keeps a subtle border
                    borderColor: '#e5e5e5', // Light gray for border
                    borderRadius: responsiveWidth(2), // Rounded corners
                    backgroundColor: '#f5f5f5', // Light gray background
                    color: 'black', // Text color
                    marginTop: responsiveHeight(2),
                    marginLeft: responsiveHeight(2.5),
                    paddingLeft: 25, // Adjust spacing for text
                    fontSize: responsiveFontSize(1.8), // Adjust font size if required
                    elevation: 0, // Remove shadow on Android
                    shadowOpacity: 0, // No shadow opacity on iOS
                    shadowRadius: 0, // No shadow radius on iOS
                    shadowOffset: { width: 0, height: 0 }, // No shadow offset on iOS
                  }}
                  itemTextStyle={{
                    color: '#000000',
                    fontSize: responsiveFontSize(1.8),
                    fontFamily: 'Roboto-Regular',
                    fontWeight: '500'
                  }}
                  placeholderStyle={[
                    {
                      color: '#666666',
                      fontSize: responsiveFontSize(1.8),
                      fontFamily: 'Roboto-Regular',
                      fontWeight: '400'
                    },
                    { color: selectedSkills.length > 0 ? 'black' : 'grey' }
                  ]}
                  selectedTextStyle={{
                    color: '#000000',
                    fontSize: responsiveFontSize(1.8),
                    fontFamily: 'Roboto-Regular',
                    fontWeight: '500'
                  }}
<<<<<<< HEAD
                  
=======

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                  // data={skills.map(skill => ({
                  //   label: skill.skillName,
                  //   value: skill.skillId,
                  //   ...skill
                  // }))}
                  data={
                    skills.length === 0
                      ? [{ skillName: 'No skills found', skillId: 'no-skill', disabled: true }]
                      : skills
                  }
                  maxHeight={300}
                  labelField="skillName"
                  valueField="skillId"
                  // placeholder={
                  //   selectedSkills.length > 0
                  //     ? selectedSkills.map(skill => skill.skillName).join(', ')
                  //     : isLoadingSkills
                  //       ? "Loading skills..."
                  //       : "Select skills"
                  // }
                  placeholder={
                    skills.length === 0
                      ? "Create skill"
                      : selectedSkills.length > 0
                        ? selectedSkills.length > 3
                          ? selectedSkills.slice(0, 3).map(skill => skill.skillName).join(', ') + '...'
                          : selectedSkills.map(skill => skill.skillName).join(', ')
                        : "Select skills"
                  }
                  // value={selectedSkills.map(skill => skill.skillId)}
                  value={selectedSkills
                    .filter(skill => skill.skillId !== 'no-skill')
                    .map(skill => skill.skillId)
                  }
                  search
                  searchPlaceholder="Search skills..."
                  multi={true}
                  disable={isLoadingSkills}
                  renderItem={item => (
                    <View style={{
                      height: responsiveHeight(5),
<<<<<<< HEAD
    width: responsiveWidth(80), // Width for dropdown
    borderWidth: 0,
    borderColor: '#e5e5e5', // Light gray border
    borderRadius: responsiveWidth(2), // Rounded corners
    backgroundColor: '#f9f9f9', // Subtle gray background
    justifyContent: 'center', // Align placeholder/selected text in center
    // marginBottom: 10,
                    }}>
                      <Text style={[
                        {fontSize: responsiveFontSize(1.8),
                          color: 'grey',
                          fontFamily: 'Roboto-Regular',},
=======
                      width: responsiveWidth(80), // Width for dropdown
                      borderWidth: 0,
                      borderColor: '#e5e5e5', // Light gray border
                      borderRadius: responsiveWidth(2), // Rounded corners
                      backgroundColor: '#f9f9f9', // Subtle gray background
                      justifyContent: 'center', // Align placeholder/selected text in center
                      // marginBottom: 10,
                    }}>
                      <Text style={[
                        {
                          fontSize: responsiveFontSize(1.8),
                          color: 'grey',
                          fontFamily: 'Roboto-Regular',
                        },
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                        { color: selectedSkills.some(skill => skill.skillId === item.skillId) ? '#8A2BE2' : 'black' }
                      ]}> {item.skillName}</Text>
                    </View>
                  )}
                  renderSelectedItem={() => (
                    <View style={[styles.selectedItem, { width: '100%' }]}>
                      <Text
                        style={[
                          styles.selectedTextStyle,
                          {
                            overflow: 'hidden',
                            width: '100%',
                          },
                        ]}
                        numberOfLines={1}
                        ellipsizeMode="tail">
                        {selectedSkills.map(skill => skill.skillName).join(', ')}
                      </Text>
                    </View>
                  )}
                  onChange={handleSkillSelect} // Ensure this function updates both selectedSkills and editableData
                  // iconStyle={{
                  //   tintColor: '#8A2BE2',
                  //   marginRight: responsiveWidth(5),
                  // }}
                  iconStyle={{
                    tintColor: '#8A2BE2',
                    marginRight: responsiveWidth(5),
                    display: skills.length === 0 ? 'none' : 'flex'
                  }}
                />
<<<<<<< HEAD
                
=======

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0


                {/* Add Skill Button */}
                <TouchableOpacity
                  onPress={() => setShowAddSkillModal(true)}
                  style={{
                    right: responsiveWidth(5),
                    // bottom: responsiveHeight(14),
                    alignItems: 'flex-end',
                    justifyContent: 'flex-end',
                    marginTop: responsiveHeight(2),
                  }}>
                  <LinearGradient
                    colors={['#E194D3', '#273186']}
                    start={{ x: 0.65, y: 0.95 }}
                    end={{ x: 0.41, y: 0.01 }}
                    locations={[0, 1]}
                    style={{
                      height: responsiveHeight(4),
                      width: responsiveHeight(4),
                      borderRadius: responsiveHeight(3),
                      justifyContent: 'center',
                      alignItems: 'center',
                      overflow: 'hidden',
                    }}
                  >
                    <Text style={{
                      color: 'white', // "+" sign color
                      fontSize: responsiveFontSize(2.5), // Size of the "+" sign
                      fontWeight: '400', // Bold text
                      textAlign: 'center',
                    }}>+</Text>
                  </LinearGradient>
                </TouchableOpacity>

                {/* Add Skill Modal */}
                <Modal
<<<<<<< HEAD
  visible={showAddSkillModal}
  hideModalContentWhileAnimating={true}
  animationInTiming={300}
  animationOutTiming={300}
  style={{ justifyContent: 'center', alignItems: 'center', margin: 0, 
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 20,
   }}
>
  {/* ✅ Black background with opacity 0.5 */}
  <View style={{
    // flex: 1,
    borderRadius: 20, width: '85%',
  }}>
    <View style={{ backgroundColor: '#fff',
    borderTopLeftRadius: responsiveWidth(8),
    borderTopRightRadius: responsiveWidth(8),
    borderBottomLeftRadius: responsiveWidth(8),
    borderBottomRightRadius: responsiveWidth(8),
    overflow: 'hidden',
    maxHeight: responsiveHeight(60),
    width: '100%',}}>
      <View>
        <LinearGradient
          colors={['#273186', '#E194D3']}
          start={{ x: 0.1, y: 0.1 }}
          end={{ x: 1, y: 0.5 }}
          style={{
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            paddingVertical: 22,
            alignItems: 'center',
          }}
        >
          <Text style={{
            color: '#fff',
            fontSize: 20,
            fontWeight: '700',
          }}>Add Skill</Text>
        </LinearGradient>

        <View style={{
          backgroundColor: '#fff',
          borderBottomLeftRadius: 20,
          borderBottomRightRadius: 20,
          paddingTop: 20,
          paddingBottom: 10,
          paddingHorizontal: 20,
          alignItems: 'center',
        }}>
          <TextInput
            style={{
              height: 48,
              width: '100%',
              borderRadius: 10,
              backgroundColor: '#f5f5f5',
              color: 'black',
              paddingLeft: 16,
              fontSize: 16,
              marginBottom: 18,
            }}
            placeholder="Enter skill name"
            placeholderTextColor={'grey'}
            value={newSkill}
            onChangeText={setNewSkill}
          />
        </View>

        <View style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          width: '100%',
          marginTop: 5,
          marginBottom: responsiveHeight(5),
          marginHorizontal: responsiveWidth(4),
        }}>
          <TouchableOpacity
            onPress={() => {
              setNewSkill('');
              setShowAddSkillModal(false);
            }}
            style={{
              backgroundColor: '#fff',
              borderRadius: 10,
              borderWidth: 1.5,
              borderColor: '#E8E7E7',
              flex: 1,
              height: 44,
              justifyContent: 'center',
              alignItems: 'center',
              marginRight: 8,
            }}>
            <Text style={{ color: '#888282', fontWeight: '700', fontSize: 16 }}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleAddManualSkill}
            style={{
              flex: 1,
              height: 44,
              borderRadius: 10,
              // overflow: 'hidden',
              marginRight: responsiveWidth(12),
             
            }}
            disabled={!newSkill.trim() || isAdding}>

            <LinearGradient
              colors={['#273186', '#E194D3']}
              start={{ x: 0.1, y: 0.1 }}
              end={{ x: 1, y: 0.5 }}
              style={{
                borderRadius: 10,
                height: 44,
                justifyContent: 'center',
                alignItems: 'center',
                opacity: !newSkill.trim() || isAdding ? 0.5 : 1,
                width: responsiveWidth(35),
              }}
            >
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>
                {isAdding ? 'Adding...' : 'Add'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  </View>
</Modal>
=======
                  visible={showAddSkillModal}
                  hideModalContentWhileAnimating={true}
                  animationInTiming={300}
                  animationOutTiming={300}
                  style={{
                    justifyContent: 'center', alignItems: 'center', margin: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    borderRadius: 20,
                  }}
                >
                  {/* ✅ Black background with opacity 0.5 */}
                  <View style={{
                    // flex: 1,
                    borderRadius: 20, width: '85%',
                  }}>
                    <View style={{
                      backgroundColor: '#fff',
                      borderTopLeftRadius: responsiveWidth(8),
                      borderTopRightRadius: responsiveWidth(8),
                      borderBottomLeftRadius: responsiveWidth(8),
                      borderBottomRightRadius: responsiveWidth(8),
                      overflow: 'hidden',
                      maxHeight: responsiveHeight(60),
                      width: '100%',
                    }}>
                      <View>
                        <LinearGradient
                          colors={['#273186', '#E194D3']}
                          start={{ x: 0.1, y: 0.1 }}
                          end={{ x: 1, y: 0.5 }}
                          style={{
                            borderTopLeftRadius: 20,
                            borderTopRightRadius: 20,
                            paddingVertical: 22,
                            alignItems: 'center',
                          }}
                        >
                          <Text style={{
                            color: '#fff',
                            fontSize: 20,
                            fontWeight: '700',
                          }}>Add Skill</Text>
                        </LinearGradient>

                        <View style={{
                          backgroundColor: '#fff',
                          borderBottomLeftRadius: 20,
                          borderBottomRightRadius: 20,
                          paddingTop: 20,
                          paddingBottom: 10,
                          paddingHorizontal: 20,
                          alignItems: 'center',
                        }}>
                          <TextInput
                            style={{
                              height: 48,
                              width: '100%',
                              borderRadius: 10,
                              backgroundColor: '#f5f5f5',
                              color: 'black',
                              paddingLeft: 16,
                              fontSize: 16,
                              marginBottom: 18,
                            }}
                            placeholder="Enter skill name"
                            placeholderTextColor={'grey'}
                            value={newSkill}
                            onChangeText={setNewSkill}
                          />
                        </View>

                        <View style={{
                          flexDirection: 'row',
                          justifyContent: 'space-between',
                          width: '100%',
                          marginTop: 5,
                          marginBottom: responsiveHeight(5),
                          marginHorizontal: responsiveWidth(4),
                        }}>
                          <TouchableOpacity
                            onPress={() => {
                              setNewSkill('');
                              setShowAddSkillModal(false);
                            }}
                            style={{
                              backgroundColor: '#fff',
                              borderRadius: 10,
                              borderWidth: 1.5,
                              borderColor: '#E8E7E7',
                              flex: 1,
                              height: 44,
                              justifyContent: 'center',
                              alignItems: 'center',
                              marginRight: 8,
                            }}>
                            <Text style={{ color: '#888282', fontWeight: '700', fontSize: 16 }}>Cancel</Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={handleAddManualSkill}
                            style={{
                              flex: 1,
                              height: 44,
                              borderRadius: 10,
                              // overflow: 'hidden',
                              marginRight: responsiveWidth(12),

                            }}
                            disabled={!newSkill.trim() || isAdding}>

                            <LinearGradient
                              colors={['#273186', '#E194D3']}
                              start={{ x: 0.1, y: 0.1 }}
                              end={{ x: 1, y: 0.5 }}
                              style={{
                                borderRadius: 10,
                                height: 44,
                                justifyContent: 'center',
                                alignItems: 'center',
                                opacity: !newSkill.trim() || isAdding ? 0.5 : 1,
                                width: responsiveWidth(35),
                              }}
                            >
                              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>
                                {isAdding ? 'Adding...' : 'Add'}
                              </Text>
                            </LinearGradient>
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>
                  </View>
                </Modal>
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0


                {/* Display Selected Skills */}
                {selectedSkills.length > 0 && (
                  <View style={{
                    flexDirection: 'row',
                    flexWrap: 'wrap',
                    marginTop: 10,
                    marginLeft: responsiveHeight(2.5)
                  }}>
                    {selectedSkills.map((skill, index) => (
                      <View key={index} style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        backgroundColor: '#F4F6F8',
                        paddingHorizontal: 12,
                        paddingVertical: 6,
                        borderRadius: 5,
                        marginRight: 8,
                        marginBottom: 8,
                        borderWidth: 1,
                        borderColor: '#e5e5e5'
                      }}>
                        <Text style={{
                          color: '#000000',
                          fontSize: responsiveFontSize(1.8),
                          fontFamily: 'Roboto-Regular',
                          marginRight: 4
                        }}>
                          {skill.skillName}
                        </Text>
                        <TouchableOpacity onPress={() => removeSkill(skill)}>
                          {/* <Text style={styles.removeSkill}>X</Text> */}
                          <MaterialIcons name="close" size={20} color="#666666" />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                )}
              </View>


              <View>
                {/* Certificate upload section */}
<<<<<<< HEAD
              <View style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 35,
              }}>
                <TouchableOpacity onPress={handleCertificateUpload}>
                  <View style={{
                    height: responsiveHeight(5),
                    width: responsiveWidth(80),
                    borderWidth: 0,
                    borderColor: '#e5e5e5',
                    borderRadius: responsiveWidth(2),
                    backgroundColor: '#f5f5f5',
                    color: 'black',
                    marginTop: responsiveHeight(2),
                    marginLeft: responsiveHeight(2.5),

                    paddingLeft: 25, // Adjust spacing for text
                    fontSize: responsiveFontSize(1.8),
                    elevation: 0, // Remove shadow on Android
                    shadowOpacity: 0, // No shadow opacity on iOS
                    shadowRadius: 0, // No shadow radius on iOS
                    shadowOffset: { width: 0, height: 0 }, // No shadow offset on iOS
                    flexDirection: 'row',
                  }}>
                    <Ionicons
                      // name="file-upload" 
                      name="cloud-upload-outline"
                      size={20}
                      color="grey"
                      style={{ marginRight: 10, marginTop: 10, }}
                    />
                    {/* <Text style={styles.inputText}>
                            Upload Certificate
                          </Text> */}
                    <Text style={[{
                      fontSize: responsiveFontSize(1.8),
                      color: '#999999', // Subtle gray placeholder text
                      fontFamily: 'Roboto-Regular',
                      justifyContent: 'center',
                      alignItems: 'center',
                      marginTop: responsiveHeight(1.5),
                      
                    }, { color: editableData?.employeeCertificates?.length > 0 ? 'black' : 'grey' }]}>
 {editableData?.employeeCertificates?.length > 0
          ? editableData.employeeCertificates[editableData.employeeCertificates.length - 1].certificateName
          : 'Upload Certificate'}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>

{certificatePreview && (
  <View
    style={{
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 10,
      marginBottom: 10,
      flexDirection: 'row', // Row direction to allow horizontal centering
      
    }}>
    <View
      style={{
        width: 120,
        height: 120,
        borderRadius: 5,
        backgroundColor: '#f5f5f5',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative', // <--- Add this for absolute positioning of X button!
      }}>
      {certificatePreview === 'pdf' ? (
        <>
          <MaterialIcons name="picture-as-pdf" size={50} color="#8A2BE2" />
          <Text style={{ marginTop: 5, fontSize: 12 }}>PDF Document</Text>
        </>
      ) : (
        <Image
          source={{ uri: certificatePreview }}
          style={{
            width: 120,
            height: 120,
            borderRadius: 5,
          }}
        />
      )}

      {/* X button absolutely positioned within the preview */}
      <TouchableOpacity
        onPress={() => {
          setCertificatePreview(null);
          setCertificateBase64(null);
          setEditableData(prev => ({
            ...prev,
            employeeCertificates: prev.employeeCertificates?.filter(
              (_, index) => index !== prev.employeeCertificates.length - 1,
            ) || [],
          }));
        }}
        style={{
          position: 'absolute',
          top: -5,
          right: -5, // <-- relative to this container now!
          backgroundColor: '#F8F8F8',
          borderRadius: 12,
          width: 20,
          height: 20,
          justifyContent: 'center',
          alignItems: 'center',
        }}>
        <Text
          style={{
            color: '#000',
            fontWeight: 'bold',
            fontSize: 10,
          }}>
          X
        </Text>
      </TouchableOpacity>
    </View>
  </View>
)}

              </View>

              <ScrollView
                horizontal
                style={{
                  // marginTop: 5,
                  marginLeft: 20,
                  marginBottom: 10,
                }}>
                {editableData?.employeeCertificates?.map((cert, index) => (
                  <TouchableOpacity
                    key={index}
                    onPress={() => handleCertificatePress(cert)}
=======
                <View style={{
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 35,
                }}>
                  <TouchableOpacity onPress={handleCertificateUpload}>
                    <View style={{
                      height: responsiveHeight(5),
                      width: responsiveWidth(80),
                      borderWidth: 0,
                      borderColor: '#e5e5e5',
                      borderRadius: responsiveWidth(2),
                      backgroundColor: '#f5f5f5',
                      color: 'black',
                      marginTop: responsiveHeight(2),
                      marginLeft: responsiveHeight(2.5),

                      paddingLeft: 25, // Adjust spacing for text
                      fontSize: responsiveFontSize(1.8),
                      elevation: 0, // Remove shadow on Android
                      shadowOpacity: 0, // No shadow opacity on iOS
                      shadowRadius: 0, // No shadow radius on iOS
                      shadowOffset: { width: 0, height: 0 }, // No shadow offset on iOS
                      flexDirection: 'row',
                    }}>
                      <Ionicons
                        // name="file-upload" 
                        name="cloud-upload-outline"
                        size={20}
                        color="grey"
                        style={{ marginRight: 10, marginTop: 10, }}
                      />
                      {/* <Text style={[{
                        fontSize: responsiveFontSize(1.8),
                        color: '#999999', // Subtle gray placeholder text
                        fontFamily: 'Roboto-Regular',
                        justifyContent: 'center',
                        alignItems: 'center',
                        marginTop: responsiveHeight(1.5),

                      }, { color: editableData?.employeeCertificates?.length > 0 ? 'black' : 'grey' }]}>
                        {editableData?.employeeCertificates?.length > 0
                          ? editableData.employeeCertificates[editableData.employeeCertificates.length - 1].certificateName
                          : 'Upload Certificate'}
                      </Text> */}

                      <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                        style={[{
                          fontSize: responsiveFontSize(1.8),
                          color: editableData?.employeeCertificates?.length > 0 ? 'black' : 'grey',
                          fontFamily: 'Roboto-Regular',
                          marginTop: responsiveHeight(1.5),
                          flexShrink: 1, // This is important to prevent wrapping!
                        }]}
                      >
                        {editableData?.employeeCertificates?.length > 0
                          ? editableData.employeeCertificates.map(cert => cert.certificateName).join(', ')
                          : 'Upload Certificate'}
                      </Text>

                    </View>
                  </TouchableOpacity>
                </View>
{/* 
                {certificatePreview && (
                  <View
                    style={{
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginTop: 10,
                      marginBottom: 10,
                      flexDirection: 'row', // Row direction to allow horizontal centering

                    }}>
                    <View
                      style={{
                        width: 120,
                        height: 120,
                        borderRadius: 5,
                        backgroundColor: '#f5f5f5',
                        justifyContent: 'center',
                        alignItems: 'center',
                        position: 'relative', // <--- Add this for absolute positioning of X button!
                      }}>
                      {certificatePreview === 'pdf' ? (
                        <>
                          <MaterialIcons name="picture-as-pdf" size={50} color="#8A2BE2" />
                          <Text style={{ marginTop: 5, fontSize: 12 }}>PDF Document</Text>
                        </>
                      ) : (
                        <Image
                          source={{ uri: certificatePreview }}
                          style={{
                            width: 120,
                            height: 120,
                            borderRadius: 5,
                          }}
                        />
                      )}
                      <TouchableOpacity
                        onPress={() => {
                          setCertificatePreview(null);
                          setCertificateBase64(null);
                          setEditableData(prev => ({
                            ...prev,
                            employeeCertificates: prev.employeeCertificates?.filter(
                              (_, index) => index !== prev.employeeCertificates.length - 1,
                            ) || [],
                          }));
                        }}
                        style={{
                          position: 'absolute',
                          top: -5,
                          right: -5, // <-- relative to this container now!
                          backgroundColor: '#F8F8F8',
                          borderRadius: 12,
                          width: 20,
                          height: 20,
                          justifyContent: 'center',
                          alignItems: 'center',
                        }}>
                        <Text
                          style={{
                            color: '#000',
                            fontWeight: 'bold',
                            fontSize: 10,
                          }}>
                          X
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )} */}


              </View>

              {/* This is the Uploaded pdf used in Update Employee */}

              {/* <ScrollView
                horizontal
                contentContainerStyle={{
                  flexGrow: 1, // Makes content container fill the ScrollView width
                  justifyContent: 'center', // Center horizontally
                  alignItems: 'center', // Center vertically if needed
                  paddingHorizontal: 20,
                  paddingVertical: 20,
                }}
                showsHorizontalScrollIndicator={false}
              >
                {editableData?.employeeCertificates?.map((cert, index) => (
                  <View
                    key={index}
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                    style={{
                      marginRight: 15,
                      alignItems: 'center',
                      width: 120,
<<<<<<< HEAD
                    }}>
=======
                      position: 'relative', // To position the X button
                    }}
                  >
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                    <Text
                      style={{
                        marginBottom: 5,
                        fontSize: 12,
                        textAlign: 'center',
                      }}
<<<<<<< HEAD
                      numberOfLines={1}>
                      {cert.certificateName}
                    </Text>
                    <View style={{
                      width: 120,
                      height: 120,
                      borderRadius: 5,
                      backgroundColor: '#f5f5f5',
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}>
=======
                      numberOfLines={1}
                    >
                      {cert.certificateName}
                    </Text>
                    <TouchableOpacity
                      onPress={() => handleCertificatePress(cert)}
                      style={{
                        width: 120,
                        height: 120,
                        borderRadius: 5,
                        backgroundColor: '#f5f5f5',
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}
                    >
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                      {cert.certificateURL?.includes('pdf') ? (
                        <>
                          <MaterialIcons name="picture-as-pdf" size={50} color="#8A2BE2" />
                          <Text style={{ marginTop: 5, fontSize: 12 }}>PDF Document</Text>
                        </>
                      ) : (
                        <Image
                          source={{ uri: cert.certificateURL }}
                          style={{
                            width: 120,
                            height: 120,
                            borderRadius: 5,
                          }}
                        />
                      )}
<<<<<<< HEAD
                    </View>
                    <TouchableOpacity
                      onPress={() => {
                        setEditableData(prev => ({
                          ...prev,
                          employeeCertificates: prev.employeeCertificates.filter((_, i) => i !== index)
=======
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => {
                        setEditableData((prev) => ({
                          ...prev,
                          employeeCertificates: prev.employeeCertificates.filter((_, i) => i !== index),
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                        }));
                      }}
                      style={{
                        position: 'absolute',
<<<<<<< HEAD
                        top: -5,
=======
                        top: 10,
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                        right: -5,
                        backgroundColor: '#F8F8F8',
                        borderRadius: 12,
                        width: 20,
                        height: 20,
                        justifyContent: 'center',
                        alignItems: 'center',
<<<<<<< HEAD
                      }}>
                      <Text style={{
                        color: '#000',
                        fontWeight: 'bold',
                        fontSize: 10,
                      }}>X</Text>
                    </TouchableOpacity>
                  </TouchableOpacity>
                ))}
              </ScrollView>
=======
                      }}
                    >
                      <Text
                        style={{
                          color: '#000',
                          fontWeight: 'bold',
                          fontSize: 10,
                        }}
                      >
                        X
                      </Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </ScrollView> */}

<ScrollView
  horizontal
  contentContainerStyle={{
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
  }}
  showsHorizontalScrollIndicator={false}
>
  {editableData?.employeeCertificates?.map((cert, index) => (
    <View
      key={index}
      style={{
        marginRight: 15,
        alignItems: 'center',
        width: 120,
        position: 'relative',
      }}
    >
      <Text
        style={{
          marginBottom: 5,
          fontSize: 12,
          textAlign: 'center',
        }}
        numberOfLines={1}
      >
        {cert.certificateName}
      </Text>

      {/* Always show PDF icon since only PDFs are uploaded */}
      <TouchableOpacity
        onPress={() => handleCertificatePress(cert)}
        style={{
          width: 120,
          height: 120,
          borderRadius: 5,
          backgroundColor: '#f5f5f5',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <MaterialIcons name="picture-as-pdf" size={50} color="#8A2BE2" />
        <Text style={{ marginTop: 5, fontSize: 12 }}>PDF Document</Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => {
          setEditableData(prev => ({
            ...prev,
            employeeCertificates: prev.employeeCertificates.filter((_, i) => i !== index),
          }));
        }}
        style={{
          position: 'absolute',
          top: 10,
          right: -5,
          backgroundColor: '#F8F8F8',
          borderRadius: 12,
          width: 20,
          height: 20,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Text
          style={{
            color: '#000',
            fontWeight: 'bold',
            fontSize: 10,
          }}
        >
          X
        </Text>
      </TouchableOpacity>
    </View>
  ))}
</ScrollView>


>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0

              {/* Employee type Section */}
              <View>
                <Dropdown
                  style={{
                    height: responsiveHeight(5),
                    width: responsiveWidth(80),
                    borderWidth: 0,
                    borderColor: '#e5e5e5',
                    borderRadius: responsiveWidth(2),
                    backgroundColor: '#f5f5f5',
                    color: 'black',
                    marginTop: responsiveHeight(1),
                    marginLeft: responsiveHeight(2.5),

                    paddingLeft: 25, // Adjust spacing for text
                    fontSize: responsiveFontSize(1.8),
                    elevation: 0, // Remove shadow on Android
                    shadowOpacity: 0, // No shadow opacity on iOS
                    shadowRadius: 0, // No shadow radius on iOS
                    shadowOffset: { width: 0, height: 0 }, // No shadow offset on iOS
                  }}
                  itemTextStyle={{ color: 'black' }}
                  placeholderStyle={{
                    justifyContent: 'center',
                    alignItems: 'center',
                    fontSize: responsiveFontSize(1.8),
                    color: '#999999', // Subtle gray placeholder text
                    fontFamily: 'Roboto-Regular',
                  }}
                  selectedTextStyle={{
                    fontSize: responsiveFontSize(1.6),
                    color: 'black',
                    fontFamily: 'Roboto-Medium',
                  }}
                  data={employeeTypeData}
                  maxHeight={300}
                  labelField="label"
                  valueField="value"
                  placeholder="Employee type *"
                  value={editableData?.employeeType} // Ensure it reflects selected value
                  onChange={item => {
                    handleEmployeeTypeChange(item.value);
                    handleInputChange('employeeType', item.value);
                  }}
                  iconStyle={{
                    tintColor: '#8A2BE2',
                    marginRight: responsiveWidth(5),
                  }} // Change the icon color here and applying right margin

                  containerStyle={{
                    borderRadius: 10,
                    backgroundColor: '#FFFFFF',
                    // shadowColor: '#000',
                    // shadowOffset: { width: 0, height: 2 },
                    // shadowOpacity: 0.1,
                    // shadowRadius: 4,
                    // elevation: 3,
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
                {validationErrors.employeeType ? (
<<<<<<< HEAD
                <Text
                  style={{
                    color: 'red',
                    fontSize: 10,
                    marginLeft: responsiveWidth(6),
                    marginTop: 4,
                  }}>
                  {validationErrors.employeeType}
                </Text>
              ) : null}
=======
                  <Text
                    style={{
                      color: 'red',
                      fontSize: 10,
                      marginLeft: responsiveWidth(6),
                      marginTop: 4,
                    }}>
                    {validationErrors.employeeType}
                  </Text>
                ) : null}
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
              </View>

              {/* Salary Type Section */}

              <Dropdown
                key={salaryTypeData.length}
                style={{
                  height: responsiveHeight(5),
                  width: responsiveWidth(80), // Width for dropdown
                  borderWidth: 0,
                  borderColor: '#e5e5e5', // Light gray border
                  borderRadius: responsiveWidth(2), // Rounded corners
                  backgroundColor: '#f9f9f9', // Subtle gray background
                  paddingHorizontal: responsiveWidth(3), // Space inside dropdown
                  justifyContent: 'center', // Align placeholder/selected text in center
                  marginLeft: responsiveWidth(5),
                  marginTop: responsiveHeight(2),
<<<<<<< HEAD
=======
                  zIndex: 9999, // Add this
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                }}
                itemTextStyle={{
                  fontSize: responsiveFontSize(1.8),
                  color: 'grey',
                  fontFamily: 'Roboto-Regular',
                }}
                placeholderStyle={[{
                  justifyContent: 'center',
                  alignItems: 'center',
                  fontSize: responsiveFontSize(1.8),
                  color: '#999999', // Subtle gray placeholder text
                  fontFamily: 'Roboto-Regular',
                }, {
                  marginLeft: 10,
                }]}
                selectedTextStyle={[
                  {
                    fontSize: responsiveFontSize(1.6),
                    color: 'black',
                    fontFamily: 'Roboto-Medium',
                  },
                  { marginLeft: 10 }
                ]}
                data={salaryTypeData}
                maxHeight={300}
                labelField="label"
                valueField="value"
                placeholder=" Salary Type"
                value={editableData?.employeeSalaryDetails?.type}
                // value={editableData?.employeeSalaryDetails?.type || ''}
                // onChange={item => {
                //   handleSalaryTypeChange(item.value);
                // }}
                onChange={item => {
                  handleSalaryTypeChange(item.value);
                  setEditableData(prev => ({
                    ...prev,
                    employeeSalaryDetails: {
                      ...prev.employeeSalaryDetails,
                      type: item.value
                    }
                  }));
                }}
                iconStyle={{
                  tintColor: '#8A2BE2',
                  marginRight: responsiveWidth(3),
                }}

                //added
                containerStyle={{
                  borderRadius: 10,
                  backgroundColor: '#FFFFFF',
                  // shadowColor: '#000',
                  // shadowOffset: { width: 0, height: 2 },
                  // shadowOpacity: 0.1,
                  // shadowRadius: 4,
                  // elevation: 3,
<<<<<<< HEAD
                  marginTop: 2
                }}
                activeColor="#F4F6F8"
                dropdownPosition="bottom"
=======
                  marginTop: 2,
                  zIndex: 9999, // Add this
                }}
                activeColor="#F4F6F8"
                dropdownPosition="top"
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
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

              {/* New view */}
              {editableData.employeeType === 'Full-time' && (
                <>
                  {editableData.employeeSalaryDetails.type ===
                    'Fixed' && (
                      <View style={{ marginBottom: 10, }}>
                        <TextInput
                          style={{
                            height: responsiveHeight(5),
                            width: responsiveWidth(80),
                            borderWidth: 0,
                            borderColor: '#e5e5e5',
                            borderRadius: responsiveWidth(2),
                            backgroundColor: '#f5f5f5',
                            color: 'black',
                            marginTop: responsiveHeight(2),
                            marginLeft: responsiveHeight(2.5),

                            paddingLeft: 25, // Adjust spacing for text
                            fontSize: responsiveFontSize(1.8),
                            elevation: 0, // Remove shadow on Android
                            shadowOpacity: 0, // No shadow opacity on iOS
                            shadowRadius: 0, // No shadow radius on iOS
                            shadowOffset: { width: 0, height: 0 },
                          }}
                          placeholder="Enter fixed amount"
                          keyboardType="numeric"
                          placeholderTextColor="grey"
                          value={String(
                            editableData.employeeSalaryDetails.salaryType
                              .fixedSalary.fixedSalaryValue || '',
                          )}
                          onChangeText={value =>
                            setEditableData(prevData => ({
                              ...prevData,
                              employeeSalaryDetails: {
                                ...prevData.employeeSalaryDetails,
                                salaryType: {
                                  ...prevData.employeeSalaryDetails
                                    .salaryType,
                                  fixedSalary: { fixedSalaryValue: value },
                                },
                              },
                            }))
                          }
                        />
                      </View>
                    )}

                  {editableData.employeeSalaryDetails.type ===
                    'Commission' && (
                      <View style={{ marginBottom: 10, }}>
                        <TextInput
                          style={{
                            height: responsiveHeight(5),
                            width: responsiveWidth(80),
                            borderWidth: 0,
                            borderColor: '#e5e5e5',
                            borderRadius: responsiveWidth(2),
                            backgroundColor: '#f5f5f5',
                            color: 'black',
                            marginTop: responsiveHeight(2),
                            marginLeft: responsiveHeight(2.5),

                            paddingLeft: 25, // Adjust spacing for text
                            fontSize: responsiveFontSize(1.8),
                            elevation: 0, // Remove shadow on Android
                            shadowOpacity: 0, // No shadow opacity on iOS
                            shadowRadius: 0, // No shadow radius on iOS
                            shadowOffset: { width: 0, height: 0 },
                          }}
                          placeholder="Enter Commission Percentage"
                          keyboardType="numeric"
                          placeholderTextColor="grey"
                          value={String(
                            editableData.employeeSalaryDetails.salaryType
                              .commissionSalary.commissionValue || '',
                          )}
                          onChangeText={value =>
                            setEditableData(prevData => ({
                              ...prevData,
                              employeeSalaryDetails: {
                                ...prevData.employeeSalaryDetails,
                                salaryType: {
                                  ...prevData.employeeSalaryDetails
                                    .salaryType,
                                  commissionSalary: {
                                    ...prevData.employeeSalaryDetails
                                      .salaryType.commissionSalary,
                                    commissionValue: value,
                                  },
                                },
                              },
                            }))
                          }
                        />
                      </View>
                    )}

                  {editableData.employeeSalaryDetails.type ===
                    'Fixed + Commission' && (
                      <View style={{ marginBottom: 10, }}>
                        <TextInput
                          style={{
                            height: responsiveHeight(5),
                            width: responsiveWidth(80),
                            borderWidth: 0,
                            borderColor: '#e5e5e5',
                            borderRadius: responsiveWidth(2),
                            backgroundColor: '#f5f5f5',
                            color: 'black',
                            marginTop: responsiveHeight(2),
                            marginLeft: responsiveHeight(2.5),

                            paddingLeft: 25, // Adjust spacing for text
                            fontSize: responsiveFontSize(1.8),
                            elevation: 0, // Remove shadow on Android
                            shadowOpacity: 0, // No shadow opacity on iOS
                            shadowRadius: 0, // No shadow radius on iOS
                            shadowOffset: { width: 0, height: 0 },
                          }}
                          placeholder="Enter fixed amount"
                          keyboardType="numeric"
                          placeholderTextColor="grey"
                          value={
                            editableData.employeeSalaryDetails.salaryType
                              .fixedSalary.fixedSalaryValue
                          }
                          onChangeText={value =>
                            setEditableData(prevData => ({
                              ...prevData,
                              employeeSalaryDetails: {
                                ...prevData.employeeSalaryDetails,
                                salaryType: {
                                  ...prevData.employeeSalaryDetails
                                    .salaryType,
                                  fixedSalary: { fixedSalaryValue: value },
                                },
                              },
                            }))
                          }
                        />

                        <View style={{ marginBottom: 10, }}>
                          <View style={{
                            display: 'flex',
                            flexDirection: 'row',
                            marginTop: 15,
                            marginBottom: 10,
                            justifyContent: 'space-between',
                          }}>
                            <Text style={{
                              color: '#b0b0b0' /* Light gray color */,
                              fontSize: responsiveFontSize(1.8),
                              fontWeight: '500',
                              marginLeft: responsiveWidth(7),
                              marginTop: responsiveHeight(2),
                              marginBottom: responsiveHeight(0.2),
                            }}>
                              Do you want to add target?
                            </Text>
                            <View style={{
                              flexDirection: 'row',
                              justifyContent: 'flex-start',
                              marginTop: 8,
                              marginLeft: 15,
                              gap: 5,
                            }}>
                              <TouchableOpacity
                                style={{
                                  flexDirection: 'row',
                                  alignItems: 'center',
                                  marginRight: 20,
                                }}
                                onPress={() => {
                                  setEditableData(prevData => ({
                                    ...prevData,
                                    employeeSalaryDetails: {
                                      ...prevData.employeeSalaryDetails,
                                      salaryType: {
                                        ...prevData.employeeSalaryDetails
                                          .salaryType,
                                        commissionSalary: {
                                          ...prevData.employeeSalaryDetails
                                            .salaryType.commissionSalary,
                                          targetBased: 'Yes',
                                        },
                                      },
                                    },
                                  }));
                                  setIsServiceModalVisible(true);
                                }}>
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
                                  {editableData.employeeSalaryDetails
                                    .salaryType.commissionSalary
                                    .targetBased === 'Yes' && (
                                      <View
                                        style={{
                                          height: 8,
                                          width: 8,
                                          borderRadius: 6,
                                          backgroundColor: '#7E57C2',
                                        }}
                                      />
                                    )}
                                </View>
                                <Text style={{
                                  color: '#000',
                                  fontSize: responsiveFontSize(1.8),
                                }}>Yes</Text>
                              </TouchableOpacity>

                              <TouchableOpacity
                                style={{
                                  flexDirection: 'row',
                                  alignItems: 'center',
                                  marginRight: 20,
                                }}
                                onPress={() => {
                                  setEditableData(prevData => ({
                                    ...prevData,
                                    employeeSalaryDetails: {
                                      ...prevData.employeeSalaryDetails,
                                      salaryType: {
                                        ...prevData.employeeSalaryDetails
                                          .salaryType,
                                        commissionSalary: {
                                          ...prevData.employeeSalaryDetails
                                            .salaryType.commissionSalary,
                                          targetBased: 'No',
                                        },
                                      },
                                    },
                                  }));
                                  setIsServiceModalVisible(true);
                                }}>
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
                                  {editableData.employeeSalaryDetails
                                    .salaryType.commissionSalary
                                    .targetBased === 'No' && (
                                      <View
                                        style={{
                                          height: 8,
                                          width: 8,
                                          borderRadius: 6,
                                          backgroundColor: '#7E57C2',
                                        }}
                                      />
                                    )}
                                </View>
                                <Text style={styles.radioText}>No</Text>
                              </TouchableOpacity>

                              {/* Display added services */}
                              {/* {employeeData.employeeSalaryDetails.salaryType.commissionSalary.services.map(
                                  (service, index) => (
                                    <View
                                      key={index}
                                      style={styles.serviceItem}>
                                      {service.serviceName ? (
                                        <Text style={styles.serviceText}>
                                          Service: {service.serviceName}
                                        </Text>
                                      ) : null}

                                      {service.targetValue ? (
                                        <Text style={styles.serviceText}>
                                          Target: {service.targetValue}
                                        </Text>
                                      ) : null}
                                    </View>
                                  ),
                                )} */}

                              {/* Service Modal */}
                              <Modal
                                visible={isServiceModalVisible}
                                transparent
                                animationType="slide"
                                onRequestClose={() => {
                                  setIsServiceModalVisible(false);
                                  setModalValidationErrors({ service: '', commission: '', target: '' });
                                }}
                                style={{ justifyContent: 'center', alignItems: 'center', margin: 0, backgroundColor: 'rgba(0, 0, 0, 0.5)', }}
<<<<<<< HEAD
                                >
                                {/* <View style={{
                                  flex: 1,
                                  backgroundColor: 'rgba(0, 0, 0, 0.5)',
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                }}> */}
                                  <View style={{
                                    backgroundColor: 'white',
                                    // padding: 20,
                                    borderRadius: 20,
                                    width: '90%',
                                  }}>
                                    <LinearGradient
=======
                              >

                                <View style={{
                                  backgroundColor: 'white',
                                  // padding: 20,
                                  borderRadius: 20,
                                  width: '90%',
                                }}>
                                  <LinearGradient
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                                    colors={['#273186', '#E194D3']}
                                    start={{ x: 0.1, y: 0.1 }}
                                    end={{ x: 1, y: 0.5 }}
                                    style={{
                                      borderTopLeftRadius: 20,
                                      borderTopRightRadius: 20,
                                      paddingVertical: 22,
                                      alignItems: 'center',
                                    }}
                                  >
                                    <Text style={{
                                      color: '#fff',
                                      fontSize: 20,
                                      fontWeight: '700',
                                    }}>Add Service Details</Text>
                                  </LinearGradient>

<<<<<<< HEAD
                                    <View style={{
                                      padding: 20,
                                    }}>
=======
                                  <View style={{
                                    padding: 20,
                                  }}>
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                                    <TouchableOpacity
                                      style={[
                                        {
                                          borderWidth: 1,
                                          borderColor: '#ddd',
                                          borderRadius: 5,
                                          marginBottom: 10,
                                          padding: 10,
                                          backgroundColor: '#f5f5f5',
                                        },
                                        modalValidationErrors.service ? { borderColor: 'red' } : {},
                                        {
                                          justifyContent: 'space-between',
                                          flexDirection: 'row',
                                          alignItems: 'center',
                                        },
                                      ]}
                                      onPress={() => {
                                        if (!isLoadingServices) {
                                          if (dropdownRef.current) {
                                            dropdownRef.current.open();
                                          }
                                        }
                                      }}
                                    >
                                      <Text style={{ color: 'grey' }}>
                                        {selectedService?.serviceName || 'Select service *'}
                                      </Text>
                                      <MaterialIcons
                                        name="arrow-drop-down"
                                        size={24}
                                        color="#8A2BE2"
                                      />
                                    </TouchableOpacity>
                                    {modalValidationErrors.service && (
                                      <Text style={{
                                        color: 'red',
                                        fontSize: 10,
<<<<<<< HEAD
                                        marginLeft: 10,
                                        marginBottom: 15,
=======
                                        marginBottom: 10,
                                        marginLeft: 5,
                                        alignSelf: 'flex-start',
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                                      }}>{modalValidationErrors.service}</Text>
                                    )}

                                    <Dropdown
                                      ref={dropdownRef}
                                      style={[
                                        {
                                          borderWidth: 1,
                                          borderColor: '#ddd',
                                          borderRadius: 5,
                                          marginBottom: 5,
                                          padding: 10,
                                        },
                                        {
                                          position: 'absolute',
                                          top: 0,
                                          opacity: 0,
                                          marginLeft: 20,
                                          width: '100%',
                                          marginTop: responsiveHeight(7),
                                          height: 20,
                                          maxHeight: 100,
                                        },
                                      ]}
                                      itemTextStyle={{ color: 'black' }}
                                      placeholderStyle={[{
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        fontSize: responsiveFontSize(1.8),
                                        color: '#999999', // Subtle gray placeholder text
                                        fontFamily: 'Roboto-Regular',
                                      }, { color: 'grey' }]}
                                      selectedTextStyle={{
                                        fontSize: responsiveFontSize(1.6),
                                        color: 'black',
                                        fontFamily: 'Roboto-Medium',
                                      }}
                                      maxHeight={300}
                                      data={serviceList} // Make sure serviceList is being populated
                                      labelField="label"
                                      valueField="value"
                                      placeholder={selectedService?.serviceName || 'Select service'}
                                      value={selectedService?.serviceId}
                                      onChange={item => {
                                        if (item) {
                                          setSelectedService({
                                            serviceId: item.value,
                                            serviceName: item.label
                                          });
                                          setSelectedServiceDetails({
                                            serviceId: item.value,
                                            label: item.label,
                                            serviceAmount: item.serviceAmount
                                          });
                                          setModalValidationErrors(prev => ({ ...prev, service: '' }));
                                        }
                                      }}
                                      disable={isLoadingServices}
                                      search
                                      searchPlaceholder="Search for a service..."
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
                                            {item.label}
                                          </Text>
                                        </View>
                                      )}
                                    />

                                    <TextInput
                                      style={{
                                        borderWidth: 1,
                                        borderColor: modalValidationErrors?.commission ? 'red' : '#ddd',
                                        borderRadius: 10,
                                        padding: 10,
                                        marginBottom: 10,
                                        width: '100%',
                                        backgroundColor: '#f5f5f5',
                                      }}
                                      placeholder="Enter Commission Percentage *"
                                      keyboardType="numeric"
                                      value={commissionValue}
                                      onChangeText={setCommissionValue}
                                      placeholderTextColor="grey"
                                    />
<<<<<<< HEAD
                                     {modalValidationErrors?.commission && (
                                      <Text style={{
                                        color: 'red',
                                        fontSize: 10,
                                        marginLeft: 10,
                                        marginBottom: 15,
=======
                                    {modalValidationErrors?.commission && (
                                      <Text style={{
                                        color: 'red',
                                        fontSize: 10,
                                        marginLeft: 5,
                                        marginBottom: 15,
                                        marginTop: responsiveHeight(-0.5),
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                                        alignSelf: 'flex-start',
                                      }}>
                                        {modalValidationErrors.commission}
                                      </Text>
                                    )}

<<<<<<< HEAD
                                    {editableData.employeeSalaryDetails
=======
                                    {/* {editableData.employeeSalaryDetails
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                                      .salaryType.commissionSalary
                                      .targetBased === 'Yes' && (
                                        <TextInput
                                          style={{
                                            borderWidth: 1,
                                            borderColor: modalValidationErrors?.commission ? 'red' : '#ddd',
                                            borderRadius: 10,
                                            padding: 10,
                                            marginBottom: 10,
                                            width: '100%',
                                            backgroundColor: '#f5f5f5',
                                          }}
                                          placeholder="Enter Target Value"
                                          keyboardType="numeric"
                                          value={targetValue}
                                          onChangeText={setTargetValue}
                                          placeholderTextColor="grey"
                                        />
                                      )}
<<<<<<< HEAD
                                      
=======
                                       {modalValidationErrors.target && (
                                      <Text style={{
                                        color: 'red',
                                        fontSize: 10,
                                        marginLeft: 5,
                                        marginBottom: 15,
                                        marginTop: responsiveHeight(-0.5),
                                        alignSelf: 'flex-start',
                                      }}>
                                        {modalValidationErrors.target}
                                      </Text>
                                    )} */}

                                    {editableData.employeeSalaryDetails.salaryType.commissionSalary.targetBased === 'Yes' && (
                                      <>
                                        <TextInput
                                          style={{
                                            borderWidth: 1,
                                            borderColor: modalValidationErrors?.target ? 'red' : '#ddd', // Use 'target' error, not 'commission'
                                            borderRadius: 10,
                                            padding: 10,
                                            marginBottom: 10,
                                            width: '100%',
                                            backgroundColor: '#f5f5f5',
                                          }}
                                          placeholder="Enter Target Value"
                                          keyboardType="numeric"
                                          value={targetValue}
                                          onChangeText={(value) => {
                                            setTargetValue(value);
                                            setModalValidationErrors(prev => ({ ...prev, target: '' })); // Clear target error on change
                                          }}
                                          placeholderTextColor="grey"
                                        />

                                        {modalValidationErrors.target && (
                                          <Text style={{
                                            color: 'red',
                                            fontSize: 10,
                                            marginLeft: 5,
                                            marginBottom: 15,
                                            marginTop: responsiveHeight(-0.5),
                                            alignSelf: 'flex-start',
                                          }}>
                                            {modalValidationErrors.target}
                                          </Text>
                                        )}
                                      </>
                                    )}


>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0

                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginTop: 10 }}>
                                      <TouchableOpacity
                                        style={{
                                          backgroundColor: '#fff',
                                          borderRadius: 10,
                                          borderWidth: 1.5,
                                          borderColor: '#E8E7E7',
                                          flex: 1,
                                          height: 44,
                                          justifyContent: 'center',
                                          alignItems: 'center',
                                          marginRight: 8,
                                        }}
<<<<<<< HEAD
                                        onPress={() => {
                                          setIsServiceModalVisible(false);
                                          setSelectedService(null);
                                          setCommissionValue('');
                                          setTargetValue('');
                                          // Reset the targetBased selection
=======
                                        // onPress={() => {
                                        //   setIsServiceModalVisible(false);
                                        //   setSelectedService(null);
                                        //   setCommissionValue('');
                                        //   setTargetValue('');
                                        //   // Reset the targetBased selection
                                        //   setEditableData(prevData => ({
                                        //     ...prevData,
                                        //     employeeSalaryDetails: {
                                        //       ...prevData.employeeSalaryDetails,
                                        //       salaryType: {
                                        //         ...prevData
                                        //           .employeeSalaryDetails
                                        //           .salaryType,
                                        //         commissionSalary: {
                                        //           ...prevData
                                        //             .employeeSalaryDetails
                                        //             .salaryType
                                        //             .commissionSalary,
                                        //           targetBased: '',
                                        //         },
                                        //       },
                                        //     },
                                        //   }));
                                        // }}
                                        onPress={() => {
                                          // Close the modal
                                          setIsServiceModalVisible(false);

                                          // Reset data fields
                                          setSelectedService(null);
                                          setCommissionValue('');
                                          setTargetValue('');

                                          // Clear any validation errors
                                          setModalValidationErrors({}); // <- Clear all errors!

                                          // Reset targetBased selection
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                                          setEditableData(prevData => ({
                                            ...prevData,
                                            employeeSalaryDetails: {
                                              ...prevData.employeeSalaryDetails,
                                              salaryType: {
<<<<<<< HEAD
                                                ...prevData
                                                  .employeeSalaryDetails
                                                  .salaryType,
                                                commissionSalary: {
                                                  ...prevData
                                                    .employeeSalaryDetails
                                                    .salaryType
                                                    .commissionSalary,
=======
                                                ...prevData.employeeSalaryDetails.salaryType,
                                                commissionSalary: {
                                                  ...prevData.employeeSalaryDetails.salaryType.commissionSalary,
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                                                  targetBased: '',
                                                },
                                              },
                                            },
                                          }));
<<<<<<< HEAD
                                        }}>
=======
                                        }}

                                      >
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                                        <Text style={{ color: 'grey' }}>
                                          Cancel
                                        </Text>
                                      </TouchableOpacity>
                                      <TouchableOpacity
                                        style={[
                                          {
                                            flex: 1, height: 44, borderRadius: 10, overflow: 'hidden', marginLeft: 8
                                          },
                                          { backgroundColor: '#8D4BCD' },
                                        ]}
                                        onPress={handleAddService}>
                                        <LinearGradient
                                          colors={['#273186', '#E194D3']}
                                          start={{ x: 0.1, y: 0.1 }}
                                          end={{ x: 1, y: 0.5 }}
                                          style={{
                                            borderRadius: 10,
                                            height: 44,
                                            justifyContent: 'center',
                                            alignItems: 'center',
                                            // opacity: !selectedService?.value || !commissionValue || (employeeData.employeeSalaryDetails.salaryType.commissionSalary.targetBased === 'Yes' && !targetValue) ? 0.5 : 1,
                                          }}
                                        >
                                          <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>
                                            Add
                                          </Text>
                                        </LinearGradient>
                                      </TouchableOpacity>
                                    </View>
<<<<<<< HEAD
                                    </View>
                                  </View>
=======
                                  </View>
                                </View>
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                                {/* </View> */}
                              </Modal>
                            </View>
                          </View>


                          {/* Display added services */}

                          {editableData.employeeSalaryDetails.salaryType
                            .commissionSalary.services &&
                            editableData.employeeSalaryDetails.salaryType
                              .commissionSalary.services.length > 0 && (
                              <View style={styles.servicesContainer}>
                                {editableData.employeeSalaryDetails.salaryType.commissionSalary.services.map(
                                  (service, index) =>
                                    service.serviceName && (
                                      <View
                                        key={index}
                                        style={{
                                          flexDirection: 'row',
                                          justifyContent: 'space-between',
                                          alignItems: 'center',
                                          padding: 10,
                                          // gap: 10,
                                          borderRadius: 5,
                                          width: '100%',
                                        }}>
                                        <View style={{
                                          backgroundColor: '#F9F9F9',
                                          // borderWidth: 1,
                                          // borderColor: 'black',
                                          width: responsiveWidth(70),
                                          marginLeft: responsiveHeight(1.5),
                                          borderRadius: 5,
                                          // marginTop: responsiveHeight(2),
                                          padding: 15,
                                        }}>
                                          {/* Service Name - Always show */}
                                          <View
                                            style={{
                                              flexDirection: 'row',
                                              justifyContent: 'space-between',
                                            }}>
                                            <Text
                                              style={{
                                                color: '#000',
                                                fontSize: responsiveFontSize(1.7),
                                                marginBottom: 3,
                                              }}>
                                              Service:
                                            </Text>
                                            <Text
                                              style={{
                                                color: '#000',
                                                fontSize: responsiveFontSize(1.7),
                                                marginBottom: 3,
                                              }}>
                                              {service.serviceName}
                                            </Text>
                                          </View>

                                          {/* Commission - Always show */}
                                          <View
                                            style={{
                                              flexDirection: 'row',
                                              justifyContent: 'space-between',
                                            }}>
                                            <Text
                                              style={{
                                                color: '#000',
                                                fontSize: responsiveFontSize(1.7),
                                                marginBottom: 3,
                                              }}>
                                              Commission:{' '}
                                            </Text>
                                            <Text
                                              style={{
                                                color: '#000',
                                                fontSize: responsiveFontSize(1.7),
                                                marginBottom: 3,
                                              }}>
                                              {service.commissionValue}%
                                            </Text>
                                          </View>

                                          {/* Target - Only show if service has targetValue */}
                                          {service.targetValue && (
                                            <View
                                              style={{
                                                flexDirection: 'row',
                                                justifyContent: 'space-between',
                                              }}>
                                              <Text
                                                style={{
                                                  color: '#000',
                                                  fontSize: responsiveFontSize(1.7),
                                                  marginBottom: 3,
                                                }}>
                                                Target:
                                              </Text>
                                              <Text
                                                style={{
                                                  color: '#000',
                                                  fontSize: responsiveFontSize(1.7),
                                                  marginBottom: 3,
                                                }}>
                                                ₹ {service.targetValue}
                                              </Text>
                                            </View>
                                          )}
                                        </View>
                                        <TouchableOpacity
                                          style={{
                                            marginRight: responsiveHeight(1.5),
                                          }}
                                          onPress={() => {
                                            setEditableData(prevData => ({
                                              ...prevData,
                                              employeeSalaryDetails: {
                                                ...prevData.employeeSalaryDetails,
                                                salaryType: {
                                                  ...prevData
                                                    .employeeSalaryDetails
                                                    .salaryType,
                                                  commissionSalary: {
                                                    ...prevData
                                                      .employeeSalaryDetails
                                                      .salaryType
                                                      .commissionSalary,
                                                    services:
                                                      prevData.employeeSalaryDetails.salaryType.commissionSalary.services.filter(
                                                        (_: any, i: any) =>
                                                          i !== index,
                                                      ),
                                                  },
                                                },
                                              },
                                            }));
                                          }}>
                                          <View style={{
                                            backgroundColor: '#F9F9F9',
                                            height: responsiveHeight(3),
                                            width: responsiveWidth(5.9),
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            borderRadius: 10,
                                          }}>
                                            <Text
                                              style={
                                                styles.removeButtonText
                                              }>
                                              ×
                                            </Text>
                                          </View>
                                        </TouchableOpacity>
                                      </View>
                                    ),
                                )}
                              </View>
                            )}
                        </View>
                      </View>
                    )}
                </>
              )}

              {editableData.employeeType === 'Freelance' && (
                <>
                  {editableData.employeeSalaryDetails.type ===
                    'Hourly' && (
                      <View style={{ marginBottom: 10, }}>
                        <TextInput
                          style={{
                            height: responsiveHeight(5),
                            width: responsiveWidth(80),
                            borderWidth: 0,
                            borderColor: '#e5e5e5',
                            borderRadius: responsiveWidth(2),
                            backgroundColor: '#f5f5f5',
                            color: 'black',
                            marginTop: responsiveHeight(2),
                            marginLeft: responsiveHeight(2.5),

                            paddingLeft: 25, // Adjust spacing for text
                            fontSize: responsiveFontSize(1.8),
                            elevation: 0, // Remove shadow on Android
                            shadowOpacity: 0, // No shadow opacity on iOS
                            shadowRadius: 0, // No shadow radius on iOS
                            shadowOffset: { width: 0, height: 0 },
                          }}
                          placeholder="Enter Hourly Amount"
                          keyboardType="numeric"
                          placeholderTextColor="grey"
                          value={String(
                            editableData.employeeSalaryDetails.salaryType
                              .hourlySalary.perHourSalary || '',
                          )}
                          onChangeText={value =>
                            setEditableData(prevData => ({
                              ...prevData,
                              employeeSalaryDetails: {
                                ...prevData.employeeSalaryDetails,
                                salaryType: {
                                  ...prevData.employeeSalaryDetails
                                    .salaryType,
                                  hourlySalary: { perHourSalary: value },
                                },
                              },
                            }))
                          }
                        />
                      </View>
                    )}

                  {editableData.employeeSalaryDetails.type ===
                    'Commission' && (
                      <View style={{ marginBottom: 10, }}>
                        <TextInput
                          style={{
                            height: responsiveHeight(5),
                            width: responsiveWidth(80),
                            borderWidth: 0,
                            borderColor: '#e5e5e5',
                            borderRadius: responsiveWidth(2),
                            backgroundColor: '#f5f5f5',
                            color: 'black',
                            marginTop: responsiveHeight(2),
                            marginLeft: responsiveHeight(2.5),

                            paddingLeft: 25, // Adjust spacing for text
                            fontSize: responsiveFontSize(1.8),
                            elevation: 0, // Remove shadow on Android
                            shadowOpacity: 0, // No shadow opacity on iOS
                            shadowRadius: 0, // No shadow radius on iOS
                            shadowOffset: { width: 0, height: 0 },
                          }}
                          placeholder="Enter Commission Percentage"
                          keyboardType="numeric"
                          placeholderTextColor="grey"
                          value={
                            editableData.employeeSalaryDetails.salaryType
                              .commissionSalary.commissionValue
                          }
                          onChangeText={value =>
                            setEditableData(prevData => ({
                              ...prevData,
                              employeeSalaryDetails: {
                                ...prevData.employeeSalaryDetails,
                                salaryType: {
                                  ...prevData.employeeSalaryDetails
                                    .salaryType,
                                  commissionSalary: {
                                    ...prevData.employeeSalaryDetails
                                      .salaryType.commissionSalary,
                                    commissionValue: value,
                                  },
                                },
                              },
                            }))
                          }
                        />
                      </View>
                    )}
                </>
              )}


              {/* Add other fields similarly */}

            </ScrollView>
            {/* Action Buttons */}
          </View>
        </KeyboardAvoidingView>
        <View style={{
<<<<<<< HEAD
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: '#fff',
            marginTop: responsiveHeight(-8),
            marginBottom: responsiveHeight(5),
            padding: 8,
            gap: 60,
        }}>
          <TouchableOpacity
          // onPress={() => {
          //   // resetUpdateForm();
          //   toggleUpdateForm();
          //   setIsEditModalVisible(false);
          // }}
          onPress={() => toggleUpdateForm(false)}

            style={{
              backgroundColor: '#fff',
                      borderRadius: responsiveWidth(2),
                      borderWidth: 1,
                      borderColor: '#E8E7E7',
                      marginVertical: responsiveWidth(2),
                      marginHorizontal: responsiveWidth(2),
                      height: responsiveHeight(6),
                      paddingHorizontal: responsiveWidth(5),
                      justifyContent: 'center',
                      alignItems: 'center',
            }}
            // onPress={() => setIsEditModalVisible(false)}
            >
            <Text style={{ color: '#888282', fontWeight: '700', fontSize: 18 }}>Cancel</Text>
          </TouchableOpacity>
=======
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: '#fff',
          marginTop: responsiveHeight(-8),
          marginBottom: responsiveHeight(5),
          padding: 8,
          gap: 10,
        }}>
          {/* <TouchableOpacity
            // onPress={() => {
            //   // resetUpdateForm();
            //   toggleUpdateForm();
            //   setIsEditModalVisible(false);
            // }}
            onPress={() => toggleUpdateForm(false)}

            style={{
              backgroundColor: '#fff',
              borderRadius: responsiveWidth(2),
              borderWidth: 1,
              borderColor: '#E8E7E7',
              marginVertical: responsiveWidth(2),
              marginHorizontal: responsiveWidth(2),
              height: responsiveHeight(6),
              paddingHorizontal: responsiveWidth(5),
              justifyContent: 'center',
              alignItems: 'center',
              width: responsiveWidth(40),
            }}
          // onPress={() => setIsEditModalVisible(false)}
          >
            <Text style={{ color: '#888282', fontWeight: '700', fontSize: 18 }}>Cancel</Text>
          </TouchableOpacity> */}
          <TouchableOpacity
  onPress={() => {
    toggleUpdateForm(false);  // closes modal
    setEditableData(employee); // resets editableData back to original employee data
  }}
  style={{
    backgroundColor: '#fff',
    borderRadius: responsiveWidth(2),
    borderWidth: 1,
    borderColor: '#E8E7E7',
    marginVertical: responsiveWidth(2),
    marginHorizontal: responsiveWidth(2),
    height: responsiveHeight(6),
    paddingHorizontal: responsiveWidth(5),
    justifyContent: 'center',
    alignItems: 'center',
    width: responsiveWidth(40),
  }}
>
  <Text style={{ color: '#888282', fontWeight: '700', fontSize: 18 }}>Cancel</Text>
</TouchableOpacity>

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
          <TouchableOpacity
            onPress={handleUpdate}
            style={{
              // borderRadius: responsiveWidth(2),
              //         borderWidth: 1,
              //         borderColor: '#E8E7E7',
<<<<<<< HEAD
                     
                      height: responsiveHeight(6),
                      // paddingHorizontal: responsiveWidth(5),
                      justifyContent: 'center',
                      alignItems: 'center',
                      marginRight: responsiveWidth(32)
            }}
          >
            <View
              style={{ height: 48, borderRadius: 10, 
=======

              height: responsiveHeight(6),
              // paddingHorizontal: responsiveWidth(5),
              justifyContent: 'center',
              alignItems: 'center',
              marginRight: responsiveWidth(32)
            }}
          >
            <View
              style={{
                height: 48, borderRadius: 10,
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                // borderWidth: 1,marginHorizontal: responsiveWidth(2), width: responsiveWidth(5),
                marginRight: responsiveWidth(2),
                width: responsiveWidth(35),
              }}
            >
              <LinearGradient
                colors={['#273186', '#E194D3']}
                start={{ x: 0.1, y: 0.1 }}
                end={{ x: 1, y: 0.5 }}
                style={{
                  borderRadius: 10,
                  height: 48,
                  justifyContent: 'center',
                  alignItems: 'center',
<<<<<<< HEAD
                 width: responsiveWidth(35),
=======
                  width: responsiveWidth(35),
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                }}
              >
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: responsiveFontSize(2) }}>
                  {' '}
                  {isUpdating ? 'Updating...' : 'Update'}
                </Text>
              </LinearGradient>
            </View>
          </TouchableOpacity>
        </View>
      </Modal>

      {/* <TouchableOpacity
        // onPress={handleDeleteExpense}
        onPress={() => setIsDeleteModalVisible(true)}
        style={styles.deleteBtn}>
        <Image
          source={require('../../assets/Icons/commonDelete.png')}
          style={{
            height: 24,
            width: 24,
          }}
        />
      </TouchableOpacity> */}

      {/* modal */}
      <Modal
        isVisible={isDeleteModalVisible}
        onBackdropPress={() => setIsDeleteModalVisible(false)}
        backdropOpacity={0.5}
        animationIn="fadeIn"
        animationOut="fadeOut"
        useNativeDriver={true}
        hideModalContentWhileAnimating={true}  // Add this line
        animationInTiming={300}  // Add this line
        animationOutTiming={300}>
        <View style={styles.modalOverlay}>
          <View style={{
            backgroundColor: '#fff',
            borderRadius: responsiveWidth(4),
            padding: responsiveWidth(6),
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            {/* <Text style={styles.modalTitle}>Delete Employee</Text> */}
            <Text style={{
              fontSize: responsiveFontSize(2),
              color: '#2D2D2D',
              textAlign: 'center',
              marginBottom: responsiveHeight(3),
              fontWeight: '600',
            }}>
              Are you sure you want to delete this employee?
            </Text>
            <View style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              width: '100%',
              marginTop: responsiveHeight(2),
            }}>
              <TouchableOpacity
                style={[{
                  flex: 1,
<<<<<<< HEAD
    height: responsiveHeight(5.5),
    borderRadius: responsiveWidth(2),
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: responsiveWidth(1.5),
                }, {backgroundColor: '#F2F2F2',}]}
=======
                  height: responsiveHeight(5.5),
                  borderRadius: responsiveWidth(2),
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginHorizontal: responsiveWidth(1.5),
                }, { backgroundColor: '#F2F2F2', }]}
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                onPress={() => setIsDeleteModalVisible(false)}>
                <Text style={{
                  color: '#888282',
                  fontSize: responsiveFontSize(1.8),
                  fontWeight: '700',
                }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[{
                  flex: 1,
<<<<<<< HEAD
    height: responsiveHeight(5.5),
    borderRadius: responsiveWidth(2),
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: responsiveWidth(1.5),
                }, {backgroundColor: '#E194D3',}]}
=======
                  height: responsiveHeight(5.5),
                  borderRadius: responsiveWidth(2),
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginHorizontal: responsiveWidth(1.5),
                }, { backgroundColor: '#E194D3', }]}
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                onPress={handleDeleteEmployee}>
                <Text style={[styles.buttonText, { color: 'white' }]}>
                  Yes
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
    // </View>
    // </View>
  );
};


const styles = StyleSheet.create<Styles>({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  headerGradient: {
    paddingTop: Platform.OS === 'ios' ? responsiveHeight(5) : responsiveHeight(2),
    paddingBottom: responsiveHeight(2),
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(5),
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    color: '#fff',
    fontSize: responsiveFontSize(2.5),
    fontWeight: '600',
    marginLeft: responsiveWidth(5),
  },
  scrollContent: {
    paddingHorizontal: responsiveWidth(4),
    paddingBottom: responsiveHeight(4),
  },
  profileCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    marginTop: responsiveHeight(2),
    padding: responsiveWidth(4),
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  profileInfo: {
    alignItems: 'center',
    marginBottom: responsiveHeight(3),
  },
  avatarContainer: {
    width: responsiveWidth(25),
    height: responsiveWidth(25),
    borderRadius: responsiveWidth(12.5),
    backgroundColor: '#F4F6F8',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: responsiveHeight(1),
  },
  profileImage: {
    width: responsiveWidth(15),
    height: responsiveWidth(15),
    borderRadius: responsiveWidth(7.5),
  },
  employeeName: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: '600',
    color: '#333',
  },
  employeeRole: {
    fontSize: responsiveFontSize(1.8),
    color: '#666',
    marginTop: 5,
  },
  detailsContainer: {
    marginHorizontal: responsiveWidth(4),
  },
  sectionTitle: {
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
    color: '#333',
    marginBottom: responsiveHeight(2),
    marginTop: responsiveHeight(2),
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: responsiveHeight(1.5),
  },
  detailLabel: {
    fontSize: responsiveFontSize(1.8),
    color: '#666',
    flex: 1,
  },
  detailValue: {
    fontSize: responsiveFontSize(1.8),
    color: '#333',
    flex: 2,
    textAlign: 'right',
  },
  skillsContainer: {
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  skillsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
    marginBottom: 8,
  },
  skillChip: {
    backgroundColor: '#F0F0F0',
    paddingHorizontal: responsiveWidth(3),
    paddingVertical: responsiveHeight(0.8),
    borderRadius: 20,
    marginRight: responsiveWidth(2),
    marginBottom: responsiveHeight(1),
  },
  skillText: {
    fontSize: responsiveFontSize(1.6),
    color: '#333',
  },
  certificatesContainer: {
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  certificateCard: {
    backgroundColor: '#F0F0F0',
    padding: 10,
    paddingVertical: -5,
    borderRadius: 8,
    alignItems: 'center',
    // width: responsiveWidth(30),
    minWidth: responsiveWidth(20),  // minimum width for consistency
    height: responsiveWidth(15),
    justifyContent: 'center',
    flexDirection: 'row',
    marginRight: 8,
    marginBottom: 8,
    gap: 5,
  },
  certificateIcon: {
    width: responsiveWidth(6),
    height: responsiveWidth(6),
    marginBottom: responsiveHeight(0.5),
  },
  certificateName: {
    fontSize: responsiveFontSize(1.2),
    color: '#333',
    textAlign: 'center',
  },
  actionButtons: {
    marginTop: 24,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  editButton: {
    marginBottom: responsiveHeight(2),
  },
  gradientButton: {
    borderRadius: 10,
    height: 48,
    padding: responsiveHeight(1.5),
    justifyContent: 'center',
    alignItems: 'center',
  } as ViewStyle,
  buttonText: {
    color: '#fff',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '700',
  } as TextStyle,
  deleteButton: {
    padding: responsiveHeight(1.5),
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FF4444',
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#FF4444',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
  },
  modal: {
    margin: 0,
    justifyContent: 'flex-end',
  } as ViewStyle,
  modalContainer: {
    backgroundColor: 'transparent',
    maxHeight: '90%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  } as ViewStyle,
  modalHeader: {
    paddingVertical: 24,
    alignItems: 'center',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  } as ViewStyle,
  modalTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
  } as TextStyle,
  modalContent: {
    backgroundColor: '#fff',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    maxHeight: '80%',
    width: '100%',
  } as ViewStyle,
  modalScrollContent: {
    padding: 16,
    paddingBottom: 32,
    width: '100%',
  } as ViewStyle,
  deleteModalContainer: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: responsiveWidth(5),
    margin: responsiveWidth(5),
  },
  deleteModalTitle: {
    fontSize: responsiveFontSize(2.2),
  },
  certificateImage: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  certificateType: {
    fontSize: responsiveFontSize(1.4),
    color: '#666',
    marginTop: 4,
  },
  noCertificatesText: {
    color: '#666',
    fontSize: responsiveFontSize(1.6),
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: responsiveHeight(2),
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  deleteModalText: {
    fontSize: responsiveFontSize(1.8),
    color: '#333',
    textAlign: 'center',
    marginBottom: responsiveHeight(2),
  },
  deleteModalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  cancelButton: {
    padding: responsiveWidth(3),
    borderRadius: responsiveWidth(2),
    backgroundColor: '#f0f0f0',
    minWidth: responsiveWidth(20),
  },
  cancelButtonText: {
    color: '#333',
    fontSize: responsiveFontSize(1.6),
    textAlign: 'center',
  },
  confirmDeleteButton: {
    padding: responsiveWidth(3),
    borderRadius: responsiveWidth(2),
    backgroundColor: '#ff4444',
    minWidth: responsiveWidth(20),
  },
  confirmDeleteText: {
    color: '#fff',
    fontSize: responsiveFontSize(1.6),
    textAlign: 'center',
  },
  noDataText: {
    color: '#666',
    fontSize: responsiveFontSize(1.6),
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: responsiveHeight(2),
  },
  formSection: {
    marginBottom: 24,
  } as ViewStyle,
  formSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  } as TextStyle,
  inputContainer: {
    marginBottom: 16,
  } as ViewStyle,
  input: {
    height: responsiveHeight(5),
    width: responsiveWidth(80),
    borderWidth: 0,
    borderColor: '#e5e5e5',
    borderRadius: responsiveWidth(2),
    backgroundColor: '#f5f5f5',
    color: 'black',
    marginTop: responsiveHeight(2),
    marginLeft: responsiveHeight(2.5),

    paddingLeft: 25, // Adjust spacing for text
    fontSize: responsiveFontSize(1.8),
    elevation: 0, // Remove shadow on Android
    shadowOpacity: 0, // No shadow opacity on iOS
    shadowRadius: 0, // No shadow radius on iOS
    shadowOffset: { width: 0, height: 0 }, // No shadow offset on iOS

  } as TextStyle,
  inputError: {
    borderWidth: 1,
    borderColor: '#FF4444',
  } as ViewStyle,
  errorText: {
    color: '#FF4444',
    fontSize: 12,
    marginTop: 4,
    marginBottom: 8,
  } as TextStyle,
  dropdownContainer: {
    marginBottom: 16,
  } as ViewStyle,
  dropdown: {
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    paddingHorizontal: 16,
    height: 48,
    fontSize: 16,
    borderWidth: 0,
    marginBottom: 4,
    color: '#222',
  } as ViewStyle,
  dropdownError: {
    borderWidth: 1,
    borderColor: '#FF4444',
  } as ViewStyle,
  skillsInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  skillsDropdown: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: responsiveWidth(3),
    marginRight: responsiveWidth(2),
  },
  addSkillButton: {
    backgroundColor: '#273186',
    padding: responsiveWidth(3),
    borderRadius: 8,
  },
  addSkillButtonText: {
    color: '#fff',
    fontSize: responsiveFontSize(1.6),
  },
  addServiceButton: {
    backgroundColor: '#273186',
    padding: responsiveWidth(3),
    borderRadius: 8,
    marginTop: responsiveHeight(2),
    alignItems: 'center',
  },
  addServiceButtonText: {
    color: '#fff',
    fontSize: responsiveFontSize(1.6),
  },
  modalActionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: responsiveHeight(3),
  },
  cancelModalButton: {
    flex: 1,
    padding: responsiveWidth(3),
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    marginRight: responsiveWidth(2),
    alignItems: 'center',
  },
  cancelModalButtonText: {
    color: '#666',
    fontSize: responsiveFontSize(1.6),
  },
  saveModalButton: {
    flex: 1,
    padding: responsiveWidth(3),
    borderRadius: 8,
    backgroundColor: '#273186',
    alignItems: 'center',
  },
  saveModalButtonText: {
    color: '#fff',
    fontSize: responsiveFontSize(1.6),
  },
  sectionContainer: {
    // marginBottom: 2,
    paddingHorizontal: 16,
  },
  skillTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8E7E7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  removeSkillButton: {
    marginLeft: 6,
  },
  removeSkillText: {
    color: '#666',
    fontSize: 16,
    fontWeight: 'bold',
  },
  certificateItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  viewCertificateButton: {
    backgroundColor: '#273186',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  viewCertificateText: {
    color: '#fff',
    fontSize: 12,
  },
  workingHoursButton: {
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  workingHoursButtonText: {
    color: '#273186',
    fontSize: 14,
    fontWeight: '600',
  },
  addButton: {
    backgroundColor: '#273186',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  } as ViewStyle,
  addButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  } as TextStyle,
  updateButton: {
    flex: 1,
    height: 48,
    borderRadius: 10,
    overflow: 'hidden',
    marginLeft: 6,
  } as ViewStyle,
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    gap: 12,
  } as ViewStyle,
  button: {
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#E8E7E7',
    flex: 1,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  } as ViewStyle,
});

export default EmployeeProfileScreen;
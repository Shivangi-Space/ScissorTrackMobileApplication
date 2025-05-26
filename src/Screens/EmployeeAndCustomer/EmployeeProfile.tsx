import React, {useContext, useEffect, useState, useMemo, useRef} from 'react';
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
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import axios, { AxiosError, AxiosResponse } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import {RootStackParamList} from '../../Navigation/AuthStack';
import {AuthContext} from '../Context/authContext';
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
import Employee from './Employee';
import {get} from 'react-native/Libraries/TurboModule/TurboModuleRegistry';
import Modal from 'react-native-modal';
import Toast from 'react-native-toast-message';
import {Image as RNImage} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import moment from 'moment';
import * as ImagePicker from 'react-native-image-picker';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import { BASE_URL } from '../../config';
import LinearGradient from 'react-native-linear-gradient';


//To print
import RNPrint from 'react-native-print';
import FileViewer from 'react-native-file-viewer';
import RNFS from 'react-native-fs';
import CustomDatePicker from '../CustomDatePicker';
import {Dropdown} from 'react-native-element-dropdown';
import DocumentPicker from 'react-native-document-picker';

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

  //Edit Certificate
  const [showAddCertificateModal, setShowAddCertificateModal] = useState(false);
const [certificateName, setCertificateName] = useState('');
const [certificateBase64, setCertificateBase64] = useState<string | null>(null);
const [certificatePreview, setCertificatePreview] = useState<string | null>(null);
const [date, setDate] = useState(new Date());

  // State declarations
const [selectedSkills, setSelectedSkills] = useState<Skill[]>([]);
const [newSkill, setNewSkill] = useState<string>('');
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
    Mon: {start: '', end: '', period: 'AM'},
    Tue: {start: '', end: '', period: 'AM'},
    Wed: {start: '', end: '', period: 'AM'},
    Thu: {start: '', end: '', period: 'AM'},
    Fri: {start: '', end: '', period: 'AM'},
    Sat: {start: '', end: '', period: 'AM'},
    Sun: {start: '', end: '', period: 'AM'},
  });
  const [salaryTypeData, setSalaryTypeData] = useState<
  {label: string; value: string}[]
>([]);
const salaryOptions: Record<EmployeeType, {label: string; value: string}[]> =
{
  'Full-time': [
    {label: 'Fixed', value: 'Fixed'},
    {label: 'Commission', value: 'Commission'},
    {label: 'Fixed + Commission', value: 'Fixed + Commission'},
  ],
  Freelance: [
    {label: 'Hourly', value: 'Hourly'},
    {label: 'Commission', value: 'Commission'},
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
          Mon: {start: '', end: '', period: 'AM'},
          Tue: {start: '', end: '', period: 'AM'},
          Wed: {start: '', end: '', period: 'AM'},
          Thu: {start: '', end: '', period: 'AM'},
          Fri: {start: '', end: '', period: 'AM'},
          Sat: {start: '', end: '', period: 'AM'},
          Sun: {start: '', end: '', period: 'AM'},
        }
      );
      setWorkingHours(prev => ({
        ...prev,
        ...formattedHours,
      }));
    } else {
      // Set default working hours if no shift time data exists
      setWorkingHours({
        Mon: {start: '', end: '', period: 'AM'},
        Tue: {start: '', end: '', period: 'AM'},
        Wed: {start: '', end: '', period: 'AM'},
        Thu: {start: '', end: '', period: 'AM'},
        Fri: {start: '', end: '', period: 'AM'},
        Sat: {start: '', end: '', period: 'AM'},
        Sun: {start: '', end: '', period: 'AM'},
      });
    }
  }, [employee]);

  const [isMounted, setIsMounted] = useState(true);
  const [idSalon, setIdSalon] = useState<any>();
  let customerIdw: any;
  let salonIds: any;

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
  
        // Handle skills
        if (response?.employeeSkills) {
          setSelectedSkills(response.employeeSkills);
          // setSkills(response.employeeSkills);
        } else {
          setSelectedSkills([]);
          // setSkills([]);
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
  

  useEffect(() => {
    const fetchIdsAndEmployee = async () => {
      try {
        setLoading(true);

        // Retrieve customerId and salonId from AsyncStorage
        const storedCustomerId = await AsyncStorage.getItem('customerId');
        // const storedSalonId = await AsyncStorage.getItem('salonId');
        const storedSalonId = org?.salonId;
        console.log('Debug values:', {
          storedCustomerId,
          storedSalonId,
          employeeId,
          routeParams: route.params,
        });

        if (!storedCustomerId || !storedSalonId || !employeeId) {
          console.error('Missing required data:', {
            customerId: storedCustomerId,
            salonId: storedSalonId,
            employeeId: employeeId,
          });
          return;
        }

        setCustomerId(storedCustomerId);
        setSalonId(storedSalonId);

        // Fetch employee details
        const response = await getSingleEmployee(
          storedCustomerId,
          storedSalonId,
          employeeId,
        );
        console.log(
          'Employee Response Structure:',
          JSON.stringify(response?.data, null, 2),
        );
        if (response?.data) {
          setEmployee(response?.data); // Set the employee data only if available
        } else {
          console.error('Employee data is not available');
        }
      } catch (error) {
        console.error('Error fetching employee details: ', error);
      } finally {
        setLoading(false);
      }
    };

    fetchIdsAndEmployee();
  }, [employeeId]);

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

    const {day, field} = activeTimeField;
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
        employeeShiftTime: employee?.employeeShiftTime || [],
        employeeCertificates: employee?.employeeCertificates || [],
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
          text1: 'Employee Updated Successfully',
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
      Toast.show({
        type: 'error',
        text1: 'Failed to update employee',
        text2: error.message || 'Please try again',
        position: 'top',
      });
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
    {label: 'Male', value: 'Male'},
    {label: 'Female', value: 'Female'},
    {label: 'Other', value: 'Other'},
  ];

  const employeeTypeData = [
    {label: 'Full-time', value: 'Full-time'},
    {label: 'Freelance', value: 'Freelance'},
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

      const response = await deleteEmployee(deleteData);

      if (response) {
        Toast.show({
          type: 'success',
          text1: 'Employee deleted successfully',
          position: 'top',
        });

        // Close the modal and navigate back
        setIsDeleteModalVisible(false);
        navigation.navigate('Employee', {refresh: true});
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

  const handleAddService = () => {
    if (!selectedServiceDetails) {
      Alert.alert('Error', 'Please select a service');
      return;
    }
    if (!commissionValue) {
      Alert.alert('Error', 'Please enter commission value');
      return;
    }

    if (
      editableData.employeeSalaryDetails.salaryType.commissionSalary
        .targetBased === 'Yes' &&
      !targetValue
    ) {
      Alert.alert('Error', 'Please enter target value');
      return;
    }
    console.log('Selected Service Details:', selectedServiceDetails);

    const newService = {
      serviceId: selectedServiceDetails.serviceId,
      serviceName: selectedServiceDetails.label,
      commissionValue: commissionValue,
      targetValue:
        editableData.employeeSalaryDetails.salaryType.commissionSalary
          .targetBased === 'Yes'
          ? targetValue
          : null,
      // targetValue: targetValue || '0',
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
              ...prevData.employeeSalaryDetails.salaryType.commissionSalary
                .services,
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

    // Show success message
    Toast.show({
      type: 'success',
      text1: 'Service added successfully',
      position: 'top',
    });

    setEditableData(
      (prevData: {
        employeeSalaryDetails: {salaryType: {commissionSalary: any}};
      }) => ({
        ...prevData,
        employeeSalaryDetails: {
          ...prevData.employeeSalaryDetails,
          salaryType: {
            ...prevData.employeeSalaryDetails.salaryType,
            commissionSalary: {
              ...prevData.employeeSalaryDetails.salaryType.commissionSalary,
              targetBased: '',
            },
          },
        },
      }),
    );
  };

  const fetchServices = async () => {
    try {
      setIsLoadingServices(true);
      const response = await getAllServiceList(customerId, salonId);
      console.log('Services Response:', response);
  
      if (response && response.data) {
        const formattedServices = response.data.map((service: any) => ({
          label: service.serviceName,
          value: service._id,
          serviceAmount: service.serviceAmount,
          serviceName: service.serviceName // Added this to match Employee.tsx
        }));
        console.log('Formatted Services:', formattedServices);
        setServiceList(formattedServices);
      } else {
        console.log('No services found or invalid response format');
        setServiceList([]);
      }
    } catch (error) {
      console.error('Error fetching services:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load services',
        position: 'top'
      });
      setServiceList([]);
    } finally {
      setIsLoadingServices(false);
    }
  };

  useEffect(() => {
    if (isServiceModalVisible && customerId && salonId) {
      fetchServices();
    }
  }, [isServiceModalVisible, customerId, salonId]);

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
        navigation.navigate('Employee', {refresh: true});
      }
    } catch (error) {
      console.error('Error refreshing employee list:', error);
    }
  };

  // Handle document (PDF) upload
  const handleCertificateUpload = async () => {
    try {
      const result = await DocumentPicker.pick({
        presentationStyle: 'fullScreen',
        allowMultiSelection: false,  // Changed to false to match profile update needs
        type: DocumentPicker.types.allFiles  // Changed to use correct type
      });
  
      if (result[0]) {
        const file = result[0];
        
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
  // Handle image selection for certificate
  const handleImagePick = () => {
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
          <div style="text-align: center; padding: 20px;">
            <h2>${certificate.certificateName}</h2>
            <img src="${certificate.certificateURL}" style="width: 100%; max-width: 500px;" />
          </div>
        `,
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
            <Text style={styles.employeeName}>{editableData?.employeeName || 'N/A'}</Text>
            <Text style={styles.employeeRole}>{editableData?.employeeJobRole || 'N/A'}</Text>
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
              <Text style={styles.detailValue}>{editableData?.employeeDOB || 'N/A'}</Text>
                </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Joining Date</Text>
              <Text style={styles.detailValue}>{editableData?.employeeJoiningDate || 'N/A'}</Text>
                    </View>
                </View>

          {/* Skills Section */}
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>Skills</Text>
            <View style={styles.skillsList}>
              {editableData?.employeeSkills?.map((skill, index) => (
                <View key={index} style={styles.skillChip}>
                  <Text style={styles.skillText}>{skill.skillName}</Text>
                            </View>
                          )) || <Text style={styles.noDataText}>No skills added</Text>}
                                </View>
                        </View>

          {/* Certificates Section */}
          <View style={styles.certificatesContainer}>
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
      <Modal 
        isVisible={isEditModalVisible}
        animationIn="slideInUp"
        animationOut="slideOutDown"
        onBackdropPress={() => setIsEditModalVisible(false)}
        useNativeDriver={true}
        hideModalContentWhileAnimating={true}
        animationInTiming={300}
        animationOutTiming={300}
        backdropOpacity={0.3}
        style={{
          margin: 0,
          marginHorizontal: responsiveWidth(10), // 10% on each side for 80% width
          justifyContent: 'flex-end',
        }}
      >
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={{
            backgroundColor: 'transparent',
            height: '95%', // Set height to 95%
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            overflow: 'hidden',
            width: '100%',
          }}>
            <LinearGradient
              colors={['#273186', '#E194D3']}
              start={{ x: 0.1, y: 0.1 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.modalHeader}
            >
              <Text style={styles.modalTitle}>Edit Employee</Text>
            </LinearGradient>
            <View style={{
              backgroundColor: '#fff',
              borderBottomLeftRadius: 20,
              borderBottomRightRadius: 20,
              flex: 1, // Take remaining height
              width: '100%',
            }}>
              <ScrollView
                contentContainerStyle={styles.modalScrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                {/* Personal Information */}
                <View style={styles.inputContainer}>
                <TextInput
                    style={[
                      styles.input,
                      validationErrors.employeeName ? styles.inputError : null
                    ]}
                  placeholder="Name *"
                    value={editableData?.employeeName || ''}
                  onChangeText={(text) => handleInputChange('employeeName', text)}
                  placeholderTextColor={'#888'}
                />
                  {validationErrors.employeeName && (
                    <Text style={styles.errorText}>{validationErrors.employeeName}</Text>
                  )}
                </View>

                <View style={styles.inputContainer}>
                <TextInput
                    style={[
                      styles.input,
                      validationErrors.employeeEmail ? styles.inputError : null
                    ]}
                  placeholder="Email *"
                    value={editableData?.employeeEmail || ''}
                  onChangeText={(text) => handleInputChange('employeeEmail', text)}
                  keyboardType="email-address"
                  placeholderTextColor={'#888'}
                />
                  {validationErrors.employeeEmail && (
                    <Text style={styles.errorText}>{validationErrors.employeeEmail}</Text>
                  )}
                </View>

                <View style={styles.inputContainer}>
                <TextInput
                    style={[
                      styles.input,
                      validationErrors.employeeMobileNumber ? styles.inputError : null
                    ]}
                  placeholder="Phone *"
                    value={editableData?.employeeMobileNumber || ''}
                  onChangeText={(text) => handleInputChange('employeeMobileNumber', text)}
                  keyboardType="phone-pad"
                  placeholderTextColor={'#888'}
                />
                  {validationErrors.employeeMobileNumber && (
                    <Text style={styles.errorText}>{validationErrors.employeeMobileNumber}</Text>
                  )}
                </View>

                <View style={styles.inputContainer}>
                <TextInput
                    style={[
                      styles.input,
                      validationErrors.employeeAddress ? styles.inputError : null
                    ]}
                  placeholder="Address"
                    value={editableData?.employeeAddress || ''}
                  onChangeText={(text) => handleInputChange('employeeAddress', text)}
                  placeholderTextColor={'#888'}
                    multiline
                    numberOfLines={2}
                  />
                  {validationErrors.employeeAddress && (
                    <Text style={styles.errorText}>{validationErrors.employeeAddress}</Text>
                    )}
                  </View>

                {/* Gender Dropdown */}
                <View style={styles.dropdownContainer}>
                  <Dropdown
                    style={[
                      styles.dropdown,
                      validationErrors.employeeGender ? styles.dropdownError : null
                    ]}
                    placeholderStyle={{ color: '#888' }}
                    selectedTextStyle={{ color: '#222' }}
                    data={genderData}
                    labelField="label"
                    valueField="value"
                    placeholder="Select Gender"
                    value={editableData?.employeeGender}
                    onChange={item => handleInputChange('employeeGender', item.value)}
                    containerStyle={{
                    borderRadius: 10,
                      backgroundColor: '#fff',
                      shadowColor: '#000',
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.1,
                      shadowRadius: 4,
                      elevation: 3,
                    }}
                    activeColor="#f5f5f5"
                  />
                  {validationErrors.employeeGender && (
                    <Text style={styles.errorText}>{validationErrors.employeeGender}</Text>
                  )}
                </View>

                {/* Date of Birth */}
                <View style={styles.inputContainer}>
                    <TouchableOpacity
                    style={[
                      styles.input,
                      validationErrors.employeeDOB ? styles.inputError : null,
                      { justifyContent: 'center' }
                    ]}
                    onPress={() => {
                      setCalendarVisible(true);
                      setDatePickerMode('dob');
                    }}
                  >
                    <Text style={{ color: editableData?.employeeDOB ? '#222' : '#888' }}>
                      {editableData?.employeeDOB || 'Date of Birth'}
                    </Text>
                    </TouchableOpacity>
                  {validationErrors.employeeDOB && (
                    <Text style={styles.errorText}>{validationErrors.employeeDOB}</Text>
                  )}
                </View>

                {/* Joining Date */}
                <View style={styles.inputContainer}>
                  <TouchableOpacity
                    style={[
                      styles.input,
                      validationErrors.employeeJoiningDate ? styles.inputError : null,
                      { justifyContent: 'center' }
                    ]}
                            onPress={() => {
                      setJoiningCalendarVisible(true);
                      setDatePickerMode('joining');
                    }}
                  >
                    <Text style={{ color: editableData?.employeeJoiningDate ? '#222' : '#888' }}>
                      {editableData?.employeeJoiningDate || 'Joining Date *'}
                    </Text>
                          </TouchableOpacity>
                  {validationErrors.employeeJoiningDate && (
                    <Text style={styles.errorText}>{validationErrors.employeeJoiningDate}</Text>
                  )}
                        </View>

                <View style={styles.inputContainer}>
                  <TextInput
                    style={[
                      styles.input,
                      validationErrors.employeeJobRole ? styles.inputError : null
                    ]}
                    placeholder="Job Role *"
                    value={editableData?.employeeJobRole || ''}
                    onChangeText={(text) => handleInputChange('employeeJobRole', text)}
                    placeholderTextColor={'#888'}
                  />
                  {validationErrors.employeeJobRole && (
                    <Text style={styles.errorText}>{validationErrors.employeeJobRole}</Text>
                  )}
                </View>

                {/* Employee Type Dropdown */}
                <View style={styles.dropdownContainer}>
                  <Dropdown
                    style={[
                      styles.dropdown,
                      validationErrors.employeeType ? styles.dropdownError : null
                    ]}
                    placeholderStyle={{ color: '#888' }}
                    selectedTextStyle={{ color: '#222' }}
                    data={employeeTypeData}
                    labelField="label"
                    valueField="value"
                    placeholder="Select Employee Type *"
                    value={editableData?.employeeType}
                    onChange={item => handleEmployeeTypeChange(item.value)}
                    containerStyle={{
                      borderRadius: 10,
                      backgroundColor: '#fff',
                      shadowColor: '#000',
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.1,
                      shadowRadius: 4,
                      elevation: 3,
                    }}
                    activeColor="#f5f5f5"
                  />
                  {validationErrors.employeeType && (
                    <Text style={styles.errorText}>{validationErrors.employeeType}</Text>
                  )}
                </View>

                {/* Salary Type Dropdown */}
                <View style={styles.dropdownContainer}>
                  <Dropdown
                    style={[
                      styles.dropdown,
                      validationErrors.salaryType ? styles.dropdownError : null
                    ]}
                    placeholderStyle={{ color: '#888' }}
                    selectedTextStyle={{ color: '#222' }}
                    data={salaryTypeData}
                    labelField="label"
                    valueField="value"
                    placeholder="Select Salary Type *"
                    value={editableData?.employeeSalaryDetails?.type}
                    onChange={item => handleSalaryTypeChange(item.value)}
                    containerStyle={{
                      borderRadius: 10,
                      backgroundColor: '#fff',
                      shadowColor: '#000',
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.1,
                      shadowRadius: 4,
                      elevation: 3,
                    }}
                    activeColor="#f5f5f5"
                  />
                  {validationErrors.salaryType && (
                    <Text style={styles.errorText}>{validationErrors.salaryType}</Text>
                  )}
                </View>

                {/* Salary input fields */}
                {editableData?.employeeSalaryDetails?.type === 'Fixed' && (
                  <View style={styles.inputContainer}>
                    <TextInput
                      style={[
                        styles.input,
                        validationErrors.fixedSalary ? styles.inputError : null
                      ]}
                      placeholder="Fixed Salary Amount *"
                      value={editableData.employeeSalaryDetails.salaryType.fixedSalary.fixedSalaryValue?.toString() || ''}
                      onChangeText={text => setEditableData(prev => ({
                        ...prev,
                        employeeSalaryDetails: {
                          ...prev.employeeSalaryDetails,
                          salaryType: {
                            ...prev.employeeSalaryDetails.salaryType,
                            fixedSalary: { fixedSalaryValue: text },
                          },
                        },
                      }))}
                      keyboardType="numeric"
                    />
                    {validationErrors.fixedSalary && (
                      <Text style={styles.errorText}>{validationErrors.fixedSalary}</Text>
                    )}
                  </View>
                )}

                {editableData?.employeeSalaryDetails?.type === 'Commission' && (
                  <View style={styles.inputContainer}>
                    <TextInput
                      style={[
                        styles.input,
                        validationErrors.commissionSalary ? styles.inputError : null
                      ]}
                      placeholder="Commission Percentage *"
                      value={editableData.employeeSalaryDetails.salaryType.commissionSalary.services[0]?.commissionValue?.toString() || ''}
                      onChangeText={text => setEditableData(prev => ({
                        ...prev,
                        employeeSalaryDetails: {
                          ...prev.employeeSalaryDetails,
                          salaryType: {
                            ...prev.employeeSalaryDetails.salaryType,
                            commissionSalary: {
                              ...prev.employeeSalaryDetails.salaryType.commissionSalary,
                              services: [
                                {
                                  ...prev.employeeSalaryDetails.salaryType.commissionSalary.services[0],
                                  commissionValue: text,
                                },
                              ],
                            },
                          },
                        },
                      }))}
                      keyboardType="numeric"
                    />
                    {validationErrors.commissionSalary && (
                      <Text style={styles.errorText}>{validationErrors.commissionSalary}</Text>
                    )}
                  </View>
                )}

                {editableData?.employeeSalaryDetails?.type === 'Hourly' && (
                  <View style={styles.inputContainer}>
                    <TextInput
                      style={[
                        styles.input,
                        validationErrors.hourlySalary ? styles.inputError : null
                      ]}
                      placeholder="Per Hour Salary *"
                      value={editableData.employeeSalaryDetails.salaryType.hourlySalary.perHourSalary?.toString() || ''}
                      onChangeText={text => setEditableData(prev => ({
                        ...prev,
                        employeeSalaryDetails: {
                          ...prev.employeeSalaryDetails,
                          salaryType: {
                            ...prev.employeeSalaryDetails.salaryType,
                            hourlySalary: { perHourSalary: text },
                          },
                        },
                      }))}
                      keyboardType="numeric"
                    />
                    {validationErrors.hourlySalary && (
                      <Text style={styles.errorText}>{validationErrors.hourlySalary}</Text>
                  )}
                </View>
                )}

                {/* Certificates Section */}
                <View style={{ marginBottom: 16 }}>
                  <TouchableOpacity
                    onPress={handleImagePicker}
                    style={{
                      backgroundColor: '#f5f5f5',
                      borderRadius: 10,
                      paddingHorizontal: 15,
                      height: 48,
                      marginBottom: 16,
                      justifyContent: 'center',
                    }}>
                    <Text style={{ color: '#888', fontSize: 16 }}>Upload Certificate</Text>
                  </TouchableOpacity>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={{ flexDirection: 'row' }}>
                    {(editableData?.employeeCertificates || []).length === 0 ? (
                      <Text style={{ color: '#888' }}>No certificates uploaded</Text>
                    ) : (
                      (editableData?.employeeCertificates || []).map((cert, idx) => (
                        <View
                          key={idx}
                      style={{
                            backgroundColor: '#e0e0e0',
                            borderRadius: 8,
                            padding: 8,
                            marginRight: 8,
                        alignItems: 'center',
                          }}>
                          <Text style={{ fontSize: 12 }}>{cert.certificateName}</Text>
                          <TouchableOpacity
                            onPress={() => {
                              setEditableData(prev => ({
                                ...prev,
                                employeeCertificates: prev.employeeCertificates.filter((_, i) => i !== idx),
                              }));
                            }}>
                            <Text style={{ color: 'red', marginTop: 4 }}>Remove</Text>
                          </TouchableOpacity>
                        </View>
                      ))
                    )}
                  </ScrollView>
                </View>

                {/* Buttons Row */}
                <View style={styles.buttonContainer}>
                  <TouchableOpacity
                    style={[styles.button, styles.cancelButton]}
                    onPress={() => {
                      setIsEditModalVisible(false);
                      setEditableData(employee);
                      setValidationErrors({});
                    }}
                  >
                    <Text style={styles.buttonText}>Cancel</Text>
                  </TouchableOpacity>
                  <UpdateButton />
                </View>
              </ScrollView>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isVisible={isDeleteModalVisible}
        animationIn="slideInUp"
        animationOut="slideOutDown"
        onBackdropPress={() => setIsDeleteModalVisible(false)}
        useNativeDriver={true}
        hideModalContentWhileAnimating={true}
        animationInTiming={300}
        animationOutTiming={300}
        backdropOpacity={0.3}
        style={{
          margin: 0,
          marginHorizontal: responsiveWidth(6),
          justifyContent: 'flex-end'
        }}
      >
        <View style={{ borderRadius: 20, overflow: 'hidden', backgroundColor: 'transparent' }}>
          {/* Gradient Header */}
          <LinearGradient
            colors={['#273186', '#E194D3']}
            start={{ x: 0.1, y: 0.1 }}
            end={{ x: 1, y: 0.5 }}
            style={{
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              paddingVertical: 24,
              alignItems: 'center',
            }}
          >
            <Text style={{
              color: '#fff',
              fontSize: 22,
              fontWeight: '700',
            }}>Delete Employee</Text>
          </LinearGradient>

          {/* White Box */}
          <View style={{
            backgroundColor: '#fff',
            borderBottomLeftRadius: 20,
            borderBottomRightRadius: 20,
            padding: 20,
            shadowColor: '#000',
            shadowOpacity: 0.08,
            shadowRadius: 8,
            elevation: 5,
          }}>
            <Text style={{
              fontSize: 16,
              color: '#666',
              textAlign: 'center',
              marginBottom: 20,
              lineHeight: 24,
            }}>
              Are you sure you want to delete this employee? This action cannot be undone.
            </Text>

            {/* Buttons Row */}
            <View style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: 20,
            }}>
              <TouchableOpacity
                style={{
                  backgroundColor: '#fff',
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: '#E8E7E7',
                  flex: 1,
                  marginRight: 10,
                  height: 48,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
                onPress={() => setIsDeleteModalVisible(false)}
              >
                <Text style={{ color: '#888282', fontWeight: '700', fontSize: 18 }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{ flex: 1, height: 48 }}
                onPress={handleDeleteEmployee}
              >
                <LinearGradient
                  colors={['#FF6B6B', '#FF4444']}
                  start={{ x: 0.1, y: 0.1 }}
                  end={{ x: 1, y: 0.5 }}
                  style={{
                    borderRadius: 8,
                    height: 48,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ color: '#fff', fontWeight: '700', fontSize: 18 }}>Delete</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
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
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    width: responsiveWidth(30),
    height: responsiveWidth(15),
    justifyContent: 'center',
    flexDirection: 'row',
    marginRight: 8,
    marginBottom: 8,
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
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    paddingHorizontal: 16,
    height: 48,
    fontSize: 16,
    borderWidth: 0,
    color: '#222',
    marginBottom: 4,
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
    marginBottom: 24,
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
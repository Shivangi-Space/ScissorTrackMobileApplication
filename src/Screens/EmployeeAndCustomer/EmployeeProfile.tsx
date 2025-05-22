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
type EmployeeType = 'Full-time' | 'Part-time' | 'Contract' | 'Temporary';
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
  commissionValue?: string;
  targetValue?: string | undefined;
}

interface EmployeeSkill {
  skillId: string;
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

type EmployeeProfileRouteProp = RouteProp<
  {
    EmployeeProfile: {
      employeeId: string;
      refreshEmployeeList?: () => Promise<void>;
    };
  },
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
  { label: 'Part Time', value: 'Part-time' },
  { label: 'Contract', value: 'Contract' },
  { label: 'Temporary', value: 'Temporary' }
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
  const navigation = useNavigation<EmployeeScreenNavigationProp>();
  const route = useRoute<EmployeeProfileRouteProp>();
  const { employeeId, refreshEmployeeList } = route.params;
  const [org] = useContext(AuthContext);

  // Core state
  const [employee, setEmployee] = useState<EmployeeData | null>(null);
  const [editableData, setEditableData] = useState<EmployeeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isMounted, setIsMounted] = useState(true);

  // Modal states
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [isServiceModalVisible, setIsServiceModalVisible] = useState(false);
  const [showAddCertificateModal, setShowAddCertificateModal] = useState(false);

  // Form states
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});
const [selectedSkills, setSelectedSkills] = useState<Skill[]>([]);
const [skills, setSkills] = useState<Skill[]>([]);
  const [serviceList, setServiceList] = useState<Service[]>([]);
const [isLoadingSkills, setIsLoadingSkills] = useState(false);
  const [isLoadingServices, setIsLoadingServices] = useState(false);

  // Date and time states
  const [datePickerMode, setDatePickerMode] = useState<'dob' | 'joining' | null>(null);
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [joiningCalendarVisible, setJoiningCalendarVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedDOB, setSelectedDOB] = useState<string | null>(null);

  // Working hours state
  const [workingHours, setWorkingHours] = useState<WorkingHours>({
    Mon: { start: '', end: '', period: 'AM' },
    Tue: { start: '', end: '', period: 'AM' },
    Wed: { start: '', end: '', period: 'AM' },
    Thu: { start: '', end: '', period: 'AM' },
    Fri: { start: '', end: '', period: 'AM' },
    Sat: { start: '', end: '', period: 'AM' },
    Sun: { start: '', end: '', period: 'AM' },
  });

  // Fetch employee data
  useEffect(() => {
    const fetchEmployeeData = async () => {
        if (!employeeId || !org?.customerId || !org?.salonId) {
        console.error('Missing required data:', { employeeId, customerId: org?.customerId, salonId: org?.salonId });
          return;
        }
  
      try {
        setLoading(true);
        const response = await getSingleEmployee(org.customerId, org.salonId, employeeId);
        
        if (!response?.data) {
          throw new Error('No data received from API');
        }

          const employeeData = response.data;
          setEmployee(employeeData);
        setEditableData(employeeData);
        
        // Initialize related states
        if (employeeData.employeeSkills) {
          setSelectedSkills(employeeData.employeeSkills);
        }
        if (employeeData.employeeShiftTime) {
          const formattedHours = formatWorkingHours(employeeData.employeeShiftTime);
          setWorkingHours(formattedHours);
        }
      } catch (error) {
        handleError(error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };
  
    fetchEmployeeData();
    return () => setIsMounted(false);
  }, [employeeId, org?.customerId, org?.salonId]);
  
  // Fetch skills when needed
  useEffect(() => {
    const fetchSkills = async () => {
      if (!org?.customerId || !org?.salonId) return;

      try {
        setIsLoadingSkills(true);
        const response = await getAllEmployeeSkillsList(org.customerId, org.salonId);
        
        if (response?.data?.success) {
          const formattedSkills: Skill[] = response.data.data.map((skill: any) => ({
      _id: skill._id,
      skillId: skill.skillId,
      skillName: skill.skillName
          }));
          setSkills(formattedSkills);
        }
      } catch (error) {
        handleError(error);
      } finally {
        setIsLoadingSkills(false);
      }
    };

    fetchSkills();
  }, [org?.customerId, org?.salonId]);

  // Fetch services when service modal is opened
  useEffect(() => {
    const fetchServices = async () => {
      if (!isServiceModalVisible || !org?.customerId || !org?.salonId) return;

      try {
        setIsLoadingServices(true);
        const response = await getAllServiceList(org.customerId, org.salonId);
        
        if (response?.data?.success) {
          const formattedServices = response.data.data.map((service: any) => ({
            serviceId: service._id,
            serviceName: service.serviceName,
            serviceAmount: service.serviceAmount
          }));
          setServiceList(formattedServices);
        }
    } catch (error) {
        handleError(error);
      } finally {
        setIsLoadingServices(false);
      }
    };

    fetchServices();
  }, [isServiceModalVisible, org?.customerId, org?.salonId]);

  // Helper function to format working hours
  const formatWorkingHours = (shiftTime: ShiftTime[]): WorkingHours => {
    const defaultHours = {
      Mon: { start: '', end: '', period: 'AM' },
      Tue: { start: '', end: '', period: 'AM' },
      Wed: { start: '', end: '', period: 'AM' },
      Thu: { start: '', end: '', period: 'AM' },
      Fri: { start: '', end: '', period: 'AM' },
      Sat: { start: '', end: '', period: 'AM' },
      Sun: { start: '', end: '', period: 'AM' },
    };

    if (!Array.isArray(shiftTime)) return defaultHours;

    return shiftTime.reduce((acc, shift) => ({
      ...acc,
      [shift.day]: {
        start: shift.startTime || '',
        end: shift.endTime || '',
        period: shift.period || 'AM',
      },
    }), defaultHours);
  };

  // Handle edit press
  const handleEditPress = () => {
    if (!employee) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Employee data not found',
        position: 'top',
      });
      return;
    }

    setEditableData(employee);
    setIsEditModalVisible(true);
  };

  // Handle input changes
  const handleInputChange = (key: keyof EmployeeData, value: any) => {
    setEditableData(prev => {
      if (!prev) return null;
      return {
      ...prev,
      [key]: value,
      };
    });
  };

  // Handle update
  const handleUpdate = async () => {
    if (!editableData || !employee) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Employee data not found',
        position: 'top',
      });
      return;
    }

    try {
      // Reset validation errors
      setValidationErrors({});

      // Validate required fields
      const errors = validateEmployeeData(editableData);
      if (Object.keys(errors).length > 0) {
        setValidationErrors(errors);
        
        // Show the first error message
        const firstError = Object.values(errors)[0];
        Toast.show({
          type: 'error',
          text1: 'Validation Error',
          text2: firstError,
          position: 'top',
        });
        return;
      }

      // Check for changes
      if (!hasChanges) {
        Toast.show({
          type: 'info',
          text1: 'No Changes',
          text2: 'No changes were made to update',
          position: 'top',
        });
        return;
      }

      // Show confirmation dialog
      Alert.alert(
        'Confirm Update',
        'Are you sure you want to update this employee\'s information?',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Update',
            onPress: async () => {
              try {
                setIsUpdating(true);
      const response = await UpdateEmployee({
        ...editableData,
        employeeId
      });

                if (response?.data?.success || response?.status === 200) {
        if (refreshEmployeeList) {
          await refreshEmployeeList();
        }
                  setIsEditModalVisible(false);
        Toast.show({
          type: 'success',
                    text1: 'Success',
                    text2: 'Employee updated successfully',
          position: 'top',
        });
        navigation.navigate('Employee', { refresh: true });
      } else {
                  throw new Error(response?.data?.message || 'Failed to update employee');
      }
    } catch (error) {
      handleError(error);
              } finally {
                setIsUpdating(false);
              }
            },
          },
        ],
        { cancelable: true }
      );
    } catch (error) {
      handleError(error);
    }
  };

  // Validate employee data
  const validateEmployeeData = (data: EmployeeData): ValidationErrors => {
    const errors: ValidationErrors = {};

    // Name validation
    if (!data.employeeName?.trim()) {
      errors.employeeName = 'Name is required';
    } else if (data.employeeName.trim().length < 2) {
      errors.employeeName = 'Name must be at least 2 characters long';
    } else if (data.employeeName.trim().length > 50) {
      errors.employeeName = 'Name cannot exceed 50 characters';
    }

    // Email validation
    if (!data.employeeEmail?.trim()) {
      errors.employeeEmail = 'Email is required';
    } else if (!validateEmail(data.employeeEmail.trim())) {
      errors.employeeEmail = 'Please enter a valid email address';
    }

    // Phone validation
    if (!data.employeeMobileNumber?.trim()) {
      errors.employeeMobileNumber = 'Mobile number is required';
    } else if (!validatePhone(data.employeeMobileNumber.trim())) {
      errors.employeeMobileNumber = 'Please enter a valid 10-digit mobile number';
    }

    // Address validation
    if (data.employeeAddress?.trim() && data.employeeAddress.trim().length > 200) {
      errors.employeeAddress = 'Address cannot exceed 200 characters';
    }

    // Job role validation
    if (!data.employeeJobRole?.trim()) {
      errors.employeeJobRole = 'Job role is required';
    } else if (data.employeeJobRole.trim().length < 2) {
      errors.employeeJobRole = 'Job role must be at least 2 characters long';
    }

    // Employee type validation
    if (!data.employeeType?.trim()) {
      errors.employeeType = 'Employee type is required';
    }

    // Date validations
    if (data.employeeDOB) {
      const dob = new Date(data.employeeDOB);
      const today = new Date();
      const age = today.getFullYear() - dob.getFullYear();
      
      if (isNaN(dob.getTime())) {
        errors.employeeDOB = 'Invalid date of birth';
      } else if (age < 18) {
        errors.employeeDOB = 'Employee must be at least 18 years old';
      } else if (age > 70) {
        errors.employeeDOB = 'Employee age cannot exceed 70 years';
      }
    }

    if (data.employeeJoiningDate) {
      const joiningDate = new Date(data.employeeJoiningDate);
      const today = new Date();
      
      if (isNaN(joiningDate.getTime())) {
        errors.employeeJoiningDate = 'Invalid joining date';
      } else if (joiningDate > today) {
        errors.employeeJoiningDate = 'Joining date cannot be in the future';
      }
    }

    // Salary validation
    if (!data.employeeSalaryDetails?.type?.trim()) {
      errors.salaryType = 'Salary type is required';
    } else {
      switch (data.employeeSalaryDetails.type) {
        case 'Fixed':
          const fixedSalary = data.employeeSalaryDetails.salaryType.fixedSalary.fixedSalaryValue?.trim();
          if (!fixedSalary) {
            errors.fixedSalary = 'Fixed salary amount is required';
          } else if (!validateSalary(fixedSalary)) {
            errors.fixedSalary = 'Please enter a valid salary amount';
          }
          break;

        case 'Commission':
          const commissionValue = data.employeeSalaryDetails.salaryType.commissionSalary.commissionValue?.trim();
    if (!commissionValue) {
            errors.commissionSalary = 'Commission percentage is required';
          } else if (!validateSalary(commissionValue) || parseFloat(commissionValue) > 100) {
            errors.commissionSalary = 'Please enter a valid commission percentage (0-100)';
          }
          break;

        case 'Hourly':
          const hourlySalary = data.employeeSalaryDetails.salaryType.hourlySalary.perHourSalary?.trim();
          if (!hourlySalary) {
            errors.hourlySalary = 'Per hour salary is required';
          } else if (!validateSalary(hourlySalary)) {
            errors.hourlySalary = 'Please enter a valid hourly rate';
          }
          break;
      }
    }

    return errors;
  };

  // Improved hasChanges function
  const hasChanges = useMemo(() => {
    if (!employee || !editableData) return false;

    // Helper function to compare values
    const isEqual = (a: any, b: any): boolean => {
      if (typeof a !== typeof b) return false;
      if (typeof a !== 'object' || a === null || b === null) return a === b;
      try {
        return JSON.stringify(a) === JSON.stringify(b);
      } catch (error) {
        console.error('Error comparing values:', error);
        return false;
      }
    };

    // Compare basic fields
    const basicFields: (keyof EmployeeData)[] = [
      'employeeName',
      'employeeEmail',
      'employeeMobileNumber',
      'employeeAddress',
      'employeeGender',
      'employeeDOB',
      'employeeJoiningDate',
      'employeeJobRole',
      'employeeType',
    ];

    // Check if any basic field has changed
    const hasBasicChanges = basicFields.some(field => {
      const employeeValue = employee[field];
      const editableValue = editableData[field];
      return !isEqual(employeeValue, editableValue);
    });

    // Check if skills have changed
    const hasSkillsChanged = !isEqual(
      employee.employeeSkills || [],
      editableData.employeeSkills || []
    );

    // Check if certificates have changed
    const hasCertificatesChanged = !isEqual(
      employee.employeeCertificates || [],
      editableData.employeeCertificates || []
    );

    // Check if salary details have changed
    const hasSalaryChanged = !isEqual(
      employee.employeeSalaryDetails || {},
      editableData.employeeSalaryDetails || {}
    );

    return hasBasicChanges || hasSkillsChanged || hasCertificatesChanged || hasSalaryChanged;
  }, [employee, editableData]);

  // Update button component
  const UpdateButton = () => (
    <TouchableOpacity
      style={[
        styles.updateButton,
        {
          opacity: hasChanges ? 1 : 0.5,
          backgroundColor: hasChanges ? '#007AFF' : '#CCCCCC',
        },
      ]}
      onPress={handleUpdate}
      disabled={isUpdating || !hasChanges}
    >
      <LinearGradient
        colors={hasChanges ? ['#007AFF', '#0056b3'] : ['#CCCCCC', '#999999']}
        style={styles.gradientButton}
      >
        <Text style={styles.buttonText}>
          {isUpdating ? 'Updating...' : hasChanges ? 'Update' : 'No Changes'}
        </Text>
      </LinearGradient>
    </TouchableOpacity>
  );

  // Add these handler functions
  const handleCertificatePress = (certificate: Certificate) => {
    // Handle certificate press
    console.log('Certificate pressed:', certificate);
  };

  const handleEmployeeTypeChange = (type: EmployeeTypeOption) => {
    setEditableData(prev => {
      if (!prev) return null;
      return {
        ...prev,
        employeeType: type,
      };
    });
  };

  const handleSalaryTypeChange = (type: SalaryTypeOption) => {
    setEditableData(prev => {
      if (!prev) return null;
      return {
        ...prev,
        employeeSalaryDetails: {
          ...prev.employeeSalaryDetails,
          type,
        },
      };
    });
  };

  // Add this function inside the EmployeeProfileScreen component, before the return statement
  const handleImagePicker = async () => {
    try {
      const result = await ImagePicker.launchImageLibrary({
        mediaType: 'photo',
        quality: 1,
        includeBase64: false,
        selectionLimit: 1,
        presentationStyle: 'pageSheet',
        includeExtra: true,
      });

      if (result.didCancel) {
        return;
      }

      if (result.errorCode) {
        throw new Error(result.errorMessage || 'Failed to pick document');
      }

      const asset = result.assets?.[0];
      if (!asset?.uri) {
        throw new Error('No document selected or invalid file');
      }

      // Get file extension and validate it's a PDF
      const fileName = asset.fileName || 'certificate.pdf';
      if (!fileName.toLowerCase().endsWith('.pdf')) {
        throw new Error('Only PDF files are allowed');
      }

      // Show loading toast
      Toast.show({
        type: 'info',
        text1: 'Uploading',
        text2: 'Please wait while we upload your certificate...',
        position: 'top',
      });

      // Upload the certificate
      const certificateUrl = await uploadCertificate(asset.uri, fileName, org);

      // Add the certificate to the employee data
      setEditableData(prev => {
        if (!prev) return null;
        const newCertificate: Certificate = {
          _id: Date.now().toString(), // Temporary ID until server response
          certificateName: fileName.replace('.pdf', ''),
          certificateURL: certificateUrl,
        };
        return {
          ...prev,
          employeeCertificates: [...(prev.employeeCertificates || []), newCertificate],
        };
      });

      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Certificate uploaded successfully',
        position: 'top',
      });
    } catch (error) {
      console.error('Image picker error:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error instanceof Error ? error.message : 'Failed to upload certificate',
        position: 'top',
      });
    }
  };

  // Add this function inside the EmployeeProfileScreen component, before the return statement
  const handleDeleteEmployee = async () => {
    try {
      if (!employeeId || !org?.customerId || !org?.salonId) {
        throw new Error('Missing required data for deletion');
      }

      setIsDeleteModalVisible(false);
      Toast.show({
        type: 'info',
        text1: 'Deleting',
        text2: 'Please wait while we delete the employee...',
        position: 'top',
      });

      const response = await deleteEmployee({
        customerId: org.customerId,
        salonId: org.salonId,
        employeeId: employeeId
      });

      if (response?.data?.success || response?.status === 200) {
        if (refreshEmployeeList) {
          await refreshEmployeeList();
        }
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Employee deleted successfully',
          position: 'top',
        });
        navigation.navigate('Employee', { refresh: true });
      } else {
        throw new Error(response?.data?.message || 'Failed to delete employee');
      }
    } catch (error) {
      handleError(error);
    }
  };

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
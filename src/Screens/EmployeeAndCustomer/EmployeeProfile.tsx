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
import AppProfileScreenHeader from '../../@ui/app-header/AppProfileScreenHeader';
import {
  getSingleEmployee,
  deleteEmployee,
  getAllEmployeeList,
  UpdateEmployee,
  getAllEmployeeSkillsList,
  getAllServiceList,
  getSingleSalon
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
import { Country } from 'country-state-city';

//To print
import RNPrint from 'react-native-print';
import FileViewer from 'react-native-file-viewer';
import RNFS from 'react-native-fs';
import CustomDatePicker from '../CustomDatePicker';
import { Dropdown } from 'react-native-element-dropdown';
import DocumentPicker from 'react-native-document-picker';
import { SlideInUp } from 'react-native-reanimated';
import Ionicons from 'react-native-vector-icons/Ionicons';
import JobRoleDropdown from '../JobRoleDropdown';
import PhoneInput from 'react-native-phone-number-input';
import DropdownComponent from 'react-native-element-dropdown/lib/typescript/components/Dropdown';
import DropdownComponentUI from '../../@ui/dropdownUI/DropdownComponent';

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

// Add type for country item
interface CountryItem {
  label: string;
  value: string;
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
  countryCode: string;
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
        // services: Service[];
        commissionValue: string;
        targetValue: string;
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
    position: 'bottom',
    visibilityTime: 3000,
    autoHide: true,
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
  const [isAutoFillEnabled, setIsAutoFillEnabled] = useState(false);
  const [autoFilledDays, setAutoFilledDays] = useState<string[]>([]);

  const [employee, setEmployee] = useState<any>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  // const [salonId, setSalonId] = useState<string | null>('');
  // const [customerId, setCustomerId] = useState<string | null>('');
  const [salonId, setSalonId] = useState<string | null>(null);
  const [customerId, setCustomerId] = useState<string | null>(null);
  const [certificates, setCertificates] = useState<any[]>([]);
  const [showJoiningDatePicker, setShowJoiningDatePicker] = useState(false);
  const [skillError, setSkillError] = useState('');

  //Edit Certificate
  const [showAddCertificateModal, setShowAddCertificateModal] = useState(false);
  const [certificateName, setCertificateName] = useState('');
  const [certificateBase64, setCertificateBase64] = useState<string | null>(null);
  const [certificatePreview, setCertificatePreview] = useState<string | null>(null);
  const [date, setDate] = useState(new Date());
  const [isRefetching, setIsRefetching] = useState(false);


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
  const [phoneNumber, setPhoneNumber] = useState('');
  const [formattedValue, setFormattedValue] = useState('');
  const [selectedCountryCode, setSelectedCountryCode] = useState('+91');
  const phoneInput = useRef(null);
  const [countryList, setCountryList] = useState<CountryItem[]>([]);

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
  //       },
  //       hourlySalary: { perHourSalary: '' }
  //     }
  //   }
  // });

  const [editableData, setEditableData] = useState<EmployeeData>({
    employeeId: '',
    employeeName: '',
    employeeEmail: '',
    employeeMobileNumber: '',
    countryCode: '', // ✅ Add this line
    employeeAddress: '',
    employeeGender: '',
    employeeJobRole: '',
    employeeDOB: '',
    employeeJoiningDate: '',
    employeeType: {} as EmployeeType,
    employeeSkills: [],
    employeeCertificates: [],
    employeeShiftTime: [],
    // employeeSalaryDetails: {
    //   type: '',
    //   salaryType: {
    //     fixedSalary: { fixedSalaryValue: '' },
    //     commissionSalary: {
    //       targetBased: 'No',
    //       services: [],
    //       commissionValue: ''
    //     },
    //     hourlySalary: { perHourSalary: '' }
    //   }
    // },
    employeeSalaryDetails: {
      type: '',
      salaryType: {
        fixedSalary: {
          fixedSalaryValue: ''
        },
        commissionSalary: {
          targetBased: '',
          // services: [],
          commissionValue: '',
          targetValue: '',
        },
        hourlySalary: { perHourSalary: '' }
      }
    },
  });
  const [hasChangedEmployeeType, setHasChangedEmployeeType] = useState(false);
  const [hasSelectedSalaryType, setHasSelectedSalaryType] = useState(false);

  useEffect(() => {
    console.log('Current editableData:', JSON.stringify(editableData, null, 2));
  }, [editableData]);


  const [validationErrors, setValidationErrors] = useState({
    userCustomerId: '',
    customerId: customerId,
    salonId: salonId,
    employeeName: '',
    employeeEmail: '',
    employeeGender: '',
    employeeMobileNumber: '',
    employeeAddress: '',
    employeeDOB: '',
    employeeJobRole: '',
    employeeJoiningDate: '',
    employeeShiftTime: [],
    employeeType: '', // added
    employeeSkills: [], // added
    employeeCertificates: [], // added
    employeeStatus: '',
    // employeeBankDetails: {
    //   employeeBankName: '',
    //   employeeAccountNo: '',
    //   employeeIfsceCode: '',
    // },
    employeeSalaryDetails: {
      type: '',
      salaryType: {
        fixedSalary: {
          fixedSalaryValue: '',
        },
        commissionSalary: {
          targetBased: '',
          commissionValue: '',
          targetValue: '',
        },
        hourlySalary: {
          perHourSalary: '',
        },
      },
    },
  });

  const processCountries = async () => {
    return new Promise(resolve => {
      setTimeout(() => {
        const countriess = Country.getAllCountries().map(country => ({
          label: country.name,
          value: country.isoCode,
        }));
        resolve(countriess);
      }, 0);
    });
  };

  // useEffect(() => {
  //   const fetchCountries = async () => {
  //     const result: any = await processCountries();
  //     const formattedCountries = result.map((country: any) => {
  //       const fullCountry = Country.getCountryByCode(country.value);
  //       return {
  //         label: `${country.label} (+${fullCountry?.phonecode})`,
  //         value: `+${fullCountry?.phonecode}`,
  //       };
  //     });
  //     setCountryList(formattedCountries);
  //   };
  //   fetchCountries();
  // }, []);

  useEffect(() => {
    const fetchCountries = async () => {
      const allCountries = Country.getAllCountries();

      const result: any = await processCountries();
      const formattedCountries = result.map((country: any) => {
        const fullCountry = Country.getCountryByCode(country.value);
        return {
          label: `${country.label} (+${fullCountry?.phonecode})`,
          value: `+${fullCountry?.phonecode}`,
        };
      });
      setCountryList(formattedCountries);

      // 🔁 Convert phone code like "+91" to ISO code like "IN"
      if (editableData?.countryCode) {
        const matchingCountry = allCountries.find(
          c => `+${c.phonecode}` === editableData.countryCode
        );
        if (matchingCountry) {
          setDefaultCountryISOCode(matchingCountry.isoCode);
        }
      }
    };

    fetchCountries();
  }, [editableData?.countryCode]);


  useEffect(() => {
    if (!employee || !employee.employeeSalaryDetails || !employee.employeeSalaryDetails.salaryType) return;

    const rawTargetBased = employee.employeeSalaryDetails.salaryType.commissionSalary?.targetBased;
    console.log('🟡 Raw targetBased:', rawTargetBased);

    const normalizedTargetBased =
      rawTargetBased === 'Yes'
        ? 'Yes'
        : rawTargetBased === 'No'
          ? 'No'
          : ''; // Handles null / undefined
    console.log('✅ Going into editableData targetBased:', normalizedTargetBased);

    setEditableData({
      ...employee,
      employeeSalaryDetails: {
        type: employee.employeeSalaryDetails.type || '',
        salaryType: {
          fixedSalary: {
            fixedSalaryValue:
              employee.employeeSalaryDetails.salaryType.fixedSalary?.fixedSalaryValue?.toString?.() || '',
          },
          commissionSalary: {
            targetBased: normalizedTargetBased,
            commissionValue:
              employee.employeeSalaryDetails.salaryType.commissionSalary?.commissionValue?.toString?.() || '',
            targetValue:
              employee.employeeSalaryDetails.salaryType.commissionSalary?.targetValue?.toString?.() || '',
          },
          hourlySalary: {
            perHourSalary:
              employee.employeeSalaryDetails.salaryType.hourlySalary?.perHourSalary?.toString?.() || '',
          },
        },
      },
    });
  }, [employee]);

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

  const displayIfNotZero = (value: any) => {
    return value === 0 || value === '0' ? '' : value || '';
  };


  // const toggleUpdateForm = (open: boolean) => {
  //   setShowDatePicker(false);
  //   setCalendarVisible(false);
  //   setJoiningCalendarVisible(false);

  //   setIsEditModalVisible(open);

  //   if (open) {
  //     // When opening the modal, optionally reset or set editableData from employee info
  //     setEditableData({
  //       ...employee, // set with current employee data you want to edit
  //       employeeSalaryDetails: {
  //         type: '',
  //         salaryType: {
  //           fixedSalary: { fixedSalaryValue: 0 },
  //           commissionSalary: {
  //             targetBased: 'No',
  //             services: [{ serviceId: '', commissionValue: 0, targetValue: 0 }],
  //           },
  //           hourlySalary: { perHourSalary: 0 },
  //         },
  //       },
  //     });

  //     setValidationErrors({
  //       employeeName: '',
  //       employeeEmail: '',
  //       employeeMobileNumber: '',
  //       employeeJobRole: '',
  //       employeeJoiningDate: '',
  //       employeeType: '',
  //     });
  //   }
  // };


  const toggleUpdateForm = (open: boolean) => {
    setShowDatePicker(false);
    setCalendarVisible(false);
    setJoiningCalendarVisible(false);

    setIsEditModalVisible(open);

    if (open) {
      // When opening the modal, set editable data and clear validation errors
      // setEditableData({
      //   ...employee,
      //   employeeSalaryDetails: {
      //     type: '',
      //     salaryType: {
      //       fixedSalary: { fixedSalaryValue: 0 },
      //       commissionSalary: {
      //         targetBased: 'No',
      //         services: [{ serviceId: '', commissionValue: 0, targetValue: 0 }],
      //       },
      //       hourlySalary: { perHourSalary: 0 },
      //     },
      //   },
      // });
      setEditableData({ ...employee });
      // Ensure skills are properly initialized
      if (employee?.employeeSkills) {
        setSelectedSkills(employee.employeeSkills);
      }


      setValidationErrors({});
    } else {
      // When closing the modal, also clear validation errors
      setValidationErrors({});
    }
  };
  function normalizeEmployeeData(employee: any) {
    const rawTargetBased = employee?.employeeSalaryDetails?.salaryType?.commissionSalary?.targetBased;

    const normalizedTargetBased =
      rawTargetBased === 'Yes'
        ? 'Yes'
        : rawTargetBased === 'No'
          ? 'No'
          : '';

    return {
      ...employee,
      employeeSalaryDetails: {
        ...employee.employeeSalaryDetails,
        salaryType: {
          fixedSalary: {
            fixedSalaryValue: employee.employeeSalaryDetails.salaryType.fixedSalary?.fixedSalaryValue?.toString?.() || '',
          },
          commissionSalary: {
            targetBased: normalizedTargetBased,
            commissionValue: employee.employeeSalaryDetails.salaryType.commissionSalary?.commissionValue?.toString?.() || '',
            targetValue: employee.employeeSalaryDetails.salaryType.commissionSalary?.targetValue?.toString?.() || '',
          },
          hourlySalary: {
            perHourSalary: employee.employeeSalaryDetails.salaryType.hourlySalary?.perHourSalary?.toString?.() || '',
          },
        },
      },
    };
  }



  const [isLoading, setIsLoading] = useState<boolean>(true);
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
  const [shiftModalKey, setShiftModalKey] = useState(0);
  const [defaultCountryISOCode, setDefaultCountryISOCode] = useState('IN');

  const [isTimePickerVisible, setTimePickerVisible] = useState(false);
  const [activeTimeField, setActiveTimeField] = useState<{
    day: string;
    field: string;
  } | null>(null);
  // const [workingHours, setWorkingHours] = useState({
  //   Mon: { start: '', end: '', period: 'AM' },
  //   Tue: { start: '', end: '', period: 'AM' },
  //   Wed: { start: '', end: '', period: 'AM' },
  //   Thu: { start: '', end: '', period: 'AM' },
  //   Fri: { start: '', end: '', period: 'AM' },
  //   Sat: { start: '', end: '', period: 'AM' },
  //   Sun: { start: '', end: '', period: 'AM' },
  // });
  const [workingHours, setWorkingHours] = useState({
    Mon: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
    Tue: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
    Wed: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
    Thu: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
    Fri: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
    Sat: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
    Sun: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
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
  // const fetchSkills = async () => {
  //   setIsLoadingSkills(true);
  //   try {
  //     const response = await getAllEmployeeSkillsList(org.customerId, org.salonId);
  //     if (response?.data?.success) {
  //       const formattedSkills = response.data.data.map(skill => ({
  //         skillId: skill._id,
  //         skillName: skill.skillName
  //       }));
  //       setSkills(formattedSkills);
  //     }
  //   } catch (error) {
  //     console.error('Error fetching skills:', error);
  //     Toast.show({
  //       type: 'error',
  //       text1: 'Failed to load skills',
  //       position: 'bottom',
  //       visibilityTime: 3000,
  //       autoHide: true,
  //     });
  //   } finally {
  //     setIsLoadingSkills(false);
  //   }
  // };
  const fetchSkills = async () => {
    setIsLoadingSkills(true);
    try {
      const response = await getAllEmployeeSkillsList(org.customerId, org.salonId);

      // ✅ Directly map response.data
      if (Array.isArray(response?.data)) {
        const formattedSkills = response.data.map(skill => ({
          skillId: skill.skillId || skill._id, // fallback if _id is used
          skillName: skill.skillName
        }));
        // Merge with any existing skills in editableData
        const existingSkillIds = new Set(formattedSkills.map(s => s.skillId));
        const additionalSkills = (editableData?.employeeSkills || [])
          .filter(skill => !existingSkillIds.has(skill.skillId));

        setSkills([...formattedSkills, ...additionalSkills]);
        setSkills(formattedSkills);
      } else {
        setSkills([]);
      }
    } catch (error) {
      console.error('Error fetching skills:', error);
      Toast.show({
        type: 'error',
        text1: 'Failed to load skills',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
      setSkills([]); // ✅ fallback to avoid empty dropdown
    } finally {
      setIsLoadingSkills(false);
    }
  };
  useEffect(() => {
    if (editableData?.employeeSkills && skills.length) {
      const matchedSkills = skills.filter(skill =>
        editableData.employeeSkills.some(s => s.skillId === skill.skillId)
      );
      setSelectedSkills(matchedSkills); // selectedSkills used in dropdown
    }
  }, [editableData?.employeeSkills, skills]);


  type DayOfWeek = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';
  type WorkingHours = {
    [key in DayOfWeek]?: {
      start: string;
      end: string;
      startPeriod: 'AM' | 'PM';
      endPeriod: 'AM' | 'PM';
    };
  };
  const freshWorkingHours: any = {};

  // ✅ Then this
  useEffect(() => {
    if (shiftTimeModalVisible && editableData?.employeeShiftTime?.length > 0) {
      console.log('Modal opened, syncing workingHours with editableData');

      const freshWorkingHours: any = {};

      editableData.employeeShiftTime.forEach(shift => {
        const {
          day,
          start = '00:00',
          end = '00:00',
          startPeriod = 'AM',
          endPeriod = 'PM',
        } = shift;

        if (day) {
          freshWorkingHours[day] = {
            start,
            end,
            startPeriod,
            endPeriod,
          };
        }
      });

      console.log('This is shift Timings', freshWorkingHours);

      setWorkingHours(freshWorkingHours);
      setAutoFilledDays([]);
      setIsAutoFillEnabled(false);
    }
  }, [shiftTimeModalVisible]);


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
          Mon: { start: '', end: '', period: 'AM' },
          Tue: { start: '', end: '', period: 'AM' },
          Wed: { start: '', end: '', period: 'AM' },
          Thu: { start: '', end: '', period: 'AM' },
          Fri: { start: '', end: '', period: 'AM' },
          Sat: { start: '', end: '', period: 'AM' },
          Sun: { start: '', end: '', period: 'AM' },
        }
      );
      setWorkingHours(prev => ({
        ...prev,
        ...formattedHours,
      }));
    } else {
      // Set default working hours if no shift time data exists
      setWorkingHours({
        Mon: { start: '', end: '', period: 'AM' },
        Tue: { start: '', end: '', period: 'AM' },
        Wed: { start: '', end: '', period: 'AM' },
        Thu: { start: '', end: '', period: 'AM' },
        Fri: { start: '', end: '', period: 'AM' },
        Sat: { start: '', end: '', period: 'AM' },
        Sun: { start: '', end: '', period: 'AM' },
      });
    }
  }, [employee]);

  const [isMounted, setIsMounted] = useState(true);
  const [idSalon, setIdSalon] = useState<any>();
  const [shiftTimeError, setShiftTimeError] = useState('');
  const [refreshEmployeeDetailsTrigger, setRefreshEmployeeDetailsTrigger] = useState(0);
  const prevSalaryTypeRef = useRef<string>(editableData.employeeSalaryDetails.type || '');
  useEffect(() => {
    prevSalaryTypeRef.current = editableData.employeeSalaryDetails.type || '';
  }, [editableData.employeeSalaryDetails.type]);

  const hasStartedUpdatingRef = useRef(false);

  const resetShiftTimes = () => {
    setWorkingHours({
      Mon: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
      Tue: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
      Wed: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
      Thu: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
      Fri: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
      Sat: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
      Sun: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
    });
    setShiftTimeError('');
    setIsAutoFillEnabled(false);        // ✅ reset auto fill checkbox
    setAutoFilledDays([]);              // ✅ clear auto-filled state
  };


  let customerIdw: any;
  let salonIds: any;
  const [salonBusinessHours, setSalonBusinessHours] = useState([]);

  useEffect(() => {
    let isMounted = true; // to avoid memory leaks

    const fetchEmployeeProfile = async () => {
      try {
        console.log('🔍 Checking dependencies:', { employeeId, customerId: org?.customerId, salonId: org?.salonId });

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

          // setEditableData({
          //   employeeId: response.data.employeeId || '',
          //   employeeName: response.data.employeeName || '',
          //   employeeEmail: response.data.employeeEmail || '',
          //   employeeMobileNumber: response.data.employeeMobileNumber || '',
          //   employeeAddress: response.data.employeeAddress || '',
          //   employeeGender: response.data.employeeGender || '',
          //   employeeJobRole: response.data.employeeJobRole || '',
          //   employeeDOB: response.data.employeeDOB || '',
          //   employeeJoiningDate: response.data.employeeJoiningDate || '',
          //   employeeType: response.data.employeeType || {},
          //   employeeSkills: response.data.employeeSkills || [],
          //   employeeCertificates: response.data.employeeCertificates || [],
          //   employeeShiftTime: response.data.employeeShiftTime || [],
          //   employeeSalaryDetails: {
          //     type: response.data.employeeSalaryDetails?.type || '',
          //     salaryType: {
          //       fixedSalary: {
          //         fixedSalaryValue:
          //           response.data.employeeSalaryDetails?.salaryType?.fixedSalary?.fixedSalaryValue?.toString?.() || '',
          //       },
          //       // commissionSalary: {
          //       //   targetBased:
          //       //     response.data.employeeSalaryDetails?.salaryType?.commissionSalary?.targetBased || '',
          //       //   commissionValue:
          //       //     response.data.employeeSalaryDetails?.salaryType?.commissionSalary?.commissionValue?.toString?.() || '',
          //       //   targetValue:
          //       //     response.data.employeeSalaryDetails?.salaryType?.commissionSalary?.targetValue?.toString?.() || '',
          //       // },
          //       commissionSalary: {
          //         targetBased:
          //           response.data.employeeSalaryDetails?.salaryType?.commissionSalary?.targetBased === 'Yes'
          //             ? 'Yes'
          //             : response.data.employeeSalaryDetails?.salaryType?.commissionSalary?.targetBased === 'No'
          //             ? 'No'
          //             : '',
          //         commissionValue:
          //           response.data.employeeSalaryDetails?.salaryType?.commissionSalary?.commissionValue?.toString?.() || '',
          //         targetValue:
          //           response.data.employeeSalaryDetails?.salaryType?.commissionSalary?.targetValue?.toString?.() || '',
          //       },


          //       hourlySalary: {
          //         perHourSalary:
          //           response.data.employeeSalaryDetails?.salaryType?.hourlySalary?.perHourSalary?.toString?.() || '',
          //       },
          //     },
          //   },
          // });
          // setEditableData({
          //   employeeId: response.data.employeeId || '',
          //   employeeName: response.data.employeeName || '',
          //   employeeEmail: response.data.employeeEmail || '',
          //   employeeMobileNumber: response.data.employeeMobileNumber || '',
          //   employeeAddress: response.data.employeeAddress || '',
          //   employeeGender: response.data.employeeGender || '',
          //   employeeJobRole: response.data.employeeJobRole || '',
          //   employeeDOB: response.data.employeeDOB || '',
          //   employeeJoiningDate: response.data.employeeJoiningDate || '',
          //   employeeType: response.data.employeeType || {},
          //   employeeSkills: response.data.employeeSkills || [],
          //   employeeCertificates: response.data.employeeCertificates || [],
          //   employeeShiftTime: response.data.employeeShiftTime || [],
          //   employeeSalaryDetails: {
          //     type: response.data.employeeSalaryDetails?.type || '',
          //     salaryType: {
          //       fixedSalary: {
          //         fixedSalaryValue:
          //           response.data.employeeSalaryDetails?.salaryType?.fixedSalary?.fixedSalaryValue?.toString?.() || '',
          //       },
          //       commissionSalary: {
          //         // targetBased:
          //         //   response.data.employeeSalaryDetails?.salaryType?.commissionSalary?.targetBased === 'Yes'
          //         //     ? 'Yes'
          //         //     : response.data.employeeSalaryDetails?.salaryType?.commissionSalary?.targetBased === 'No'
          //         //     ? 'No'
          //         //     : '',
          //         targetBased: (() => {
          //           const val = response.data.employeeSalaryDetails?.salaryType?.commissionSalary?.targetBased;
          //           return val === 'Yes' || val === 'No' ? val : '';
          //         })(),
          //         commissionValue:
          //           response.data.employeeSalaryDetails?.salaryType?.commissionSalary?.commissionValue?.toString?.() || '',
          //         targetValue:
          //           response.data.employeeSalaryDetails?.salaryType?.commissionSalary?.targetValue?.toString?.() || '',
          //       },
          //       hourlySalary: {
          //         perHourSalary:
          //           response.data.employeeSalaryDetails?.salaryType?.hourlySalary?.perHourSalary?.toString?.() || '',
          //       },
          //     },
          //   },
          // });
          setEditableData({
            employeeId: response.data.employeeId || '',
            employeeName: response.data.employeeName || '',
            employeeEmail: response.data.employeeEmail || '',
            employeeMobileNumber: response.data.employeeMobileNumber || '',
            countryCode: response.data || '',
            employeeAddress: response.data.employeeAddress || '',
            employeeGender: response.data.employeeGender || '',
            employeeJobRole: response.data.employeeJobRole || '',
            employeeDOB: response.data.employeeDOB || '',
            employeeJoiningDate: response.data.employeeJoiningDate || '',
            employeeType: response.data.employeeType || {} as EmployeeType,
            employeeSkills: response.data.employeeSkills || [],
            employeeCertificates: response.data.employeeCertificates || [],
            employeeShiftTime: response.data.employeeShiftTime || [],
            employeeSalaryDetails: {
              type: response.data.employeeSalaryDetails?.type || '',
              salaryType: {
                fixedSalary: {
                  fixedSalaryValue:
                    response.data.employeeSalaryDetails?.salaryType?.fixedSalary?.fixedSalaryValue?.toString?.() || '',
                },
                commissionSalary: {
                  targetBased: (() => {
                    const val = response.data.employeeSalaryDetails?.salaryType?.commissionSalary?.targetBased;
                    return val === 'Yes' || val === 'No' ? val : '';
                  })(),
                  commissionValue:
                    response.data.employeeSalaryDetails?.salaryType?.commissionSalary?.commissionValue?.toString?.() || '',
                  targetValue:
                    response.data.employeeSalaryDetails?.salaryType?.commissionSalary?.targetValue?.toString?.() || '',
                },
                hourlySalary: {
                  perHourSalary:
                    response.data.employeeSalaryDetails?.salaryType?.hourlySalary?.perHourSalary?.toString?.() || '',
                },
              },
            },
          });
          console.log('✅ Final editableData set with targetBased =', response.data.employeeSalaryDetails?.salaryType?.commissionSalary?.targetBased);
          console.log('✅ Normalized targetBased =', (() => {
            const val = response.data.employeeSalaryDetails?.salaryType?.commissionSalary?.targetBased;
            return val === 'Yes' || val === 'No' ? val : '';
          })());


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
        if (isMounted)
          setLoading(false);
      }
    };

    fetchEmployeeProfile();

    return () => {
      isMounted = false;
    };
  }, [employeeId, org?.customerId, org?.salonId, refreshEmployeeDetailsTrigger]);

  useEffect(() => {
    if (isEditModalVisible) {
      hasStartedUpdatingRef.current = false; // ✅ Reset when modal is freshly opened
    }
  }, [isEditModalVisible]);


  useEffect(() => {
    const fetchIdsAndEmployee = async () => {
      try {
        setLoading(true);

        // ✅ Fetch salonId and customerId from storage
        await getSalonIdFromLocalStorage();

        // ✅ employeeId is already available in the hook
        if (!employeeId) {
          console.warn('Missing employeeId');
          return;
        }

        // ✅ Fetch employee details only if all IDs are available
        if (customerId && salonId && employeeId) {
          const response = await getSingleEmployee(customerId, salonId, employeeId);
          console.log(
            'Employee Response Structure:',
            JSON.stringify(response?.data, null, 2)
          );

          if (response?.data) {
            setEmployee(response.data);
          } else {
            console.error('Employee data is not available');
          }
        } else {
          // console.warn('Missing customerId, salonId, or employeeId');
        }
      } catch (error) {
        console.error('Error fetching employee details:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchIdsAndEmployee();
  }, [employeeId]);

  useEffect(() => {
    if (employee && !hasStartedUpdatingRef.current) {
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
            // commissionSalary: {
            //   targetBased:
            //     employee.employeeSalaryDetails?.salaryType?.commissionSalary?.targetBased || 'No',
            //   services:
            //     employee.employeeSalaryDetails?.salaryType?.commissionSalary?.services || [],
            //   commissionValue:
            //     employee.employeeSalaryDetails?.salaryType?.commissionSalary?.commissionValue?.toString() || '',
            // },

            commissionSalary: {
              targetBased:
                employee.employeeSalaryDetails?.salaryType?.commissionSalary?.targetBased || 'No',
              commissionValue:
                employee.employeeSalaryDetails?.salaryType?.commissionSalary?.commissionValue?.toString?.() || '',
              targetValue:
                employee.employeeSalaryDetails?.salaryType?.commissionSalary?.targetValue?.toString?.() || '',
            },
            hourlySalary: {
              perHourSalary:
                employee.employeeSalaryDetails?.salaryType?.hourlySalary?.perHourSalary?.toString() || '',
            },
          },
        },
      });

      // Dynamically set salary options based on employee type
      const employeeType = employee?.employeeType;
      if (employeeType === 'Full-time' || employeeType === 'Freelance') {
        setSalaryTypeData(salaryOptions[employeeType]);
      }
    }
  }, [employee]);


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
    // Skip if this is the "no skills" placeholder
    if (item.skillId === 'no-skill') return;
    const isSelected = selectedSkills.some(
      (skill) => skill.skillId === item.skillId
    );
    const updatedSkills = isSelected
      ? selectedSkills.filter((skill) => skill.skillId !== item.skillId)
      : [...selectedSkills, item];

    setSelectedSkills(updatedSkills);
    // setEditableData((prevData) => ({
    //   ...prevData,
    //   employeeSkills: updatedSkills,
    // }));
    setEditableData((prevData) => ({
      ...prevData,
      employeeSkills: updatedSkills.map(skill => ({
        skillId: skill.skillId,
        skillName: skill.skillName
      })),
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
    if (!newSkill.trim()) {
      setSkillError('This field is required');
      return;
    }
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

  // const updateFormSchema = yup.object().shape({
  //   employeeName: yup.string()
  //     .matches(
  //       /^[A-Za-z]+(\s*[A-Za-z]*)*$/,
  //       'Only alphabet characters are allowed with space between names',
  //     )
  //     .max(25, 'Employee name must be 25 characters')
  //     .required('This field is required'),

  //   // employeeEmail: yup
  //   //   .string()
  //   //   .required('This field is required')
  //   //   .matches(
  //   //     /^[a-zA-Z0-9._%+-]+@(gmail\.com|yahoo\.com|org)$/i,
  //   //     'Invalid email format'
  //   //   )
  //   //   // .email()
  //   //   .required('This field is required'),
  //   employeeEmail: yup
  //     .string()
  //     .email('Invalid email format')   // ✅ Allow any valid email address
  //     .nullable()
  //     .transform((curr, orig) => (orig === '' ? null : curr)),

  //   employeeJobRole: yup
  //     .string()
  //     .matches(
  //       /^[A-Za-z\s]+$/,
  //       'Only alphabet characters are allowed',
  //     )
  //     .nullable()
  //     .transform((curr, orig) => (orig === '' ? null : curr))
  //     .required('This field is required'),

  //   // employeeJoiningDate: yup
  //   //   .string()
  //   //   .matches(
  //   //     /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[012])\/(19|20)\d\d$/,
  //   //     'Date must be in DD/MM/YYYY format'
  //   //   )
  //   //   .transform((curr, orig) => (orig === '' ? null : curr))
  //   //   .required('This field is required'),
  //   employeeJoiningDate: yup
  //     .string()
  //     .nullable()
  //     .notRequired()
  //     .transform((curr, orig) => (orig === '' ? null : curr))
  //     .matches(
  //       /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[012])\/(19|20)\d\d$/,
  //       'Date must be in DD/MM/YYYY format'
  //     ),

  //   employeeMobileNumber: yup
  //     .string()
  //     .matches(
  //       /^[0-9]{10}$/,
  //       // 'Contact number must be 10 digits long and contain only numbers',
  //       'Mobile number must be of 10 digits',
  //     )
  //     .required('This field is required'),

  //   employeeType: yup
  //     .string()
  //     .oneOf(['Full-time', 'Freelance'], 'This field is required')
  //     .required('This field is required'),

  //   employeeSalaryDetails: yup.object().shape({
  //     type: yup
  //       .string()
  //       .oneOf(['Fixed', 'Commission', 'Hourly', 'Fixed + Commission'], 'This field is required')
  //       .required('Salary type is required'),

  //     salaryStructure: yup.object().shape({
  //       employeeSalaryValue: yup
  //         .string()
  //         .matches(/^\d*\.?\d+$/, 'Salary Value must be a valid number')
  //         .max(15, 'Salary Value must be up to 15 characters')
  //         .nullable()
  //         .transform((curr, orig) => (orig === '' ? null : curr)),

  //       employeeSalaryTarget: yup
  //         .string()
  //         .matches(/^\d*\.?\d+$/, 'Salary Target must be a valid number')
  //         .max(15, 'Salary Target must be up to 15 characters')
  //         .nullable()
  //         .transform((curr, orig) => (orig === '' ? null : curr)),

  //       employeeIncentivePercentage: yup
  //         .string()
  //         .matches(/^\d+$/, 'Incentive percentage must contain only numbers')
  //         .test('is-valid-percentage', 'Invalid percentage', value => {
  //           if (value) {
  //             const intValue = parseInt(value, 10);
  //             return intValue >= 0 && intValue <= 100;
  //           }
  //           return true;
  //         })
  //         .nullable()
  //         .transform((curr, orig) => (orig === '' ? null : curr)),
  //     }),

  //     salaryType: yup.object().shape({
  //       fixedSalary: yup.object().shape({
  //         fixedSalaryValue: yup
  //           .number()
  //           .typeError('Fixed salary value must be a number')
  //           .when('$type', {
  //             is: (type) => type === 'Fixed' || type === 'Fixed + Commission',
  //             then: (schema) => schema.required('This field is required'),
  //             otherwise: (schema) => schema.nullable()
  //           }),
  //       }),

  //       commissionSalary: yup.object().shape({
  //         commissionValue: yup
  //           .number()
  //           .typeError('Commission percentage must be a number')
  //           .min(0, 'Commission percentage cannot be negative')
  //           .max(100, 'Commission percentage cannot exceed 100')
  //           .when('$type', {
  //             is: (type) => type === 'Commission' || type === 'Fixed + Commission',
  //             then: (schema) => schema.required('This field is required'),
  //             otherwise: (schema) => schema.nullable()
  //           }),
  //       }),

  //       hourlySalary: yup.object().shape({
  //         perHourSalary: yup
  //           .number()
  //           .typeError('Per hour salary must be a number')
  //           .nullable()
  //           .transform((curr, orig) => (orig === '' ? null : curr))
  //           .when('$type', {
  //             is: (type) => type === 'Hourly',
  //             then: (schema) => schema.required('This field is required'),
  //             otherwise: (schema) => schema.nullable()
  //           }),
  //       }),
  //     }),
  //   })
  // })
  const updateFormSchema = yup.object().shape({
    employeeName: yup.string()
      .matches(
        /^[A-Za-z]+(\s*[A-Za-z]*)*$/,
        'Only alphabet characters are allowed with space between names',
      )
      .max(25, 'Employee name must be 25 characters')
      .required('This field is required'),

    employeeEmail: yup
      .string()
      .email('Invalid email format')
      .nullable()
      .transform((curr, orig) => (orig === '' ? null : curr)),

    employeeJobRole: yup
      .string()
      .matches(
        /^[A-Za-z\s]+$/,
        'Only alphabet characters are allowed',
      )
      .nullable()
      .transform((curr, orig) => (orig === '' ? null : curr))
      .required('This field is required'),

    employeeJoiningDate: yup
      .string()
      .nullable()
      .notRequired()
      .transform((curr, orig) => (orig === '' ? null : curr))
      .matches(
        /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[012])\/(19|20)\d\d$/,
        'Date must be in DD/MM/YYYY format'
      ),

    employeeMobileNumber: yup
      .string()
      .matches(
        /^[0-9]{10}$/,
        'Mobile number must be of 10 digits',
      )
      .required('This field is required'),

    employeeType: yup
      .string()
      .oneOf(['Full-time', 'Freelance'], 'This field is required')
      .required('This field is required'),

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
      type: yup
        .string()
        .oneOf(['Fixed', 'Commission', 'Hourly', 'Fixed + Commission'], 'This field is required')
        .required('Salary type is required'),

      salaryStructure: yup.object().shape({
        employeeSalaryValue: yup
          .string()
          .matches(/^\d*\.?\d+$/, 'Salary Value must be a valid number')
          .max(15, 'Salary Value must be up to 15 characters')
          .nullable()
          .transform((curr, orig) => (orig === '' ? null : curr)),

        employeeSalaryTarget: yup
          .string()
          .matches(/^\d*\.?\d+$/, 'Salary Target must be a valid number')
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

      salaryType: yup.object().shape({
        fixedSalary: yup.object().shape({
          fixedSalaryValue: yup
            .number()
            .transform((value, originalValue) =>
              originalValue === '' || originalValue === null ? undefined : value
            )
            .when('$type', {
              is: (type) => type === 'Fixed' || type === 'Fixed + Commission',
              then: (schema) => schema.required('This field is required'),
              otherwise: (schema) => schema.notRequired(),
            }),
        }),

        commissionSalary: yup.object().shape({
          commissionValue: yup
            .number()
            .transform((value, originalValue) =>
              originalValue === '' || originalValue === null ? undefined : value
            )
            .min(0, 'Commission percentage cannot be negative')
            .max(100, 'Commission percentage cannot exceed 100')
            .when('$type', {
              is: (type) => type === 'Commission' || type === 'Fixed + Commission',
              then: (schema) => schema.required('This field is required'),
              otherwise: (schema) => schema.notRequired(),
            }),

          targetValue: yup
            .number()
            .transform((value, originalValue) =>
              originalValue === '' || originalValue === null ? undefined : value
            )
            .when(['$type', 'targetBased'], {
              is: (type: string, targetBased: string) =>
                type === 'Fixed + Commission' && targetBased === 'Yes',
              then: (schema) => schema.required('This field is required'),
              otherwise: (schema) => schema.notRequired(),
            }),
        }),

        hourlySalary: yup.object().shape({
          perHourSalary: yup
            .number()
            .transform((value, originalValue) =>
              originalValue === '' || originalValue === null ? undefined : value
            )
            .when('$type', {
              is: (type) => type === 'Hourly',
              then: (schema) => schema.required('This field is required'),
              otherwise: (schema) => schema.notRequired(),
            }),
        }),
      }),

    })
  });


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
          // commissionSalary: {
          //   targetBased: employee?.employeeSalaryDetails?.salaryType?.commissionSalary?.targetBased || 'No',
          //   services: employee?.employeeSalaryDetails?.salaryType?.commissionSalary?.services || [],
          //   commissionValue: employee?.employeeSalaryDetails?.salaryType?.commissionSalary?.commissionValue || '',
          // },
          commissionSalary: {
            targetBased:
              employee.employeeSalaryDetails?.salaryType?.commissionSalary?.targetBased || 'No',
            commissionValue:
              employee.employeeSalaryDetails?.salaryType?.commissionSalary?.commissionValue?.toString?.() || '',
            targetValue:
              employee.employeeSalaryDetails?.salaryType?.commissionSalary?.targetValue?.toString?.() || '',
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

  // const handleSalaryTypeChange = (selectedSalaryType: string) => {
  //   setEditableData(prevData => ({
  //     ...prevData,
  //     employeeSalaryDetails: {
  //       ...prevData.employeeSalaryDetails,
  //       type: selectedSalaryType,
  //       salaryType: {
  //         ...prevData.employeeSalaryDetails.salaryType,
  //         fixedSalary: selectedSalaryType.includes('Fixed')
  //           ? prevData.employeeSalaryDetails.salaryType.fixedSalary
  //           : { fixedSalaryValue: '' },
  //         // commissionSalary: selectedSalaryType.includes('Commission')
  //         //   ? prevData.employeeSalaryDetails.salaryType.commissionSalary
  //         //   : { targetBased: 'No', services: [], commissionValue: '' },
  //         commissionSalary: selectedSalaryType.includes('Commission')
  //           ? prevData.employeeSalaryDetails.salaryType.commissionSalary
  //           : {
  //             // targetBased: 'No',
  //             targetBased: (() => {
  //               const value = prevData.employeeSalaryDetails.salaryType.commissionSalary.targetBased;
  //               return value === 'Yes' || value === 'No' ? value : '';
  //             })(),
  //             commissionValue: '',
  //             targetValue: '', // ✅ ADD THIS
  //           },
  //         hourlySalary: selectedSalaryType === 'Hourly'
  //           ? prevData.employeeSalaryDetails.salaryType.hourlySalary
  //           : { perHourSalary: '' }
  //       }
  //     }
  //   }));
  // };

  const isSalaryTypeSelected = !!editableData?.employeeSalaryDetails?.type;
  console.log('👀 hasChangedEmployeeType:', hasChangedEmployeeType);
  console.log('👀 salaryType:', editableData?.employeeSalaryDetails?.type);


  const handleSalaryTypeChange = (selectedSalaryType: string) => {

    hasStartedUpdatingRef.current = true;

    setHasSelectedSalaryType(true); // Mark that selection has happened
    setEditableData(prevData => {
      const prevSalaryType = prevData.employeeSalaryDetails.salaryType || {};
      const prevType = prevData.employeeSalaryDetails.type;

      // Retain fixedSalaryValue only if switching from Fixed → Fixed + Commission
      const retainFixedSalary = prevType === 'Fixed' && selectedSalaryType === 'Fixed + Commission';
      // Determine whether to retain or reset commissionValue
      const shouldResetCommissionValue =
        (prevType === 'Commission' && selectedSalaryType === 'Fixed + Commission') ||
        (prevType === 'Fixed + Commission' && selectedSalaryType === 'Commission');

      // return {
      //   ...prevData,
      //   employeeSalaryDetails: {
      //     ...prevData.employeeSalaryDetails,
      //     type: selectedSalaryType,
      //     salaryType: {
      //       fixedSalary: selectedSalaryType.includes('Fixed')
      //         ? prevSalaryType.fixedSalary ?? { fixedSalaryValue: '' }
      //         : { fixedSalaryValue: '' },

      //       commissionSalary: selectedSalaryType.includes('Commission')
      //         ? {
      //           targetBased: ['Yes', 'No'].includes(prevSalaryType.commissionSalary?.targetBased)
      //             ? prevSalaryType.commissionSalary.targetBased
      //             : '',
      //           // commissionValue: prevSalaryType.commissionSalary?.commissionValue ?? '',
      //           commissionValue: shouldResetCommissionValue
      //             ? '' // ✅ Reset if switching Commission <-> Fixed + Commission
      //             : prevSalaryType.commissionSalary?.commissionValue ?? '',
      //           targetValue: prevSalaryType.commissionSalary?.targetValue ?? '',
      //         }
      //         : {
      //           targetBased: '',
      //           commissionValue: '',
      //           targetValue: '',
      //         },

      //       hourlySalary: selectedSalaryType === 'Hourly'
      //         ? prevSalaryType.hourlySalary ?? { perHourSalary: '' }
      //         : { perHourSalary: '' },
      //     }
      //   }
      // };
      return {
        ...prevData,
        employeeSalaryDetails: {
          ...prevData.employeeSalaryDetails,
          type: selectedSalaryType,
          salaryType: {
            fixedSalary: selectedSalaryType.includes('Fixed')
              ? retainFixedSalary
                ? prevSalaryType.fixedSalary ?? { fixedSalaryValue: '' }
                : { fixedSalaryValue: '' }
              : { fixedSalaryValue: '' },

            commissionSalary: selectedSalaryType.includes('Commission')
              ? {
                targetBased: ['Yes', 'No'].includes(prevSalaryType.commissionSalary?.targetBased)
                  ? prevSalaryType.commissionSalary.targetBased
                  : '',
                commissionValue: shouldResetCommissionValue
                  ? ''
                  : prevSalaryType.commissionSalary?.commissionValue ?? '',
                targetValue: prevSalaryType.commissionSalary?.targetValue ?? '',
              }
              : {
                targetBased: '',
                commissionValue: '',
                targetValue: '',
              },

            hourlySalary: selectedSalaryType === 'Hourly'
              ? prevSalaryType.hourlySalary ?? { perHourSalary: '' }
              : { perHourSalary: '' },
          },
        },
      };
    });
  };



  const toggleCalendar = () => {
    setCalendarVisible(!calendarVisible);
  };

  //  const handleInputChange = (key: string, value: any) => {
  //     let updatedSalaryDetails = { ...editableData.employeeSalaryDetails };

  //     if (key === 'employeeSalaryType') {
  //       // Update salary type and reset relevant salary details
  //       updatedSalaryDetails.type = value;
  //       updatedSalaryDetails.salaryType = {
  //         fixedSalary: { fixedSalaryValue: '' },
  //         commissionSalary: { targetBased: 'No', services: [], commissionValue: '' },
  //         hourlySalary: { perHourSalary: '' },
  //       };

  //       setEditableData({
  //         ...editableData,
  //         employeeSalaryDetails: updatedSalaryDetails,
  //       });
  //     } else if (key === 'fixedSalaryValue') {
  //       updatedSalaryDetails.salaryType.fixedSalary.fixedSalaryValue = value;
  //       setEditableData({
  //         ...editableData,
  //         employeeSalaryDetails: updatedSalaryDetails,
  //       });
  //     } else if (key === 'commissionPercentage') {
  //       if (updatedSalaryDetails.salaryType.commissionSalary.services.length === 0) {
  //         updatedSalaryDetails.salaryType.commissionSalary.services.push({
  //           commissionValue: value
  //         } as Service);
  //       } else {
  //         updatedSalaryDetails.salaryType.commissionSalary.services[0].commissionValue = value;
  //       }
  //       setEditableData({
  //         ...editableData,
  //         employeeSalaryDetails: updatedSalaryDetails,
  //       });
  //     } else if (key === 'perHourSalary') {
  //       updatedSalaryDetails.salaryType.hourlySalary.perHourSalary = value;
  //       setEditableData({
  //         ...editableData,
  //         employeeSalaryDetails: updatedSalaryDetails,
  //       });
  //     } else if (key === 'targetBased') {
  //       updatedSalaryDetails.salaryType.commissionSalary.targetBased = value;
  //       setEditableData({
  //         ...editableData,
  //         employeeSalaryDetails: updatedSalaryDetails,
  //       });
  //     } else if (key === 'employeeEmail') {
  //       setEditableData({
  //         ...editableData,
  //         employeeEmail: value.toLowerCase()
  //       });
  //     } else {
  //       setEditableData({
  //         ...editableData,
  //         [key]: value
  //       });
  //     }

  //     // Clear the respective error when the user starts typing
  //     if (validationErrors[key as keyof typeof validationErrors]) {
  //       setValidationErrors(prev => ({
  //         ...prev,
  //         [key]: '',
  //       }));
  //     }
  //   };

  const handleInputChange = (key: string, value: any) => {
    let updatedSalaryDetails = { ...editableData.employeeSalaryDetails };

    if (key === 'employeeSalaryType') {
      // Update salary type and reset salary subfields
      updatedSalaryDetails.type = value;
      updatedSalaryDetails.salaryType = {
        fixedSalary: { fixedSalaryValue: '' },
        commissionSalary: {
          targetBased: null,
          commissionValue: '',
          targetValue: '',
        },
        hourlySalary: { perHourSalary: '' },
      };

      setEditableData({
        ...editableData,
        employeeSalaryDetails: updatedSalaryDetails,
      });

    } else if (key === 'fixedSalaryValue') {
      updatedSalaryDetails.salaryType.fixedSalary.fixedSalaryValue = value;
      setEditableData({
        ...editableData,
        employeeSalaryDetails: updatedSalaryDetails,
      });

    } else if (key === 'commissionValue') {
      updatedSalaryDetails.salaryType.commissionSalary.commissionValue = value;
      setEditableData({
        ...editableData,
        employeeSalaryDetails: updatedSalaryDetails,
      });

    } else if (key === 'targetValue') {
      updatedSalaryDetails.salaryType.commissionSalary.targetValue = value;
      setEditableData({
        ...editableData,
        employeeSalaryDetails: updatedSalaryDetails,
      });

    } else if (key === 'targetBased') {
      updatedSalaryDetails.salaryType.commissionSalary.targetBased = value;
      setEditableData({
        ...editableData,
        employeeSalaryDetails: updatedSalaryDetails,
      });

    } else if (key === 'perHourSalary') {
      updatedSalaryDetails.salaryType.hourlySalary.perHourSalary = value;
      setEditableData({
        ...editableData,
        employeeSalaryDetails: updatedSalaryDetails,
      });

    } else if (key === 'employeeEmail') {
      setEditableData({
        ...editableData,
        employeeEmail: value.toLowerCase(),
      });

    } else {
      setEditableData({
        ...editableData,
        [key]: value,
      });
    }

    // Clear error for the specific key
    if (validationErrors[key as keyof typeof validationErrors]) {
      setValidationErrors(prev => ({
        ...prev,
        [key]: '',
      }));
    }
  };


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
    const formattedTime = moment(date).format('hh:mm');
    const period = moment(date).format('A'); // This will give AM or PM

    setWorkingHours(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        // [field]: formattedTime,
        [field]: formattedTime,
        [`${field}Period`]: period, // This will set startPeriod or endPeriod
      },
    }));

    setTimePickerVisible(false);
  };


  const handleSaveShiftTimes = () => {
    const hasValidShift = Object.values(workingHours).some(times => {
      const isStartFilled = times.start !== '' && times.start !== '00:00';
      const isEndFilled = times.end !== '' && times.end !== '00:00';
      return isStartFilled && isEndFilled;
    });

    if (!hasValidShift) {
      setShiftTimeError('Please select both start and end times for at least one day.');
      return false;
    }

    const hasInvalidShift = Object.entries(workingHours).some(([_, times]) => {
      const isStartEmpty = times.start === '' || times.start === '00:00';
      const isEndEmpty = times.end === '' || times.end === '00:00';
      return (!isStartEmpty && isEndEmpty) || (isStartEmpty && !isEndEmpty);
    });

    if (hasInvalidShift) {
      setShiftTimeError('Please select both start and end times for at least one day.');
      return false;
    }

    const shiftTimes = Object.entries(workingHours)
      .filter(([_, times]) => {
        const isStartFilled = times.start !== '' && times.start !== '00:00';
        const isEndFilled = times.end !== '' && times.end !== '00:00';
        return isStartFilled && isEndFilled;
      })
      .map(([day, times]) => ({
        day,
        start: times.start,
        end: times.end,
        startPeriod: times.startPeriod || 'AM',
        endPeriod: times.endPeriod || 'PM',
      }));

    setEditableData(prev => ({
      ...prev,
      employeeShiftTime: shiftTimes,
    }));

    setShiftTimeError('');
    setShiftTimeModalVisible(false);
    return true;
  };
  useEffect(() => {
    if (shiftTimeModalVisible) {
      const mapped = convertBusinessHoursToWorkingHours(salonBusinessHours);

      const matchedDays = Object.entries(mapped).filter(([day, salon]) => {
        const current = workingHours[day];
        return (
          current &&
          salon &&
          current.start === salon.start &&
          current.end === salon.end &&
          current.startPeriod === salon.startPeriod &&
          current.endPeriod === salon.endPeriod
        );
      });

      const isFullyMatched = matchedDays.length === Object.keys(mapped).length;

      setIsAutoFillEnabled(isFullyMatched);
      setAutoFilledDays(isFullyMatched ? Object.keys(mapped) : []);
    }
  }, [shiftTimeModalVisible]);



  // const populateWorkingHoursFromEditableData = () => {
  //   if (editableData?.employeeShiftTime && Array.isArray(editableData.employeeShiftTime)) {
  //     const updatedWorkingHours = { ...workingHours };
  //     editableData.employeeShiftTime.forEach(shift => {
  //       const { day, startTime, endTime } = shift;
  //       if (day && startTime && endTime) {
  //         // Extract period (AM/PM) from time
  //         const startMatch = startTime.match(/(AM|PM)/i);
  //         const endMatch = endTime.match(/(AM|PM)/i);
  //         updatedWorkingHours[day] = {
  //           start: startTime.replace(/(AM|PM)/i, '').trim(),
  //           startPeriod: startMatch ? startMatch[0] : 'AM',
  //           end: endTime.replace(/(AM|PM)/i, '').trim(),
  //           endPeriod: endMatch ? endMatch[0] : 'AM',
  //           period: startMatch ? startMatch[0] : 'AM', // fallback
  //         };
  //       }
  //     });
  //     setWorkingHours(updatedWorkingHours);
  //   }
  // };

  const populateWorkingHoursFromEditableData = () => {
    if (editableData?.employeeShiftTime && Array.isArray(editableData.employeeShiftTime)) {
      const updatedWorkingHours = { ...workingHours };
      editableData.employeeShiftTime.forEach(shift => {
        const { day, start, startPeriod, end, endPeriod } = shift;
        if (day && start && end) {
          updatedWorkingHours[day] = {
            start,
            startPeriod: startPeriod || 'AM',
            end,
            endPeriod: endPeriod || 'PM',
          };
        }
      });
      setWorkingHours(updatedWorkingHours);
    }
  };
  const [closedDays, setClosedDays] = useState<string[]>([]);
  const orderedDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const fullDayMap: Record<string, string> = {
    Mon: 'Monday',
    Tue: 'Tuesday',
    Wed: 'Wednesday',
    Thu: 'Thursday',
    Fri: 'Friday',
    Sat: 'Saturday',
    Sun: 'Sunday',
  };

  useEffect(() => {
    console.log('useEffect triggered for customerId:', customerId, 'salonId:', salonId);

    const fetchSalonDetails = async () => {
      try {
        setLoading(true);
        const response = await getSingleSalon(customerId, salonId);
        // console.log('Salon details fetched:', response);

        const businessHours = response?.data?.businessHours;
        const closed = response?.data?.closedDays || [];
        if (Array.isArray(closed)) {
          setClosedDays(closed.map(day => day.toLowerCase())); // ✅ normalize to lowercase
        }
        if (Array.isArray(businessHours)) {
          setSalonBusinessHours(businessHours);
          businessHours.forEach((slot: any, index: number) => {
            console.log(`Day ${slot.day || index + 1}: ${slot.start || 'N/A'} - ${slot.end || 'N/A'}`);
          });
        } else {
          console.warn('No valid business hours found in salon details.');
          setSalonBusinessHours([]);
        }
      } catch (error: any) {
        console.error('Failed to fetch salon details:', error?.message || error);
      } finally {
        setLoading(false);
      }
    };

    if (customerId && salonId) {
      fetchSalonDetails();
    }
  }, [customerId, salonId]);

  const handleTimeSelect = (day, field, time) => {
    setWorkingHours(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        [field]: time,
      },
    }));

    // Check if there are any valid shift times now, and clear error
    const hasValidShift = Object.values(workingHours).some(times => {
      const isStartFilled = times.start !== '' && times.start !== '00:00';
      const isEndFilled = times.end !== '' && times.end !== '00:00';
      return isStartFilled && isEndFilled;
    });
    if (hasValidShift) {
      setShiftTimeError('');
    }
  };

  const convertBusinessHoursToWorkingHours = (businessHours: any[]) => {
    const mapped: any = {};

    businessHours.forEach((slot: any) => {
      const dayKey = slot.day?.slice(0, 3)?.toUpperCase(); // e.g., 'mon' → 'MON'
      const dayMap: any = {
        MON: 'Mon',
        TUE: 'Tue',
        WED: 'Wed',
        THU: 'Thu',
        FRI: 'Fri',
        SAT: 'Sat',
        SUN: 'Sun',
      };

      const mappedDay = dayMap[dayKey?.toUpperCase()];
      if (!mappedDay) return;

      const [startTime, startPeriod] = slot.start.split(' ');
      const [endTime, endPeriod] = slot.end.split(' ');

      mapped[mappedDay] = {
        start: startTime,
        end: endTime,
        startPeriod: startPeriod,
        endPeriod: endPeriod,
      };
    });

    return mapped;
  };

  // const handleUpdate = async () => {
  //   try {
  //     setIsUpdating(true);

  //     const storedCustomerId = await AsyncStorage.getItem('customerId');
  //     const storedSalonId = await getSalonId();

  //     if (!storedCustomerId || !storedSalonId) {
  //       throw new Error('Missing required customer ID or salon ID');
  //     }

  //     // --- Format salary structure based on logic --- (MOVE THIS BLOCK UP)
  //     if (editableData.employeeType === 'Full-time') {
  //       if (editableData.employeeSalaryDetails.type === 'Fixed') {
  //         editableData.employeeSalaryDetails.salaryType = {
  //           fixedSalary: {
  //             fixedSalaryValue: editableData.employeeSalaryDetails.salaryType.fixedSalary.fixedSalaryValue || '0',
  //           },
  //           commissionSalary: {
  //             targetBased: null,
  //             commissionValue: '0',
  //             targetValue: '0',
  //           },
  //           hourlySalary: {
  //             perHourSalary: '0',
  //           },
  //         };
  //       } else if (editableData.employeeSalaryDetails.type === 'Commission') {
  //         editableData.employeeSalaryDetails.salaryType = {
  //           fixedSalary: { fixedSalaryValue: '0' },
  //           commissionSalary: {
  //             targetBased: null,
  //             commissionValue: editableData.employeeSalaryDetails.salaryType.commissionSalary.commissionValue || '0',
  //             targetValue: '0',
  //           },
  //           hourlySalary: { perHourSalary: '0' },
  //         };
  //       } else if (editableData.employeeSalaryDetails.type === 'Fixed + Commission') {
  //         const targetBased = editableData.employeeSalaryDetails.salaryType.commissionSalary.targetBased || 'No';
  //         editableData.employeeSalaryDetails.salaryType = {
  //           fixedSalary: {
  //             fixedSalaryValue: editableData.employeeSalaryDetails.salaryType.fixedSalary.fixedSalaryValue || '0',
  //           },
  //           commissionSalary: {
  //             targetBased: targetBased,
  //             commissionValue: editableData.employeeSalaryDetails.salaryType.commissionSalary.commissionValue || '0',
  //             targetValue: targetBased === 'Yes'
  //               ? (editableData.employeeSalaryDetails.salaryType.commissionSalary.targetValue || '0')
  //               : '0',
  //           },
  //           hourlySalary: { perHourSalary: '0' },
  //         };
  //       }
  //     } else if (editableData.employeeType === 'Freelance') {
  //       if (editableData.employeeSalaryDetails.type === 'Hourly') {
  //         editableData.employeeSalaryDetails.salaryType = {
  //           fixedSalary: { fixedSalaryValue: '0' },
  //           commissionSalary: {
  //             targetBased: null,
  //             commissionValue: '0',
  //             targetValue: '0',
  //           },
  //           hourlySalary: {
  //             perHourSalary: editableData.employeeSalaryDetails.salaryType.hourlySalary.perHourSalary || '0',
  //           },
  //         };
  //       } else if (editableData.employeeSalaryDetails.type === 'Commission') {
  //         editableData.employeeSalaryDetails.salaryType = {
  //           fixedSalary: { fixedSalaryValue: '0' },
  //           commissionSalary: {
  //             targetBased: null,
  //             commissionValue: editableData.employeeSalaryDetails.salaryType.commissionSalary.commissionValue || '0',
  //             targetValue: '0',
  //           },
  //           hourlySalary: { perHourSalary: '0' },
  //         };
  //       }
  //     }


  //     // Validate with Yup using context (based on salary type)
  //     await updateFormSchema.validate(editableData, {
  //       abortEarly: false,
  //       context: { type: editableData.employeeSalaryDetails.type },
  //     });

  //     setValidationErrors({}); // Clear old errors

  //     const salaryType = editableData.employeeSalaryDetails.salaryType;

  //     const parsedSalaryType = {
  //       fixedSalary: {
  //         fixedSalaryValue: Number(salaryType.fixedSalary.fixedSalaryValue || 0),
  //       },
  //       commissionSalary: {
  //         targetBased: salaryType.commissionSalary.targetBased || null,
  //         commissionValue: Number(salaryType.commissionSalary.commissionValue || 0),
  //         targetValue: Number(salaryType.commissionSalary.targetValue || 0),
  //       },
  //       hourlySalary: {
  //         perHourSalary: Number(salaryType.hourlySalary.perHourSalary || 0),
  //       }
  //     };

  //     // Prepare update payload
  //     const updateData = {
  //       customerId: storedCustomerId,
  //       salonId: storedSalonId,
  //       employeeId: editableData.employeeId,
  //       employeeName: editableData.employeeName,
  //       employeeEmail: editableData.employeeEmail.toLowerCase(),
  //       employeeMobileNumber: editableData.employeeMobileNumber,
  //       employeeAddress: editableData.employeeAddress,
  //       employeeJobRole: editableData.employeeJobRole,
  //       employeeDOB: editableData.employeeDOB,
  //       employeeJoiningDate: editableData.employeeJoiningDate,
  //       employeeGender: editableData.employeeGender,
  //       employeeType: editableData.employeeType,
  //       employeeSkills: editableData.employeeSkills.map((skill: any) => ({
  //         skillName: skill.skillName,
  //       })),
  //       employeeCertificates: editableData.employeeCertificates || [],
  //       employeeShiftTime: editableData.employeeShiftTime || [],
  //       // employeeSalaryDetails: editableData.employeeSalaryDetails,
  //       employeeSalaryDetails: {
  //         type: editableData.employeeSalaryDetails.type,
  //         salaryType: parsedSalaryType,
  //       },
  //       employeeStatus: 'active',
  //     };

  //     // API call
  //     // const response = await UpdateEmployee(editableData);
  //     // Log payload before API call
  //     console.log('📤 Payload sent to UpdateEmployee API:', JSON.stringify(updateData, null, 2));

  //     let response;
  //     try {
  //       response = await UpdateEmployee(updateData);
  //       console.log('✅ API response:', response);
  //     } catch (apiError: any) {
  //       console.error('❌ API Error during employee update:', apiError?.response?.data || apiError?.message || apiError);
  //       throw apiError;
  //     }


  //     if (response?.status === 200) {
  //       // Refresh UI
  //       const refreshedData = await getSingleEmployee(
  //         storedCustomerId,
  //         storedSalonId,
  //         editableData.employeeId
  //       );

  //       if (refreshedData?.data) {
  //         setEmployee(refreshedData.data);
  //       }

  //       Toast.show({
  //         type: 'success',
  //         text1: 'Employee updated successfully',
  //         position: 'bottom',
  //         visibilityTime: 3000,
  //         autoHide: true,
  //       });

  //       setIsEditModalVisible(false);

  //       if (route.params?.refreshEmployeeList) {
  //         await route.params.refreshEmployeeList();
  //       }
  //     } else {
  //       throw new Error(response?.message || 'Failed to update employee');
  //     }

  //   } catch (error) {
  //     console.error('Error updating employee:', error);

  //     if (error instanceof yup.ValidationError) {
  //       const errors: any = {};
  //       error.inner.forEach((e: any) => {
  //         if (e.path) {
  //           if (e.path.includes('fixedSalaryValue')) {
  //             errors.fixedSalaryValue = e.message;
  //           } else if (e.path.includes('commissionValue')) {
  //             errors.commissionValue = e.message;
  //           } else if (e.path.includes('perHourSalary')) {
  //             errors.perHourSalary = e.message;
  //           } else if (e.path.includes('employeeSalaryDetails.type')) {
  //             errors.salaryType = e.message;
  //           } else {
  //             const fieldName = e.path.split('.').pop();
  //             errors[fieldName] = e.message;
  //           }
  //         }
  //       });

  //       setValidationErrors(errors);
  //     } else {
  //       Toast.show({
  //         type: 'error',
  //         text1: 'Failed to update employee',
  //         text2: error.message || 'Please try again',
  //         position: 'bottom',
  //         visibilityTime: 3000,
  //         autoHide: true,
  //       });
  //     }
  //   } finally {
  //     setIsUpdating(false);
  //   }
  // };
  const handleUpdate = async () => {
    try {
      setIsUpdating(true);

      const storedCustomerId = await AsyncStorage.getItem('customerId');
      const storedSalonId = await getSalonId();

      if (!storedCustomerId || !storedSalonId) {
        throw new Error('Missing required customer ID or salon ID');
      }

      // Clean inputs
      editableData.employeeEmail = editableData.employeeEmail?.trim().toLowerCase() || '';
      editableData.employeeMobileNumber = editableData.employeeMobileNumber?.trim();

      const { employeeType, employeeSalaryDetails } = editableData;
      const { type, salaryType } = employeeSalaryDetails;

      // Structure salary data based on employee type and salary type
      if (employeeType === 'Full-time') {
        if (type === 'Fixed') {
          employeeSalaryDetails.salaryType = {
            fixedSalary: { fixedSalaryValue: salaryType.fixedSalary.fixedSalaryValue },
            commissionSalary: { targetBased: null, commissionValue: '', targetValue: '' },
            hourlySalary: { perHourSalary: '' },
          };
        } else if (type === 'Commission') {
          employeeSalaryDetails.salaryType = {
            fixedSalary: { fixedSalaryValue: '' },
            commissionSalary: {
              targetBased: null,
              commissionValue: salaryType.commissionSalary.commissionValue,
              targetValue: '',
            },
            hourlySalary: { perHourSalary: '' },
          };
        } else if (type === 'Fixed + Commission') {
          const rawTargetBased = salaryType.commissionSalary.targetBased;
          const targetBased = rawTargetBased === 'Yes' || rawTargetBased === 'No' ? rawTargetBased : '';

          employeeSalaryDetails.salaryType = {
            fixedSalary: { fixedSalaryValue: salaryType.fixedSalary.fixedSalaryValue },
            commissionSalary: {
              targetBased,
              commissionValue: salaryType.commissionSalary.commissionValue,
              targetValue: targetBased === 'Yes' ? salaryType.commissionSalary.targetValue : '',
            },
            hourlySalary: { perHourSalary: '' },
          };
        }
      } else if (employeeType === 'Freelance') {
        if (type === 'Hourly') {
          employeeSalaryDetails.salaryType = {
            fixedSalary: { fixedSalaryValue: '' },
            commissionSalary: { targetBased: null, commissionValue: '', targetValue: '' },
            hourlySalary: { perHourSalary: salaryType.hourlySalary.perHourSalary },
          };
        } else if (type === 'Commission') {
          employeeSalaryDetails.salaryType = {
            fixedSalary: { fixedSalaryValue: '' },
            commissionSalary: {
              targetBased: null,
              commissionValue: salaryType.commissionSalary.commissionValue,
              targetValue: '',
            },
            hourlySalary: { perHourSalary: '' },
          };
        }
      }

      // ✅ Run Yup validation using context type
      await updateFormSchema.validate(editableData, {
        abortEarly: false,
        context: {
          type: editableData.employeeSalaryDetails.type,
          targetBased: editableData.employeeSalaryDetails.salaryType?.commissionSalary?.targetBased,
        },
      });


      setValidationErrors({}); // Clear old errors
      setIsEditModalVisible(false); // 👈 Close modal
      setRefreshEmployeeDetailsTrigger(prev => prev + 1); // 👈 Triggers useEffect to reload data & control loader


      // ✅ Parse salary numbers after validation
      const parsedSalaryType = {
        fixedSalary: {
          fixedSalaryValue: Number(employeeSalaryDetails.salaryType.fixedSalary.fixedSalaryValue || 0),
        },
        commissionSalary: {
          targetBased: employeeSalaryDetails.salaryType.commissionSalary.targetBased || null,
          commissionValue: Number(employeeSalaryDetails.salaryType.commissionSalary.commissionValue || 0),
          targetValue: Number(employeeSalaryDetails.salaryType.commissionSalary.targetValue || 0),
        },
        hourlySalary: {
          perHourSalary: Number(employeeSalaryDetails.salaryType.hourlySalary.perHourSalary || 0),
        },
      };

      const updateData = {
        customerId: storedCustomerId,
        salonId: storedSalonId,
        employeeId: editableData.employeeId,
        employeeName: editableData.employeeName,
        employeeEmail: editableData.employeeEmail,
        employeeMobileNumber: editableData.employeeMobileNumber,
        employeeAddress: editableData.employeeAddress,
        employeeJobRole: editableData.employeeJobRole,
        employeeDOB: editableData.employeeDOB,
        employeeJoiningDate: editableData.employeeJoiningDate,
        employeeGender: editableData.employeeGender,
        employeeType: editableData.employeeType,
        countryCode: selectedCountryCode, // ✅ Add this line 
        employeeSkills: editableData.employeeSkills.map((skill: any) => ({
          skillName: skill.skillName,
        })),
        employeeCertificates: editableData.employeeCertificates || [],
        employeeShiftTime: editableData.employeeShiftTime || [],
        employeeSalaryDetails: {
          type: employeeSalaryDetails.type,
          salaryType: parsedSalaryType,
        },
        employeeStatus: 'active',
      };

      console.log('📤 Payload sent to UpdateEmployee API:', JSON.stringify(updateData, null, 2));

      const response = await UpdateEmployee(updateData);
      console.log('✅ API response:', response);

      // if (response?.status === 200) {
      //   const refreshedData = await getSingleEmployee(storedCustomerId, storedSalonId, editableData.employeeId);
      //   if (refreshedData?.data) {
      //     setEmployee(refreshedData.data);
      //   }

      //   Toast.show({
      //     type: 'success',
      //     text1: 'Employee updated successfully',
      //     position: 'bottom',
      //     visibilityTime: 3000,
      //     autoHide: true,
      //   });

      //   setIsEditModalVisible(false);

      //   if (route.params?.refreshEmployeeList) {
      //     await route.params.refreshEmployeeList();
      //   }
      // } 
      if (response?.status === 200) {
        setIsEditModalVisible(false); // ✅ CLOSE MODAL FIRST

        setIsRefetching(true); // Loader starts now

        const refreshedData = await getSingleEmployee(storedCustomerId, storedSalonId, editableData.employeeId);

        if (refreshedData?.data) {
          setEmployee(refreshedData.data);
        }
        const updatedSkills = refreshedData.data.employeeSkills || [];
        setSkills(prev => {
          // Merge existing skills with new ones, avoiding duplicates
          const existingSkillIds = new Set(prev.map(s => s.skillId));
          const newSkills = updatedSkills.filter(
            skill => !existingSkillIds.has(skill.skillId)
          );
          return [...prev, ...newSkills];
        });
        // Update selected skills
        setSelectedSkills(updatedSkills);

        setIsRefetching(false); // Stop loader

        Toast.show({
          type: 'success',
          text1: 'Employee updated successfully',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });

        if (route.params?.refreshEmployeeList) {
          await route.params.refreshEmployeeList();
        }
      }

      else {
        throw new Error(response?.message || 'Failed to update employee');
      }
    } catch (error) {
      console.error('❌ Error updating employee:', error);

      if (error instanceof yup.ValidationError) {
        const errors: any = {};

        console.log('❌ Validation failed. Details:');
        error.inner.forEach((e: any, index: number) => {
          console.log(`Error ${index + 1}:`);
          console.log(`  → Path: ${e.path}`);
          console.log(`  → Message: ${e.message}`);

          if (e.path) {
            const pathSegments = e.path.split('.');

            // Build nested error object
            let currentLevel = errors;
            pathSegments.forEach((segment: string, i: number) => {
              if (i === pathSegments.length - 1) {
                currentLevel[segment] = e.message;
              } else {
                currentLevel[segment] = currentLevel[segment] || {};
                currentLevel = currentLevel[segment];
              }
            });
          }
        });

        console.log('📋 Final nested validationErrors:', JSON.stringify(errors, null, 2));
        setValidationErrors(errors);
      } else {
        Toast.show({
          type: 'error',
          text1: 'Failed to update employee',
          text2: error.message || 'Please try again',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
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
      setSalonId(salonIds);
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

    hasStartedUpdatingRef.current = true;

    const prevSalaryType = prevSalaryTypeRef.current;
    if (value !== editableData.employeeType) {
      setHasChangedEmployeeType(true); // only mark true if it actually changed
    } else {
      setHasChangedEmployeeType(false); // reset if it’s same as original
    }

    // Set updated salary options (Fixed / Commission / etc.)
    setSalaryTypeData(salaryOptions[value]);
    // Check if previous salary type was Commission
    const shouldResetSalaryType = prevSalaryType === 'Commission';

    // 👇 Fully reset employeeSalaryDetails when employeeType changes
    setEditableData(prev => ({
      ...prev,
      employeeType: value,
      employeeSalaryDetails: {
        ...prev.employeeSalaryDetails,
        // type: '', // Clear selected salary type
        type: shouldResetSalaryType ? '' : prev.employeeSalaryDetails.type,
        salaryType: {
          fixedSalary: { fixedSalaryValue: '' },
          commissionSalary: { commissionValue: '', targetBased: '', targetValue: '' },
          hourlySalary: { perHourSalary: '' },
        },
      },
    }));

    setHasSelectedSalaryType(false); // reset this flag too when employee type changes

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

  //     const response = await deleteEmployee(deleteData);

  //     if (response) {
  //       Toast.show({
  //         type: 'success',
  //         text1: 'Employee deleted successfully',
  //         position: 'top',
  //       });

  //       // Close the modal
  //       setIsDeleteModalVisible(false);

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

      const response = await deleteEmployee(deleteData);

      if (response) {
        Toast.show({
          type: 'success',
          text1: 'Employee deleted successfully',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });

        // Close the modal
        setIsDeleteModalVisible(false);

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
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    } finally {
      setLoading(false);
    }
  };

  // const handleAddService = () => {
  //   console.log('Selected Service Details:', selectedServiceDetails);

  //   // Reset errors
  //   setModalValidationErrors({});
  //   let hasErrors = false;
  //   const newErrors = { service: '', commission: '', target: '' };

  //   // Validate
  //   if (!selectedServiceDetails?.serviceId) {
  //     newErrors.service = 'This field is required';
  //     hasErrors = true;
  //   }
  //   if (!commissionValue) {
  //     newErrors.commission = 'This field is required';
  //     hasErrors = true;
  //   }
  //   if (
  //     editableData.employeeSalaryDetails.salaryType.commissionSalary.targetBased === 'Yes' &&
  //     !targetValue
  //   ) {
  //     newErrors.target = 'This field is required';
  //     hasErrors = true;
  //   }

  //   setModalValidationErrors(newErrors);

  //   if (!hasErrors) {
  //     const newService = {
  //       serviceId: selectedServiceDetails.serviceId,
  //       serviceName: selectedServiceDetails.label,
  //       commissionValue: commissionValue,
  //       targetValue:
  //         editableData.employeeSalaryDetails.salaryType.commissionSalary.targetBased === 'Yes'
  //           ? targetValue
  //           : null,
  //     };

  //     console.log('New Service being added:', newService);

  //     setEditableData(prevData => ({
  //       ...prevData,
  //       employeeSalaryDetails: {
  //         ...prevData.employeeSalaryDetails,
  //         salaryType: {
  //           ...prevData.employeeSalaryDetails.salaryType,
  //           commissionSalary: {
  //             ...prevData.employeeSalaryDetails.salaryType.commissionSalary,
  //             services: [
  //               ...(prevData.employeeSalaryDetails.salaryType.commissionSalary.services || []),
  //               newService,
  //             ],
  //           },
  //         },
  //       },
  //     }));

  //     // Clear the form
  //     setSelectedService(null);
  //     setSelectedServiceDetails(null);
  //     setCommissionValue('');
  //     setTargetValue('');
  //     setIsServiceModalVisible(false);
  //     setModalValidationErrors({ service: '', commission: '', target: '' });

  //     // Show alternative feedback (e.g., Alert)
  //     Toast.show({
  //       type: 'success',
  //       text1: 'Service added successfully',
  //       position: 'top',
  //     })
  //   }
  // };

  // const handleAddService = () => {
  //   console.log('Selected Service:', {
  //     serviceName: selectedService?.serviceName,
  //     serviceId: selectedService?.serviceId,
  //     commissionValue: commissionValue,
  //   });

  //   // Reset validation errors
  //   setModalValidationErrors({});
  //   let hasErrors = false;
  //   const newErrors = { service: '', commission: '', target: '' };

  //   // Validate service selection
  //   if (!selectedService?.serviceId) {
  //     newErrors.service = 'This field is required';
  //     hasErrors = true;
  //   }

  //   // Validate commission
  //   if (!commissionValue) {
  //     newErrors.commission = 'This field is required';
  //     hasErrors = true;
  //   }

  //   // Validate target if targetBased is 'Yes'
  //   if (
  //     editableData.employeeSalaryDetails.salaryType.commissionSalary.targetBased === 'Yes' &&
  //     !targetValue
  //   ) {
  //     newErrors.target = 'This field is required';
  //     hasErrors = true;
  //   }

  //   // Set all errors at once
  //   setModalValidationErrors(newErrors);

  //   if (!hasErrors) {
  //     const newService = {
  //       serviceId: selectedService?.serviceId,
  //       serviceName: selectedService?.serviceName,
  //       commissionValue: commissionValue,
  //       targetValue:
  //         editableData.employeeSalaryDetails.salaryType.commissionSalary.targetBased === 'Yes'
  //           ? targetValue
  //           : null,
  //     };

  //     console.log('New Service being added:', newService);

  //     setEditableData(prevData => ({
  //       ...prevData,
  //       employeeSalaryDetails: {
  //         ...prevData.employeeSalaryDetails,
  //         salaryType: {
  //           ...prevData.employeeSalaryDetails.salaryType,
  //           commissionSalary: {
  //             ...prevData.employeeSalaryDetails.salaryType.commissionSalary,
  //             services: [
  //               ...(prevData.employeeSalaryDetails.salaryType.commissionSalary.services || []),
  //               newService,
  //             ],
  //           },
  //         },
  //       },
  //     }));

  //     // Clear the form and close modal
  //     setSelectedService(null);
  //     setCommissionValue('');
  //     setTargetValue('');
  //     setIsServiceModalVisible(false);
  //     setModalValidationErrors({ service: '', commission: '', target: '' });
  //   }
  // };

  const handleAddService = () => {
    console.log('Target set or not:', {
      commissionValue: commissionValue,
      targetValue: targetValue,
      editableData: editableData,
      selectedService: selectedService,
    });

    // Reset validation errors
    setModalValidationErrors({ service: '', commission: '', target: '' });
    let hasErrors = false;
    const newErrors = {
      service: '',
      commission: '',
      target: ''
    };

    // Validate commission
    if (!commissionValue) {
      newErrors.commission = 'This field is required';
      hasErrors = true;
    }

    // Validate target if targetBased is 'Yes'
    if (
      editableData?.employeeSalaryDetails?.salaryType?.commissionSalary?.targetBased === 'Yes' &&
      !targetValue
    ) {
      newErrors.target = 'This field is required';
      hasErrors = true;
    }

    setModalValidationErrors(newErrors);

    if (!hasErrors) {
      const targetBased = editableData?.employeeSalaryDetails?.salaryType?.commissionSalary?.targetBased || 'No';

      setEditableData((prevData: any) => {
        return {
          ...prevData,
          employeeSalaryDetails: {
            ...(prevData?.employeeSalaryDetails || {}),
            salaryType: {
              ...(prevData?.employeeSalaryDetails?.salaryType || {}),
              commissionSalary: {
                ...(prevData?.employeeSalaryDetails?.salaryType?.commissionSalary || {}),
                commissionValue: parseFloat(commissionValue) || 0,
                targetValue: targetBased === 'Yes' ? (parseFloat(targetValue) || 0) : 0,
              },
            },
          },
        };
      });

      // Reset modal state
      setIsServiceModalVisible(false);
      setSelectedService(null);
      setCommissionValue('');
      setTargetValue('');
      setModalValidationErrors({ service: '', commission: '', target: '' });
    }
  };


  const fetchServices = async () => {
    try {
      setIsLoadingServices(true);

      // ✅ Fetch customerId and salonId from local storage
      let customerIdw, salonIds;
      try {
        customerIdw = await AsyncStorage.getItem('customerId');
        salonIds = await AsyncStorage.getItem('salonId');
        console.log('Fetched from AsyncStorage:', {
          customerId: customerIdw,
          salonId: salonIds,
        });

        // ✅ Set them in state if needed elsewhere
        setCustomerId(customerIdw);
        setSalonId(salonIds);
      } catch (error) {
        console.error('Error fetching IDs from local storage:', error);
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Failed to load IDs',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
        return;
      }

      // ✅ Check if both are available
      if (!customerIdw || !salonIds) {
        console.error('Missing customerId or salonId:', { customerIdw, salonIds });
        setServiceList([]);
        return;
      }

      // ✅ Use them in API call
      console.log('customerId:', customerIdw, 'salonId:', salonIds);
      const response = await getAllServiceList(customerIdw, salonIds);
      console.log('API Response:', JSON.stringify(response, null, 2));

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
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
      setServiceList([]);
    } finally {
      setIsLoadingServices(false);
    }
  };

  useEffect(() => {
    if (isServiceModalVisible) {
      console.log('Modal opened, calling fetchServices...');
      fetchServices();
    }
  }, [isServiceModalVisible]);


  // useEffect(() => {
  //   if (isServiceModalVisible && customerId && salonId) {
  //     fetchServices();
  //   }
  // }, [isServiceModalVisible, customerId, salonId]);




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
  const capitalizeFirstLetter = (str: string) => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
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
      });

      if (result[0]) {
        const file = result[0];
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
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
      }
    } catch (error) {
      if (!DocumentPicker.isCancel(error)) {
        console.error('Error uploading certificate:', error);
        Toast.show({
          type: 'error',
          text1: 'Error uploading certificate',
          text2: 'Please try again',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
      }
    }
  };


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
    try {
      Toast.show({
        type: 'success',
        text1: 'Opening certificate...',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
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
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    }
  };

  // function setIsServiceModalVisible(arg0: boolean) {
  //   throw new Error('Function not implemented.');
  // }

  // function setShiftTimeModalVisible(arg0: boolean): void {
  //   throw new Error('Function not implemented.');
  // }


  const fourteenYearsAgo = new Date();
  fourteenYearsAgo.setFullYear(fourteenYearsAgo.getFullYear() - 14);

  if (loading || isRefetching || !employee?.employeeId) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#8A2BE2" />
        <Text style={{
          color: '#8A2BE2',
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
      {/* <LinearGradient
        colors={['#273186', '#E194D3']}
        start={{ x: 0.1, y: 0.1 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.headerGradient}
      >
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Image
              source={require('../../assets/Icons/arrowleft.png')}
              style={{
                height: 28,
                width: 28,
              }}
            />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>
              {capitalizeFirstLetter(employee?.employeeName)}
            </Text>
            <Text style={styles.headerSubtitle}>
              {capitalizeFirstLetter(employee?.employeeJobRole)}
            </Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.headerButton}
              // onPress={() => setIsEditModalVisible(true)}
              onPress={() => {
                setEditableData(normalizeEmployeeData(employee)); // ← ✅ Normalize employee data before modal opens
                setIsEditModalVisible(true);
              }}
            >
              <Image
                source={require('../../assets/Icons/commonEdit.png')}
                style={{
                  height: 24,
                  width: 24,
                  tintColor: '#fff'
                }}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.headerButton, {
                marginLeft: responsiveWidth(2)
              }]}
              onPress={() => setIsDeleteModalVisible(true)}
            >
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
        title={employee?.employeeName || ''}
        subtitle={employee?.employeeJobRole || ''}
        renderRight={
          <>
            <TouchableOpacity
              style={styles.headerButton}
              onPress={() => {
                setEditableData(normalizeEmployeeData(employee));
                setIsEditModalVisible(true);
              }}
            >
              <Image
                source={require('../../assets/Icons/commonEdit.png')}
                style={{
                  height: 24,
                  width: 24,
                  tintColor: '#fff'
                }}
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.headerButton, { marginLeft: responsiveWidth(2) }]}
              onPress={() => setIsDeleteModalVisible(true)}
            >
              <Image
                source={require('../../assets/Icons/commonDelete.png')}
                style={{
                  height: 24,
                  width: 24,
                  tintColor: '#fff'
                }}
              />
            </TouchableOpacity>
          </>
        }
      />


      {/* Main Content */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {loading ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color="#273186" />
            <Text>Loading employee details...</Text>
          </View>
        ) : (
          <>
            <View style={styles.profileCard}>
              {/* Profile Info */}
              {/* <View style={styles.profileInfo}>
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
              <Text style={styles.employeeName}>{capitalizeFirstLetter(editableData?.employeeName || '-')}</Text>
              <Text style={styles.employeeRole}>{capitalizeFirstLetter(editableData?.employeeJobRole || '-')}</Text>
            </View> */}

              {/* Employee Details */}
              <View style={styles.detailsContainer}>
                <Text style={styles.sectionTitle}>Personal Information</Text>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Mobile Number</Text>
                  <Text style={styles.detailValue}>
                    {/* {employee?.employeeMobileNumber || '-'} */}
                    {employee?.employeeMobileNumber
                      ? `${employee?.countryCode || ''}-${employee?.employeeMobileNumber}`
                      : '-'}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Email</Text>
                  <Text style={styles.detailValue}>{employee?.employeeEmail || '-'}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Date of Birth</Text>
                  {/* <Text style={styles.detailValue}>{editableData?.employeeDOB || ' '}</Text> */}

                  <Text style={styles.detailValue}>
                    {employee?.employeeDOB
                      ? moment(employee?.employeeDOB, 'YYYY-MM-DD').format('DD/MM/YYYY')
                      : '-'}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Gender</Text>
                  <Text style={styles.detailValue}>{employee?.employeeGender || '-'}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Address</Text>
                  <Text style={styles.detailValue}>{employee?.employeeAddress || '-'}</Text>
                </View>

              </View>
            </View>

            <View style={[styles.profileCard, {
              paddingHorizontal: responsiveWidth(4)
            }]}>
              <Text style={styles.sectionTitle}>Professional Information</Text>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Joining Date</Text>
                <Text style={styles.detailValue}>{employee?.employeeJoiningDate || '-'}</Text>
              </View>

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

                  {/* Commission */}
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Commission</Text>
                    <Text
                      style={{
                        fontSize: responsiveFontSize(1.8),
                        color: '#333',
                        flex: 2,
                        textAlign: 'right',
                      }}>
                      {employee?.employeeSalaryDetails?.salaryType?.commissionSalary?.commissionValue || '0'}%
                    </Text>
                  </View>

                  {/* Target Value (Only if targetBased is "Yes") */}
                  {employee?.employeeSalaryDetails?.salaryType?.commissionSalary?.targetBased === 'Yes' && (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Target Value</Text>
                      <Text
                        style={{
                          fontSize: responsiveFontSize(1.8),
                          color: '#333',
                          flex: 2,
                          textAlign: 'right',
                        }}>
                        {employee?.employeeSalaryDetails?.salaryType?.commissionSalary?.targetValue || '0'}
                      </Text>
                    </View>
                  )}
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


              <View style={[styles.sectionContainer,]}>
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
                // marginTop: responsiveHeight(-2),
              }]}>
                <Text style={{
                  fontSize: responsiveFontSize(2),
                  fontWeight: '600',
                  color: '#333',
                }}>Certificates</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {employee?.employeeCertificates?.map((cert, index) => (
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
                  )) || <Text style={{
                    color: '#666',
                    fontSize: responsiveFontSize(1.6),
                    fontStyle: 'italic',
                    textAlign: 'center',
                    paddingVertical: responsiveHeight(1),
                  }}>No certificates added</Text>}
                </ScrollView>
              </View>

            </View>

          </>
        )}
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
          marginTop: responsiveHeight(15),
          marginHorizontal: responsiveWidth(4),
        }}>
        {/* <View style={styles.container2}> */}
        <KeyboardAvoidingView>
          <View style={{ borderRadius: responsiveWidth(5), overflow: 'hidden', backgroundColor: 'fff', marginBottom: responsiveHeight(7), paddingBottom: responsiveHeight(3) }}>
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

              <Text style={{
                marginLeft: responsiveWidth(3.4),
                fontSize: responsiveFontSize(1.8),
                color: '#000',
                fontWeight: '500',
              }}>
                Personal Information
              </Text>

              {/* Name Input */}
              <View style={{ marginBottom: responsiveHeight(0), }}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  marginLeft: responsiveWidth(3.5),
                  marginTop: responsiveHeight(2),
                  marginBottom: responsiveHeight(1)
                }}>Employee name *</Text>
                <TextInput
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: responsiveHeight(1),
                    fontSize: responsiveFontSize(1.7),
                    marginHorizontal: responsiveWidth(3.5),
                    borderWidth: 0,
                    color: '#000',
                    fontWeight: '400'
                  }}
                  placeholder="Enter employee name"
                  placeholderTextColor={'grey'}
                  value={editableData.employeeName}
                  // onChangeText={text =>
                  //   handleInputChange('employeeName', text)
                  // }
                  onChangeText={text => handleInputChange('employeeName', text)}
                />
                {validationErrors.employeeName ? (
                  <Text
                    style={{
                      color: 'red',
                      fontSize: 10,
                      marginLeft: responsiveWidth(3.5),
                      marginBottom: responsiveHeight(1),
                    }}>
                    {validationErrors.employeeName}
                  </Text>
                ) : null}
              </View>

              {/* Mobile Number */}
              <View style={{ marginBottom: responsiveHeight(0), }}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  marginLeft: responsiveWidth(3.5),
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1)
                }}>Mobile number *</Text>

                <View style={{
                  flexDirection: 'row',
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginHorizontal: responsiveWidth(3.5),
                  backgroundColor: '#f5f5f5',
                  borderRadius: responsiveWidth(3),
                  height: responsiveHeight(6),
                  paddingHorizontal: responsiveWidth(2),
                }}>

                  {/* Country Picker with Flag */}
                  <PhoneInput
                    ref={phoneInput}
                    // defaultCode="IN"
                    defaultCode={defaultCountryISOCode} // ✅ Dynamic ISO code
                    layout="first"
                    disableArrowIcon={false}
                    disableShadow
                    disableAutoFocus
                    withDarkTheme={false}
                    onChangeCountry={(country) => {
                      setSelectedCountryCode(`+${country.callingCode[0]}`);
                    }}
                    containerStyle={{
                      backgroundColor: '#f5f5f5',
                      borderRadius: 10,
                      width: responsiveWidth(34), // Increased from 28 to allow longer codes
                      height: responsiveHeight(5.8),
                      flexDirection: 'row',
                    }}

                    flagButtonStyle={{
                      height: responsiveHeight(6),
                      width: responsiveWidth(16),
                    }}

                    codeTextStyle={{
                      color: '#000',
                      fontSize: responsiveFontSize(1.8),
                      backgroundColor: '#f5f5f5',
                      borderRadius: 10,
                      height: responsiveHeight(5.8),
                      // width: responsiveWidth(14),
                      marginRight: responsiveWidth(1),
                      marginLeft: responsiveWidth(-3),
                      paddingVertical: responsiveHeight(1.8),
                      justifyContent: 'center', alignItems: 'center',
                      textAlign: 'center',
                      maxWidth: responsiveWidth(20)
                    }}
                    textContainerStyle={{
                      backgroundColor: '#f5f5f5',
                      borderRadius: 10,
                      marginRight: responsiveWidth(0)

                    }}
                    textInputProps={{
                      editable: false,
                      style: {
                        display: 'none',
                      },
                    }}
                  />

                  {/* Divider */}
                  <View style={{
                    height: '70%',
                    width: 1,
                    backgroundColor: '#ccc',
                    marginRight: responsiveWidth(1),
                    marginLeft: responsiveWidth(-5)
                  }} />
                  <TextInput
                    // style={{
                    //   backgroundColor: '#f5f5f5',
                    //   borderRadius: responsiveWidth(3),
                    //   paddingHorizontal: responsiveWidth(4),
                    //   height: responsiveHeight(6),
                    //   marginBottom: responsiveHeight(1),
                    //   fontSize: responsiveFontSize(1.7),
                    //   marginHorizontal: responsiveWidth(3.5),
                    //   borderWidth: 0,
                    //   color: '#000',
                    //   fontWeight: '400'
                    // }}
                    style={{
                      flex: 1,
                      fontSize: responsiveFontSize(1.7),
                      color: '#000',
                      fontWeight: '400',
                    }}
                    placeholder="Enter mobile number"
                    placeholderTextColor={'grey'}
                    value={editableData.employeeMobileNumber}
                    onChangeText={text =>
                      handleInputChange('employeeMobileNumber', text)
                    }
                    keyboardType="numeric"

                  />
                </View>
                {validationErrors.employeeMobileNumber ? (
                  <Text
                    style={{
                      color: 'red',
                      fontSize: 10,
                      marginLeft: responsiveWidth(3.5),

                      marginBottom: responsiveHeight(1),
                    }}>
                    {validationErrors.employeeMobileNumber}
                  </Text>
                ) : null}
              </View>

              {/* Email */}
              <View style={{ marginBottom: responsiveHeight(0), }}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  marginLeft: responsiveWidth(3.5),
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1)
                }}>Email</Text>
                <TextInput
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: responsiveHeight(1),
                    fontSize: responsiveFontSize(1.7),
                    marginHorizontal: responsiveWidth(3.5),
                    borderWidth: 0,
                    color: '#000',
                    fontWeight: '400'
                  }}
                  placeholder="Email"
                  placeholderTextColor={'grey'}
                  value={editableData.employeeEmail}
                  onChangeText={text =>
                    handleInputChange('employeeEmail', text)
                  }
                  keyboardType="email-address"
                />
                {validationErrors.employeeEmail ? (
                  <Text
                    style={{
                      color: 'red',
                      fontSize: 10,
                      marginLeft: responsiveWidth(3.5),
                      marginBottom: responsiveHeight(1),
                    }}>
                    {validationErrors.employeeEmail}
                  </Text>
                ) : null}
              </View>

              {/*  Date of birth */}
              <View style={{ position: 'relative', zIndex: 999, marginBottom: responsiveHeight(0), }}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  marginLeft: responsiveWidth(3.5),
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1)
                }}>Date of birth</Text>
                <TouchableOpacity
                  //   for calendar -> inputs2
                  style={{
                    height: responsiveHeight(6),
                    // width: responsiveWidth(80),
                    flexDirection: 'row', // Align text and icon horizontally
                    alignItems: 'center', // Center alignment vertically
                    borderWidth: 0,
                    borderColor: '#e5e5e5', // Light gray for border
                    borderRadius: responsiveWidth(3),
                    backgroundColor: '#f5f5f5',
                    // marginTop: responsiveHeight(2),
                    marginHorizontal: responsiveWidth(3.5),
                    marginBottom: responsiveHeight(1),
                    paddingHorizontal: responsiveWidth(4),
                    fontSize: responsiveFontSize(1.7),
                    elevation: 0,
                    shadowOpacity: 0,
                    shadowRadius: 0,
                    shadowOffset: { width: 0, height: 0 },
                    justifyContent: 'space-between',
                    color: '#000',
                    fontWeight: '400'
                  }}
                  onPress={() => setShowDatePicker(true)}>
                  <Text
                    style={{
                      color: editableData.employeeDOB ? 'black' : 'grey',
                      fontSize: responsiveFontSize(1.7),
                      // marginLeft: 6,
                    }}>

                    {/* {editableData.employeeDOB || 'Date of birth'} */}
                    {editableData.employeeDOB
                      ? moment(editableData.employeeDOB, 'YYYY-MM-DD').format('DD/MM/YYYY')
                      : 'Date of birth'}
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
                  <DateTimePicker
                    value={
                      editableData.employeeDOB
                        ? moment(editableData.employeeDOB, 'YYYY-MM-DD').toDate()
                        : fourteenYearsAgo
                    }
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={(event, selectedDate) => {
                      setShowDatePicker(false);
                      if (event.type === 'set' && selectedDate) {
                        // User picked a date
                        setDate(selectedDate);
                        const formattedDate = selectedDate.toISOString().split('T')[0];
                        const displayFormat = moment(formattedDate).format('DD/MM/YYYY');
                        setSelectedDOB(displayFormat);
                        handleInputChange('employeeDOB', formattedDate);
                      }
                      // For both set/cancel, hide the date picker
                      setShowDatePicker(false);
                    }}
                    maximumDate={fourteenYearsAgo}
                  />

                )}
              </View>

              {/* Gender Selection */}
              <View style={{ marginBottom: responsiveHeight(0), }}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  marginLeft: responsiveWidth(3.5),
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1)
                }}>Gender</Text>
                {/* <Dropdown
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: responsiveHeight(1),
                    fontSize: responsiveFontSize(1.7),
                    marginHorizontal: responsiveWidth(3.5),
                    borderWidth: 0,
                    color: '#000',
                    fontWeight: '400'
                  }}
                  itemTextStyle={{ color: 'black' }}
                  placeholderStyle={{
                    justifyContent: 'center',
                    alignItems: 'center',
                    fontSize: responsiveFontSize(1.7),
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
                  }} // Change the icFon color here and applying right margin

                  //added
                  containerStyle={{
                    borderRadius: responsiveWidth(2),
                    marginHorizontal: responsiveWidth(0.5),
                    marginVertical: responsiveHeight(0.2),
                  }}
                  activeColor="#E194D3"
                  dropdownPosition="bottom"
                  renderItem={(item, selected) => (
                    <View style={{
                      paddingVertical: responsiveHeight(1),
                      paddingHorizontal: responsiveWidth(3),
                      borderRadius: responsiveWidth(2),
                      backgroundColor: selected ? '#E194D3' : 'transparent'
                    }}>
                      <Text style={{
                        color: item.disabled ? '#888' : (selected ? '#fff' : '#000'),
                        fontSize: responsiveFontSize(1.7),
                        paddingVertical: responsiveHeight(0.5),
                        paddingLeft: responsiveWidth(2),
                      }}>
                        {item.label}
                      </Text>
                    </View>
                  )}
                /> */}

                <View style={{ marginHorizontal: responsiveWidth(3.5), marginBottom: responsiveHeight(1) }}>
                  <DropdownComponentUI
                    data={genderData}
                    value={editableData.employeeGender}
                    placeholder="Gender"
                    onChange={item => {
                      handleInputChange('employeeGender', item.value);
                    }}
                    showSearch={false}
                    labelField="label"
                    valueField="value"
                    maxHeight={300}
                    widthPercent={84.5}
                  />
                </View>
              </View>

              {/* Address */}
              <View style={{ marginBottom: responsiveHeight(0), }}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  marginLeft: responsiveWidth(3.5),
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1)
                }}>Address</Text>
                <TextInput
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: responsiveHeight(1),
                    fontSize: responsiveFontSize(1.7),
                    marginHorizontal: responsiveWidth(3.5),
                    borderWidth: 0,
                    color: '#000',
                    fontWeight: '400'
                  }}
                  placeholder="Address"
                  placeholderTextColor={'grey'}
                  value={editableData.employeeAddress}
                  onChangeText={text =>
                    handleInputChange('employeeAddress', text)
                  }
                />
              </View>

              <Text style={{
                marginLeft: responsiveWidth(3.5),
                fontSize: responsiveFontSize(1.8),
                color: '#000',
                fontWeight: '500',
                marginTop: responsiveHeight(3),
                marginBottom: responsiveHeight(1),
              }}>
                Professional Information
              </Text>

              {/* Job Role */}
              <JobRoleDropdown
                customerId={customerId}
                salonId={salonId}  // ← Use the state variable you're setting
                selectedJobRole={editableData.employeeJobRole}
                onJobRoleSelect={(jobRole: any) => handleInputChange('employeeJobRole', jobRole)}
                validationError={validationErrors.employeeJobRole}
              />

              {/* Joining Date */}
              <View style={{ marginBottom: responsiveHeight(0), }}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  marginLeft: responsiveWidth(3.5),
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1)
                }}>Joining date</Text>
                <TouchableOpacity
                  onPress={() => setShowJoiningDatePicker(true)}
                  style={{
                    height: responsiveHeight(6),
                    // width: responsiveWidth(80),
                    flexDirection: 'row', // Align text and icon horizontally
                    alignItems: 'center', // Center alignment vertically
                    borderWidth: 0,
                    borderColor: '#e5e5e5', // Light gray for border
                    borderRadius: responsiveWidth(3),
                    backgroundColor: '#f5f5f5',
                    // marginTop: responsiveHeight(2),
                    marginHorizontal: responsiveWidth(3.5),
                    marginBottom: responsiveHeight(1),
                    paddingHorizontal: responsiveWidth(4),
                    fontSize: responsiveFontSize(1.7),
                    elevation: 0,
                    shadowOpacity: 0,
                    shadowRadius: 0,
                    shadowOffset: { width: 0, height: 0 },
                    justifyContent: 'space-between',
                    color: '#000',
                    fontWeight: '400'
                  }}>
                  <Text
                    style={{
                      color: editableData.employeeJoiningDate ? 'black' : 'grey',
                      fontSize: responsiveFontSize(1.7),
                      marginLeft: 6,
                    }}>
                    {editableData.employeeJoiningDate || 'Date of joining'}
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
                  // maximumDate={new Date()}
                  />
                )}
              </View>


              {/* Shift Time */}
              <View
                style={{ marginBottom: responsiveHeight(0), }}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  marginLeft: responsiveWidth(3.5),
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1)
                }}>Add shift time</Text>

                <TouchableOpacity
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: responsiveHeight(1),
                    marginHorizontal: responsiveWidth(3.5),
                    borderWidth: 0,
                    justifyContent: 'center', // ensure inner content is centered vertically
                  }}
                  onPress={() => {
                    console.log('editableData.employeeShiftTime:', editableData?.employeeShiftTime);
                    populateWorkingHoursFromEditableData(); // ✅ populate existing shift times
                    setShiftModalKey(prev => prev + 1);
                    setShiftTimeModalVisible(true);
                  }}
                >
                  <View style={{
                    flexDirection: 'row',
                    alignItems: 'center', // 👈 this ensures icon & text align vertically
                    justifyContent: 'space-between',
                  }}>
                    <Text
                      style={[
                        {
                          fontSize: responsiveFontSize(1.8),
                          color: '#999999',
                          fontFamily: 'Roboto-Regular',
                          // marginTop: responsiveHeight(1.5),
                        },
                        {
                          color: editableData?.employeeShiftTime?.length
                            ? 'black'
                            : 'grey',
                        },
                      ]}>
                      {editableData?.employeeShiftTime?.length
                        ? 'View shift time'
                        : 'Add shift time '}
                    </Text>
                    <Ionicons name="time-outline" size={18} color="#888" style={{ justifyContent: 'center', alignItems: 'center' }} />
                  </View>
                </TouchableOpacity>

                <Modal
                  key={shiftModalKey}
                  isVisible={shiftTimeModalVisible}
                  // transparent={true}
                  animationType="slide"
                  onRequestClose={() => setShiftTimeModalVisible(false)}>
                  <View
                    style={{
                      flex: 1, justifyContent: 'flex-end', margin: 0,
                      // backgroundColor: 'cyan',
                      marginBottom: responsiveHeight(-3)
                    }}>
                    <View
                      style={{
                        backgroundColor: '#fff',
                        // width: responsiveWidth(92),
                        borderTopLeftRadius: responsiveWidth(5),
                        borderTopRightRadius: responsiveWidth(5),
                        paddingBottom: responsiveHeight(8),
                        // marginHorizontal: responsiveWidth(4),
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
                        }}>
                          {/* Add Shift Time */}
                          {Array.isArray(editableData?.employeeShiftTime) && editableData.employeeShiftTime.length > 0
                            ? 'Update Shift Time'
                            : 'Add Shift Time'}
                        </Text>
                      </LinearGradient>

                      <View style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: responsiveHeight(2),
                        paddingHorizontal: responsiveWidth(3.5),
                        marginTop: responsiveHeight(1)
                      }}>
                        <View style={{
                          flex: 1,
                        }}>
                          <Text style={{
                            fontSize: responsiveFontSize(1.8),
                            color: '#666',
                            fontWeight: '500',
                          }}>
                            Inherit salon timings
                          </Text>
                        </View>
                        <TouchableOpacity
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            backgroundColor: '#f8f8f8',
                            paddingHorizontal: responsiveWidth(3),
                            paddingVertical: responsiveHeight(1),
                            borderRadius: 8,
                            borderWidth: 1,
                            borderColor: '#ddd',
                          }}
                          // onPress={()}
                          onPress={() => {
                            if (!isAutoFillEnabled) {
                              // Auto Fill ON → from salon
                              const mappedWorkingHours = convertBusinessHoursToWorkingHours(salonBusinessHours);

                              setWorkingHours(prev => ({
                                ...prev,
                                ...mappedWorkingHours,
                              }));

                              setAutoFilledDays(Object.keys(mappedWorkingHours)); // track filled days
                            } else {
                              // Auto Fill OFF → revert to original employeeShiftTime
                              const editableShiftMap: any = {};
                              editableData?.employeeShiftTime?.forEach(shift => {
                                const { day, start, end, startPeriod = 'AM', endPeriod = 'PM' } = shift;
                                if (day) {
                                  editableShiftMap[day] = { start, end, startPeriod, endPeriod };
                                }
                              });

                              const reverted = { ...workingHours };
                              autoFilledDays.forEach(day => {
                                reverted[day] = editableShiftMap[day] || {
                                  start: '00:00',
                                  end: '00:00',
                                  startPeriod: 'AM',
                                  endPeriod: 'PM',
                                };
                              });

                              setWorkingHours(reverted);
                              setAutoFilledDays([]);
                            }

                            setIsAutoFillEnabled(prev => !prev);
                          }}

                        >
                          {isAutoFillEnabled ? (
                            <LinearGradient
                              colors={['#E194D3', '#273186']}
                              start={{ x: 0.65, y: 0.95 }}
                              end={{ x: 0.41, y: 0.01 }}
                              locations={[0, 1]}
                              style={{
                                width: 20,
                                height: 20,
                                borderRadius: 4,
                                marginRight: 8,
                              }}
                            />
                          ) : (
                            <View style={{
                              width: 20,
                              height: 20,
                              borderWidth: 1,
                              borderColor: '#000000',
                              borderRadius: 4,
                              backgroundColor: 'white',
                              marginRight: 8,
                            }} />
                          )}
                          <Text style={{
                            fontSize: responsiveFontSize(1.6),
                            color: '#333',
                            fontWeight: '500',
                          }}>Auto Fill</Text>
                        </TouchableOpacity>
                      </View>

                      {/* <ScrollView
                        style={{
                          padding: 15,
                        }}>
                        {Object.entries(workingHours).map(([day, hours]) => (
                          <View
                            key={day}
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                              marginBottom: 15,
                            }}>
                            <Text
                              style={{
                                width: 40,
                                fontSize: 12,
                                color: '#000',
                              }}>
                              {day}
                            </Text>
                            <View
                              style={{
                                flex: 1,
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                              }}>
                              <TouchableOpacity
                                style={{
                                  borderWidth: 1,
                                  borderColor: '#ddd',
                                  borderRadius: 5,
                                  padding: 5,
                                  width: 50,
                                  height: 30,
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                }}
                                onPress={() => {
                                  setActiveTimeField({ day, field: 'start' });
                                  setTimePickerVisible(true);
                                }}>
                                <Text style={{ color: 'grey' }}>
                                  {hours.start || '00:00'}
                                </Text>
                              </TouchableOpacity>

                              <TouchableOpacity
                                style={{
                                  backgroundColor: '#f0f0f0',
                                  padding: 5,
                                  borderRadius: 5,
                                  width: 30,
                                  height: 30,
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                                onPress={() => {
                                  setWorkingHours(prev => ({
                                    ...prev,
                                    [day]: {
                                      ...prev[day],
                                      startPeriod:
                                        prev[day].startPeriod === 'AM' ? 'PM' : 'AM',
                                    },
                                  }));
                                }}>
                                <Text style={{ color: '#000', fontSize: 10 }}>
                                  {hours.startPeriod || 'AM'}
                                </Text>
                              </TouchableOpacity>

                              <Text style={{ marginHorizontal: 10, color: '#000' }}>
                                to
                              </Text>

                              <TouchableOpacity
                                style={{
                                  borderWidth: 1,
                                  borderColor: '#ddd',
                                  borderRadius: 5,
                                  padding: 5,
                                  width: 50,
                                  height: 30,
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                }}
                                onPress={() => {
                                  setActiveTimeField({ day, field: 'end' });
                                  setTimePickerVisible(true);
                                }}>
                                <Text style={{ color: 'grey' }}>
                                  {hours.end || '00:00'}
                                </Text>
                              </TouchableOpacity>

                              <TouchableOpacity
                                style={{
                                  backgroundColor: '#f0f0f0',
                                  padding: 5,
                                  borderRadius: 5,
                                  width: 30,
                                  height: 30,
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                                onPress={() => {
                                  setWorkingHours(prev => ({
                                    ...prev,
                                    [day]: {
                                      ...prev[day],
                                      endPeriod:
                                        prev[day].endPeriod === 'AM'
                                          ? 'PM'
                                          : 'AM',
                                    },
                                  }));
                                }}>
                                <Text style={{ color: '#000', fontSize: 10 }}>
                                  {hours.endPeriod || 'PM'}
                                </Text>
                              </TouchableOpacity>
                            </View>
                          </View>
                        ))}
                      </ScrollView> */}

                      <ScrollView style={{ padding: 15 }}>
                        {orderedDays.map(day => {
                          const fullDayName = fullDayMap[day];
                          const isClosed = closedDays.includes(fullDayName.toLowerCase());
                          const hours = workingHours[day] || {
                            start: '00:00',
                            end: '00:00',
                            startPeriod: 'AM',
                            endPeriod: 'PM',
                          };

                          return (
                            <View
                              key={day}
                              style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                marginBottom: 15,
                                opacity: isClosed ? 0.4 : 1,
                              }}>
                              <Text
                                style={{
                                  width: 40,
                                  fontSize: 12,
                                  color: isClosed ? 'grey' : '#000',
                                }}>
                                {day}
                              </Text>

                              <View
                                style={{
                                  flex: 1,
                                  flexDirection: 'row',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                }}>
                                <TouchableOpacity
                                  style={{
                                    borderWidth: 1,
                                    borderColor: '#ddd',
                                    borderRadius: 5,
                                    padding: 5,
                                    width: 50,
                                    height: 30,
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                  }}
                                  disabled={isClosed}
                                  onPress={() => {
                                    if (!isClosed) {
                                      setActiveTimeField({ day, field: 'start' });
                                      setTimePickerVisible(true);
                                    }
                                  }}>
                                  <Text style={{ color: isClosed ? '#bbb' : 'grey' }}>
                                    {hours.start}
                                  </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                  style={{
                                    backgroundColor: '#f0f0f0',
                                    padding: 5,
                                    borderRadius: 5,
                                    width: 30,
                                    height: 30,
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                  }}
                                  disabled={isClosed}
                                  onPress={() => {
                                    if (!isClosed) {
                                      setWorkingHours(prev => ({
                                        ...prev,
                                        [day]: {
                                          ...prev[day],
                                          startPeriod:
                                            prev[day]?.startPeriod === 'AM' ? 'PM' : 'AM',
                                        },
                                      }));
                                    }
                                  }}>
                                  <Text style={{ color: '#000', fontSize: 10 }}>
                                    {hours.startPeriod}
                                  </Text>
                                </TouchableOpacity>

                                <Text style={{ marginHorizontal: 10, color: isClosed ? 'grey' : '#000' }}>
                                  to
                                </Text>

                                <TouchableOpacity
                                  style={{
                                    borderWidth: 1,
                                    borderColor: '#ddd',
                                    borderRadius: 5,
                                    padding: 5,
                                    width: 50,
                                    height: 30,
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                  }}
                                  disabled={isClosed}
                                  onPress={() => {
                                    if (!isClosed) {
                                      setActiveTimeField({ day, field: 'end' });
                                      setTimePickerVisible(true);
                                    }
                                  }}>
                                  <Text style={{ color: isClosed ? '#bbb' : 'grey' }}>
                                    {hours.end}
                                  </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                  style={{
                                    backgroundColor: '#f0f0f0',
                                    padding: 5,
                                    borderRadius: 5,
                                    width: 30,
                                    height: 30,
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                  }}
                                  disabled={isClosed}
                                  onPress={() => {
                                    if (!isClosed) {
                                      setWorkingHours(prev => ({
                                        ...prev,
                                        [day]: {
                                          ...prev[day],
                                          endPeriod:
                                            prev[day]?.endPeriod === 'AM' ? 'PM' : 'AM',
                                        },
                                      }));
                                    }
                                  }}>
                                  <Text style={{ color: '#000', fontSize: 10 }}>
                                    {hours.endPeriod}
                                  </Text>
                                </TouchableOpacity>
                              </View>
                            </View>
                          );
                        })}
                      </ScrollView>

                      {shiftTimeError !== '' && (
                        <Text
                          style={{
                            color: 'red',
                            fontSize: responsiveFontSize(1.5),
                            marginHorizontal: responsiveWidth(5),
                            marginTop: responsiveHeight(-1),
                            marginBottom: responsiveHeight(2),
                            textAlign: 'left',
                          }}>
                          {shiftTimeError}
                        </Text>
                      )}

                      <View
                        style={{
                          position: 'absolute',
                          bottom: 0,
                          left: 0,
                          right: 0,
                          flexDirection: 'row',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          backgroundColor: '#fff',
                          marginTop: responsiveHeight(5),
                          // marginBottom: responsiveHeight(0),
                          paddingVertical: 14,
                          paddingHorizontal: responsiveWidth(2),
                          gap: 2,
                        }}>
                        <TouchableOpacity
                          onPress={() => {
                            resetShiftTimes();
                            setShiftTimeModalVisible(false);
                          }}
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
                          }}>
                          <Text
                            style={{ color: '#888282', fontWeight: '700', fontSize: 18 }}>
                            Cancel
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={{
                            flex: 1,
                            height: responsiveHeight(6),
                            borderRadius: 10,
                            overflow: 'hidden',
                            marginHorizontal: responsiveWidth(2)
                          }}
                          onPress={() => {
                            console.log('Shift Times:');
                            Object.entries(workingHours).forEach(([day, times]) => {
                              console.log(
                                `${day}: ${times.start} ${times.startPeriod} - ${times.end} ${times.endPeriod}`,
                              );
                            });

                            const isValid = handleSaveShiftTimes();
                            if (isValid) {
                              // resetShiftTimes();
                              setShiftTimeModalVisible(false); // Close the modal only
                            }
                          }}>
                          <LinearGradient
                            colors={['#273186', '#E194D3']}
                            start={{ x: 0.1, y: 0.1 }}
                            end={{ x: 1, y: 0.5 }}
                            style={{
                              borderRadius: responsiveWidth(2),
                              height: responsiveHeight(6),
                              justifyContent: 'center',
                              alignItems: 'center',
                            }}>
                            <Text style={{ color: '#fff', fontWeight: '700', fontSize: responsiveFontSize(2) }}>
                              Add
                            </Text>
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
                  is24Hour={false}
                />
              </View>

              {/* Skill */}
              {/* Add Skill Section */}
              <View style={{ marginBottom: responsiveHeight(0), marginHorizontal: responsiveWidth(3.5), }}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1),
                }}>Add skills</Text>
                <View style={{
                  display: 'flex',
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: responsiveWidth(3),  // small gap; adjust if needed
                  marginBottom: responsiveHeight(1)
                }}>
                  {skills.length === 0 ? (
                    <View
                      style={{
                        backgroundColor: '#f5f5f5',
                        borderRadius: responsiveWidth(3),
                        paddingHorizontal: responsiveWidth(4),
                        height: responsiveHeight(6),
                        width: responsiveWidth(70),
                        justifyContent: 'center',
                        marginBottom: responsiveHeight(1)
                      }}>
                      <Text
                        style={{
                          color: '#888',
                          fontSize: responsiveFontSize(1.7),
                        }}>
                        No skills found
                      </Text>
                    </View>
                  ) : (
                    <Dropdown
                      style={{
                        backgroundColor: '#f5f5f5',
                        borderRadius: responsiveWidth(3),
                        paddingHorizontal: responsiveWidth(4),
                        height: responsiveHeight(6),
                        width: responsiveWidth(70),
                        color: '#000',
                        fontWeight: '400',
                        justifyContent: 'center', // ensure vertical alignment
                        overflow: 'hidden' // prevents vertical growth
                      }}
                      itemTextStyle={{
                        color: '#000000',
                        fontSize: responsiveFontSize(1.7),
                        paddingVertical: responsiveHeight(0.5),
                      }}
                      placeholderStyle={[
                        {
                          // color: '#666666',
                          fontSize: responsiveFontSize(1.7),
                          fontFamily: 'Roboto-Regular',
                          fontWeight: '400'
                        },
                        { color: selectedSkills.length > 0 ? 'black' : 'grey' }
                      ]}
                      selectedTextStyle={{
                        color: '#000000',
                        fontSize: responsiveFontSize(1.7),
                      }}
                      // data={
                      //   skills.length > 0
                      //     ? skills
                      //       .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                      //       .map(skill => ({
                      //         skillId: skill.skillId,
                      //         skillName: skill.skillName.charAt(0).toUpperCase() + skill.skillName.slice(1),
                      //         disabled: false
                      //       }))
                      //     : [{
                      //       skillId: 'no-skill',
                      //       skillName: 'No skills found',
                      //       disabled: false
                      //     }]
                      // }
                      data={
                        skills.length > 0
                          ? skills.map(skill => ({
                            skillId: skill.skillId,
                            skillName: skill.skillName.charAt(0).toUpperCase() + skill.skillName.slice(1),
                            disabled: false,
                            // Add a selected flag to maintain original order
                            isSelected: selectedSkills.some(selected => selected.skillId === skill.skillId)
                          }))
                          : [{
                            skillId: 'no-skill',
                            skillName: 'No skills found',
                            disabled: true // make this true to prevent selection
                          }]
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
                          ? "Select skills"
                          : selectedSkills.length > 3
                            ? selectedSkills.slice(0, 3).map(skill => skill.skillName).join(', ') + '...'
                            : selectedSkills.map(skill => skill.skillName).join(', ')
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
                      // renderItem={item => (
                      //   <View
                      //     style={{
                      //       backgroundColor: selectedSkills ? '#E194D3' : 'transparent',
                      //       paddingVertical: responsiveHeight(1),
                      //       // marginBottom: responsiveHeight(1),
                      //       paddingHorizontal: responsiveWidth(3),
                      //       borderRadius: responsiveWidth(2),
                      //     }}>
                      //     <Text style={[
                      //       {
                      //         fontSize: responsiveFontSize(1.7),
                      //         paddingVertical: responsiveHeight(0.5),
                      //         paddingLeft: responsiveWidth(2),

                      //       },
                      //       { color: selectedSkills.some(skill => skill.skillId === item.skillId) ? '#fff' : 'black' }
                      //     ]}> {item.skillName}</Text>
                      //   </View>
                      // )}
                      renderItem={item => {
                        const isSelected = selectedSkills.some(skill => skill.skillId === item.skillId);
                        return (
                          <View style={{
                            backgroundColor: isSelected ? '#E194D3' : 'transparent',
                            paddingVertical: responsiveHeight(1),
                            paddingHorizontal: responsiveWidth(3),
                            borderRadius: responsiveWidth(2),
                          }}>
                            <Text style={{
                              fontSize: responsiveFontSize(1.7),
                              paddingVertical: responsiveHeight(0.5),
                              paddingLeft: responsiveWidth(2),
                              color: isSelected ? '#fff' : 'black',
                              fontWeight: isSelected ? '600' : '400'
                            }}>
                              {item.skillName}
                            </Text>
                          </View>
                        );
                      }}

                      // renderSelectedItem={() => (
                      //   <View style={[styles.selectedItem, { width: '100%' }]}>
                      //     <Text
                      //       style={[
                      //         styles.selectedTextStyle,
                      //         {
                      //           overflow: 'hidden',
                      //           width: '100%',
                      //         },
                      //       ]}
                      //       numberOfLines={1}
                      //       ellipsizeMode="tail">
                      //       {selectedSkills.map(skill => skill.skillName).join(', ')}
                      //     </Text>
                      //   </View>
                      // )}
                      renderSelectedItem={() => {
                        const displayText = selectedSkills.length > 3
                          ? selectedSkills.slice(0, 3).map(skill => skill.skillName).join(', ') + '...'
                          : selectedSkills.map(skill => skill.skillName).join(', ');

                        return (
                          <Text
                            numberOfLines={1}
                            ellipsizeMode="tail"
                            style={{
                              color: '#000',
                              fontSize: responsiveFontSize(1.7),
                              fontWeight: '500',
                              width: '100%',
                              overflow: 'hidden',
                            }}
                          >
                            {displayText}
                          </Text>
                        );
                      }}

                      onChange={handleSkillSelect} // Ensure this function updates both selectedSkills and editableData
                      iconStyle={{
                        tintColor: '#8A2BE2',
                        marginRight: responsiveWidth(0),
                        // display: skills.length === 0 ? 'none' : 'flex'
                        display: 'flex',
                      }}
                    />


                  )}

                  {/* Add Skill Button */}
                  <TouchableOpacity
                    onPress={() => setShowAddSkillModal(true)}>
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
                    isVisible={showAddSkillModal}
                    hideModalContentWhileAnimating={true}
                    animationInTiming={300}
                    animationOutTiming={300}
                    animationIn="slideInUp"
                    animationOut="slideOutDown"

                    style={{
                      justifyContent: 'flex-end',
                      // backgroundColor: 'rgba(0, 0, 0, 0.5)',
                      // borderRadius: 20,
                      marginHorizontal: responsiveWidth(4),
                      marginVertical: responsiveHeight(0),
                    }}
                  >
                    {/* ✅ Black background with opacity 0.5 */}

                    <View style={{
                      backgroundColor: '#fff',
                      borderTopLeftRadius: responsiveWidth(5),
                      borderTopRightRadius: responsiveWidth(5),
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
                            borderTopLeftRadius: responsiveWidth(5),
                            borderTopRightRadius: responsiveWidth(5),
                            paddingVertical: responsiveHeight(3),
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Text style={{
                            color: '#fff',
                            fontSize: responsiveFontSize(2.5),
                            fontWeight: '700',
                          }}>Add Skill</Text>
                        </LinearGradient>

                        <View style={{
                          backgroundColor: '#fff',
                          borderBottomLeftRadius: 20,
                          borderBottomRightRadius: 20,
                          paddingTop: 20,
                          paddingBottom: 10,
                          paddingHorizontal: responsiveWidth(3.5),
                        }}>
                          <Text style={{
                            color: '#666',
                            fontSize: responsiveFontSize(1.6),
                            fontWeight: '500',
                            // marginTop: responsiveHeight(1),
                            marginBottom: responsiveHeight(1),
                          }}>Skill name</Text>
                          <TextInput
                            style={{
                              backgroundColor: '#f5f5f5',
                              borderColor: '#e5e5e5',
                              borderRadius: responsiveWidth(3),
                              paddingHorizontal: responsiveWidth(4),
                              height: responsiveHeight(6),
                              marginBottom: responsiveHeight(1),
                              fontSize: responsiveFontSize(1.7),
                              borderWidth: 0,
                              color: '#000',
                              fontWeight: '400'
                            }}
                            placeholder="Enter skill name"
                            placeholderTextColor={'grey'}
                            value={newSkill}
                            onChangeText={setNewSkill}
                          />
                          {skillError ? (
                            <Text style={{
                              color: 'red',
                              fontSize: 10,
                              marginLeft: responsiveWidth(0),
                              marginBottom: responsiveHeight(1),
                            }}>
                              {skillError}
                            </Text>
                          ) : null}

                        </View>

                        <View style={{
                          flexDirection: 'row',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          width: '100%', backgroundColor: '#fff',
                          marginBottom: responsiveHeight(1.3),
                          paddingTop: 14,
                          marginHorizontal: responsiveWidth(3.5),
                          gap: responsiveWidth(4),
                        }}>
                          <TouchableOpacity
                            onPress={() => {
                              setNewSkill('');
                              setSkillError(''); // ✅ clear validation error
                              setShowAddSkillModal(false);
                            }}
                            style={{
                              backgroundColor: '#fff',
                              borderRadius: 10,
                              borderWidth: 1.5,
                              borderColor: '#E8E7E7',
                              flex: 1,
                              height: responsiveHeight(6),
                              justifyContent: 'center',
                              alignItems: 'center',
                              // marginRight: 6,
                            }}>
                            <Text style={{ color: '#888282', fontWeight: '700', fontSize: 18 }}>Cancel</Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={handleAddManualSkill}
                            style={{
                              flex: 1,
                              height: responsiveHeight(6),
                              borderRadius: 10,
                              overflow: 'hidden',
                              marginRight: responsiveWidth(3.5)
                            }}
                          // disabled={!newSkill.trim() || isAdding}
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
                                marginRight: responsiveWidth(3.5)
                              }}
                            >
                              <Text style={{ color: '#fff', fontWeight: '700', fontSize: responsiveFontSize(2) }}>
                                {isAdding ? 'Adding...' : 'Add'}
                              </Text>
                            </LinearGradient>
                          </TouchableOpacity>
                        </View>
                      </View>

                    </View>
                  </Modal>

                </View>
              </View>


              <View style={{
                // backgroundColor: 'red',
                marginBottom: responsiveHeight(0),
              }}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  marginLeft: responsiveWidth(3.5),
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1)
                }}>Upload certificate</Text>
                {/* Certificate upload section */}
                <TouchableOpacity onPress={handleCertificateUpload}>
                  <View style={{
                    flexDirection: 'row',
                    alignItems: 'center', // this ensures vertical centering
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: responsiveHeight(0),
                    marginHorizontal: responsiveWidth(3.5),
                  }}>
                    <Ionicons
                      // name="file-upload" 
                      name="cloud-upload-outline"
                      size={20}
                      color="grey"
                      style={{ marginRight: responsiveWidth(2), }}
                    />

                    <Text
                      numberOfLines={1}
                      ellipsizeMode="tail"
                      style={[{
                        fontSize: responsiveFontSize(1.7),
                        color: editableData?.employeeCertificates?.length > 0 ? 'black' : 'grey',
                        fontFamily: 'Roboto-Regular',
                        // marginTop: responsiveHeight(1.5),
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

              {/* This is the Uploaded pdf used in Update Employee */}

              <ScrollView
                horizontal
                contentContainerStyle={{
                  flexGrow: 1,
                  justifyContent: 'center',
                  alignItems: 'center',
                  paddingHorizontal: 20,
                  paddingVertical: 5,
                  // backgroundColor: 'yellow',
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

              {/* Employee type Section */}
              <View style={{ marginBottom: responsiveHeight(0), }}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  marginLeft: responsiveWidth(3.5),
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1)
                }}>Employee type *</Text>
                {/* <Dropdown
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: responsiveHeight(1),
                    fontSize: responsiveFontSize(1.7),
                    marginHorizontal: responsiveWidth(3.5),
                    borderWidth: 0,
                    color: '#000',
                    fontWeight: '400'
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
                    marginRight: responsiveWidth(2),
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
                  activeColor="#E194D3"
                  dropdownPosition="bottom"
                  renderItem={(item, selected) => (
                    <View style={{
                      paddingVertical: responsiveHeight(1),
                      paddingHorizontal: responsiveWidth(3),
                      borderRadius: responsiveWidth(2),
                      backgroundColor: selected ? '#E194D3' : 'transparent',
                    }}>
                      <Text style={{
                        color: selected ? '#fff' : '#000',
                        fontSize: responsiveFontSize(1.7),
                        paddingVertical: responsiveHeight(0.5),
                        paddingLeft: responsiveWidth(2),
                        fontWeight: selected ? '600' : '400',
                      }}>
                        {item.label}
                      </Text>
                    </View>
                  )}
                /> */}
                <View style={{ marginHorizontal: responsiveWidth(3.5), marginBottom: responsiveHeight(1) }}>
                  <DropdownComponentUI
                    data={employeeTypeData}
                    value={editableData.employeeType}
                    placeholder="Employee type"
                    onChange={item => {
                      handleEmployeeTypeChange(item.value);
                      handleInputChange('employeeType', item.value);
                    }}
                    showSearch={false}
                    labelField="label"
                    valueField="value"
                    maxHeight={300}
                    widthPercent={84.5}
                  />

                </View>
                {validationErrors.employeeType ? (
                  <Text
                    style={{
                      color: 'red',
                      fontSize: 10,
                      marginLeft: responsiveWidth(3.5),
                      marginTop: responsiveHeight(0),
                    }}>
                    {validationErrors.employeeType}
                  </Text>
                ) : null}
              </View>

              {/* Salary Type Section */}

              {editableData?.employeeType && (
                <View style={{
                  marginBottom: 15,
                }}>
                  <Text style={{
                    color: '#666',
                    fontSize: responsiveFontSize(1.6),
                    fontWeight: '500',
                    marginLeft: responsiveWidth(3.5),
                    marginTop: responsiveHeight(1),
                    marginBottom: responsiveHeight(1)
                  }}>Salary type *</Text>
                  {/* <Dropdown
                    key={salaryTypeData.length}
                    style={{
                      backgroundColor: '#f5f5f5',
                      borderRadius: responsiveWidth(3),
                      paddingHorizontal: responsiveWidth(4),
                      height: responsiveHeight(6),
                      // marginBottom: responsiveHeight(1),
                      marginBottom:
                        hasChangedEmployeeType && !isSalaryTypeSelected
                          ? responsiveHeight(1)
                          : responsiveHeight(1),

                      fontSize: responsiveFontSize(1.7),
                      marginHorizontal: responsiveWidth(3.5),
                      borderWidth: 0,
                      color: '#000',
                      fontWeight: '400'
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
                    },]}
                    selectedTextStyle={[
                      {
                        fontSize: responsiveFontSize(1.6),
                        color: 'black',
                        fontFamily: 'Roboto-Medium',
                      }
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
                    // onChange={item => {
                    //   handleSalaryTypeChange(item.value);
                    //   setEditableData(prev => ({
                    //     ...prev,
                    //     employeeSalaryDetails: {
                    //       ...prev.employeeSalaryDetails,
                    //       type: item.value
                    //     }
                    //   }));
                    // }}
                    onChange={item => {
                      handleSalaryTypeChange(item.value); // this sets everything — no need to call setEditableData again!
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
                      marginTop: 2,
                      zIndex: 9999, // Add this
                    }}
                    activeColor="#E194D3"
                    dropdownPosition="bottom"
                    renderItem={(item, selected) => (
                      <View style={{
                        paddingVertical: responsiveHeight(1),
                        paddingHorizontal: responsiveWidth(3),
                        borderRadius: responsiveWidth(2),
                        backgroundColor: selected ? '#E194D3' : 'transparent'
                      }}>
                        <Text style={{
                          color: selected ? '#fff' : '#000',
                          fontSize: responsiveFontSize(1.7),
                          paddingVertical: responsiveHeight(0.5),
                          paddingLeft: responsiveWidth(2),
                          fontWeight: selected ? '600' : '400',
                        }}>
                          {item.label}
                        </Text>
                      </View>
                    )}
                  /> */}
                  <View style={{ marginHorizontal: responsiveWidth(3.5), marginBottom: responsiveHeight(1) }}>
                    <DropdownComponentUI
                      data={salaryTypeData}
                      value={editableData?.employeeSalaryDetails?.type}
                      placeholder="Salary type"
                      onChange={item => {
                        handleSalaryTypeChange(item.value);
                      }}
                      showSearch={false}
                      labelField="label"
                      valueField="value"
                      maxHeight={300}
                      widthPercent={84.5}
                    />

                  </View>

                  {/* New view */}
                  {editableData.employeeType === 'Full-time' && (
                    <>
                      {editableData.employeeSalaryDetails.type ===
                        'Fixed' && (
                          <View style={{ marginBottom: responsiveHeight(5), }}>
                            <Text style={{
                              color: '#666',
                              fontSize: responsiveFontSize(1.6),
                              fontWeight: '500',
                              marginLeft: responsiveWidth(3.5),
                              marginTop: responsiveHeight(1),
                              marginBottom: responsiveHeight(1)
                            }}>Fixed salary *</Text>
                            <TextInput
                              style={{
                                backgroundColor: '#f5f5f5',
                                borderRadius: responsiveWidth(3),
                                paddingHorizontal: responsiveWidth(4),
                                height: responsiveHeight(6),
                                marginBottom: responsiveHeight(-3),
                                fontSize: responsiveFontSize(1.7),
                                marginHorizontal: responsiveWidth(3.5),
                                borderWidth: 0,
                                color: '#000',
                                fontWeight: '400'
                              }}
                              placeholder="Enter fixed salary"
                              keyboardType="numeric"
                              placeholderTextColor="grey"
                              // value={String(
                              //   editableData?.employeeSalaryDetails?.salaryType?.fixedSalary?.fixedSalaryValue || '',
                              // )}
                              value={displayIfNotZero(editableData?.employeeSalaryDetails?.salaryType?.fixedSalary?.fixedSalaryValue)}


                              // onChangeText={value =>
                              //   setEmployee((prevData: any) => ({
                              //     ...prevData,
                              //     employeeSalaryDetails: {
                              //       ...prevData.employeeSalaryDetails,
                              //       salaryType: {
                              //         ...prevData.employeeSalaryDetails
                              //           .salaryType,
                              //         fixedSalary: { fixedSalaryValue: value },
                              //       },
                              //     },
                              //   }))
                              // }
                              onChangeText={value =>
                                setEditableData((prevData: any) => ({
                                  ...prevData,
                                  employeeSalaryDetails: {
                                    ...prevData.employeeSalaryDetails,
                                    salaryType: {
                                      ...prevData.employeeSalaryDetails.salaryType,
                                      fixedSalary: { fixedSalaryValue: value },
                                    },
                                  },
                                }))
                              }

                            />
                            {validationErrors?.employeeSalaryDetails?.salaryType?.fixedSalary?.fixedSalaryValue && (
                              <Text style={{ color: 'red', fontSize: 10, marginLeft: 20 }}>
                                {validationErrors.employeeSalaryDetails.salaryType.fixedSalary.fixedSalaryValue}
                              </Text>
                            )}


                          </View>
                        )}

                      {editableData.employeeSalaryDetails.type ===
                        'Commission' && (
                          <View style={{ marginBottom: responsiveHeight(5), }}>
                            <Text style={{
                              color: '#666',
                              fontSize: responsiveFontSize(1.6),
                              fontWeight: '500',
                              marginLeft: responsiveWidth(3.5),
                              marginTop: responsiveHeight(1),
                              marginBottom: responsiveHeight(1)
                            }}>Commission percentage *</Text>
                            <TextInput
                              style={{
                                backgroundColor: '#f5f5f5',
                                borderRadius: responsiveWidth(3),
                                paddingHorizontal: responsiveWidth(4),
                                height: responsiveHeight(6),
                                marginBottom: responsiveHeight(2),
                                fontSize: responsiveFontSize(1.7),
                                marginHorizontal: responsiveWidth(3.5),
                                borderWidth: 0,
                                color: '#000',
                                fontWeight: '400'
                              }}
                              placeholder="Enter Commission Percentage"
                              keyboardType="numeric"
                              placeholderTextColor="grey"
                              // value={String(
                              //   editableData.employeeSalaryDetails.salaryType
                              //     .commissionSalary.commissionValue || '',
                              // )}
                              value={displayIfNotZero(editableData?.employeeSalaryDetails?.salaryType?.commissionSalary?.commissionValue)}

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
                            {validationErrors?.employeeSalaryDetails?.salaryType?.commissionSalary?.commissionValue ? (
                              <Text
                                style={{
                                  color: 'red',
                                  fontSize: 10,
                                  marginLeft: responsiveWidth(3.5),
                                  marginBottom: responsiveHeight(1),
                                }}>
                                {validationErrors?.employeeSalaryDetails?.salaryType?.commissionSalary?.commissionValue}
                              </Text>
                            ) : null}
                          </View>
                        )}

                      {editableData.employeeSalaryDetails.type ===
                        'Fixed + Commission' && (
                          <View style={{ marginBottom: responsiveHeight(0), }}>
                            <Text style={{
                              color: '#666',
                              fontSize: responsiveFontSize(1.6),
                              fontWeight: '500',
                              marginLeft: responsiveWidth(3.5),
                              marginTop: responsiveHeight(1),
                              marginBottom: responsiveHeight(1)
                            }}>Fixed salary *</Text>
                            <TextInput
                              style={{
                                backgroundColor: '#f5f5f5',
                                borderRadius: responsiveWidth(3),
                                paddingHorizontal: responsiveWidth(4),
                                height: responsiveHeight(6),
                                marginBottom: responsiveHeight(1),
                                fontSize: responsiveFontSize(1.7),
                                marginHorizontal: responsiveWidth(3.5),
                                borderWidth: 0,
                                color: '#000',
                                fontWeight: '400'
                              }}
                              placeholder="Enter fixed salary"
                              keyboardType="numeric"
                              placeholderTextColor="grey"
                              value={
                                editableData.employeeSalaryDetails.salaryType
                                  .fixedSalary.fixedSalaryValue || ''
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
                            {validationErrors?.employeeSalaryDetails?.salaryType?.fixedSalary?.fixedSalaryValue && (
                              <Text style={{ color: 'red', fontSize: 10, marginLeft: 15 }}>
                                {validationErrors?.employeeSalaryDetails?.salaryType?.fixedSalary?.fixedSalaryValue}
                              </Text>
                            )}

                            <View style={{ marginBottom: responsiveHeight(2), }}>
                              <View style={{
                                display: 'flex',
                                flexDirection: 'row',
                                // marginTop: 15,
                                marginBottom: 10,
                                justifyContent: 'space-between',
                              }}>
                                <Text style={{
                                  color: '#666',
                                  fontSize: responsiveFontSize(1.6),
                                  fontWeight: '500',
                                  marginLeft: responsiveWidth(3.5),
                                  marginTop: responsiveHeight(1),
                                }}>
                                  {/* Do you want to add target? */}
                                  {/* Do you want to give commission on target basis? */}
                                  Want to give commission on targets?
                                </Text>
                                <View style={{
                                  flexDirection: 'row',
                                  justifyContent: 'flex-start',
                                  marginTop: 8,
                                  marginLeft: 15,
                                  gap: 1,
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
                                    <Text style={{
                                      color: '#000',
                                      fontSize: responsiveFontSize(1.8),
                                    }}>No</Text>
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
                                    style={{ justifyContent: 'flex-end', alignItems: 'center', margin: 0, backgroundColor: 'rgba(0, 0, 0, 0.5)', }}
                                  >

                                    <View style={{
                                      borderTopLeftRadius: responsiveWidth(5),
                                      borderTopRightRadius: responsiveWidth(5),
                                      overflow: 'hidden', backgroundColor: '#fff', marginHorizontal: responsiveWidth(4),
                                    }}>
                                      <LinearGradient
                                        colors={['#273186', '#E194D3']}
                                        start={{ x: 0.1, y: 0.1 }}
                                        end={{ x: 1, y: 0.5 }}
                                        style={{
                                          borderTopLeftRadius: responsiveWidth(5),
                                          borderTopRightRadius: responsiveWidth(5),
                                          paddingVertical: 22,
                                          alignItems: 'center',
                                        }}
                                      >
                                        <Text style={{
                                          color: '#fff',
                                          fontSize: responsiveFontSize(2.3),
                                          fontWeight: '700',
                                        }}>
                                          {/* Add Service Details */}
                                          {editableData?.employeeSalaryDetails?.salaryType?.commissionSalary?.targetBased === 'Yes'
                                            ? 'Set Target-Based Commission'
                                            : 'Set Commission Details'
                                          }
                                        </Text>
                                      </LinearGradient>

                                      <View style={{
                                        backgroundColor: '#fff',
                                        paddingTop: 20,
                                        paddingBottom: 10,
                                        paddingHorizontal: responsiveWidth(3.6),
                                        alignItems: 'center',
                                      }}>

                                        {/* Service */}


                                        {editableData?.employeeSalaryDetails?.salaryType?.commissionSalary?.targetBased === 'Yes' && (
                                          <Text style={{
                                            color: '#666',
                                            fontSize: responsiveFontSize(1.5),
                                            // fontStyle: 'italic',
                                            marginTop: responsiveHeight(-0.5),
                                            marginBottom: responsiveHeight(1),
                                            alignSelf: 'flex-start'
                                          }}>
                                            After completing the target, the employee will earn the specified commission.
                                          </Text>
                                        )}

                                        {editableData.employeeSalaryDetails.salaryType.commissionSalary.targetBased === 'Yes' && (
                                          <>
                                            <View style={{
                                              width: '100%'
                                            }}>
                                              <Text style={{
                                                color: '#666',
                                                fontSize: responsiveFontSize(1.6),
                                                fontWeight: '500',
                                                // marginLeft: responsiveWidth(2),
                                                marginTop: responsiveHeight(1),
                                                marginBottom: responsiveHeight(1),
                                              }}>
                                                {/* Target value * */}
                                                Target to achieve *
                                              </Text>
                                              <TextInput
                                                style={{
                                                  backgroundColor: '#f5f5f5',
                                                  borderRadius: responsiveWidth(3),
                                                  paddingHorizontal: responsiveWidth(4),
                                                  height: responsiveHeight(6),
                                                  width: '100%',
                                                  marginBottom: responsiveHeight(1),
                                                  fontSize: responsiveFontSize(1.7),
                                                  borderWidth: 0,
                                                  color: '#000',
                                                  fontWeight: '400'
                                                }}
                                                placeholder="Enter target value *"
                                                keyboardType="numeric"
                                                value={targetValue}
                                                onChangeText={(value) => {
                                                  setTargetValue(value);
                                                  setModalValidationErrors(prev => ({ ...prev, target: '' })); // Clear target error on change
                                                }}
                                                placeholderTextColor="grey"
                                              />

                                            </View>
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


                                        <View style={{
                                          width: '100%'
                                        }}>
                                          <Text style={{
                                            color: '#666',
                                            fontSize: responsiveFontSize(1.6),
                                            fontWeight: '500',
                                            // marginLeft: responsiveWidth(2),
                                            marginTop: responsiveHeight(1),
                                            marginBottom: responsiveHeight(1),
                                          }}>Commission percentage *</Text>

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
                                            placeholder="Enter commission percentage *"
                                            keyboardType="numeric"
                                            value={commissionValue}
                                            // onChangeText={setCommissionValue}
                                            onChangeText={(text) => {
                                              setCommissionValue(text);
                                              // Clear only if there's a commission error to avoid re-render
                                              setModalValidationErrors(prevErrors => {
                                                if (prevErrors.commission) {
                                                  return { ...prevErrors, commission: '' };
                                                }
                                                return prevErrors;
                                              });
                                            }}

                                            placeholderTextColor="grey"
                                          />
                                        </View>
                                        {modalValidationErrors?.commission && (
                                          <Text style={{
                                            color: 'red',
                                            fontSize: 10,
                                            marginLeft: 5,
                                            marginBottom: 15,
                                            marginTop: responsiveHeight(-0.5),
                                            alignSelf: 'flex-start',
                                          }}>
                                            {modalValidationErrors.commission}
                                          </Text>
                                        )}

                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginTop: 10, backgroundColor: '#fff' }}>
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
                                              setEditableData(prevData => ({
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
                                              }));
                                            }}

                                          >
                                            <Text style={{ color: '#888282', fontWeight: '700', fontSize: 16 }}>Cancel</Text>
                                          </TouchableOpacity>
                                          <TouchableOpacity
                                            style={{ flex: 1, height: 44, borderRadius: 10, overflow: 'hidden', marginLeft: 8 }}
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
                                              }}
                                            >
                                              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>
                                                Add
                                              </Text>
                                            </LinearGradient>
                                          </TouchableOpacity>
                                        </View>
                                      </View>
                                    </View>
                                    {/* </View> */}
                                  </Modal>
                                </View>
                              </View>


                              {/* Display added services */}

                              {/* {editableData.employeeSalaryDetails.salaryType
                                .commissionSalary.services &&
                                editableData.employeeSalaryDetails.salaryType
                                  .commissionSalary.services.length > 0 && (
                                  <View style={styles.servicesContainer}>
                                    {editableData.employeeSalaryDetails.salaryType.commissionSalary.services.map(
                                      (service, index) =>
                                        // service.serviceName && (
                                        <View
                                          key={index}
                                          style={{
                                            flexDirection: 'row',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            paddingHorizontal: responsiveWidth(3.5),
                                            // gap: 10,
                                            borderRadius: 5,
                                            width: '100%',
                                            gap: responsiveWidth(3.5),
                                            marginBottom: responsiveHeight(1)
                                          }}>
                                          <View style={{
                                            backgroundColor: '#F9F9F9',
                                            // borderWidth: 1,
                                            // borderColor: 'black',
                                            width: responsiveWidth(75),
                                            // marginLeft: responsiveHeight(1.5),
                                            borderRadius: 10,
                                            // marginTop: responsiveHeight(2),
                                            padding: 15,
                                          }}>
                                            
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

                                            {service.targetValue !== undefined && service.targetValue !== null && service.targetValue !== '' && Number(service.targetValue) !== 0 && (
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
                                                  {service.targetValue}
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
                                      // ),
                                    )}
                                  </View>
                                )} */}

                              {/* {editableData?.employeeSalaryDetails?.salaryType?.commissionSalary?.commissionValue &&
                                editableData?.employeeSalaryDetails?.salaryType?.commissionSalary?.commissionValue > 0 && ( */}
                              {/* {Number(editableData?.employeeSalaryDetails?.salaryType?.commissionSalary?.commissionValue || '0') > 0 && (
                                  <View style={styles.servicesContainer}>
                                    <View style={{
                                      flexDirection: 'row',
                                      justifyContent: 'space-between',
                                      alignItems: 'center',
                                      paddingHorizontal: responsiveWidth(3.5),
                                      borderRadius: 5,
                                      width: '100%',
                                      gap: responsiveWidth(3.5),
                                      marginBottom: responsiveHeight(1)
                                    }}>
                                      <View style={{
                                        backgroundColor: '#F9F9F9',
                                        width: responsiveWidth(75),
                                        borderRadius: 10,
                                        padding: 15,
                                      }}>

                                     
                                        <View style={{
                                          flexDirection: 'row',
                                          justifyContent: 'space-between',
                                        }}>
                                          <Text style={{
                                            color: '#000',
                                            fontSize: responsiveFontSize(1.7),
                                            marginBottom: 3,
                                          }}>
                                            Commission:{' '}
                                          </Text>
                                          <Text style={{
                                            color: '#000',
                                            fontSize: responsiveFontSize(1.7),
                                            marginBottom: 3,
                                          }}>
                                            {editableData?.employeeSalaryDetails?.salaryType?.commissionSalary?.commissionValue}%
                                          </Text>
                                        </View>

                                      
                                        {editableData?.employeeSalaryDetails?.salaryType?.commissionSalary?.targetBased === 'Yes' &&
                                          Number(editableData?.employeeSalaryDetails?.salaryType?.commissionSalary?.targetValue || '0') > 0 && (
                                            <View style={{
                                              flexDirection: 'row',
                                              justifyContent: 'space-between',
                                            }}>
                                              <Text style={{
                                                color: '#000',
                                                fontSize: responsiveFontSize(1.7),
                                                marginBottom: 3,
                                              }}>
                                                Target:
                                              </Text>
                                              <Text style={{
                                                color: '#000',
                                                fontSize: responsiveFontSize(1.7),
                                                marginBottom: 3,
                                              }}>
                                                {editableData?.employeeSalaryDetails?.salaryType?.commissionSalary?.targetValue}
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
                                                ...prevData.employeeSalaryDetails.salaryType,
                                                commissionSalary: {
                                                  ...prevData.employeeSalaryDetails.salaryType.commissionSalary,
                                                  commissionValue: '0',
                                                  targetValue: '0',
                                                  targetBased: '', // <-- Reset this field too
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
                                          <Text style={styles.removeButtonText}>
                                         
                                            {'\u00D7'}
                                          </Text>
                                        </View>
                                      </TouchableOpacity>
                                    </View>
                                  </View>
                                )} */}
                              {editableData?.employeeSalaryDetails?.salaryType?.commissionSalary?.commissionValue &&
                                editableData.employeeSalaryDetails.salaryType.commissionSalary.commissionValue !== '0' && (
                                  <View style={styles.servicesContainer}>
                                    <View style={{
                                      flexDirection: 'row',
                                      justifyContent: 'space-between',
                                      alignItems: 'center',
                                      paddingHorizontal: responsiveWidth(3.5),
                                      borderRadius: 5,
                                      width: '100%',
                                      gap: responsiveWidth(3.5),
                                      marginBottom: responsiveHeight(1),
                                    }}>
                                      <View style={{
                                        backgroundColor: '#F9F9F9',
                                        width: responsiveWidth(75),
                                        borderRadius: 10,
                                        padding: 15,
                                      }}>
                                        {/* Commission - Always show if value is not "0" */}
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                          <Text style={{
                                            color: '#000',
                                            fontSize: responsiveFontSize(1.7),
                                            marginBottom: 3,
                                          }}>
                                            Commission:{' '}
                                          </Text>
                                          <Text style={{
                                            color: '#000',
                                            fontSize: responsiveFontSize(1.7),
                                            marginBottom: 3,
                                          }}>
                                            {editableData.employeeSalaryDetails.salaryType.commissionSalary.commissionValue}%
                                          </Text>
                                        </View>

                                        {/* Target - Only show if targetBased is Yes and targetValue is not "0" */}
                                        {editableData.employeeSalaryDetails.salaryType.commissionSalary.targetBased === 'Yes' &&
                                          String(editableData.employeeSalaryDetails.salaryType.commissionSalary.targetValue || '') !== '0' && (
                                            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                              <Text style={{
                                                color: '#000',
                                                fontSize: responsiveFontSize(1.7),
                                                marginBottom: 3,
                                              }}>
                                                Target:
                                              </Text>
                                              <Text style={{
                                                color: '#000',
                                                fontSize: responsiveFontSize(1.7),
                                                marginBottom: 3,
                                              }}>
                                                {editableData?.employeeSalaryDetails?.salaryType?.commissionSalary?.targetValue}
                                              </Text>
                                            </View>
                                          )}
                                      </View>

                                      {/* Remove button */}
                                      <TouchableOpacity
                                        style={{ marginRight: responsiveHeight(1.5) }}
                                        onPress={() => {
                                          setEditableData(prevData => ({
                                            ...prevData,
                                            employeeSalaryDetails: {
                                              ...prevData.employeeSalaryDetails,
                                              salaryType: {
                                                ...prevData.employeeSalaryDetails.salaryType,
                                                commissionSalary: {
                                                  ...prevData.employeeSalaryDetails.salaryType.commissionSalary,
                                                  commissionValue: '0',
                                                  targetValue: '0',
                                                  targetBased: '',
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
                                          <Text style={styles.removeButtonText}>
                                            {'\u00D7'}
                                          </Text>
                                        </View>
                                      </TouchableOpacity>
                                    </View>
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
                          <View style={{ marginBottom: 0, }}>
                            <Text style={{
                              color: '#666',
                              fontSize: responsiveFontSize(1.6),
                              fontWeight: '500',
                              marginLeft: responsiveWidth(3.5),
                              marginTop: responsiveHeight(1),
                              marginBottom: responsiveHeight(1)
                            }}>Hourly salary *</Text>
                            <TextInput
                              style={{
                                backgroundColor: '#f5f5f5',
                                borderRadius: responsiveWidth(3),
                                paddingHorizontal: responsiveWidth(4),
                                height: responsiveHeight(6),
                                marginBottom: responsiveHeight(0),
                                fontSize: responsiveFontSize(1.7),
                                marginHorizontal: responsiveWidth(3.5),
                                borderWidth: 0,
                                color: '#000',
                                fontWeight: '400'
                              }}
                              placeholder="Enter salary amount per hour"
                              keyboardType="numeric"
                              placeholderTextColor="grey"
                              // value={String(
                              //   editableData?.employeeSalaryDetails?.salaryType
                              //     ?.hourlySalary?.perHourSalary || '',
                              // )}
                              value={displayIfNotZero(editableData?.employeeSalaryDetails?.salaryType?.hourlySalary?.perHourSalary)}

                              onChangeText={value =>
                                setEditableData((prevData: { employeeSalaryDetails: { salaryType: any; }; }) => ({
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
                          <View style={{ marginBottom: 0, }}>
                            <Text style={{
                              color: '#666',
                              fontSize: responsiveFontSize(1.6),
                              fontWeight: '500',
                              marginLeft: responsiveWidth(3.5),
                              marginTop: responsiveHeight(1),
                              marginBottom: responsiveHeight(1)
                            }}>Commission percentage *</Text>
                            <TextInput
                              style={{
                                backgroundColor: '#f5f5f5',
                                borderRadius: responsiveWidth(3),
                                paddingHorizontal: responsiveWidth(4),
                                height: responsiveHeight(6),
                                marginBottom: responsiveHeight(3),
                                fontSize: responsiveFontSize(1.7),
                                marginHorizontal: responsiveWidth(3.5),
                                borderWidth: 0,
                                color: '#000',
                                fontWeight: '400'
                              }}
                              placeholder="Enter commission percentage"
                              keyboardType="numeric"
                              placeholderTextColor="grey"
                              // value={
                              //   editableData.employeeSalaryDetails.salaryType
                              //     .commissionSalary.commissionValue
                              // }
                              value={displayIfNotZero(editableData?.employeeSalaryDetails?.salaryType?.commissionSalary?.commissionValue)}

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
                </View>
              )}


              {/* Add other fields similarly */}

            </ScrollView>
            {/* Action Buttons */}
          </View>
        </KeyboardAvoidingView>
        <View style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: '#fff',
          marginTop: responsiveHeight(5),
          marginBottom: responsiveHeight(-3),
          paddingVertical: 14,
          paddingHorizontal: responsiveWidth(2),
          gap: 2,
        }}>

          <TouchableOpacity
            onPress={() => {
              toggleUpdateForm(false);  // closes modal
              // setEditableData(employee); // resets editableData back to original employee data
              setEditableData(normalizeEmployeeData(employee));
            }}
            disabled={isUpdating} // ✅ Disable during update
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
              opacity: isUpdating ? 0.5 : 1, // ✅ Visual feedback when disabled
            }}>
            <Text style={{ color: '#888282', fontWeight: '700', fontSize: 18 }}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleUpdate}
            style={{
              flex: 1,
              height: responsiveHeight(6),
              borderRadius: 10,
              overflow: 'hidden',
              marginHorizontal: responsiveWidth(2)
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
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: responsiveFontSize(2) }}>
                {' '}
                {isUpdating ? 'Updating...' : 'Update'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </Modal>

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
                  height: responsiveHeight(5.5),
                  borderRadius: responsiveWidth(2),
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginHorizontal: responsiveWidth(1.5),
                }, { backgroundColor: '#F2F2F2', }]}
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
                  height: responsiveHeight(5.5),
                  borderRadius: responsiveWidth(2),
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginHorizontal: responsiveWidth(1.5),
                }, { backgroundColor: '#E194D3', }]}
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
  );
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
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

  },
  backButton: {
    marginLeft: responsiveWidth(1.8),
  },

  headerContent: {
    flex: 1,
    marginLeft: responsiveWidth(4),
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  headerButton: {
    marginRight: responsiveWidth(3),
    marginTop: responsiveHeight(0.5),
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
    marginTop: responsiveHeight(0.5),
  },
  scrollContent: {
    paddingHorizontal: responsiveWidth(5),
    paddingBottom: responsiveHeight(4),
  },
  profileCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    marginTop: responsiveHeight(2),
    paddingVertical: responsiveWidth(4),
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
    marginBottom: responsiveHeight(5),
    // paddingHorizontal: 16,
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
    // paddingHorizontal: responsiveWidth(3.5),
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
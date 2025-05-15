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

interface ApiResponse {
  message: string;
  data?: any;
  success?: boolean;
}

// Update RootStackParamList to include refreshEmployeeList
declare global {
  type RootStackParamList = {
    EmployeeProfile: RouteParams;
    Employee: { refresh: boolean };
  }
}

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

const EmployeeProfileScreen = () => {
  const navigation = useNavigation<EmployeeScreenNavigationProp>();
  const route = useRoute<EmployeeProfileRouteProp>();
  const { employeeId, refreshEmployeeList } = route.params;

  const [org, setOrg]: any = useContext(AuthContext);

  const [isShowShiftTimeModalVisible, setIsShowShiftTimeModalVisible] =
    useState(false);

  const [employee, setEmployee] = useState<EmployeeData | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [salonId, setSalonId] = useState<string | null>('');
  const [customerId, setCustomerId] = useState<string | null>('');
  const [certificates, setCertificates] = useState<Certificate[]>([]);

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
  const [editableData, setEditableData] = useState<EmployeeData>(() => ({
    employeeId,
    employeeName: '',
    employeeEmail: '',
    employeeMobileNumber: '',
    employeeAddress: '',
    employeeGender: '',
    employeeJobRole: '',
    employeeDOB: '',
    employeeJoiningDate: '',
    employeeType: 'Full-time',
    employeeSkills: [],
    employeeCertificates: [],
    employeeShiftTime: [],
    employeeSalaryDetails: {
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
  }));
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
  const [activeTimeField, setActiveTimeField] = useState<ActiveTimeField | null>(null);
  const [workingHours, setWorkingHours] = useState<WorkingHours>({
    Mon: { start: '', end: '', period: 'AM' },
    Tue: { start: '', end: '', period: 'AM' },
    Wed: { start: '', end: '', period: 'AM' },
    Thu: { start: '', end: '', period: 'AM' },
    Fri: { start: '', end: '', period: 'AM' },
    Sat: { start: '', end: '', period: 'AM' },
    Sun: { start: '', end: '', period: 'AM' },
  });
  const [salaryTypeData, setSalaryTypeData] = useState<
  {label: string; value: string}[]
>([]);
const employeeTypeOptions: Record<EmployeeType, { label: string; value: string }[]> = {
  'Full-time': [
    { label: 'Full-time', value: 'Full-time' },
  ],
  'Part-time': [
    { label: 'Part-time', value: 'Part-time' },
  ],
  'Contract': [
    { label: 'Contract', value: 'Contract' },
  ],
  'Temporary': [
    { label: 'Temporary', value: 'Temporary' },
  ],
};
// Add this useEffect to fetch skills
useEffect(() => {
  getSkills();
}, []);
const getSkills = async () => {
  try {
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
        if (!employeeId || !org?.customerId || !org?.salonId) {
          console.log('Missing required data:', { employeeId, customerId: org?.customerId, salonId: org?.salonId });
          return;
        }
  
        setLoading(true);
  
        const response = await getSingleEmployee(
          org.customerId,
          org.salonId,
          employeeId,
        );
  
        console.log('API Response:', response);
  
        if (response?.data) {
          const employeeData = response.data;
          setEmployee(employeeData);
          setEditableData({
            ...employeeData,
            employeeSkills: employeeData.employeeSkills || [],
            employeeCertificates: employeeData.employeeCertificates || [],
            employeeShiftTime: employeeData.employeeShiftTime || [],
            employeeSalaryDetails: {
              type: employeeData.employeeSalaryDetails?.type || '',
              salaryType: {
                fixedSalary: {
                  fixedSalaryValue: employeeData.employeeSalaryDetails?.salaryType?.fixedSalary?.fixedSalaryValue || '',
                },
                commissionSalary: {
                  targetBased: employeeData.employeeSalaryDetails?.salaryType?.commissionSalary?.targetBased || 'No',
                  services: employeeData.employeeSalaryDetails?.salaryType?.commissionSalary?.services || [],
                  commissionValue: employeeData.employeeSalaryDetails?.salaryType?.commissionSalary?.commissionValue || '',
                },
                hourlySalary: {
                  perHourSalary: employeeData.employeeSalaryDetails?.salaryType?.hourlySalary?.perHourSalary || '',
                }
              }
            }
          });
        } else {
          console.error('No data received from API');
          Toast.show({
            type: 'error',
            text1: 'Error',
            text2: 'Failed to load employee data',
            position: 'top',
          });
        }
      } catch (error) {
        console.error('Error fetching employee profile:', error);
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Failed to load employee data',
          position: 'top',
        });
      } finally {
        if (isMounted) {
          setLoading(false);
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
const handleSkillSelect = (selectedSkills: Skill[]) => {
  setSkills(selectedSkills);
  setEditableData(prevData => ({
    ...prevData,
    employeeSkills: selectedSkills.map(skill => ({
      _id: skill._id,
      skillId: skill.skillId,
      skillName: skill.skillName
    }))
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

const handleAddSkill = () => {
  if (newSkill.trim()) {
    const newSkillItem: Skill = {
      _id: Date.now().toString(), // Generate a temporary ID
      skillId: Date.now().toString(),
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
    if (!employee?.employeeId) {
      Alert.alert('Error', 'Employee ID is missing');
      return;
    }

    setEditableData({
      ...employee,
      employeeId: employee.employeeId,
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
      setSalaryTypeData(employeeTypeOptions[employee.employeeType]);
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
  //       setSalaryTypeData(employeeTypeOptions[employee.employeeType] || []);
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
    setEditableData((prevData: EmployeeData) => ({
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

  const handleDateChange = (event: { type: string }, selectedDate?: Date) => {
    const formattedDate = selectedDate ? moment(selectedDate).format('DD/MM/YYYY') : '';
  
    if (event.type === 'date') {
      setSelectedDate(formattedDate);
      setEditableData((prevData: EmployeeData) => ({
        ...prevData,
        employeeJoiningDate: formattedDate,
      }));
      setJoiningCalendarVisible(false);
    } else if (event.type === 'dob') {
      setSelectedDOB(formattedDate);
      setEditableData((prevData: EmployeeData) => ({
        ...prevData,
        employeeDOB: formattedDate,
      }));
      setCalendarVisible(false);
    }
  };

  const handleTimeChange = (time: Date) => {
    if (!activeTimeField) return;

    const formattedTime = moment(time).format('HH:mm');
    setWorkingHours((prev: WorkingHours) => ({
      ...prev,
      [activeTimeField.day]: {
        ...prev[activeTimeField.day],
        [activeTimeField.field]: formattedTime,
      } as WorkingHourSlot,
    }));
    setTimePickerVisible(false);
  };

  const handleSaveShiftTimes = () => {
    const shiftTimes = Object.entries(workingHours)
      .filter(([_, times]) => times.start !== '00:00' && times.end !== '00:00')
      .map(([day, times]) => ({
        day: day as DayOfWeek,
        startTime: times.start,
        endTime: times.end,
        start: times.start,
        end: times.end,
        startPeriod: times.period,
        endPeriod: times.period,
        period: times.period,
      }));

    setEditableData((prev: EmployeeData) => ({
      ...prev,
      employeeShiftTime: shiftTimes,
    }));
    setShiftTimeModalVisible(false);
  };

  const handleUpdate = async () => {
    try {
      const response = await UpdateEmployee({
        ...editableData,
        employeeId
      });
      // Accept both .success and HTTP 200 as success
      if ((response.data && response.data.success) || response.status === 200) {
        if (refreshEmployeeList) {
          await refreshEmployeeList();
        }
        setIsEditModalVisible(false); // Close the modal
        Toast.show({
          type: 'success',
          text1: 'Employee updated successfully',
          position: 'top',
        });
        navigation.navigate('Employee', { refresh: true });
      } else {
        throw new Error(response.data?.message || 'Failed to update employee');
      }
    } catch (error) {
      handleError(error);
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
    {label: 'Male', value: 'Male'},
    {label: 'Female', value: 'Female'},
    {label: 'Other', value: 'Other'},
  ];

  const employeeTypeData = [
    {label: 'Full-time', value: 'Full-time'},
    {label: 'Freelance', value: 'Freelance'},
  ];


  // Define possible employee types
  type EmployeeType = 'Full-time' | 'Part-time' | 'Contract' | 'Temporary';

  // Function to handle Employee Type change
  const handleEmployeeTypeChange = (value: EmployeeType) => {
    handleInputChange('employeeType', value); // Update employee type
    setSalaryTypeData(employeeTypeOptions[value]); // Update salary type options based on employee type
    handleInputChange('employeeSalaryType', ''); // Reset salary type when employee type changes

    console.log('Updated salary type data: ', employeeTypeOptions[value]);
  };

  const apiHeaders = {
    'Content-Type': 'application/json',
    'Ocp-Apim-Subscription-Key': '617db5eebdb54e3fba3e664c90d94890'
    // Add auth token if needed
  };

  const handleDeleteEmployee = async () => {
    try {
      console.log('Deleting with:', { customerId, salonId, employeeId });
      if (!customerId || !salonId || !employeeId) {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Missing customerId, salonId, or employeeId',
        });
        return;
      }
      const response = await deleteEmployee({
        customerId,
        salonId,
        employeeId,
      });
      
      if (response.status === 200) {
        refreshEmployeeList?.();
        navigation.goBack();
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: response.data.message || 'Employee deleted successfully',
        });
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to delete employee',
      });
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

    setEditableData((prevData: EmployeeData) => ({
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
  const handleRefreshEmployeeList = async () => {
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
  const handleCertificateUpload = (certificate: Certificate) => {
    setEditableData(prevData => ({
      ...prevData,
      employeeCertificates: [
        ...(prevData.employeeCertificates || []),
        certificate
      ]
    }));
  };
  // Handle image selection for certificate
  const handleImagePicker = () => {
    ImagePicker.launchImageLibrary({
      mediaType: 'photo',
      includeBase64: true,
      quality: 0.5,
    }, (response) => {
      if (response.didCancel) {
        console.log('User cancelled image picker');
      } else if (response.errorCode) {
        console.log('ImagePicker Error: ', response.errorMessage);
      } else if (response.assets && response.assets.length > 0) {
        const selectedImage = response.assets[0].base64 || null;
        setCertificateBase64(selectedImage);
        setCertificatePreview(selectedImage);
      }
    });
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

  const handleCertificatePress = async (certificate: Certificate) => {
    try {
      Toast.show({
        type: 'info',
        text1: 'Opening certificate...',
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
        text1: 'Error opening certificate',
      });
    }
  };

  const handleTargetBasedChange = (value: string) => {
    setEditableData((prevData: EmployeeData) => {
      return {
        ...prevData,
        employeeSalaryDetails: {
          ...prevData.employeeSalaryDetails,
          salaryType: {
            ...prevData.employeeSalaryDetails.salaryType,
            commissionSalary: {
              ...prevData.employeeSalaryDetails.salaryType.commissionSalary,
              targetBased: value,
            },
          },
        },
      };
    });
  };

  const handleCommissionServiceChange = (service: Service) => {
    setEditableData((prevData: EmployeeData) => {
      const currentServices = prevData.employeeSalaryDetails.salaryType.commissionSalary.services;
      const serviceExists = currentServices.some(s => s.serviceId === service.serviceId);
      
      const updatedData: EmployeeData = {
        ...prevData,
        employeeSalaryDetails: {
          ...prevData.employeeSalaryDetails,
          salaryType: {
            ...prevData.employeeSalaryDetails.salaryType,
            commissionSalary: {
              ...prevData.employeeSalaryDetails.salaryType.commissionSalary,
              services: serviceExists
                ? currentServices.filter(s => s.serviceId !== service.serviceId)
                : [...currentServices, service]
            }
          }
        }
      };
      
      return updatedData;
    });
  };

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
                    <Image
              source={require('../../assets/Icons/user.png')}
              style={styles.profileImage}
            />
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
          <View style={styles.skillsContainer}>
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
          marginHorizontal: responsiveWidth(6),
          justifyContent: 'flex-end',
        }}
      >
        <KeyboardAvoidingView>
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
              }}>Edit Employee</Text>
            </LinearGradient>

            {/* White Modal Body */}
            <View style={{
              backgroundColor: '#fff',
              borderBottomLeftRadius: 20,
              borderBottomRightRadius: 20,
              paddingTop: 24,
              paddingBottom: 16,
              paddingHorizontal: 20,
              shadowColor: '#000',
              shadowOpacity: 0.08,
              shadowRadius: 8,
              elevation: 5,
            }}>
              <ScrollView
                contentContainerStyle={{
                  paddingBottom: 20,
                }}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                {/* Personal Information */}
                <TextInput
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: 10,
                    paddingHorizontal: 15,
                    height: 48,
                    marginBottom: 16,
                    fontSize: 16,
                    borderWidth: 0,
                    color: '#222',
                  }}
                  placeholder="Name *"
                  value={editableData.employeeName}
                  onChangeText={(text) => handleInputChange('employeeName', text)}
                  placeholderTextColor={'#888'}
                />

                <TextInput
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: 10,
                    paddingHorizontal: 15,
                    height: 48,
                    marginBottom: 16,
                    fontSize: 16,
                    borderWidth: 0,
                    color: '#222',
                  }}
                  placeholder="Email *"
                  value={editableData.employeeEmail}
                  onChangeText={(text) => handleInputChange('employeeEmail', text)}
                  keyboardType="email-address"
                  placeholderTextColor={'#888'}
                />

                <TextInput
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: 10,
                    paddingHorizontal: 15,
                    height: 48,
                    marginBottom: 16,
                    fontSize: 16,
                    borderWidth: 0,
                    color: '#222',
                  }}
                  placeholder="Phone *"
                  value={editableData.employeeMobileNumber}
                  onChangeText={(text) => handleInputChange('employeeMobileNumber', text)}
                  keyboardType="phone-pad"
                  placeholderTextColor={'#888'}
                />

                <TextInput
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: 10,
                    paddingHorizontal: 15,
                    height: 48,
                    marginBottom: 16,
                    fontSize: 16,
                    borderWidth: 0,
                    color: '#222',
                  }}
                  placeholder="Address"
                  value={editableData.employeeAddress}
                  onChangeText={(text) => handleInputChange('employeeAddress', text)}
                  multiline
                  placeholderTextColor={'#888'}
                />

                {/* Skills Section */}
                <View style={{ marginBottom: 16 }}>
                  {/* Selected Skills */}
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 }}>
                    {editableData.employeeSkills.length === 0 ? (
                      <Text style={{ color: '#888' }}>No skills selected</Text>
                    ) : (
                      editableData.employeeSkills.map((skill, idx) => (
                        <View
                          key={skill.skillId || idx}
                          style={{
                            backgroundColor: '#e0e0e0',
                            borderRadius: 8,
                            padding: 6,
                            margin: 4,
                            flexDirection: 'row',
                            alignItems: 'center',
                          }}>
                          <Text>{skill.skillName}</Text>
                          <TouchableOpacity onPress={() => removeSkill(skill)}>
                            <Text style={{ color: 'red', marginLeft: 6 }}>x</Text>
                          </TouchableOpacity>
                        </View>
                      ))
                    )}
                  </View>
                  {/* Add Manual Skill */}
                  <View style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: 10,
                    paddingHorizontal: 15,
                    height: 48,
                    marginBottom: 16,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}>
                    <TextInput
                      style={{
                        flex: 1,
                        backgroundColor: '#f5f5f5',
                        borderRadius: 10,
                        fontSize: 16,
                        borderWidth: 0,
                      }}
                      placeholder="Add new skill"
                      value={newSkill}
                      onChangeText={setNewSkill}
                      placeholderTextColor={'grey'}
                    />
                    <TouchableOpacity
                      onPress={handleAddSkill}
                      style={{
                        backgroundColor: '#8A2BE2',
                        borderRadius: 8,
                        paddingVertical: 8,
                        paddingHorizontal: 18,
                        marginLeft: 8,
                        height: 36,
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}>
                      <Text style={{ color: '#fff', fontSize: 16 }}>Add</Text>
                    </TouchableOpacity>
                  </View>
                </View>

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
                    {(editableData.employeeCertificates || []).length === 0 ? (
                      <Text style={{ color: '#888' }}>No certificates uploaded</Text>
                    ) : (
                      (editableData.employeeCertificates || []).map((cert, idx) => (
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

                {/* Employee Type Dropdown */}
                <View style={{ marginBottom: 16 }}>
                  <Dropdown
                    style={{
                      backgroundColor: '#f5f5f5',
                      borderRadius: 10,
                      paddingHorizontal: 15,
                      height: 48,
                      marginBottom: 16,
                      fontSize: 16,
                      borderWidth: 0,
                    }}
                    data={employeeTypeData}
                    labelField="label"
                    valueField="value"
                    placeholder="Select Employee Type"
                    value={editableData.employeeType}
                    onChange={item => handleEmployeeTypeChange(item.value)}
                  />
                </View>

                {/* Salary Details Section */}
                <View style={{ marginBottom: 16 }}>
                  <Dropdown
                    style={{
                      backgroundColor: '#f5f5f5',
                      borderRadius: 10,
                      paddingHorizontal: 15,
                      height: 48,
                      marginBottom: 16,
                      fontSize: 16,
                      borderWidth: 0,
                    }}
                    data={salaryTypeData}
                    labelField="label"
                    valueField="value"
                    placeholder="Select Salary Type"
                    value={editableData.employeeSalaryDetails?.type || ''}
                    onChange={item => handleSalaryTypeChange(item.value)}
                  />
                  {/* Show salary fields based on type */}
                  {editableData.employeeSalaryDetails?.type === 'Fixed' && (
                    <TextInput
                      style={{ backgroundColor: '#f5f5f5', borderRadius: 10, paddingHorizontal: 15, height: 48, marginBottom: 8, fontSize: 16, borderWidth: 0 }}
                      placeholder="Fixed Salary Amount"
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
                  )}
                  {editableData.employeeSalaryDetails?.type === 'Commission' && (
                    <TextInput
                      style={{ backgroundColor: '#f5f5f5', borderRadius: 10, paddingHorizontal: 15, height: 48, marginBottom: 8, fontSize: 16, borderWidth: 0 }}
                      placeholder="Commission Percentage"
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
                  )}
                  {editableData.employeeSalaryDetails?.type === 'Hourly' && (
                    <TextInput
                      style={{ backgroundColor: '#f5f5f5', borderRadius: 10, paddingHorizontal: 15, height: 48, marginBottom: 8, fontSize: 16, borderWidth: 0 }}
                      placeholder="Per Hour Salary"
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
                  )}
                </View>

                {/* Buttons Row */}
                <View style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: 10,
                  gap: 12,
                }}>
                  <TouchableOpacity
                    style={{
                      backgroundColor: '#fff',
                      borderRadius: 10,
                      borderWidth: 1.5,
                      borderColor: '#E8E7E7',
                      flex: 1,
                      height: 48,
                      justifyContent: 'center',
                      alignItems: 'center',
                      marginRight: 6,
                    }}
                    onPress={() => setIsEditModalVisible(false)}
                  >
                    <Text style={{ color: '#888282', fontWeight: '700', fontSize: 18 }}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={{ flex: 1, height: 48, borderRadius: 10, overflow: 'hidden', marginLeft: 6 }}
                    onPress={handleUpdate}
                    disabled={isUpdating}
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
                      }}
                    >
                      <Text style={{ color: '#fff', fontWeight: '700', fontSize: 18 }}>
                        {isUpdating ? 'Updating...' : 'Update'}
                      </Text>
                    </LinearGradient>
                  </TouchableOpacity>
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

const styles = StyleSheet.create({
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
  profileImage: {
    width: responsiveWidth(25),
    height: responsiveWidth(25),
    borderRadius: responsiveWidth(12.5),
    marginBottom: responsiveHeight(1),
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
  marginHorizontal: responsiveWidth(4),
  },
  skillsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: responsiveHeight(1),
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
    marginHorizontal: responsiveWidth(4),
  
    width: responsiveWidth(100),
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: responsiveHeight(2),
  },
  certificateCard: {
    backgroundColor: '#F0F0F0',
    padding: responsiveWidth(2),
    borderRadius: 8,
   
    alignItems: 'center',
    width: responsiveWidth(30),
    height: responsiveWidth(15),
    justifyContent: 'center',
    flexDirection: 'row',
    marginLeft: responsiveWidth(25),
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
    marginTop: responsiveHeight(2),
  },
  editButton: {
    marginBottom: responsiveHeight(2),
  },
  gradientButton: {
    borderRadius: 10,
    padding: responsiveHeight(1.5),
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
  },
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
  },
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
  modalScrollContent: {
    padding: responsiveWidth(4),
  },
  modalForm: {
    paddingBottom: responsiveHeight(4),
  },
  formSection: {
    marginBottom: responsiveHeight(3),
  },
  formSectionTitle: {
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
    color: '#333',
    marginBottom: responsiveHeight(2),
  },
  inputContainer: {
    marginBottom: responsiveHeight(2),
  },
  inputLabel: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
    marginBottom: responsiveHeight(0.5),
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: responsiveWidth(3),
    fontSize: responsiveFontSize(1.6),
  },
  dropdown: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: responsiveWidth(3),
  },
  dateInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: responsiveWidth(3),
  },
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
});

export default EmployeeProfileScreen;
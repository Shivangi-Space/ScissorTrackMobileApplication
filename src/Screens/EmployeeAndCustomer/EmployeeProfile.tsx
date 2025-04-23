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
} from 'react-native';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import {RootStackParamList} from '../../Navigation/AuthStack';
import {ActivityIndicator} from 'react-native-paper';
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


//To print
import RNPrint from 'react-native-print';
import FileViewer from 'react-native-file-viewer';
import RNFS from 'react-native-fs';
import CustomDatePicker from '../CustomDatePicker';
import {Dropdown} from 'react-native-element-dropdown';
import DocumentPicker from 'react-native-document-picker';

// import RNFetchBlob from 'react-native-blob-util';

interface Service {
  serviceId: string;
  serviceName: string;
  serviceAmount?: number;
}

type EmployeeProfileRouteProp = RouteProp<
  RootStackParamList,
  'EmployeeProfile'
>;
// Define Skill interface
interface Skill {
  skillId?: string; // skillId is optional for manual skills
  skillName: string;
}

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
          setEditableData(response);
        }
  
        // Handle skills
        if (response?.employeeSkills) {
          setSelectedSkills(response.employeeSkills);
          setSkills(response.employeeSkills);
        } else {
          setSelectedSkills([]);
          setSkills([]);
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
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={styles.backbutton}>
        <Image
          source={require('../../assets/Icons/arrowleft.png')}
          style={{
            height: responsiveHeight(4),
            width: responsiveWidth(8),
          }}
        />
      </TouchableOpacity>

      {/* Profile screen */}
      <View style={styles.profileSection}>
        <View style={styles.leftProfileSection}>
          <View style={styles.profileImageContainer}>
             <View
          style={{
            marginLeft: responsiveWidth(3),
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: '#F4F6F8',
            borderRadius: 60,
            width: 40,
            height: 40,
          }}>
          {/* <Image
            source={
              employee?.employeeGender === 'Male'
                ? require('../../assets/Icons/maleAvatar.png')
                : require('../../assets/Icons/femaleAvatar.png')
            }
            style={{
              height: 30,
              width: 30,
              borderRadius: 50,
            }}
          /> */}
          <Image
                source={
                  employee?.employeeGender === 'Female'
                    ? require('../../assets/Icons/femaleAvatar.png')
                    : employee?.employeeGender === 'Male'
                    ? require('../../assets/Icons/maleAvatar.png')
                    : require('../../assets/Icons/userAvatar.png')
                }
                style={{
                  height: 30,
                  width: 30,
                  borderRadius: 50,
                }}
              />
        </View>
          </View>
          <View style={styles.profileDetails}>
            <Text style={styles.name}>{employee?.employeeName}</Text>
            <Text style={styles.jobRoleStyle}>{employee?.employeeJobRole}</Text>
          </View>
        </View>

        {/* Edit and delete options */}
        <View style={styles.rightSideProfileSection}>
          <TouchableOpacity onPress={handleEditPress} style={styles.editBtn}>
            <Image
              source={require('../../assets/Icons/commonEdit.png')}
              style={{
                height: 24,
                width: 24,
              }}
            />
          </TouchableOpacity>

          {/* Edit modal */}
          <Modal isVisible={isEditModalVisible}
          useNativeDriver={true}
          hideModalContentWhileAnimating={true}  // Add this line
          animationInTiming={300}  // Add this line
          animationOutTiming={300}>
            {/* <View style={styles.container2}> */}
            <KeyboardAvoidingView>
            <View style={styles.AddServiceBox}>
            <View style={styles.updateEmployeeView}>
                <Text style={styles.FormHeading}>Update Employee</Text>
              </View>
              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{paddingBottom: responsiveHeight(5)}}
                style={styles.scrollContainer}>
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
                </View>

                {/*  Date of birth */}
                <View style={{position: 'relative', zIndex: 999}}>
                  <TouchableOpacity
                    //   for calendar -> inputs2
                    style={styles.inputss2}
                    onPress={() => setShowDatePicker(true)}>
                    <Text
                      style={{
                        color: editableData.employeeDOB ? 'black' : 'grey',
                        fontSize: responsiveFontSize(1.5),
                        marginLeft: 6,
                      }}>
                      {/* {selectedDOB || 'Date of birth'} */}
                      {editableData.employeeDOB || 'Date of birth'}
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
        ? moment(editableData.employeeDOB, 'DD/MM/YYYY').toDate()
        : new Date()
    }
    mode="date"
    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
    onChange={(event, selectedDate) => {
      setShowDatePicker(false);
      if (selectedDate) {
        setDate(selectedDate);
        const formattedDate = selectedDate.toISOString().split('T')[0];
        const displayFormat = moment(formattedDate).format('DD/MM/YYYY');
        setSelectedDOB(displayFormat);
        handleInputChange('employeeDOB', formattedDate);
      }
    }}
    maximumDate={new Date()}
  />
)}
                </View>

                {/* Gender Selection */}
                <View>
                  <Dropdown
                    style={styles.input}
                    itemTextStyle={{color: 'black'}}
                    placeholderStyle={styles.placeholderStyle}
                    selectedTextStyle={styles.selectedTextStyle}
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
                    placeholder="Job Role"
                    placeholderTextColor={'grey'}
                    value={editableData.employeeJobRole}
                    onChangeText={text =>
                      handleInputChange('employeeJobRole', text)
                    }
                  />
                </View>

                {/* Joining Date */}
                <View>
                  <TouchableOpacity
                    onPress={() =>
                      setJoiningCalendarVisible(!joiningCalendarVisible)
                    }
                    style={styles.inputss2}>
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
                </View>

                {/* Shift Time */}
                <View style={styles.rowContainer}>
                  <TouchableOpacity
                    style={styles.input}
                    onPress={() => setShiftTimeModalVisible(true)}>
                    <Text
                      style={[
                        styles.inputText,
                        {
                          color: editableData?.employeeShiftTime?.length
                            ? 'black'
                            : 'grey',
                        },
                      ]}>
                      {editableData?.employeeShiftTime?.length
                        ? 'View shift time'
                        : 'Shift time *'}
                    </Text>
                  </TouchableOpacity>

                  <Modal
                    visible={shiftTimeModalVisible}
                    transparent={true}
                    animationType="slide"
                    onRequestClose={() => setShiftTimeModalVisible(false)}>
                    <View style={styles.shiftModalContainer}>
                      <View style={styles.shiftModalContent}>
                        <View style={styles.shiftModalHeader}>
                          <Text style={styles.shiftModalTitle}>
                            Add Shift Time
                          </Text>
                          <TouchableOpacity
                            onPress={() => setShiftTimeModalVisible(false)}>
                            <Text style={styles.closeButtonText}>✕</Text>
                          </TouchableOpacity>
                        </View>

                        <ScrollView style={styles.timePickerContainer}>
                          {Object.entries(workingHours).map(([day, hours]) => (
                            <View key={day} style={styles.dayRow}>
                              <Text style={styles.dayText}>{day}</Text>
                              <View style={styles.timeInputContainer}>
                                <TouchableOpacity
                                  style={styles.timeInput}
                                  onPress={() => {
                                    setActiveTimeField({day, field: 'start'});
                                    setTimePickerVisible(true);
                                  }}>
                                  <Text style={styles.timeText}>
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
                                  style={styles.periodButton}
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
                                  <Text style={styles.periodText}>
                                    {hours.period ||
                                      employee?.employeeShiftTime?.find(
                                        shift => shift.day === day,
                                      )?.startPeriod ||
                                      'AM'}
                                  </Text>
                                </TouchableOpacity>

                                <Text style={styles.toText}>to</Text>

                                <TouchableOpacity
                                  style={styles.timeInput}
                                  onPress={() => {
                                    setActiveTimeField({day, field: 'end'});
                                    setTimePickerVisible(true);
                                  }}>
                                  {/* <Text style={styles.timeText}>
                                    {hours.end ||
                                      employee?.employeeShiftTime?.find(
                                        shift => shift.day === day,
                                      )?.end ||
                                      '00:00'}
                                  </Text> */}
                                  <Text style={styles.timeText}>
  {hours.end ||
    (Array.isArray(employee?.employeeShiftTime) &&
      employee.employeeShiftTime.find(shift => shift.day === day)?.end) ||
    '00:00'}
</Text>

                                </TouchableOpacity>

                                <TouchableOpacity
                                  style={styles.periodButton}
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
                                  <Text style={styles.periodText}>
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
                            <View style={styles.CancelBtn}>
                                  <Text style={styles.CancelText}>Cancel</Text>
                                </View>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={styles.addShiftButton}
                            onPress={handleSaveShiftTimes}>
                              
                            <Text style={styles.addShiftButtonText}>Add</Text>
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
                <View style={styles.rowContainer}>
                <Dropdown
  style={styles.inputField}
  itemTextStyle={{color: 'black'}}
  placeholderStyle={[
    styles.placeholderStyle,
    { color: selectedSkills.length > 0 ? 'black' : 'grey' }
  ]}
  selectedTextStyle={styles.selectedTextStyle}
  data={skills}  // This should now reflect the employee's skills
  maxHeight={300}
  labelField="skillName"
  valueField="skillId"
  placeholder={
    selectedSkills.length > 0
      ? selectedSkills.map(skill => skill.skillName).join(', ')
      : isLoadingSkills 
        ? "Loading skills..." 
        : "Select skills"
  }
  value={
    selectedSkills.length > 0
      ? selectedSkills.map(skill => skill.skillId) 
      : [] // Ensure this value is always an array of skill IDs
  }
  search
  searchPlaceholder="Search skills..."
  multiple={true}
  disable={isLoadingSkills}
  renderItem={item => (
    <View style={styles.dropdownItem}>
      <Text style={[
        styles.dropdownItemText,
        { color: selectedSkills.some(skill => skill.skillId === item.skillId) ? '#8A2BE2' : 'black' }
      ]}> {item.skillName}</Text>
          </View>
  )}
  renderSelectedItem={() => (
    <View style={[styles.selectedItem, {width: '100%'}]}>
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
  iconStyle={{
    tintColor: '#8A2BE2',
    marginRight: responsiveWidth(5),
  }}
/>


  {/* Add Skill Button */}
  <TouchableOpacity
    onPress={() => setShowAddSkillModal(true)}
    style={styles.AddButtonWithInputField}>
    <View style={styles.AddButtonWithInputFieldCircular}>
      <Text style={styles.AddBtnTextWithInputField}>+</Text>
    </View>
  </TouchableOpacity>

  {/* Add Skill Modal */}
  <Modal
    visible={showAddSkillModal}
    transparent={true}
    animationType="none">
    <View style={styles.modalSkillContainer}>
      <View style={styles.overlay} />
      <View style={styles.modalContent}>
        <Text style={styles.modalText}>Add Skill</Text>

        {/* Input field for new skill */}
        <TextInput
          style={styles.popUpInputField}
          placeholder="Enter skill name"
          value={newSkill}
          onChangeText={setNewSkill}
        />

        {/* Buttons */}
        <View style={styles.skillsBtnFlex}>
          <TouchableOpacity
            onPress={() => setShowAddSkillModal(false)}
            style={styles.popUpCancelBtn}>
            <Text style={styles.popUpCancelText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleAddManualSkill}
            style={styles.popUpAddBtn}>
            <Text style={styles.popUpAddBtnText}>Add</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  </Modal>

  {/* Display Selected Skills */}
  <View style={styles.selectedSkillsContainer}>
    {selectedSkills.map((skill, index) => (
      <View key={index} style={styles.skillTag}>
        <Text>{skill.skillName}</Text>
        <TouchableOpacity onPress={() => removeSkill(skill)}>
          <Text style={styles.removeSkill}>X</Text>
        </TouchableOpacity>
      </View>
    ))}
  </View>
</View>


                {/* Certificate upload section */}
                <View style={styles.rowContainer}>
                      <TouchableOpacity>
                        <View style={styles.input}>
                          {/* <Text style={styles.inputText}>
                            Upload Certificate
                          </Text> */}
                          <Text style={[styles.inputText, { color: editableData?.employeeCertificates?.length > 0 ? 'black' : 'grey' }]}>
        {editableData?.employeeCertificates?.length > 0
          ? editableData.employeeCertificates[editableData.employeeCertificates.length - 1].certificateName
          : 'Upload Certificate'}
      </Text>
                        </View>
                      </TouchableOpacity>
                      {/* <TouchableOpacity
                        onPress={handleCertificateUpload}
                        style={styles.AddButtonWithInputField}>
                        <View style={styles.AddButtonWithInputFieldCircular}>
                          <Text style={styles.AddBtnTextWithInputField}>+</Text>
                        </View>
                      </TouchableOpacity> */}
                    </View>

                {/* Certificate preview */}
                {certificatePreview && (
  <View style={{
    alignItems: 'center',
    marginTop: 10,
    height: 120,
    width: responsiveWidth(80),
    justifyContent: 'center',
    alignContent: 'center',
    marginLeft: 20,
  }}>
    {certificatePreview === 'pdf' ? (
      <View style={{
        width: 120,
        height: 120,
        borderRadius: 5,
        backgroundColor: '#f5f5f5',
        justifyContent: 'center',
        alignItems: 'center',
      }}>
        <MaterialIcons name="picture-as-pdf" size={50} color="#8A2BE2" />
        <Text style={{ marginTop: 5, fontSize: 12 }}>PDF Document</Text>
      </View>
    ) : (
      <Image
        source={{uri: certificatePreview}}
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
        right: 75,
        backgroundColor: '#F8F8F8',
        borderRadius: 12,
        width: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
      }}>
      <Text style={{
        color: '#000',
        fontWeight: 'bold',
        fontSize: 10,
      }}>
        X
      </Text>
    </TouchableOpacity>
  </View>
)}

<ScrollView 
  horizontal 
  style={{
    marginTop: 10,
    marginLeft: 20,
    marginBottom: 10,
  }}>
  {editableData?.employeeCertificates?.map((cert, index) => (
    <TouchableOpacity 
      key={index} 
      onPress={() => handleCertificatePress(cert)}
      style={{
        marginRight: 15,
        alignItems: 'center',
        width: 120,
      }}>
      <Text 
        style={{
          marginBottom: 5,
          fontSize: 12,
          textAlign: 'center',
        }} 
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
      </View>
      <TouchableOpacity
        onPress={() => {
          setEditableData(prev => ({
            ...prev,
            employeeCertificates: prev.employeeCertificates.filter((_, i) => i !== index)
          }));
        }}
        style={{
          position: 'absolute',
          top: -5,
          right: -5,
          backgroundColor: '#F8F8F8',
          borderRadius: 12,
          width: 20,
          height: 20,
          justifyContent: 'center',
          alignItems: 'center',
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

                {/* Employee type Section */}
                <View>
                      <Dropdown
                        style={styles.input}
                        itemTextStyle={{color: 'black'}}
                        placeholderStyle={styles.placeholderStyle}
                        selectedTextStyle={styles.selectedTextStyle}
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
                    </View>

                    {/* Salary Type */}

                    <Dropdown
                      key={salaryTypeData.length}
                      style={styles.dropdown}
                      itemTextStyle={styles.dropdownItemText}
                      placeholderStyle={[styles.placeholderStyle, {
                        marginLeft: 10,
                      }]}
                      selectedTextStyle={[
                        styles.selectedTextStyle,
                        { marginLeft: 10 }
                      ]}
                      data={salaryTypeData}
                      maxHeight={300}
                      labelField="label"
                      valueField="value"
                      placeholder=" Salary Type"
                      value={editableData?.employeeSalaryDetails?.type}
                      // value={editableData?.employeeSalaryDetails?.type || ''}
                      onChange={item => {
                        handleSalaryTypeChange(item.value);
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

                    {/* New view */}
                    {editableData.employeeType === 'Full-time' && (
                      <>
                        {editableData.employeeSalaryDetails.type ===
                          'Fixed' && (
                          <View style={styles.inputContainer}>
                            <TextInput
                              style={styles.input}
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
                                      fixedSalary: {fixedSalaryValue: value},
                                    },
                                  },
                                }))
                              }
                            />
                          </View>
                        )}

                        {editableData.employeeSalaryDetails.type ===
                          'Commission' && (
                          <View style={styles.inputContainer}>
                            <TextInput
                              style={styles.input}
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
                          <View style={styles.inputContainer}>
                            <TextInput
                              style={styles.input}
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
                                      fixedSalary: {fixedSalaryValue: value},
                                    },
                                  },
                                }))
                              }
                            />

                            <View style={styles.targetContainer}>
                              <View style={styles.questionContainer}>
                                <Text style={styles.InputHeading}>
                                  Do you want to add target?
                                </Text>
                                <View style={styles.radioContainer}>
                                  <TouchableOpacity
                                    style={styles.checkboxRow}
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
                                    <View style={styles.circularCheckbox}>
                                      {editableData.employeeSalaryDetails
                                        .salaryType.commissionSalary
                                        .targetBased === 'Yes' && (
                                        <View
                                          style={
                                            styles.circularCheckboxSelected
                                          }
                                        />
                                      )}
                                    </View>
                                    <Text style={styles.radioText}>Yes</Text>
                                  </TouchableOpacity>

                                  <TouchableOpacity
                                    style={styles.checkboxRow}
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
                                    <View style={styles.circularCheckbox}>
                                      {editableData.employeeSalaryDetails
                                        .salaryType.commissionSalary
                                        .targetBased === 'No' && (
                                        <View
                                          style={
                                            styles.circularCheckboxSelected
                                          }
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
                                    }}>
                                    <View style={styles.serviceModalOverlay}>
                                      <View style={styles.serviceModalContent}>
                                        <Text style={styles.modalTitle}>
                                          Add Service Details
                                        </Text>

                                        {/* <Dropdown
                                          style={styles.modalDropdown}
                                          data={serviceList}
                                          
                                          labelField="label"
                                          valueField="value"
                                          placeholder={isLoadingServices ? 'Loading services...' : 'Select Service'}
                                          value={selectedService}
                                          onChange={item => {
                                            console.log(
                                              'Selected dropdown item:',
                                              item,
                                            );
                                            if (item) {
                                              setSelectedService(item.value); // Correctly set the selected service
                                              setSelectedServiceDetails({
                                                serviceId: item.value,
                                                label: item.label, // Changed from serviceName to label
                                                serviceAmount:
                                                  item.serviceAmount,
                                              });
                                            } else {
                                              Alert.alert(
                                                'Error',
                                                'Invalid service selected',
                                              );
                                            }
                                          }}
                                          placeholderStyle={
                                            styles.placeholderStyle
                                          }
                                          selectedTextStyle={
                                            styles.selectedTextStyle
                                          }
                                          disable={isLoadingServices}
                                          // search
                                          // searchPlaceholder="Search for a service..."
                                        /> */}
                                        <TouchableOpacity
  style={[
    styles.modalDropdown,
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
    {selectedService?.serviceName || 'Select service'}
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
    marginLeft: 10,
    marginBottom: 15,
  }}>{modalValidationErrors.service}</Text>
)}

<Dropdown
  ref={dropdownRef}
  style={[
    styles.modalDropdown,
    {
      position: 'absolute',
      top: 0,
      opacity: 0,
      marginLeft: 20,
      width: '100%',
      marginTop: responsiveHeight(10),
      height: 20,
      maxHeight: 100,
    },
  ]}
  itemTextStyle={{ color: 'black' }}
  placeholderStyle={[styles.placeholderStyle, { color: 'grey' }]}
  selectedTextStyle={styles.selectedTextStyle}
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
                                          style={styles.modalInput}
                                          placeholder="Enter Commission Percentage"
                                          keyboardType="numeric"
                                          value={commissionValue}
                                          onChangeText={setCommissionValue}
                                          placeholderTextColor="grey"
                                        />

                                        {editableData.employeeSalaryDetails
                                          .salaryType.commissionSalary
                                          .targetBased === 'Yes' && (
                                          <TextInput
                                            style={styles.modalInput}
                                            placeholder="Enter Target Value"
                                            keyboardType="numeric"
                                            value={targetValue}
                                            onChangeText={setTargetValue}
                                            placeholderTextColor="grey"
                                          />
                                        )}

                                        <View style={styles.modalButtons}>
                                          <TouchableOpacity
                                            style={[
                                              styles.modalButton,
                                              styles.CancelBtn,
                                            ]}
                                            onPress={() => {
                                              setIsServiceModalVisible(false);
                                              setSelectedService(null);
                                              setCommissionValue('');
                                              setTargetValue('');
                                              // Reset the targetBased selection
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
                                                      targetBased: '',
                                                    },
                                                  },
                                                },
                                              }));
                                            }}>
                                            <Text style={{color: 'grey'}}>
                                              Cancel
                                            </Text>
                                          </TouchableOpacity>
                                          <TouchableOpacity
                                            style={[
                                              styles.CancelBtn,
                                              {backgroundColor: '#8D4BCD'},
                                            ]}
                                            onPress={handleAddService}>
                                            <Text
                                              style={styles.AddText2}>
                                              Add
                                            </Text>
                                          </TouchableOpacity>
                                        </View>
                                      </View>
                                    </View>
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
                                            style={styles.serviceListItem}>
                                            <View style={styles.serviceContent}>
                                              {/* Service Name - Always show */}
                                              <View
                                                style={styles.serviceNameRow}>
                                                <Text
                                                  style={
                                                    styles.serviceListText
                                                  }>
                                                  Service:
                                                </Text>
                                                <Text
                                                  style={
                                                    styles.serviceListText
                                                  }>
                                                  {service.serviceName}
                                                </Text>
                                              </View>

                                              {/* Commission - Always show */}
                                              <View
                                                style={styles.serviceCommRow}>
                                                <Text
                                                  style={
                                                    styles.serviceListText
                                                  }>
                                                  Commission:{' '}
                                                </Text>
                                                <Text
                                                  style={
                                                    styles.serviceListText
                                                  }>
                                                  {service.commissionValue}%
                                                </Text>
                                              </View>

                                              {/* Target - Only show if service has targetValue */}
                                              {service.targetValue && (
                                                <View
                                                  style={
                                                    styles.serviceTargetRow
                                                  }>
                                                  <Text
                                                    style={
                                                      styles.serviceListText
                                                    }>
                                                    Target:
                                                  </Text>
                                                  <Text
                                                    style={
                                                      styles.serviceListText
                                                    }>
                                                    ₹ {service.targetValue}
                                                  </Text>
                                                </View>
                                              )}
                                            </View>
                                            <TouchableOpacity
                                              style={styles.removeServiceButton}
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
                                              <View style={styles.crossCircle}>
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
                          <View style={styles.inputContainer}>
                            <TextInput
                              style={styles.input}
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
                                      hourlySalary: {perHourSalary: value},
                                    },
                                  },
                                }))
                              }
                            />
                          </View>
                        )}

                        {editableData.employeeSalaryDetails.type ===
                          'Commission' && (
                          <View style={styles.inputContainer}>
                            <TextInput
                              style={styles.input}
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
              <View style={styles.btnFlex}>
                  <TouchableOpacity
                    style={styles.CancelBtn}
                    onPress={() => setIsEditModalVisible(false)}>
                    <Text style={styles.CancelText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleUpdate}
                    >
                    <View
                      style={[
                        styles.CancelBtn,
                        {backgroundColor: '#8D4BCD'}
                      ]}
                    >
                      <Text style={styles.AddText2}>
                      {' '}
                      {isUpdating ? 'Updating...' : 'Update'}
                      </Text>
                    </View>
                  </TouchableOpacity>
              </View>
            </View>
            </KeyboardAvoidingView>
            {/* </View> */}
          </Modal>

          <TouchableOpacity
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
          </TouchableOpacity>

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
              <View style={styles.modalContainer}>
                {/* <Text style={styles.modalTitle}>Delete Employee</Text> */}
                <Text style={styles.modalText}>
                  Are you sure you want to delete this employee?
                </Text>
                <View style={styles.modalButtons}>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.cancelButton]}
                    onPress={() => setIsDeleteModalVisible(false)}>
                    <Text style={styles.buttonText}>No</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.deleteButton]}
                    onPress={handleDeleteEmployee}>
                    <Text style={[styles.buttonText, {color: 'white'}]}>
                      Yes
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
        </View>
      </View>

      <ScrollView
      showsVerticalScrollIndicator={false}>
        {/* Employee details section */}
        <View style={styles.employeeDetailsSection}>
          {/* Phone number */}
          <View style={styles.employeePhoneNumber}>
            <Text style={{fontWeight: '500', color: '#000'}}>
              Phone number:
            </Text>
            <Text
              style={{
                color: '#868686',
                
                flexWrap: 'wrap',
                width: '50%',
                textAlign: 'left',
              }}>
              {employee?.employeeMobileNumber || '-'}
            </Text>
          </View>

          {/* Email */}
          <View style={styles.employeeEmailStyle}>
            <Text style={{fontWeight: '500', color: '#000'}}>Email:</Text>
            <Text
              style={{
                color: '#868686',
                
                flexWrap: 'wrap',
                width: '50%',
                textAlign: 'left',
              }}>
              {employee?.employeeEmail}
            </Text>
          </View>

          {/* Date of birth */}
          <View style={styles.employeeDobStyle}>
            <Text style={{fontWeight: '500', color: '#000'}}>
              Date of birth:
            </Text>
            <Text
              style={{
                color: '#868686',
                
                flexWrap: 'wrap',
                width: '50%',
                textAlign: 'left',
              }}>
              {employee?.employeeDOB || '-'}
            </Text>
          </View>

          {/* Gender */}
          <View style={styles.employeeGenderStyle}>
            <Text style={{fontWeight: '500', color: '#000'}}>Gender:</Text>
            <Text
              style={{
                color: '#868686',
                
                flexWrap: 'wrap',
                width: '50%',
                textAlign: 'left',
              }}>
              {employee?.employeeGender || '-'}
            </Text>
          </View>

          {/* Address */}
          <View style={styles.employeeAddressStyle}>
            <Text style={{fontWeight: '500', color: '#000'}}>Address:</Text>
            <Text
              style={{
                color: '#868686',
               
                flexWrap: 'wrap',
                width: '50%',
                textAlign: 'left',
              }}>
              {employee?.employeeAddress || '-'}
            </Text>
          </View>

          {/* Date of joining */}
          <View style={styles.employeeJoiningDateStyle}>
            <Text style={{fontWeight: '500', color: '#000'}}>
              Date of joining:
            </Text>
            <Text
              style={{
                color: '#868686',
                
                flexWrap: 'wrap',
                width: '50%',
                textAlign: 'left',
              }}>
              {employee?.employeeJoiningDate || '-'}
            </Text>
          </View>

          <View style={styles.employeeSkillsStyle}>
            <Text style={{fontWeight: '500', color: '#000'}}>Skills:</Text>
            <Text
              style={{
                color: '#868686',
               
                flexWrap: 'wrap',
                width: '50%',
                textAlign: 'left',
              }}>
              {employee?.employeeSkills?.length > 0
                ? employee.employeeSkills
                    .map(skill => skill.skillName)
                    .join(', ')
                : '-'}
            </Text>
          </View>

          {/* Employee type */}
          <View style={styles.employeeTypeStyle}>
            <Text style={{fontWeight: '500', color: '#000'}}>
              Employee type:
            </Text>
            <Text
              style={{
                color: '##868686',
              
                flexWrap: 'wrap',
                width: '50%',
                textAlign: 'left',
              }}>
              {employee?.employeeType || '-'}
            </Text>
          </View>

          {/* Shift Time */}
          <View style={styles.employeeShiftTimeStyle}>
            <Text style={{fontWeight: '500', color: '#000'}}>
              Shift time:
            </Text>
            <TouchableOpacity
              onPress={() => setIsShowShiftTimeModalVisible(true)}>
              <Text
                style={{
                  color: '#8A2BE2',
                  
                  flexWrap: 'wrap',
                  width: '100%',
                  textAlign: 'left',
                  marginRight: responsiveWidth(18),
                  textDecorationLine: 'underline',
                }}>
                View Shift Time
              </Text>
            </TouchableOpacity>
          </View>

          {/* Shift Time Modal */}
          <Modal
            isVisible={isShowShiftTimeModalVisible}
            onBackdropPress={() => setIsShowShiftTimeModalVisible(false)}
            backdropOpacity={0.5}
            animationIn="fadeIn"
            animationOut="fadeOut">
            <View style={styles.shiftTimeModalOverlay}>
              <View style={styles.shiftTimeModalContainer}>
                <View style={styles.shiftTimeModalHeader}>
                  <Text style={styles.shiftTimeModalTitle}>Shift Time</Text>
                  <TouchableOpacity
                    onPress={() => setIsShowShiftTimeModalVisible(false)}
                    style={styles.closeButton}>
                    <Text style={styles.closeButtonText}>✕</Text>
                  </TouchableOpacity>
                </View>

                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => {
                  const dayShift = Array.isArray(employee?.employeeShiftTime)
                    ? employee.employeeShiftTime.find(
                        shift => shift.day === day,
                      )
                    : undefined;
                  return (
                    <View key={day} style={styles.shiftTimeRow}>
                      <Text style={styles.dayText}>{day}</Text>
                      <View style={styles.timeContainer}>
                        <MaterialIcons
                          name="access-time"
                          size={20}
                          color="#884EA0"
                        />
                        <Text style={styles.timeText}>
                          {dayShift
                            ? `${dayShift.start} ${dayShift.startPeriod} - ${dayShift.end} ${dayShift.endPeriod}`
                            : '-'}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
          </Modal>

          {/* Salary type */}
          <View style={styles.employeeSalaryTypeStyle}>
            <Text style={{fontWeight: '500', color: '#000'}}>
              Salary type:
            </Text>
            <Text
              style={{
                color: '#868686',
                
                flexWrap: 'wrap',
                width: '50%',
                textAlign: 'left',
              }}>
              {employee?.employeeSalaryDetails?.type}
            </Text>
          </View>

          {/* Conditional rendering for salary details based on type */}
          {employee?.employeeSalaryDetails?.type === 'Fixed' && (
            <View style={styles.employeeSalaryDetailsStyle}>
              <Text style={{fontWeight: '500', color: '#000'}}>
                Fixed salary:
              </Text>
              <Text
                style={{
                  color: '#868686',
                 
                  flexWrap: 'wrap',
                  width: '50%',
                  textAlign: 'left',
                }}>
                ₹{' '}
                {employee?.employeeSalaryDetails?.salaryType?.fixedSalary
                  ?.fixedSalaryValue || '0'}
              </Text>
            </View>
          )}

          {/* {employee?.employeeSalaryDetails?.type === 'Fixed + Commission' && (
    <>
      <View style={styles.employeeSalaryDetailsStyle}>
        <Text style={{fontWeight: '500', color: '#868686'}}>Fixed Salary:</Text>
        <Text style={{color: '#000', fontWeight: '500', flexWrap: 'wrap', width: '50%', textAlign: 'right',}}>
          ₹ {employee?.employeeSalaryDetails?.salaryType?.fixedCommissionSalary?.salary || '0'}
        </Text>
      </View>
      <View style={styles.employeeSalaryDetailsStyle}>
        <Text style={{fontWeight: '500', color: '#868686'}}>Commission:</Text>
        <Text style={{color: '#000', fontWeight: '500', flexWrap: 'wrap', width: '50%', textAlign: 'right',}}>
          {employee?.employeeSalaryDetails?.salaryType?.fixedCommissionSalary?.commissionValue || '0'}%
        </Text>
      </View>
    </>
  )} */}

          {/* // Update the Fixed + Commission salary section */}
          {employee?.employeeSalaryDetails?.type === 'Fixed + Commission' && (
            <>
              <View style={styles.employeeSalaryDetailsStyle}>
                <Text style={{fontWeight: '500', color: '#000'}}>
                  Fixed salary:
                </Text>
                <Text
                  style={{
                    color: '#868686',
                    
                    flexWrap: 'wrap',
                    width: '50%',
                    textAlign: 'left',
                  }}>
                  ₹{' '}
                  {employee?.employeeSalaryDetails?.salaryType?.fixedSalary
                    ?.fixedSalaryValue || '0'}
                </Text>
              </View>
              {/* <View style={styles.employeeSalaryDetailsStyle}>
                <Text style={{fontWeight: '500', color: '#868686'}}>
                  Commission Services:
                </Text>
                <Text
                  style={{
                    color: '#000',
                    fontWeight: '500',
                    flexWrap: 'wrap',
                    width: '50%',
                    textAlign: 'right',
                  }}>
                  {employee?.employeeSalaryDetails?.salaryType?.commissionSalary
                    ?.services?.length || 0}
                </Text>
              </View> */}
            </>
          )}

          {employee?.employeeSalaryDetails?.type === 'Commission' && (
            <View style={styles.employeeSalaryDetailsStyle}>
              <Text style={{fontWeight: '500', color: '#000'}}>
                Commission:
              </Text>
              <Text
                style={{
                  color: '#868686',
                 
                  flexWrap: 'wrap',
                  width: '50%',
                  textAlign: 'left',
                }}>
                {employee?.employeeSalaryDetails?.salaryType?.commissionSalary
                  ?.services?.[0]?.commissionValue || '0'}
                %
              </Text>
            </View>
          )}

          {employee?.employeeSalaryDetails?.type === 'Hourly' && (
            <View style={styles.employeeSalaryDetailsStyle}>
              <Text style={{fontWeight: '500', color: '#000'}}>
                Hourly Rate:
              </Text>
              <Text
                style={{
                  color: '#868686',
                  
                  flexWrap: 'wrap',
                  width: '50%',
                  textAlign: 'left',
                }}>
                ₹{' '}
                {employee?.employeeSalaryDetails?.salaryType?.hourlySalary
                  ?.perHourSalary || '0'}
                /hr
              </Text>
            </View>
          )}
        </View>

        {/* Certificates Section */}
        <View style={styles.sectionContainer}>
  <Text style={styles.sectionTitle}>Certificates</Text>
  {certificates && certificates.length > 0 ? (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      {certificates.map((cert, index) => (
        <TouchableOpacity
          key={index}
          style={styles.certificateContainer}
          onPress={() => handleCertificatePress(cert)}
          // onPress={() => {
          //   console.log('Certificate pressed:', cert);
          // }}                
        >
          <Text style={styles.certificateName}>{cert.certificateName}</Text>
          <Image
            source={require('../../assets/Images/pdf.png')}
            style={{ width: 40, height: 40, alignItems: 'center', }}
          />
        </TouchableOpacity>
      ))}
    </ScrollView>
  ) : (
    <Text style={styles.noCertificatesText}>No certificates uploaded</Text>
  )}
</View>

      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: responsiveWidth(6),
    backgroundColor: '#fff',
  },
  backbutton: {
    marginBottom: responsiveHeight(3),
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: responsiveHeight(12),
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  leftProfileSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileImageContainer: {
    marginRight: responsiveWidth(4),
  },
  profileDetails: {
    flex: 1,
  },
  name: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: 'bold',
    color: '#333',
  },
  jobRoleStyle: {
    fontSize: responsiveFontSize(1.8),
    color: '#666',
    marginTop: responsiveHeight(0.5),
  },
  editBtn: {
    padding: responsiveWidth(2),
    marginRight: responsiveWidth(2),
  },
  deleteBtn: {
    padding: responsiveWidth(2),
  },
  employeeDetailsSection: {
    marginTop: responsiveHeight(4),
    marginBottom: responsiveHeight(3),
    paddingBottom: responsiveHeight(2),
    // borderBottomWidth: 1,
    // borderBottomColor: '#E0E0E0',
  },
  employeePhoneNumber: {
    fontSize: responsiveFontSize(1),
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: responsiveHeight(1),
    // borderBottomWidth: 1,
    // borderBottomColor: '#eee',
  },
  employeeEmailStyle: {
    fontSize: responsiveFontSize(1),
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: responsiveHeight(1),
  },
  employeeDobStyle: {
    fontSize: responsiveFontSize(1),
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: responsiveHeight(1),
  },
  employeeGenderStyle: {
    fontSize: responsiveFontSize(1),
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: responsiveHeight(1),
  },
  employeeAddressStyle: {
    fontSize: responsiveFontSize(1),
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: responsiveHeight(1),
  },
  employeeJoiningDateStyle: {
    fontSize: responsiveFontSize(1),
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: responsiveHeight(1),
  },
  employeeSkillsStyle: {
    fontSize: responsiveFontSize(1),
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: responsiveHeight(1),
  },
  employeeTypeStyle: {
    fontSize: responsiveFontSize(1),
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: responsiveHeight(1),
  },
  employeeSalaryTypeStyle: {
    fontSize: responsiveFontSize(1),
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: responsiveHeight(1),
  },
  rightSideProfileSection: {
    display: 'flex',
    flexDirection: 'row',
    // backgroundColor: 'red',
    marginLeft: responsiveWidth(-20),
    gap: -5,
  },
  employeeSalaryDetailsStyle: {
    fontSize: responsiveFontSize(1),
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: responsiveHeight(1),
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

  CancelBtn: {
    height: responsiveHeight(6),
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
  },
  UpdateText: {
    color: 'white',
    alignSelf: 'center',
    fontSize: responsiveFontSize(1.9),
    fontWeight: '800',
    marginTop: responsiveHeight(1.5),
  },

  // Certificates style
  sectionContainer: {
    marginTop: responsiveHeight(2),
    padding: responsiveWidth(4),
    backgroundColor: '#fff',
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
    color: '#000',
    marginBottom: responsiveHeight(1),
  },
  certificateName: {
    fontSize: responsiveFontSize(1.6),
    color: '#000',
    marginBottom: responsiveHeight(1),
    fontWeight: '500',
  },
  certificateImage: {
    width: '100%',
    height: responsiveHeight(15),
    borderRadius: 6,
  },
  noCertificatesText: {
    color: 'gray',
    fontSize: responsiveFontSize(1.6),
    fontStyle: 'italic',
  },
  pdfContainer: {
    width: '100%',
    // height: responsiveHeight(15),
    // backgroundColor: '#f5f5f5',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pdfText: {
    marginTop: 5,
    fontSize: responsiveFontSize(1.4),
    color: '#666',
  },
  certificateContainer: {
    marginRight: responsiveWidth(4),
    width: responsiveWidth(40),
    // backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#f5f5f5',
    borderRadius: 8,
    padding: responsiveWidth(2),
  },

  // Shift time
  employeeShiftTimeStyle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: responsiveHeight(1),
  },
  shiftTimeModalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  shiftTimeModalContainer: {
    backgroundColor: 'white',
    padding: responsiveWidth(5),
    borderRadius: 10,
    width: responsiveWidth(90),
  },
  shiftTimeModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: responsiveHeight(3),
    paddingBottom: responsiveHeight(1),
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  shiftTimeModalTitle: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: 'bold',
    color: '#000',
  },
  closeButton: {
    padding: 5,
  },
  closeButtonText: {
    fontSize: responsiveFontSize(2),
    color: '#666',
  },
  shiftTimeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: responsiveHeight(1.5),
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  dayText: {
    fontSize: responsiveFontSize(1.8),
    color: '#666',
    fontWeight: '500',
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timeText: {
    fontSize: responsiveFontSize(1.8),
    color: '#884EA0',
    fontWeight: '500',
  },

  //Edit styles
  container2: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
  },
  AddServiceBox: {
    height: responsiveHeight(82),
    width: responsiveWidth(90),
    borderStyle: 'dashed',
    alignSelf: 'center',
    marginTop: responsiveHeight(15),
    borderRadius: responsiveWidth(5),
    backgroundColor: 'white',
    marginVertical: responsiveHeight(-3),
    // marginBottom: responsiveHeight(4),
    // backgroundColor: 'green',
  },
  updateEmployeeView: {
    backgroundColor: '#fff',
    height: responsiveHeight(8),
    position: 'relative',
    borderRadius: responsiveWidth(5),
  },
  FormHeading: {
    // color: '#000' /* Black color */,
    color: '#8A2BE2',
    fontSize: responsiveFontSize(2.2),
    fontWeight: '700',
    marginLeft: responsiveWidth(7),
    marginTop: responsiveHeight(3),
    marginBottom: responsiveHeight(1),
  },
  rowContainer: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 35, //Adjust spacing between elements if needed
  },
  inputText: {
    fontSize: responsiveFontSize(1.5),
    color: '#999999', // Subtle gray placeholder text
    fontFamily: 'Roboto-Regular',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(1.5),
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
    shadowOffset: {width: 0, height: 0}, // No shadow offset on iOS
  },
  inputss2: {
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
    fontSize: responsiveFontSize(1.5),
    elevation: 0,
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: {width: 0, height: 0},
    justifyContent: 'space-between',
  },
  placeholderStyle: {
    justifyContent: 'center',
    alignItems: 'center',
    fontSize: responsiveFontSize(1.5),
    color: '#999999', // Subtle gray placeholder text
    fontFamily: 'Roboto-Regular',
  },
  selectedTextStyle: {
    fontSize: responsiveFontSize(1.6),
    color: 'black',
    fontFamily: 'Roboto-Medium',
  },
  btnFlex: {
    // position: 'absolute', // or 'fixed' if you want it to stay even when scrolling
    bottom: 0, // Keeps it at the bottom of the screen
    left: 0,
    right: 0,
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 60,
    paddingBottom: responsiveHeight(4),
    height: responsiveHeight(10),
    // backgroundColor: 'red',
    marginTop: responsiveHeight(2),
  },
  CancelBtn: {
    height: responsiveHeight(6),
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
  },
  CancelText: {
    // color: 'rgba(141, 75, 205, 1)',
    color: '#888282',
    alignSelf: 'center',
    fontSize: responsiveFontSize(1.9),
    fontWeight: '800',
  },
  updateButton: {
    backgroundColor: '#884EA0',
    padding: 10,
    borderRadius: 5,
    width: '40%',
    alignItems: 'center',
  },
  updateButtonText: {
    color: 'white',
    fontWeight: '500',
  },
  cancelButtonText: {
    color: '#000',
    fontWeight: '500',
  },

  // Shift time
  shiftModalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    // backgroundColor: 'red',
    maxHeight: '100%',
    marginBottom: -40,
  },
  shiftModalContent: {
    backgroundColor: 'white',
    borderRadius: 10,
    width: '90%',
    maxHeight: '80%',
  },
  shiftModalHeader: {
    padding: 15,
    // borderBottomWidth: 1,
    // borderBottomColor: '#eee',
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  shiftModalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  timePickerContainer: {
    padding: 15,
  },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  dayText: {
    width: 40,
    fontSize: 12,
    color: '#000',
  },
  timeInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timeInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    padding: 5,
    width: 50,
    height: 30,
    textAlign: 'center',
    justifyContent: 'center',
    fontSize: 12,
  },
  periodButton: {
    backgroundColor: '#f0f0f0',
    padding: 5,
    borderRadius: 5,
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  periodText: {
    color: '#000',
    fontSize: 10,
  },
  toText: {
    marginHorizontal: 10,
    color: '#000',
  },
  modalShiftTimeFooter: {
    flexDirection: 'row',
    justifyContent: 'center',
    padding: 15,
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'center',
    padding: 15,
  },
  cancelShiftButtonText: {
    color: '#666',
    textAlign: 'center',
    justifyContent: 'center',
  },
  addShiftButton: {
    backgroundColor: '#8D4CCD',
    padding: 10,
    borderRadius: 5,
    minWidth: 70,
    alignItems: 'center',
  },
  addShiftButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  dropdown: {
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
    // marginBottom: 10,
  },
  dropdownItemText: {
    fontSize: responsiveFontSize(1.5),
    color: 'black',
    fontFamily: 'Roboto-Regular',
  },

    // New view styles
    inputContainer: {
      // marginTop: 10,
      marginBottom: 10,
    },
    targetContainer: {
      // marginTop: 15,
      marginBottom: 10,
    },
    questionContainer: {
      display: 'flex',
      flexDirection: 'row',
      marginTop: 15,
      marginBottom: 10,
      justifyContent: 'space-between',
    },
    InputHeading: {
      color: '#b0b0b0' /* Light gray color */,
      fontSize: responsiveFontSize(1.5),
      fontWeight: '500',
      marginLeft: responsiveWidth(7),
      marginTop: responsiveHeight(2),
      marginBottom: responsiveHeight(0.2),
    },
    radioContainer: {
      flexDirection: 'row',
      justifyContent: 'flex-start',
      marginTop: 8,
      marginLeft: 15,
      gap: 5,
    },
    radioButton: {
      paddingVertical: 8,
      paddingHorizontal: 20,
      borderRadius: 5,
      borderWidth: 1,
      borderColor: '#8A2BE2',
    },
    radioButtonSelected: {
      backgroundColor: '#8A2BE2',
    },
    radioText: {
      color: '#000',
      fontSize: responsiveFontSize(1.5),
    },
  
    //Target
    serviceModalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    serviceModalContent: {
      backgroundColor: 'white',
      padding: 20,
      borderRadius: 10,
      width: '90%',
    },
    // modalTitle: {
    //   fontSize: 18,
    //   fontWeight: 'bold',
    //   marginBottom: 15,
    //   color: '#333',
    // },
    modalDropdown: {
      borderWidth: 1,
      borderColor: '#ddd',
      borderRadius: 5,
      marginBottom: 15,
      padding: 10,
    },
    modalInput: {
      borderWidth: 1,
      borderColor: '#ddd',
      borderRadius: 5,
      padding: 10,
      marginBottom: 15,
    },
    // modalButtons: {
    //   flexDirection: 'row',
    //   justifyContent: 'space-between',
    // },
    // modalButton: {
    //   padding: 10,
    //   borderRadius: 5,
    //   width: '45%',
    //   alignItems: 'center',
    // },
    serviceCancelButton: {
      backgroundColor: '#ddd',
    },
    serviceAddButton: {
      backgroundColor: '#8A2BE2',
    },
    serviceButtonText: {
      color: 'white',
      fontWeight: 'bold',
    },
    serviceItem: {
      // backgroundColor: '#f5f5f5',
      padding: 10,
      borderRadius: 5,
      marginTop: 10,
    },
    serviceText: {
      color: '#333',
      marginBottom: 5,
    },
    checkboxRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginRight: 20,
    },
    circularCheckbox: {
      height: 12,
      width: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: '#7E57C2',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 5,
    },
    circularCheckboxSelected: {
      height: 8,
      width: 8,
      borderRadius: 6,
      backgroundColor: '#7E57C2',
    },
    serviceListItem: {
      // backgroundColor: '#f5f5f5',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 10,
      // gap: 10,
      borderRadius: 5,
      width: '100%',
    },
    serviceContent: {
      backgroundColor: '#F9F9F9',
      // borderWidth: 1,
      // borderColor: 'black',
      width: responsiveWidth(70),
      marginLeft: responsiveHeight(1.5),
      borderRadius: 5,
      // marginTop: responsiveHeight(2),
      padding: 15,
    },
    serviceNameRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    serviceCommRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    serviceTargetRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    serviceListText: {
      color: '#000',
      fontSize: responsiveFontSize(1.7),
      marginBottom: 3,
    },
    removeServiceButton: {
      marginRight: responsiveHeight(1.5),
    },
    crossCircle: {
      backgroundColor: '#F9F9F9',
      height: responsiveHeight(3),
      width: responsiveWidth(5.9),
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 10,
    },
     dropdownItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 12,
      borderBottomWidth: 1,
      borderBottomColor: '#eee',
    },
    AddText2: {
      color: 'white',
      textAlign: 'center',
      fontWeight: '800',
      fontSize: responsiveFontSize(2),
      // marginTop: responsiveHeight(1.5),
      justifyContent: 'center',
      alignItems: 'center',
    },

    //Skills
    AddButtonWithInputField: {
      // position: 'relative',
      right: responsiveWidth(5),
      // bottom: responsiveHeight(14),
      alignItems: 'flex-end',
      justifyContent: 'flex-end',
      marginTop: responsiveHeight(2),
    },
    AddButtonWithInputFieldCircular: {
      height: responsiveHeight(4), // Adjust size for a circular shape
      width: responsiveHeight(4), // Match width to height for a perfect circle
      backgroundColor: '#7A41B2', // Button background color
      justifyContent: 'center', // Center the "+" sign vertically
      alignItems: 'center', // Center the "+" sign horizontally
      borderRadius: responsiveHeight(3.5), // Half of height for a perfect circle
    },
    AddBtnTextWithInputField: {
      color: 'white', // "+" sign color
      fontSize: responsiveFontSize(2.5), // Size of the "+" sign
      fontWeight: '400', // Bold text
      textAlign: 'center',
    },
    selectedSkillsContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginTop: 10,
    },
    skillTag: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#e0e0e0',
      padding: 8,
      borderRadius: 8,
      marginRight: 5,
      marginBottom: 5,
    },
    removeSkill: {
      color: 'red',
      marginLeft: 5,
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
      paddingLeft: 25, // Adjust spacing for text
      fontSize: responsiveFontSize(1.5), // Adjust font size if required
      elevation: 0, // Remove shadow on Android
      shadowOpacity: 0, // No shadow opacity on iOS
      shadowRadius: 0, // No shadow radius on iOS
      shadowOffset: {width: 0, height: 0}, // No shadow offset on iOS
    },
    modalSkillContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      // backgroundColor: 'rgba(0,0,0,0.5)', // Dim background
      padding: responsiveWidth(5),
    },
    overlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0, // Ensure the overlay covers the entire screen
      backgroundColor: 'rgba(0, 0, 0, 0.5)', // Black semi-transparent background
    },
    modalContent: {
      height: responsiveHeight(28),
      width: responsiveWidth(80),
      borderRadius: responsiveWidth(3),
      backgroundColor: 'white',
      justifyContent: 'center',
      padding: responsiveWidth(5),
      // alignItems: 'center',
    },
    popUpInputField: {
      height: responsiveHeight(5), // Adjust as per your design
      width: responsiveWidth(70),
      borderWidth: 0, // Keeps a subtle border
      borderColor: '#e5e5e5', // Light gray for border
      borderRadius: responsiveWidth(2), // Rounded corners
      backgroundColor: '#f5f5f5', // Light gray background
      color: 'black', // Text color
      marginTop: responsiveHeight(2),
      // marginLeft: responsiveHeight(2.5),
      paddingLeft: 25, // Adjust spacing for text
      fontSize: responsiveFontSize(1.5), // Adjust font size if required
      elevation: 0, // Remove shadow on Android
      shadowOpacity: 0, // No shadow opacity on iOS
      shadowRadius: 0, // No shadow radius on iOS
      shadowOffset: {width: 0, height: 0}, // No shadow offset on iOS
    },
    skillsBtnFlex: {
      width: responsiveWidth(70),
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 60,
      paddingBottom: responsiveHeight(4),
      height: responsiveHeight(10),
      // backgroundColor: 'red',
      marginTop: responsiveHeight(2),
    },
    popUpCancelBtn: {
      height: responsiveHeight(5),
      width: responsiveWidth(20),
      backgroundColor: '#ffffff',
      marginTop: responsiveHeight(2),
      borderRadius: responsiveWidth(3),
      // borderWidth: 2,
      justifyContent: 'center',
      // borderColor: 'rgba(141, 75, 205, 1)',
      borderColor: '#E8E7E7',
      elevation: 2, // For Android shadow
    },
    popUpCancelText: {
      // color: 'rgba(141, 75, 205, 1)',
      color: '#888282',
      alignSelf: 'center',
      fontSize: responsiveFontSize(1.6),
      fontWeight: '600',
    },
    popUpAddBtn: {
      height: responsiveHeight(5),
      width: responsiveWidth(20),
      backgroundColor: '#8D4CCD',
      marginTop: responsiveHeight(2),
      borderRadius: responsiveWidth(3),
      // borderWidth: 2,
      justifyContent: 'center',
      borderColor: '#E8E7E7',
      elevation: 2, // For Android shadow
    },
    popUpAddBtnText: {
      color: '#ffffff',
      textAlign: 'center',
      fontWeight: '800',
      fontSize: responsiveFontSize(2),
      // marginTop: responsiveHeight(1.5),
      justifyContent: 'center',
      alignItems: 'center',
    },
});

export default EmployeeProfileScreen;
function setIsUpdating(arg0: boolean) {
  throw new Error('Function not implemented.');
}
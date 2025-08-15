import {
    StyleSheet,
    Text,
    View,
    Image,
    ScrollView,
    TextInput,
    TouchableOpacity,
    Pressable,
    Alert,
    BackHandler,
    FlatList,
    Button,
    Platform,
    Keyboard,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import React, { useState, useEffect, useContext, useRef } from 'react';
import { KeyboardAvoidingView } from 'react-native';
import PhoneInput from 'react-native-phone-number-input';
import {
    responsiveHeight,
    responsiveWidth,
    responsiveFontSize,
    responsiveScreenFontSize,
} from 'react-native-responsive-dimensions';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import RNFS from 'react-native-fs';
import DocumentPicker from 'react-native-document-picker';
import { Country } from 'country-state-city';

import {
    createEmployee,
    getAllEmployeeList,
    updateEmployee,
    deleteEmployee,
    getAllEmployeeSkillsList,
    getSingleEmployee,
    getAllServiceList,
    getSingleSalon,
    createEmployeeSkill,
} from '../Store/Api';
import { Avatar } from '@rneui/themed';
import { ActivityIndicator } from 'react-native';
import * as yup from 'yup';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Edit from 'react-native-vector-icons/Ionicons';
import moment from 'moment';
import { Calendar } from 'react-native-calendars';
import { launchImageLibrary } from 'react-native-image-picker';
import { NavigationProp, useNavigation, useRoute } from '@react-navigation/native';

import RNPrint from 'react-native-print';
import FileViewer from 'react-native-file-viewer';

const color = [
    '#2C3E50',
    '#34495E',
    '#1F618D',
    '#512E5F',
    '#4A235A',
    '#5D6D7E',
    '#6C3483',
    '#273746',
    '#884EA0',
    '#1A237E',
];
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Modal from 'react-native-modal';
import DatePicker from 'react-native-modern-datepicker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Delete from 'react-native-vector-icons/MaterialCommunityIcons';
import { AuthContext } from './Context/authContext';
import { Dropdown } from 'react-native-element-dropdown';
import Toast from 'react-native-toast-message';
import Eye from 'react-native-vector-icons/AntDesign';
import * as ImagePicker from 'react-native-image-picker';
import { RadioButton } from 'react-native-paper';
import { NavigationContainer } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import JobRoleDropdown from './JobRoleDropdown';
import { salonJobRoles } from './SalonJobRoles';
import DropdownComponentUI from '../@ui/dropdownUI/DropdownComponent';
import { CustomToastModal, showToast } from '../@ui/CustomToast/CustomToastModal';
import { TouchableWithoutFeedback } from 'react-native-gesture-handler';

interface EmployeeFormModalProps {
    visible: boolean;
    setVisible: (visible: boolean) => void; // 👈 add this
    onClose: () => void;
    onSubmit: (employeeData: any) => void;
    serviceName?: string; // <-- ADDING THIS LINE
}

// Add type for country item
interface CountryItem {
    label: string;
    value: string;
}

interface Skill {
    createdAt: string | number | Date;
    skillId: string;
    skillName: string;
}
interface ServiceType {
    serviceId: string;
    serviceName: string;
}

interface Certificate {
    certificateName: string;
    certificateURL: string; // Base64 image
}
// Shift time
interface ShiftTime {
    start: string;
    end: string;
    period?: 'AM' | 'PM';
}

interface WeeklyShiftTime {
    [key: string]: ShiftTime;
}

const EmployeeFormModal: React.FC<EmployeeFormModalProps> = ({
    visible,
    setVisible,
    onClose,
    onSubmit,
    serviceName,
}) => {

    useEffect(() => {
        if (serviceName) {
            console.log("Received service name in modal:", serviceName);
        }
    }, [serviceName]);

    // const navigation = useNavigation();
    const navigation =
        useNavigation<NativeStackNavigationProp<RootStackParamList>>();

    // console.log('Navigation: ', useNavigation); // Log the navigation object to check if it's available
    const route = useRoute();

    const [isAutoFillEnabled, setIsAutoFillEnabled] = useState(false);
    const [autoFilledDays, setAutoFilledDays] = useState<string[]>([]);

    const [date, setDate] = useState(new Date());
    const [isExitModalVisible, setIsExitModalVisible] = useState(false);
    const [isLoading, setLoading] = useState(true);
    // const [salonId, setSalonId] = useState<string | null>('');
    // const [customerId, setcustomerId] = useState<string | null>('');
    const [salonId, setSalonId] = useState<string | null>(null);
    const [customerId, setCustomerId] = useState<string | null>(null);
    const [employeeId, setEmployeeId] = useState<any>('');
    let customerIdw: any;
    let salonIds: any;
    const [org, setOrg]: any = useContext(AuthContext);
    const [idSalon, setIdSalon] = useState<any>();
    const [isAdding, setIsAdding] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);

    const dropdownRef = useRef(null);

    const [refreshing, setRefreshing] = useState(false);
    const [phoneNumber, setPhoneNumber] = useState('');
    const [formattedValue, setFormattedValue] = useState('');
    const [selectedCountryCode, setSelectedCountryCode] = useState('+91');
    const phoneInput = useRef(null);
    const [countryList, setCountryList] = useState<CountryItem[]>([]);

    // console.log(org);

    useEffect(() => {
        if (org) {
            setIdSalon(org.salonId);
        }
    }, [org]);

    const [modalVisible, setModalVisible] = useState(false); //added
    const [skillError, setSkillError] = useState('');

    //   const [visible, setvisible] = useState(false);
    const [searchText, setSearchText] = useState('');
    const [filteredEmployees, setFilteredEmployees] = useState([]);

    //shift time modal
    const [shiftTimeModalVisible, setShiftTimeModalVisible] = useState(false);

    const [isTimePickerVisible, setTimePickerVisible] = useState(false);
    // const [activeTimeField, setActiveTimeField] = useState({day: '', type: ''});
    const [activeTimeField, setActiveTimeField] = useState<{
        day: string;
        field: 'start' | 'end';
    }>({ day: '', field: 'start' });

    // Loading
    const [isInitialLoad, setIsInitialLoad] = useState(true);

    const [isModalVisible, setIsModalVisible] = useState(false);
    const [selectedDate, setSelectedDate] = useState<string | null>(null);
    const [selectedDOB, setSelectedDOB] = useState<string | null>(null); //Added
    const [selectedJoiningDate, setSelectedJoiningDate] = useState<string | null>(
        null,
    ); //added
    const [joiningCalendarVisible, setJoiningCalendarVisible] = useState(false); //added
    const [calendarVisible, setCalendarVisible] = useState(false); //added
    const [modaalVisible, setModaalVisible] = useState(false);
    const [allList, setAllList] = useState([]);
    const [deleteModalVisible, setDeleteModalVisible] = useState(false);
    const [deleteData, setDeleteData] = useState({});
    const [isEmployeeFormVisible, setEmployeeFormVisible] = useState(true);
    const [showDropdown, setShowDropdown] = useState(false); //Toggle dropdown
    // State to store salary type options
    const [salaryTypeData, setSalaryTypeData] = useState<
        { label: string; value: string }[]
    >([]);

    // Additional Salary type states (handling service addition)
    const [serviceList, setServiceList] = useState([]);
    const [isLoadingServices, setIsLoadingServices] = useState(false);
    const [selectedService, setSelectedService] = useState<ServiceType | null>(
        null,
    );
    const [selectedServiceDetails, setSelectedServiceDetails] =
        useState<any>(null);
    const [commissionValue, setCommissionValue] = useState('');
    const [targetValue, setTargetValue] = useState('');
    const [isServiceModalVisible, setIsServiceModalVisible] = useState(false);
    const [addedServices, setAddedServices] = useState([]);
    const [isDropdownVisible, setIsDropdownVisible] = useState(false);

    // 1. Add state for showing pickers
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showJoiningDatePicker, setShowJoiningDatePicker] = useState(false);
    const [datePickerMode, setDatePickerMode] = useState<'dob' | 'joining' | null>(null);

    const [shiftTimeError, setShiftTimeError] = useState('');


    const [hasFetchedOnce, setHasFetchedOnce] = useState(false);

    // Call this once loading is done:
    useEffect(() => {
        if (!isLoading) {
            setHasFetchedOnce(true);
        }
    }, [isLoading]);



    const [modalValidationErrors, setModalValidationErrors] = useState<{
        // service: string;
        commission: string;
        target: string;
    }>({
        // service: '',
        commission: '',
        target: '',
    });

    const [selectedSkills, setSelectedSkills] = useState<Skill[]>([]);
    const [newSkill, setNewSkill] = useState('');
    const [skills, setSkills] = useState<Skill[]>([]);
    const [isLoadingSkills, setIsLoadingSkills] = useState(false);
    const [showAddSkillModal, setShowAddSkillModal] = useState(false);
    const [isSkillsDropdownOpen, setIsSkillsDropdownOpen] = useState(false);

    const [salonBusinessHours, setSalonBusinessHours] = useState([]);

    //Certificate
    const [showAddCertificateModal, setShowAddCertificateModal] = useState(false);
    const [certificateName, setCertificateName] = useState('');
    const [certificateImage, setCertificateImage] = useState<string | null>(null);
    const [selectedCertificates, setSelectedCertificates] = useState<
        Certificate[]
    >([]);
    const [isCertificateAdding, setIsCertificateAdding] = useState(false);
    //New certificate states
    const [certificatePreview, setCertificatePreview] = useState<string | null>(
        null,
    );
    const [certificateBase64, setCertificateBase64] = useState<string | null>(
        null,
    );

    const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB limit
    const StringReduce = ({ text, maxLength = 20 }: { text: string; maxLength?: number }) => {
        if (!text) return null;

        const reducedText = text.length > maxLength
            ? `${text.substring(0, maxLength)}...`
            : text;

        return reducedText;
    };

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

                setEmployeeData(prev => ({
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

                // Toast.show({
                //     type: 'success',
                //     text1: 'Certificate uploaded successfully',
                //     position: 'bottom',
                //     visibilityTime: 3000,
                //     autoHide: true,
                // });
                showToast(
                    'Success',
                    'Certificate upload successfully',
                    'success'
                )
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

    useEffect(() => {
        const fetchCountries = async () => {
            const result: any = await processCountries();
            const formattedCountries = result.map((country: any) => {
                const fullCountry = Country.getCountryByCode(country.value);
                return {
                    label: `${country.label} (+${fullCountry?.phonecode})`,
                    value: `+${fullCountry?.phonecode}`,
                };
            });
            setCountryList(formattedCountries);
        };
        fetchCountries();
    }, []);


    const convertBusinessHoursToWorkingHours = (businessHours: any[]) => {
        const mapped: any = {};

        businessHours.forEach((slot: any) => {
            const dayKey = slot.day?.slice(0, 3)?.toUpperCase();
            const dayMap: any = {
                MON: 'Mon',
                TUE: 'Tue',
                WED: 'Wed',
                THU: 'Thu',
                FRI: 'Fri',
                SAT: 'Sat',
                SUN: 'Sun',
            };

            const mappedDay = dayMap[dayKey];
            if (!mappedDay) return;

            const [startTime, startPeriod] = slot.start.split(' ');
            const [endTime, endPeriod] = slot.end.split(' ');

            mapped[mappedDay] = {
                start: startTime,
                end: endTime,
                startPeriod,
                endPeriod,
            };
        });

        return mapped;
    };

    // Optimized base64 compression function
    const compressBase64 = (base64String: string): string => {
        // Remove padding characters
        const withoutPadding = base64String.replace(/=+$/, '');

        // Remove whitespace and newlines
        const cleanBase64 = withoutPadding.replace(/\s/g, '');

        // If the string is still too long, truncate it and add a marker
        if (cleanBase64.length > 1000) {
            return cleanBase64.substring(0, 1000) + '...';
        }

        return cleanBase64;
    };

    // Optimized certificate preview rendering
    const renderCertificatePreview = (certificate: {
        previewURL?: string;
        certificateName: string;
    }) => {
        if (!certificate.previewURL) {
            return (
                <View style={styles.certificatePreview}>
                    <Text style={styles.certificateName}>
                        {certificate.certificateName}
                    </Text>
                </View>
            );
        }

        return (
            <View style={styles.certificatePreview}>
                <Text style={styles.certificateName}>
                    {certificate.certificateName}
                </Text>
                <Text style={styles.previewText} numberOfLines={2}>
                    {certificate.previewURL}
                </Text>
            </View>
        );
    };


    const [validationErrors, setValidationErrors] = useState({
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

    const [employeeData, setEmployeeData] = useState<any>({
        userCustomerId: '',
        customerId: customerId,
        salonId: idSalon,
        employeeName: '',
        employeeEmail: '',
        employeeGender: '',
        countryCode: '', // ✅ Add this line
        employeeMobileNumber: '',
        employeeAddress: '',
        employeeDOB: '',
        employeeJobRole: '',
        employeeJoiningDate: '',
        employeeShiftTime: [],
        employeeType: '', //added
        employeeSkills: [], //added
        employeeCertificates: [], //added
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
                    fixedSalaryValue: 0,
                },
                commissionSalary: {
                    targetBased: null,
                    commissionValue: 0,  // ✅ Added this property
                    targetValue: 0,      // ✅ Added this property
                    // Remove the services array since your handleSubmit doesn't use it
                },
                hourlySalary: {
                    perHourSalary: 0,
                },
            },
        },
    });
    const [closedDays, setClosedDays] = useState<string[]>([]);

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
        // console.log('useEffect triggered for customerId:', customerId, 'salonId:', salonId);

        const fetchSalonDetails = async () => {
            try {
                setLoading(true);
                const response = await getSingleSalon(customerId, salonId);

                const businessHours = response?.data?.businessHours;
                const closed = response?.data?.closedDays || [];
                if (Array.isArray(closed)) {
                    setClosedDays(closed.map(day => day.toLowerCase())); // ✅ normalize to lowercase
                }
                if (Array.isArray(businessHours)) {
                    setSalonBusinessHours(businessHours);
                    businessHours.forEach((slot: any, index: number) => {
                        // console.log(
                        //     `Day ${slot.day || index + 1}: ${slot.start || 'N/A'} - ${slot.end || 'N/A'}`
                        // );
                    });
                } else {
                    // console.warn('No valid business hours found in salon details.');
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


    const employeeListData = [
        {
            id: '1',
            employeeName: 'John Doe',
            employeeJobRole: 'Software Engineer',
            gender: 'male',
        },
        {
            id: '2',
            employeeName: 'Jane Smith',
            employeeJobRole: 'Project Manager',
            gender: 'female',
        },
        {
            id: '3',
            employeeName: 'Chris Johnson',
            employeeJobRole: 'Designer',
            gender: 'male',
        },
        {
            id: '4',
            employeeName: 'Emily Brown',
            employeeJobRole: 'HR Manager',
            gender: 'female',
        },
    ];

    useEffect(() => {
        const fetchSkills = async () => {
            try {
                const response = await getAllEmployeeSkillsList(customerId, salonId);

                // Handle different response structures
                let fetchedSkills: Skill[] = [];

                if (Array.isArray(response?.data)) {
                    // Case 1: response.data is already the skills array
                    fetchedSkills = response.data;
                } else if (Array.isArray(response?.data?.data)) {
                    // Case 2: response.data.data contains the skills array
                    fetchedSkills = response.data.data;
                } else {
                    // console.warn("Unexpected skills response structure:", response);
                }

                setSkills(fetchedSkills);
            } catch (error) {
                console.error('Error fetching skills:', error);
                setSkills([]);
            }
        };

        if (customerId && salonId) {
            fetchSkills();
        }
    }, [customerId, salonId]);

    useEffect(() => {
        if (isServiceModalVisible) {
            fetchServices();
        }
    }, [isServiceModalVisible]);

    const fetchServices = async () => {
        try {
            setIsLoadingServices(true);
            const response = await getAllServiceList(org.customerId, org.salonId);

            let servicesArray = Array.isArray(response?.data) ? response.data : [];
            const validServices = servicesArray.filter((service: any) => service.serviceId);

            const formattedServices = validServices.map((service: any) => ({
                label: service.serviceName || 'Unnamed Service',
                value: service.serviceId,
                serviceName: service.serviceName,
                serviceAmount: service.currentServiceAmount,
            }));

            // ✅ Try to load stored service name and inject it
            const storedServiceName = await AsyncStorage.getItem('serviceName');

            if (storedServiceName) {
                const alreadyExists = formattedServices.some(
                    item => item.label.toLowerCase().trim() === storedServiceName.toLowerCase().trim()
                );

                if (!alreadyExists) {
                    // Inject stored service as first item (fake entry)
                    formattedServices.unshift({
                        label: storedServiceName,
                        value: `temp-${Date.now()}`, // temporary ID
                        serviceName: storedServiceName,
                        serviceAmount: null,
                    });
                }
            }

            setServiceList(formattedServices);
        } catch (error) {
            console.error('Error fetching services:', error);
            setServiceList([]);
            Toast.show({
                type: 'error',
                text1: 'Failed to load services',
                position: 'bottom',
                visibilityTime: 3000,
            });
        } finally {
            setIsLoadingServices(false);
        }
    };


    const handleEmployeeSlaryTypeChange = (selectedType: string | number) => {
        setEmployeeData((prevData: any) => ({
            ...prevData,
            employeeType: selectedType,
            employeeSalaryDetails: {
                type: '',
                salaryType: {
                    fixedSalary: { fixedSalaryValue: '' },
                    commissionSalary: { targetBased: 'No', services: [] },
                    hourlySalary: { perHourSalary: '' },
                },
            },
        }));
        setSalaryTypeData(salaryOptions[selectedType] || []);
    };

    // const handleSalaryTypeChange = (selectedSalaryType: any) => {
    //     let salaryTypeStructure;

    //     if (selectedSalaryType === 'fixed') {
    //         salaryTypeStructure = {
    //             fixedSalary: {
    //                 fixedSalaryValue: 0,
    //             },
    //         };
    //     } else if (selectedSalaryType === 'commission') {
    //         salaryTypeStructure = {
    //             commissionSalary: {
    //                 targetBased: null,
    //                 services: [
    //                     {
    //                         serviceId: '',
    //                         commissionValue: 0,
    //                         targetValue: 0,
    //                     },
    //                 ],
    //             },
    //         };
    //     } else if (selectedSalaryType === 'hourly') {
    //         salaryTypeStructure = {
    //             hourlySalary: {
    //                 perHourSalary: 0,
    //             },
    //         };
    //     } else {
    //         salaryTypeStructure = {}; // fallback
    //     }

    //     setEmployeeData((prevData: any) => ({
    //         ...prevData,
    //         employeeSalaryDetails: {
    //             ...prevData.employeeSalaryDetails,
    //             type: selectedSalaryType,
    //             salaryType: salaryTypeStructure,
    //         },
    //     }));
    //     setValidationErrors((prevErrors) => ({
    //         ...prevErrors,
    //         salaryType: '',
    //     }));
    // };

    const handleSalaryTypeChange = (selectedSalaryType: any) => {
        let salaryTypeStructure;

        if (selectedSalaryType === 'fixed') {
            salaryTypeStructure = {
                fixedSalary: { fixedSalaryValue: 0 },
            };
        } else if (selectedSalaryType === 'commission') {
            salaryTypeStructure = {
                commissionSalary: {
                    targetBased: null,
                    services: [{ serviceId: '', commissionValue: 0, targetValue: 0 }],
                },
            };
        } else if (selectedSalaryType === 'hourly') {
            salaryTypeStructure = {
                hourlySalary: { perHourSalary: 0 },
            };
        } else {
            salaryTypeStructure = {};
        }

        setEmployeeData((prevData: any) => ({
            ...prevData,
            employeeSalaryDetails: {
                ...prevData.employeeSalaryDetails,
                type: selectedSalaryType,
                salaryType: salaryTypeStructure,
            },
        }));

        // ✅ Immediately remove salaryType validation error on change
        setValidationErrors((prevErrors) => ({
            ...prevErrors,
            salaryType: '',
        }));
    };


    const handleAddService = () => {
        console.log('Target set or not:', {
            commissionValue: commissionValue,
            targetValue: targetValue,
            employeeData: employeeData,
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
        else if (Number(commissionValue) === 0) {
            newErrors.commission = 'Commission percentage cannot be zero';
            hasErrors = true;
        }

        // Validate target if targetBased is 'Yes'
        if (employeeData?.employeeSalaryDetails?.salaryType?.commissionSalary?.targetBased === 'Yes' && !targetValue) {
            newErrors.target = 'This field is required';
            hasErrors = true;
        }

        setModalValidationErrors(newErrors);

        if (!hasErrors) {
            const targetBased = employeeData?.employeeSalaryDetails?.salaryType?.commissionSalary?.targetBased || 'No';

            setEmployeeData((prevData: any) => {
                const updatedData = {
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

                return updatedData;
            });

            // Reset modal state
            setIsServiceModalVisible(false);
            setSelectedService(null);
            setCommissionValue('');
            setTargetValue('');
            setModalValidationErrors({ service: '', commission: '', target: '' });
        }
    };

    const capitalizeFirstLetter = (string: string) => {
        return string.charAt(0).toUpperCase() + string.slice(1);
    };

    const loadServices = async () => {
        try {
            setIsLoadingServices(true);
            const response = await getAllServiceList(customerId, salonId);

            // Check if response has the correct structure
            if (response && response.data && Array.isArray(response.data)) {
                const formattedServices = response.data.map((service: any) => ({
                    label: service.serviceName,
                    value: service.id, // Using the correct ID field from your response
                    serviceId: service.serviceId,
                    serviceAmount: service.currentServiceAmount,
                }));
                setServiceList(formattedServices);
            }
            // else {
            //   console.error('Invalid service data format:', response);
            //   // Don't set empty array here since getAllServicesList might have already populated the data
            // }
        } catch (error) {
            console.error('Error loading services:', error);
            setServiceList([]);
        } finally {
            setIsLoadingServices(false);
        }
    };

    const populateWorkingHoursFromEmployeeData = () => {
        if (employeeData && employeeData.employeeShiftTime) {
            const newWorkingHours = {
                Mon: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
                Tue: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
                Wed: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
                Thu: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
                Fri: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
                Sat: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
                Sun: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
            };

            employeeData.employeeShiftTime.forEach(shift => {
                if (shift.day && newWorkingHours.hasOwnProperty(shift.day)) {
                    newWorkingHours[shift.day] = {
                        start: shift.start || '00:00',
                        end: shift.end || '00:00',
                        startPeriod: shift.startPeriod || 'AM',
                        endPeriod: shift.endPeriod || 'PM',
                    };
                }
            });

            setWorkingHours(newWorkingHours);
        }
    };


    const getAllServicesList = async (customerIds: any, idSalon: any) => {
        try {
            setIsLoadingServices(true);
            const response = await getAllServiceList(customerIds, idSalon);

            if (response?.data?.length > 0) {
                const formattedList = response.data.map((item: any) => ({
                    label: item.serviceName
                        ? capitalizeFirstLetter(item.serviceName)
                        : '',
                    value: item._id,
                    serviceAmount: item.serviceAmount,
                }));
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

    // Update the useEffect
    useEffect(() => {
        if (customerId && idSalon) {
            getAllServicesList(customerId, idSalon);
        }
    }, [customerId, idSalon]);


    // Handle dropdown selection
    // const handleSkillSelect = (skill: string) => {
    //   if (!selectedSkills.includes(skill)) {
    //     const updatedSkills = [...selectedSkills, skill];
    //     setSelectedSkills(updatedSkills);
    //     setEmployeeData(prevData => ({
    //       ...prevData,
    //       employeeSkills: updatedSkills
    //     }));
    //   }
    //   setShowDropdown(false);
    // };

    const handleSkillSelect = (item: Skill) => {
        const exists = selectedSkills.some(s => s.skillId === item.skillId);
        let updatedSkills;

        if (exists) {
            updatedSkills = selectedSkills.filter(s => s.skillId !== item.skillId);
        } else {
            updatedSkills = [...selectedSkills, item];
        }

        setSelectedSkills(updatedSkills);
        setEmployeeData(prev => ({ ...prev, employeeSkills: updatedSkills }));

        console.log('After selection:', updatedSkills);
    };

    // const handleAddManualSkill = () => {
    //     if (!newSkill.trim()) {
    //         setSkillError('This field is required'); // show error
    //         return;
    //     }

    //     const newSkillItem: Skill = {
    //         skillId: Date.now().toString(),
    //         skillName: newSkill.trim()
    //     };

    //     // Add to available skills list
    //     setSkills(prevSkills => [...prevSkills, newSkillItem]);

    //     // Automatically select the new skill
    //     handleSkillSelect(newSkillItem);

    //     setNewSkill('');
    //     setShowAddSkillModal(false);

    //     // Toast.show({
    //     //     type: 'success',
    //     //     text1: 'Skill added and selected successfully',
    //     //     position: 'bottom',
    //     //     visibilityTime: 3000,
    //     //     autoHide: true,
    //     // });
    //     showToast(
    //         'Success',
    //         'Skill added successfully',
    //         'success'
    //     )
    // };

    const handleAddManualSkill = async () => {
        try {
            if (!newSkill.trim()) {
                setSkillError('This field is required');
                return;
            }

            setIsAdding(true);

            // Call the API to create the skill
            const response = await createEmployeeSkill(customerId, salonId, newSkill.trim());

            if (response?.statusCode === 200 && response?.data?.skillId) {
                const newSkillItem: Skill = {
                    skillId: response.data.skillId,
                    skillName: response.data.skillName
                };

                setSkills(prevSkills => [...prevSkills, newSkillItem]);
                handleSkillSelect(newSkillItem);
                setNewSkill('');
                setShowAddSkillModal(false);

                showToast('Success', 'Skill added successfully', 'success');
            } else {
                throw new Error(response?.message || 'Failed to create skill');
            }
        } catch (error: any) {
            console.error('Error creating skill:', error);
            showToast('Error', error.message || 'Failed to add skill', 'error');
        } finally {
            setIsAdding(false);
        }
    };


    const removeSkill = (skillToRemove: Skill) => {
        setSelectedSkills(prevSkills =>
            prevSkills.filter(skill => skill.skillId !== skillToRemove.skillId)
        );

        setEmployeeData(prevData => ({
            ...prevData,
            employeeSkills: prevData.employeeSkills?.filter(
                skill => skill.skillId !== skillToRemove.skillId
            ) || []
        }));
    };

    // Handle image selection for certificate
    const handleImagePick = () => {
        ImagePicker.launchImageLibrary(
            {
                mediaType: 'photo',
                includeBase64: true,
            },
            response => {
                if (response.didCancel) {
                    console.log('User cancelled image picker');
                } else if (response.errorMessage) {
                    console.log('Image picker error:', response.errorMessage);
                } else if (response.assets && response.assets.length > 0) {
                    const selectedImage = response.assets[0].base64;
                    console.log('Selected Image Base64:', selectedImage);
                    setCertificateImage(selectedImage); // ✅ Save the image
                }
            },
        );
    };

    // Handle adding a certificate
    const handleAddCertificate = () => { };

    useEffect(() => {
        // console.log('Updated Certificates List:', selectedCertificates);
    }, [selectedCertificates]);

    const handleCreateEmployee = async () => {
        console.log('Final Employee Data Before API:', employeeData);

        if (employeeData.employeeCertificates.length === 0) {
            console.log('❌ No certificates added!');
            Toast.show({
                type: 'error',
                text1: 'Please add at least one certificate',
                position: 'bottom',
                visibilityTime: 3000,
                autoHide: true,
            });
            return;
        }

        try {
            // API call to create employee
            const response = await createEmployee(employeeData);

            if (response?.data?.success) {
                await getList(customerId, idSalon);
                await refreshInBackground();

                resetForm();
                setVisible(false);
                onClose();
                if (openedFromAddService) {
                    navigation.goBack(); // go back to Add Service modal
                } else {
                    toogle(); // close employee modal
                }

                Toast.show({
                    text1: 'Employee created successfully',
                    text1Style: { fontSize: 16 },
                    type: 'success',
                    position: 'bottom',
                    visibilityTime: 3000,
                    autoHide: true,
                });

                // Clean state
                setEmployeeData({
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

                setSelectedJoiningDate(null);
                setSelectedDate(null);
                return; // 🛑 prevent further execution
            }
            else {
                console.log('❌ Failed to create employee:', response?.error);
                // Toast.show({
                //   type: 'error',
                //   text1: 'Failed to create employee',
                //   position: 'top',
                // });
            }
        } catch (error) {
            console.error('❌ Error creating employee:', error);
            Toast.show({
                type: 'error',
                text1: 'Error while creating employee',
                text2: error.message,
                position: 'bottom',
                visibilityTime: 3000,
                autoHide: true,
            });
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            const onBackPress = () => {
                setIsExitModalVisible(true);
                return true;
            };

            BackHandler.addEventListener('hardwareBackPress', onBackPress);

            return () => {
                BackHandler.removeEventListener('hardwareBackPress', onBackPress);
            };
        }, []),
    );
    const handleExitApp = () => {
        setIsExitModalVisible(false);
        BackHandler.exitApp();
    };

    const getList = async (customerId: any, idSalon: any) => {
        try {
            if (!isInitialLoad && !refreshKey) return; // Skip unnecessary reloads
            setLoading(true); // Start loading
            setSearchText(''); // Reset search text when refreshing data

            const response = await getAllEmployeeList(customerId, idSalon);

            if (response?.data?.length > 0) {
                const sortedEmployees = response.data
                    .filter((employee: any) => employee.employeeStatus !== 'delete')
                    .sort((a: any, b: any) => {
                        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
                    });

                setAllList(sortedEmployees);
                setFilteredEmployees(sortedEmployees);
            } else {
                setAllList([]);
                setFilteredEmployees([]);
            }
        } catch (error: any) {
            console.error('Error fetching employees:', error);
        } finally {
            setLoading(false);
        }
    };
    // Trigger getList when refreshKey changes
    useEffect(() => {
        getList(customerId, idSalon);
    }, [refreshKey, customerId, idSalon]);

    // Background refresh function
    const refreshInBackground = async () => {
        try {
            const response = await getAllEmployeeList(customerId, idSalon);
            if (response?.data?.length > 0) {
                const sortedEmployees = response.data
                    .filter((employee: any) => employee.employeeStatus !== 'delete')
                    .sort((a: any, b: any) => {
                        const dateA = new Date(a.dateCreated);
                        const dateB = new Date(b.dateCreated);
                        return dateB.getTime() - dateA.getTime();
                    });

                setAllList(sortedEmployees);
                setFilteredEmployees(
                    sortedEmployees.filter((d: any) => d.employeeStatus === 'active'),
                );
            }
        } catch (error) {
            console.error('Background refresh error:', error);
        }
    };

    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        refreshInBackground().finally(() => setRefreshing(false));
    }, [customerId, idSalon]);

    useFocusEffect(
        React.useCallback(() => {
            if (customerId && idSalon) {
                refreshInBackground();
            }
            return () => {
                setIsInitialLoad(true);
            };
        }, [customerId, idSalon]),
    );

    useFocusEffect(
        React.useCallback(() => {
            if (customerId && idSalon) {
                getList(customerId, idSalon);
            }
            return () => {
                // Cleanup
                setIsInitialLoad(true);
            };
        }, [customerId, idSalon]),
    );
    // const getSalonIdFromLocalStorage = async () => {
    //     try {
    //         customerIdw = await AsyncStorage.getItem('customerId');
    //         salonIds = await AsyncStorage.getItem('salonId');

    //         setSalonId(idSalon);
    //         setcustomerId(customerIdw);
    //     } catch (err) { }
    // };
    // useEffect(() => {
    //     getSalonIdFromLocalStorage();
    // }, []);
    useEffect(() => {
        const getSalonIdFromLocalStorage = async () => {
            try {
                const customerIdValue = await AsyncStorage.getItem('customerId');
                const salonIdValue = await AsyncStorage.getItem('salonId');

                // console.log('Retrieved from AsyncStorage:', { customerIdValue, salonIdValue });

                setCustomerId(customerIdValue);
                setSalonId(salonIdValue);
            } catch (err) {
                console.error('Failed to fetch from AsyncStorage:', err);
            }
        };

        getSalonIdFromLocalStorage();
    }, []);
    useEffect(() => {
        setEmployeeData({
            ...employeeData,
            customerId: customerId,
            salonId: idSalon,
        });
    }, [customerId, idSalon]);

    const closeEmployeeModal = () => {
        setVisible(false);
    };


    //Employee salary details
    const handleInputChange = (key: string, value: any) => {
        let updatedSalaryDetails = { ...employeeData.employeeSalaryDetails };

        if (
            key === 'employeeBankName' ||
            key === 'employeeAccountNo' ||
            key === 'employeeIfsceCode'
        ) {
            setEmployeeData({
                ...employeeData,
                employeeBankDetails: {
                    ...employeeData.employeeBankDetails,
                    [key]: value,
                },
            });
        } else if (key === 'employeeSalaryType') {
            // Update salary type and reset relevant salary details
            updatedSalaryDetails.type = value;
            updatedSalaryDetails.salaryType = {
                fixedSalary: { fixedSalaryValue: 0 },
                commissionSalary: { targetBased: 'No', services: [] },
                hourlySalary: { perHourSalary: 0 },
            };

            setEmployeeData({
                ...employeeData,
                employeeSalaryDetails: updatedSalaryDetails,
            });
        } else if (key === 'fixedSalaryValue') {
            updatedSalaryDetails.salaryType.fixedSalary.fixedSalaryValue = value;
            setEmployeeData({
                ...employeeData,
                employeeSalaryDetails: updatedSalaryDetails,
            });
        } else if (key === 'commissionPercentage') {
            updatedSalaryDetails.salaryType.commissionSalary.services[0].commissionValue =
                value;
            setEmployeeData({
                ...employeeData,
                employeeSalaryDetails: updatedSalaryDetails,
            });
        } else if (key === 'perHourSalary') {
            updatedSalaryDetails.salaryType.hourlySalary.perHourSalary = value;
            setEmployeeData({
                ...employeeData,
                employeeSalaryDetails: updatedSalaryDetails,
            });
        } else if (key === 'targetBased') {
            updatedSalaryDetails.salaryType.commissionSalary.targetBased = value;
            setEmployeeData({
                ...employeeData,
                employeeSalaryDetails: updatedSalaryDetails,
            });
        } else if (key === 'employeeEmail') {
            setEmployeeData({ ...employeeData, employeeEmail: value.toLowerCase() });
        } else {
            setEmployeeData({ ...employeeData, [key]: value });
        }

        setValidationErrors({ ...validationErrors, [key]: '' });
    };

    const getColor = (index: any) => {
        const colorIndex = index % color.length;
        return color[colorIndex];
    };

    // const resetForm = () => {
    //     // Reset main employee data
    //     setEmployeeData({
    //         userCustomerId: '',
    //         customerId: customerId,
    //         salonId: idSalon,
    //         employeeName: '',
    //         employeeEmail: '',
    //         employeeGender: '',
    //         employeeMobileNumber: '',
    //         employeeAddress: '',
    //         employeeDOB: '',
    //         employeeJobRole: '',
    //         employeeJoiningDate: '',
    //         employeeShiftTime: [],
    //         employeeType: '',
    //         employeeSkills: [],
    //         employeeCertificates: [],
    //         employeeStatus: '',
    //         employeeSalaryDetails: {
    //             type: '',
    //             salaryType: {
    //                 fixedSalary: { fixedSalaryValue: 0 },
    //                 commissionSalary: {
    //                     targetBased: 'No',
    //                     services: [{ serviceId: '', commissionValue: 0, targetValue: 0 }],
    //                 },
    //                 hourlySalary: { perHourSalary: 0 },
    //             },
    //         },
    //     });

    //     // Reset all other states
    //     setSelectedSkills([]);
    //     setSelectedJoiningDate(null);
    //     setSelectedDOB(null);
    //     setSelectedDate(null);
    //     setCertificatePreview(null);
    //     setCertificateBase64(null);
    //     setValidationErrors({});
    //     setSalaryTypeData([]);
    //     setSelectedService(null);
    //     setSelectedServiceDetails(null);
    //     setWorkingHours({
    //         Mon: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
    //         Tue: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
    //         Wed: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
    //         Thu: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
    //         Fri: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
    //         Sat: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
    //         Sun: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
    //     });
    // };

    const resetForm = () => {
        setEmployeeData({
            userCustomerId: '',
            customerId: customerId,
            salonId: idSalon,
            employeeName: '',
            employeeEmail: '',
            employeeGender: '',
            countryCode: '',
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
                    fixedSalary: {
                        fixedSalaryValue: 0,
                    },
                    commissionSalary: {
                        targetBased: null,
                        commissionValue: 0,
                        targetValue: 0,
                    },
                    hourlySalary: {
                        perHourSalary: 0,
                    },
                },
            },
        });

        setPhoneNumber('');
        setSelectedCountryCode('+91'); // or your default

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

        // ✅ Reset autofill toggle and state
        setIsAutoFillEnabled(false);
        setAutoFilledDays([]);
    };


    const toogle = () => {
        console.log('🔄 toogle called');
        setShowDatePicker(false);
        setCalendarVisible(false);
        setJoiningCalendarVisible(false);

        // setVisible(!visible);
        setVisible(false);


        setEmployeeData({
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
            employeeShifTime: [],
            employeeType: '', //added
            employeeSkills: [], //added
            employeeCertificates: [], //added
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
                        fixedSalaryValue: 0,
                    },
                    commissionSalary: {
                        targetBased: null,
                        services: [
                            {
                                serviceId: '',
                                commissionValue: 0,
                                targetValue: 0,
                            },
                        ],
                    },
                    hourlySalary: {
                        perHourSalary: 0,
                    },
                },
            },
        });
        setValidationErrors({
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
            employeeType: '', //added
            employeeSkills: [], //added
            employeeCertificates: [], //added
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
                        services: [
                            {
                                serviceId: '',
                                commissionValue: '',
                                targetValue: '',
                            },
                        ],
                    },
                    hourlySalary: {
                        perHourSalary: '',
                    },
                },
            },
        });
        resetForm();
    };

    const { openAddEmployeeModal, fromAddService } = route.params || {};
    const [openedFromAddService, setOpenedFromAddService] = useState(false);
    useEffect(() => {
        if (openAddEmployeeModal) {
            toogle();
            if (fromAddService) {
                setOpenedFromAddService(true); // ✅ store in state
            }
        }
    }, [openAddEmployeeModal]);

    const handleSearch = (text: string) => {
        setSearchText(text);
        if (text) {
            const filtered = allList.filter(
                (employee: any) =>
                    employee.employeeStatus === 'active' &&
                    employee.employeeName.toLowerCase().includes(text.toLowerCase()) ||
                    employee.employeeJobRole.toLowerCase().includes(text.toLowerCase()),
            );
            setFilteredEmployees(filtered);
        } else {
            const activeEmployees = allList.filter(
                (employee: any) => employee.employeeStatus !== 'delete',
            );
            setFilteredEmployees(activeEmployees);
        }
    };

    const toggleModal = (data: any) => {
        setEmployeeData(data);
        setIsModalVisible(!isModalVisible);
        setSelectedDate(data.employeeJoiningDate);
        setSelectedDOB(data.employeeDOB);
        setValidationErrors({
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
            employeeType: '', //added
            employeeSkills: [], //added
            employeeCertificates: [], //added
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
                        services: [
                            {
                                serviceId: '',
                                commissionValue: '',
                                targetValue: '',
                            },
                        ],
                    },
                    hourlySalary: {
                        perHourSalary: '',
                    },
                },
            },
        });
    };

    // Define possible employee types
    type EmployeeType = 'Full-time' | 'Freelance';

    // Salary Type Options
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

    // Function to handle Employee Type change
    const handleEmployeeTypeChange = (value: EmployeeType) => {
        handleInputChange('employeeType', value); // Update employee type
        setSalaryTypeData(salaryOptions[value]); // Update salary type options based on employee type
        handleInputChange('employeeSalaryType', ''); // Reset salary type when employee type changes

        console.log('Updated salary type data: ', salaryOptions[value]);
    };

    const employeeTypeData = [
        { label: 'Full-time', value: 'Full-time' },
        { label: 'Freelance', value: 'Freelance' },
    ];

    // const handleDateChange = (date: Date, type: 'dob' | 'joining') => {
    //   const formattedDate = moment(date).format('DD/MM/YYYY');

    //   if (type === 'joining') {
    //     setSelectedJoiningDate(formattedDate);
    //     setEmployeeData(prevData => ({
    //       ...prevData,
    //       employeeJoiningDate: formattedDate // Make sure this matches the API field name
    //     }));
    //     setJoiningCalendarVisible(false);
    //   } else if (type === 'dob') {
    //     setSelectedDOB(formattedDate);
    //     setEmployeeData(prevData => ({
    //       ...prevData,
    //       employeeDOB: formattedDate
    //     }));
    //     setCalendarVisible(false);
    //   }
    // };

    const handleDateChange = (event: any, selectedDate?: Date) => {
        setShowDatePicker(false);
        if (selectedDate) {
            const formattedDate = moment(selectedDate).format('DD/MM/YYYY');

            if (datePickerMode === 'joining') {
                setSelectedJoiningDate(formattedDate);
                setEmployeeData(prevData => ({
                    ...prevData,
                    employeeJoiningDate: formattedDate,
                }));
            } else {
                setSelectedDOB(formattedDate);
                setEmployeeData(prevData => ({
                    ...prevData,
                    employeeDOB: formattedDate,
                }));
            }
        }
    };

    const toggleCalendar = () => {
        setCalendarVisible(!calendarVisible);
    };

    const toggleModaal = (data: any) => {
        setModaalVisible(!modaalVisible);
        setSelectedDate(data.employeeJoiningDate);
        setSelectedDOB(data.employeeDOB);
        setModaalVisible(!modaalVisible);
    };

    const debounce = (func: any, wait: any) => {
        let timeout: any;
        return function (...args: any) {
            const leter = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(leter, wait);
        };
    };

    useEffect(() => {
        // console.log('👀 Modal visibility changed:', visible);
    }, [visible]);


    const handleSubmit = async () => {
        try {
            setIsAdding(true);
            const trimmedPhone = employeeData.employeeMobileNumber?.trim() || '';

            if (trimmedPhone.length === 0) {
                setValidationErrors(prevErrors => ({
                    ...prevErrors,
                    employeeMobileNumber: 'Mobile number is required',
                }));
                setIsAdding(false);
                return false;
            }

            // ✅ Check duplicate number early before continuing
            const isDuplicatePhone = allList.some(
                (item: { employeeMobileNumber: string; employeeStatus: string }) =>
                    item.employeeMobileNumber?.trim() === trimmedPhone &&
                    item.employeeStatus !== 'delete'
            );

            if (isDuplicatePhone) {
                setValidationErrors(prevErrors => ({
                    ...prevErrors,
                    employeeMobileNumber: 'Employee with this phone number already exists...',
                }));
                setIsAdding(false); // important: reset loader
                return false;
            }


            // Validation
            await employeeFormSchema.validate(employeeData, {
                abortEarly: false,
                context: { type: employeeData.employeeSalaryDetails.type } // ✅ Pass context for conditional validation
            });
            console.log('Submitting DOB:', employeeData.employeeDOB);
            // Set required fields
            employeeData.employeeJoiningDate = selectedJoiningDate;
            employeeData.employeeDOB = selectedDOB;
            employeeData.employeeStatus = 'active';
            employeeData.countryCode = selectedCountryCode; // ✅ Attach countryCode

            // Convert email to lowercase
            const trimmedEmail = employeeData.employeeEmail?.trim().toLowerCase() || '';
            employeeData.employeeEmail = trimmedEmail;


            if (employeeData.employeeType === 'Full-time') {
                if (employeeData.employeeSalaryDetails.type === 'Fixed') {
                    employeeData.employeeSalaryDetails.salaryType = {
                        fixedSalary: {
                            fixedSalaryValue: employeeData.employeeSalaryDetails.salaryType.fixedSalary.fixedSalaryValue || 0,
                        },
                        commissionSalary: {
                            targetBased: null,
                            commissionValue: 0,
                            targetValue: 0,
                        },
                        hourlySalary: {
                            perHourSalary: 0,
                        },
                    };
                }
                else if (employeeData.employeeSalaryDetails.type === 'Commission') {
                    employeeData.employeeSalaryDetails.salaryType = {
                        fixedSalary: {
                            fixedSalaryValue: 0,
                        },
                        commissionSalary: {
                            targetBased: null, // Not used for pure commission
                            // commissionValue: employeeData.employeeSalaryDetails.salaryType.commissionSalary.commissionValue || 0,
                            commissionValue: String(employeeData.employeeSalaryDetails.salaryType.commissionSalary.commissionValue || '0'),
                            targetValue: 0, // Not used for pure commission
                        },
                        hourlySalary: {
                            perHourSalary: 0,
                        },
                    };
                }

                else if (employeeData.employeeSalaryDetails.type === 'Fixed + Commission') {
                    // const targetBased = employeeData.employeeSalaryDetails.salaryType.commissionSalary.targetBased || 'No';
                    const rawTargetBased = employeeData.employeeSalaryDetails.salaryType.commissionSalary.targetBased;
                    const targetBased = rawTargetBased === 'Yes' || rawTargetBased === 'No' ? rawTargetBased : '';


                    employeeData.employeeSalaryDetails.salaryType = {
                        fixedSalary: {
                            fixedSalaryValue: employeeData.employeeSalaryDetails.salaryType.fixedSalary.fixedSalaryValue || 0,
                        },
                        commissionSalary: {
                            targetBased: targetBased, // 'Yes' or 'No'
                            // commissionValue: employeeData.employeeSalaryDetails.salaryType.commissionSalary.commissionValue || 0, 
                            commissionValue: String(employeeData.employeeSalaryDetails.salaryType.commissionSalary.commissionValue || '0'),
                            targetValue: targetBased === 'Yes'
                                ? String(employeeData.employeeSalaryDetails.salaryType.commissionSalary.targetValue || 0)
                                : "0", // Only send targetValue if targetBased is 'Yes'
                        },
                        hourlySalary: {
                            perHourSalary: 0,
                        },
                    };
                }
            }
            else if (employeeData.employeeType === 'Freelance') {
                if (employeeData.employeeSalaryDetails.type === 'Hourly') {
                    employeeData.employeeSalaryDetails.salaryType = {
                        fixedSalary: {
                            fixedSalaryValue: 0,
                        },
                        commissionSalary: {
                            targetBased: null,
                            commissionValue: 0,
                            targetValue: 0,
                        },
                        hourlySalary: {
                            perHourSalary: employeeData.employeeSalaryDetails.salaryType.hourlySalary.perHourSalary || 0,
                        },
                    };
                }
                else if (employeeData.employeeSalaryDetails.type === 'Commission') {
                    employeeData.employeeSalaryDetails.salaryType = {
                        fixedSalary: {
                            fixedSalaryValue: 0,
                        },
                        commissionSalary: {
                            targetBased: null, // Not used for pure commission
                            // commissionValue: employeeData.employeeSalaryDetails.salaryType.commissionSalary.commissionValue || 0,
                            commissionValue: String(employeeData.employeeSalaryDetails.salaryType.commissionSalary.commissionValue || '0'),
                            targetValue: 0, // Not used for pure commission
                        },
                        hourlySalary: {
                            perHourSalary: 0,
                        },
                    };
                }
            }

            employeeData.employeeSkills = employeeData.employeeSkills.map((skill: any) => skill.skillId);
            employeeData.countryCode = selectedCountryCode;

            // API call
            // const response = await createEmployee(employeeData);
            const response = await createEmployee({
                ...employeeData,
                employeeDOB: employeeData.employeeDOB, // Already in DD/MM/YYYY
            });
            console.log('Creating employee thoroughly', response?.data?.statusCode && response.data.statusCode === 200);

            // ✅ SUCCESS CASE
            if (response?.data?.statusCode && response?.data?.statusCode === 200) {
                console.log('✅ SUCCESS BLOCK EXECUTED'); // Add this line
                console.log('Response:', response.data); // Add this line
                showToast(
                    'Success',
                    'Employee created successfully',
                    'success'
                );

                onSubmit(response.data);

                // Reset form data
                resetForm();

                return true; // ✅ Return true for success
            }
            // ✅ EMPLOYEE ALREADY EXISTS
            else if (response?.data?.statusCode === 204) {
                // ✅ Replace Toast.show with custom showToast
                showToast(
                    'Error',
                    'Employee already exists. Please use a different email address',
                    'error'
                );
                return false; // ✅ Return false for duplicate
            }
            // ✅ OTHER API ERRORS
            else {
                showToast(
                    'Error',
                    'Failed to create employee. Please try again',
                    'error'
                );
                return false; // ✅ Return false for API error
            }

        } catch (error) {
            console.error('Error creating employee:', error);

            // if (error instanceof yup.ValidationError) {
            //     const errors: any = {};
            //     error.inner.forEach((e: any) => {
            //         errors[e.path.split('.').pop()] = e.message;
            //     });
            //     setValidationErrors(errors);
            // } 
            if (error instanceof yup.ValidationError) {
                const errors: any = {};
                error.inner.forEach((e: any) => {
                    // ✅ Better error path handling
                    if (e.path) {
                        // Handle nested paths more intelligently
                        if (e.path.includes('employeeSalaryDetails.salaryType.fixedSalary.fixedSalaryValue')) {
                            errors.fixedSalaryValue = e.message;
                        } else if (e.path.includes('employeeSalaryDetails.salaryType.commissionSalary.commissionValue')) {
                            errors.commissionValue = e.message;
                        } else if (e.path.includes('employeeSalaryDetails.salaryType.hourlySalary.perHourSalary')) {
                            errors.perHourSalary = e.message;
                        } else if (e.path.includes('employeeSalaryDetails.type')) {
                            errors.salaryType = e.message;
                        } else {
                            // For other fields, use the last part of the path
                            const fieldName = e.path.split('.').pop();
                            errors[fieldName] = e.message;
                        }
                    }
                });
                console.log('Validation errors:', errors); // ✅ Debug log
                setValidationErrors(errors);
            } else {
                Toast.show({
                    text1: 'Failed to create employee',
                    text2: 'Please try again',
                    type: 'error',
                    position: 'bottom',
                    visibilityTime: 3000,
                    autoHide: true,
                });
            }

            return false; // ✅ Return false for any error
        } finally {
            setIsAdding(false);
        }
    };


    const resetEmployeeData = () => {
        setEmployeeData({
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
                    fixedSalary: {
                        fixedSalaryValue: 0,
                    },
                    commissionSalary: {
                        targetBased: 'No',
                        services: [
                            {
                                serviceId: '',
                                commissionValue: 0,
                                targetValue: 0,
                            },
                        ],
                    },
                    hourlySalary: {
                        perHourSalary: 0,
                    },
                },
            },
        });
        setSelectedJoiningDate(null);
        setSelectedDOB(null);
    };

    const debouncedHandleSubmit = debounce(handleSubmit, 1000);

    const handleUpdate = async () => {
        try {
            setIsAdding(true);
            await employeeFormSchema.validate(employeeData, { abortEarly: false });

            employeeData.employeeJoiningDate = selectedDate;

            await employeeFormSchema.validate(employeeData, { abortEarly: false });

            employeeData.employeeDOB = selectedDOB;

            await updateEmployee(employeeData);

            await getList(customerId, idSalon);

            setModaalVisible(false);
            setEmployeeData({
                userCustomerId: '',
                customerId: customerId,
                salonId: salonId,
                employeeName: '',
                employeeEmail: '',
                employeeGender: '',
                employeeMobileNumber: '',
                employeeAddress: '',
                employeeDOB: '',
                employeeJoiningDate: '',
                employeeworkingHours: '',
                employeeType: '', //added
                employeeSkills: [], //added
                employeeCertificates: [], //added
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
                            services: [
                                {
                                    serviceId: '',
                                    commissionValue: '',
                                    targetValue: '',
                                },
                            ],
                        },
                        hourlySalary: {
                            perHourSalary: '',
                        },
                    },
                },
            });
            setIsModalVisible(false);
            Toast.show({
                text1: 'Employee Updated Successfully ',
                text1Style: { fontSize: 16 },
                type: 'info',
                position: 'bottom',
                visibilityTime: 3000,
                autoHide: true,
            });
        } catch (error) {
            if (error instanceof yup.ValidationError) {
                const errors: any = {};
                error.inner.forEach((e: any) => {
                    errors[e.path.split('.').pop()] = e.message;
                });
                setValidationErrors(errors);
                Toast.show({
                    text1: 'Form Validation Error',
                    text2: 'Please correct the following issues before submitting:',
                    text1Style: { fontSize: 18, color: 'red' },
                    text2Style: { fontSize: 11, color: 'red' },
                    type: 'error',
                    position: 'bottom',
                    visibilityTime: 3000,
                    autoHide: true,
                });
            } else {
                console.error('validation error:', error);
            }
        } finally {
            setIsAdding(false);
        }
    };
    const debouncedUpdateButton = debounce(handleUpdate, 1000);

    const handleDeletService = async () => {
        try {
            await deleteEmployee(deleteData);
            const updatedList: any = filteredEmployees.filter(
                item => item.employeeId !== deleteData.employeeId,
            );
            setFilteredEmployees(updatedList);

            setDeleteModalVisible(false);

            getList(customerId, idSalon);
            Toast.show({
                text1: 'Employee deleted successfully ',
                text1Style: { fontSize: 16 },
                type: 'error',
                position: 'bottom',
                visibilityTime: 3000,
                autoHide: true,
            });
        } catch (error) { }
    };
    const debouncedHandleDelete = debounce(handleDeletService, 100);

    // const singleEmployeeData = async (employeeId: any ) => {
    //   const res = await getSingleEmployee (customerId, idSalon, employeeId);
    //   setEmployeeData(res.data.employeeId);
    //   setEmployeeData(res.data);
    // }

    const singleEmployeeData = async (value: any) => {
        try {
            const response = await getSingleEmployee(
                value.customerId,
                value.idSalon,
                value.employeeId,
                'today'
            );
        } catch (err) {
            console.log('error now:', err);
        }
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

    const scrollViewRef = useRef(null);

    const deleteServicePopUp = async (data: any) => {
        setDeleteModalVisible(true);
        const obj = {
            userCustomerId: data.userCustomerId,
            customerId: data.customerId,
            salonId: data.salonId,
            employeeId: data.employeeId,
            employeeStatus: 'Inactive',
        };
        setDeleteData(obj);
    };

    const employeeFormSchema = yup.object().shape({
        employeeName: yup
            .string()
            .matches(
                // /^[A-Za-z]+(\s*[A-Za-z]*)*$/,
                // /^[A-Za-z]+(?: [A-Za-z]+)*$/,
                /^[A-Za-z]+(?: [A-Za-z]+)*\s*$/,
                'Only alphabet characters are allowed with space between names',
            )
            .max(100, 'Employee name cannot exceed 100 characters')
            .required('This field is required'),

        // employeeEmail: yup
        //     .string()
        //     .email('Invalid email format')   // ✅ Allow any valid email address
        //     .nullable()
        //     .transform((curr, orig) => (orig === '' ? null : curr)),
        employeeEmail: yup
            .string()
            .matches(
                /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
                'Invalid email format'
            )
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

        // employeeJoiningDate: yup
        //     .string()
        //     .matches(
        //         /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[012])\/(19|20)\d\d$/,
        //         'Date must be in DD/MM/YYYY format'
        //     )
        //     .transform((curr, orig) => (orig === '' ? null : curr)),
        // .required('This field is required'),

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
                // 'Contact number must be 10 digits long and contain only numbers',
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
            .transform((curr, orig) => (orig === '' ? null : curr))
            .max(100, 'Address cannot exceed 100 characters'),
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

        // employeeSalaryDetails: yup.object().shape({
        //     salaryStructure: yup.object().shape({
        //         employeeSalaryValue: yup
        //             .string()
        //             .matches(/^\d*\.?\d+$/, ' Salary Value must be a valid number')

        //             .max(15, 'Salary Value must be up to 15 characters')
        //             .nullable()
        //             .transform((curr, orig) => (orig === '' ? null : curr)),
        //         employeeSalaryTarget: yup
        //             .string()
        //             .matches(/^\d*\.?\d+$/, ' Salary Target must be a valid number')

        //             .max(15, 'Salary Target must be up to 15 characters')
        //             .nullable()
        //             .transform((curr, orig) => (orig === '' ? null : curr)),
        //         employeeIncentivePercentage: yup
        //             .string()
        //             .matches(/^\d+$/, 'Incentive percentage must contain only numbers')
        //             .test('is-valid-percentage', 'Invalid percentage', value => {
        //                 if (value) {
        //                     const intValue = parseInt(value, 10);
        //                     return intValue >= 0 && intValue <= 100;
        //                 }
        //                 return true;
        //             })
        //             .nullable()
        //             .transform((curr, orig) => (orig === '' ? null : curr)),
        //     }),
        // }),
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
                        .typeError('Fixed salary value must be a number')
                        .when('$type', {
                            is: (type) => type === 'Fixed' || type === 'Fixed + Commission',
                            then: (schema) => schema.required('This field is required'),
                            otherwise: (schema) => schema.nullable()
                        }),
                }),

                commissionSalary: yup.object().shape({
                    targetBased: yup
                        .string()
                        .when('$type', {
                            is: 'Fixed + Commission',
                            then: (schema) => schema
                                .required('This field is required') // Custom message here
                                .oneOf(['Yes', 'No'], 'This field is required'), // Same custom message
                            otherwise: (schema) => schema.nullable()
                        }),
                    commissionValue: yup
                        .number()
                        .typeError('Commission percentage must be a number')
                        .min(0, 'Commission percentage cannot be negative')
                        .max(100, 'Commission percentage cannot exceed 100')
                        .when('$type', {
                            is: (type) => type === 'Commission' || type === 'Fixed + Commission',
                            then: (schema) => schema.required('This field is required'),
                            otherwise: (schema) => schema.nullable()
                        }),
                }),

                hourlySalary: yup.object().shape({
                    perHourSalary: yup
                        .number()
                        .typeError('Per hour salary must be a number')
                        .nullable()
                        .transform((curr, orig) => (orig === '' ? null : curr))
                        .when('$type', {
                            is: (type) => type === 'Hourly',
                            then: (schema) => schema.required('This field is required'),
                            otherwise: (schema) => schema.nullable()
                        }),
                }),
            }),
        })

    });

    const data = [
        { label: 'Hourly', value: 'Hourly' },
        { label: 'Fixed', value: 'Fixed' },
        { label: 'Percentage', value: 'Percentage' },
    ];

    const genderData = [
        { label: 'Male', value: 'Male' },
        { label: 'Female', value: 'Female' },
        { label: 'Other', value: 'Other' },
    ];

    const datas = [
        { label: 'Yes', value: 'True' },
        { label: 'No', value: 'False' },
    ];
    const hours = [
        { label: '1 hour', value: '1 hour' },
        { label: '2 hour', value: '2 hour' },
        { label: '3 hour', value: '3 hour' },
        { label: '4 hour', value: '4 hour' },
        { label: '5 hour', value: '5 hour' },
        { label: '6 hour', value: '6 hour' },
        { label: '7 hour', value: '7 hour' },
        { label: '8 hour', value: '8 hour' },
        { label: '9 hour', value: '9 hour' },
        { label: '10 hour', value: '10 hour' },
        { label: '11 hour', value: '11 hour' },
        { label: '12 hour', value: '12 hour' },
    ];

    // const WorkingHoursModal = ({ visible, onClose }) => {
    // const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    // const [workingHours, setWorkingHours] = useState(
    //   days.map(day => ({ day, start: '00:00 AM', end: '00:00 AM' }))
    // );

    const [active, setActive] = useState([]);

    const activeData = (allList: any) => {
        if (!Array.isArray(allList)) {
            console.log('allList is not an array:', allList);
            setActive([]);
            return;
        }
        const res = allList.filter((e: any) => {
            return e.employeeStatus === 'active';
        });
        setActive(res || []);
    };

    useEffect(() => {
        if (allList) {
            activeData(allList);
        }
    }, [allList]);

    const toggleEye = () => {
        setShowDropdown(!showDropdown);
    };
    const [workingHours, setWorkingHours] = useState({
        Mon: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
        Tue: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
        Wed: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
        Thu: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
        Fri: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
        Sat: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
        Sun: { start: '00:00', end: '00:00', startPeriod: 'AM', endPeriod: 'PM' },
    });

    const showTimePicker = (day: string, type: 'start' | 'end') => {
        setActiveTimeField({ day, type });
        setTimePickerVisible(true);
    };

    const hideTimePicker = () => {
        setTimePickerVisible(false);
    };

    const handleTimeConfirm = (date: Date) => {
        const formattedTime = moment(date).format('hh:mm');
        const period = moment(date).format('A');

        setWorkingHours(prev => ({
            ...prev,
            [activeTimeField.day]: {
                ...prev[activeTimeField.day],
                [activeTimeField.type]: formattedTime,
                [`${activeTimeField.type}Period`]: period,
            },
        }));
        hideTimePicker();
    };

    useFocusEffect(
        React.useCallback(() => {
            const getEmployeeList = async () => {
                if (customerId && idSalon) {
                    try {
                        setLoading(true);
                        const response = await getAllEmployeeList(customerId, idSalon);

                        if (response?.data) {
                            // Filter out deleted employees
                            const activeEmployees = response.data.filter(
                                (employee: any) => employee.employeeStatus !== 'delete',
                            );
                            setAllList(response.data);
                            setFilteredEmployees(activeEmployees);
                        }
                    } catch (error) {
                        console.error('Error fetching employee list:', error);
                        setAllList([]);
                        setFilteredEmployees([]);
                    } finally {
                        setLoading(false);
                    }
                }
            };

            getEmployeeList();
        }, [customerId, idSalon, refreshKey]),
    );

    // Add this function to handle time changes
    // const handleTimeChange = (time: Date) => {
    //   const formattedTime = moment(time).format('HH:mm');
    //   setWorkingHours(prev => ({
    //     ...prev,
    //     [activeTimeField.day]: {
    //       ...prev[activeTimeField.day],
    //       [activeTimeField.field]: formattedTime,
    //     },
    //   }));
    //   setTimePickerVisible(false);
    // };
    const resetShiftTimes = () => {
        if (isAutoFillEnabled) {
            // If Auto Fill is enabled, reset only error — keep times as-is
            setShiftTimeError('');
            return;
        }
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
        setIsAutoFillEnabled(false);
        setAutoFilledDays([]);
    };
    const handleTimeChange = (time: Date) => {
        const hours = time.getHours();
        const minutes = time.getMinutes();
        const period = hours >= 12 ? 'PM' : 'AM';
        const formattedHours = hours % 12 || 12;
        const formattedTime = `${formattedHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;

        setWorkingHours(prev => ({
            ...prev,
            [activeTimeField.day]: {
                ...prev[activeTimeField.day],
                [activeTimeField.field]: formattedTime,
                [`${activeTimeField.field}Period`]: period
            },
        }));
        setTimePickerVisible(false);
    };

    const handleSaveShiftTimes = () => {

        const hasAnyShiftTime = Object.entries(workingHours).some(
            ([_, times]) => times.start !== '00:00' || times.end !== '00:00'
        );

        // Check for incomplete entries
        const hasInvalidShift = Object.entries(workingHours).some(
            ([_, times]) =>
                (times.start !== '00:00' && times.end === '00:00') ||
                (times.start === '00:00' && times.end !== '00:00')
        );

        if (!hasAnyShiftTime) {
            setShiftTimeError('Please select shift time');
            return false; // Return false for validation error
        }


        if (hasInvalidShift) {
            setShiftTimeError('Please select both start and end times for at least one day.');
            return false; // Return false for validation error
        }

        const shiftTimes = Object.entries(workingHours)
            .filter(([_, times]) => times.start !== '00:00' && times.end !== '00:00')
            .map(([day, times]) => ({
                day,
                ...times,
            }));

        setEmployeeData(prev => ({
            ...prev,
            employeeShiftTime: shiftTimes,
        }));
        setShiftTimeError(''); // Clear error
        setShiftTimeModalVisible(false);
        showToast(
            'Sucess',
            'Shift time added successfully',
            'success'
        )
        return true; // Return true for successful save
    };


    const [searchFocused, setSearchFocused] = useState(false);

    // 2. Date picker handler
    const handleDatePicked = (event, selectedDate) => {
        if (datePickerMode === 'dob') {
            setShowDatePicker(false);
            if (selectedDate) {
                const formatted = moment(selectedDate).format('DD/MM/YYYY');
                setSelectedDOB(formatted);
                setEmployeeData(prev => ({ ...prev, employeeDOB: formatted }));
            }
        } else if (datePickerMode === 'joining') {
            setShowJoiningDatePicker(false);
            if (selectedDate) {
                const formatted = moment(selectedDate).format('DD/MM/YYYY');
                setSelectedJoiningDate(formatted);
                setEmployeeData(prev => ({ ...prev, employeeJoiningDate: formatted }));
            }
        }
    };

    // const handleServiceSelection = (selectedItem: any) => {
    //   if (selectedItem) {
    //     console.log('Service selected:', selectedItem);
    //     setSelectedService({
    //       serviceId: selectedItem.value,
    //       serviceName: selectedItem.label,
    //     });
    //     setSelectedServiceDetails({
    //       serviceId: selectedItem.value,
    //       label: selectedItem.label,
    //       serviceAmount: selectedItem.serviceAmount,
    //     });
    //   }
    // };
    const handleServiceSelection = (selectedItem: any) => {
        if (selectedItem) {
            console.log('Service selected:', selectedItem);
            console.log('Selected Service ID:', selectedItem.value); // 👈 Log service ID

            setSelectedService({
                serviceId: selectedItem.value,
                serviceName: selectedItem.label,
            });

            setSelectedServiceDetails({
                serviceId: selectedItem.value,
                label: selectedItem.label,
                serviceAmount: selectedItem.serviceAmount,
            });
        }
    };

    // Add this useFocusEffect to reset search when screen comes into focus
    useFocusEffect(
        React.useCallback(() => {
            // Reset search text and filtered employees
            setSearchText('');
            if (allList.length > 0) {
                const activeEmployees = allList.filter(
                    (employee: any) => employee.employeeStatus !== 'delete'
                );
                setFilteredEmployees(activeEmployees);
            }
        }, [allList])
    );
    const [sourceScreen, setSourceScreen] = useState<'EMPLOYEE_LIST' | 'DASHBOARD_SERVICE' | 'ADD_SERVICE_MODAL' | null>(null);

    const fourteenYearsAgo = new Date();
    fourteenYearsAgo.setFullYear(fourteenYearsAgo.getFullYear() - 14);

    return (
        <>
            <KeyboardAvoidingView
                style={{ flex: 1, paddingBottom: responsiveHeight(-5) }}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <Modal
                    isVisible={visible}
                    animationIn="slideInUp"
                    animationOut="slideOutDown"
                    onRequestClose={() => {
                        // setVisible(false);
                        // onClose();
                    }}
                    // onBackdropPress={() => {
                    //     setVisible(false);
                    //     onClose();
                    // }}
                    useNativeDriver={true}
                    hideModalContentWhileAnimating={true}
                    animationInTiming={300}
                    animationOutTiming={300}
                    backdropPressToClose={false} // Add this line
                    backdropOpacity={0.3}
                    style={{
                        marginHorizontal: responsiveWidth(4),
                        marginTop: responsiveHeight(15)
                    }}
                >
                    <View style={{ borderRadius: responsiveWidth(5), overflow: 'hidden', backgroundColor: 'transparent', }}>
                        {/* Gradient Header */}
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
                            }}>Add Employee</Text>
                        </LinearGradient>
                        <ScrollView
                            keyboardShouldPersistTaps="handled"
                            showsVerticalScrollIndicator={false}
                            style={{
                                backgroundColor: '#fff',
                                borderBottomLeftRadius: responsiveWidth(5),
                                borderBottomRightRadius: responsiveWidth(5),
                                paddingTop: responsiveHeight(2),
                                // paddingBottom: responsiveHeight(20),
                                shadowColor: '#000',
                                shadowOpacity: 0.08,
                                shadowRadius: 8,
                                elevation: 5,
                                marginBottom: responsiveHeight(5),
                            }}

                        >
                            <ScrollView
                                showsVerticalScrollIndicator={false}
                                // keyboardShouldPersistTaps="handled"
                                contentContainerStyle={{ paddingBottom: responsiveHeight(10) }}>
                                <Text style={{
                                    marginLeft: responsiveWidth(3.4),
                                    fontSize: responsiveFontSize(1.8),
                                    color: '#000',
                                    fontWeight: '500',
                                }}>
                                    Personal Information
                                </Text>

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
                                        onChangeText={text =>
                                            handleInputChange('employeeName', text)
                                        }
                                        value={employeeData.employeeName}
                                    />
                                </View>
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

                                {/* Mobile Number */}
                                {/* <View style={{ marginBottom: responsiveHeight(0), }}>
                            <Text style={{
                                color: '#666',
                                fontSize: responsiveFontSize(1.6),
                                fontWeight: '500',
                                marginLeft: responsiveWidth(3.5),
                                marginTop: responsiveHeight(1),
                                marginBottom: responsiveHeight(1)
                            }}>Mobile number *</Text>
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
                                placeholder="Enter mobile number"
                                placeholderTextColor={'grey'}
                                onChangeText={text =>
                                    handleInputChange('employeeMobileNumber', text)
                                }
                                value={employeeData.employeeMobileNumber}
                                keyboardType="numeric"
                            />
                        </View>
                        {validationErrors.employeeMobileNumber && (
                            <Text
                                style={{
                                    color: 'red',
                                    fontSize: 10,
                                    marginLeft: responsiveWidth(3.5),

                                    marginBottom: responsiveHeight(1),
                                }}>
                                {validationErrors.employeeMobileNumber}
                            </Text>
                        )} */}
                                <View style={{ marginBottom: responsiveHeight(0) }}>
                                    <Text style={{
                                        color: '#666',
                                        fontSize: responsiveFontSize(1.6),
                                        fontWeight: '500',
                                        marginLeft: responsiveWidth(3.5),
                                        marginTop: responsiveHeight(1),
                                        marginBottom: responsiveHeight(1)
                                    }}>
                                        Mobile number *
                                    </Text>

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
                                            defaultCode="IN"
                                            layout="first"
                                            disableArrowIcon={false}
                                            disableShadow
                                            disableAutoFocus
                                            withDarkTheme={false}
                                            // onChangeCountry={(country) => {
                                            //     setSelectedCountryCode(`+${country.callingCode[0]}`);

                                            // }}
                                            onChangeCountry={(country) => {
                                                const code = `+${country.callingCode[0]}`;
                                                setSelectedCountryCode(code);
                                                setEmployeeData((prev: any) => ({
                                                    ...prev,
                                                    countryCode: code, // ✅ always store separately
                                                }));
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

                                        {/* Phone Number Input */}
                                        <TextInput
                                            style={{
                                                flex: 1,
                                                fontSize: responsiveFontSize(1.7),
                                                color: '#000',
                                                fontWeight: '400',
                                            }}
                                            placeholder="Enter mobile number"
                                            placeholderTextColor="grey"
                                            keyboardType="phone-pad"
                                            onChangeText={(text) => {
                                                setPhoneNumber(text);
                                                handleInputChange('employeeMobileNumber', text);
                                            }}
                                            value={phoneNumber}
                                        />
                                    </View>

                                    {/* Validation error */}
                                    {validationErrors.employeeMobileNumber && (
                                        <Text style={{
                                            color: 'red',
                                            fontSize: 10,
                                            marginLeft: responsiveWidth(3.5),
                                            marginTop: responsiveHeight(0.5),
                                        }}>
                                            {validationErrors.employeeMobileNumber}
                                        </Text>
                                    )}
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
                                        onChangeText={text =>
                                            handleInputChange('employeeEmail', text)
                                        }
                                        value={employeeData.employeeEmail}
                                    />
                                </View>
                                {validationErrors.employeeEmail && (
                                    <Text
                                        style={{
                                            color: 'red',
                                            fontSize: 10,
                                            marginLeft: responsiveWidth(3.5),
                                            marginBottom: responsiveHeight(1),
                                        }}>
                                        {validationErrors.employeeEmail}
                                    </Text>
                                )}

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
                                        style={[styles.inputss2]}
                                        onPress={() => setShowDatePicker(true)}>
                                        <Text
                                            style={{
                                                color: selectedDOB ? 'black' : 'grey',
                                                fontSize: responsiveFontSize(1.7),
                                                // marginLeft: 6,
                                            }}>
                                            {selectedDOB || 'Date of birth'}
                                        </Text>
                                        <Image
                                            source={require('../assets/Icons/inputfieldCalendar.png')}
                                            style={styles.calendarIcon}
                                        />
                                    </TouchableOpacity>

                                    {showDatePicker && (
                                        <DateTimePicker
                                            // value={date || new Date()}
                                            value={date || fourteenYearsAgo}  // Use selected date or default to 14 years ago
                                            mode="date"
                                            display={Platform.OS === 'ios' ? 'spinner' : 'default'} // Different 
                                            onChange={(event, selectedDate) => {
                                                setShowDatePicker(false); // 👈 CLOSE PICKER IMMEDIATELY FIRST!

                                                if (event.type === 'set' && selectedDate) {
                                                    setDate(selectedDate);
                                                    const formattedDate = selectedDate.toISOString().split('T')[0];
                                                    setSelectedDOB(moment(formattedDate).format('DD/MM/YYYY'));
                                                    handleInputChange('employeeDOB', formattedDate);
                                                }
                                            }}

                                            maximumDate={fourteenYearsAgo} // Prevents selecting future dates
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
                                // style={styles.input}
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
                                placeholderStyle={styles.placeholderStyle}
                                selectedTextStyle={styles.selectedTextStyle}
                                data={genderData}
                                maxHeight={300}
                                labelField="label"
                                valueField="value"
                                placeholder="Gender"
                                value={employeeData.employeeGender}
                                onChange={item => {
                                    handleInputChange('employeeGender', item.value);
                                }}
                                iconStyle={{
                                    tintColor: '#8A2BE2',
                                    marginRight: responsiveWidth(3),
                                }} // Change the icon color here and applying right margin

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
                                        backgroundColor: selected ? '#E194D3' : 'transparent',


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
                                            value={employeeData.employeeGender}
                                            placeholder="Gender"
                                            onChange={(item) => handleInputChange('employeeGender', item.value)}
                                            showSearch={false}
                                            labelField="label"
                                            valueField="value"
                                            maxHeight={300}
                                            widthPercent={84.5}
                                        />
                                    </View>


                                    {validationErrors.employeeGender && (
                                        <Text
                                            style={{
                                                color: 'red',
                                                fontSize: 10,
                                                marginLeft: responsiveWidth(6),
                                                marginTop: 4,
                                            }}>
                                            {validationErrors.employeeGender}
                                        </Text>
                                    )}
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
                                        onChangeText={text =>
                                            handleInputChange('employeeAddress', text)
                                        }
                                        value={employeeData.employeeAddress}
                                    />
                                </View>
                                {validationErrors.employeeAddress ? (
                                    <Text
                                        style={{
                                            color: 'red',
                                            fontSize: 10,
                                            marginLeft: responsiveWidth(4),
                                            marginTop: 4,
                                        }}>
                                        {validationErrors.employeeAddress}
                                    </Text>
                                ) : null}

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
                                    salonId={idSalon}
                                    selectedJobRole={employeeData.employeeJobRole}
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
                                        style={[styles.inputss2]}
                                        onPress={() => setShowJoiningDatePicker(true)}>
                                        <Text
                                            style={{
                                                color: selectedJoiningDate ? 'black' : 'grey',
                                                fontSize: responsiveFontSize(1.7),
                                                // marginLeft: 3,
                                            }}>
                                            {selectedJoiningDate || 'Date of joining'}
                                        </Text>
                                        <Image
                                            source={require('../assets/Icons/inputfieldCalendar.png')}
                                            style={styles.calendarIcon}
                                        />
                                    </TouchableOpacity>

                                    {validationErrors.employeeJoiningDate && (
                                        <Text
                                            style={{
                                                color: 'red',
                                                fontSize: 10,
                                                marginLeft: responsiveWidth(3.5),
                                                marginBottom: responsiveHeight(1),
                                            }}>
                                            {validationErrors.employeeJoiningDate}
                                        </Text>
                                    )}


                                    {showJoiningDatePicker && (
                                        <DateTimePicker
                                            value={new Date()}
                                            mode="date"
                                            display="default"
                                            // onChange={(event, date) => {
                                            //   setShowJoiningDatePicker(false);
                                            //   if (date) {
                                            //     const formattedDate =
                                            //       moment(date).format('DD/MM/YYYY');
                                            //     setSelectedJoiningDate(formattedDate);
                                            //     handleInputChange(
                                            //       'employeeJoiningDate',
                                            //       formattedDate,
                                            //     );
                                            //   }
                                            // }}
                                            onChange={(event, date) => {
                                                setShowJoiningDatePicker(false);

                                                if (event.type === 'dismissed') {
                                                    // User canceled, do nothing!
                                                    return;
                                                }

                                                if (date) {
                                                    const formattedDate = moment(date).format('DD/MM/YYYY');
                                                    setSelectedJoiningDate(formattedDate);
                                                    handleInputChange('employeeJoiningDate', formattedDate);
                                                }
                                            }}
                                        />
                                    )}
                                </View>

                                {/* Shift Time */}

                                <View style={{ marginBottom: responsiveHeight(0), }}>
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
                                        // onPress={() => {
                                        //     console.log('employeeData.employeeShiftTime:', employeeData?.employeeShiftTime);

                                        //     populateWorkingHoursFromEmployeeData();
                                        //     setShiftTimeModalVisible(true);
                                        // }}
                                        onPress={() => {
                                            if (Array.isArray(employeeData?.employeeShiftTime) && employeeData.employeeShiftTime.length > 0) {
                                                console.log('Employee Shift Times:');
                                                employeeData.employeeShiftTime.forEach((shift, index) => {
                                                    console.log(`  Shift ${index + 1}: ${shift.startTime || 'N/A'} - ${shift.endTime || 'N/A'}`);
                                                });
                                            } else {
                                                console.log('No shift time data available');
                                            }

                                            populateWorkingHoursFromEmployeeData();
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
                                                    // styles.inputText,
                                                    {
                                                        fontSize: responsiveFontSize(1.8),
                                                        color: '#999999', // Subtle gray placeholder text
                                                        fontFamily: 'Roboto-Regular',
                                                        justifyContent: 'center',
                                                        alignItems: 'center',
                                                    },
                                                    {
                                                        color: employeeData?.employeeShiftTime?.length
                                                            ? 'black'
                                                            : 'grey',
                                                    },
                                                ]}
                                            >
                                                {employeeData?.employeeShiftTime?.length
                                                    ? 'View shift time'
                                                    : 'Add shift time'}
                                            </Text>

                                            <Ionicons name="time-outline" size={18} color="#888" style={{ justifyContent: 'center', alignItems: 'center' }} />
                                        </View>
                                    </TouchableOpacity>


                                    <Modal
                                        isVisible={shiftTimeModalVisible}
                                        transparent={true}
                                        animationType="slide"
                                        onRequestClose={() => setShiftTimeModalVisible(false)}
                                        useNativeDriver={true}
                                        hideModalContentWhileAnimating={true}  // Add this line
                                        animationInTiming={300}  // Add this line
                                        animationOutTiming={300}
                                        style={{ flex: 1, justifyContent: 'flex-end', margin: 0, }}>
                                        <View style={{
                                            backgroundColor: '#fff',
                                            // width: responsiveWidth(92),
                                            borderTopLeftRadius: responsiveWidth(5),
                                            borderTopRightRadius: responsiveWidth(5),
                                            paddingBottom: responsiveHeight(8),
                                            marginHorizontal: responsiveWidth(4),
                                        }}>
                                            {/* <View style={styles.shiftModalContent}> */}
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
                                                }}>Add Shift Time</Text>
                                            </LinearGradient>

                                            <View
                                                style={{
                                                    flexDirection: 'row',
                                                    justifyContent: 'flex-start',
                                                    alignItems: 'center',
                                                    marginBottom: responsiveHeight(1),
                                                    paddingHorizontal: responsiveWidth(3.5),
                                                    gap: responsiveWidth(3),
                                                    marginTop: responsiveHeight(2)
                                                }}
                                            >
                                                <View style={{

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
                                                        marginTop: responsiveHeight(0),
                                                        height: 20,
                                                        width: 20,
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

                                                            setAutoFilledDays(Object.keys(mappedWorkingHours));
                                                            setIsAutoFillEnabled(true);
                                                        } else {
                                                            // Auto Fill OFF → clear only the auto-filled days
                                                            const cleared = { ...workingHours };
                                                            autoFilledDays.forEach(day => {
                                                                cleared[day] = {
                                                                    start: '00:00',
                                                                    end: '00:00',
                                                                    startPeriod: 'AM',
                                                                    endPeriod: 'PM',
                                                                };
                                                            });

                                                            setWorkingHours(cleared);
                                                            setAutoFilledDays([]);
                                                            setIsAutoFillEnabled(false);
                                                        }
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
                                                    }}>
                                                        {/* Auto Fill */}
                                                    </Text>
                                                </TouchableOpacity>
                                            </View>

                                            <ScrollView style={styles.timePickerContainer}>
                                                {/* {Object.entries(workingHours).map(
                                            ([day, hours]) => (
                                                <View key={day} style={styles.dayRow}>
                                                    <Text style={styles.dayText}>{day}</Text>
                                                    <View style={styles.timeInputContainer}>
                                                        <TouchableOpacity
                                                            style={styles.timeInput}
                                                            onPress={() => {
                                                                setActiveTimeField({
                                                                    day,
                                                                    field: 'start',
                                                                });
                                                                setTimePickerVisible(true);
                                                            }}>
                                                            <Text
                                                                style={{
                                                                    color: 'grey',
                                                                }}>
                                                                {hours.start || '00:00'}
                                                            </Text>
                                                        </TouchableOpacity>

                                                        <TouchableOpacity
                                                            style={styles.periodButton}
                                                            onPress={() => {
                                                                setWorkingHours(prev => ({
                                                                    ...prev,
                                                                    [day]: {
                                                                        ...prev[day],
                                                                        // period: prev[day].period === 'AM' ? 'PM' : 'AM'
                                                                        startPeriod:
                                                                            prev[day].startPeriod === 'AM'
                                                                                ? 'PM'
                                                                                : 'AM',
                                                                    },
                                                                }));
                                                            }}>
                                                            <Text style={styles.periodText}>
                                                                {hours.startPeriod}
                                                            </Text>
                                                        </TouchableOpacity>

                                                        <Text style={styles.toText}>to</Text>

                                                        <TouchableOpacity
                                                            style={styles.timeInput}
                                                            onPress={() => {
                                                                setActiveTimeField({
                                                                    day,
                                                                    field: 'end',
                                                                });
                                                                setTimePickerVisible(true);
                                                            }}>
                                                            <Text
                                                                style={{
                                                                    color: 'grey',
                                                                }}>
                                                                {hours.end || '00:00'}
                                                            </Text>
                                                        </TouchableOpacity>

                                                        <TouchableOpacity
                                                            style={styles.periodButton}
                                                            onPress={() => {
                                                                setWorkingHours(prev => ({
                                                                    ...prev,
                                                                    [day]: {
                                                                        ...prev[day],
                                                                        // period: prev[day].period === 'AM' ? 'PM' : 'AM'
                                                                        endPeriod:
                                                                            prev[day].endPeriod === 'AM'
                                                                                ? 'PM'
                                                                                : 'AM',
                                                                    },
                                                                }));
                                                            }}>
                                                            <Text style={styles.periodText}>
                                                                {hours.endPeriod}
                                                            </Text>
                                                        </TouchableOpacity>
                                                    </View>
                                                </View>
                                            ),
                                        )} */}
                                                {Object.entries(workingHours).map(([day, hours]) => {
                                                    const fullDayName = fullDayMap[day]; // Convert "Mon" → "Monday"
                                                    const isClosed = closedDays.includes(fullDayName.toLowerCase()); // Match against normalized closedDays

                                                    return (
                                                        <View key={day} style={[styles.dayRow, isClosed && { opacity: 0.4 }]}>
                                                            <Text style={[styles.dayText, isClosed && { color: 'grey' }]}>
                                                                {day}
                                                            </Text>

                                                            <View style={styles.timeInputContainer}>
                                                                <TouchableOpacity
                                                                    style={styles.timeInput}
                                                                    disabled={isClosed}
                                                                    onPress={() => {
                                                                        if (!isClosed) {
                                                                            setActiveTimeField({ day, field: 'start' });
                                                                            setTimePickerVisible(true);
                                                                        }
                                                                    }}>
                                                                    <Text style={{ color: isClosed ? '#bbb' : 'grey' }}>
                                                                        {hours.start || '00:00'}
                                                                    </Text>
                                                                </TouchableOpacity>

                                                                <TouchableOpacity
                                                                    style={styles.periodButton}
                                                                    disabled={isClosed}
                                                                    onPress={() => {
                                                                        if (!isClosed) {
                                                                            setWorkingHours(prev => ({
                                                                                ...prev,
                                                                                [day]: {
                                                                                    ...prev[day],
                                                                                    startPeriod: prev[day].startPeriod === 'AM' ? 'PM' : 'AM',
                                                                                },
                                                                            }));
                                                                        }
                                                                    }}>
                                                                    <Text style={styles.periodText}>{hours.startPeriod}</Text>
                                                                </TouchableOpacity>

                                                                <Text style={[styles.toText, isClosed && { color: 'grey' }]}>to</Text>

                                                                <TouchableOpacity
                                                                    style={styles.timeInput}
                                                                    disabled={isClosed}
                                                                    onPress={() => {
                                                                        if (!isClosed) {
                                                                            setActiveTimeField({ day, field: 'end' });
                                                                            setTimePickerVisible(true);
                                                                        }
                                                                    }}>
                                                                    <Text style={{ color: isClosed ? '#bbb' : 'grey' }}>
                                                                        {hours.end || '00:00'}
                                                                    </Text>
                                                                </TouchableOpacity>

                                                                <TouchableOpacity
                                                                    style={styles.periodButton}
                                                                    disabled={isClosed}
                                                                    onPress={() => {
                                                                        if (!isClosed) {
                                                                            setWorkingHours(prev => ({
                                                                                ...prev,
                                                                                [day]: {
                                                                                    ...prev[day],
                                                                                    endPeriod: prev[day].endPeriod === 'AM' ? 'PM' : 'AM',
                                                                                },
                                                                            }));
                                                                        }
                                                                    }}>
                                                                    <Text style={styles.periodText}>{hours.endPeriod}</Text>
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
                                                        marginLeft: responsiveWidth(5),
                                                        marginBottom: responsiveHeight(2.5),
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
                                                    marginBottom: responsiveHeight(0),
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
                                                    }}
                                                >
                                                    <Text style={{ color: '#888282', fontWeight: '700', fontSize: responsiveFontSize(2) }}>Cancel</Text>
                                                </TouchableOpacity>

                                                <TouchableOpacity onPress={() => {
                                                    console.log('Shift Times:');
                                                    Object.entries(workingHours).forEach(([day, times]) => {
                                                        console.log(`${day}: ${times.start} ${times.startPeriod} - ${times.end} ${times.endPeriod}`);
                                                    });

                                                    const isValid = handleSaveShiftTimes();
                                                    if (isValid) {
                                                        // resetShiftTimes();
                                                        setShiftTimeModalVisible(false); // ✅ Just close the modal
                                                    }
                                                }}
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
                                                            {isAdding ? 'Adding...' : 'Add'}
                                                        </Text>
                                                    </LinearGradient>
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                        {/* </View> */}
                                    </Modal>

                                    <DateTimePickerModal
                                        isVisible={isTimePickerVisible}
                                        mode="time"
                                        onConfirm={handleTimeChange}
                                        // onConfirm={handleTimeConfirm}
                                        onCancel={() => setTimePickerVisible(false)}
                                        is24Hour={false}
                                    />
                                </View>

                                {/* Add Skill */}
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
                                        gap: responsiveWidth(3),
                                    }}>
                                        {/* Conditional rendering based on skills availability */}
                                        {/* {skills.length === 0 ? (
            // Show "No skills found" placeholder when no skills available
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
                    borderColor: '#e5e5e5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    width: responsiveWidth(70),
                    marginBottom: responsiveHeight(1),
                    fontSize: responsiveFontSize(1.7),
                    borderWidth: 0,
                    color: '#000',
                    fontWeight: '400',
                }}
                itemTextStyle={{
                    color: '#000',
                    fontSize: responsiveFontSize(1.7),
                    paddingVertical: responsiveHeight(0.5),
                }}
                placeholderStyle={{
                    color: selectedSkills.length > 0 ? '#000' : '#888',
                    fontSize: responsiveFontSize(1.7),
                }}
                containerStyle={{
                    borderRadius: responsiveWidth(2),
                    marginVertical: responsiveHeight(0.2),
                    overflow: 'hidden',
                    zIndex: 999999,
                    elevation: 999999,
                }}
                selectedTextStyle={{
                    color: '#000',
                    fontSize: responsiveFontSize(1.7),
                    paddingVertical: responsiveHeight(0.5),
                }}
                inputSearchStyle={{
                    color: 'black',
                    fontSize: responsiveFontSize(2),
                    borderRadius: responsiveWidth(3),
                    backgroundColor: '#fff',
                    borderBottomWidth: 1,
                    borderBottomColor: '#e5e5e5',
                    paddingVertical: 10,
                    paddingHorizontal: 15,
                }}
                data={
                    Array.isArray(skills) && skills.length > 0
                        ? skills.map(skill => ({
                            skillId: skill.skillId,
                            skillName: skill.skillName,
                            disabled: false,
                        }))
                        : []
                }
                maxHeight={300}
                labelField="skillName"
                valueField="skillId"
                placeholder={
                    selectedSkills.length === 0
                        ? "Select skills"
                        : selectedSkills.length > 3
                            ? selectedSkills.slice(0, 3).map(skill => skill.skillName).join(', ') + '...'
                            : selectedSkills.map(skill => skill.skillName).join(', ')
                }
                value={selectedSkills
                    .filter(skill => skill.skillId !== 'no-skill')
                    .map(skill => skill.skillId)
                }
                onChange={(item) => {
                    if (item.disabled) return;
                    handleSkillSelect(item);
                }}
                containerStyle={{
                    borderRadius: responsiveWidth(3),
                    backgroundColor: '#FFFFFF',
                    marginTop: 2,
                    elevation: 10,
                    zIndex: 10,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 4,
                }}
                activeColor="#E194D3"
                search
                searchPlaceholder="Search skills..."
                searchPlaceholderStyle={{
                    color: '#666666',
                    fontSize: responsiveFontSize(1.8),
                    fontFamily: 'Roboto-Regular'
                }}
                searchInputStyle={{
                    color: '#000',
                    fontSize: responsiveFontSize(1.8),
                    fontFamily: 'Roboto-Regular',
                    borderBottomWidth: 1,
                    borderBottomColor: '#e5e5e5',
                    paddingVertical: 8,
                    backgroundColor: '#fff',
                
                }}
                searchPlaceholderStyle={{
                    color: '#666666',
                    fontSize: responsiveFontSize(1.8),
                    fontFamily: 'Roboto-Regular',
                    // Make sure placeholder is visible
                    opacity: 1,
                }}
                showsVerticalScrollIndicator={true}
                dropdownPosition="bottom"
                multiple={true}
                iconStyle={{
                    tintColor: '#8A2BE2',
                    marginRight: responsiveWidth(5),
                    display: 'flex'
                }}
                renderItem={(item) => {
                    const isSelected = selectedSkills.some(skill => skill.skillId === item.skillId);
                    return (
                        <View
                            style={{
                                paddingVertical: responsiveHeight(1),
                                paddingHorizontal: responsiveWidth(3),
                                borderRadius: responsiveWidth(2),
                                backgroundColor: isSelected ? '#E194D3' : 'transparent',
                                zIndex: 999999,
                                elevation: 999999,
                            }}
                        >
                            <Text
                                style={{
                                    color: isSelected ? '#fff' : '#000',
                                    fontSize: responsiveFontSize(1.7),
                                    paddingVertical: responsiveHeight(0.5),
                                    paddingLeft: responsiveWidth(2),
                                    fontWeight: isSelected ? '600' : '400',
                                }}
                            >
                                {capitalizeFirstLetter(item.skillName)}
                            </Text>
                        </View>
                    );
                }}
                renderSelectedItem={({ item }) => {
                    if (item.skillId === 'no-skill') return null;
                    return (
                        <View style={{ marginRight: 5 }}>
                            <Text style={{
                                color: '#000',
                                fontSize: responsiveFontSize(1.8),
                            }}>
                                {item.skillName}
                            </Text>
                        </View>
                    );
                }}
            />
        )} */}

                                        {skills.length === 0 ? (
                                            // Show "No skills found" placeholder when no skills available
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
                                            <ScrollView
                                                keyboardShouldPersistTaps="handled"
                                            >
                                                <Dropdown
                                                    keyboardShouldPersistTaps="handled"
                                                    adjustToContentHeight={true}
                                                    style={{
                                                        backgroundColor: '#f5f5f5',
                                                        borderColor: '#e5e5e5',
                                                        borderRadius: responsiveWidth(3),
                                                        paddingHorizontal: responsiveWidth(4),
                                                        height: responsiveHeight(6),
                                                        width: responsiveWidth(70),
                                                        marginBottom: responsiveHeight(1),
                                                        fontSize: responsiveFontSize(1.7),
                                                        borderWidth: 0,
                                                        color: '#000',
                                                        fontWeight: '400'
                                                    }}
                                                    itemTextStyle={{
                                                        color: '#000',
                                                        fontSize: responsiveFontSize(1.7),
                                                        paddingVertical: responsiveHeight(0.5),
                                                    }}
                                                    placeholderStyle={{
                                                        color: selectedSkills.length > 0 ? '#000' : '#888',
                                                        fontSize: responsiveFontSize(1.7),
                                                    }}
                                                    containerStyle={{
                                                        borderRadius: responsiveWidth(2),
                                                        // marginHorizontal: responsiveWidth(0.5),
                                                        marginVertical: responsiveHeight(0.2),
                                                        overflow: 'hidden',
                                                    }}
                                                    selectedTextStyle={{
                                                        color: '#000',
                                                        fontSize: responsiveFontSize(1.7),
                                                        paddingVertical: responsiveHeight(0.5),
                                                    }}
                                                    inputSearchStyle={{
                                                        color: 'black',
                                                        fontSize: responsiveFontSize(2),
                                                        borderRadius: responsiveWidth(3),
                                                    }}
                                                    data={
                                                        Array.isArray(skills) && skills.length > 0
                                                            ? skills.map(skill => ({
                                                                skillId: skill.skillId,
                                                                skillName: skill.skillName,
                                                                disabled: false,
                                                            }))
                                                            : []
                                                    }
                                                    maxHeight={300}
                                                    labelField="skillName"
                                                    valueField="skillId"
                                                    placeholder={
                                                        selectedSkills.length === 0
                                                            ? "Select skills"
                                                            : selectedSkills.length > 3
                                                                ? selectedSkills.slice(0, 3).map(skill => skill.skillName).join(', ') + '...'
                                                                : selectedSkills.map(skill => skill.skillName).join(', ')
                                                    }
                                                    value={selectedSkills
                                                        .filter(skill => skill.skillId !== 'no-skill')
                                                        .map(skill => skill.skillId)
                                                    }
                                                    // onChange={(item) => {
                                                    //     if (item.disabled) return;
                                                    //     handleSkillSelect(item);
                                                    // }}
                                                    onChange={(item) => {
                                                        if (item.disabled) return;
                                                        handleSkillSelect(item);

                                                        // ❌ Turant dismiss karna avoid karo
                                                        // Keyboard.dismiss();

                                                        // ✅ Agar keyboard band karna zaroori hai to halki si delay ke saath:
                                                        setTimeout(() => Keyboard.dismiss(), 100);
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
                                                    activeColor="#E194D3"
                                                    flatListProps={{
                                                        keyboardShouldPersistTaps: 'handled',
                                                    }}
                                                    scrollViewProps={{
                                                        keyboardShouldPersistTaps: 'handled',
                                                    }}
                                                    search
                                                    searchPlaceholder="Search skills..."
                                                    searchPlaceholderStyle={{
                                                        color: '#666666',
                                                        fontSize: responsiveFontSize(1.8),
                                                        fontFamily: 'Roboto-Regular'
                                                    }}
                                                    searchInputStyle={{
                                                        color: '#000',
                                                        fontSize: responsiveFontSize(1.8),
                                                        fontFamily: 'Roboto-Regular',
                                                        borderBottomWidth: 1,
                                                        borderBottomColor: '#e5e5e5',
                                                        paddingVertical: 8,
                                                    }}
                                                    showsVerticalScrollIndicator={true}
                                                    // dropdownPosition="bottom"
                                                    multiple={true}
                                                    iconStyle={{
                                                        tintColor: '#8A2BE2',
                                                        marginRight: responsiveWidth(5),
                                                        display: 'flex'
                                                    }}
                                                    renderItem={(item) => {
                                                        const isSelected = selectedSkills.some(skill => skill.skillId === item.skillId);
                                                        return (
                                                            <View
                                                                style={{
                                                                    paddingVertical: responsiveHeight(1),
                                                                    paddingHorizontal: responsiveWidth(3),
                                                                    borderRadius: responsiveWidth(2),
                                                                    backgroundColor: isSelected ? '#E194D3' : 'transparent',
                                                                }}
                                                            >
                                                                <Text
                                                                    style={{
                                                                        color: isSelected ? '#fff' : '#000',
                                                                        fontSize: responsiveFontSize(1.7),
                                                                        paddingVertical: responsiveHeight(0.5),
                                                                        paddingLeft: responsiveWidth(2),
                                                                        fontWeight: isSelected ? '600' : '400',
                                                                    }}
                                                                >
                                                                    {capitalizeFirstLetter(item.skillName)}
                                                                </Text>
                                                            </View>
                                                        );
                                                    }}
                                                    renderSelectedItem={({ item }) => {
                                                        if (item.skillId === 'no-skill') return null;
                                                        return (
                                                            <View style={{ marginRight: 5 }}>
                                                                <Text style={{
                                                                    color: '#000',
                                                                    fontSize: responsiveFontSize(1.8),
                                                                }}>
                                                                    {item.skillName}
                                                                </Text>
                                                            </View>
                                                        );
                                                    }}
                                                />
                                            </ScrollView>
                                        )}
                                        {/* Add button  */}
                                        <TouchableOpacity
                                            onPress={() => setShowAddSkillModal(true)}
                                            style={[styles.AddButtonWithInputField, {
                                                marginRight: responsiveWidth(-5),
                                                marginBottom: responsiveHeight(1.1),
                                                zIndex: 1000, // Lower zIndex than dropdown
                                                elevation: 1000,
                                            }]}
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
                                                <Text style={styles.AddText}>+</Text>
                                            </LinearGradient>
                                        </TouchableOpacity>
                                        {/* Add skill modal - rest of the modal code remains same */}
                                        <Modal
                                            isVisible={showAddSkillModal}
                                            hideModalContentWhileAnimating={true}
                                            animationInTiming={300}
                                            animationOutTiming={300}
                                            animationIn="slideInUp"
                                            animationOut="slideOutDown"
                                            style={{
                                                justifyContent: 'flex-end',
                                                marginHorizontal: responsiveWidth(4),
                                                marginVertical: responsiveHeight(0),
                                                zIndex: 9999999,
                                                elevation: 9999999,
                                            }}
                                        >
                                            <TouchableWithoutFeedback
                                                onPress={Keyboard.dismiss}
                                                accessible={false}
                                            >
                                                <View style={{
                                                backgroundColor: '#fff',
                                                borderTopLeftRadius: responsiveWidth(5),
                                                borderTopRightRadius: responsiveWidth(5),
                                                overflow: 'hidden',
                                                maxHeight: responsiveHeight(55),
                                                width: '100%',
                                                zIndex: 9999999,
                                                elevation: 9999999,
                                            }}>
                                                {/* Gradient Header */}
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
                                                        marginBottom: responsiveHeight(1),
                                                    }}>Skill name *</Text>
                                                    {/* Input field for new skill */}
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
                                                        // onChangeText={(text) => {
                                                        //     setNewSkill(text);
                                                        //     if (text.trim()) setSkillError('');
                                                        // }}
                                                        onChangeText={(text) => {
                                                            setNewSkill(text);
                                                            if (!text.trim()) {
                                                                setSkillError('This field is required');
                                                            } else if (text.length > 50) {
                                                                setSkillError('Skill name cannot exceed 50 characters');
                                                            } else {
                                                                setSkillError('');
                                                            }
                                                        }}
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
                                                    {/* Buttons */}
                                                    <View
                                                        style={{
                                                            flexDirection: 'row',
                                                            justifyContent: 'space-between',
                                                            alignItems: 'center',
                                                            width: '100%',
                                                            backgroundColor: '#fff',
                                                            marginBottom: responsiveHeight(0),
                                                            paddingTop: 14,
                                                            marginHorizontal: responsiveWidth(0.5),
                                                            gap: responsiveWidth(4),
                                                        }}
                                                    >
                                                        <TouchableOpacity
                                                            onPress={() => {
                                                                setNewSkill('');
                                                                setSkillError('');
                                                                setShowAddSkillModal(false); // 👈 Cancel ka kaam
                                                                Keyboard.dismiss(); // 👈 Keyboard close
                                                                // setShowAddSkillModal(false);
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
                                                            }}
                                                        >
                                                            <Text style={{ color: '#888282', fontWeight: '700', fontSize: responsiveFontSize(2) }}>Cancel</Text>
                                                        </TouchableOpacity>
                                                        <TouchableOpacity
                                                            // onPress={handleAddManualSkill}
                                                            onPress={() => {
                                                                Keyboard.dismiss(); // 👈 keyboard close karo pahle
                                                                handleAddManualSkill(); // 👈 same click me kaam karo
                                                              }}
                                                            style={{
                                                                flex: 1,
                                                                height: responsiveHeight(6),
                                                                borderRadius: 10,
                                                                overflow: 'hidden',
                                                            }}
                                                            disabled={!newSkill.trim() || newSkill.length > 50 || isAdding}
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
                                                                    {isAdding ? 'Adding...' : 'Add'}
                                                                </Text>
                                                            </LinearGradient>
                                                        </TouchableOpacity>
                                                    </View>
                                                </View>
                                            </View>
                                            </TouchableWithoutFeedback>
                                        </Modal>
                                    </View>
                                </View>

                                {/* Certificate */}
                                <View style={{ marginBottom: responsiveHeight(0), }}>
                                    <Text style={{
                                        color: '#666',
                                        fontSize: responsiveFontSize(1.6),
                                        fontWeight: '500',
                                        marginLeft: responsiveWidth(3.5),
                                        marginTop: responsiveHeight(1),
                                        marginBottom: responsiveHeight(1)
                                    }}>Upload certificate</Text>
                                    <TouchableOpacity onPress={handleCertificateUpload}>
                                        <View style={{
                                            flexDirection: 'row',
                                            alignItems: 'center', // vertically center icon and text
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
                                        }}>
                                            <Ionicons
                                                name="cloud-upload-outline"
                                                size={20}
                                                color="grey"
                                                style={{ marginRight: responsiveWidth(2), marginTop: responsiveWidth(1) }}
                                            />
                                            <Text
                                                numberOfLines={1}
                                                ellipsizeMode="tail"
                                                style={
                                                    {
                                                        color: employeeData?.employeeCertificates?.length > 0 ? 'black' : 'grey',

                                                        flexShrink: 1, // Prevent wrapping to next line,
                                                        fontSize: responsiveFontSize(1.7),
                                                        fontWeight: '400'
                                                    }
                                                }
                                            >
                                                {employeeData?.employeeCertificates?.length > 0
                                                    ? employeeData.employeeCertificates.map(cert => cert.certificateName).join(', ')
                                                    : 'Upload certificate'}
                                            </Text>
                                        </View>
                                    </TouchableOpacity>
                                </View>


                                {/* Certificate Preview */}
                                {employeeData?.employeeCertificates?.length > 0 && (
                                    <ScrollView
                                        horizontal
                                        contentContainerStyle={{
                                            flexGrow: 1,
                                            justifyContent: 'center',
                                            alignItems: 'center',
                                            paddingHorizontal: 20,
                                            paddingVertical: 5,
                                        }}
                                        showsHorizontalScrollIndicator={false}
                                        style={{ marginTop: 10 }}
                                    >
                                        {employeeData.employeeCertificates.map((cert, index) => (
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
                                                        setEmployeeData(prev => ({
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
                                )}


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
                                placeholderStyle={styles.placeholderStyle}
                                selectedTextStyle={styles.selectedTextStyle}
                                data={employeeTypeData}
                                maxHeight={300}
                                labelField="label"
                                valueField="value"
                                placeholder="Employee type *"
                                value={employeeData?.employeeType} // Ensure it reflects selected value
                                onChange={item => {
                                    handleEmployeeTypeChange(item.value);
                                    handleInputChange('employeeType', item.value);
                                }}
                                iconStyle={{
                                    tintColor: '#8A2BE2',
                                    marginRight: responsiveWidth(2),
                                }} // Change the icon color here and applying right margin

                                //added
                                containerStyle={{
                                    borderRadius: responsiveWidth(3),
                                    backgroundColor: '#FFFFFF',
                                    marginTop: 2,
                                    // shadowColor: '#000',
                                    // shadowOffset: { width: 0, height: 2 },
                                    // shadowOpacity: 0.1,
                                    // shadowRadius: 4,
                                    // elevation: 3,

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
                                            value={employeeData.employeeType}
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
                                    {validationErrors.employeeType && (
                                        <Text
                                            style={{
                                                color: 'red',
                                                fontSize: 10,
                                                marginLeft: responsiveWidth(3.5),
                                                marginTop: responsiveHeight(0),
                                            }}>
                                            {validationErrors.employeeType}
                                        </Text>
                                    )}
                                </View>

                                {/* Salary Type */}

                                {employeeData?.employeeType && (
                                    <View style={{
                                        marginBottom: responsiveHeight(0)
                                    }}>
                                        <Text style={{
                                            color: '#666',
                                            fontSize: responsiveFontSize(1.6),
                                            fontWeight: '500',
                                            marginLeft: responsiveWidth(3.5),
                                            marginTop: responsiveHeight(1),
                                            marginBottom: responsiveHeight(1)
                                        }}>Salary type *</Text>

                                        <View style={{ marginHorizontal: responsiveWidth(3.5), marginBottom: responsiveHeight(1) }}>
                                            <DropdownComponentUI
                                                data={salaryTypeData}
                                                value={employeeData?.employeeSalaryDetails?.type}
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
                                        {validationErrors?.salaryType ? (
                                            <Text
                                                style={{
                                                    color: 'red',
                                                    fontSize: 10,
                                                    marginLeft: responsiveWidth(3.5),
                                                    marginBottom: responsiveHeight(1),
                                                }}>
                                                {validationErrors.salaryType}
                                            </Text>
                                        ) : null}


                                    </View>
                                )}
                                {/* New view */}
                                {employeeData?.employeeType === 'Full-time' && (
                                    <>
                                        {employeeData?.employeeSalaryDetails?.type ===
                                            'Fixed' && (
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
                                                        value={String(
                                                            employeeData?.employeeSalaryDetails?.salaryType?.fixedSalary?.fixedSalaryValue || '',
                                                        )}
                                                        // onChangeText={value =>
                                                        //     setEmployeeData((prevData: any) => ({
                                                        //         ...prevData,
                                                        //         employeeSalaryDetails: {
                                                        //             ...prevData.employeeSalaryDetails,
                                                        //             salaryType: {
                                                        //                 ...prevData.employeeSalaryDetails
                                                        //                     .salaryType,
                                                        //                 fixedSalary: { fixedSalaryValue: value },
                                                        //             },
                                                        //         },
                                                        //     }))
                                                        // }
                                                        onChangeText={value => {
                                                            setEmployeeData((prevData: any) => ({
                                                              ...prevData,
                                                              employeeSalaryDetails: {
                                                                ...prevData.employeeSalaryDetails,
                                                                salaryType: {
                                                                  ...prevData.employeeSalaryDetails.salaryType,
                                                                  fixedSalary: { fixedSalaryValue: value },
                                                                },
                                                              },
                                                            }));
                                                          
                                                            // ✅ Validation error clear kar do agar user type kare
                                                            setValidationErrors(prev => ({
                                                              ...prev,
                                                              fixedSalaryValue: ''
                                                            }));
                                                          }}
                                                          
                                                    />
                                                    {validationErrors?.fixedSalaryValue && (
                                                        <Text style={{ color: 'red', fontSize: 10, marginLeft: 20 }}>
                                                            {validationErrors?.fixedSalaryValue}
                                                        </Text>
                                                    )}


                                                </View>
                                            )}

                                        {employeeData?.employeeSalaryDetails?.type === 'Commission' && (
                                            <View style={{ marginBottom: responsiveHeight(0), }}>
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
                                                        marginBottom: responsiveHeight(1),
                                                        fontSize: responsiveFontSize(1.7),
                                                        marginHorizontal: responsiveWidth(3.5),
                                                        borderWidth: 0,
                                                        color: '#000',
                                                        fontWeight: '400'
                                                    }}
                                                    placeholder="Enter commission percentage *"
                                                    keyboardType="numeric"
                                                    placeholderTextColor={'grey'}
                                                    value={String(
                                                        employeeData?.employeeSalaryDetails?.salaryType?.commissionSalary?.commissionValue || '',
                                                    )}
                                                    // onChangeText={value => {
                                                    //     const numValue = Number(value);
                                                    //     if (!isNaN(numValue) && numValue <= 100) {
                                                    //         setEmployeeData((prevData: { employeeSalaryDetails: { salaryType: { commissionSalary: any; }; }; }) => ({
                                                    //             ...prevData,
                                                    //             employeeSalaryDetails: {
                                                    //                 ...prevData.employeeSalaryDetails,
                                                    //                 salaryType: {
                                                    //                     ...prevData.employeeSalaryDetails.salaryType,
                                                    //                     commissionSalary: {
                                                    //                         ...prevData.employeeSalaryDetails.salaryType.commissionSalary,
                                                    //                         commissionValue: value,
                                                    //                     },
                                                    //                 },
                                                    //             },
                                                    //         }));
                                                    //         setValidationErrors(prev => ({ ...prev, commission: '' }));
                                                    //     } else if (value === '') {
                                                    //         setEmployeeData((prevData: { employeeSalaryDetails: { salaryType: { commissionSalary: any; }; }; }) => ({
                                                    //             ...prevData,
                                                    //             employeeSalaryDetails: {
                                                    //                 ...prevData.employeeSalaryDetails,
                                                    //                 salaryType: {
                                                    //                     ...prevData.employeeSalaryDetails.salaryType,
                                                    //                     commissionSalary: {
                                                    //                         ...prevData.employeeSalaryDetails.salaryType.commissionSalary,
                                                    //                         commissionValue: '',
                                                    //                     },
                                                    //                 },
                                                    //             },
                                                    //         }));
                                                    //         setValidationErrors(prev => ({ ...prev, commission: '' }));
                                                    //     } else {
                                                    //         setValidationErrors(prev => ({
                                                    //             ...prev,
                                                    //             commission: 'Commission percentage cannot exceed 100%',
                                                    //         }));
                                                    //     }
                                                    // }}
                                                    onChangeText={value => {
                                                        const numValue = Number(value);

                                                        // ✅ Commission value update
                                                        setEmployeeData(prevData => ({
                                                            ...prevData,
                                                            employeeSalaryDetails: {
                                                                ...prevData.employeeSalaryDetails,
                                                                salaryType: {
                                                                    ...prevData.employeeSalaryDetails.salaryType,
                                                                    commissionSalary: {
                                                                        ...prevData.employeeSalaryDetails.salaryType.commissionSalary,
                                                                        commissionValue: value,
                                                                    },
                                                                },
                                                            },
                                                        }));

                                                        // ✅ Validation Clear
                                                        setValidationErrors(prev => ({
                                                            ...prev,
                                                            commissionValue: '' // <-- yeh important hai
                                                        }));

                                                        // ✅ Error conditions
                                                        if (value !== '' && (isNaN(numValue) || numValue > 100)) {
                                                            setValidationErrors(prev => ({
                                                                ...prev,
                                                                commissionValue:
                                                                    isNaN(numValue)
                                                                        ? 'Please enter a valid number'
                                                                        : 'Commission percentage cannot exceed 100%',
                                                            }));
                                                        }
                                                    }}
                                                />
                                                {validationErrors?.commissionValue ? (
                                                    <Text
                                                        style={{
                                                            color: 'red',
                                                            fontSize: 10,
                                                            marginLeft: responsiveWidth(3.5),
                                                            marginBottom: responsiveHeight(1),
                                                        }}>
                                                        {validationErrors?.commissionValue}
                                                    </Text>
                                                ) : null}

                                            </View>
                                        )}

                                        {employeeData?.employeeSalaryDetails?.type ===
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
                                                        //   value={
                                                        //     employeeData.employeeSalaryDetails.salaryType
                                                        //       .fixedSalary.fixedSalaryValue
                                                        //   }
                                                        value={
                                                            employeeData?.employeeSalaryDetails?.salaryType?.fixedSalary?.fixedSalaryValue || ''
                                                        }
                                                        onChangeText={value =>{
                                                            setEmployeeData(prevData => ({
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
                                                            setValidationErrors(prev => ({
                                                                ...prev,
                                                                fixedSalaryValue: ''
                                                              }));
                                                        }
                                                        }
                                                    />
                                                    {validationErrors?.fixedSalaryValue && (
                                                        <Text style={{ color: 'red', fontSize: 10, marginLeft: 15 }}>
                                                            {validationErrors?.fixedSalaryValue}
                                                        </Text>
                                                    )}

                                                    <View style={styles.targetContainer}>
                                                        <View style={styles.questionContainer}>
                                                            <Text style={{
                                                                color: '#666',
                                                                fontSize: responsiveFontSize(1.6),
                                                                fontWeight: '500',
                                                                marginLeft: responsiveWidth(3.5),
                                                                marginTop: responsiveHeight(1),
                                                            }}>

                                                                Want to give commission on targets? *
                                                            </Text>
                                                            <View style={styles.radioContainer}>
                                                                <TouchableOpacity
                                                                    style={styles.checkboxRow}
                                                                    // onPress={() => {
                                                                    //     setEmployeeData(prevData => ({
                                                                    //         ...prevData,
                                                                    //         employeeSalaryDetails: {
                                                                    //             ...prevData.employeeSalaryDetails,
                                                                    //             salaryType: {
                                                                    //                 ...prevData.employeeSalaryDetails
                                                                    //                     .salaryType,
                                                                    //                 commissionSalary: {
                                                                    //                     ...prevData?.employeeSalaryDetails
                                                                    //                         ?.salaryType?.commissionSalary,
                                                                    //                     targetBased: 'Yes',
                                                                    //                 },
                                                                    //             },
                                                                    //         },
                                                                    //     }));
                                                                    //     setIsServiceModalVisible(true);
                                                                    // }}
                                                                    onPress={() => {
                                                                        // Clear any existing commission data first
                                                                        setCommissionValue('');
                                                                        setTargetValue('');
                                                                        setModalValidationErrors(prev => ({ ...prev, target: '', commission: '', service: '' }));

                                                                        setEmployeeData(prevData => ({
                                                                            ...prevData,
                                                                            employeeSalaryDetails: {
                                                                                ...prevData.employeeSalaryDetails,
                                                                                salaryType: {
                                                                                    ...prevData.employeeSalaryDetails.salaryType,
                                                                                    commissionSalary: {
                                                                                        ...prevData?.employeeSalaryDetails?.salaryType?.commissionSalary,
                                                                                        targetBased: 'Yes',
                                                                                        // Clear previous values when switching
                                                                                        commissionValue: '',
                                                                                        targetValue: '',
                                                                                    },
                                                                                },
                                                                            },
                                                                        }));
                                                                        setValidationErrors(prev => ({ ...prev, targetBased: '' }));
                                                                        setIsServiceModalVisible(true);
                                                                    }}
                                                                >
                                                                    <View style={styles.circularCheckbox}>
                                                                        {employeeData?.employeeSalaryDetails
                                                                            ?.salaryType.commissionSalary
                                                                            ?.targetBased === 'Yes' && (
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
                                                                    // onPress={() => {
                                                                    //     setEmployeeData(prevData => ({
                                                                    //         ...prevData,
                                                                    //         employeeSalaryDetails: {
                                                                    //             ...prevData.employeeSalaryDetails,
                                                                    //             salaryType: {
                                                                    //                 ...prevData.employeeSalaryDetails
                                                                    //                     .salaryType,
                                                                    //                 commissionSalary: {
                                                                    //                     ...prevData.employeeSalaryDetails
                                                                    //                         .salaryType.commissionSalary,
                                                                    //                     targetBased: 'No',
                                                                    //                 },
                                                                    //             },
                                                                    //         },
                                                                    //     }));
                                                                    //     setIsServiceModalVisible(true);
                                                                    // }}
                                                                    onPress={() => {
                                                                        // Clear any existing commission data first
                                                                        setCommissionValue('');
                                                                        setTargetValue('');
                                                                        setModalValidationErrors(prev => ({ ...prev, target: '', commission: '', service: '' }));

                                                                        setEmployeeData(prevData => ({
                                                                            ...prevData,
                                                                            employeeSalaryDetails: {
                                                                                ...prevData.employeeSalaryDetails,
                                                                                salaryType: {
                                                                                    ...prevData.employeeSalaryDetails.salaryType,
                                                                                    commissionSalary: {
                                                                                        ...prevData.employeeSalaryDetails.salaryType.commissionSalary,
                                                                                        targetBased: 'No',
                                                                                        // Clear previous values when switching
                                                                                        commissionValue: '',
                                                                                        targetValue: '',
                                                                                    },
                                                                                },
                                                                            },
                                                                        }));
                                                                        setValidationErrors(prev => ({ ...prev, targetBased: '' }));
                                                                        setIsServiceModalVisible(true);
                                                                    }}
                                                                >
                                                                    <View style={styles.circularCheckbox}>
                                                                        {employeeData?.employeeSalaryDetails
                                                                            ?.salaryType?.commissionSalary
                                                                            ?.targetBased === 'No' && (
                                                                                <View
                                                                                    style={
                                                                                        styles.circularCheckboxSelected
                                                                                    }
                                                                                />
                                                                            )}
                                                                    </View>
                                                                    <Text style={styles.radioText}>No</Text>
                                                                </TouchableOpacity>

                                                                {/* Service Modal */}
                                                                <Modal
                                                                    isVisible={isServiceModalVisible}
                                                                    hideModalContentWhileAnimating={true}
                                                                    animationInTiming={300}
                                                                    animationOutTiming={300}
                                                                    style={{ justifyContent: 'flex-end', alignItems: 'center', margin: 0 }}
                                                                >
                                                                    <View style={{
                                                                        borderTopLeftRadius: responsiveWidth(5),
                                                                        borderTopRightRadius: responsiveWidth(5),
                                                                        overflow: 'hidden', backgroundColor: 'transparent', marginHorizontal: responsiveWidth(4),
                                                                    }}>
                                                                        {/* Gradient Header */}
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
                                                                                fontSize: responsiveFontSize(2.3),
                                                                                fontWeight: '700',
                                                                            }}>
                                                                                {/* Add Service Details */}
                                                                                {employeeData?.employeeSalaryDetails?.salaryType?.commissionSalary?.targetBased === 'Yes'
                                                                                    ? 'Set Target-Based Commission'
                                                                                    : 'Set Commission Details'}
                                                                            </Text>
                                                                        </LinearGradient>
                                                                        <View style={{
                                                                            backgroundColor: '#fff',
                                                                            paddingTop: 20,
                                                                            paddingBottom: 10,
                                                                            paddingHorizontal: responsiveWidth(3.6),
                                                                            alignItems: 'center',
                                                                        }}>

                                                                            {/* ✅ Helper Text when targetBased is Yes */}
                                                                            {employeeData?.employeeSalaryDetails?.salaryType?.commissionSalary?.targetBased === 'Yes' && (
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

                                                                            {/* Target Input (if needed) */}
                                                                            {employeeData?.employeeSalaryDetails?.salaryType?.commissionSalary?.targetBased === 'Yes' && (
                                                                                <View style={{
                                                                                    width: '100%',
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
                                                                                        placeholder="Enter target value"
                                                                                        keyboardType="numeric"
                                                                                        value={targetValue}
                                                                                        onChangeText={(value) => {
                                                                                            setTargetValue(value);
                                                                                            setModalValidationErrors(prev => ({ ...prev, target: '', commission: '', service: '' }));
                                                                                        }}
                                                                                        placeholderTextColor="grey"
                                                                                    />
                                                                                </View>
                                                                            )}
                                                                            {modalValidationErrors.target && (
                                                                                <Text style={{
                                                                                    color: 'red',
                                                                                    fontSize: 10,
                                                                                    // marginLeft: 5,
                                                                                    marginBottom: responsiveHeight(1),
                                                                                    marginTop: responsiveHeight(0.5),
                                                                                    alignSelf: 'flex-start',
                                                                                }}>
                                                                                    {modalValidationErrors.target}
                                                                                </Text>
                                                                            )}


                                                                            {/* Commission Input */}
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
                                                                                    // onChangeText={(value) => {
                                                                                    //     const numValue = Number(value);
                                                                                    //     if (!isNaN(numValue) && numValue <= 100) {
                                                                                    //         setCommissionValue(value);
                                                                                    //         setModalValidationErrors(prev => ({ ...prev, commission: '' }));
                                                                                    //     } else if (value === '') {
                                                                                    //         setCommissionValue('');
                                                                                    //         setModalValidationErrors(prev => ({ ...prev, commission: '' }));
                                                                                    //     } else {
                                                                                    //         setModalValidationErrors(prev => ({
                                                                                    //             ...prev,
                                                                                    //             commission: 'Commission percentage cannot exceed 100%'
                                                                                    //         }));
                                                                                    //     }
                                                                                    // }}
                                                                                    onChangeText={(value) => {
                                                                                        const numValue = Number(value);
                                                                                        setCommissionValue(value);

                                                                                        // ✅ Clear commission error immediately
                                                                                        setModalValidationErrors((prev) => ({ ...prev, commission: '' }));
                                                                                        setValidationErrors((prev) => ({ ...prev, commissionValue: '' }));

                                                                                        if (value === '') {
                                                                                            setCommissionValue('');
                                                                                            setModalValidationErrors(prev => ({ ...prev, commission: '' }));
                                                                                        }
                                                                                        else if (isNaN(numValue)) {
                                                                                            setModalValidationErrors(prev => ({
                                                                                                ...prev,
                                                                                                commission: 'Please enter a valid number'
                                                                                            }));
                                                                                        }
                                                                                        else if (numValue === 0) {
                                                                                            setCommissionValue(value);
                                                                                            setModalValidationErrors(prev => ({
                                                                                                ...prev,
                                                                                                commission: 'Commission percentage cannot be zero'
                                                                                            }));
                                                                                        }
                                                                                        else if (numValue > 100) {
                                                                                            setModalValidationErrors(prev => ({
                                                                                                ...prev,
                                                                                                commission: 'Commission percentage cannot exceed 100%'
                                                                                            }));
                                                                                        }
                                                                                        else {
                                                                                            setCommissionValue(value);
                                                                                            setModalValidationErrors(prev => ({ ...prev, commission: '' }));
                                                                                        }
                                                                                    }}
                                                                                    placeholderTextColor="grey"
                                                                                />
                                                                            </View>
                                                                            {modalValidationErrors?.commission && (
                                                                                <Text style={{
                                                                                    color: 'red',
                                                                                    fontSize: 10,
                                                                                    marginBottom: responsiveHeight(1),
                                                                                    marginTop: responsiveHeight(0.5),
                                                                                    alignSelf: 'flex-start',
                                                                                }}>
                                                                                    {modalValidationErrors.commission}
                                                                                </Text>
                                                                            )}



                                                                            {/* Buttons */}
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
                                                                                    //   setEmployeeData(prevData => ({
                                                                                    //     ...prevData,
                                                                                    //     employeeSalaryDetails: {
                                                                                    //       ...prevData.employeeSalaryDetails,
                                                                                    //       salaryType: {
                                                                                    //         ...prevData.employeeSalaryDetails.salaryType,
                                                                                    //         commissionSalary: {
                                                                                    //           ...prevData.employeeSalaryDetails.salaryType.commissionSalary,
                                                                                    //           targetBased: '',
                                                                                    //         },
                                                                                    //       },
                                                                                    //     },
                                                                                    //   }));
                                                                                    // }}
                                                                                    onPress={() => {
                                                                                        setIsServiceModalVisible(false);
                                                                                        setSelectedService(null);
                                                                                        setCommissionValue('');
                                                                                        setTargetValue('');

                                                                                        //Reset validation errors:
                                                                                        setModalValidationErrors(prev => ({
                                                                                            ...prev,
                                                                                            service: '',
                                                                                            commission: '',
                                                                                            target: '',
                                                                                        }))

                                                                                        // Reset the targetBased selection
                                                                                        setEmployeeData(prevData => ({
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
                                                                                    }}
                                                                                >
                                                                                    <Text style={{ color: '#888282', fontWeight: '700', fontSize: 16 }}>Cancel</Text>
                                                                                </TouchableOpacity>
                                                                                <TouchableOpacity
                                                                                    style={{ flex: 1, height: 44, borderRadius: 10, overflow: 'hidden', marginLeft: 8 }}
                                                                                    onPress={handleAddService} // 👈 add this

                                                                                >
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
                                                                        </View>
                                                                    </View>
                                                                </Modal>
                                                            </View>
                                                        </View>
                                                        {validationErrors?.targetBased && (
                                                            <Text style={{
                                                                color: 'red',
                                                                fontSize: 10,
                                                                marginLeft: responsiveWidth(3.5),
                                                                marginTop: 4,
                                                            }}>
                                                                {validationErrors.targetBased}
                                                            </Text>
                                                        )}


                                                        {/* {Number(employeeData?.employeeSalaryDetails?.salaryType?.commissionSalary?.commissionValue) > 0 && ( */}
                                                        {/* {employeeData?.employeeSalaryDetails?.salaryType?.commissionSalary?.commissionValue &&
                                                            employeeData?.employeeSalaryDetails?.salaryType?.commissionSalary?.commissionValue !== '' &&
                                                            employeeData?.employeeSalaryDetails?.salaryType?.commissionSalary?.commissionValue !== '0' && (
                                                                <View style={styles.servicesContainer}>
                                                                    <View style={styles.serviceListItem}>
                                                                        <View style={styles.serviceContent}>
                                                                   
                                                                            <View style={styles.serviceCommRow}>
                                                                                <Text style={styles.serviceListText}>
                                                                                    Commission:{' '}
                                                                                </Text>
                                                                                <Text style={styles.serviceListText}>
                                                                                    {employeeData?.employeeSalaryDetails?.salaryType?.commissionSalary?.commissionValue}%
                                                                                </Text>
                                                                            </View>

                                                                            {employeeData?.employeeSalaryDetails?.salaryType?.commissionSalary?.targetBased === 'Yes' &&
                                                                                employeeData?.employeeSalaryDetails?.salaryType?.commissionSalary?.targetValue &&
                                                                                employeeData?.employeeSalaryDetails?.salaryType?.commissionSalary?.targetValue !== '' &&
                                                                                employeeData?.employeeSalaryDetails?.salaryType?.commissionSalary?.targetValue !== '0' && (
                                                                                    <View style={styles.serviceTargetRow}>
                                                                                        <Text style={styles.serviceListText}>
                                                                                            Target:
                                                                                        </Text>
                                                                                        <Text style={styles.serviceListText}>
                                                                                            {employeeData?.employeeSalaryDetails?.salaryType?.commissionSalary?.targetValue}
                                                                                        </Text>
                                                                                    </View>
                                                                                )}
                                                                        </View>
                                                                        <TouchableOpacity
                                                                            style={styles.removeServiceButton}
                                                                            onPress={() => {
                                                                                setEmployeeData((prevData: { employeeSalaryDetails: { salaryType: { commissionSalary: any; }; }; }) => ({
                                                                                    ...prevData,
                                                                                    employeeSalaryDetails: {
                                                                                        ...prevData.employeeSalaryDetails,
                                                                                        salaryType: {
                                                                                            ...prevData.employeeSalaryDetails.salaryType,
                                                                                            commissionSalary: {
                                                                                                ...prevData.employeeSalaryDetails.salaryType.commissionSalary,
                                                                                                commissionValue: 0,
                                                                                                targetValue: 0,
                                                                                                targetBased: '', // <-- Reset this field too
                                                                                            },
                                                                                        },
                                                                                    },
                                                                                }));
                                                                            }}>
                                                                             <Ionicons
                                                                                    name="close-circle-outline"
                                                                                    size={responsiveFontSize(2.3)}
                                                                                    color="#999"
                                                                                    style={{ marginLeft: responsiveWidth(2) }}
                                                                                />
                                                                        </TouchableOpacity>
                                                                    </View>
                                                                </View>
                                                            )} */}

                                                        {employeeData?.employeeSalaryDetails?.salaryType?.commissionSalary?.commissionValue &&
                                                            employeeData?.employeeSalaryDetails?.salaryType?.commissionSalary?.commissionValue !== '' &&
                                                            employeeData?.employeeSalaryDetails?.salaryType?.commissionSalary?.commissionValue !== '0' && (
                                                                <View style={styles.servicesContainer}>
                                                                    <View style={styles.serviceListItem}>
                                                                        <View style={styles.serviceContent}>
                                                                            {/* Commission - Always show */}
                                                                            <View style={styles.serviceCommRow}>
                                                                                <Text style={styles.serviceListText}>
                                                                                    Commission:{' '}
                                                                                </Text>
                                                                                <Text style={styles.serviceListText}>
                                                                                    {employeeData.employeeSalaryDetails.salaryType.commissionSalary.commissionValue}%
                                                                                </Text>
                                                                            </View>

                                                                            {/* Target - Show if targetBased is 'Yes' and value is valid */}
                                                                            {employeeData.employeeSalaryDetails.salaryType.commissionSalary.targetBased === 'Yes' &&
                                                                                employeeData.employeeSalaryDetails.salaryType.commissionSalary.targetValue &&
                                                                                employeeData.employeeSalaryDetails.salaryType.commissionSalary.targetValue !== '' &&
                                                                                employeeData.employeeSalaryDetails.salaryType.commissionSalary.targetValue !== '0' && (
                                                                                    <View style={styles.serviceTargetRow}>
                                                                                        <Text style={styles.serviceListText}>
                                                                                            Target:
                                                                                        </Text>
                                                                                        <Text style={styles.serviceListText}>
                                                                                            {employeeData.employeeSalaryDetails.salaryType.commissionSalary.targetValue}
                                                                                        </Text>
                                                                                    </View>
                                                                                )}
                                                                        </View>

                                                                        <TouchableOpacity
                                                                            style={styles.removeServiceButton}
                                                                            onPress={() => {
                                                                                setEmployeeData(prevData => ({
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
                                                                            }}
                                                                        >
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

                                {employeeData.employeeType === 'Freelance' && (
                                    <>
                                        {employeeData?.employeeSalaryDetails?.type ===
                                            'Hourly' && (
                                                <View style={{ marginBottom: responsiveHeight(0) }}>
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
                                                            marginBottom: responsiveHeight(1),
                                                            fontSize: responsiveFontSize(1.7),
                                                            marginHorizontal: responsiveWidth(3.5),
                                                            borderWidth: 0,
                                                            color: '#000',
                                                            fontWeight: '400'
                                                        }}
                                                        placeholder="Enter salary amount per hour"
                                                        keyboardType="numeric"
                                                        placeholderTextColor="grey"
                                                        value={String(
                                                            employeeData?.employeeSalaryDetails?.salaryType
                                                                ?.hourlySalary?.perHourSalary || '',
                                                        )}
                                                        onChangeText={value =>
                                                            setEmployeeData(prevData => ({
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
                                                    {validationErrors?.perHourSalary && (
                                                        <Text style={{ color: 'red', fontSize: 10, marginLeft: 20 }}>
                                                            {validationErrors.perHourSalary}
                                                        </Text>
                                                    )}

                                                </View>
                                            )}

                                        {employeeData?.employeeSalaryDetails?.type === 'Commission' && (
                                            <View style={{
                                                marginBottom: responsiveHeight(0)
                                            }}>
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
                                                        marginBottom: responsiveHeight(1),
                                                        fontSize: responsiveFontSize(1.7),
                                                        marginHorizontal: responsiveWidth(3.5),
                                                        borderWidth: 0,
                                                        color: '#000',
                                                        fontWeight: '400'
                                                    }}
                                                    placeholder="Enter commission percentage *"
                                                    keyboardType="numeric"
                                                    placeholderTextColor="grey"
                                                    value={employeeData?.employeeSalaryDetails?.salaryType?.commissionSalary?.commissionValue || ''}
                                                    onChangeText={value => {
                                                        const numValue = Number(value);
                                                        if (!isNaN(numValue) && numValue <= 100) {
                                                            setEmployeeData(prevData => ({
                                                                ...prevData,
                                                                employeeSalaryDetails: {
                                                                    ...prevData.employeeSalaryDetails,
                                                                    salaryType: {
                                                                        ...prevData.employeeSalaryDetails.salaryType,
                                                                        commissionSalary: {
                                                                            ...prevData.employeeSalaryDetails.salaryType.commissionSalary,
                                                                            commissionValue: value,
                                                                        },
                                                                    },
                                                                },
                                                            }));
                                                            setValidationErrors(prev => ({ ...prev, commission: '' }));
                                                        } else if (value === '') {
                                                            setEmployeeData(prevData => ({
                                                                ...prevData,
                                                                employeeSalaryDetails: {
                                                                    ...prevData.employeeSalaryDetails,
                                                                    salaryType: {
                                                                        ...prevData.employeeSalaryDetails.salaryType,
                                                                        commissionSalary: {
                                                                            ...prevData.employeeSalaryDetails.salaryType.commissionSalary,
                                                                            commissionValue: value,
                                                                        },
                                                                    },
                                                                },
                                                            }));
                                                            setValidationErrors(prev => ({ ...prev, commission: '' }));
                                                            // } else {
                                                            //   setValidationErrors(prev => ({
                                                            //     ...prev,
                                                            //     commission: 'Invalid percentage'
                                                            //   }));
                                                        }
                                                    }}
                                                />
                                                {validationErrors?.commissionValue && (
                                                    <Text style={{ color: 'red', fontSize: 10, marginLeft: 20 }}>
                                                        {validationErrors.commissionValue}
                                                    </Text>
                                                )}

                                            </View>
                                        )}
                                    </>
                                )}
                            </ScrollView>

                        </ScrollView>
                    </View>


                    {/* Buttons */}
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
                                setVisible(false);
                                onClose();
                                setTimeout(() => {
                                    resetForm();
                                }, 300);
                            }}
                            disabled={isAdding} // ✅ disable Cancel while submitting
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
                                opacity: isAdding ? 0.5 : 1, // ✅ make button look disabled
                            }}>
                            <Text style={{ color: '#888282', fontWeight: '700', fontSize: responsiveFontSize(2) }}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={{
                                flex: 1,
                                height: responsiveHeight(6),
                                borderRadius: 10,
                                overflow: 'hidden',
                                marginHorizontal: responsiveWidth(2)
                            }}

                            // onPress={async () => {
                            //     console.log('Going to handle submit');
                            //     try {
                            //         // 1️⃣ Try only validation first
                            //         await employeeFormSchema.validate(employeeData, {
                            //             abortEarly: false,
                            //             context: { type: employeeData.employeeSalaryDetails.type },
                            //         });

                            //         // 2️⃣ Close modal immediately
                            //         setVisible(false);
                            //         onClose(); // ✅ This will trigger full-screen loader

                            //         // 3️⃣ Set full-screen loader active
                            //         setLoading(true);
                            //         setHasFetchedOnce(false);

                            //         // 4️⃣ Submit employee
                            //         const result = await handleSubmit();

                            //         console.log('Handle submit result:', result);

                            //         // 5️⃣ Loader will auto-stop after getList completes inside onClose/onSubmit
                            //     } catch (error) {
                            //         console.error('Error submitting employee:', error);

                            //         // ✅ If validation fails, don’t close modal, show errors
                            //         if (error instanceof yup.ValidationError) {
                            //             const errors: any = {};
                            //             error.inner.forEach((e: any) => {
                            //                 if (e.path) {
                            //                     if (e.path.includes('employeeSalaryDetails.salaryType.fixedSalary.fixedSalaryValue')) {
                            //                         errors.fixedSalaryValue = e.message;
                            //                     } else if (e.path.includes('employeeSalaryDetails.salaryType.commissionSalary.commissionValue')) {
                            //                         errors.commissionValue = e.message;
                            //                     } else if (e.path.includes('employeeSalaryDetails.salaryType.hourlySalary.perHourSalary')) {
                            //                         errors.perHourSalary = e.message;
                            //                     } else if (e.path.includes('employeeSalaryDetails.type')) {
                            //                         errors.salaryType = e.message;
                            //                     } else {
                            //                         const fieldName = e.path.split('.').pop();
                            //                         errors[fieldName] = e.message;
                            //                     }
                            //                 }
                            //             });
                            //             setValidationErrors(errors);
                            //         } else {
                            //             Toast.show({
                            //                 text1: 'Failed to create employee',
                            //                 text2: 'Please try again',
                            //                 type: 'error',
                            //                 position: 'bottom',
                            //                 visibilityTime: 3000,
                            //                 autoHide: true,
                            //             });
                            //         }
                            //     }
                            // }}
                            onPress={async () => {
                                console.log('Going to handle submit');
                                try {
                                    // 1️⃣ Run Yup validation first
                                    await employeeFormSchema.validate(employeeData, {
                                        abortEarly: false,
                                        context: { type: employeeData.employeeSalaryDetails.type },
                                    });

                                    // 2️⃣ Custom duplicate mobile number check BEFORE closing modal
                                    const trimmedPhone = employeeData.employeeMobileNumber?.trim() || '';
                                    const isDuplicatePhone = allList.some(
                                        (item: { employeeMobileNumber: string; employeeStatus: string }) =>
                                            item.employeeMobileNumber?.trim() === trimmedPhone &&
                                            item.employeeStatus !== 'delete'
                                    );

                                    if (isDuplicatePhone) {
                                        setValidationErrors(prevErrors => ({
                                            ...prevErrors,
                                            employeeMobileNumber: 'Employee with this phone number already exists...',
                                        }));
                                        return; // ⛔️ STOP before closing modal
                                    }

                                    // 3️⃣ Everything valid — now close modal and proceed
                                    setVisible(false);
                                    onClose(); // triggers full-screen loader

                                    // ✅ Mark Add button as "submitting"
                                    setIsAdding(true); // 🔥 This disables Cancel button too

                                    // 4️⃣ Show loader
                                    setLoading(true);
                                    setHasFetchedOnce(false);

                                    // 5️⃣ Submit
                                    const result = await handleSubmit();
                                    console.log('Handle submit result:', result);

                                    // Loader will be stopped after `onSubmit()` or similar
                                } catch (error) {
                                    console.error('Error submitting employee:', error);

                                    // ✅ Handle Yup validation errors
                                    if (error instanceof yup.ValidationError) {
                                        const errors: any = {};
                                        error.inner.forEach((e: any) => {
                                            if (e.path) {
                                                if (e.path.includes('employeeSalaryDetails.salaryType.fixedSalary.fixedSalaryValue')) {
                                                    errors.fixedSalaryValue = e.message;
                                                } else if (e.path.includes('employeeSalaryDetails.salaryType.commissionSalary.commissionValue')) {
                                                    errors.commissionValue = e.message;
                                                } else if (e.path.includes('employeeSalaryDetails.salaryType.hourlySalary.perHourSalary')) {
                                                    errors.perHourSalary = e.message;
                                                } else if (e.path.includes('employeeSalaryDetails.type')) {
                                                    errors.salaryType = e.message;
                                                } else {
                                                    const fieldName = e.path.split('.').pop();
                                                    errors[fieldName] = e.message;
                                                }
                                            }
                                        });
                                        setValidationErrors(errors); // ✅ Stay in modal, show field errors
                                    } else {
                                        Toast.show({
                                            text1: 'Failed to create employee',
                                            text2: 'Please try again',
                                            type: 'error',
                                            position: 'bottom',
                                            visibilityTime: 3000,
                                            autoHide: true,
                                        });
                                    }
                                }
                            }}

                            disabled={isAdding}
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
                                    {isAdding ? 'Adding...' : 'Add'}
                                </Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>

                </Modal>

            </KeyboardAvoidingView>

            <CustomToastModal />
        </>
    );
};

export default EmployeeFormModal;

const styles = StyleSheet.create({
    errorText: {
        color: 'red',
        fontSize: 12,
        marginLeft: 10,

        marginBottom: 15,
    },
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        // backgroundColor: 'yellow',


    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    headerGradient: {
        paddingTop: responsiveHeight(2),
        paddingBottom: responsiveHeight(3),
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
        marginTop: responsiveHeight(-2),
    },
    menuButton: {
        marginLeft: responsiveWidth(4),
        position: 'absolute',
    },
    headerContent: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: responsiveFontSize(2.4),
        fontWeight: 'bold',
        color: '#fff',
    },
    headText: {
        fontSize: responsiveFontSize(2.2),
        fontWeight: '900',
        color: 'rgba(39, 20, 71, 1)',
        alignSelf: 'center',
        marginRight: responsiveWidth(20),
    },
    headText2: {
        color: 'black',
        fontSize: responsiveFontSize(2),
        fontWeight: '500',
        alignSelf: 'center',
    },
    headText3: {
        color: 'black',
        fontSize: responsiveFontSize(2),
        fontWeight: '800',
        marginTop: responsiveHeight(1.7),
    },
    headFlex: {
        display: 'flex',
        flexDirection: 'row',
        gap: 0,
    },
    box: {
        width: responsiveWidth(40),
        height: responsiveHeight(3.5),
        backgroundColor: 'white',
        borderBottomWidth: 1.5,
        borderBottomColor: 'rgba(172, 165, 165, 1)',
        marginLeft: responsiveWidth(9),
        marginTop: responsiveHeight(2),
    },
    AddServiceBox: {
        height: responsiveHeight(80),
        width: responsiveWidth(90),
        borderStyle: 'dashed',
        alignSelf: 'center',
        marginTop: responsiveHeight(20),
        borderRadius: responsiveWidth(5),
        backgroundColor: 'white',
        marginVertical: responsiveHeight(2),
        // marginBottom: responsiveHeight(4),
        // backgroundColor: 'green',
    },
    AddIconBox: {
        height: responsiveHeight(4),
        width: responsiveWidth(12),
        backgroundColor: 'white',

        marginTop: responsiveHeight(1),
        borderRadius: responsiveWidth(3),
        elevation: 5,
    },
    image: {
        height: responsiveHeight(2),
        width: responsiveWidth(4),
        alignSelf: 'center',
        marginTop: responsiveHeight(1),
    },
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
    },
    inputss: {
        height: responsiveHeight(5),
        width: responsiveWidth(40),
        borderWidth: 1,
        borderColor: 'white',
        borderRadius: responsiveWidth(3),
        padding: 10,
        marginLeft: responsiveWidth(5),
        color: 'black',
        marginTop: responsiveHeight(1),
        paddingLeft: 25,
        backgroundColor: 'white',
        elevation: 5,
        shadowOpacity: 0.3,
        shadowRadius: 2,
        shadowOffset: { width: 0, height: 2 },
    },
    inputss2: {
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
    },
    InputFlex: {
        display: 'flex',
        flexDirection: 'row',
        gap: 0,
    },
    inputs: {
        height: responsiveHeight(12),
        width: responsiveWidth(80),
        borderWidth: 1,
        borderColor: 'rgba(172, 165, 165, 1)',
        borderRadius: responsiveWidth(3),
        padding: 10,
        marginLeft: responsiveWidth(5),
        color: 'black',
        marginTop: responsiveHeight(1),
        textAlignVertical: 'top',
        paddingLeft: 25,
        backgroundColor: 'white',
        elevation: 5,
    },
    InputHeading: {
        color: '#b0b0b0' /* Light gray color */,
        fontSize: responsiveFontSize(1.6),
        fontWeight: '500',
        marginLeft: responsiveWidth(3.5),
        marginTop: responsiveHeight(2),
        marginBottom: responsiveHeight(0.2),
    },
    InputHeadings: {
        color: '#b0b0b0' /* Light gray color */,
        fontSize: responsiveFontSize(1.8),
        fontWeight: '500',
        marginLeft: responsiveWidth(7),
        marginTop: responsiveHeight(2),
        marginBottom: responsiveHeight(0.2),
    },
    InputHeadings2: {
        color: 'black',
        marginLeft: responsiveWidth(6),
        marginTop: responsiveHeight(4),
        fontWeight: '700',
    },
    button: {
        height: responsiveHeight(6),
        width: responsiveWidth(55),
        backgroundColor: 'rgba(55, 20, 98, 0.9)',
        // alignSelf: 'center',
        borderRadius: responsiveWidth(10),
        marginTop: responsiveHeight(3),
        //marginBottom: responsiveHeight(3),
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-evenly',
        // position:'absolute',
        // bottom:0,
    },
    btnText: {
        color: 'white',
        marginTop: responsiveHeight(1.8),
        fontSize: responsiveFontSize(1.6),
        fontWeight: '500',
    },
    ArrowBtn: {
        height: responsiveHeight(3.5),
        width: responsiveWidth(15),
        backgroundColor: 'white',
        borderRadius: responsiveWidth(20),
        marginTop: responsiveHeight(1.2),
    },
    ArrowIcon: {
        width: responsiveWidth(9),
        height: responsiveHeight(4),
        tintColor: '#271447',
        // marginLeft: responsiveWidth(4),
        alignSelf: 'center',
    },
    logo: {
        width: responsiveWidth(20),
        marginLeft: responsiveWidth(6),
        borderRadius: responsiveWidth(20),
    },
    service: {
        width: responsiveWidth(90),
        height: responsiveHeight(7),

        backgroundColor: '#f4e8fc',
        display: 'flex',
        flexDirection: 'row',
        alignSelf: 'center',
        marginTop: responsiveHeight(3),
        borderRadius: responsiveWidth(3),
        justifyContent: 'space-around',
        marginBottom: responsiveHeight(10),
    },
    AddBtn: {
        height: responsiveHeight(5),
        width: responsiveWidth(20),
        borderRadius: responsiveWidth(10),
        backgroundColor: 'rgba(23, 4, 42, 1)',
        marginTop: responsiveHeight(4),
        marginBottom: responsiveHeight(2),
    },

    AddBtnText: {
        color: 'white',
        alignSelf: 'center',
        marginTop: responsiveHeight(1),
    },
    searchInput: {
        flex: 1,
        fontSize: responsiveFontSize(1.7),
        color: '#1A1A1A',
        fontWeight: '400',
        paddingVertical: 0,
        paddingTop: 0,
        paddingBottom: 0,
        marginTop: 0,
        marginBottom: 0,
        height: responsiveHeight(5.5),
    },
    textInput: {
        height: responsiveHeight(5),
        width: responsiveWidth(80),
        color: 'black',
        paddingLeft: responsiveWidth(5),
        fontSize: responsiveFontSize(1.8),
    },
    searchImg: {
        height: 18,
        width: 18,
        alignSelf: 'center',
        marginLeft: responsiveWidth(5),
    },
    btnFlex: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#fff',
        marginTop: responsiveHeight(-8),
        marginBottom: responsiveHeight(5),
        padding: 8,
        gap: 2,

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
    list: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: responsiveHeight(2),
        paddingHorizontal: responsiveWidth(3),
        borderBottomWidth: 1,
        borderBottomColor: '#E0E0E0',
    },
    listName: {
        fontSize: responsiveFontSize(2),
        color: 'black',
        fontWeight: '700',
    },
    buttonFlex: {
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-around',
        bottom: responsiveHeight(1),
    },
    dropdownText: {
        fontSize: 16,
    },

    datePicker: {
        width: '100%',
    },
    closeButton: {
        marginTop: responsiveHeight(0),
        backgroundColor: '#000',
        paddingVertical: responsiveHeight(1),
        paddingHorizontal: responsiveWidth(5),
        borderRadius: responsiveWidth(1),
    },
    closeButtonText: {
        color: 'black',
        fontWeight: '800',
        fontSize: responsiveFontSize(1.3),
        textAlign: 'center',
        justifyContent: 'center',
    },
    AvatarName: {
        width: responsiveWidth(40),
        display: 'flex',
        flexDirection: 'row',
        gap: 15,
        alignItems: 'center',
    },
    validationFlex: {
        display: 'flex',
        flexDirection: 'row',
        gap: 20,
    },
    modalContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        // backgroundColor: 'rgba(0,0,0,0.5)', // Dim background

    },
    overlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0, // Ensure the overlay covers the entire screen
        backgroundColor: 'rgba(0, 0, 0, 0.5)', // Black semi-transparent background
    },
    modalOverlay: {
        justifyContent: 'center',
        alignItems: 'center',
    },

    modalText: {
        color: '#8D4CCD',
        fontSize: 20,
        marginBottom: 10,
        textAlign: 'left',
        fontWeight: '600',
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    popUpButtons: {
        borderRadius: 5,
        paddingVertical: 10,
        width: '45%',
        alignItems: 'center',
    },
    cancelButton: {
        backgroundColor: '#3498db',
    },
    deleteButton: {
        backgroundColor: 'red',
    },
    buttonText: {
        color: 'white',
        fontSize: 16,
    },
    deleteButtonText: {
        fontWeight: 'bold',
    },
    modalContainer2: {
        backgroundColor: 'white',
        borderRadius: 10,
        padding: 20,
        width: '80%',
    },
    inputsss: {
        height: responsiveHeight(5),
        width: responsiveWidth(80),

        borderRadius: responsiveWidth(10),
        padding: 10,
        marginLeft: responsiveWidth(5),
        color: 'black',
        marginTop: responsiveHeight(1),
        paddingLeft: 25,
        backgroundColor: 'white',
        elevation: 5,
        shadowOpacity: 0.3,
        shadowRadius: 2,
        shadowOffset: { width: 0, height: 2 },
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-between',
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
        fontSize: responsiveFontSize(1.8),
        color: 'grey',
        fontFamily: 'Roboto-Regular',
    },
    placeholderStyle: {
        justifyContent: 'center',
        alignItems: 'center',
        fontSize: responsiveFontSize(1.7),
        color: '#999999', // Subtle gray placeholder text
        fontFamily: 'Roboto-Regular',
    },
    selectedTextStyle: {
        fontSize: responsiveFontSize(1.6),
        color: 'black',
        fontFamily: 'Roboto-Medium',
    },
    AddServiceBox2: {
        height: responsiveHeight(50),
        width: responsiveWidth(90),
        borderStyle: 'dashed',
        alignSelf: 'center',
        borderRadius: responsiveWidth(5),
        backgroundColor: 'rgba(234, 215, 254, 1)',
        marginTop: responsiveHeight(3),
    },
    container2: {
        height: responsiveHeight(100),
        justifyContent: 'center',
        paddingHorizontal: 16,
        // backgroundColor: 'yellow',
    },
    CategoryList: {
        height: responsiveHeight(6),
        width: responsiveWidth(90),
        backgroundColor: 'white',
        borderRadius: responsiveWidth(3),
        marginVertical: responsiveWidth(0.5),
        elevation: 2,
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        gap: 30,
        shadowColor: '#171717',
        shadowOffset: { width: -2, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
    },

    AddButton: {
        position: 'absolute',
        bottom: responsiveHeight(7), // Adjust as needed for your tab bar height
        right: responsiveWidth(10), // Adjust as needed for your screen
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10,
    },

    AddButtonCircular: {
        height: responsiveHeight(6),
        width: responsiveHeight(6),
        borderRadius: responsiveHeight(3),
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
    },

    AddText: {
        color: 'white',
        fontSize: responsiveFontSize(3.5),
        fontWeight: '400',
        textAlign: 'center',
        marginTop: -2, // Adjust vertical alignment of the + symbol
    },
    FirstFlex: {
        marginTop: -5,
        display: 'flex',
        flexDirection: 'row',
        gap: 10,
    },

    CategoryName: {
        color: 'black',
        fontSize: responsiveFontSize(2),
        fontWeight: '500',
        width: responsiveWidth(45),
    },
    CategoryStatus: {
        color: 'green',
        fontSize: responsiveFontSize(1.9),
    },
    UpdateBtn: {
        height: responsiveHeight(6),
        width: responsiveWidth(30),
        backgroundColor: '#7A41B2',
        marginTop: responsiveHeight(5),
        borderRadius: responsiveWidth(3),
        // borderWidth: 2,
        borderColor: 'rgba(141, 75, 205, 1)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5, // For Android shadow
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
    // CancelText: {
    //   alignSelf: 'center',
    //   fontSize: responsiveFontSize(1.9),
    //   fontWeight: '800',
    //   marginTop: responsiveHeight(1.5),
    // },
    flex: {
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-around',
        gap: 100,
    },
    crossIcon: {
        marginTop: responsiveHeight(2),
    },
    InputHeadingName: {
        color: 'black',
        paddingLeft: responsiveWidth(6),
        marginTop: responsiveHeight(3),
        fontWeight: '700',
    },
    innercart: {
        margin: 15,
        marginBottom: responsiveHeight(0.1),
        width: responsiveWidth(90),
    },
    UnderFlex: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    arrowIcon: {
        fontSize: 20,
        color: '#C4C4C4',
        marginRight: 25,
    },
    employeeName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#000',
    },
    employeeJobRole: {
        fontSize: 14,
        color: '#7E7E7E',
    },
    IconFlex: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    EyeIcon: {
        marginTop: responsiveHeight(2.5),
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
    eyeText: {
        color: 'black',
        padding: responsiveHeight(2),
    },
    // CancelBtn: {
    //   height: responsiveHeight(4),
    //   width: responsiveWidth(28),
    //   backgroundColor: 'white',
    //   display: 'flex',
    //   textAlign: 'center',
    //   justifyContent: 'center',
    //   marginTop: responsiveHeight(7),
    //   borderRadius: responsiveWidth(3),
    //   borderWidth: 2,
    //   borderColor: 'rgba(141, 75, 205, 1)',
    // },
    CancelText: {
        // color: 'rgba(141, 75, 205, 1)',
        color: '#888282',
        alignSelf: 'center',
        fontSize: responsiveFontSize(1.9),
        fontWeight: '800',
    },
    genderOption: {
        borderWidth: 1,
        borderRadius: 5,
        paddingHorizontal: 15,
        paddingVertical: 10,
        marginRight: 10,
        alignItems: 'center',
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
    AddText2: {
        color: 'white',
        textAlign: 'center',
        fontWeight: '800',
        fontSize: responsiveFontSize(2),
        // marginTop: responsiveHeight(1.5),
        justifyContent: 'center',
        alignItems: 'center',
    },
    addEmployeeView: {
        backgroundColor: '#fff',
        height: responsiveHeight(8),
        position: 'relative',
        borderRadius: responsiveWidth(5),
    },
    rowContainer: {
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 35, //Adjust spacing between elements if needed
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
        fontSize: responsiveFontSize(1.8), // Adjust font size if required
        elevation: 0, // Remove shadow on Android
        shadowOpacity: 0, // No shadow opacity on iOS
        shadowRadius: 0, // No shadow radius on iOS
        shadowOffset: { width: 0, height: 0 }, // No shadow offset on iOS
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
        fontSize: responsiveFontSize(1.8), // Adjust font size if required
        elevation: 0, // Remove shadow on Android
        shadowOpacity: 0, // No shadow opacity on iOS
        shadowRadius: 0, // No shadow radius on iOS
        shadowOffset: { width: 0, height: 0 }, // No shadow offset on iOS
    },
    inputText: {
        fontSize: responsiveFontSize(1.8),
        color: '#999999', // Subtle gray placeholder text
        fontFamily: 'Roboto-Regular',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: responsiveHeight(1.5),
    },
    AddButtonWithInputField: {
        // position: 'relative',
        right: responsiveWidth(5),
        // bottom: responsiveHeight(14),
        alignItems: 'flex-end',
        justifyContent: 'flex-end',
        // marginTop: responsiveHeight(2),
    },
    AddButtonWithInputFieldCircular: {
        height: responsiveHeight(4), // Adjust size for a circular shape
        width: responsiveHeight(4), // Match width to height for a perfect circle
        backgroundColor: '#7A41B2', // Button background color
        justifyContent: 'center', // Center the "+" sign vertically
        alignItems: 'center', // Center the "+" sign horizontally
        borderRadius: responsiveHeight(3.5), // Half of height for a perfect circle
        // elevation: 5, // Add shadow for depth (optional for Android)
        // shadowColor: '#000', // Shadow for iOS
        // shadowOffset: {width: 0, height: 2},
        // shadowOpacity: 0.3,
        // shadowRadius: 3.84,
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
    popUpCancelBtn: {
        height: responsiveHeight(5),
        width: responsiveWidth(20),
        backgroundColor: '#ffffff',
        marginTop: responsiveHeight(2),
        borderRadius: responsiveWidth(3),
        // borderWidth: 2,
        justifyContent: 'center',
        borderColor: 'rgba(141, 75, 205, 1)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5, // For Android shadow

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

    //certificate
    uploadButton: {
        backgroundColor: 'blue',
        padding: 10,
        borderRadius: 5,
        marginBottom: 10,
    },
    uploadButtonText: {
        color: 'white',
        fontSize: responsiveScreenFontSize(5),
    },
    imagePreview: {
        width: 100,
        height: 100,
        borderRadius: 5,
        marginBottom: 10,
    },
    selectedCertificatesContainer: {
        marginTop: 10,
    },
    certificateTag: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 5,
        borderWidth: 1,
        borderRadius: 5,
        marginVertical: 2,
    },
    removeCertificate: {
        marginLeft: 10,
        color: 'red',
    },

    //Shift time modal styles
    shiftModalContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
        // backgroundColor: 'red',
        maxHeight: '100%',
        maxWidth: '100%',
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
        paddingTop: responsiveHeight(2)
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
    modalFooter: {
        flexDirection: 'row',
        justifyContent: 'center',
        padding: 15,
    },
    cancelButtonText: {
        color: '#666',
        textAlign: 'center',
        justifyContent: 'center',
    },
    shiftAddButton: {
        backgroundColor: '#8D4CCD',
        padding: 10,
        borderRadius: 5,
        minWidth: 70,
        alignItems: 'center',
    },
    shiftAddButtonText: {
        color: 'white',
        fontWeight: '600',
    },

    // New view styles
    inputContainer: {
        // marginTop: 10,
        marginBottom: 10,
    },
    targetContainer: {
        // marginTop: 15,
        marginBottom: responsiveHeight(2),
    },
    questionContainer: {
        display: 'flex',
        flexDirection: 'row',
        // marginTop: 15,
        marginBottom: 10,
        justifyContent: 'space-between',
    },
    radioContainer: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
        marginTop: 8,
        marginLeft: 12,
        gap: 0,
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
        fontSize: responsiveFontSize(1.8),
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
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 15,
        color: '#333',
    },
    modalDropdown: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 5,
        marginBottom: 10,
        padding: 10,
    },
    modalInput: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 5,
        padding: 10,
        marginBottom: 5,
    },
    modalButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    modalButton: {
        padding: 10,
        borderRadius: 5,
        width: '45%',
        alignItems: 'center',
    },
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
        marginRight: 12,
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
        // backgroundColor: 'red',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: responsiveWidth(3.5),
        // gap: 10,
        borderRadius: 5,
        width: '100%',
        gap: responsiveWidth(3.5),
        marginBottom: responsiveHeight(1)
    },
    serviceContent: {
        backgroundColor: '#F9F9F9',
        // borderWidth: 1,
        // borderColor: 'black',
        width: responsiveWidth(75),
        // marginLeft: responsiveHeight(1.5),
        borderRadius: 10,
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

    datePickerContainer: {
        position: 'relative',
        marginBottom: responsiveHeight(2),
    },
    calendarIcon: {
        width: 15,
        height: 15,
        marginRight: responsiveWidth(1),
        alignSelf: 'center',
    },
    inputError: {
        borderColor: 'red',
        borderWidth: 1,
    },

    certificatePreview: {
        alignItems: 'center',
        marginTop: 10,
        height: 120,
        width: responsiveWidth(80),
        justifyContent: 'center',
        alignContent: 'center',
        marginLeft: 20,
    },
    certificateName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#000',
    },
    previewText: {
        color: 'grey',
        fontSize: 12,
        textAlign: 'center',
    },

    // exit
    modalExitOverlay: {
        // flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalExitContainer: {
        backgroundColor: 'white',
        padding: responsiveWidth(5),
        borderRadius: 10,
        width: responsiveWidth(80),
    },
    modalExitText: {
        fontSize: responsiveFontSize(1.9),
        color: '#666',
        marginBottom: responsiveHeight(3),
        textAlign: 'center',
    },
    modalExitButtons: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginTop: responsiveHeight(1),
    },
    modalExitButton: {
        paddingVertical: responsiveHeight(1),
        paddingHorizontal: responsiveWidth(8),
        borderRadius: 5,
        minWidth: responsiveWidth(25),
    },
    cancelExitButton: {
        backgroundColor: '#f0f0f0',
    },
    cancelExitButtonText: {
        color: '#9D9D9D',
    },
    deleteExitButton: {
        backgroundColor: '#8D4BCD',
    },
    employeeCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: responsiveWidth(4),
        marginBottom: responsiveHeight(2),
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        marginHorizontal: responsiveWidth(8),
        marginTop: responsiveHeight(2),
    },
    employeeCardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: responsiveHeight(0.5),
    },
    avatarCircle: {
        width: responsiveWidth(10),
        height: responsiveWidth(10),
        borderRadius: responsiveWidth(5),
        backgroundColor: '#F3EEFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: responsiveWidth(2),
    },
    avatarInitials: {
        fontSize: responsiveFontSize(1.8),
        fontWeight: '600',
        color: '#6643B5',
    },
    employeeCardName: {
        fontSize: responsiveFontSize(1.8),
        fontWeight: '600',
        color: '#1A1A1A',
    },
    employeeCardRole: {
        fontSize: responsiveFontSize(1.4),
        color: '#666',
        marginTop: responsiveHeight(0.2),
    },
    employeeCardContactText: {
        fontSize: responsiveFontSize(1.4),
        color: '#666',
    },
    employeeCardCommissionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    employeeCardCommission: {
        color: '#B0AFC2',
        fontSize: 13,
    },
    employeeCardSpecializationLabel: {
        fontWeight: 'bold',
        color: '#1A1A1A',
        fontSize: 13,
        marginTop: 6,
        marginBottom: 4,
    },
    employeeCardSpecializationsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 8,
    },
    employeeCardPill: {
        backgroundColor: '#6643B5',
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 4,
        marginRight: 6,
        marginBottom: 4,
    },
    employeeCardPillText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '500',
    },
    employeeCardContactRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 2,
    },
    dsHeader: {
        fontSize: responsiveFontSize(2.5),
        fontWeight: '700',
        color: '#1A1A1A',
        marginBottom: responsiveHeight(2),
        marginHorizontal: responsiveWidth(4),
    },
    dsSearchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F5F5F8',
        borderRadius: 16,
        paddingHorizontal: responsiveWidth(3), // reduced from 4
        height: responsiveHeight(5.5),
        marginHorizontal: responsiveWidth(1), // reduced from 2
        marginBottom: responsiveHeight(2),
    },
    dsSearchIcon: {
        width: responsiveHeight(2.6),
        height: responsiveHeight(2.6),
        tintColor: '#7A92A5',
        marginRight: responsiveWidth(2),
    },
    dsSearchInput: {
        flex: 1,
        fontSize: responsiveFontSize(1.7),
        color: '#1A1A1A',
        fontWeight: '400',
        paddingVertical: 0,
        paddingTop: 0,
        paddingBottom: 0,
        marginTop: 0,
        marginBottom: 0,
        height: responsiveHeight(5.5),
    },
    searchContainer: {
        height: responsiveHeight(5.5),
        backgroundColor: '#F5F5F8',
        borderRadius: 16,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: responsiveWidth(4),
        marginTop: responsiveHeight(4),
        marginHorizontal: responsiveWidth(8),
        marginBottom: responsiveHeight(1),
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    searchInput: {
        flex: 1,
        fontSize: responsiveFontSize(1.7),
        color: '#1A1A1A',
        fontWeight: '400',
        paddingVertical: 0,
        paddingTop: 0,
        paddingBottom: 0,
        marginTop: 0,
        marginBottom: 0,
        height: responsiveHeight(5.5),
    },
    dropdownItem: {
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#e5e5e5',
    },
    dropdownItemText: {
        fontSize: 16,
        color: '#333',
    },
});
import React, { useState, useEffect, useContext } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Modal,
    Platform,
    ScrollView,
    KeyboardAvoidingView,
} from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../Navigation/AuthStack';
import { getAllServiceList, getAllEmployeeList } from '../../Store/Api';
import { AuthContext } from '../Context/authContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

import AddServiceFormModal from './AddServiceModal';
import EmployeeFormModal from '../EmployeeFormModal';

interface Service {
    id: string;
    name: string;
    amount: number;
    count: number;
    employeeId?: string;
    employeeName?: string;
    employeeCommission?: number;
}

interface Employee {
    label: string;
    value: string;
    employeeType?: string;
    salaryDetails?: {
        type?: string;
        salaryType?: {
            fixedSalary?: {
                fixedSalaryValue: number;
            };
            commissionSalary?: {
                commissionValue: number | string;
            };
            hourlySalary?: {
                perHourSalary: number;
            };
        };
    };
}

interface AddServiceModalProps {
    visible: boolean;
    onClose: () => void;
    onServiceAdd: (service: Service) => void;
    initialData?: Service;
}

const AddServiceModal: React.FC<AddServiceModalProps & { employees?: any[] }> = ({ visible, onClose, onServiceAdd, initialData}) => {
    const [serviceData, setServiceData] = useState<Service>({
        id: Date.now().toString(),
        name: '',
        amount: 0,
        count: 1,
        employeeId: '',
        employeeName: '',
        employeeCommission: 0,
    });

    const [services, setServices] = useState<any[]>([]);
    const [employees, setEmployees] = useState<any[]>([]);
    const [org, setOrg]: any = useContext(AuthContext);
    const [customerId, setCustomerId] = useState<string | null>('');
    const [salonId, setSalonId] = useState<string | null>('');
    const [showAddServiceFormModal, setShowAddServiceFormModal] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState({
        service: '',
        amount: '',
        count: '',
        employee: '',
        commission: ''
    });

    // Employee states
    const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
    const [commissionOption, setCommissionOption] = useState<string>('');
    const [customCommission, setCustomCommission] = useState<string>('');
    const [showEmployeeFormModal, setShowEmployeeFormModal] = useState(false);
    const [internalEmployees, setInternalEmployees] = useState<any[]>(employees);

    const capitalizeFirstLetter = (string: string) => {
        return string.charAt(0).toUpperCase() + string.slice(1);
    };

    const resetForm = () => {
        setServiceData({
            id: Date.now().toString(),
            name: '',
            amount: 0,
            count: 1,
            employeeId: '',
            employeeName: '',
            employeeCommission: 0,
        });
        setSelectedEmployee(null);
        setCommissionOption('');
        setCustomCommission('');
        setErrors({
            service: '',
            amount: '',
            count: '',
            employee: '',
            commission: ''
        });
    };

    useEffect(() => {
        if (org) {
            setSalonId(org.salonId);
        }
    }, [org]);
    // useEffect(() => {
    //     if (visible && initialData) {
    //         setServiceData(initialData);
    //     }
    // }, [visible, initialData]);
    // Instantly patch service name on modal open, prioritizing initialData
    useEffect(() => {
        if (visible) {
            if (initialData && initialData.name) {
                setServiceData(prev => ({
                    ...prev,
                    ...initialData,
                    name: initialData.name   // Always set directly
                }));
            } else if (initialData) {
                setServiceData(prev => ({
                    ...prev,
                    ...initialData,
                    name: ''   // Fallback; show blank if missing
                }));
            }
        }
    }, [visible, initialData]);

    // useEffect(() => {
    //     if (visible && initialData) {
    //         setServiceData(initialData);                 // Pre-fill service info (including name)
    //     }
    // }, [visible, initialData]);

    // useEffect(() => {
    //     if (visible && initialData) {
    //         setServiceData(initialData);

    //         // If the service has an employeeId, try to find and select the employee
    //         if (initialData.employeeId) {
    //             const selectedEmp = employees.find(emp => emp.value === initialData.employeeId);
    //             if (selectedEmp) {
    //                 setSelectedEmployee(selectedEmp);
    //             }
    //         }
    //     }
    // }, [visible, initialData, employees]);
    // Only sync selected employee when initialData changes
    useEffect(() => {
        if (visible && initialData && initialData.employeeId) {
            const selectedEmp = employees.find(emp => emp.value === initialData.employeeId);
            if (selectedEmp) {
                setSelectedEmployee(selectedEmp);
            }
        }
    }, [visible, initialData, employees]);


    useEffect(() => {
        getCustomerIdFromLocalStorage();
    }, []);

    useEffect(() => {
        // Fetch customer ID from storage when component mounts
        const loadData = async () => {
            await getCustomerIdFromLocalStorage();
        };
        loadData();
    }, []);

    useEffect(() => {
        if (org) {
            setSalonId(org.salonId);
        }
    }, [org]);

    useEffect(() => {
  if (visible && initialData) {
    setServiceData(initialData);
  }
}, [visible, customerId, salonId]);


    useEffect(() => {
        if (visible) {
            // Always fetch services and employees when modal opens
            if (customerId && salonId) {
                fetchServices();
                fetchEmployees();
            }

            // Set initial data if provided
            if (initialData) {
                setServiceData(initialData);
            }
        }
    }, [visible, customerId, salonId]); // Add visible as dependency
    useEffect(() => {
        setInternalEmployees(employees);
    }, [employees]);
    // useEffect(() => {
    //     if (visible) {
    //         if (customerId && salonId) {
    //             fetchEmployees();                        // Fetch employees each time modal opens
    //         }
    //     }
    // }, [visible, customerId, salonId]);

    useEffect(() => {
        if (!visible) {
            resetForm();
        }
    }, [visible]);

    const getCustomerIdFromLocalStorage = async () => {
        try {
            const customerIdFromStorage = await AsyncStorage.getItem('customerId');
            setCustomerId(customerIdFromStorage);
        } catch (err) {
            console.log(err);
        }
    };

    const fetchServices = async () => {
        try {
            setIsLoading(true);
            const response = await getAllServiceList(customerId, salonId);
            if (response?.data) {
                const formattedServices = response.data.map((service: any) => ({
                    label: capitalizeFirstLetter(service.serviceName),
                    value: service.serviceId,
                    serviceAmount: service.currentServiceAmount,
                    defaultServiceCommission: service.defaultServiceCommission,
                    serviceProviderEmployees: service.serviceProviderEmployees || [],
                }));
                setServices(formattedServices);
            }
        } catch (error) {
            console.error('Error fetching services:', error);
            Toast.show({
                type: 'error',
                text1: 'Failed to fetch services',
                position: 'bottom',
            });
        } finally {
            setIsLoading(false);
        }
    };

    const fetchEmployees = async () => {
        try {
            setIsLoading(true);
            const response = await getAllEmployeeList(customerId, salonId);
            if (response?.data) {
                const formattedEmployees = response.data.map((employee: any) => ({
                    label: employee.employeeName,
                    value: employee.employeeId,
                    employeeType: employee.employeeType,
                    salaryDetails: employee.employeeSalaryDetails
                }));
                setEmployees(formattedEmployees);
                // console.log("Formatted employees:", formattedEmployees); // Debug log
            }
        } catch (error) {
            console.error('Error fetching employees:', error);
            Toast.show({
                type: 'error',
                text1: 'Failed to fetch employees',
                position: 'bottom',
            });
        } finally {
            setIsLoading(false);
        }
    };

    // const handleNewServiceAdded = async (newService: any) => {
    //     try {
    //         // Close the add service form modal
    //         setShowAddServiceFormModal(false);

    //         // Refresh the services list
    //         await fetchServices();

    //         // Auto-select the newly added service
    //         const defaultEmployee = newService.serviceProviderEmployees?.[0];

    //         setServiceData({
    //             id: newService.serviceId,
    //             name: newService.serviceName,
    //             amount: newService.currentServiceAmount || 0,
    //             count: 1,
    //             employeeId: defaultEmployee?.employeeId || '',
    //             employeeName: defaultEmployee?.employeeName || '',
    //             employeeCommission: newService.defaultServiceCommission
    //                 ? parseFloat(newService.defaultServiceCommission)
    //                 : 0,
    //         });

    //         // Show success message
    //         Toast.show({
    //             type: 'success',
    //             text1: 'Service added successfully',
    //             position: 'bottom',
    //         });
    //     } catch (error) {
    //         console.error('Error handling new service:', error);
    //     }
    // };

    const handleNewServiceAdded = async (newService: any) => {
        try {
            // Close the add service form modal
            setShowAddServiceFormModal(false);

            // Refresh the services list
            await fetchServices();

            // Auto-select the newly added service with prefilled data
            const defaultEmployee = newService.serviceProviderEmployees?.[0];

            setServiceData({
                id: newService.serviceId,
                name: newService.serviceName,
                amount: newService.currentServiceAmount || 0,
                count: 1,
                employeeId: defaultEmployee?.employeeId || '',
                employeeName: defaultEmployee?.employeeName || '',
                employeeCommission: newService.defaultServiceCommission
                    ? parseFloat(newService.defaultServiceCommission)
                    : 0,
            });

            // Show success message
            Toast.show({
                type: 'success',
                text1: 'Service added successfully',
                position: 'bottom',
            });

            // Open the AddServiceModal with the prefilled data
            if (onClose) {
                onClose(); // Close the current modal first if needed
            }

            // You might need to trigger the parent component to reopen AddServiceModal
            // with the initialData prop set to the new service data
            // This depends on how your modal is controlled in the parent component

        } catch (error) {
            console.error('Error handling new service:', error);
        }
    };

    // const handleServiceSelect = (item: any) => {
    //     const defaultEmployee = item.serviceProviderEmployees?.[0];

    //     setServiceData({
    //         id: item.value,
    //         name: item.label,
    //         amount: item.serviceAmount || 0,
    //         count: 1,
    //         employeeId: defaultEmployee?.employeeId || '',
    //         employeeName: defaultEmployee?.employeeName || '',
    //         employeeCommission: item.defaultServiceCommission ? parseFloat(item.defaultServiceCommission) : 0,
    //     });
    //     setErrors(prev => ({ ...prev, service: '' }));
    // };
    const handleServiceSelect = (item: any) => {
        const defaultEmployee = item.serviceProviderEmployees?.[0];
        const defaultCommission = item.defaultServiceCommission
            ? parseFloat(item.defaultServiceCommission)
            : 0;

        setServiceData({
            id: item.value,
            name: item.label,
            amount: item.serviceAmount || 0,
            count: 1,
            employeeId: defaultEmployee?.employeeId || '',
            employeeName: defaultEmployee?.employeeName || '',
            employeeCommission: defaultCommission,
        });
        setErrors(prev => ({ ...prev, service: '' }));
    };
    useEffect(() => {
        if (commissionOption === 'service' && serviceData.id) {
            const selectedService = services.find(s => s.value === serviceData.id);
            if (selectedService?.defaultServiceCommission) {
                const commissionValue = parseFloat(selectedService.defaultServiceCommission) || 0;
                setServiceData(prev => ({
                    ...prev,
                    employeeCommission: commissionValue
                }));
            }
        }
    }, [serviceData.id, services, commissionOption]);

    const handleEmployeeSelect = (item: any) => {
        // console.log("Selected employee item:", item); // Debug log

        // Find the full employee details from the employees array
        const selectedEmp = employees.find(emp => emp.value === item.value);
        // console.log("Full employee details:", selectedEmp); // Debug log

        if (selectedEmp) {
            setSelectedEmployee(selectedEmp);
            setServiceData(prev => ({
                ...prev,
                employeeId: item.value,
                employeeName: item.label,
                // Reset commission when changing employee
                employeeCommission: 0
            }));
            setErrors(prev => ({ ...prev, employee: '' }));
            setCommissionOption('');
            setCustomCommission('');
        }
    };

    const getCommissionOptions = () => {
        if (!selectedEmployee || !selectedEmployee.employeeType) return [];

        const employeeType = selectedEmployee.employeeType.toLowerCase();
        const salaryType = selectedEmployee.salaryDetails?.type?.toLowerCase() || '';

        // console.log("Getting options for:", {
        //     employeeType,
        //     salaryType,
        //     employee: selectedEmployee
        // });

        // For full-time employees with fixed salary (no commission)
        if (employeeType.includes('full') && salaryType.includes('fixed') && !salaryType.includes('commission')) {
            return [
                { label: 'Service Commission', value: 'service' },
                { label: 'Custom Commission', value: 'custom' },
                { label: 'None', value: 'none' }
            ];
        }
        // For full-time employees with commission
        else if (employeeType.includes('full') && salaryType.includes('commission')) {
            return [
                { label: 'Service Commission', value: 'service' },
                { label: 'Employee Commission', value: 'employee' },
                { label: 'Custom Commission', value: 'custom' },
                { label: 'None', value: 'none' }
            ];
        }
        // For freelance employees
        else if (employeeType.includes('free')) {
            return [
                { label: 'Service Commission', value: 'service' },
                { label: 'Employee Commission', value: 'employee' },
                { label: 'Custom Commission', value: 'custom' },
                { label: 'None', value: 'none' }
            ];
        }

        return [];
    };

    useEffect(() => {
        // console.log("Selected Employee Updated:", selectedEmployee);
    }, [selectedEmployee]);

    useEffect(() => {
        // console.log("Commission Options:", getCommissionOptions());
    }, [selectedEmployee]);

    useEffect(() => {
        // console.log("Current Commission Option:", commissionOption);
    }, [commissionOption]);

    // const handleCommissionOptionSelect = (option: string) => {
    //     setCommissionOption(option);

    //     let commissionValue = 0;
    //     if (option === 'employee' && selectedEmployee?.salaryDetails?.salaryType?.commissionSalary?.commissionValue) {
    //         commissionValue = typeof selectedEmployee.salaryDetails.salaryType.commissionSalary.commissionValue === 'string'
    //             ? parseFloat(selectedEmployee.salaryDetails.salaryType.commissionSalary.commissionValue) || 0
    //             : selectedEmployee.salaryDetails.salaryType.commissionSalary.commissionValue;
    //     } else if (option === 'custom') {
    //         commissionValue = parseFloat(customCommission) || 0;
    //     } else if (option === 'service' && serviceData.employeeCommission) {
    //         commissionValue = serviceData.employeeCommission;
    //     }

    //     setServiceData(prev => ({
    //         ...prev,
    //         employeeCommission: commissionValue
    //     }));
    // };


    const handleCommissionOptionSelect = (option: string) => {
        setCommissionOption(option);

        let commissionValue = 0;

        if (option === 'employee' && selectedEmployee?.salaryDetails?.salaryType?.commissionSalary?.commissionValue) {
            commissionValue = typeof selectedEmployee.salaryDetails.salaryType.commissionSalary.commissionValue === 'string'
                ? parseFloat(selectedEmployee.salaryDetails.salaryType.commissionSalary.commissionValue) || 0
                : selectedEmployee.salaryDetails.salaryType.commissionSalary.commissionValue;
        }
        else if (option === 'custom') {
            commissionValue = parseFloat(customCommission) || 0;
        }
        else if (option === 'service') {
            // Get the currently selected service to find its default commission
            const selectedService = services.find(s => s.value === serviceData.id);
            commissionValue = selectedService?.defaultServiceCommission
                ? parseFloat(selectedService.defaultServiceCommission)
                : 0;
        }

        setServiceData(prev => ({
            ...prev,
            employeeCommission: commissionValue
        }));
    };

    const handleCustomCommissionChange = (text: string) => {
        setCustomCommission(text);
        if (commissionOption === 'custom') {
            const commissionValue = parseFloat(text) || 0;
            setServiceData(prev => ({
                ...prev,
                employeeCommission: commissionValue
            }));
        }
    };

    const validateForm = () => {
        let isValid = true;
        const newErrors = {
            service: '',
            amount: '',
            count: '',
            employee: '',
            commission: ''
        };

        if (!serviceData.name) {
            newErrors.service = 'Please select a service';
            isValid = false;
        }

        if (!serviceData.amount || serviceData.amount <= 0) {
            newErrors.amount = 'Please enter a valid amount';
            isValid = false;
        }

        if (!serviceData.count || serviceData.count <= 0) {
            newErrors.count = 'Please enter a valid count';
            isValid = false;
        }

        if (!serviceData.employeeId) {
            newErrors.employee = 'Please select an employee';
            isValid = false;
        }

        if (serviceData.employeeCommission === undefined || serviceData.employeeCommission < 0 || serviceData.employeeCommission > 100) {
            newErrors.commission = 'Please enter valid commission (0-100%)';
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };

    const handleSubmit = () => {
        if (!validateForm()) return;

        onServiceAdd(serviceData);
        resetForm(); // Reset form after successful add
        onClose();
    };

    const handleCancel = () => {
        resetForm(); // Reset form when canceling
        onClose();
    };

    useEffect(() => {
        if (!visible) {
            resetForm();
        }
    }, [visible]);

    return (
        <>
            <Modal
                transparent
                animationType="slide"
                visible={visible}
                style={{
                    margin: 0,
                    marginHorizontal: responsiveWidth(3.5),
                    justifyContent: 'flex-end',
                    // height: responsiveHeight(80),
                    marginTop: responsiveHeight(10),
                }}
            >
                <KeyboardAvoidingView
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                    style={styles.modalOverlay}
                >
                    <View style={styles.modalContent}>
                        <LinearGradient
                            colors={['#E194D3', '#273186']}
                            start={{ x: 0.65, y: 0.95 }}
                            end={{ x: 0.41, y: 0.01 }}
                            locations={[0, 1]}
                            style={styles.headerGradient}
                        >

                            <Text style={styles.headerTitle}>Add Service Details</Text>
                        </LinearGradient>

                        <ScrollView
                            showsVerticalScrollIndicator={false}
                            contentContainerStyle={styles.scrollContent}
                        >
                            <View style={{
                                marginBottom: responsiveHeight(1)
                            }}>
                                <Text style={{
                                    color: '#666',
                                    fontSize: responsiveFontSize(1.6),
                                    fontWeight: '500',
                                    // marginLeft: responsiveWidth(2),
                                    marginTop: responsiveHeight(1),
                                    marginBottom: responsiveHeight(1),
                                }}>Service name *</Text>
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    {services.length === 0 ? (
                                        <View style={{
                                            backgroundColor: '#f5f5f5',
                                            borderRadius: responsiveWidth(3),
                                            paddingHorizontal: responsiveWidth(4),
                                            height: responsiveHeight(6),
                                            width: '100%',
                                            justifyContent: 'center',
                                            marginBottom: responsiveHeight(1),
                                        }}>
                                            <Text style={{
                                                color: '#888',
                                                fontSize: responsiveFontSize(1.7),
                                            }}>
                                                No services found
                                            </Text>
                                        </View>
                                    ) : (
                                        <View style={{ flexDirection: 'row', alignItems: 'center', width: '100%' }}>
                                            <View style={{ flex: 1 }}>
                                                <Dropdown
                                                    style={{
                                                        backgroundColor: '#f5f5f5',
                                                        borderRadius: responsiveWidth(3),
                                                        paddingHorizontal: responsiveWidth(4),
                                                        height: responsiveHeight(6),
                                                        marginBottom: responsiveHeight(1),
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
                                                        fontSize: responsiveFontSize(1.7),
                                                        paddingVertical: responsiveHeight(0.5),
                                                    }}
                                                    containerStyle={{
                                                        borderRadius: responsiveWidth(2),
                                                        marginHorizontal: responsiveWidth(0.5),
                                                        marginVertical: responsiveHeight(0.5),
                                                    }}
                                                    data={services}
                                                    maxHeight={300}
                                                    labelField="label"
                                                    valueField="value"
                                                    value={serviceData.id}
                                                    placeholder="Select service *"
                                                    onChange={handleServiceSelect}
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
                                                                paddingLeft: responsiveWidth(2),
                                                            }}>
                                                                {capitalizeFirstLetter(item.label)}
                                                            </Text>
                                                            {item.description && (
                                                                <Text style={{
                                                                    color: selected ? '#eee' : '#666',
                                                                    fontSize: responsiveFontSize(1.4),
                                                                    paddingLeft: responsiveWidth(2),
                                                                }}>
                                                                    {item.description}
                                                                </Text>
                                                            )}
                                                        </View>
                                                    )}
                                                />
                                            </View>
                                        </View>
                                    )}

                                </View>
                            </View>


                            {/* Rest of your form inputs */}
                            <View style={styles.inputGroup}>
                                <Text style={{
                                    color: '#666',
                                    fontSize: responsiveFontSize(1.6),
                                    fontWeight: '500',
                                    // marginLeft: responsiveWidth(2),
                                    marginTop: responsiveHeight(1),
                                    marginBottom: responsiveHeight(1),
                                }}>Service amount *</Text>
                                <TextInput
                                    // style={[styles.input, errors.amount ? styles.inputError : null]}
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
                                    placeholder="Enter amount *"
                                    placeholderTextColor="grey"
                                    keyboardType="numeric"
                                    value={serviceData.amount === 0 ? '' : serviceData.amount.toString()}
                                    onChangeText={(text) => {
                                        setServiceData({ ...serviceData, amount: parseFloat(text) || 0 });
                                        setErrors(prev => ({ ...prev, amount: '' }));
                                    }}
                                />
                                {errors.amount ? <Text style={styles.errorText}>{errors.amount}</Text> : null}
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={{
                                    color: '#666',
                                    fontSize: responsiveFontSize(1.6),
                                    fontWeight: '500',
                                    marginBottom: responsiveHeight(1),
                                }}>Service count *</Text>
                                <TextInput
                                    style={[styles.input, errors.count ? styles.inputError : null]}
                                    placeholder="Enter service count *"
                                    placeholderTextColor="grey"
                                    keyboardType="numeric"
                                    value={serviceData.count === 0 ? '' : serviceData.count.toString()}
                                    onChangeText={(text) => {
                                        setServiceData({ ...serviceData, count: parseInt(text) || 0 });
                                        setErrors(prev => ({ ...prev, count: '' }));
                                    }}
                                />
                                {errors.count ? <Text style={styles.errorText}>{errors.count}</Text> : null}
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={{
                                    color: '#666',
                                    fontSize: responsiveFontSize(1.6),
                                    fontWeight: '500',
                                    marginBottom: responsiveHeight(1),
                                }}>Select employee *</Text>
                                {/* <Dropdown
                                    style={{
                                        backgroundColor: '#f5f5f5',
                                        borderRadius: responsiveWidth(3),
                                        paddingHorizontal: responsiveWidth(4),
                                        height: responsiveHeight(6),
                                        marginBottom: responsiveHeight(1),
                                        borderWidth: 0,
                                    }}
                                    placeholderStyle={{
                                        color: '#888',
                                        fontSize: responsiveFontSize(1.7),
                                        paddingVertical: responsiveHeight(0.5),
                                    }}
                                    selectedTextStyle={{
                                        color: '#000',
                                        fontSize: responsiveFontSize(1.7),
                                        paddingVertical: responsiveHeight(0.5),
                                    }}
                                    itemTextStyle={{
                                        color: '#000',
                                        fontSize: responsiveFontSize(1.7),
                                        paddingVertical: responsiveHeight(0.5),
                                    }}
                                    inputSearchStyle={{ color: 'black', fontSize: responsiveFontSize(2), borderRadius: responsiveWidth(3) }}
                                    data={employees}
                                    maxHeight={180}
                                    labelField="label"
                                    valueField="value"
                                    placeholder="Select employee"
                                    searchPlaceholder="Search employee"
                                    value={serviceData.employeeId}
                                    onChange={handleEmployeeSelect}
                                    iconStyle={{
                                        tintColor: '#6643b5',
                                        // marginRight: responsiveWidth(15),
                                        marginLeft: responsiveWidth(8),
                                        backgroundColor: '#f5f5f5',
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
                                                paddingLeft: responsiveWidth(2),
                                            }}>
                                                {item.label}
                                            </Text>
                                            {item.employeeType && (
                                                <Text style={{
                                                    color: selected ? '#eee' : '#666',
                                                    fontSize: responsiveFontSize(1.4),
                                                    paddingLeft: responsiveWidth(2),
                                                }}>
                                                    {item.employeeType} • {item.salaryDetails?.type}
                                                </Text>
                                            )}
                                        </View>
                                    )}
                                />
                                {errors.employee ? <Text style={styles.errorText}>{errors.employee}</Text> : null} */}

                                <View style={[styles.inputGroup, { flexDirection: 'row', alignItems: 'center' }]}>
                                    <View style={{
                                        flex: 1
                                    }}>
                                        {employees.length === 0 ? (
                                            <View
                                                style={{
                                                    backgroundColor: '#f5f5f5',
                                                    borderRadius: responsiveWidth(3),
                                                    paddingHorizontal: responsiveWidth(4),
                                                    height: responsiveHeight(6),
                                                    justifyContent: 'center',
                                                    marginBottom: responsiveHeight(1),
                                                }}>
                                                <Text style={{
                                                    color: '#888',
                                                    fontSize: responsiveFontSize(1.7),
                                                }}>
                                                    No employees found
                                                </Text>
                                            </View>
                                        ) : (
                                            <Dropdown
                                                style={{
                                                    backgroundColor: '#f5f5f5',
                                                    borderRadius: responsiveWidth(3),
                                                    paddingHorizontal: responsiveWidth(4),
                                                    height: responsiveHeight(6),
                                                    marginBottom: responsiveHeight(1),
                                                    borderWidth: 0,
                                                }}
                                                placeholderStyle={{
                                                    color: '#888',
                                                    fontSize: responsiveFontSize(1.7),
                                                    paddingVertical: responsiveHeight(0.5),
                                                }}
                                                selectedTextStyle={{
                                                    color: '#000',
                                                    fontSize: responsiveFontSize(1.7),
                                                    paddingVertical: responsiveHeight(0.5),
                                                }}
                                                itemTextStyle={{
                                                    color: '#000',
                                                    fontSize: responsiveFontSize(1.7),
                                                    paddingVertical: responsiveHeight(0.5),
                                                }}
                                                inputSearchStyle={{ color: 'black', fontSize: responsiveFontSize(2), borderRadius: responsiveWidth(3) }}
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
                                                data={employees}
                                                maxHeight={180}
                                                labelField="label"
                                                valueField="value"
                                                placeholder="Select employee"
                                                searchPlaceholder="Search employee"
                                                value={serviceData.employeeId}
                                                onChange={handleEmployeeSelect}
                                                onFocus={fetchEmployees}
                                                iconStyle={{
                                                    tintColor: '#6643b5',
                                                    marginLeft: responsiveWidth(8),
                                                    backgroundColor: '#f5f5f5',
                                                    display: employees.length === 0 ? 'none' : undefined, // Hides icon if empty
                                                }}
                                                disable={employees.length === 0}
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
                                                            paddingLeft: responsiveWidth(2),
                                                        }}>
                                                            {item.label}
                                                        </Text>
                                                        {item.employeeType && (
                                                            <Text style={{
                                                                color: selected ? '#eee' : '#666',
                                                                fontSize: responsiveFontSize(1.4),
                                                                paddingLeft: responsiveWidth(2),
                                                            }}>
                                                                {item.employeeType} • {item.salaryDetails?.type}
                                                            </Text>
                                                        )}
                                                    </View>
                                                )}
                                            />
                                        )}
                                    </View>
                                    <TouchableOpacity
                                        onPress={() => setShowEmployeeFormModal(true)}
                                        style={{
                                            marginLeft: responsiveWidth(2),
                                            borderRadius: responsiveWidth(2),
                                            width: responsiveHeight(5.5),
                                            height: responsiveHeight(5.5),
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
                                            }}
                                        >
                                            <Text style={{ color: '#fff', fontSize: responsiveFontSize(2.5), fontWeight: 'bold' }}>+</Text>
                                        </LinearGradient>
                                    </TouchableOpacity>
                                </View>
                                {errors.employee ? <Text style={styles.errorText}>{errors.employee}</Text> : null}
                            </View>

                            {selectedEmployee && (
                                <View style={styles.inputGroup}>
                                    <Text style={{
                                        color: '#666',
                                        fontSize: responsiveFontSize(1.6),
                                        fontWeight: '500',
                                        marginTop: responsiveHeight(1),
                                        marginBottom: responsiveHeight(1),
                                    }}>
                                        Please select the commission you want to give:
                                    </Text>

                                    {selectedEmployee ? (
                                        <View>
                                            {getCommissionOptions().length > 0 ? (
                                                <>
                                                    {getCommissionOptions().map((option) => (
                                                        <TouchableOpacity
                                                            key={option.value}
                                                            style={styles.radioOption}
                                                            onPress={() => handleCommissionOptionSelect(option.value)}
                                                        >
                                                            <View style={styles.radioCircle}>
                                                                {commissionOption === option.value && <View style={styles.selectedRadio} />}
                                                            </View>
                                                            <Text style={styles.radioLabel}>{option.label}</Text>
                                                        </TouchableOpacity>
                                                    ))}

                                                    {commissionOption === 'custom' && (
                                                        // <View style={[styles.commissionInput, { marginLeft: responsiveWidth(6) }]}>
                                                        <View style={{ marginBottom: responsiveHeight(0) }}>
                                                            <Text style={{
                                                                color: '#666',
                                                                fontSize: responsiveFontSize(1.6),
                                                                fontWeight: '500',
                                                                marginTop: responsiveHeight(1),
                                                                marginBottom: responsiveHeight(1),
                                                            }}>Custom commission</Text>
                                                            <View
                                                                style={{
                                                                    flexDirection: 'row',
                                                                    alignItems: 'center',
                                                                    backgroundColor: '#f5f5f5',
                                                                    borderRadius: responsiveWidth(3),
                                                                    paddingHorizontal: responsiveWidth(4),
                                                                    height: responsiveHeight(6),
                                                                    marginBottom: responsiveHeight(1),
                                                                }}
                                                            >
                                                                <TextInput
                                                                    // style={[styles.commissionInputField, errors.commission ? styles.inputError : null]}
                                                                    style={{
                                                                        flex: 1,
                                                                        fontSize: responsiveFontSize(1.7),
                                                                        borderWidth: 0,
                                                                        color: '#000',
                                                                        fontWeight: '400',
                                                                    }}
                                                                    placeholder="Enter custom commission %"
                                                                    placeholderTextColor="grey"
                                                                    keyboardType="numeric"
                                                                    value={customCommission}
                                                                    onChangeText={handleCustomCommissionChange}
                                                                />
                                                                <Text style={styles.percentageSign}>%</Text>
                                                            </View>
                                                        </View>
                                                    )}

                                                    {/* {(commissionOption === 'employee' || commissionOption === 'service') && (
                                                        <Text style={styles.commissionValueText}>
                                                            {serviceData.employeeCommission}% commission will be applied
                                                        </Text>
                                                    )} */}

                                                    {(commissionOption === 'employee' || commissionOption === 'service') && (
                                                        <Text style={styles.commissionValueText}>
                                                            {serviceData.employeeCommission}% commission will be applied
                                                            {commissionOption === 'service' && ' (Default)'}
                                                            {commissionOption === 'employee' && ' (Default)'}
                                                        </Text>
                                                    )}
                                                </>
                                            ) : (
                                                <Text style={styles.selectEmployeeText}>
                                                    No commission options available for this employee
                                                </Text>
                                            )}
                                        </View>
                                    ) : (
                                        <Text style={styles.selectEmployeeText}>
                                            Please select an employee first to see commission options
                                        </Text>
                                    )}
                                </View>
                            )}

                        </ScrollView>

                        <View style={styles.buttonContainer}>
                            <TouchableOpacity
                                // style={[styles.button, styles.cancelButton]}
                                style={[
                                    {
                                        backgroundColor: '#fff',
                                        borderRadius: 10,
                                        borderWidth: 1.5,
                                        borderColor: '#E8E7E7',
                                        flex: 1,
                                        height: responsiveHeight(6),
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        // marginHorizontal: responsiveWidth(2),
                                        // marginRight: 6,
                                    },
                                ]}
                                // onPress={onClose}
                                onPress={handleCancel}
                            >
                                <Text style={styles.buttonText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                // style={[styles.button, styles.submitButtonGradient]}
                                style={{ flex: 1, height: responsiveHeight(6), borderRadius: 10, overflow: 'hidden', marginHorizontal: responsiveWidth(2), }}
                                onPress={handleSubmit}>
                                <LinearGradient
                                    colors={['#E194D3', '#273186']}
                                    start={{ x: 0.65, y: 0.95 }}
                                    end={{ x: 0.41, y: 0.01 }}
                                    locations={[0, 1]}
                                    style={styles.gradientButtonBg}
                                >
                                    <Text style={styles.buttonTextt}>Add</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>
                        <EmployeeFormModal
                            visible={showEmployeeFormModal}
                            setVisible={setShowEmployeeFormModal}
                            onClose={() => setShowEmployeeFormModal(false)}
                            onSubmit={async (newEmployee) => {
                                try {
                                    setShowEmployeeFormModal(false); // Close EmployeeFormModal after create
                                    setEmployees(prev => [...prev, newEmployee]); // Add new employee to list

                                    // Optionally, show a success message:
                                    Toast.show({
                                        type: 'success',
                                        text1: 'Employee created successfully',
                                        position: 'bottom',
                                    });
                                    await fetchEmployees();

                                } catch (error) {
                                    // Handle errors as needed
                                }
                            }}
                        />

                    </View>

                </KeyboardAvoidingView>
            </Modal>

            {/* Add Service Form Modal - Rendered outside the main modal */}
            <AddServiceFormModal
                isVisible={showAddServiceFormModal}
                onClose={() => setShowAddServiceFormModal(false)}
                onServiceAdded={handleNewServiceAdded}
                customerIds={customerId}
                salonId={salonId}
            />
        </>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
        alignItems: 'center',
    },
    modalContent: {
        backgroundColor: 'white',
        // borderRadius: 20,
        borderTopLeftRadius: responsiveWidth(5),
        borderTopRightRadius: responsiveWidth(5),
        padding: 0,
        width: '91.5%',
        maxHeight: '90%',
        marginTop: Platform.OS === 'ios' ? responsiveHeight(5) : responsiveHeight(10),
        overflow: 'hidden',
    },
    headerGradient: {
        borderTopLeftRadius: responsiveWidth(5),
        borderTopRightRadius: responsiveWidth(5),
        paddingVertical: responsiveHeight(3),
        alignItems: 'center',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    backButton: {
        marginLeft: 16,
        position: 'absolute',
        zIndex: 1,
    },
    headerContent: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        color: '#fff',
        fontSize: responsiveFontSize(2.5),
        fontWeight: '700',
    },
    scrollContent: {
        flexGrow: 1,
        paddingTop: responsiveHeight(2),
        paddingHorizontal: responsiveWidth(3.5),
        paddingBottom: 20,
    },
    modalTitle: {
        display: 'none',
    },
    inputGroup: {
        marginBottom: responsiveHeight(1),
    },
    label: {
        fontSize: 16,
        marginBottom: 8,
        color: '#333',
        fontWeight: '500',
    },
    input: {
        backgroundColor: '#f5f5f5',
        borderRadius: responsiveWidth(3),
        paddingHorizontal: responsiveWidth(4),
        height: responsiveHeight(6),
        marginBottom: responsiveHeight(1),
        fontSize: responsiveFontSize(1.7),
        borderWidth: 0,
        color: '#000',
        fontWeight: '400'
    },
    inputt: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        color: 'grey',
        width: '100%',
    },
    dropdown: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        padding: 12,

    },
    dropdownContainer: {

        borderRadius: 8,



    },
    placeholderStyle: {
        fontSize: 16,
        color: 'grey',


    },
    selectedTextStyle: {
        fontSize: 16,
        color: 'grey',
    },
    dropdownItemText: {
        color: 'grey',
        fontSize: 16,



    },
    commissionInput: {
        position: 'relative',
        width: '100%',
    },
    commissionInputField: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        padding: 12,
        paddingRight: 30, // Make space for the percentage sign
        fontSize: 16,
        color: 'grey',
        width: '100%',
    },
    percentageSign: {
        position: 'absolute',
        right: 12,
        top: '50%',
        transform: [{ translateY: -10 }],
        fontSize: 16,
        color: 'grey',
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: responsiveHeight(1),
        backgroundColor: '#fff',
        paddingVertical: responsiveHeight(1),
        marginHorizontal: responsiveWidth(3.5),
        gap: 2,
    },
    button: {
        flex: 1,
        height: 48,
        borderRadius: 8,
        overflow: 'hidden',
        marginHorizontal: 0,
    },
    cancelButton: {
        flex: 1,
        height: 48,
        borderRadius: 8,
        overflow: 'hidden',
        marginHorizontal: 0,
        backgroundColor: 'white',
        borderWidth: 1,
        borderColor: '#ddd',
        marginRight: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    submitButtonGradient: {
        borderRadius: 8,
        overflow: 'hidden',
        marginLeft: 0,
        padding: 0,
        flex: 1,
    },
    gradientButtonBg: {
        borderRadius: responsiveWidth(2),
        height: responsiveHeight(6),
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonText: {
        color: '#888282',
        fontWeight: '700',
        fontSize: responsiveFontSize(2)
    },
    buttonTextt: {
        color: '#fff',
        fontWeight: '700',
        fontSize: responsiveFontSize(2)
    },
    inputError: {
        borderColor: 'red',
        borderWidth: 1,
    },
    errorText: {
        color: 'red',
        fontSize: 12,
        marginTop: 5,
    },

    // Radio button
    radioOption: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: responsiveHeight(1),
    },
    radioCircle: {
        height: responsiveHeight(2),
        width: responsiveHeight(2),
        borderRadius: responsiveHeight(1.25),
        borderWidth: 1,
        borderColor: '#7E57C2',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: responsiveWidth(3),
    },
    selectedRadio: {
        height: responsiveHeight(1.2),
        width: responsiveHeight(1.2),
        borderRadius: responsiveHeight(0.75),
        backgroundColor: '#7E57C2',
    },
    radioLabel: {
        fontSize: responsiveFontSize(1.6),
        color: '#333',
    },
    commissionValueText: {
        fontSize: responsiveFontSize(1.5),
        color: '#666',
        marginTop: responsiveHeight(1),
        fontStyle: 'italic',
    },
    selectEmployeeText: {
        fontSize: responsiveFontSize(1.5),
        color: '#888',
        fontStyle: 'italic',
    },
});

export default AddServiceModal;
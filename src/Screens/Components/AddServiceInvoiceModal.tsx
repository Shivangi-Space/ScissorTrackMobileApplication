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

interface Service {
    id: string;
    name: string;
    amount: number;
    count: number;
    employeeId?: string;
    employeeName?: string;
    employeeCommission?: number;
}

interface AddServiceModalProps {
    visible: boolean;
    onClose: () => void;
    onServiceAdd: (service: Service) => void;
}

const AddServiceModal: React.FC<AddServiceModalProps> = ({ visible, onClose, onServiceAdd }) => {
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

    useEffect(() => {
        if (org) {
            setSalonId(org.salonId);
        }
    }, [org]);

    useEffect(() => {
        getCustomerIdFromLocalStorage();
    }, []);

    useEffect(() => {
        if (customerId && salonId) {
            fetchServices();
            fetchEmployees();
        }
    }, [customerId, salonId]);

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
                    label: service.serviceName,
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
                    value: employee.employeeId
                }));
                setEmployees(formattedEmployees);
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

    const handleNewServiceAdded = async (newService: any) => {
        try {
          // Close the add service form modal
          setShowAddServiceFormModal(false);
          
          // Refresh the services list
          await fetchServices();
          
          // Auto-select the newly added service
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
        } catch (error) {
          console.error('Error handling new service:', error);
        }
      };

    const handleServiceSelect = (item: any) => {
        const defaultEmployee = item.serviceProviderEmployees?.[0];

        setServiceData({
            id: item.value,
            name: item.label,
            amount: item.serviceAmount || 0,
            count: 1,
            employeeId: defaultEmployee?.employeeId || '',
            employeeName: defaultEmployee?.employeeName || '',
            employeeCommission: item.defaultServiceCommission ? parseFloat(item.defaultServiceCommission) : 0,
        });
        setErrors(prev => ({ ...prev, service: '' }));
    };

    const handleEmployeeSelect = (item: any) => {
        setServiceData(prev => ({
            ...prev,
            employeeId: item.value,
            employeeName: item.label
        }));
        setErrors(prev => ({ ...prev, employee: '' }));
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
        onClose();
    };

    return (
        <>
            <Modal
                transparent
                animationType="slide"
                visible={visible}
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
                            <View style={styles.header}>
                                <TouchableOpacity onPress={onClose} style={styles.backButton}>
                                    <MaterialIcons name="arrow-back" size={28} color="#fff" />
                                </TouchableOpacity>
                                <View style={styles.headerContent}>
                                    <Text style={styles.headerTitle}>Add Service</Text>
                                </View>
                            </View>
                        </LinearGradient>

                        <ScrollView
                            showsVerticalScrollIndicator={false}
                            contentContainerStyle={styles.scrollContent}
                        >
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                {services.length === 0 ? (
                                    <View style={{
                                        backgroundColor: '#f5f5f5',
                                        borderRadius: responsiveWidth(3),
                                        paddingHorizontal: responsiveWidth(4),
                                        height: responsiveHeight(6),
                                        width: '83%',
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
                                    <View style={{ flexDirection: 'row', alignItems: 'center', width: '83%' }}>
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
                                                            {item.label}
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

                                {/* ➕ Add Service Button */}
                                <TouchableOpacity
                                    onPress={() => {
                                        console.log("Add button pressed"); // Add this for debugging
                                        setShowAddServiceFormModal(true);
                                    }}
                                    style={{
                                        marginLeft: responsiveWidth(2),
                                        marginTop: responsiveHeight(-1),
                                        borderRadius: responsiveWidth(2),
                                        width: responsiveHeight(6),
                                        height: responsiveHeight(6),
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                    }}>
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

                            {/* Rest of your form inputs */}
                            <View style={styles.inputGroup}>
                                <TextInput
                                    style={[styles.input, errors.amount ? styles.inputError : null]}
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
                                <Dropdown
                                    style={[styles.dropdown, errors.employee ? styles.inputError : null]}
                                    placeholderStyle={styles.placeholderStyle}
                                    selectedTextStyle={styles.selectedTextStyle}
                                    itemTextStyle={styles.dropdownItemText}
                                    data={employees}
                                    maxHeight={300}
                                    labelField="label"
                                    valueField="value"
                                    placeholder="Select employee *"
                                    value={serviceData.employeeId}
                                    onChange={handleEmployeeSelect}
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
                                {errors.employee ? <Text style={styles.errorText}>{errors.employee}</Text> : null}
                            </View>

                            <View style={styles.inputGroup}>
                                <View style={styles.commissionInput}>
                                    <TextInput
                                        style={[styles.commissionInputField, errors.commission ? styles.inputError : null]}
                                        placeholder="Enter commission *"
                                        placeholderTextColor="grey"
                                        keyboardType="numeric"
                                        value={serviceData.employeeCommission === 0 ? '' : serviceData.employeeCommission?.toString()}
                                        onChangeText={(text) => {
                                            const commission = parseFloat(text) || 0;
                                            setServiceData({ ...serviceData, employeeCommission: commission });
                                            if (commission <= 100) {
                                                setErrors(prev => ({ ...prev, commission: '' }));
                                            } else {
                                                setErrors(prev => ({ ...prev, commission: 'Invalid percentage' }));
                                            }
                                        }}
                                    />
                                    <Text style={styles.percentageSign}>%</Text>
                                </View>
                                {errors.commission ? <Text style={styles.errorText}>{errors.commission}</Text> : null}
                            </View>

                            <View style={styles.buttonContainer}>
                                <TouchableOpacity
                                    style={[styles.button, styles.cancelButton]}
                                    onPress={onClose}
                                >
                                    <Text style={styles.buttonText}>Cancel</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.button, styles.submitButtonGradient]}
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
                        </ScrollView>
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
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 0,
        width: '90%',
        maxHeight: '90%',
        marginTop: Platform.OS === 'ios' ? responsiveHeight(5) : responsiveHeight(10),
        overflow: 'hidden',
    },
    headerGradient: {
        paddingTop: responsiveHeight(2),
        paddingBottom: responsiveHeight(3),
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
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
        fontSize: responsiveFontSize(2.2),
        fontWeight: 'bold',
        color: '#fff',
        paddingVertical: 8,
    },
    scrollContent: {
        flexGrow: 1,
        padding: 20,
        paddingBottom: 20,
    },
    modalTitle: {
        display: 'none',
    },
    inputGroup: {
        marginBottom: 20,
    },
    label: {
        fontSize: 16,
        marginBottom: 8,
        color: '#333',
        fontWeight: '500',
    },
    input: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        color: 'grey',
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
        marginTop: 24,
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
        marginRight: 8, // small gap between buttons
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
        flex: 1,
        height: 48,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 8,
        padding: 0,
    },
    buttonText: {
        color: 'grey',
        textAlign: 'center',
        fontSize: 16,
        fontWeight: '600',
        width: '100%',
    },
    buttonTextt: {
        color: 'white',
        textAlign: 'center',
        fontSize: 16,
        fontWeight: '600',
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
});

export default AddServiceModal;
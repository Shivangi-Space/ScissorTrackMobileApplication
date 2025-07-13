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

type Props = NativeStackScreenProps<RootStackParamList, 'AddingService'>;

interface Service {
  id: string;
  name: string;
  amount: number;
  count: number;
  employeeId?: string;
  employeeName?: string;
  employeeCommission?: number;
  avgProcessingTime: string;
  repetitionIntervalDays: string;
}

const AddingService: React.FC<Props> = ({ navigation, route }) => {
  const [serviceData, setServiceData] = useState<Service>({
    id: Date.now().toString(),
    name: '',
    amount: 0,
    count: 0,
    employeeId: '',
    employeeName: '',
    employeeCommission: 0,
    avgProcessingTime: '',
    repetitionIntervalDays: '',
  });

  const [services, setServices] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [org, setOrg]: any = useContext(AuthContext);
  const [customerId, setCustomerId] = useState<string | null>('');
  const [idSalon, setIdSalon] = useState<string | null>('');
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
      setIdSalon(org.salonId);
    }
  }, [org]);

  useEffect(() => {
    getSalonIdFromLocalStorage();
  }, []);

  useEffect(() => {
    if (customerId && idSalon) {
      fetchServices();
      fetchEmployees();
    }
  }, [customerId, idSalon]);

  const getSalonIdFromLocalStorage = async () => {
    try {
      const customerIdFromStorage = await AsyncStorage.getItem('customerId');
      const salonIdFromStorage = await AsyncStorage.getItem('salonId');
      setCustomerId(customerIdFromStorage);
      setIdSalon(salonIdFromStorage);
    } catch (err) {
      console.log(err);
    }
  };

  const fetchServices = async () => {
    try {
      setIsLoading(true);
      const response = await getAllServiceList(customerId, idSalon);
      if (response && response.data) {
        console.log('Raw services from backend:', response.data);
        const formattedServices = response.data.map((service: any) => ({
          label: service.serviceName,
          value: service.serviceId,
          serviceAmount: service.currentServiceAmount,
          avgProcessingTime: service.avgProcessingTime,
          repetitionIntervalDays: service.repetitionIntervalDays,
          defaultServiceCommission: service.defaultServiceCommission,
          categoryId: service.serviceCategoryId,
          categoryName: service.serviceCategoryName,
          serviceProviderEmployees: service.serviceProviderEmployees,
          customerId: service.customerId,
          salonId: service.salonId
        }));
        console.log('Formatted Services:', formattedServices);
        setServices(formattedServices);
      }
    } catch (error) {
      console.error('Error fetching services:', error);
      Toast.show({
        type: 'error',
        text1: 'Failed to fetch services',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      setIsLoading(true);
      const response = await getAllEmployeeList(customerId, idSalon);
      if (response && response.data) {
        const formattedEmployees = response.data.map((employee: any) => ({
          label: employee.employeeName,
          value: employee.employeeId
        }));
        console.log('Formatted Employees:', formattedEmployees);
        setEmployees(formattedEmployees);
      }
    } catch (error) {
      console.error('Error fetching employees:', error);
      Toast.show({
        type: 'error',
        text1: 'Failed to fetch employees',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleServiceSelect = (item: any) => {
    console.log('Selected item in handleServiceSelect:', item);
    const amountValue = 
      item.serviceAmount !== undefined && item.serviceAmount !== null
        ? Number(item.serviceAmount)
        : 0;
    console.log('Amount value being set:', amountValue);

    // Get the first employee as default, but don't set it if user has already selected one
    const defaultEmployee = item.serviceProviderEmployees && item.serviceProviderEmployees[0];
    
    setServiceData(prev => ({
      ...prev,
      name: item.label,
      id: item.value,
      amount: amountValue,
      count: 1,
      employeeCommission: item.defaultServiceCommission ? parseFloat(item.defaultServiceCommission) : 0,
      avgProcessingTime: item.avgProcessingTime || '',
      repetitionIntervalDays: item.repetitionIntervalDays ? item.repetitionIntervalDays.toString() : '',
      categoryId: item.categoryId || '',
      categoryName: item.categoryName || '',
      serviceProviderEmployees: item.serviceProviderEmployees || [],
      customerId: item.customerId || '',
      salonId: item.salonId || '',
      // Only set default employee if no employee is currently selected
      employeeId: prev.employeeId || (defaultEmployee?.employeeId || ''),
      employeeName: prev.employeeName || (defaultEmployee?.employeeName || ''),
    }));
    setErrors(prev => ({ ...prev, service: '' }));
  };

  const handleEmployeeSelect = (item: any) => {
    console.log('Selected Employee:', item);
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

    if (!serviceData.amount) {
      newErrors.amount = 'Please enter an amount';
      isValid = false;
    }

    if (!serviceData.count) {
      newErrors.count = 'Please enter a count';
      isValid = false;
    }

    if (!serviceData.employeeId) {
      newErrors.employee = 'Please select an employee';
      isValid = false;
    }

    if (!serviceData.employeeCommission) {
      newErrors.commission = 'Please enter commission percentage';
      isValid = false;
    } else if (serviceData.employeeCommission > 100) {
      newErrors.commission = 'Invalid percentage';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = () => {
    if (!validateForm()) {
      return;
    }

    // Calculate total
    const total = serviceData.amount * serviceData.count;

    // Call the onServiceAdd callback with the service data
    if (route.params?.onServiceAdd) {
      route.params.onServiceAdd({
        id: serviceData.id,
        name: serviceData.name,
        amount: serviceData.amount,
        count: serviceData.count,
        employeeId: serviceData.employeeId,
        employeeName: serviceData.employeeName,
        employeeCommission: serviceData.employeeCommission
      });
    }

    // Navigate back
    navigation.goBack();
  };

  return (
    <Modal
      transparent
      animationType="slide"
      visible={true}
      onRequestClose={() => navigation.goBack()}
    >
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.modalOverlay}
      >
        <View style={styles.modalContent}>
          <LinearGradient
            colors={['#E194D3', '#273186']}
            start={{x: 0.65, y: 0.95}}
            end={{x: 0.41, y: 0.01}}
            locations={[0, 1]}
            style={styles.headerGradient}
          >
            <View style={styles.header}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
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
            <View style={styles.inputGroup}>
              <Dropdown
                style={[styles.dropdown, errors.service ? styles.inputError : null]}
                placeholderStyle={styles.placeholderStyle}
                selectedTextStyle={styles.selectedTextStyle}
                itemTextStyle={styles.dropdownItemText}
                data={services}
                maxHeight={300}
                labelField="label"
                valueField="value"
                placeholder="Select service *"
                value={serviceData.id}
                onChange={handleServiceSelect}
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
              {errors.service ? <Text style={styles.errorText}>{errors.service}</Text> : null}
            </View>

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
                onPress={() => navigation.goBack()}>
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.submitButtonGradient]}
                onPress={handleSubmit}>
                <LinearGradient
                  colors={['#E194D3', '#273186']}
                  start={{x: 0.65, y: 0.95}}
                  end={{x: 0.41, y: 0.01}}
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
    flex:1,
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

export default AddingService;
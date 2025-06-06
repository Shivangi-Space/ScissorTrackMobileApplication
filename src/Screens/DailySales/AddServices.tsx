import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { responsiveHeight, responsiveWidth, responsiveFontSize } from 'react-native-responsive-dimensions';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { getAllEmployeeList } from '../../Store/Api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';

interface Props {
  status?: boolean;
  setStatus?: (status: boolean) => void;
  onServiceSelect?: (service: Service, employee: Employee | null) => void;
}

interface Service {
  id: string;
  name: string;
  price: number;
  employees?: string[]; // Array of employee IDs who can perform this service
}

interface Employee {
  employeeId: string;
  employeeName: string;
  employeePhoneNumber: string;
  employeeEmail: string;
  employeeGender: string;
  employeeStatus: string;
  employeeCommission?: number;
}

const AddServices: React.FC<Props> = ({ status, setStatus, onServiceSelect }) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isEmployeeDropdownOpen, setIsEmployeeDropdownOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [filteredEmployees, setFilteredEmployees] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [customerId, setCustomerId] = useState<string>('');
  const [salonId, setSalonId] = useState<string>('');

  // Example services - replace with your actual services data
  const services: Service[] = [
    { 
      id: '1', 
      name: 'Haircut', 
      price: 300,
      employees: ['emp1', 'emp2'] // Example employee IDs
    },
    { 
      id: '2', 
      name: 'Hair Color', 
      price: 1200,
      employees: ['emp1', 'emp3']
    },
    { 
      id: '3', 
      name: 'Facial', 
      price: 800,
      employees: ['emp2', 'emp3']
    },
    { 
      id: '4', 
      name: 'Manicure', 
      price: 500,
      employees: ['emp1', 'emp2', 'emp3']
    },
  ];

  useEffect(() => {
    fetchCustomerAndSalonId();
  }, []);

  useEffect(() => {
    if (customerId && salonId) {
      fetchEmployees();
    }
  }, [customerId, salonId]);

  useEffect(() => {
    if (selectedService) {
      // Filter employees based on selected service
      const serviceEmployees = employees.filter(emp => 
        selectedService.employees?.includes(emp.employeeId)
      );
      setFilteredEmployees(serviceEmployees);
      
      // If current selected employee is not in filtered list, clear selection
      if (selectedEmployee && !serviceEmployees.find(emp => emp.employeeId === selectedEmployee.employeeId)) {
        setSelectedEmployee(null);
      }
    } else {
      setFilteredEmployees([]);
      setSelectedEmployee(null);
    }
  }, [selectedService, employees]);

  const fetchCustomerAndSalonId = async () => {
    try {
      const storedCustomerId = await AsyncStorage.getItem('customerId');
      const storedSalonId = await AsyncStorage.getItem('salonId');
      if (storedCustomerId && storedSalonId) {
        setCustomerId(storedCustomerId);
        setSalonId(storedSalonId);
      }
    } catch (error) {
      console.error('Error fetching customer and salon IDs:', error);
    }
  };

  const fetchEmployees = async () => {
    try {
      setIsLoading(true);
      const response = await getAllEmployeeList(customerId, salonId);
      if (response?.data) {
        const activeEmployees = response.data.filter(
          (emp: Employee) => emp.employeeStatus === 'active'
        );
        setEmployees(activeEmployees);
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

  const handleServiceSelect = (service: Service) => {
    setSelectedService(service);
    setIsDropdownOpen(false);
    // Clear employee selection when service changes
    setSelectedEmployee(null);
    if (onServiceSelect) {
      onServiceSelect(service, null);
    }
  };

  const handleEmployeeSelect = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsEmployeeDropdownOpen(false);
    if (onServiceSelect && selectedService) {
      onServiceSelect(selectedService, employee);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Select Service</Text>
      
      <TouchableOpacity 
        style={styles.dropdownHeader}
        onPress={() => setIsDropdownOpen(!isDropdownOpen)}
      >
        <Text style={styles.dropdownHeaderText}>
          {selectedService ? selectedService.name : 'Choose a service'}
        </Text>
        <Icon 
          name={isDropdownOpen ? 'keyboard-arrow-up' : 'keyboard-arrow-down'} 
          size={24} 
          color="#666"
        />
      </TouchableOpacity>

      {isDropdownOpen && (
        <View style={styles.dropdownList}>
          <ScrollView style={styles.scrollView}>
            {services.map((service) => (
              <TouchableOpacity
                key={service.id}
                style={styles.dropdownItem}
                onPress={() => handleServiceSelect(service)}
              >
                <Text style={styles.dropdownItemText}>{service.name}</Text>
                <Text style={styles.dropdownItemPrice}>₹{service.price}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {selectedService && (
        <>
          <Text style={[styles.label, { marginTop: 16 }]}>Select Employee</Text>
          
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color="#666" />
              <Text style={styles.loadingText}>Loading employees...</Text>
            </View>
          ) : (
            <>
              <TouchableOpacity 
                style={styles.dropdownHeader}
                onPress={() => setIsEmployeeDropdownOpen(!isEmployeeDropdownOpen)}
                disabled={filteredEmployees.length === 0}
              >
                <Text style={[
                  styles.dropdownHeaderText,
                  filteredEmployees.length === 0 && styles.disabledText
                ]}>
                  {selectedEmployee ? selectedEmployee.employeeName : 'Choose an employee'}
                </Text>
                <Icon 
                  name={isEmployeeDropdownOpen ? 'keyboard-arrow-up' : 'keyboard-arrow-down'} 
                  size={24} 
                  color={filteredEmployees.length === 0 ? '#999' : '#666'}
                />
              </TouchableOpacity>

              {isEmployeeDropdownOpen && filteredEmployees.length > 0 && (
                <View style={styles.dropdownList}>
                  <ScrollView style={styles.scrollView}>
                    {filteredEmployees.map((employee) => (
                      <TouchableOpacity
                        key={employee.employeeId}
                        style={styles.dropdownItem}
                        onPress={() => handleEmployeeSelect(employee)}
                      >
                        <Text style={styles.dropdownItemText}>{employee.employeeName}</Text>
                        <Text style={styles.dropdownItemPrice}>
                          {employee.employeeCommission ? `${employee.employeeCommission}%` : 'N/A'}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}

              {filteredEmployees.length === 0 && (
                <Text style={styles.noEmployeesText}>
                  No employees available for this service
                </Text>
              )}
            </>
          )}
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#FFFFFF',
  },
  label: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  dropdownHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    marginBottom: 8,
  },
  dropdownHeaderText: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
  },
  disabledText: {
    color: '#999',
  },
  dropdownList: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    maxHeight: responsiveHeight(30),
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  scrollView: {
    maxHeight: responsiveHeight(30),
  },
  dropdownItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  dropdownItemText: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
  },
  dropdownItemPrice: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
    fontWeight: '500',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
  },
  loadingText: {
    marginLeft: 8,
    fontSize: responsiveFontSize(1.6),
    color: '#666',
  },
  noEmployeesText: {
    fontSize: responsiveFontSize(1.6),
    color: '#999',
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 8,
  },
});

export default AddServices;

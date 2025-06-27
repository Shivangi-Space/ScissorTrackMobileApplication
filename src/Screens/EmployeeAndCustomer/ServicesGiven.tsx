import React, { useContext, useEffect, useState } from 'react';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Image, TouchableOpacity, ActivityIndicator, Platform } from 'react-native';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import { TextInput } from 'react-native-gesture-handler';
import { getSingleEmployee } from '../../Store/Api'; // Assuming getSingleEmployee might contain services data
import { AuthContext } from '../Context/authContext'; // Import AuthContext
import { RootStackParamList } from '../../Navigation/AuthStack'; // Adjust import path if needed
import LinearGradient from 'react-native-linear-gradient';

type ServicesGivenRouteProp = RouteProp<RootStackParamList, 'ServicesGiven'>; // Define route prop type if needed in AuthStack

interface Service {
  id: string;
  serviceName: string;
  avgProcessingTime: string;
  amount: string;
}

const ServicesGiven = () => {
  const navigation = useNavigation();
  const route = useRoute<ServicesGivenRouteProp>(); // Use the defined route prop type
  const { employeeId } = route.params; // Get employeeId from route params
  const [org]: any = useContext(AuthContext); // Get customerId and salonId from context

  const [searchText, setSearchText] = useState('');
  const [services, setServices] = useState<Service[]>([]);
  const [filteredServices, setFilteredServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [employeeName, setEmployeeName] = useState(''); // Optional: Store employee name for context

  useEffect(() => {
    const fetchEmployeeServices = async () => {
      // Ensure required IDs are available
      if (!org?.customerId || !org?.salonId || !employeeId) {
        console.error('Missing required IDs:', {
          customerId: org?.customerId,
          salonId: org?.salonId,
          employeeId: employeeId,
        });
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const response = await getSingleEmployee(
          org.customerId,
          org.salonId,
          employeeId
        );
        // Log the full response using JSON.stringify to see nested objects
        console.log('Single Employee API Response (Full):', JSON.stringify(response, null, 2));

        if (response.data) {
          setEmployeeName(response.data.employeeName || 'Employee'); // Store employee name

          // *** MODIFIED LOGIC TO ACCESS COMMISSION SERVICES ***
          // Access the services array from the correct nested path
          const commissionServices = response.data?.employeeSalaryDetails?.salaryType?.commissionSalary?.services;

          if (commissionServices && Array.isArray(commissionServices)) {
            // Filter out services with empty serviceId if necessary
            const validCommissionServices = commissionServices.filter(service => service.serviceId);

            // Process the commission services
            const uniqueServicesMap = new Map();
            validCommissionServices.forEach((service: any) => { // Iterate over the valid services
              if (!uniqueServicesMap.has(service.serviceId)) {
                uniqueServicesMap.set(service.serviceId, {
                  id: service.serviceId, // Use the actual serviceId
                  avgProcessingTime: '-- min', // Placeholder or fetch separately
                  amount: `Comm: ${service.commissionValue}%`, // Example: Display commission info
                  serviceName: service.serviceName || 'Unnamed Service', // Use serviceName from commission data
                  targetValue: service.targetValue // *** Ensure targetValue is added here ***
                });
              }
            });

            const serviceData = Array.from(uniqueServicesMap.values());
            serviceData.sort((a, b) => (a.serviceName || '').localeCompare(b.serviceName || '')); // Added null check for safety

            console.log('Formatted Commission Service Data for Employee:', serviceData);
            setServices(serviceData);
            setFilteredServices(serviceData);
          } else {
            // Handle case where commission services array is missing or not an array
            console.log('No commission services data found for this employee in the response.');
            setServices([]);
            setFilteredServices([]);
          }
        } else {
           console.log('No data received for this employee.');
           setServices([]);
           setFilteredServices([]);
        }
      } catch (error) {
        console.error('Error fetching employee services data:', error);
        setServices([]);
        setFilteredServices([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchEmployeeServices();
  }, [org?.customerId, org?.salonId, employeeId]);

  const handleSearch = (text: string) => {
    setSearchText(text);
    const filtered = services.filter((service: any) => {
      const serviceNameMatch = service.serviceName &&
        service.serviceName.toLowerCase().includes(text.toLowerCase());
      const amountMatch = service.amount &&
        service.amount.toLowerCase().includes(text.toLowerCase());
      return serviceNameMatch || amountMatch;
    });
    setFilteredServices(filtered);
  };

  if (isLoading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#273186" />
        <Text style={styles.loadingText}>Loading Services...</Text>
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
              style={styles.backIcon}
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Services Given</Text>
        </View>
      </LinearGradient>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Image
            source={require('../../assets/Icons/search-icon.png')}
            style={styles.searchIcon}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search services..."
            placeholderTextColor="#7A92A5"
            onChangeText={handleSearch}
            value={searchText}
          />
        </View>
      </View>

      {/* Services List */}
      <FlatList
        data={filteredServices}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={() => (
          <View style={styles.emptyListContainer}>
            <Text style={styles.emptyListText}>
              No services recorded for this employee.
            </Text>
          </View>
        )}
        renderItem={({ item }) => (
          <View style={styles.serviceCard}>
            <View style={styles.serviceInfo}>
              <Text style={styles.serviceName}>
                {item.serviceName.charAt(0).toUpperCase() + item.serviceName.slice(1)}
              </Text>
              <View style={styles.discountBadge}>
                {/* <Text style={styles.discountText}>30% off</Text> */}
                <Text style={styles.amount}>{item.amount}</Text>
              </View>
            </View>
          </View>
        )}
      />
    </View>
  );
};

// Styles adapted from ServiceTaken.tsx - minor adjustments might be needed
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F8',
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
  backIcon: {
    height: responsiveHeight(4),
    width: responsiveHeight(4),
   
  },
  headerTitle: {
    color: '#fff',
    fontSize: responsiveFontSize(2.5),
    fontWeight: '600',
    marginLeft: responsiveWidth(5),
  },
  searchContainer: {
    paddingHorizontal: responsiveWidth(4),
    marginTop: responsiveHeight(2),
    marginBottom: responsiveHeight(2),
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: responsiveWidth(4),
    height: responsiveHeight(6),
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  searchIcon: {
    width: responsiveWidth(5),
    height: responsiveWidth(5),
    tintColor: '#7A92A5',
    marginRight: responsiveWidth(3),
  },
  searchInput: {
    flex: 1,
    color: '#1A1A1A',
    fontSize: responsiveFontSize(1.6),
  },
  listContainer: {
    paddingHorizontal: responsiveWidth(4),
    paddingTop: responsiveHeight(1),
  },
  serviceCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: responsiveWidth(4),
    marginBottom: responsiveHeight(2),
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  serviceInfo: {
    // flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  serviceName: {
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
    color: '#1A1A1A',
    // marginBottom: responsiveHeight(1),
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeIcon: {
    width: responsiveWidth(4),
    height: responsiveWidth(4),
    tintColor: '#6643B5',
    marginRight: responsiveWidth(2),
  },
  serviceTime: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: responsiveHeight(1),
  },
  amount: {
    fontSize: responsiveFontSize(1.2),
    fontWeight: '600',
    color: '#1A1A1A',
    marginRight: responsiveWidth(2),
  },
  discountBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: responsiveWidth(2),
    paddingVertical: responsiveHeight(0.5),
    borderRadius: 12,
  },
  discountText: {
    fontSize: responsiveFontSize(1.4),
    color: '#4CAF50',
    fontWeight: '500',
  },
  emptyListContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: responsiveHeight(10),
  },
  emptyListText: {
    fontSize: responsiveFontSize(1.8),
    color: '#666',
    textAlign: 'center',
    alignContent: 'center',
    marginTop: responsiveHeight(20),
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  loadingText: {
    marginTop: responsiveHeight(2),
    fontSize: responsiveFontSize(1.8),
    color: '#273186',
  },
});

export default ServicesGiven;
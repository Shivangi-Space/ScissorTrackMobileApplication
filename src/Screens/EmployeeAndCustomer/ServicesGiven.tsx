import React, { useContext, useEffect, useState } from 'react';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Image, TouchableOpacity, ActivityIndicator } from 'react-native';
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

type ServicesGivenRouteProp = RouteProp<RootStackParamList, 'ServicesGiven'>; // Define route prop type if needed in AuthStack

const ServicesGiven = () => {
  const navigation = useNavigation();
  const route = useRoute<ServicesGivenRouteProp>(); // Use the defined route prop type
  const { employeeId } = route.params; // Get employeeId from route params
  const [org]: any = useContext(AuthContext); // Get customerId and salonId from context

  const [searchText, setSearchText] = useState('');
  const [services, setServices] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);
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
        // Fetch employee data - assuming this might contain services given
        // You might need a different API endpoint specifically for services given by an employee
        const response = await getSingleEmployee(
          org.customerId,
          org.salonId,
          employeeId
        );
        console.log('Single Employee API Response for Services:', response);

        if (response.data) {
          setEmployeeName(response.data.employeeName || 'Employee'); // Store employee name

          // *** Assumption: Check if response.data contains a 'services' array ***
          // Adjust this logic based on the actual API response structure for employee services
          if (response.data?.services && Array.isArray(response.data.services)) {
            // Process services similar to ServiceTaken.tsx
            const uniqueServicesMap = new Map();
            response.data.services.forEach((service: any) => {
              if (!uniqueServicesMap.has(service.serviceId)) {
                uniqueServicesMap.set(service.serviceId, {
                  id: service.serviceId || String(Math.random()),
                  // Assuming similar fields exist for employee services
                  avgProcessingTime: service.avgProcessingTime || '-- min',
                  amount: service.serviceAmount ? `₹ ${service.serviceAmount}` : '₹ 0',
                  serviceName: service.serviceName || 'Unknown Service'
                });
              }
            });

            const serviceData = Array.from(uniqueServicesMap.values());
            serviceData.sort((a, b) => a.serviceName.localeCompare(b.serviceName));

            console.log('Formatted Unique Service Data for Employee:', serviceData);
            setServices(serviceData);
            setFilteredServices(serviceData);
          } else {
            // Handle case where services array is missing or not an array
            console.log('No services data found for this employee in the response.');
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
  }, [org?.customerId, org?.salonId, employeeId]); // Dependencies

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
        <ActivityIndicator size="large" color="#884EA0" />
        <Text style={styles.loadingText}>Loading Services...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}>
          <Image
            source={require('../../assets/Icons/arrowleft.png')}
            style={{
              height: responsiveHeight(4),
              width: responsiveWidth(8),
            }}
          />
        </TouchableOpacity>
        {/* Updated Title */}
        <Text style={styles.title}>Services Given</Text>
      </View>
      <View
        style={{
          top: responsiveHeight(1),
          height: responsiveHeight(9),
          marginBottom: 30,
        }}>
        <View style={styles.FirstFlex}>
          <View style={styles.searchInput}>
            <Image
              source={require('../../assets/Icons/search-icon.png')}
              style={styles.searchImg}
            />
            <TextInput
              style={styles.textInput}
              placeholder="Search Services" // Updated placeholder
              placeholderTextColor={'grey'}
              onChangeText={handleSearch}
              value={searchText}
            />
          </View>
        </View>
      </View>

      <FlatList
        data={filteredServices}
        keyExtractor={item => item.id}
        style={{
          marginTop: responsiveHeight(-6),
          paddingHorizontal: responsiveWidth(5),
        }}
        ListEmptyComponent={() => (
          <View style={styles.emptyListContainer}>
            <Text style={styles.emptyListText}>
              {/* Updated Empty List Text */}
              No services recorded for this employee.
            </Text>
          </View>
        )}
        renderItem={({ item }) => (
          // Removed TouchableOpacity wrapper if list items are not meant to be interactive
          <View style={styles.listItem}>
            <View style={styles.itemContent}>
              <View style={styles.textContainer}>
                {/* Display Service Name and Time */}
                <Text style={styles.serviceName}>{item?.serviceName.charAt(0).toUpperCase() + item?.serviceName.slice(1)}</Text>
                <Text style={styles.serviceTime}>{item.avgProcessingTime}</Text>
              </View>
            </View>
            <View style={styles.amountContainer}>
              {/* Display Amount */}
              <Text style={styles.amount}>{item.amount}</Text>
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
    width: responsiveWidth(100),
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: responsiveHeight(2), // Adjusted padding
    paddingBottom: responsiveHeight(2), // Adjusted padding
    paddingHorizontal: responsiveWidth(4), // Added horizontal padding
    // Removed fixed marginVertical
    width: responsiveWidth(100),
    backgroundColor: '#fff', // Ensure header background
  },
  backButton: {
    // Removed marginHorizontal, padding handles spacing
  },
  title: {
    fontSize: responsiveFontSize(2.5), // Slightly larger title
    fontWeight: 'bold',
    color: '#6C33A3',
    textAlign: 'center', // Center title
    flex: 1, // Allow title to take remaining space
    marginLeft: -responsiveWidth(8), // Adjust for back button width to truly center
  },
  FirstFlex: {
    // Styles for the search bar container
    paddingHorizontal: responsiveWidth(5), // Consistent padding
  },
  searchInput: {
    flexDirection: 'row',
    alignItems: 'center',
    height: responsiveHeight(5.5), // Slightly taller search bar
    width: '100%', // Full width within padding
    borderRadius: responsiveWidth(2),
    backgroundColor: '#F5F5F5',
    paddingHorizontal: responsiveWidth(3),
    // Removed marginHorizontal, marginTop, elevation etc.
  },
  searchImg: {
    height: 18,
    width: 18,
    marginRight: responsiveWidth(3), // Space between icon and text input
  },
  textInput: {
    flex: 1, // Take remaining space
    height: '100%', // Fill height
    color: 'black',
    fontSize: responsiveFontSize(1.8), // Adjust font size
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 10,
    fontSize: responsiveFontSize(2),
    color: '#884EA0',
  },
  emptyListContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: responsiveHeight(20), // Adjust spacing
    paddingHorizontal: responsiveWidth(5),
  },
  emptyListText: {
    fontSize: responsiveFontSize(2),
    color: '#666',
    textAlign: 'center',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: responsiveHeight(2), // Vertical padding
    borderBottomWidth: 1,
    borderBottomColor: '#eee', // Lighter border color
  },
  itemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  textContainer: {
    // Removed marginLeft
  },
  serviceName: { // Renamed from clientName
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
    color: '#000',
  },
  serviceTime: { // Renamed from clientdate
    fontSize: responsiveFontSize(1.5),
    color: '#666',
    marginTop: 2, // Add slight spacing
  },
  amountContainer: {
    // Styles for the amount part
  },
  amount: {
    fontWeight: 'bold',
    color: '#000',
    fontSize: responsiveFontSize(1.8), // Consistent font size
  },
});

export default ServicesGiven;
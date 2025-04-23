import React, {useState, useEffect, useContext} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Image,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import {
    responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import {useNavigation, useRoute} from '@react-navigation/native';
import {getSingleEmployee} from '../../Store/Api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {AuthContext} from '../Context/authContext';

const EmployeeSpecializedServices = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {org} = useContext(AuthContext);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [services, setServices] = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [salonId, setSalonId] = useState('');
  const employeeId = route.params?.employeeId;
  const [originalServices, setOriginalServices] = useState([]);

  const handleSearch = (text: string) => {
    setSearchQuery(text);
    if (!text.trim()) {
      setServices(originalServices);
      return;
    }
  
    const searchText = text.toLowerCase();
    const filteredServices = services.filter(service => 
      service.serviceName.toLowerCase().includes(searchText) ||
      service.commission.toString().includes(searchText) ||
      (service.target && service.target.toString().includes(searchText))
    );
    setServices(filteredServices);
  };

  const clearSearch = () => {
    setSearchQuery('');
    setServices(originalServices);
  };
  

  useEffect(() => {
    if (customerId && salonId && employeeId) {
      fetchEmployeeServices();
    }
  }, [customerId, salonId, employeeId]);

  const fetchEmployeeServices = async () => {
    try {
      setLoading(true);
      // ... existing validation code ...
  
      const response = await getSingleEmployee(customerId, salonId, employeeId);
      
      if (response?.data?.employeeSalaryDetails?.salaryType?.commissionSalary?.services) {
        const commissionServices = response.data.employeeSalaryDetails.salaryType.commissionSalary.services;
        const validServices = commissionServices.filter(service => service.serviceName);
        
        const formattedServices = validServices.map(service => ({
          id: service.serviceId || String(Math.random()),
          serviceName: service.serviceName,
          commission: service.commissionValue || '0',
          target: service.targetValue || null,
        }));
  
        setOriginalServices(formattedServices); // Store original services
        setServices(formattedServices);
      } else {
        console.error('No commission services found in response');
        setServices([]);
        setOriginalServices([]);
      }
    } catch (error) {
      console.error('Error fetching employee services:', error);
      setServices([]);
      setOriginalServices([]);
    } finally {
      setLoading(false);
    }
  };

  const getSalonIdFromLocalStorage = async () => {
    try {
      const customerIdw = await AsyncStorage.getItem('customerId');
      const salonIds = await AsyncStorage.getItem('salonId');

      setSalonId(salonIds);
      setCustomerId(customerIdw);
    } catch (err) {
      console.error('Error fetching from AsyncStorage:', err);
    }
  };
  useEffect(() => {
    getSalonIdFromLocalStorage();
  }, []);

  const renderItem = ({item}) => (
    <View style={styles.serviceItem}>
      <View style={styles.serviceLeftContent}>
        <Text style={styles.serviceName}>{item.serviceName}</Text>
        <Text style={styles.commissionText}>Commission: {item.commission}%</Text>
        {item.target && (
          <Text style={styles.targetText}>Target: ₹ {item.target}</Text>
        )}
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#7D3C98" />
        <Text style={styles.loadingText}>Loading Specialized services...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View
        style={{
          top: responsiveHeight(4),
          height: responsiveHeight(8),
        }}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}>
            <Image
              source={require('../../assets/Icons/backIcon.png')}
              style={{width: 28, height: 28}}
            />
          </TouchableOpacity>
          <Text style={styles.title}>Specialized Services</Text>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.FirstFlex}>
      <View style={styles.searchInput}>
  <Image
    source={require('../../assets/Icons/search-icon.png')}
    style={styles.searchImg}
  />
  <TextInput
    style={styles.textSearchInput}
    placeholder="Search by name, commission or target"
    placeholderTextColor={'grey'}
    onChangeText={handleSearch}
    value={searchQuery}
  />
  {searchQuery.length > 0 && (
    <TouchableOpacity onPress={clearSearch} style={styles.clearButton}>
      <Text style={styles.clearButtonText}>×</Text>
    </TouchableOpacity>
  )}
</View>
      </View>

      {/* Services List */}
      <FlatList
        data={services}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContainer}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 50,
    // justifyContent: 'space-between', // Space out the button and text
    width: '100%', // Ensure the header takes up full width
  },
  backButton: {
    marginLeft: -30,
    marginRight: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    // paddingHorizontal: responsiveWidth(23),
    textAlign: 'center',
    marginLeft: responsiveWidth(7),
    // backgroundColor: 'yellow',
    color: '#8A2BE2',
  },
  searchInput: {
    height: responsiveHeight(5), // Keep the height as is
    width: '90%', // Adjust width to make it centered and occupy more space
    borderRadius: responsiveWidth(2), // Keep rounded corners
    marginHorizontal: '5%', // Center horizontally with margin on both sides
    color: 'black', // Change text color to black for better readability
    backgroundColor: '#F5F5F5', // Light gray background
    borderWidth: 1, // Add a subtle border
    borderColor: '#F5F5F5', // Light gray border for a minimal look
    paddingHorizontal: responsiveWidth(1), // Add horizontal padding for text
    marginTop: 25, // Remove the top margin to align with the header
    elevation: 0, // Remove elevation for no shadow
    shadowOpacity: 0, // Disable shadow opacity
    shadowRadius: 0, // Remove shadow radius
    shadowOffset: {width: 0, height: 0}, // No shadow offset
    display: 'flex',
    flexDirection: 'row', // Keep row flex for potential icons/text
  },
  FirstFlex: {
    marginTop: 0,
    display: 'flex',
    flexDirection: 'row',
    gap: 10,
  },
  searchImg: {
    width: 18,
    height: 18,
    alignSelf: 'center',
    marginLeft: responsiveWidth(5),
  },
  textInput: {
    height: responsiveHeight(5),
    width: responsiveWidth(80),
    color: 'black',
    paddingLeft: responsiveWidth(5),
  },
  textSearchInput: {
    height: responsiveHeight(5),
    width: responsiveWidth(80),
    color: 'black',
    paddingLeft: responsiveWidth(5),
    fontSize: responsiveFontSize(1.5),
  },
  listContainer: {
    paddingHorizontal: responsiveWidth(4),
  },
  serviceItem: {
    flexDirection: 'row',
    padding: responsiveHeight(2),
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: responsiveHeight(2),
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  serviceName: {
    fontSize: 16,
    color: '#000',
  },
  servicePrice: {
    fontSize: 16,
    color: '#000',
    fontWeight: '500',
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  serviceLeftContent: {
    flex: 1,
    gap: 4,
  },
  commissionText: {
    fontSize: 14,
    color: '#666',
  },
  targetText: {
    fontSize: 14,
    color: '#666',
  },
  clearButton: {
    padding: 8,
    position: 'absolute',
    right: responsiveWidth(2),
    alignSelf: 'center',
  },
  clearButtonText: {
    fontSize: 20,
    color: '#666',
    fontWeight: 'bold',
  },
});

export default EmployeeSpecializedServices;

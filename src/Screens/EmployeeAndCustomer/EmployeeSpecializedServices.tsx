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
  Platform,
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
import LinearGradient from 'react-native-linear-gradient';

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
          <Text style={styles.headerTitle}>Specialized Services</Text>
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
            placeholder="Search by name, commission or target"
            placeholderTextColor="#7A92A5"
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
        renderItem={({item}) => (
          <View style={styles.serviceCard}>
            <View style={styles.serviceInfo}>
              <Text style={styles.serviceName}>
                {item.serviceName.charAt(0).toUpperCase() + item.serviceName.slice(1)}
              </Text>
              <View style={styles.detailsContainer}>
                <View style={styles.commissionContainer}>
                  <Image
                    source={require('../../assets/Icons/Phone.png')}
                    style={styles.detailIcon}
                  />
                  <Text style={styles.commissionText}>Commission: {item.commission}%</Text>
                </View>
                {item.target && (
                  <View style={styles.targetContainer}>
                    <Image
                      source={require('../../assets/Icons/Phone.png')}
                      style={styles.detailIcon}
                    />
                    <Text style={styles.targetText}>Target: ₹{item.target}</Text>
                  </View>
                )}
              </View>
            </View>
          </View>
        )}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={() => (
          <View style={styles.emptyListContainer}>
            <Text style={styles.emptyListText}>
              No specialized services found for this employee.
            </Text>
          </View>
        )}
      />
    </View>
  );
};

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
  clearButton: {
    padding: responsiveWidth(2),
  },
  clearButtonText: {
    fontSize: responsiveFontSize(2.2),
    color: '#7A92A5',
    fontWeight: '600',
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
    flex: 1,
  },
  serviceName: {
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: responsiveHeight(1),
  },
  detailsContainer: {
    marginTop: responsiveHeight(1),
  },
  commissionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: responsiveHeight(0.5),
  },
  targetContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailIcon: {
    width: responsiveWidth(4),
    height: responsiveWidth(4),
    marginRight: responsiveWidth(2),
    tintColor: '#6643B5',
  },
  commissionText: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
  },
  targetText: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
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
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: responsiveHeight(2),
    fontSize: responsiveFontSize(1.8),
    color: '#273186',
  },
});

export default EmployeeSpecializedServices;

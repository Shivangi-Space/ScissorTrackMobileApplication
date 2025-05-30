import React, { useEffect, useState } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { TextInput } from 'react-native-gesture-handler';
import { Avatar } from 'react-native-elements/dist/avatar/Avatar';
import { getSingleClient } from '../../Store/Api';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

interface Service {
  id: string;
  serviceName: string;
  avgProcessingTime: string;
  amount: string;
}

interface RouteParams {
  customerId: string;
  salonId: string;
  clientId: string;
}

const invoices = [
  { id: '1', time: '45 min', amount: '₹ 3,000', clientName: 'John Doe' },
  { id: '2', time: '50 min', amount: '₹ 1,500', clientName: 'Jane Smith' },
  {
    id: '3',
    time: '90 min',
    amount: '₹ 12,000',
    clientName: 'Alice Johnson',
  },
  { id: '4', time: '65 min', amount: '₹ 400', clientName: 'Bob Brown' },
];

const ServicesTaken = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const [searchText, setSearchText] = useState('');
  const [services, setServices] = useState<Service[]>([]);
  const [filteredServices, setFilteredServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [clientData, setClientData] = useState<any>(null);
  const [clientId, setClientId] = useState<string>('');
  let customerIdw: any;
  let salonIds: any;

  useEffect(() => {
    const fetchClientData = async () => {
      try {
        const params = route.params as RouteParams;
        if (params?.customerId && params?.salonId && params?.clientId) {
          const response = await getSingleClient(
            params.customerId,
            params.salonId,
            params.clientId
          );
          console.log('Single Client API Response:', response);
          setClientData(response.data);

          if (response.data?.services) {
            const uniqueServicesMap = new Map<string, Service>();
            
            response.data.services.forEach((service: any) => {
              if (!uniqueServicesMap.has(service.serviceId)) {
                uniqueServicesMap.set(service.serviceId, {
                  id: service.serviceId || String(Math.random()),
                  avgProcessingTime: service.avgProcessingTime || '-- min',
                  amount: service.serviceAmount ? `₹ ${service.serviceAmount}` : '₹ 0',
                  serviceName: service.serviceName || 'Unknown Service'
                });
              }
            });
          
            const serviceData = Array.from(uniqueServicesMap.values());
            serviceData.sort((a, b) => a.serviceName.localeCompare(b.serviceName));
          
            console.log('Formatted Unique Service Data:', serviceData);
            setServices(serviceData);
            setFilteredServices(serviceData);
          }
        }
      } catch (error) {
        console.error('Error fetching client data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchClientData();
  }, [route.params]);

  const handleSearch = (text: string) => {
    setSearchText(text);
    const filtered = services.filter((service) => {
      const serviceNameMatch = service.serviceName &&
        service.serviceName.toLowerCase().includes(text.toLowerCase());
      const amountMatch = service.amount &&
        service.amount.toLowerCase().includes(text.toLowerCase());
      return serviceNameMatch || amountMatch;
    });
    setFilteredServices(filtered);
  };

  return (
    <View style={styles.container}>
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
            <Text style={styles.headerTitle}>Services Taken</Text>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.searchContainer}>
        <Image
          source={require('../../assets/Icons/search.png')}
          style={{
            width: 20,
            height: 20,
            tintColor: '#7A92A5',
            marginRight: 10,
            resizeMode: 'contain',
            opacity: 0.7
          }}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Search services..."
          placeholderTextColor="#7A92A5"
          onChangeText={handleSearch}
          value={searchText}
        />
      </View>

      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#8A2BE2" />
          <Text style={styles.loadingText}>Loading services...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredServices}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={() => (
            <View style={styles.emptyContainer}>
              <Image
                source={require('../../assets/Images/MaskGroup.png')}
                style={styles.emptyStateImage}
              />
              <Text style={styles.emptyStateTitle}>No Services Found</Text>
              <Text style={styles.emptyStateSubtitle}>
                {searchText 
                  ? 'No services match your search'
                  : 'This customer hasn\'t taken any services yet'}
              </Text>
            </View>
          )}
          renderItem={({item}) => (
            <View style={styles.serviceCard}>
              <View style={styles.serviceHeader}>
                <View style={styles.serviceInfo}>
                  <View style={styles.serviceIconContainer}>
                    <Image
                      source={require('../../assets/Icons/services.png')}
                      style={styles.serviceIcon}
                    />
                  </View>
                  <View>
                    <Text style={styles.serviceName}>
                      {item?.serviceName.charAt(0).toUpperCase() + item?.serviceName.slice(1)}
                    </Text>
                    <View style={styles.timeContainer}>
                      <Image
                        source={require('../../assets/Icons/clock.png')}
                        style={styles.timeIcon}
                      />
                      <Text style={styles.timeText}>{item.avgProcessingTime}</Text>
                    </View>
                  </View>
                </View>
                <View style={styles.priceContainer}>
                  <Text style={styles.priceText}>{item.amount}</Text>
                </View>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  headerGradient: {
    paddingTop: responsiveHeight(2),
    paddingBottom: responsiveHeight(3),
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginLeft: responsiveWidth(4),
    position: 'absolute',
    zIndex: 1,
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
  },
  listContainer: {
    paddingHorizontal: responsiveWidth(4),
    paddingTop: responsiveHeight(2),
    paddingBottom: responsiveHeight(4),
  },
  serviceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: responsiveWidth(4),
    marginBottom: responsiveHeight(2),
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginHorizontal: responsiveWidth(4),
  },
  serviceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  serviceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  serviceIconContainer: {
    width: responsiveWidth(10),
    height: responsiveWidth(10),
    borderRadius: responsiveWidth(5),
    backgroundColor: '#F4F6F8',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: responsiveWidth(3),
  },
  serviceIcon: {
    width: responsiveWidth(6),
    height: responsiveWidth(6),
    tintColor: '#6643B5',
  },
  serviceName: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: responsiveHeight(0.5),
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeIcon: {
    width: responsiveWidth(4),
    height: responsiveWidth(4),
    tintColor: '#666',
    marginRight: responsiveWidth(1),
  },
  timeText: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
  },
  priceContainer: {
    backgroundColor: '#F4F6F8',
    paddingHorizontal: responsiveWidth(3),
    paddingVertical: responsiveHeight(0.8),
    borderRadius: 8,
  },
  priceText: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
    color: '#6643B5',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: responsiveHeight(15),
  },
  emptyStateImage: {
    height: responsiveHeight(20),
    width: responsiveWidth(43),
    marginBottom: responsiveHeight(2),
  },
  emptyStateTitle: {
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: responsiveHeight(1),
  },
  emptyStateSubtitle: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
    textAlign: 'center',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#8A2BE2',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '500',
    marginTop: responsiveHeight(1),
  },
});

export default ServicesTaken;

import React, { useEffect, useState } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Image, TouchableOpacity } from 'react-native';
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
  const [services, setServices] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [clientData, setClientData] = useState(null);
  const [clientId, setClientId] = useState<any>('');
  let customerIdw: any;
  let salonIds: any;

  useEffect(() => {
    const fetchClientData = async () => {
      try {
        if (route.params?.customerId && route.params?.salonId && route.params?.clientId) {
          const response = await getSingleClient(
            route.params.customerId,
            route.params.salonId,
            route.params.clientId
          );
          console.log('Single Client API Response:', response);
          setClientData(response.data);

          // if (response.data?.services) {
          //   const serviceData = response.data.services.map((service: any) => ({
          //     id: service.serviceId || String(Math.random()),
          //     avgProcessingTime: service.avgProcessingTime || '-- min',
          //     amount: service.serviceAmount ? `₹ ${service.serviceAmount}` : '₹ 0',
          //     serviceName: service.serviceName || 'Unknown Service'
          //   }));
          //   console.log('Formatted Service Data:', serviceData);
          //   setServices(serviceData);
          //   setFilteredServices(serviceData);
          // }
          if (response.data?.services) {
            // Create a Map to store unique services using serviceId as key
            const uniqueServicesMap = new Map();
            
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
          
            // Convert Map values to array
            const serviceData = Array.from(uniqueServicesMap.values());
            
            // Sort services by name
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
    const filtered = services.filter((service: any) => {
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
        <Text style={styles.title}>Services taken</Text>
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
              placeholder="Search"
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
          // backgroundColor: 'yellow'
        }}
        ListEmptyComponent={() => (
          <View style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: responsiveHeight(30)
          }}>
            <Text style={{
              fontSize: responsiveFontSize(2),
              color: '#666',
              textAlign: 'center'
            }}>
              No such services taken by the customer
            </Text>
          </View>
        )}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.listItem}
          // onPress={() => navigation.navigate('SingleCustomer')}
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                borderRadius: 10,
              }}>
              {/* <Avatar
  size={30}
  rounded
  title={item.serviceName
    ? item.serviceName.split(' ').map(n => n[0]).join('')
    : 'S'
  }
  containerStyle={{
    backgroundColor: 'rgba(141, 75, 205, 1)',
  }}
/> */}
              <View style={styles.textContainer}>
                <Text style={styles.clientName}>{item?.serviceName.charAt(0).toUpperCase() + item?.serviceName.slice(1)}</Text>
                <Text style={styles.clientdate}>{item.avgProcessingTime}</Text>
              </View>
            </View>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',

                borderRadius: 10,
                marginLeft: responsiveWidth(20),
              }}>
              <Text style={styles.amount}>{item.amount}</Text>

              {/* <Image
                source={require('../../assets/Icons/arrowright.png')}
                style={{
                  height: responsiveHeight(3),
                  width: responsiveWidth(6),
                  // marginRight: responsiveWidth(3),
                }}
              /> */}
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: responsiveWidth(100),
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',

    marginVertical: responsiveHeight(5),

    width: responsiveWidth(100),
  },
  backButton: {
    marginHorizontal: responsiveWidth(4),

  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    paddingHorizontal: responsiveWidth(20),
    color: '#6C33A3',
  },
  FirstFlex: {
    marginTop: 0,
    display: 'flex',
    flexDirection: 'row',
    gap: 20,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: responsiveHeight(2),
    // marginHorizontal: responsiveWidth(2),
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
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
    marginTop: -8, // Remove the top margin to align with the header
    elevation: 0, // Remove elevation for no shadow
    shadowOpacity: 0, // Disable shadow opacity
    shadowRadius: 0, // Remove shadow radius
    shadowOffset: { width: 0, height: 0 }, // No shadow offset
    display: 'flex',
    flexDirection: 'row', // Keep row flex for potential icons/text
  },
  searchImg: {
    height: 18,
    width: 18,
    alignSelf: 'center',
    marginLeft: responsiveWidth(5),
  },
  avatarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: responsiveHeight(2),
  },
  textInput: {
    height: responsiveHeight(5),
    width: responsiveWidth(80),
    color: 'black',
    paddingLeft: responsiveWidth(5),
  },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 15,
    borderBottomWidth: 1,
  },

  amount: {
    fontWeight: 'bold',
    color: '#000',
    marginRight: responsiveWidth(2),
  },
  textContainer: {
    // marginLeft: responsiveWidth(8),
  },
  clientName: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
    color: '#000',
  },
  clientdate: {
    fontSize: responsiveFontSize(1.5),
    color: '#666',
  },
});

export default ServicesTaken;
function setSearchText(text: any) {
  throw new Error('Function not implemented.');
}

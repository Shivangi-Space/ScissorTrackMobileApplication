import React, {useEffect, useState} from 'react';
import {useNavigation, useRoute} from '@react-navigation/native';
import {Image, TouchableOpacity} from 'react-native';
import {View, Text, FlatList, StyleSheet} from 'react-native';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {TextInput} from 'react-native-gesture-handler';
import {Avatar} from 'react-native-elements/dist/avatar/Avatar';
import { getSingleClient } from '../../Store/Api';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

const invoice = [
  {id: '1', date: '26/02/2025', amount: '₹ 3,000', clientName: 'John Doe'},
  {id: '2', date: '20/02/2025', amount: '₹ 1,500', clientName: 'Jane Smith'},
  {
    id: '3',
    date: '19/02/2025',
    amount: '₹ 12,000',
    clientName: 'Alice Johnson',
  },
  {id: '4', date: '15/02/2025', amount: '₹ 400', clientName: 'Bob Brown'},
];

const CustomerInvoices = () => {
  const navigation = useNavigation();
  const route = useRoute(); 
  const [searchText, setSearchText] = useState('');
  const [invoices, setInvoices] = useState<any>([]);
  const [filteredInvoices, setFilteredInvoices] = useState<any>([]);

  const [filteredCustomer, setFilteredCustomer] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [clientData, setClientData] = useState(null);

  useEffect(() => {
    const fetchClientData = async () => {
      try {
        console.log('Route Params:', route.params);
        console.log('CustomerId:', route.params?.customerId);
        console.log('SalonId:', route.params?.salonId);
        console.log('ClientId:', route.params?.clientId);
        // if (route.params?.customerId && route.params?.salonId && route.params?.clientId) {
        //   const response = await getSingleClient(
        //     route.params.customerId,
        //     route.params.salonId,
        //     route.params.clientId
        //   );
        //   console.log('Single Client API Response:', response);
        //   setClientData(response.data);

        //   if (response.data?.invoiceHistory) {
        //     const invoiceData = response.data.invoiceHistory.map((invoice: any, index: number) => ({
        //       ...invoice,
        //       id: `invoice-${index}-${Math.random().toString(36).substr(2, 9)}`,
        //       date: invoice.invoiceDate || '-',
        //       amount: invoice.totalAmount ? `₹ ${invoice.totalAmount}` : '₹ 0',
        //       clientName: invoice.clientName || 'Unknown Client'
        //     }));
        //     setInvoices(invoiceData);
        //     setFilteredCustomer(invoiceData);
        //   }
        // }
        if (route.params?.customerId && route.params?.salonId && route.params?.clientId) {
          const response = await getSingleClient(
            route.params.customerId,
            route.params.salonId,
            route.params.clientId
          );
          
          console.log('Full Invoice History:', JSON.stringify(response.data.invoiceHistory, null, 2));
          setClientData(response.data);

      //     if (response.data?.invoiceHistory && Array.isArray(response.data.invoiceHistory)) {
      //       const invoiceData = response.data.invoiceHistory.map((invoice: any, index: number) => {
      //         console.log('Processing invoice:', JSON.stringify(invoice, null, 2));
      //         const amount = invoice.totalInvoiceAmount || 0;
      //         return {
      //           id: `invoice-${index}-${Date.now()}`,
      //           date: invoice.invoiceDate || invoice.date || '-',
      //           amount: `₹ ${amount}`,
      // isNegative: amount < 0,
      //           clientName: response.data.clientName || '-'
      //         };
      //       });
      //       console.log('Processed Invoice Data:', JSON.stringify(invoiceData, null, 2));
      //       setInvoices(invoiceData);
      //       setFilteredCustomer(invoiceData);
      //     }
      //      else {
      //       console.log('No invoice history found or invalid format');
      //       setInvoices([]);
      //       setFilteredCustomer([]);
      //     }

      if (response.data?.invoiceHistory && Array.isArray(response.data.invoiceHistory)) {
        // Create a Map to store unique invoices using invoiceId as key
        const uniqueInvoicesMap = new Map();
        
        response.data.invoiceHistory.forEach((invoice: any) => {
          if (!uniqueInvoicesMap.has(invoice.invoiceId)) {
            const amount = invoice.totalInvoiceAmount || 0;
            uniqueInvoicesMap.set(invoice.invoiceId, {
              id: invoice.invoiceId || `invoice-${Date.now()}`,
              date: invoice.invoiceDate || invoice.date || '-',
              amount: `₹ ${amount}`,
              isNegative: amount < 0,
              clientName: response.data.clientName || '-'
            });
          }
        });
      
        // Convert Map values to array
        const invoiceData = Array.from(uniqueInvoicesMap.values());
        
        // Sort invoices by date (newest first)
        invoiceData.sort((a, b) => {
          const dateA = new Date(a.date.split('/').reverse().join('-'));
          const dateB = new Date(b.date.split('/').reverse().join('-'));
          return dateB.getTime() - dateA.getTime();
        });
      
        console.log('Processed Unique Invoice Data:', JSON.stringify(invoiceData, null, 2));
        setInvoices(invoiceData);
        setFilteredCustomer(invoiceData);
      } else {
        console.log('No invoice history found or invalid format');
        setInvoices([]);
        setFilteredCustomer([]);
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
    const filtered = invoices.filter((invoice: any) => {
      const clientNameMatch = invoice.clientName &&
        invoice.clientName.toLowerCase().includes(text.toLowerCase());
      const amountMatch = invoice.amount &&
        invoice.amount.toLowerCase().includes(text.toLowerCase());
      return clientNameMatch || amountMatch;
    });
    setFilteredCustomer(filtered);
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
            <Text style={styles.headerTitle}>Invoices</Text>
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
          placeholder="Search invoices..."
          placeholderTextColor="#7A92A5"
              onChangeText={handleSearch}
              value={searchText}
            />
          </View>

      <FlatList
        data={filteredCustomer}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Image
              source={require('../../assets/Images/MaskGroup.png')}
              style={styles.emptyStateImage}
            />
            <Text style={styles.emptyStateTitle}>No Invoices Found</Text>
            <Text style={styles.emptyStateSubtitle}>
              This customer doesn't have any invoices yet
            </Text>
          </View>
        )}
        renderItem={({item}) => (
          <TouchableOpacity style={styles.invoiceCard}>
            <View style={styles.invoiceHeader}>
              <View style={styles.avatarSection}>
              <Avatar
                  size={40}
                rounded
                title={item.clientName
                  .split(' ')
                  .map(n => n[0])
                  .join('')}
                containerStyle={{
                    backgroundColor: '#6643B5',
                    marginRight: 12,
                }}
              />
                <View>
                <Text style={styles.clientName}>{item.clientName}</Text>
                  <Text style={styles.dateText}>{item.date}</Text>
                </View>
              </View>
              <View style={styles.amountContainer}>
                <Text style={[
                  styles.amountText,
                  item.isNegative && styles.negativeAmount
                ]}>
                  {item.amount}
                </Text>
                <MaterialIcons name="chevron-right" size={24} color="#666" />
              </View>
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
  invoiceCard: {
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
  invoiceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  avatarSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  clientName: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 2,
  },
  dateText: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  amountText: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
    color: '#1A1A1A',
    marginRight: responsiveWidth(2),
  },
  negativeAmount: {
    color: '#FF4444',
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
});

export default CustomerInvoices;
function setSearchText(text: any) {
  throw new Error('Function not implemented.');
}

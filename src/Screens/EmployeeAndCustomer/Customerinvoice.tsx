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
             <Text style={styles.title}>Invoices</Text>
           </View>
       
      <View
        style={{
          top: responsiveHeight(1),
          height: responsiveHeight(9),
          marginBottom: 30,
        }}>
        <View style={styles.FirstFlex}>
          <View style={styles.searchInput}>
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
      {/* <FlatList
      data={invoices}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <View style={styles.item}>
            <Text>{item.clientName}</Text>
          <Text>{item.date}</Text>
          <Text style={styles.amount}>{item.amount}</Text>
        </View>
      )}
    /> */}

      <FlatList
        data={filteredCustomer}
        keyExtractor={item => item.id}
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
              No invoices found for this customer
            </Text>
          </View>
        )}
        renderItem={({item}) => (
          <TouchableOpacity
            style={styles.listItem}
            // onPress={() => navigation.navigate('SingleCustomer')}
          >
       
                <View style={{flexDirection: 'row', alignItems: 'center', borderRadius: 10}}>
              <Avatar
                size={30}
                rounded
                title={item.clientName
                  .split(' ')
                  .map(n => n[0])
                  .join('')}
                containerStyle={{
                  backgroundColor: 'rgba(141, 75, 205, 1)',
                }}
              />
              <View style={styles.textContainer}>
                <Text style={styles.clientName}>{item.clientName}</Text>
                <Text style={styles.clientdate}>{item.date}</Text>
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
              <Text style={[
  styles.amount,
  item.isNegative && { color: '#FF0000' }
]}>{item.amount}</Text>

              <Image
                source={require('../../assets/Icons/arrowright.png')}
                style={{
                  height: responsiveHeight(3),
                  width: responsiveWidth(3),
                  marginRight: responsiveWidth(3),
                }}
              />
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
    paddingHorizontal: responsiveWidth(24),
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
    marginHorizontal: responsiveWidth(2),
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
    marginTop: 0, // Remove the top margin to align with the header
    elevation: 0, // Remove elevation for no shadow
    shadowOpacity: 0, // Disable shadow opacity
    shadowRadius: 0, // Remove shadow radius
    shadowOffset: {width: 0, height: 0}, // No shadow offset
    display: 'flex',
    flexDirection: 'row', // Keep row flex for potential icons/text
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
    margin:responsiveWidth(2),
  },
  textContainer: {
    marginLeft: responsiveWidth(8),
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

export default CustomerInvoices;
function setSearchText(text: any) {
  throw new Error('Function not implemented.');
}

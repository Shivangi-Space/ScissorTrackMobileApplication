import React, {useEffect, useState} from 'react';
import {useNavigation, useRoute, RouteProp, NavigationProp} from '@react-navigation/native';
import {Image, TouchableOpacity} from 'react-native';
import {View, Text, FlatList, StyleSheet, ActivityIndicator, ScrollView} from 'react-native';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {TextInput} from 'react-native-gesture-handler';
import {Avatar} from 'react-native-elements/dist/avatar/Avatar';
import { getSingleClient, getSingleInvoice } from '../../Store/Api';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Toast from 'react-native-toast-message';

type RootStackParamList = {
  SingleCustomerInvoiceDetail: {
    customerId: string;
    salonId: string;
    invoiceId: string;
    invoiceDate: string;
    invoiceData: any;
    serviceData?: any;
  };
};

interface Invoice {
  id: string;
  customerId: string;
  salonId: string;
  clientId: string;
  clientName: string;
  clientGender: 'Male' | 'Female' | string;
  clientPhoneNumber: string;
  clientEmail: string;
  date: string;
  amount: string;
  isNegative: boolean;
  services: any[];
  products: any[];
}

interface RouteParams {
  customerId: string;
  salonId: string;
  clientId: string;
}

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

const formatIndianCurrency = (num: number) => {
  return num.toLocaleString('en-IN');
};

const convertDateFormat = (dateStr: string) => {
  if (!dateStr || !dateStr.includes('/')) return dateStr;
  const [day, month, year] = dateStr.split('/');
  return `${year}/${month}/${day}`;
};

const CustomerInvoices = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<{ params: RouteParams }, 'params'>>();
  
  console.log('🚀 CustomerInvoices received route params:', route.params);
  
  const [searchText, setSearchText] = useState('');
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [filteredInvoices, setFilteredInvoices] = useState<Invoice[]>([]);

  const [filteredCustomer, setFilteredCustomer] = useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [clientData, setClientData] = useState<any>(null);

  useEffect(() => {
    const fetchClientData = async () => {
      try {
        setIsLoading(true);
        if (route.params?.customerId && route.params?.salonId && route.params?.clientId) {
          const response = await getSingleClient(
            route.params.customerId,
            route.params.salonId,
            route.params.clientId
          );
          
          console.log('Full Invoice History:', JSON.stringify(response.data.invoiceHistory, null, 2));
          setClientData(response.data);

          if (response.data?.invoiceHistory && Array.isArray(response.data.invoiceHistory)) {
            const uniqueInvoicesMap = new Map();
            
            response.data.invoiceHistory.forEach((invoice: any) => {
              if (!uniqueInvoicesMap.has(invoice.invoiceId)) {
                const amount = invoice.totalInvoiceAmount || 0;
                uniqueInvoicesMap.set(invoice.invoiceId, {
                  id: invoice.invoiceId || `invoice-${Date.now()}`,
                  date: invoice.invoiceDate || invoice.date || '-',
                  amount: amount.toString(),
                  isNegative: amount < 0,
                  clientName: response.data.clientName || '-',
                  clientGender: response.data.clientGender || '-',
                  clientId: response.data.clientId || '',
                  clientPhoneNumber: response.data.clientPhoneNumber || '',
                  clientEmail: response.data.clientEmail || '',
                  services: invoice.services || [],
                  products: invoice.products || []
                });
              }
            });
          
            const invoiceData = Array.from(uniqueInvoicesMap.values());
            
            invoiceData.sort((a, b) => {
              const dateA = new Date(a.date.split('/').reverse().join('-'));
              const dateB = new Date(b.date.split('/').reverse().join('-'));
              return dateB.getTime() - dateA.getTime();
            });
          
            console.log('Processed Unique Invoice Data:', JSON.stringify(invoiceData, null, 2));
            setInvoices(invoiceData);
            setFilteredCustomer(invoiceData);
            setFilteredInvoices(invoiceData);
          } else {
            console.log('No invoice history found or invalid format');
            setInvoices([]);
            setFilteredCustomer([]);
            setFilteredInvoices([]);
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
    
    // Filter invoices
    const filteredInvoices = invoices.filter((invoice: any) => {
      const clientNameMatch = invoice.clientName &&
        invoice.clientName.toLowerCase().includes(text.toLowerCase());
      const amountMatch = invoice.amount &&
        invoice.amount.toLowerCase().includes(text.toLowerCase());
      return clientNameMatch || amountMatch;
    });
    setFilteredInvoices(filteredInvoices);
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
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.menuButton}
          >
            <Image
              source={require('../../assets/Icons/arrowleft.png')}
              style={styles.backIcon}
            />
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

      {isLoading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#6643B5" />
          <Text style={styles.loaderText}>Loading invoices...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredInvoices}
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
          renderItem={({item}) => {
            return (
              <TouchableOpacity 
                style={styles.invoiceCard}
                onPress={async () => {
                  try {
                    console.log('🔍 Fetching invoice details for:', {
                      customerId: item.clientId,
                      salonId: route.params.salonId,
                      invoiceId: item.id,
                      invoiceDate: convertDateFormat(item.date)
                    });

                    const response = await getSingleInvoice(
                      item.clientId || '',
                      route.params.salonId,
                      item.id,
                      convertDateFormat(item.date)
                    );

                    console.log('📄 API Response:', response);

                    if (response?.data && response.statuscode === 200) {
                      const navigationParams = {
                        customerId: item.clientId || '',
                        salonId: route.params.salonId,
                        invoiceId: item.id,
                        invoiceDate: convertDateFormat(item.date),
                        invoiceData: response.data,
                        serviceData: clientData?.services || [] // Pass service data
                      };
                      
                      console.log('✅ Navigating with fetched data:', navigationParams);
                      navigation.navigate('SingleCustomerInvoiceDetail', navigationParams);
                    } else {
                      console.log('❌ No data from API, using list data');
                      // Fallback to list data if API fails
                      const navigationParams = {
                        customerId: item.clientId || '',
                        salonId: route.params.salonId,
                        invoiceId: item.id,
                        invoiceDate: convertDateFormat(item.date),
                        invoiceData: item,
                        serviceData: clientData?.services || [] // Pass service data
                      };
                      navigation.navigate('SingleCustomerInvoiceDetail', navigationParams);
                    }
                  } catch (error) {
                    console.error('❌ Error fetching invoice:', error);
                    Toast.show({
                      type: 'error',
                      text1: 'Failed to fetch invoice details',
                      text2: 'Showing basic information',
                      position: 'bottom',
                      visibilityTime: 3000,
                      autoHide: true,
                    });
                    
                    // Fallback to list data
                    const navigationParams = {
                      customerId: item.clientId || '',
                      salonId: route.params.salonId,
                      invoiceId: item.id,
                      invoiceDate: convertDateFormat(item.date),
                      invoiceData: item,
                      serviceData: clientData?.services || [] // Pass service data
                    };
                    navigation.navigate('SingleCustomerInvoiceDetail', navigationParams);
                  }
                }}
              >
                <View style={styles.invoiceHeader}>
                  <View style={styles.avatarSection}>
                    <View style={styles.avatarContainer}>
                      <Image
                        source={
                          item.clientGender === 'Female'
                            ? require('../../assets/Icons/femaleAvatar.png')
                            : item.clientGender === 'Male'
                            ? require('../../assets/Icons/maleAvatar.png')
                            : require('../../assets/Icons/userAvatar.png')
                        }
                        style={styles.avatarImage}
                      />
                    </View>
                    <View>
                      <Text style={styles.clientName}>
                        {item.clientName.charAt(0).toUpperCase() + item.clientName.slice(1)}
                      </Text>
                      <Text style={styles.dateText}>{item.date}</Text>
                    </View>
                  </View>
                  <View style={styles.amountContainer}>
                    <Text style={[
                      styles.amountText,
                      item.isNegative && styles.negativeAmount
                    ]}>
                      ₹ {formatIndianCurrency(Number(item.amount.replace(/[^0-9.-]+/g, '')))}
                    </Text>
                    <MaterialIcons name="chevron-right" size={24} color="#666" />
                  </View>
                </View>
              </TouchableOpacity>
            );
          }}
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
  menuButton: {
    marginLeft: responsiveWidth(4),
    position: 'absolute',
    zIndex: 1,
  },
  backIcon: {
    width: 28,
    height: 28,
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
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(4),
    marginTop: responsiveHeight(2),
    marginHorizontal: responsiveWidth(4),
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
    paddingTop: 0,
    paddingBottom: 0,
    marginTop: 0,
    marginBottom: 0,
    height: responsiveHeight(5.5),
  },
  scrollContainer: {
    flex: 1,
  },
  sectionContainer: {
    padding: responsiveWidth(4),
    marginBottom: responsiveHeight(2),
  },
  sectionTitle: {
    fontSize: responsiveFontSize(2),
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: responsiveHeight(1),
  },
  invoiceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: responsiveWidth(2),
    marginBottom: responsiveHeight(2),
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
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
  avatarContainer: {
    width: responsiveWidth(15),
    height: responsiveWidth(15),
    borderRadius: responsiveWidth(7.5),
    backgroundColor: '#F4F6F8',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: responsiveWidth(3),
  },
  avatarImage: {
    width: responsiveWidth(10),
    height: responsiveWidth(10),
    borderRadius: responsiveWidth(5),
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
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  loaderText: {
    marginTop: responsiveHeight(2),
    fontSize: responsiveFontSize(1.8),
    color: '#6643B5',
    fontWeight: '500',
  },
  listContainer: {
    padding: responsiveWidth(4),
  },
});

export default CustomerInvoices;

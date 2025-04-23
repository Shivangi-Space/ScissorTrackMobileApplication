import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Image,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  SafeAreaView,
  ActivityIndicator,
  Platform,
  KeyboardAvoidingView,
  Keyboard,
} from 'react-native';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { getAllInvoice, getSingleInvoice } from '../../Store/Api';
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import InvoiceDetailsScreen from '../InvoiceDetailsScreen';

interface Invoice {
  invoiceId: string;
  clientName: string;
  invoiceDate: string;
  dateCreated: string; 
  totalInvoiceAmount: number;
  clientPhoneNumber?: string;
  clientEmail?: string;
  discountType?: string;
  discount?: number;
  paymentMethod?: string;
  clientId?: string;
  services?: Array<{
    serviceId: string;
    serviceName: string;
    serviceAmount: number;
    count: number;
    employeeId?: string;
    employeeName?: string;
    employeeCommission?: number;
  }>;
}

const InvoicesList = ({ navigation }: { navigation: any }) => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [customerId, setCustomerId] = useState<string>('');
  const [salonId, setSalonId] = useState<string>('');
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [datesSelected, setDatesSelected] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false); // Add this line

  // Add keyboard listeners
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      () => {
        setKeyboardVisible(true);
      }
    );
    const keyboardDidHideListener = Keyboard.addListener(
      'keyboardDidHide',
      () => {
        setKeyboardVisible(false);
      }
    );

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

  // Format number in Indian currency format (with commas)
  const formatIndianCurrency = (num: number) => {
    return num.toLocaleString('en-IN');
  };

  const fetchInvoices = async (customerId: string, salonId: string) => {
    try {
      setIsLoading(true);

      console.log('Fetching invoices with params:', {
        customerId,
        salonId,
        startDate: startDate.toISOString().split('T')[0]
      });

      // Format dates for API
      const formattedStartDate = startDate.toISOString().split('T')[0];
      const formattedEndDate = endDate.toISOString().split('T')[0];
      
      // Set proper headers for the API request
      const apiHeaders = {
        'Content-Type': 'application/json',
        'Ocp-Apim-Subscription-Key': '617db5eebdb54e3fba3e664c90d94890'
      };
      
      const response = await getAllInvoice(customerId, salonId, formattedStartDate);
      
      if (response && response.data) {
        const formattedInvoices = Array.isArray(response.data) ? response.data.map((invoice: any) => ({
          invoiceId: invoice.invoiceId,
          clientName: invoice.clientName || '-',
          dateCreated: invoice.dateCreated ? invoice.dateCreated.split('/').join('/') : new Date().toLocaleDateString(),
          totalInvoiceAmount: invoice.totalInvoiceAmount || invoice.afterDiscountServiceAmount || 0,
          clientPhoneNumber: invoice.clientPhoneNumber,
          clientEmail: invoice.clientEmail,
          discountType: invoice.discountType,
          discount: invoice.discount,
          paymentMethod: invoice.paymentMethod,
          clientId: invoice.clientId,
          services: invoice.services?.map((service: any) => ({
            serviceId: service.serviceId,
            serviceName: service.serviceName,
            serviceAmount: service.serviceAmount,
            count: 1,
            employeeId: service.employeeId,
            employeeName: service.employeeName,
            employeeCommission: service.employeeCommission
          })) || []
        })) : [];

        console.log('Formatted Invoices:', formattedInvoices);
        setInvoices(formattedInvoices);
      } else {
        setInvoices([]);
        Toast.show({
          type: 'info',
          text1: 'No invoices found for the selected date',
          position: 'bottom'
        });
      }
    } catch (error) {
      console.error('Error fetching invoices:', error);
      Toast.show({
        text1: 'Failed to fetch invoices',
        type: 'error',
        position: 'top',
        visibilityTime: 3000,
      });
      setInvoices([]);
    } finally {
      setIsLoading(false);
    }
  };
  

  const formatInvoiceDate = (dateStr: string | Date) => {
    if (!dateStr) return 'No Date';
    
    try {
      let date: Date;
      
      if (dateStr instanceof Date) {
        date = dateStr;
      } else if (typeof dateStr === 'string') {
        // If already in DD/MM/YYYY format, return as is
        if (dateStr.match(/^\d{2}\/\d{2}\/\d{4}$/)) {
          return dateStr;
        }
        // Handle other formats
        if (dateStr.includes('/')) {
          const [day, month, year] = dateStr.split('/');
          date = new Date(`${year}-${month}-${day}`);
        } else if (dateStr.includes('-')) {
          date = new Date(dateStr);
        } else {
          return dateStr;
        }
      } else {
        return String(dateStr);
      }
      
      if (isNaN(date.getTime())) {
        return typeof dateStr === 'string' ? dateStr : 'Invalid Date';
      }
      
      // Format as DD/MM/YYYY
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      
      return `${day}/${month}/${year}`;
    } catch (error) {
      console.error('Error formatting date:', dateStr, error);
      return dateStr.toString();
    }
  };

  const handleDateChange = (event: any, selectedDate?: Date, isStart = true) => {
    if (event.type === 'dismissed') {
      isStart ? setShowStartPicker(false) : setShowEndPicker(false);
      return;
    }

    if (selectedDate) {
      // Use the date directly without creating a new Date object
      // This preserves the exact date that was selected
      if (isStart) {
        setStartDate(selectedDate);
        setShowStartPicker(false);
      } else {
        setEndDate(selectedDate);
        setShowEndPicker(false);
      }
      setDatesSelected(true);
    }
  };

  // Update the isDateInRange function to handle date comparison correctly
  const isDateInRange = (dateStr: string) => {
    if (!dateStr) return true;
    
    try {
      // Parse DD/MM/YYYY format
      const [day, month, year] = dateStr.split('/').map(num => parseInt(num));
      const invoiceDate = new Date(year, month - 1, day);
      invoiceDate.setHours(0, 0, 0, 0);
      
      // Get start date without time
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      
      // Get end date with end of day time
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      
      return invoiceDate >= start && invoiceDate <= end;
    } catch (error) {
      console.error('Error parsing date:', dateStr, error);
      return true;
    }
  };

  useEffect(() => {
    const fetchCustomerAndSalonId = async () => {
      try {
        const storedCustomerId = await AsyncStorage.getItem('customerId');
        const storedSalonId = await AsyncStorage.getItem('salonId');
        if (storedCustomerId && storedSalonId) {
          setCustomerId(storedCustomerId);
          setSalonId(storedSalonId);
          fetchInvoices(storedCustomerId, storedSalonId);
        }
      } catch (error) {
        console.error('Error fetching customer and salon IDs:', error);
      }
    };

    fetchCustomerAndSalonId();
  }, []);

  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch = invoice.clientName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDateRange = datesSelected ? isDateInRange(invoice.invoiceDate) : true;
    return matchesSearch && matchesDateRange;
  });

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <View style={styles.emptyIconContainer}>
        <Image
          source={require('../../assets/Images/MaskGroup.png')}
          style={{
            height: responsiveHeight(20),
            width: responsiveWidth(43),
          }}
        />
      </View>
      <Text style={styles.emptyTitle}>
        {datesSelected ? 'No Invoices Found' : 'No Invoice added yet'}
      </Text>
      <Text style={styles.emptySubtitle}>
        {datesSelected 
          ? `No invoices found between\n${formatInvoiceDate(startDate.toISOString().split('T')[0])} and ${formatInvoiceDate(endDate.toISOString().split('T')[0])}`
          : "Looks like you haven't created any invoices yet.\nTap '+' to create an invoice!"}
      </Text>
    </View>
  );

  const renderInvoiceItem = ({ item }: { item: Invoice }) => (
    <TouchableOpacity 
      style={styles.invoiceItem}
      onPress={async () => {
  try {
    console.log('Original invoice data:', item);

    // Convert date from DD/MM/YYYY to YYYY/MM/DD format
    const [day, month, year] = item.dateCreated.split('/');
    const formattedDate = `${year}/${month}/${day}`;

    // Fetch single invoice data with all required parameters
    const singleInvoiceResponse = await getSingleInvoice(
      customerId,
      salonId,
      item.invoiceId,
      formattedDate  // Add the formatted date parameter
    );
    
    console.log('Single Invoice API Response for ID:', item.invoiceId, {
      params: {
        customerId,
        salonId,
        invoiceId: item.invoiceId,
        date: formattedDate
      },
      fullResponse: singleInvoiceResponse,
      data: singleInvoiceResponse?.data
    });

    // Check if we got a valid response
    if (singleInvoiceResponse?.statuscode === 404 || !singleInvoiceResponse?.data) {
      const formattedInvoice = {
        id: item.invoiceId || '',
        customer: {
          name: item.clientName || 'Unknown Client',
          phone: item.clientPhoneNumber || 'N/A',
          email: item.clientEmail || 'N/A'
        },
        services: item.services || [],
        total: Number(item.totalInvoiceAmount) || 0,
        discount: item.discount && item.discountType && item.discount > 0
          ? {
              type: item.discountType.toLowerCase() as 'flat' | 'percentage',
              value: Number(item.discount)
            }
          : undefined,
        paymentMode: item.paymentMethod 
          ? item.paymentMethod.charAt(0).toUpperCase() + item.paymentMethod.slice(1).toLowerCase()
          : 'Cash',
        date: item.dateCreated || new Date().toLocaleDateString(),
        customerId: customerId || '',
        salonId: salonId || '',
        clientId: item.clientId || customerId || ''
      };

      navigation.navigate('InvoiceDetailsScreen', {
        invoiceData: formattedInvoice,
        id: item.invoiceId,
        customerId: customerId,
        salonId: salonId,
        date: item.dateCreated,
      });
    }

    // Use data from single invoice response if available
    const invoiceDetails = singleInvoiceResponse.data;
    const formattedInvoice = {
      id: invoiceDetails.invoiceId || item.invoiceId || '',
      customer: {
        name: invoiceDetails.clientName || item.clientName || 'Unknown Client',
        phone: invoiceDetails.clientPhoneNumber || item.clientPhoneNumber || 'N/A',
        email: invoiceDetails.clientEmail || item.clientEmail || 'N/A'
      },
      services: invoiceDetails.services || item.services || [],
      total: Number(invoiceDetails.totalInvoiceAmount || item.totalInvoiceAmount) || 0,
      discount: invoiceDetails.discount && invoiceDetails.discountType && invoiceDetails.discount > 0
        ? {
            type: invoiceDetails.discountType.toLowerCase() as 'flat' | 'percentage',
            value: Number(invoiceDetails.discount)
          }
        : undefined,
      paymentMode: invoiceDetails.paymentMethod 
        ? invoiceDetails.paymentMethod.charAt(0).toUpperCase() + invoiceDetails.paymentMethod.slice(1).toLowerCase()
        : 'Cash',
      date: invoiceDetails.dateCreated || item.dateCreated || new Date().toLocaleDateString(),
      customerId: customerId || '',
      salonId: salonId || '',
      clientId: invoiceDetails.clientId || item.clientId || customerId || ''
    };

    console.log('Formatted invoice data:', formattedInvoice);

    navigation.navigate('InvoiceDetailsScreen', {
      invoiceData: formattedInvoice,
      id: item.invoiceId,
      customerId: customerId,
      salonId: salonId,
      date: invoiceDetails.dateCreated || item.dateCreated,
    });
  } catch (error) {
    console.error('Error fetching single invoice:', error);
    Toast.show({
      type: 'error',
      text1: 'Failed to fetch invoice details',
      position: 'bottom'
    });
  }
}}
    >
      <View style={styles.invoiceItemContent}>
        <Text style={styles.invoiceItemTitle}>{item.clientName || '-'}</Text>
        <Text style={styles.invoiceItemDate}>{formatInvoiceDate(item.dateCreated)}</Text>
      </View>
      <View style={styles.amountContainer}>
        <Text style={styles.invoiceItemAmount}>₹ {formatIndianCurrency(item.totalInvoiceAmount || 0)}</Text>
        <Icon name="chevron-right" size={24} color="#6C33A3" />
      </View>
    </TouchableOpacity>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6C33A3" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardAvoidingContainer}
      >
        <View style={{
          top: responsiveHeight(4),
          height: responsiveHeight(8),
        }}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.navigate('Dashboard')}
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
        </View>

      {!isLoading && invoices.length > 0 ? (
        <>
          <View style={styles.searchInput}>
            <Image
              source={require('../../assets/Icons/search-icon.png')}
              style={styles.searchImg}
            />
            <TextInput
              style={styles.textInput}
              placeholder="Search by name"
              placeholderTextColor={'grey'}
              value={searchQuery}
  onChangeText={setSearchQuery}
            />
          </View>

                    <View style={styles.dateRangeContainer}>
            <TouchableOpacity 
              style={styles.dateInput}
              onPress={() => setShowStartPicker(true)}
            >
              <Text style={[styles.dateInputLabel, !datesSelected && styles.placeholderText]}>
                {datesSelected ? 
                  `${String(startDate.getDate()).padStart(2, '0')}/${String(startDate.getMonth() + 1).padStart(2, '0')}/${startDate.getFullYear()}` 
                  : 'Start Date'}
              </Text>
              <Image
                source={require('../../assets/Icons/inputfieldCalendar.png')}
                style={styles.calendarIcon}
              />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.dateInput}
              onPress={() => setShowEndPicker(true)}
            >
              <Text style={[styles.dateInputLabel, !datesSelected && styles.placeholderText]}>
                {datesSelected ? 
                  `${String(endDate.getDate()).padStart(2, '0')}/${String(endDate.getMonth() + 1).padStart(2, '0')}/${endDate.getFullYear()}`
                  : 'End Date'}
              </Text>
              <Image
                source={require('../../assets/Icons/inputfieldCalendar.png')}
                style={styles.calendarIcon}
              />
            </TouchableOpacity>
          </View>

          {showStartPicker && (
            <DateTimePicker
              value={startDate}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event, date) => handleDateChange(event, date, true)}
            />
          )}

          {showEndPicker && (
            <DateTimePicker
              value={endDate}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event, date) => handleDateChange(event, date, false)}
            />
          )}
        </>
      ) : null}

      <FlatList
        data={filteredInvoices}
        keyExtractor={(item) => item.invoiceId || Math.random().toString()}
        renderItem={renderInvoiceItem}
        ListEmptyComponent={!isLoading ? renderEmptyState : null}
        contentContainerStyle={[
          styles.listContainer,
          (filteredInvoices.length === 0 || isLoading) && styles.emptyListContainer
        ]}
        style={styles.flatListStyle}
      />
      </KeyboardAvoidingView>

      {!keyboardVisible && (
        <View>
          <TouchableOpacity 
            style={styles.AddButton}
            onPress={() => navigation.navigate('CreateInvoice')}
          >
            <View style={styles.AddButtonCircular}>
                        <Text style={styles.AddText}>+</Text>
                      </View>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  keyboardAvoidingContainer: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: responsiveHeight(2),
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 16,
    paddingHorizontal: 16,
    height: 48,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    height: responsiveHeight(5),
    width: '90%',
    borderRadius: responsiveWidth(2),
    marginHorizontal: '5%',
    marginTop: responsiveHeight(4),
    marginBottom: responsiveHeight(1),
    color: 'black',
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#F5F5F5',
    paddingHorizontal: responsiveWidth(1),
    elevation: 0,
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: {width: 0, height: 0},
    display: 'flex',
    flexDirection: 'row',
  },
  searchImg: {
    width: 20,
    height: 20,
    alignSelf: 'center',
    marginLeft: responsiveWidth(5),
  },
  textInput: {
    height: responsiveHeight(5),
    width: responsiveWidth(80),
    color: 'black',
    paddingLeft: responsiveWidth(5),
  },
  dateRangeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: '5%',
    marginTop: responsiveHeight(1),
    marginBottom: responsiveHeight(2),
  },
  dateInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    width: '47%',
  },
  dateInputLabel: {
    color: '#333',
    fontSize: responsiveFontSize(1.5),
  },
  placeholderText: {
    color: '#666',
  },
  listContainer: {
    flexGrow: 1,
    paddingHorizontal: responsiveWidth(4),
    marginHorizontal: responsiveWidth(4),
  },
  emptyListContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyIconContainer: {
    width: responsiveWidth(20),
    height: responsiveHeight(20),
    borderRadius: 40,
    backgroundColor: '#F0E6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
    width:responsiveWidth(100),

    
  },
  invoiceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  invoiceItemContent: {
    flex: 1,
  },
  invoiceItemTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  invoiceItemDate: {
    fontSize: 14,
    color: '#666',
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  invoiceItemAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6C33A3',
    marginRight: 8,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#6C33A3',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  fabText: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  flatListStyle: {
    flex: 1,
    marginBottom: responsiveHeight(2), // Add some bottom margin to avoid overlap
  },
  
  fabContainer: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    width: 56,
    height: 56,
    zIndex: 999, // Ensure the FAB stays on top
  },
  
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#6C33A3',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  calendarIcon: {
    width: 15,
    height: 15,
    alignSelf: 'center',
  },

  AddButton: {
    position: 'absolute',
    bottom: responsiveHeight(5),
    right: responsiveWidth(8),
    alignItems: 'center',
    justifyContent: 'center',
  },

  AddButtonCircular: {
    height: responsiveHeight(6), // Adjust size for a circular shape
    width: responsiveHeight(6), // Match width to height for a perfect circle
    backgroundColor: '#7A41B2', // Button background color
    justifyContent: 'center', // Center the "+" sign vertically
    alignItems: 'center', // Center the "+" sign horizontally
    borderRadius: responsiveHeight(3.5), // Half of height for a perfect circle
  },

  AddText: {
    color: 'white', // "+" sign color
    fontSize: responsiveFontSize(3.5), // Size of the "+" sign
    fontWeight: '400', // Bold text
    textAlign: 'center',
  },
});

export default InvoicesList;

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
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useIsFocused } from '@react-navigation/native';

interface Invoice {
  invoiceId: string;
  clientName: string;
  invoiceDate: string;
  dateCreated: string; 
  totalInvoiceAmount: number;
  totalBeforeDiscount?: number;
  totalDiscount?: number;
  defaultServiceAmount?: number;
  afterDiscountServiceAmount?: number;
  clientPhoneNumber?: string;
  clientEmail?: string;
  clientGender?: string;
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
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const isFocused = useIsFocused();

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

  useEffect(() => {
    if (isFocused && customerId && salonId) {
      fetchInvoices(customerId, salonId);
    }
  }, [isFocused, customerId, salonId]);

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

      const formattedStartDate = startDate.toISOString().split('T')[0];
      const formattedEndDate = endDate.toISOString().split('T')[0];
      
      const response = await getAllInvoice(customerId, salonId, formattedStartDate);
      
      if (response && response.data) {
        let formattedInvoices = Array.isArray(response.data) ? response.data.map((invoice: any) => {
          // Format services array
          const services = Array.isArray(invoice.services) ? invoice.services.map((service: any) => ({
            serviceId: service.serviceId || '',
            serviceName: service.serviceName || '',
            serviceAmount: Number(service.serviceAmount) || 0,
            count: Number(service.quantity) || 1,
            employeeId: service.employee?.[0]?.employeeId || '',
            employeeName: service.employee?.[0]?.employeeName || '',
            employeeCommission: service.employee?.[0]?.employeeCommission || 0
          })) : [];

          // Format invoice data
          return {
            invoiceId: invoice.invoiceId || '',
            clientName: invoice.clientName || '-',
            dateCreated: invoice.dateCreated ? invoice.dateCreated.split('/').join('/') : new Date().toLocaleDateString(),
            totalInvoiceAmount: Number(invoice.totalInvoiceAmount) || Number(invoice.afterDiscountServiceAmount) || 0,
            totalBeforeDiscount: Number(invoice.totalBeforeDiscount) || 0,
            totalDiscount: Number(invoice.totalDiscount) || 0,
            defaultServiceAmount: Number(invoice.defaultServiceAmount) || 0,
            afterDiscountServiceAmount: Number(invoice.afterDiscountServiceAmount) || 0,
            clientPhoneNumber: invoice.clientPhoneNumber || '',
            clientEmail: invoice.clientEmail || '',
            clientGender: invoice.clientGender || 'Other',
            discountType: invoice.discountType || 'none',
            discount: Number(invoice.discount) || 0,
            paymentMethod: invoice.paymentMethod || 'Cash',
            clientId: invoice.clientId || '',
            services: services
          };
        }) : [];

        // Sort by dateCreated descending (newest first)
        formattedInvoices = formattedInvoices.sort((a: any, b: any) => {
          const dateA = new Date(a.dateCreated.split('/').reverse().join('-'));
          const dateB = new Date(b.dateCreated.split('/').reverse().join('-'));
          return dateB.getTime() - dateA.getTime();
        });

        console.log('Formatted Invoices:', JSON.stringify(formattedInvoices, null, 2));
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
        if (dateStr.match(/^\d{2}\/\d{2}\/\d{4}$/)) {
          return dateStr;
        }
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

  const isDateInRange = (dateStr: string) => {
    if (!dateStr) return true;
    
    try {
      const [day, month, year] = dateStr.split('/').map(num => parseInt(num));
      const invoiceDate = new Date(year, month - 1, day);
      invoiceDate.setHours(0, 0, 0, 0);
      
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      
      return invoiceDate >= start && invoiceDate <= end;
    } catch (error) {
      console.error('Error parsing date:', dateStr, error);
      return true;
    }
  };

  const clearDateSelection = () => {
    setStartDate(new Date());
    setEndDate(new Date());
    setDatesSelected(false);
    fetchInvoices(customerId, salonId);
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
    const matchesDateRange = datesSelected ? isDateInRange(invoice.dateCreated) : true;
    return matchesSearch && matchesDateRange;
  });

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Image
        source={require('../../assets/Images/MaskGroup.png')}
        style={styles.emptyStateImage}
      />
      <Text style={styles.emptyStateTitle}>
        {datesSelected ? 'No invoices found for selected dates' : 'No Invoices added yet'}
      </Text>
      <Text style={styles.emptyStateSubtitle}>
        {datesSelected
          ? 'No invoices found between selected dates.\nTry a different date range!'
          : "Looks like you haven't added any invoices yet.\nTap '+' to add an invoice!"}
      </Text>
    </View>
  );

  const renderInvoiceItem = ({ item }: { item: Invoice }) => {
    // Format the invoice data for navigation to match API response format
    const formattedInvoice = {
      id: item.invoiceId,
      customer: {
        name: item.clientName ,
        phone: item.clientPhoneNumber,
        email: item.clientEmail,
        gender: item.clientGender
      },
      services: item.services ,
      total: Number(item.totalInvoiceAmount),
      totalBeforeDiscount: Number(item.totalBeforeDiscount) ,
      totalDiscount: Number(item.totalDiscount) ,
      defaultServiceAmount: Number(item.defaultServiceAmount) ,
      afterDiscountServiceAmount: Number(item.afterDiscountServiceAmount),
      discount: item.discountType && item.discount ? {
        type: item.discountType.toLowerCase() as 'none' | 'flat' | 'percentage',
        value: Number(item.discount)
      } : undefined,
      paymentMode: item.paymentMethod 
        ? item.paymentMethod.charAt(0).toUpperCase() + item.paymentMethod.slice(1).toLowerCase()
        : 'Cash',
      date: item.dateCreated || new Date().toLocaleDateString(),
      customerId: customerId,
      salonId: salonId,
      clientId: item.clientId || ''
    };

    return (
      <TouchableOpacity
        style={styles.invoiceCard}
        onPress={() => {
          console.log('Navigating to InvoicePreview with data:', JSON.stringify(formattedInvoice, null, 2));
          navigation.navigate('InvoicePreview', {
            invoice: formattedInvoice,
            mode: 'view'
          });
        }}
      >
        <View style={styles.invoiceCardHeader}>
          <View style={styles.invoiceIconCircle}>
            <Image
              source={
                item.clientGender === 'Female'
                  ? require('../../assets/Icons/femaleAvatar.png')
                  : item.clientGender === 'Male'
                  ? require('../../assets/Icons/maleAvatar.png')
                  : require('../../assets/Icons/userAvatar.png')
              }
              style={styles.invoiceIcon}
            />
          </View>
          <View style={styles.invoiceInfo}>
            <Text style={styles.invoiceName}>
              {item.clientName.charAt(0).toUpperCase() + item.clientName.slice(1)}
            </Text>
            <Text style={styles.invoiceDate}>
              {formatInvoiceDate(item.dateCreated)}
            </Text>
          </View>
          <View style={styles.invoiceAmountContainer}>
            <Text style={styles.invoiceAmount}>
              ₹ {formatIndianCurrency(item.totalInvoiceAmount)}
            </Text>
            <MaterialIcons name="chevron-right" size={24} color="#666" />
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6C33A3" />
      </View>
    );
  }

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
          placeholder="Search by name"
          placeholderTextColor="#7A92A5"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <View style={styles.dateRangeContainer}>
        <View style={styles.dateInputWrapper}>
          <TouchableOpacity
            style={styles.dateInput}
            onPress={() => setShowStartPicker(true)}
          >
            <Text style={[styles.dateInputLabel, !datesSelected && styles.placeholderText]}>
              {datesSelected ? 
                `${String(startDate.getDate()).padStart(2, '0')}/${String(startDate.getMonth() + 1).padStart(2, '0')}/${startDate.getFullYear()}` 
                : 'Start date'}
            </Text>
            <Image
              source={require('../../assets/Icons/inputfieldCalendar.png')}
              style={styles.calendarIcon}
            />
          </TouchableOpacity>
          {datesSelected && (
            <TouchableOpacity onPress={clearDateSelection} style={styles.clearButton}>
              <MaterialIcons name="close" size={20} color="#666" />
            </TouchableOpacity>
          )}
        </View>
        <View style={styles.dateInputWrapper}>
          <TouchableOpacity
            style={styles.dateInput}
            onPress={() => setShowEndPicker(true)}
          >
            <Text style={[styles.dateInputLabel, !datesSelected && styles.placeholderText]}>
              {datesSelected ? 
                `${String(endDate.getDate()).padStart(2, '0')}/${String(endDate.getMonth() + 1).padStart(2, '0')}/${endDate.getFullYear()}`
                : 'End date'}
            </Text>
            <Image
              source={require('../../assets/Icons/inputfieldCalendar.png')}
              style={styles.calendarIcon}
            />
          </TouchableOpacity>
        </View>
      </View>

      {showStartPicker && (
        <DateTimePicker
          value={startDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={(event, selectedDate) => {
            setShowStartPicker(false);
            if (selectedDate) {
              setStartDate(selectedDate);
              setDatesSelected(true);
            }
          }}
        />
      )}

      {showEndPicker && (
        <DateTimePicker
          value={endDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={(event, selectedDate) => {
            setShowEndPicker(false);
            if (selectedDate) {
              setEndDate(selectedDate);
              setDatesSelected(true);
            }
          }}
        />
      )}

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8A2BE2" />
          <Text style={styles.loadingText}>Loading Invoices...</Text>
        </View>
      ) : filteredInvoices.length === 0 ? (
        renderEmptyState()
      ) : (
        <FlatList
          data={filteredInvoices}
          keyExtractor={(item) => item.invoiceId || Math.random().toString()}
          renderItem={renderInvoiceItem}
          contentContainerStyle={styles.listContainer}
        />
      )}

      {!keyboardVisible && (
        <TouchableOpacity onPress={() => navigation.navigate('CreateInvoice')} style={styles.AddButton}>
          <LinearGradient
            colors={['#E194D3', '#273186']}
            start={{x: 0.65, y: 0.95}}
            end={{x: 0.41, y: 0.01}}
            locations={[0, 1]}
            style={styles.AddButtonGradient}>
            <View style={styles.AddButtonCircular}>
              <Text style={styles.AddText}>+</Text>
            </View>
          </LinearGradient>
        </TouchableOpacity>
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
  dateRangeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: '5%',
    marginTop: responsiveHeight(1),
    marginBottom: responsiveHeight(2),
    marginHorizontal: responsiveWidth(3),
  },
  dateInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '47%',
  },
  dateInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F5F5F5',
    flex: 1,
    height: responsiveHeight(5),
    borderRadius: responsiveWidth(2),
    paddingHorizontal: responsiveWidth(3),
  },
  dateInputLabel: {
    fontSize: responsiveFontSize(1.5),
    color: 'black',
  },
  placeholderText: {
    color: 'grey',
  },
  calendarIcon: {
    width: 15,
    height: 15,
    opacity: 0.5,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#8A2BE2',
    fontSize: 15,
    fontWeight: '500',
    marginTop: 5,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyStateImage: {
    height: responsiveHeight(20),
    width: responsiveWidth(43),
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginTop: 24,
    marginBottom: 8,
  },
  emptyStateSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  listContainer: {
    // paddingHorizontal: responsiveWidth(4),
    paddingBottom: responsiveHeight(10),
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
    marginHorizontal: responsiveWidth(8),
  },
  invoiceCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  invoiceIconCircle: {
    width: responsiveWidth(10),
    height: responsiveWidth(10),
    borderRadius: responsiveWidth(5),
    backgroundColor: '#F4F6F8',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  invoiceIcon: {
    width: responsiveWidth(7),
    height: responsiveWidth(7),
  },
  invoiceInfo: {
    flex: 1,
    marginLeft: responsiveWidth(3),
  },
  invoiceName: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
    color: '#1A1A1A',
  },
  invoiceDate: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
    marginTop: 2,
  },
  invoiceAmountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  invoiceAmount: {
    fontSize: responsiveFontSize(1.7),
    color: '#000',
    marginRight: 10,
    fontWeight: '500',
  },
  AddButton: {
    position: 'absolute',
    bottom: responsiveHeight(4),
    right: responsiveWidth(8),
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  AddButtonGradient: {
    borderRadius: responsiveHeight(3.5),
    overflow: 'hidden',
  },
  AddButtonCircular: {
    height: responsiveHeight(6),
    width: responsiveHeight(6),
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: responsiveHeight(3.5),
  },
  AddText: {
    color: 'white',
    fontSize: responsiveFontSize(3.5),
    fontWeight: '600',
    textAlign: 'center',
    marginTop: -2,
  },
  clearButton: {
    marginLeft: responsiveWidth(2),
    width: responsiveWidth(5),
    height: responsiveWidth(5),
    borderRadius: responsiveWidth(2.5),
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default InvoicesList;

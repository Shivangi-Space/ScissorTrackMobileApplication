import React, {useState, useCallback, useEffect} from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, ActivityIndicator, Linking, Platform, FlatList, ScrollView } from 'react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import { getAllClientList, getSingleClient, getSingleInvoice } from '../../Store/Api';
import Toast from 'react-native-toast-message';
import LinearGradient from 'react-native-linear-gradient';
import moment from 'moment';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import DateTimePicker from '@react-native-community/datetimepicker';

// Define types for route params
type SingleCustomerRouteParams = {
  client: any;
};

const SingleCustomerScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedTab, setSelectedTab] = useState<string>('Invoices');
  const [dateRange, setDateRange] = useState('today');
  const [selectedServiceFilter, setSelectedServiceFilter] = useState('all');
  const [client, setClient] = useState(route.params?.client ?? { 
    clientName: '-', 
    clientPhoneNumber: '-',
    clientEmail: '-',
    clientGender: '-',
    clientDOB: '-',
    clientStatus: 'Inactive',
    status: 'Inactive',
    dateCreated: '-',
    customerId: '',
    salonId: '',
    clientId: '',
    services: [],
    invoiceHistory: []
  });

  // Mock data for cards - replace with actual API calls
  const [cardData, setCardData] = useState({
    serviceCount: 0,
    invoiceCount: 0,
    totalDiscount: 0,
    totalAmount: 0,
  });

  const [invoiceList, setInvoiceList] = useState<any[]>([]);
  const [serviceList, setServiceList] = useState<any[]>([]);
  const [uniqueServices, setUniqueServices] = useState<string[]>([]);
  const [filteredServiceList, setFilteredServiceList] = useState<any[]>([]);
  const [filteredInvoiceList, setFilteredInvoiceList] = useState<any[]>([]);

  // Custom date picker states
  const [showCustomDatePicker, setShowCustomDatePicker] = useState(false);
  const [customStartDate, setCustomStartDate] = useState<Date | null>(null);
  const [customEndDate, setCustomEndDate] = useState<Date | null>(null);
  const [customDatePickerType, setCustomDatePickerType] = useState<'start' | 'end' | null>(null);

  const refreshData = async () => {
    try {
      setIsLoading(true);
      const response = await getSingleClient(
        client.customerId,
        client.salonId,
        client.clientId
      );
      
      console.log('Raw API Response:', JSON.stringify(response.data, null, 2));
      
      if (response?.data && response.statuscode === 200) {
        const updatedClient = {
          ...response.data,
          clientEmail: response.data.clientEmail || '-',
          clientGender: response.data.clientGender || '-',
          clientDOB: response.data.clientDOB || '-',
          services: response.data.services || [],
          invoiceHistory: response.data.invoiceHistory || []
        };
        
        console.log('Processed Customer Data:', JSON.stringify({
          customerId: updatedClient.customerId,
          salonId: updatedClient.salonId,
          clientId: updatedClient.clientId,
          clientName: updatedClient.clientName,
          clientEmail: updatedClient.clientEmail,
          clientPhoneNumber: updatedClient.clientPhoneNumber,
          clientGender: updatedClient.clientGender,
          clientDOB: updatedClient.clientDOB,
          clientStatus: updatedClient.clientStatus,
          services: updatedClient.services,
          dateCreated: updatedClient.dateCreated,
          status: updatedClient.status,
          invoiceHistory: updatedClient.invoiceHistory
        }, null, 2));
        
        setClient(updatedClient);
        
        // Process invoice data like Customerinvoice.tsx
        if (updatedClient.invoiceHistory && Array.isArray(updatedClient.invoiceHistory)) {
          const uniqueInvoicesMap = new Map();
          
          updatedClient.invoiceHistory.forEach((invoice: any) => {
            if (!uniqueInvoicesMap.has(invoice.invoiceId)) {
              const amount = invoice.totalInvoiceAmount || invoice.totalAmount || 0;
              const discountAmount = invoice.discountAmount || invoice.discount || 0;
              uniqueInvoicesMap.set(invoice.invoiceId, {
                id: invoice.invoiceId || `invoice-${Date.now()}`,
                date: invoice.invoiceDate || invoice.date || '-',
                amount: amount.toString(),
                discountAmount: discountAmount.toString(),
                isNegative: amount < 0,
                clientName: updatedClient.clientName || '-',
                clientGender: updatedClient.clientGender || '-',
                clientId: updatedClient.clientId || '',
                clientPhoneNumber: updatedClient.clientPhoneNumber || '',
                clientEmail: updatedClient.clientEmail || '',
                services: invoice.services || [],
                products: invoice.products || [],
                totalAmount: amount,
                invoiceId: invoice.invoiceId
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
          setInvoiceList(invoiceData);
          
          // Update card data after processing invoice list
          updateCardData(updatedClient, dateRange);
        } else {
          // If no invoice history, still update card data
          updateCardData(updatedClient, dateRange);
        }
        
        // Update lists
        setServiceList(updatedClient.services || []);
        
        // Extract unique service names
        const services = updatedClient.services || [];
        const serviceNames = services.map((service: any) => {
          const name = service.serviceName;
          return typeof name === 'string' ? name : 'Unknown Service';
        });
        const uniqueServiceNames = [...new Set(serviceNames)] as string[];
        setUniqueServices(['all', ...uniqueServiceNames]);
        
        // Apply service filter
        applyServiceFilter(services, selectedServiceFilter);
      }
    } catch (error) {
      console.error('Error refreshing data:', error);
      Toast.show({
        text1: 'Error fetching customer data',
        text1Style: {fontSize: 16},
        type: 'error',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const updateCardData = (clientData: any, range: string) => {
    let startDate, endDate;
    const now = moment();
    
    switch (range) {
      case 'today':
        startDate = now.clone().startOf('day');
        endDate = now.clone().endOf('day');
        break;
      case 'week':
        // Last 7 days including today
        startDate = now.clone().subtract(6, 'days').startOf('day');
        endDate = now.clone().endOf('day');
        break;
      case 'month':
        startDate = now.clone().startOf('month');
        endDate = now.clone().endOf('month');
        break;
      case 'custom':
        // Use custom selected dates
        if (customStartDate && customEndDate) {
          startDate = moment(customStartDate).startOf('day');
          endDate = moment(customEndDate).endOf('day');
        } else {
          // Fallback to last 30 days if no custom dates selected
          startDate = now.clone().subtract(30, 'days');
          endDate = now.clone();
        }
        break;
      default:
        startDate = now.clone().startOf('day');
        endDate = now.clone().endOf('day');
    }

    console.log('Date Range Filter:', {
      range,
      startDate: startDate.format('DD/MM/YYYY'),
      endDate: endDate.format('DD/MM/YYYY'),
      customStartDate: customStartDate ? moment(customStartDate).format('DD/MM/YYYY') : null,
      customEndDate: customEndDate ? moment(customEndDate).format('DD/MM/YYYY') : null
    });

    // Filter services based on date range
    const filteredServices = (clientData.services || []).filter((service: any) => {
      // Use dateCreated from employee data or fallback to current date
      const serviceDate = service.employee && service.employee[0] && service.employee[0].dateCreated 
        ? moment(service.employee[0].dateCreated)
        : moment(); // Fallback to current date if no date available
      
      return serviceDate.isBetween(startDate, endDate, 'day', '[]');
    });

    // Filter invoices based on date range
    const filteredInvoices = (invoiceList || []).filter((invoice: any) => {
      const invoiceDate = moment(invoice.date, 'DD/MM/YYYY');
      return invoiceDate.isBetween(startDate, endDate, 'day', '[]');
    });

    // Calculate totals using the filtered data
    const totalAmount = filteredInvoices.reduce((sum: number, invoice: any) => 
      sum + (parseFloat(invoice.amount) || 0), 0);
    
    // Calculate total discount from filtered services data
    const totalDiscount = filteredServices.reduce((sum: number, service: any) => 
      sum + (parseFloat(service.serviceDiscount) || 0), 0);

    console.log('Card Data Calculation:', {
      range,
      startDate: startDate.format('DD/MM/YYYY'),
      endDate: endDate.format('DD/MM/YYYY'),
      filteredServices: filteredServices.length,
      filteredInvoices: filteredInvoices.length,
      totalAmount,
      totalDiscount,
      services: filteredServices.map((s: any) => ({ 
        name: s.serviceName, 
        amount: s.serviceAmount, 
        discount: s.serviceDiscount,
        date: s.employee?.[0]?.dateCreated ? moment(s.employee[0].dateCreated).format('DD/MM/YYYY') : 'No date'
      })),
      invoices: filteredInvoices.map(inv => ({ date: inv.date, amount: inv.amount }))
    });

    setCardData({
      serviceCount: filteredServices.length,
      invoiceCount: filteredInvoices.length,
      totalDiscount: totalDiscount,
      totalAmount: totalAmount
    });
  };

  const applyServiceFilter = (services: any[], filter: string) => {
    if (filter === 'all') {
      setFilteredServiceList(services);
    } else {
      const filtered = services.filter((service: any) => 
        service.serviceName === filter
      );
      setFilteredServiceList(filtered);
    }
  };

  const applyDateRangeFilter = () => {
    let startDate, endDate;
    const now = moment();
    
    switch (dateRange) {
      case 'today':
        startDate = now.clone().startOf('day');
        endDate = now.clone().endOf('day');
        break;
      case 'week':
        // Last 7 days including today
        startDate = now.clone().subtract(6, 'days').startOf('day');
        endDate = now.clone().endOf('day');
        break;
      case 'month':
        startDate = now.clone().startOf('month');
        endDate = now.clone().endOf('month');
        break;
      case 'custom':
        // Use custom selected dates
        if (customStartDate && customEndDate) {
          startDate = moment(customStartDate).startOf('day');
          endDate = moment(customEndDate).endOf('day');
        } else {
          // Fallback to last 30 days if no custom dates selected
          startDate = now.clone().subtract(30, 'days');
          endDate = now.clone();
        }
        break;
      default:
        startDate = now.clone().startOf('day');
        endDate = now.clone().endOf('day');
    }

    // Filter invoice list
    const filteredInvoices = (invoiceList || []).filter((invoice: any) => {
      const invoiceDate = moment(invoice.date, 'DD/MM/YYYY');
      return invoiceDate.isBetween(startDate, endDate, 'day', '[]');
    });

    // Filter service list
    const filteredServices = (serviceList || []).filter((service: any) => {
      const serviceDate = service.employee && service.employee[0] && service.employee[0].dateCreated 
        ? moment(service.employee[0].dateCreated)
        : moment();
      return serviceDate.isBetween(startDate, endDate, 'day', '[]');
    });

    setFilteredInvoiceList(filteredInvoices);
    setFilteredServiceList(filteredServices);

    console.log('List Filtering:', {
      dateRange,
      startDate: startDate.format('DD/MM/YYYY'),
      endDate: endDate.format('DD/MM/YYYY'),
      originalInvoices: invoiceList?.length || 0,
      filteredInvoices: filteredInvoices.length,
      originalServices: serviceList?.length || 0,
      filteredServices: filteredServices.length
    });
  };

  const handleCustomDateSelect = (type: 'start' | 'end') => {
    setCustomDatePickerType(type);
    setShowCustomDatePicker(true);
  };

  const handleCustomDateChange = (event: any, selectedDate?: Date) => {
    setShowCustomDatePicker(false);
    
    if (event.type === 'set' && selectedDate) {
      if (customDatePickerType === 'start') {
        setCustomStartDate(selectedDate);
        // If end date is before start date, clear end date
        if (customEndDate && selectedDate > customEndDate) {
          setCustomEndDate(null);
        }
      } else if (customDatePickerType === 'end') {
        setCustomEndDate(selectedDate);
      }
    }
    
    setCustomDatePickerType(null);
  };

  const clearCustomDates = () => {
    setCustomStartDate(null);
    setCustomEndDate(null);
    applyDateRangeFilter();
    updateCardData(client, dateRange);
  };

  useFocusEffect(
    useCallback(() => {
      refreshData();
    }, [])
  );

  // Apply date range filter when dateRange changes
  useEffect(() => {
    if (invoiceList.length > 0 || serviceList.length > 0) {
      applyDateRangeFilter();
      updateCardData(client, dateRange);
    }
  }, [dateRange, invoiceList, serviceList]);

  // Apply filter when custom dates change
  useEffect(() => {
    if (dateRange === 'custom' && (customStartDate || customEndDate)) {
      applyDateRangeFilter();
      updateCardData(client, dateRange);
    }
  }, [customStartDate, customEndDate, dateRange]);

  const handleCall = () => {
    const phoneNumber = client.clientPhoneNumber;
    if (phoneNumber) {
      Linking.openURL(`tel:${phoneNumber}`);
    }
  };

  const formatToINR = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const capitalizeFirstLetter = (str: string) => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  const getAvatarByGender = (gender?: string) => {
    if (!gender) return require('../../assets/Icons/userAvatar.png');
    const g = gender.toLowerCase();
    if (g === 'male') return require('../../assets/Icons/maleAvatar.png');
    if (g === 'female') return require('../../assets/Icons/femaleAvatar.png');
    return require('../../assets/Icons/userAvatar.png');
  };

  const convertDateFormat = (dateStr: string) => {
    if (!dateStr || !dateStr.includes('/')) return dateStr;
    const [day, month, year] = dateStr.split('/');
    return `${year}/${month}/${day}`;
  };

  const formatIndianCurrency = (num: number) => {
    return num.toLocaleString('en-IN');
  };

  const renderInvoiceItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.invoiceCard}
      onPress={async () => {
        try {
          console.log('🔍 Fetching invoice details for:', {
            customerId: item.clientId,
            salonId: client.salonId,
            invoiceId: item.id,
            invoiceDate: convertDateFormat(item.date)
          });

          const response = await getSingleInvoice(
            item.clientId || '',
            client.salonId,
            item.id,
            convertDateFormat(item.date)
          );

          console.log('📄 API Response:', response);

          if (response?.data && response.statuscode === 200) {
            const navigationParams = {
              customerId: item.clientId || '',
              salonId: client.salonId,
              invoiceId: item.id,
              invoiceDate: convertDateFormat(item.date),
              invoiceData: response.data,
              serviceData: client?.services || [] // Pass service data
            };
            
            console.log('✅ Navigating with fetched data:', navigationParams);
            navigation.navigate('SingleCustomerInvoiceDetail' as never, navigationParams as never);
          } else {
            console.log('❌ No data from API, using list data');
            // Fallback to list data if API fails
            const navigationParams = {
              customerId: item.clientId || '',
              salonId: client.salonId,
              invoiceId: item.id,
              invoiceDate: convertDateFormat(item.date),
              invoiceData: item,
              serviceData: client?.services || [] // Pass service data
            };
            navigation.navigate('SingleCustomerInvoiceDetail' as never, navigationParams as never);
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
            salonId: client.salonId,
            invoiceId: item.id,
            invoiceDate: convertDateFormat(item.date),
            invoiceData: item,
            serviceData: client?.services || [] // Pass service data
          };
          navigation.navigate('SingleCustomerInvoiceDetail' as never, navigationParams as never);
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
              style={styles.avatarImagee}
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
          <Image
            source={require('../../assets/Icons/arrowleft.png')}
            style={styles.chevronIcon}
          />
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderServiceItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.invoiceCard}
      onPress={() => navigation.navigate('SingleService' as never, { service: item } as never)}
    >
      <View style={styles.invoiceHeader}>
        <View style={styles.avatarSection}>
          <View style={styles.avatarContainer}>
            <Image
              source={require('../../assets/Images/Vector.png')}
              style={styles.avatarImage}
            />
          </View>
          <View>
            <Text style={styles.clientName}>
              {item.serviceName ? 
                item.serviceName.split(' ')[0].replace(/[^a-zA-Z]/g, '').charAt(0).toUpperCase() + 
                item.serviceName.split(' ')[0].replace(/[^a-zA-Z]/g, '').slice(1).toLowerCase() 
                : 'Service'}
            </Text>
            <Text style={styles.dateText}>
              {moment(item.serviceDate || item.createdAt).format('DD/MM/YYYY')}
            </Text>
          </View>
        </View>
        <View style={styles.amountContainer}>
          <Text style={styles.amountText}>
            ₹ {formatIndianCurrency(parseFloat(item.serviceAmount) || 0)}
          </Text>
          <Image
            source={require('../../assets/Icons/arrowleft.png')}
            style={styles.chevronIcon}
          />
        </View>
      </View>
    </TouchableOpacity>
  );

  if (isLoading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#884EA0" />
        <Text style={styles.loadingText}>Loading Customer Details...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Gradient Header */}
      <LinearGradient
        colors={['#E194D3', '#273186']}
        start={{ x: 0.65, y: 0.95 }}
        end={{ x: 0.41, y: 0.01 }}
        locations={[0, 1]}
        style={styles.headerGradient}
      >
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Image
              source={require('../../assets/Icons/arrowleft.png')}
              style={styles.backIcon}
            />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>
              {capitalizeFirstLetter(client.clientName)}
            </Text>
            <Text style={styles.headerSubtitle}>
              {client.clientPhoneNumber}
            </Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={() => navigation.navigate('CustomerProfile' as never, { client } as never)}
              style={styles.headerButton}
            >
              <Image
                source={getAvatarByGender(client.clientGender)}
                style={styles.profileIcon}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleCall}
              style={[styles.headerButton, { marginLeft: responsiveWidth(2) }]}
            >
              <Image
                source={require('../../assets/Icons/Phone.png')}
                style={styles.callIcon}
              />
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

      {/* Cards Container */}
      <View style={styles.cardContainer}>
        <View style={styles.cardRow}>
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>Service Count</Text>
              <Text style={styles.cardValue}>
                {cardData.serviceCount}
              </Text>
            </View>
          </View>
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>Invoice Count</Text>
              <Text style={styles.cardValue}>
                {cardData.invoiceCount}
              </Text>
            </View>
          </View>
        </View>
        <View style={styles.cardRow}>
         
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>Total income generated</Text>
              <Text style={styles.cardValue}>
                {formatToINR(cardData.totalAmount)}
              </Text>
            </View>
          </View>
           <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>Total Discount Given</Text>
              <Text style={styles.cardValue}>
                {formatToINR(cardData.totalDiscount)}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Tab Container */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'Invoices' && styles.activeTab]}
          onPress={() => setSelectedTab('Invoices')}
        >
          <Text style={[
            styles.tabText,
            selectedTab === 'Invoices' && styles.activeTabText,
          ]}>
            Invoices
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'Services' && styles.activeTab]}
          onPress={() => setSelectedTab('Services')}
        >
          <Text style={[
            styles.tabText,
            selectedTab === 'Services' && styles.activeTabText,
          ]}>
            Services Taken
          </Text>
        </TouchableOpacity>
      </View>

      {/* Date Range Selector - styled like tabs - only show for Invoices tab */}
      {selectedTab === 'Invoices' && (
        <View style={styles.dateRangeContainer}>
          <View style={styles.dateRangeTabContainer}>
            {['today', 'week', 'month', 'custom'].map((range) => (
              <TouchableOpacity
                key={range}
                style={[
                  styles.dateRangeTab,
                  dateRange === range && styles.activeDateRangeTab
                ]}
                onPress={() => {
                  setDateRange(range);
                  // Update card data immediately when date range changes
                  setTimeout(() => {
                    updateCardData(client, range);
                  }, 100);
                }}
              >
                <Text style={[
                  styles.dateRangeTabText,
                  dateRange === range && styles.activeDateRangeTabText
                ]}>
                  {range.charAt(0).toUpperCase() + range.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          
          {/* Custom Date Picker UI - only show when custom is selected */}
          {dateRange === 'custom' && (
            <View style={styles.customDateContainer}>
              <View style={styles.customDateRow}>
                <TouchableOpacity
                  style={[styles.customDateButton, customStartDate && styles.customDateButtonActive]}
                  onPress={() => handleCustomDateSelect('start')}
                >
                  <Text style={styles.customDateButtonText}>
                    {customStartDate ? moment(customStartDate).format('DD/MM/YYYY') : 'Start Date'}
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.customDateButton, customEndDate && styles.customDateButtonActive]}
                  onPress={() => handleCustomDateSelect('end')}
                >
                  <Text style={styles.customDateButtonText}>
                    {customEndDate ? moment(customEndDate).format('DD/MM/YYYY') : 'End Date'}
                  </Text>
                </TouchableOpacity>
                
                {(customStartDate || customEndDate) && (
                  <TouchableOpacity
                    style={styles.clearCustomDateButton}
                    onPress={clearCustomDates}
                  >
                    <MaterialIcons name="clear" size={20} color="#666" />
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}
        </View>
      )}

      {/* Service Filter - styled like range filter tabs - only show for Services tab */}
      {selectedTab === 'Services' && uniqueServices.length > 1 && (
        <View style={styles.serviceFilterContainer}>
          <View style={styles.serviceFilterTabContainer}>
            {uniqueServices.map((serviceName) => (
              <TouchableOpacity
                key={serviceName}
                style={[
                  styles.serviceFilterTab,
                  selectedServiceFilter === serviceName && styles.activeServiceFilterTab
                ]}
                onPress={() => {
                  setSelectedServiceFilter(serviceName);
                  applyServiceFilter(serviceList, serviceName);
                }}
              >
                <Text style={[
                  styles.serviceFilterTabText,
                  selectedServiceFilter === serviceName && styles.activeServiceFilterTabText
                ]}>
                  {serviceName === 'all' ? 'All Services' : 
                    serviceName.charAt(0).toUpperCase() + serviceName.slice(1).toLowerCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* List */}
      {isLoading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#7D3C98" />
          <Text style={styles.loadingText}>
            Loading {selectedTab === 'Invoices' ? 'invoices' : 'services'}...
          </Text>
        </View>
      ) : (
        <FlatList
          data={selectedTab === 'Invoices' ? filteredInvoiceList : filteredServiceList}
          keyExtractor={(item, index) => `${selectedTab}-${item.id || item.invoiceId || index}`}
          renderItem={selectedTab === 'Invoices' ? renderInvoiceItem : renderServiceItem}
          ListEmptyComponent={() => (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                {selectedTab === 'Invoices'
                  ? 'No invoices found for this customer'
                  : 'No services found for this customer'}
              </Text>
            </View>
          )}
          style={styles.list}
        />
      )}

      {/* Custom Date Picker Modal */}
      {showCustomDatePicker && (
        <DateTimePicker
          value={customDatePickerType === 'start' ? (customStartDate || new Date()) : (customEndDate || new Date())}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleCustomDateChange}
          maximumDate={customDatePickerType === 'end' && customStartDate ? customStartDate : new Date()}
          minimumDate={customDatePickerType === 'start' && customEndDate ? customEndDate : undefined}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FB',
  },
  headerGradient: {
    paddingTop: responsiveHeight(2),
    paddingBottom: responsiveHeight(3),
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: responsiveWidth(3),
 
  },
  backButton: {
    marginLeft: responsiveWidth(1.8),
   
  },
  backIcon: {
    width: 28,
    height: 28,
  
  },
  headerContent: {
    flex: 1,
    marginLeft: responsiveWidth(4),
  },
  headerTitle: {
    fontSize: responsiveFontSize(2.4),
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: responsiveFontSize(1.6),
    color: '#fff',
    opacity: 0.8,
    marginTop: responsiveHeight(0.5),
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  headerButton: {
   marginRight: responsiveWidth(3),
   marginTop: responsiveHeight(0.5),
  },
  profileIcon: {
    width: responsiveWidth(10),
    height: responsiveWidth(10),
    borderRadius: 12,
    tintColor: '#fff',
  },
  callIcon: {
    width: responsiveWidth(5),
    height: responsiveWidth(7),
    tintColor: '#fff',
    marginTop: responsiveHeight(0.5),
  },
  dateRangeContainer: {
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(2),
  },
  dateRangeTabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 4,
    marginBottom: responsiveHeight(2),
  },
  dateRangeTab: {
    flex: 1,
    paddingVertical: responsiveHeight(1.5),
    alignItems: 'center',
    borderRadius: 10,
  },
  activeDateRangeTab: {
    backgroundColor: '#E194D3',
  },
  dateRangeTabText: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
    fontWeight: '500',
  },
  activeDateRangeTabText: {
    color: '#fff',
    fontWeight: '600',
  },
  cardContainer: {
    padding: responsiveWidth(3),
    marginTop: responsiveHeight(1),
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: responsiveHeight(2),
  },
  card: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: responsiveWidth(4),
    marginHorizontal: responsiveWidth(2),
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardContent: {
    alignItems: 'center',
  },
  cardLabel: {
    fontSize: responsiveFontSize(1.4),
    color: '#666',
    marginBottom: 4,
  },
  cardValue: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: 'bold',
    color: '#2D2D2D',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: responsiveWidth(4),
    borderRadius: 12,
    padding: 4,
    marginBottom: responsiveHeight(2),
  },
  tab: {
    flex: 1,
    paddingVertical: responsiveHeight(1.5),
    alignItems: 'center',
    borderRadius: 10,
  },
  activeTab: {
    backgroundColor: '#E194D3',
  },
  tabText: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#fff',
    fontWeight: '600',
  },
  list: {
    flex: 1,
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: responsiveHeight(2),
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: responsiveWidth(2),
    marginBottom: responsiveHeight(2),
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginHorizontal: responsiveWidth(5),
    marginTop: responsiveHeight(1),
  },
  avatarContainer: {
    marginRight: responsiveWidth(3),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F4F6F8',
    borderRadius: 60,
    width: responsiveWidth(10),
    height: responsiveWidth(10),
  },
  avatar: {
    width: responsiveWidth(8),
    height: responsiveWidth(8),
  },
  listItemContent: {
    flex: 1,
    marginLeft: responsiveWidth(3),
  },
  listItemName: {
    fontSize: responsiveFontSize(1.6),
    fontWeight: '500',
    color: '#2D2D2D',
  },
  listItemSubtext: {
    fontSize: responsiveFontSize(1.4),
    color: '#666',
    marginTop: 2,
  },
  chevronIcon: {
    width: responsiveWidth(5),
    height: responsiveWidth(5),

    transform: [{ rotate: '180deg' }],
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: responsiveHeight(10),
    height: responsiveHeight(40),
  },
  emptyText: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
    textAlign: 'center',
    alignSelf: 'center',
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#884EA0',
    fontWeight: '500',
  },
  serviceFilterContainer: {
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(2),
  },
  serviceFilterTabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 4,
    marginBottom: responsiveHeight(2),
  },
  serviceFilterTab: {
    flex: 1,
    paddingVertical: responsiveHeight(1.5),
    alignItems: 'center',
    borderRadius: 10,
  },
  activeServiceFilterTab: {
    backgroundColor: '#E194D3',
  },
  serviceFilterTabText: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
    fontWeight: '500',
  },
  activeServiceFilterTabText: {
    color: '#fff',
    fontWeight: '600',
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
    marginHorizontal: responsiveWidth(5),
    marginTop: responsiveHeight(1),
  },
  invoiceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  avatarSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarImage: {
    height: responsiveWidth(5),
    width: responsiveWidth(5),
    borderRadius: 50,
  },
  avatarImagee: {
    height: responsiveWidth(8),
    width: responsiveWidth(8),
    borderRadius: 50,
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
    color: '#FF0000',
  },
  customDateContainer: {
    padding: responsiveWidth(4),
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  customDateRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: responsiveWidth(20),
  },
  customDateButton: {
    padding: responsiveWidth(2),
    backgroundColor: '#F4F6F8',
    borderRadius: 10,
  },
  customDateButtonActive: {
    backgroundColor: '#E194D3',
  },
  customDateButtonText: {
    fontSize: responsiveFontSize(1.6),
    fontWeight: '500',
    color: '#666',
  },
  clearCustomDateButton: {
    padding: responsiveWidth(2),
    backgroundColor: '#F4F6F8',
    borderRadius: 10,
  },
});

export default SingleCustomerScreen;

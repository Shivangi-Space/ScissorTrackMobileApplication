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
import { useIsFocused, useNavigation, DrawerActions, useFocusEffect } from '@react-navigation/native';
import moment from 'moment';

interface Invoice {
  invoiceId: string;
  clientName: string;
  invoiceDate: Date;
  dateCreated: string;
  totalInvoiceAmount: number;
  totalBeforeDiscount?: number;
  totalDiscount?: number;
  defaultServiceAmount?: number;
  defaultProductAmount?: number;
  afterDiscountServiceAmount?: number;
  afterDiscountProductAmount?: number;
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
  products?: Array<{
    productId: string;
    productName: string;
    productAmount: number;
    count: number;
    employeeId?: string;
    employeeName?: string;
    employeeCommission?: number;
  }>;
}

const InvoicesList = () => {
  const navigation = useNavigation();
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

  const [userCustomerId, setUserCustomerId] = useState('');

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
    if (isFocused && customerId && salonId && datesSelected) {
      fetchInvoices(customerId, salonId);
    }
  }, [isFocused, customerId, salonId, datesSelected, startDate, endDate]);

  const formatIndianCurrency = (num: number) => {
    return num.toLocaleString('en-IN');
  };

  // const fetchInvoices = async (customerId: string, salonId: string) => {
  //   try {
  //     setIsLoading(true);

  //     // Always fetch all invoices without date filter
  //     const response = await getAllInvoice(customerId, salonId, '');
      
  //     console.log('Raw API Response:', JSON.stringify(response?.data, null, 2));
      
  //     if (response && response.data) {
  //       let formattedInvoices = Array.isArray(response.data) ? response.data.map((invoice: any) => {
  //         // Parse the date string to a Date object for sorting
  //         let invoiceDate: Date;
  //         try {
  //           if (invoice.dateCreated) {
  //             // Parse DD/MM/YYYY format
  //             const [day, month, year] = invoice.dateCreated.split('/').map(Number);
  //             invoiceDate = new Date(year, month - 1, day);
  //           } else {
  //             invoiceDate = new Date();
  //           }
  //         } catch (error) {
  //           console.error('Error parsing date:', invoice.dateCreated, error);
  //           invoiceDate = new Date();
  //         }

  //         // Log each invoice's raw data
  //         console.log('Processing invoice:', {
  //           id: invoice.invoiceId,
  //           clientName: invoice.clientName,
  //           dateCreated: invoice.dateCreated,
  //           parsedDate: invoiceDate,
  //           totalAmount: invoice.totalInvoiceAmount
  //         });

  //         // Format invoice data with all fields from API
  //         return {
  //           invoiceId: invoice.invoiceId || '',
  //           clientName: invoice.clientName || '-',
  //           dateCreated: invoice.dateCreated || new Date().toLocaleDateString(),
  //           invoiceDate: invoiceDate,
  //           totalInvoiceAmount: Number(invoice.totalInvoiceAmount) || 0,
  //           totalBeforeDiscount: Number(invoice.totalBeforeDiscount) || 0,
  //           totalDiscount: Number(invoice.totalDiscount) || 0,
  //           defaultServiceAmount: Number(invoice.defaultServiceAmount) || 0,
  //           defaultProductAmount: Number(invoice.defaultProductAmount) || 0,
  //           afterDiscountServiceAmount: Number(invoice.afterDiscountServiceAmount) || 0,
  //           afterDiscountProductAmount: Number(invoice.afterDiscountProductAmount) || 0,
  //           clientId: invoice.clientId || '',
  //           clientPhoneNumber: invoice.clientPhoneNumber || '',
  //           clientEmail: invoice.clientEmail || '',
  //           clientGender: invoice.clientGender || 'Other',
  //           discountType: invoice.discountType || 'none',
  //           discount: Number(invoice.discount) || 0,
  //           paymentMethod: invoice.paymentMethod || 'Cash',
  //           services: Array.isArray(invoice.services) ? invoice.services.map((service: any) => ({
  //             serviceId: service.serviceId || '',
  //             serviceName: service.serviceName || '',
  //             serviceAmount: Number(service.serviceAmount) || 0,
  //             count: Number(service.quantity) || 1,
  //             employeeId: service.employee?.[0]?.employeeId || '',
  //             employeeName: service.employee?.[0]?.employeeName || '',
  //             employeeCommission: Number(service.employee?.[0]?.employeeCommission) || 0
  //           })) : [],
  //           products: Array.isArray(invoice.products) ? invoice.products.map((product: any) => ({
  //             productId: product.productId || '',
  //             productName: product.productName || '',
  //             productAmount: Number(product.productAmount) || 0,
  //             count: Number(product.quantity) || 1,
  //             employeeId: product.employee?.[0]?.employeeId || '',
  //             employeeName: product.employee?.[0]?.employeeName || '',
  //             employeeCommission: Number(product.employee?.[0]?.employeeCommission) || 0
  //           })) : []
  //         };
  //       }) : [];

  //       // Sort by invoiceDate in descending order (newest first)
  //       formattedInvoices.sort((a: Invoice, b: Invoice) => {
  //         return b.invoiceDate.getTime() - a.invoiceDate.getTime();
  //       });

  //       console.log('Formatted Invoices:', JSON.stringify(formattedInvoices.map((inv: Invoice) => ({
  //         id: inv.invoiceId,
  //         clientName: inv.clientName,
  //         dateCreated: inv.dateCreated,
  //         totalAmount: inv.totalInvoiceAmount
  //       })), null, 2));

  //       setInvoices(formattedInvoices);
  //     } else {
  //       setInvoices([]);
  //       Toast.show({
  //         type: 'info',
  //         text1: 'No invoices found',
  //         position: 'bottom'
  //       });
  //     }
  //   } catch (error) {
  //     console.error('Error fetching invoices:', error);
  //     Toast.show({
  //       text1: 'Failed to fetch invoices',
  //       type: 'error',
  //       position: 'top',
  //       visibilityTime: 3000,
  //     });
  //     setInvoices([]);
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };
  
  const fetchInvoices = async (customerId: string, salonId: string) => {
    try {
      setIsLoading(true);
  
      // Always fetch all invoices without date filter
      const response = await getAllInvoice(customerId, salonId, '');
  
      console.log('Raw API Response:', JSON.stringify(response?.data, null, 2));
  
      if (response && response.data) {
        // let formattedInvoices = Array.isArray(response.data)
        //   ? response.data.map((invoice: any) => {
        //       // Log each invoice's raw data including invoiceDate
        //       console.log('Processing invoice:', {
        //         id: invoice.invoiceId,
        //         clientName: invoice.clientName,
        //         dateCreated: invoice.dateCreated,
        //         invoiceDate: invoice.invoiceDate,
        //         totalAmount: invoice.totalInvoiceAmount,
        //       });
  
        //       // Format invoice data with all fields from API
        //       return {
        //         invoiceId: invoice.invoiceId || '',
        //         clientName: invoice.clientName || '-',
        //         dateCreated: invoice.dateCreated || '',
        //         invoiceDate: invoice.invoiceDate || '',
        //         totalInvoiceAmount: Number(invoice.totalInvoiceAmount) || 0,
        //         totalBeforeDiscount: Number(invoice.totalBeforeDiscount) || 0,
        //         totalDiscount: Number(invoice.totalDiscount) || 0,
        //         defaultServiceAmount: Number(invoice.defaultServiceAmount) || 0,
        //         defaultProductAmount: Number(invoice.defaultProductAmount) || 0,
        //         afterDiscountServiceAmount: Number(invoice.afterDiscountServiceAmount) || 0,
        //         afterDiscountProductAmount: Number(invoice.afterDiscountProductAmount) || 0,
        //         clientId: invoice.clientId || '',
        //         clientPhoneNumber: invoice.clientPhoneNumber || '',
        //         clientEmail: invoice.clientEmail || '',
        //         clientGender: invoice.clientGender || 'Other',
        //         discountType: invoice.discountType || 'none',
        //         discount: Number(invoice.discount) || 0,
        //         paymentMethod: invoice.paymentMethod || 'Cash',
        //         services: Array.isArray(invoice.services)
        //           ? invoice.services.map((service: any) => ({
        //               serviceId: service.serviceId || '',
        //               serviceName: service.serviceName || '',
        //               serviceAmount: Number(service.serviceAmount) || 0,
        //               count: Number(service.quantity) || 1,
        //               employeeId: service.employee?.[0]?.employeeId || '',
        //               employeeName: service.employee?.[0]?.employeeName || '',
        //               employeeCommission: Number(service.employee?.[0]?.employeeCommission) || 0,
        //             }))
        //           : [],
        //         products: Array.isArray(invoice.products)
        //           ? invoice.products.map((product: any) => ({
        //               productId: product.productId || '',
        //               productName: product.productName || '',
        //               productAmount: Number(product.productAmount) || 0,
        //               count: Number(product.quantity) || 1,
        //               employeeId: product.employee?.[0]?.employeeId || '',
        //               employeeName: product.employee?.[0]?.employeeName || '',
        //               employeeCommission: Number(product.employee?.[0]?.employeeCommission) || 0,
        //             }))
        //           : [],
        //       };
        //     })
        //   : [];
        let formattedInvoices = Array.isArray(response.data)
  ? response.data.map((invoice: any) => {
      // Use invoice.invoiceDate (e.g., "2025/06/30") and convert it to a proper string or Date object
      const parsedInvoiceDate = invoice.invoiceDate || '';

      // Now log the processed invoice with correctly set parsed invoiceDate
      console.log('Processing invoice:', {
        id: invoice.invoiceId,
        clientName: invoice.clientName,
        dateCreated: invoice.dateCreated,
        invoiceDate: parsedInvoiceDate, // this now matches what will go in formattedInvoices
        totalAmount: invoice.totalInvoiceAmount,
      });

      return {
        invoiceId: invoice.invoiceId || '',
        clientName: invoice.clientName || '-',
        dateCreated: invoice.dateCreated || '',
        invoiceDate: parsedInvoiceDate,
        totalInvoiceAmount: Number(invoice.totalInvoiceAmount) || 0,
        totalBeforeDiscount: Number(invoice.totalBeforeDiscount) || 0,
        totalDiscount: Number(invoice.totalDiscount) || 0,
        defaultServiceAmount: Number(invoice.defaultServiceAmount) || 0,
        defaultProductAmount: Number(invoice.defaultProductAmount) || 0,
        afterDiscountServiceAmount: Number(invoice.afterDiscountServiceAmount) || 0,
        afterDiscountProductAmount: Number(invoice.afterDiscountProductAmount) || 0,
        clientId: invoice.clientId || '',
        clientPhoneNumber: invoice.clientPhoneNumber || '',
        clientEmail: invoice.clientEmail || '',
        clientGender: invoice.clientGender || 'Other',
        discountType: invoice.discountType || 'none',
        discount: Number(invoice.discount) || 0,
        paymentMethod: invoice.paymentMethod || 'Cash',
        services: Array.isArray(invoice.services)
          ? invoice.services.map((service: any) => ({
              serviceId: service.serviceId || '',
              serviceName: service.serviceName || '',
              serviceAmount: Number(service.serviceAmount) || 0,
              count: Number(service.quantity) || 1,
              employeeId: service.employee?.[0]?.employeeId || '',
              employeeName: service.employee?.[0]?.employeeName || '',
              employeeCommission: Number(service.employee?.[0]?.employeeCommission) || 0,
            }))
          : [],
        products: Array.isArray(invoice.products)
          ? invoice.products.map((product: any) => ({
              productId: product.productId || '',
              productName: product.productName || '',
              productAmount: Number(product.productAmount) || 0,
              count: Number(product.quantity) || 1,
              employeeId: product.employee?.[0]?.employeeId || '',
              employeeName: product.employee?.[0]?.employeeName || '',
              employeeCommission: Number(product.employee?.[0]?.employeeCommission) || 0,
            }))
          : [],
      };
    })
  : [];

  
        // Optional: If you still want to sort by raw string date
        // formattedInvoices.sort((a, b) => b.invoiceDate.localeCompare(a.invoiceDate));
  
        console.log(
          'Formatted Invoices:',
          JSON.stringify(
            formattedInvoices.map((inv: any) => ({
              id: inv.invoiceId,
              clientName: inv.clientName,
              dateCreated: inv.dateCreated,
              invoiceDate: inv.invoiceDate,
              totalAmount: inv.totalInvoiceAmount,
            })),
            null,
            2
          )
        );
  
        setInvoices(formattedInvoices);
      } else {
        setInvoices([]);
        Toast.show({
          type: 'info',
          text1: 'No invoices found',
          position: 'bottom',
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
  

  // const formatInvoiceDate = (dateStr: string | Date) => {
  //   if (!dateStr) return '';
    
  //   try {
  //     let date: Date;
      
  //     if (dateStr instanceof Date) {
  //       date = dateStr;
  //     } else if (typeof dateStr === 'string') {
  //       if (dateStr.match(/^\d{2}\/\d{2}\/\d{4}$/)) {
  //         return dateStr;
  //       }
  //       if (dateStr.includes('/')) {
  //         const [day, month, year] = dateStr.split('/');
  //         date = new Date(`${year}-${month}-${day}`);
  //       } else if (dateStr.includes('-')) {
  //         date = new Date(dateStr);
  //       } else {
  //         return dateStr;
  //       }
  //     } else {
  //       return String(dateStr);
  //     }
      
  //     if (isNaN(date.getTime())) {
  //       return typeof dateStr === 'string' ? dateStr : 'Invalid Date';
  //     }
      
  //     const day = String(date.getDate()).padStart(2, '0');
  //     const month = String(date.getMonth() + 1).padStart(2, '0');
  //     const year = date.getFullYear();
      
  //     return `${day}/${month}/${year}`;
  //   } catch (error) {
  //     console.error('Error formatting date:', dateStr, error);
  //     return dateStr.toString();
  //   }
  // };

  const formatInvoiceDate = (dateStr: string | Date) => {
    if (!dateStr) return '';
  
    try {
      let date: Date;
  
      if (dateStr instanceof Date) {
        date = dateStr;
      } else if (typeof dateStr === 'string') {
        // If already in DD/MM/YYYY format, just return it
        if (dateStr.match(/^\d{2}\/\d{2}\/\d{4}$/)) {
          return dateStr;
        }
  
        // Parse DD/MM/YYYY format
        if (dateStr.includes('/')) {
          const parts = dateStr.split('/');
          if (parts.length === 3) {
            const [day, month, year] = parts;
            date = new Date(`${year}-${month}-${day}T00:00:00`);
          } else {
            return dateStr;
          }
        } else {
          // Assume ISO or similar format
          date = new Date(dateStr);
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
      console.error('❌ Error formatting invoiceDate:', dateStr, error);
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
        // Ensure end date is not before start date
        if (selectedDate < startDate) {
          Toast.show({
            type: 'error',
            text1: 'End date cannot be before start date',
            position: 'bottom'
          });
          return;
        }
        setEndDate(selectedDate);
        setShowEndPicker(false);
      }
      setDatesSelected(true);
    }
  };

  const isDateInRange = (dateStr: string) => {
    if (!dateStr || !datesSelected) return true;
    
    try {
      // Parse DD/MM/YYYY format
      const [day, month, year] = dateStr.split('/').map(num => parseInt(num));
      const invoiceDate = new Date(year, month - 1, day);
      invoiceDate.setHours(0, 0, 0, 0);
      
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      
      const isInRange = invoiceDate >= start && invoiceDate <= end;
      console.log('Date check:', {
        dateStr,
        invoiceDate: invoiceDate.toISOString(),
        start: start.toISOString(),
        end: end.toISOString(),
        isInRange
      });
      
      return isInRange;
    } catch (error) {
      console.error('Error parsing date:', dateStr, error);
      return true;
    }
  };

  const clearStartDate = () => {
    setStartDate(new Date());
    setDatesSelected(false);
  };

  const clearEndDate = () => {
    setEndDate(new Date());
    setDatesSelected(false);
  };

  useEffect(() => {
    const fetchCustomerAndSalonId = async () => {
      try {
        const storedCustomerId = await AsyncStorage.getItem('customerId');
        const storedSalonId = await AsyncStorage.getItem('salonId');
        if (storedCustomerId && storedSalonId) {
          setCustomerId(storedCustomerId);
          setSalonId(storedSalonId);
          setUserCustomerId(storedCustomerId); // Save it separately
          console.log('I got customerId: ', storedCustomerId);
          console.log('I got salonId: ', storedSalonId);
          // Fetch all invoices immediately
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
    
    // If dates are selected, filter by date range
    if (datesSelected) {
      try {
        // Parse the invoice date from DD/MM/YYYY format
        const [day, month, year] = invoice.dateCreated.split('/').map(Number);
        const invoiceDate = new Date(year, month - 1, day);
        
        // Set time to start of day for start date and end of day for end date
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        
        const isInRange = invoiceDate >= start && invoiceDate <= end;
        
        console.log('Date filtering:', {
          invoiceDate: invoiceDate.toISOString(),
          start: start.toISOString(),
          end: end.toISOString(),
          isInRange,
          dateCreated: invoice.dateCreated
        });
        
        return matchesSearch && isInRange;
      } catch (error) {
        console.error('Error filtering by date:', error);
        return matchesSearch;
      }
    }
    
    // If no dates selected, show all invoices
    return matchesSearch;
  });

 const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Image
        source={require('../../assets/Images/MaskGroup.png')}
        style={styles.emptyStateImage}
      />
      <Text style={styles.emptyStateTitle}>
        {searchQuery 
          ? 'No invoice found' 
          : datesSelected 
            ? 'No invoices found for selected dates' 
            : 'No Invoice added yet'}
      </Text>
      <Text style={styles.emptyStateSubtitle}>
        {searchQuery
          ? 'No invoices found matching your search.\nTry a different search term!'
          : datesSelected
            ? 'No invoices found between selected dates.\nTry a different date range!'
            : "Looks like you have'nt added any Invoice yet"}
      </Text>
    </View>
  );

  const StringReduce = ({ text, maxLength = 20 }: { text: string; maxLength?: number }) => {
    if (!text) return null;
    
    const reducedText = text.length > maxLength 
      ? `${text.substring(0, maxLength)}...` 
      : text;
      
    return reducedText;
  };

  // const renderInvoiceItem = ({ item }: { item: Invoice }) => {
  //   const formattedInvoice = {
  //     id: item.invoiceId,
  //     customer: {
  //       name: item.clientName,
  //       phone: item.clientPhoneNumber || '',
  //       email: item.clientEmail || '',
  //       gender: item.clientGender || 'Other'
  //     },
  //     services: (item.services || []).map(service => ({
  //       id: service.serviceId,
  //       name: service.serviceName,
  //       amount: Number(service.serviceAmount),
  //       count: Number(service.count),
  //       employeeId: service.employeeId || '',
  //       employeeName: service.employeeName || '',
  //       employeeCommission: Number(service.employeeCommission) || 0
  //     })),
  //     products: (item.products || []).map(product => ({
  //       id: product.productId,
  //       name: product.productName,
  //       amount: Number(product.productAmount),
  //       count: Number(product.count),
  //       employeeId: product.employeeId || '',
  //       employeeName: product.employeeName || '',
  //       employeeCommission: Number(product.employeeCommission) || 0
  //     })),
  //     total: Number(item.totalInvoiceAmount),
  //     totalBeforeDiscount: Number(item.totalBeforeDiscount) || 0,
  //     totalDiscount: Number(item.totalDiscount) || 0,
  //     defaultServiceAmount: Number(item.defaultServiceAmount) || 0,
  //     afterDiscountServiceAmount: Number(item.afterDiscountServiceAmount) || 0,
  //     discount: item.discountType && item.discount ? {
  //       type: item.discountType.toLowerCase() as 'none' | 'flat' | 'percentage',
  //       value: Number(item.discount)
  //     } : undefined,
  //     paymentMode: item.paymentMethod 
  //       ? item.paymentMethod.charAt(0).toUpperCase() + item.paymentMethod.slice(1).toLowerCase() as 'Cash' | 'Online'
  //       : 'Cash',
  //     date: item.dateCreated,
  //     customerId: item.clientId || '',
  //     salonId: salonId
  //   };

  //   // console.log('Navigating to InvoicePreview with formatted data:', JSON.stringify(formattedInvoice, null, 2));

  //   return (
  //     <TouchableOpacity
  //       style={styles.invoiceCard}
  //       onPress={async () => {
  //         try {
  //           // 1️⃣ Fetch the full invoice data
  //           const response = await getSingleInvoice(
  //             item.clientId || '', 
  //             salonId, 
  //             item.invoiceId, 
  //             item.dateCreated
  //           );
        
  //           if (response?.data) {
  //             const invoice = response.data;
        
  //             // 2️⃣ Format the fetched invoice data to your `formattedInvoice` shape
  //             const formattedInvoice = {
  //               id: invoice.invoiceId,
  //               customer: {
  //                 name: invoice.clientName,
  //                 phone: invoice.clientPhoneNumber || '',
  //                 email: invoice.clientEmail || '',
  //                 gender: item.clientGender || 'Other' // fallback to list gender
  //               },
  //               services: (invoice.services || []).map(service => ({
  //                 id: service.serviceId,
  //                 name: service.serviceName,
  //                 amount: Number(service.serviceAmount),
  //                 count: Number(service.count),
  //                 employeeId: service.employeeId || '',
  //                 employeeName: service.employeeName || '',
  //                 employeeCommission: Number(service.employeeCommission) || 0
  //               })),
  //               products: (invoice.products || []).map(product => ({
  //                 id: product.productId,
  //                 name: product.productName,
  //                 amount: Number(product.productAmount),
  //                 count: Number(product.count),
  //                 employeeId: product.employeeId || '',
  //                 employeeName: product.employeeName || '',
  //                 employeeCommission: Number(product.employeeCommission) || 0
  //               })),
  //               total: Number(invoice.totalInvoiceAmount),
  //               totalBeforeDiscount: Number(invoice.totalBeforeDiscount) || 0,
  //               totalDiscount: Number(invoice.totalDiscount) || 0,
  //               defaultServiceAmount: Number(invoice.defaultServiceAmount) || 0,
  //               afterDiscountServiceAmount: Number(invoice.afterDiscountServiceAmount) || 0,
  //               discount: invoice.discountType && invoice.discount ? {
  //                 type: invoice.discountType.toLowerCase() as 'none' | 'flat' | 'percentage',
  //                 value: Number(invoice.discount)
  //               } : undefined,
  //               paymentMode: invoice.paymentMethod 
  //                 ? invoice.paymentMethod.charAt(0).toUpperCase() + invoice.paymentMethod.slice(1).toLowerCase() as 'Cash' | 'Online'
  //                 : 'Cash',
  //               date: invoice.dateCreated,
  //               customerId: invoice.clientId || '',
  //               salonId: salonId
  //             };
        
  //             // console.log('Navigating to InvoicePreview with fetched data:', JSON.stringify(formattedInvoice, null, 2));
  //             console.log('customerId hey:', customerId);
  // console.log('salonId hey:', salonId);
  // console.log('invoiceId hey:', invoice.invoiceId);
  // console.log('invoiceDate hey:', invoice.dateCreated);
        
  //             // 3️⃣ Navigate to the detail screen with the fetched invoice
  //             navigation.navigate('SingleInvoiceDetail', {
  //               invoice: formattedInvoice,
  //               mode: 'view',
  //               customerId: invoice.clientId || '',
  //               salonId: salonId,
  //               invoiceId: invoice.invoiceId,
  //               invoiceDate: invoice.dateCreated
  //             });
  //           } else {
  //             console.log('❌ No data in getSingleInvoice response:', response);
  //           }
  //         } catch (error) {
  //           console.error('❌ Error fetching invoice details:', error);
  //         }
  //       }}
        
  //     >
  //       <View style={styles.invoiceCardHeader}>
  //         <View style={styles.invoiceIconCircle}>
  //           <Image
  //             source={
  //               item.clientGender === 'Female'
  //                 ? require('../../assets/Icons/femaleAvatar.png')
  //                 : item.clientGender === 'Male'
  //                 ? require('../../assets/Icons/maleAvatar.png')
  //                 : require('../../assets/Icons/userAvatar.png')
  //             }
  //             style={styles.invoiceIcon}
  //           />
  //         </View>
  //         <View style={styles.invoiceInfo}>
  //           <Text style={styles.invoiceName}>
  //             <StringReduce 
  //               text={item.clientName.charAt(0).toUpperCase() + item.clientName.slice(1)}
  //               maxLength={20}
  //             />
  //           </Text>
  //           <Text style={styles.invoiceDate}>
  //             {formatInvoiceDate(item.dateCreated)}
  //           </Text>
  //         </View>
  //         <View style={styles.invoiceAmountContainer}>
  //           <Text style={styles.invoiceAmount}>
  //             ₹ {formatIndianCurrency(item.totalInvoiceAmount)}
  //           </Text>
  //           <MaterialIcons name="chevron-right" size={24} color="#666" />
  //         </View>
  //       </View>
  //     </TouchableOpacity>
  //   );
  // };

  // const renderInvoiceItem = ({ item }: { item: Invoice }) => {
  //   const formattedInvoice = {
  //     id: item.invoiceId,
  //     customer: {
  //       name: item.clientName,
  //       phone: item.clientPhoneNumber || '',
  //       email: item.clientEmail || '',
  //       gender: item.clientGender || 'Other'
  //     },
  //     services: (item.services || []).map(service => ({
  //       id: service.serviceId,
  //       name: service.serviceName,
  //       amount: Number(service.serviceAmount),
  //       count: Number(service.count),
  //       employeeId: service.employeeId || '',
  //       employeeName: service.employeeName || '',
  //       employeeCommission: Number(service.employeeCommission) || 0
  //     })),
  //     products: (item.products || []).map(product => ({
  //       id: product.productId,
  //       name: product.productName,
  //       amount: Number(product.productAmount),
  //       count: Number(product.count),
  //       employeeId: product.employeeId || '',
  //       employeeName: product.employeeName || '',
  //       employeeCommission: Number(product.employeeCommission) || 0
  //     })),
  //     total: Number(item.totalInvoiceAmount),
  //     totalBeforeDiscount: Number(item.totalBeforeDiscount) || 0,
  //     totalDiscount: Number(item.totalDiscount) || 0,
  //     defaultServiceAmount: Number(item.defaultServiceAmount) || 0,
  //     afterDiscountServiceAmount: Number(item.afterDiscountServiceAmount) || 0,
  //     discount: item.discountType && item.discount ? {
  //       type: item.discountType.toLowerCase() as 'none' | 'flat' | 'percentage',
  //       value: Number(item.discount)
  //     } : undefined,
  //     paymentMode: item.paymentMethod 
  //       ? item.paymentMethod.charAt(0).toUpperCase() + item.paymentMethod.slice(1).toLowerCase() as 'Cash' | 'Online'
  //       : 'Cash',
  //     date: item.dateCreated,
  //     customerId: item.clientId || '',
  //     salonId: salonId
  //   };
  
  //   return (
  //     <TouchableOpacity
  //       style={styles.invoiceCard}
  //       onPress={async () => {
  //         try {
  //           // 🔴 Fetch the stored customerId and salonId again
  //         const storedCustomerId = await AsyncStorage.getItem('customerId');
  //         const storedSalonId = await AsyncStorage.getItem('salonId');
  //         console.log('✅ fetched in renderInvoiceItem — customerId:', storedCustomerId);
  //         console.log('✅ fetched in renderInvoiceItem — salonId:', storedSalonId);

  //           // Fetch the full invoice data
  //           const response = await getSingleInvoice(
  //             item.clientId || '', 
  //             salonId, 
  //             item.invoiceId, 
  //             item.dateCreated
  //           );
  //           console.log('✅ fetched in renderInvoiceItem — invoice:', response.data);
  
  //           if (response?.data) {
  //             const invoice = response.data;
  
  //             // Format the fetched invoice data
  //             const formattedInvoice = {
  //               id: invoice.invoiceId || item.invoiceId,
  //               customer: {
  //                 name: invoice.clientName,
  //                 phone: invoice.clientPhoneNumber || '',
  //                 email: invoice.clientEmail || '',
  //                 gender: item.clientGender || 'Other'
  //               },
  //               services: (invoice.services || []).map(service => ({
  //                 id: service.serviceId,
  //                 name: service.serviceName,
  //                 amount: Number(service.serviceAmount),
  //                 count: Number(service.count),
  //                 employeeId: service.employeeId || '',
  //                 employeeName: service.employeeName || '',
  //                 employeeCommission: Number(service.employeeCommission) || 0
  //               })),
  //               products: (invoice.products || []).map(product => ({
  //                 id: product.productId,
  //                 name: product.productName,
  //                 amount: Number(product.productAmount),
  //                 count: Number(product.count),
  //                 employeeId: product.employeeId || '',
  //                 employeeName: product.employeeName || '',
  //                 employeeCommission: Number(product.employeeCommission) || 0
  //               })),
  //               total: Number(invoice.totalInvoiceAmount),
  //               totalBeforeDiscount: Number(invoice.totalBeforeDiscount) || 0,
  //               totalDiscount: Number(invoice.totalDiscount) || 0,
  //               defaultServiceAmount: Number(invoice.defaultServiceAmount) || 0,
  //               afterDiscountServiceAmount: Number(invoice.afterDiscountServiceAmount) || 0,
  //               discount: invoice.discountType && invoice.discount ? {
  //                 type: invoice.discountType.toLowerCase() as 'none' | 'flat' | 'percentage',
  //                 value: Number(invoice.discount)
  //               } : undefined,
  //               paymentMode: invoice.paymentMethod 
  //                 ? invoice.paymentMethod.charAt(0).toUpperCase() + invoice.paymentMethod.slice(1).toLowerCase() as 'Cash' | 'Online'
  //                 : 'Cash',
  //               date: invoice.dateCreated || item.dateCreated,
  //               customerId: invoice.clientId || item.clientId || '',
  //               salonId: salonId
  //             };
  
  //             // Logs with actual fetched data
  //              // Logs with the fetched AsyncStorage data
  //     console.log('customerId hey (from AsyncStorage):', storedCustomerId);
  //     console.log('salonId hey (from AsyncStorage):', storedSalonId);
  //     console.log('invoiceId hey:', invoice.invoiceId || item.invoiceId);
  //     console.log('invoiceDate hey:', invoice.dateCreated || item.dateCreated);
  
  //             // Navigate to detail screen
  //             navigation.navigate('SingleInvoiceDetail', {
  //               invoice: formattedInvoice,
  //               mode: 'view',
  //               customerId: storedCustomerId || '', // from AsyncStorage
  //               salonId: storedSalonId || '',       // from AsyncStorage
  //               invoiceId: invoice.invoiceId || item.invoiceId,
  //               invoiceDate: invoice.dateCreated || item.dateCreated
  //             });
              
  //           } else {
  //             console.log('❌ No data in getSingleInvoice response:', response);
  //           }
  //         } catch (error) {
  //           console.error('❌ Error fetching invoice details:', error);
  //         }
  //       }}
  //     >
  //       <View style={styles.invoiceCardHeader}>
  //         <View style={styles.invoiceIconCircle}>
  //           <Image
  //             source={
  //               item.clientGender === 'Female'
  //                 ? require('../../assets/Icons/femaleAvatar.png')
  //                 : item.clientGender === 'Male'
  //                 ? require('../../assets/Icons/maleAvatar.png')
  //                 : require('../../assets/Icons/userAvatar.png')
  //             }
  //             style={styles.invoiceIcon}
  //           />
  //         </View>
  //         <View style={styles.invoiceInfo}>
  //           <Text style={styles.invoiceName}>
  //             <StringReduce 
  //               text={item.clientName.charAt(0).toUpperCase() + item.clientName.slice(1)}
  //               maxLength={20}
  //             />
  //           </Text>
  //           <Text style={styles.invoiceDate}>
  //             {formatInvoiceDate(item.dateCreated)}
  //           </Text>
  //         </View>
  //         <View style={styles.invoiceAmountContainer}>
  //           <Text style={styles.invoiceAmount}>
  //             ₹ {formatIndianCurrency(item.totalInvoiceAmount)}
  //           </Text>
  //           <MaterialIcons name="chevron-right" size={24} color="#666" />
  //         </View>
  //       </View>
  //     </TouchableOpacity>
  //   );
  // };
  
  const renderInvoiceItem = ({ item }: { item: Invoice }) => {
    const formattedInvoice = {
      id: item.invoiceId,
      customer: {
        name: item.clientName,
        phone: item.clientPhoneNumber || '',
        email: item.clientEmail || '',
        gender: item.clientGender || 'Other',
      },
      services: (item.services || []).map(service => ({
        id: service.serviceId,
        name: service.serviceName,
        amount: Number(service.serviceAmount),
        count: Number(service.count),
        employeeId: service.employeeId || '',
        employeeName: service.employeeName || '',
        employeeCommission: Number(service.employeeCommission) || 0,
      })),
      products: (item.products || []).map(product => ({
        id: product.productId,
        name: product.productName,
        amount: Number(product.productAmount),
        count: Number(product.count),
        employeeId: product.employeeId || '',
        employeeName: product.employeeName || '',
        employeeCommission: Number(product.employeeCommission) || 0,
      })),
      total: Number(item.totalInvoiceAmount),
      totalBeforeDiscount: Number(item.totalBeforeDiscount) || 0,
      totalDiscount: Number(item.totalDiscount) || 0,
      defaultServiceAmount: Number(item.defaultServiceAmount) || 0,
      afterDiscountServiceAmount: Number(item.afterDiscountServiceAmount) || 0,
      discount:
        item.discountType && item.discount
          ? {
              type: item.discountType.toLowerCase() as 'none' | 'flat' | 'percentage',
              value: Number(item.discount),
            }
          : undefined,
      paymentMode: item.paymentMethod
        ? (item.paymentMethod.charAt(0).toUpperCase() +
            item.paymentMethod.slice(1).toLowerCase()) as 'Cash' | 'Online'
        : 'Cash',
      date: item.invoiceDate, // ✅ use invoiceDate here
      customerId: item.clientId || '',
      salonId: salonId,
    };
  
    return (
      <TouchableOpacity
        style={styles.invoiceCard}
        onPress={async () => {
          try {
            const storedCustomerId = await AsyncStorage.getItem('customerId');
            const storedSalonId = await AsyncStorage.getItem('salonId');
            console.log('✅ fetched in renderInvoiceItem — customerId:', storedCustomerId);
            console.log('✅ fetched in renderInvoiceItem — salonId:', storedSalonId);
  
            const response = await getSingleInvoice(
              item.clientId || '',
              salonId,
              item.invoiceId,
              item.invoiceDate // ✅ correct invoiceDate used
            );
            console.log('✅ fetched in renderInvoiceItem — invoice:', response.data);
  
            if (response?.data) {
              const invoice = response.data;
  
              const formattedInvoice = {
                id: invoice.invoiceId || item.invoiceId,
                customer: {
                  name: invoice.clientName,
                  phone: invoice.clientPhoneNumber || '',
                  email: invoice.clientEmail || '',
                  gender: item.clientGender || 'Other',
                },
                services: (invoice.services || []).map(service => ({
                  id: service.serviceId,
                  name: service.serviceName,
                  amount: Number(service.serviceAmount),
                  count: Number(service.count),
                  employeeId: service.employeeId || '',
                  employeeName: service.employeeName || '',
                  employeeCommission: Number(service.employeeCommission) || 0,
                })),
                products: (invoice.products || []).map(product => ({
                  id: product.productId,
                  name: product.productName,
                  amount: Number(product.productAmount),
                  count: Number(product.count),
                  employeeId: product.employeeId || '',
                  employeeName: product.employeeName || '',
                  employeeCommission: Number(product.employeeCommission) || 0,
                })),
                total: Number(invoice.totalInvoiceAmount),
                totalBeforeDiscount: Number(invoice.totalBeforeDiscount) || 0,
                totalDiscount: Number(invoice.totalDiscount) || 0,
                defaultServiceAmount: Number(invoice.defaultServiceAmount) || 0,
                afterDiscountServiceAmount: Number(invoice.afterDiscountServiceAmount) || 0,
                discount:
                  invoice.discountType && invoice.discount
                    ? {
                        type: invoice.discountType.toLowerCase() as 'none' | 'flat' | 'percentage',
                        value: Number(invoice.discount),
                      }
                    : undefined,
                paymentMode: invoice.paymentMethod
                  ? (invoice.paymentMethod.charAt(0).toUpperCase() +
                      invoice.paymentMethod.slice(1).toLowerCase()) as 'Cash' | 'Online'
                  : 'Cash',
                date: invoice.invoiceDate || item.invoiceDate, // ✅ ensure invoiceDate is used in UI
                customerId: invoice.clientId || item.clientId || '',
                salonId: salonId,
              };
  
              console.log('customerId hey (from AsyncStorage):', storedCustomerId);
              console.log('salonId hey (from AsyncStorage):', storedSalonId);
              console.log('invoiceId hey:', invoice.invoiceId || item.invoiceId);
              console.log('invoiceDate hey:', invoice.invoiceDate || item.invoiceDate);
  
              navigation.navigate('SingleInvoiceDetail', {
                invoice: formattedInvoice,
                mode: 'view',
                customerId: storedCustomerId || '',
                salonId: storedSalonId || '',
                invoiceId: invoice.invoiceId || item.invoiceId,
                invoiceDate: invoice.invoiceDate || item.invoiceDate, // ✅ correct invoiceDate passed
              });
            } else {
              console.log('❌ No data in getSingleInvoice response:', response);
            }
          } catch (error) {
            console.error('❌ Error fetching invoice details:', error);
          }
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
              <StringReduce
                text={item.clientName.charAt(0).toUpperCase() + item.clientName.slice(1)}
                maxLength={20}
              />
            </Text>
            <Text style={styles.invoiceDate}>
              {/* {formatInvoiceDate(item.invoiceDate)} ✅ show user-selected invoiceDate */}
              {item?.invoiceDate
              ? item.invoiceDate.split('/').reverse().join('/') : ''}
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
  
  

  useFocusEffect(
    React.useCallback(() => {
      // Reset search text
      setSearchQuery('');
      // Reset date filters
      setDatesSelected(false);
      setStartDate(new Date());
      setEndDate(new Date());
      // Fetch all invoices when screen is focused
      if (customerId && salonId) {
        console.log('Fetching all invoices on screen focus');
        fetchInvoices(customerId, salonId);
      }
    }, [customerId, salonId])
  );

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
          <TouchableOpacity 
            onPress={() => navigation.dispatch(DrawerActions.toggleDrawer())} 
            style={styles.menuButton}
          >
            <MaterialIcons name="menu" size={28} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Invoices</Text>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.searchContainer}>
        <Image
          source={require('../../assets/Icons/search.png')}
          style={styles.searchIcon}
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
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              {startDate && datesSelected && (
                <TouchableOpacity
                  onPress={(e) => {
                    e.stopPropagation();
                    clearStartDate();
                  }}
                  style={{ padding: 5, marginRight: 5 }}
                >
                  <MaterialIcons name="close" size={18} color="#666" />
                </TouchableOpacity>
              )}
              <Image
                source={require('../../assets/Icons/inputfieldCalendar.png')}
                style={styles.calendarIcon}
              />
            </View>
          </TouchableOpacity>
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
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              {endDate && datesSelected && (
                <TouchableOpacity
                  onPress={(e) => {
                    e.stopPropagation();
                    clearEndDate();
                  }}
                  style={{ padding: 5, marginRight: 5 }}
                >
                  <MaterialIcons name="close" size={18} color="#666" />
                </TouchableOpacity>
              )}
              <Image
                source={require('../../assets/Icons/inputfieldCalendar.png')}
                style={styles.calendarIcon}
              />
            </View>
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
  searchIcon: {
    width: 20,
    height: 20,
    tintColor: '#7A92A5',
    marginRight: 10,
    resizeMode: 'contain',
    opacity: 0.7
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
    marginBottom: responsiveHeight(12),
  },
  emptyStateImage: {
    height: responsiveHeight(20),
    width: responsiveWidth(43),
  },
  emptyStateTitle: {
    color: '#000',
                    fontSize: 15,
                    fontWeight: '500',
                    marginBottom: responsiveHeight(1),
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
});

export default InvoicesList;
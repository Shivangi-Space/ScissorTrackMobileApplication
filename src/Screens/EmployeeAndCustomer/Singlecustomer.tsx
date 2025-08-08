import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, ActivityIndicator, Linking, Platform, FlatList, ScrollView, TextInput, ToastAndroid, Alert } from 'react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import { getAllClientList, getSingleClient, getSingleInvoice, updateClient, getAllServiceList, getSingleServiceData, deleteClient } from '../../Store/Api';
import Toast from 'react-native-toast-message';
import LinearGradient from 'react-native-linear-gradient';
import moment from 'moment';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import DateTimePicker from '@react-native-community/datetimepicker';
import Modal from 'react-native-modal';
import { Dropdown } from 'react-native-element-dropdown';
import { useInitialData } from '../useInitialData';
import * as yup from 'yup';
import AppProfileScreenHeader from '../../@ui/app-header/AppProfileScreenHeader';
import DropdownComponent from 'react-native-element-dropdown/lib/typescript/components/Dropdown';
import DropdownComponentUI from '../../@ui/dropdownUI/DropdownComponent';
import { CustomToastModal, showToast } from '../../@ui/CustomToast/CustomToastModal';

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
    productCount: 0,
    invoiceCount: 0,
    totalDiscount: 0,
    totalAmount: 0,
  });

  const [invoiceList, setInvoiceList] = useState<any[]>([]);
  const [serviceList, setServiceList] = useState<any[]>([]);
  const [uniqueServices, setUniqueServices] = useState<string[]>([]);
  const [filteredServiceList, setFilteredServiceList] = useState<any[]>([]);
  const [filteredInvoiceList, setFilteredInvoiceList] = useState<any[]>([]);

  // Product states for Products Taken tab
  const [productList, setProductList] = useState<any[]>([]);
  const [uniqueProducts, setUniqueProducts] = useState<string[]>([]);
  const [filteredProductList, setFilteredProductList] = useState<any[]>([]);
  const [selectedProductFilter, setSelectedProductFilter] = useState('all');

  // Custom date picker states
  const [showCustomDatePicker, setShowCustomDatePicker] = useState(false);
  const [customStartDate, setCustomStartDate] = useState<Date | null>(null);
  const [customEndDate, setCustomEndDate] = useState<Date | null>(null);
  const [customDatePickerType, setCustomDatePickerType] = useState<'start' | 'end' | null>(null);
  const [isCustomDateFiltering, setIsCustomDateFiltering] = useState(false);

  // Update Customer Modal States
  const [updateModalVisible, setUpdateModalVisible] = useState(false);
  const [updateFormData, setUpdateFormData] = useState<{
    clientName: string;
    clientEmail: string;
    clientPhoneNumber: string;
    clientGender: string;
    clientDOB: Date | null;
    services: any[];
  }>({
    clientName: '',
    clientEmail: '',
    clientPhoneNumber: '',
    clientGender: '',
    clientDOB: null,
    services: [],
  });
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [selectedServiceNames, setSelectedServiceNames] = useState<string[]>([]);
  const [date, setDate] = useState<Date>(new Date());
  const [open, setOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [validationErrors, setValidationErrors] = useState({
    clientName: '',
    clientPhoneNumber: '',
    clientEmail: '',
  });

  // Delete functionality states
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const { customerIds: customerId, salonId: idSalon, isLoading: isInitialDataLoading } = useInitialData(); // Use the hook

  // Helper function to show toast messages (works on both Android and iOS)
  // const showToast = (message: string) => {
  //   if (Platform.OS === 'android') {
  //     ToastAndroid.show(message, ToastAndroid.SHORT);
  //   } else {
  //     // For iOS, you can use Alert or any other iOS-compatible toast library
  //     Alert.alert('', message);
  //   }
  // };

  const refreshData = async () => {
    try {
      setIsLoading(true);
      const response = await getSingleClient(
        client.customerId,
        client.salonId,
        client.clientId
      );

      console.log('Raw API Response:', JSON.stringify(response, null, 2));

      // Check if response has data property or is the data directly
      const responseData = response?.data || response;

      if (responseData && (response.statuscode === 200 || responseData.statuscode === 200)) {
        const updatedClient = {
          ...responseData,
          clientEmail: responseData.clientEmail || '-',
          clientGender: responseData.clientGender || '-',
          clientDOB: responseData.clientDOB || '-',
          services: responseData.services || [],
          products: responseData.products || [], // Add products array
          invoiceHistory: responseData.invoiceHistory || []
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
          products: updatedClient.products,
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

              // Handle null invoice dates - use current date if null
              let invoiceDate = invoice.invoiceDate || invoice.date;
              console.log('🔍 Processing invoice date:', {
                invoiceId: invoice.invoiceId,
                originalInvoiceDate: invoice.invoiceDate,
                originalDate: invoice.date,
                finalInvoiceDate: invoiceDate
              });

              if (!invoiceDate || invoiceDate === null) {
                invoiceDate = moment().format('DD/MM/YYYY');
                console.log('📅 Using current date for null invoice date:', invoiceDate);
              }

              // Convert date format if needed
              if (invoiceDate && typeof invoiceDate === 'string') {
                // If date is in YYYY/MM/DD format, convert to DD/MM/YYYY
                if (invoiceDate.includes('/') && invoiceDate.split('/')[0].length === 4) {
                  const [year, month, day] = invoiceDate.split('/');
                  invoiceDate = `${day}/${month}/${year}`;
                  console.log('🔄 Converted date format:', `${year}/${month}/${day} -> ${invoiceDate}`);
                }
              }

              uniqueInvoicesMap.set(invoice.invoiceId, {
                id: invoice.invoiceId || `invoice-${Date.now()}`,
                date: invoiceDate || moment().format('DD/MM/YYYY'),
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

          // Sort by date, handling invalid dates
          invoiceData.sort((a, b) => {
            try {
              const dateA = moment(a.date, 'DD/MM/YYYY').toDate();
              const dateB = moment(b.date, 'DD/MM/YYYY').toDate();
              return dateB.getTime() - dateA.getTime();
            } catch (error) {
              console.log('Date sorting error:', error);
              return 0;
            }
          });

          console.log('Processed Unique Invoice Data:', JSON.stringify(invoiceData, null, 2));
          setInvoiceList(invoiceData);

          // Update card data after processing invoice list
          updateCardData(updatedClient, dateRange);
        } else {
          // If no invoice history, still update card data
          updateCardData(updatedClient, dateRange);
        }

        // Process services from serviceFromInvoice array
        const processedServices = (updatedClient.serviceFromInvoice || []).map((service: any) => ({
          ...service,
          // Ensure all required fields are present
          serviceId: service.serviceId || service.id || `service-${Date.now()}`,
          serviceName: service.serviceName || 'Unknown Service',
          serviceAmount: service.serviceAmount || 0,
          serviceDiscount: service.serviceDiscount || 0,
          avgProcessingTime: service.avgProcessingTime || 0,
          serviceCategoryId: service.serviceCategoryId || '',
          serviceCategoryName: service.serviceCategoryName || '',
          serviceStatus: service.serviceStatus || 'active',
          employee: service.employee || [],
          // Add customer context
          customerId: updatedClient.customerId,
          salonId: updatedClient.salonId,
          clientId: updatedClient.clientId,
          clientName: updatedClient.clientName,
          // Add service date from serviceDate field
          serviceDate: service.serviceDate || service.dateCreated || new Date().toISOString(),
          // Add any missing fields that SingleService might expect
          createdAt: service.createdAt || service.dateCreated || new Date().toISOString(),
          updatedAt: service.updatedAt || new Date().toISOString(),
        })).filter((service: any) => {
          // Filter out inactive/deleted services
          return service.serviceStatus?.toLowerCase() !== 'inactive' &&
            service.serviceStatus?.toLowerCase() !== 'deleted';
        });

        setServiceList(processedServices);

        // Extract unique service names
        const serviceNames = processedServices.map((service: any) => {
          const name = service.serviceName;
          return typeof name === 'string' ? name : 'Unknown Service';
        });
        const uniqueServiceNames = [...new Set(serviceNames)] as string[];
        setUniqueServices(['all', ...uniqueServiceNames]);

        // Apply service filter
        applyServiceFilter(processedServices, selectedServiceFilter);

        // Process products from productFromInvoice array
        const allProducts: any[] = [];
        if (updatedClient.productFromInvoice && Array.isArray(updatedClient.productFromInvoice)) {
          console.log('🔍 Processing products from productFromInvoice:', JSON.stringify(updatedClient.productFromInvoice, null, 2));

          updatedClient.productFromInvoice.forEach((product: any) => {
            const processedProduct = {
              ...product,
              productDate: product.purchaseDate || product.dateCreated || moment().format('DD/MM/YYYY'),
              productId: product.productId || `product-${Date.now()}`,
              productName: product.productName || 'Unknown Product',
              productAmount: product.productAmount || 0,
              quantity: product.quantity || 0,
              totalProductAmount: product.totalProductAmount || 0,
              purchasingAmount: product.purchasingAmount || 0,
              productDiscount: product.productDiscount || 0,
              // Add customer context
              customerId: updatedClient.customerId,
              salonId: updatedClient.salonId,
              clientId: updatedClient.clientId,
              clientName: updatedClient.clientName,
            };

            console.log('📦 Processed product:', {
              productName: processedProduct.productName,
              purchaseDate: processedProduct.purchaseDate,
              productDate: processedProduct.productDate,
              totalProductAmount: processedProduct.totalProductAmount
            });

            allProducts.push(processedProduct);
          });
        }

        console.log('📋 Final product list:', allProducts.map(p => ({
          name: p.productName,
          date: p.purchaseDate,
          amount: p.totalProductAmount
        })));

        setProductList(allProducts);

        // Extract unique product names
        const productNames = allProducts.map((product: any) => {
          const name = product.productName;
          return typeof name === 'string' ? name : 'Unknown Product';
        });
        const uniqueProductNames = [...new Set(productNames)] as string[];
        setUniqueProducts(['all', ...uniqueProductNames]);

        // Apply product filter
        applyProductFilter(allProducts, selectedProductFilter);
      }
    } catch (error) {
      console.error('Error refreshing data:', error);
      showToast('Error fetching customer data');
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
        // Use custom selected dates - only show data when both dates are selected
        if (customStartDate && customEndDate) {
          startDate = moment(customStartDate).startOf('day');
          endDate = moment(customEndDate).endOf('day');
        } else {
          // If only one date is selected, don't show any data
          startDate = moment().add(1, 'day'); // Future date to ensure no matches
          endDate = moment().add(1, 'day');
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

    // Filter services based on date range from serviceFromInvoice
    const filteredServices = (clientData.serviceFromInvoice || []).filter((service: any) => {
      try {
        // Handle different date formats from API
        let serviceDate;
        if (service.serviceDate) {
          // Convert YYYY/MM/DD to moment
          serviceDate = moment(service.serviceDate, 'YYYY/MM/DD');
        } else if (service.dateCreated) {
          // Convert DD/MM/YYYY to moment
          serviceDate = moment(service.dateCreated, 'DD/MM/YYYY');
        } else {
          // If no date, include in today's filter
          serviceDate = moment();
        }

        console.log('Service date check:', {
          serviceName: service.serviceName,
          serviceDate: service.serviceDate,
          dateCreated: service.dateCreated,
          parsedDate: serviceDate.format('DD/MM/YYYY'),
          startDate: startDate.format('DD/MM/YYYY'),
          endDate: endDate.format('DD/MM/YYYY'),
          isInRange: serviceDate.isBetween(startDate, endDate, 'day', '[]')
        });

        return serviceDate.isBetween(startDate, endDate, 'day', '[]');
      } catch (error) {
        console.log('Service date filtering error:', error, 'for service:', service);
        return false;
      }
    }).map((service: any) => ({
      ...service,
      // Ensure all required fields are present
      serviceId: service.serviceId || service.id || `service-${Date.now()}`,
      serviceName: service.serviceName || 'Unknown Service',
      serviceAmount: service.serviceAmount || 0,
      serviceDiscount: service.serviceDiscount || 0,
      avgProcessingTime: service.avgProcessingTime || 0,
      serviceCategoryId: service.serviceCategoryId || '',
      serviceCategoryName: service.serviceCategoryName || '',
      serviceStatus: service.serviceStatus || 'active',
      employee: service.employee || [],
      // Add customer context
      customerId: clientData.customerId,
      salonId: clientData.salonId,
      clientId: clientData.clientId,
      clientName: clientData.clientName,
      // Add service date
      serviceDate: service.serviceDate || service.dateCreated || new Date().toISOString(),
      // Add any missing fields that SingleService might expect
      createdAt: service.createdAt || service.dateCreated || new Date().toISOString(),
      updatedAt: service.updatedAt || new Date().toISOString(),
    }));

    // Filter products based on date range from productFromInvoice
    const filteredProducts = (clientData.productFromInvoice || []).filter((product: any) => {
      try {
        // Handle different date formats from API
        let productDate;
        if (product.purchaseDate) {
          // Convert YYYY/MM/DD to moment
          productDate = moment(product.purchaseDate, 'YYYY/MM/DD');
        } else if (product.dateCreated) {
          // Convert DD/MM/YYYY to moment
          productDate = moment(product.dateCreated, 'DD/MM/YYYY');
        } else {
          // If no date, include in today's filter
          productDate = moment();
        }

        console.log('Product date check:', {
          productName: product.productName,
          purchaseDate: product.purchaseDate,
          dateCreated: product.dateCreated,
          parsedDate: productDate.format('DD/MM/YYYY'),
          startDate: startDate.format('DD/MM/YYYY'),
          endDate: endDate.format('DD/MM/YYYY'),
          isInRange: productDate.isBetween(startDate, endDate, 'day', '[]')
        });

        return productDate.isBetween(startDate, endDate, 'day', '[]');
      } catch (error) {
        console.log('Product date filtering error:', error, 'for product:', product);
        return false;
      }
    });

    // Filter invoices based on date range
    const filteredInvoices = (invoiceList || []).filter((invoice: any) => {
      try {
        const invoiceDate = moment(invoice.date, 'DD/MM/YYYY');
        return invoiceDate.isBetween(startDate, endDate, 'day', '[]');
      } catch (error) {
        console.log('Invoice date filtering error:', error, 'for invoice:', invoice);
        return false;
      }
    });

    // Calculate totals using the filtered data
    const totalAmount = filteredInvoices.reduce((sum: number, invoice: any) =>
      sum + (parseFloat(invoice.amount) || 0), 0);

    // Calculate total discount from all services and products
    const serviceDiscounts = (clientData.serviceFromInvoice || []).reduce((sum: number, service: any) => {
      const discount = parseFloat(service.serviceDiscount) || 0;
      console.log('Service discount:', service.serviceName, discount);
      return sum + discount;
    }, 0);

    const productDiscounts = (clientData.productFromInvoice || []).reduce((sum: number, product: any) => {
      const discount = parseFloat(product.productDiscount) || 0;
      console.log('Product discount:', product.productName, discount);
      return sum + discount;
    }, 0);

    const totalDiscount = serviceDiscounts + productDiscounts;

    console.log('Discount calculation:', {
      serviceDiscounts,
      productDiscounts,
      totalDiscount,
      services: (clientData.serviceFromInvoice || []).map(s => ({ name: s.serviceName, discount: s.serviceDiscount })),
      products: (clientData.productFromInvoice || []).map(p => ({ name: p.productName, discount: p.productDiscount }))
    });

    console.log('Card Data Calculation:', {
      range,
      startDate: startDate.format('DD/MM/YYYY'),
      endDate: endDate.format('DD/MM/YYYY'),
      totalServices: (clientData.services || []).length,
      filteredServices: filteredServices.length,
      totalProducts: (clientData.products || []).length,
      filteredProducts: filteredProducts.length,
      filteredInvoices: filteredInvoices.length,
      totalAmount,
      totalDiscount,
      totalServiceCount,
      totalProductCount,
      services: filteredServices.map((s: any) => ({
        name: s.serviceName,
        amount: s.serviceAmount,
        discount: s.serviceDiscount,
        date: s.employee?.[0]?.dateCreated ? moment(s.employee[0].dateCreated).format('DD/MM/YYYY') : 'No date'
      })),
      invoices: filteredInvoices.map(inv => ({ date: inv.date, amount: inv.amount }))
    });

    // For card data, always show total counts for better user experience
    const totalServiceCount = (clientData.serviceFromInvoice || []).length;
    const totalProductCount = (clientData.productFromInvoice || []).length;

    console.log('Card Data Calculation:', {
      range,
      startDate: startDate.format('DD/MM/YYYY'),
      endDate: endDate.format('DD/MM/YYYY'),
      totalServices: (clientData.serviceFromInvoice || []).length,
      filteredServices: filteredServices.length,
      totalProducts: (clientData.productFromInvoice || []).length,
      filteredProducts: filteredProducts.length,
      filteredInvoices: filteredInvoices.length,
      totalAmount,
      totalDiscount,
      totalServiceCount,
      totalProductCount,
      services: filteredServices.map((s: any) => ({
        name: s.serviceName,
        amount: s.serviceAmount,
        discount: s.serviceDiscount,
        date: s.serviceDate || s.dateCreated || 'No date'
      })),
      invoices: filteredInvoices.map(inv => ({ date: inv.date, amount: inv.amount }))
    });

    setCardData({
      serviceCount: totalServiceCount,
      productCount: totalProductCount,
      invoiceCount: filteredInvoices.length,
      totalDiscount: totalDiscount,
      totalAmount: totalAmount
    });

    setFilteredInvoiceList(filteredInvoices);
    setFilteredServiceList(filteredServices);
    setFilteredProductList(filteredProducts);
  };

  const applyServiceFilter = (services: any[], filter: string) => {
    let filteredServices;
    if (filter === 'all') {
      filteredServices = services;
    } else {
      filteredServices = services.filter((service: any) =>
        service.serviceName === filter
      );
    }

    // Filter out inactive/deleted services
    filteredServices = filteredServices.filter((service: any) => {
      return service.serviceStatus?.toLowerCase() !== 'inactive' &&
        service.serviceStatus?.toLowerCase() !== 'deleted';
    });

    // Ensure complete structure for filtered services
    const processedFilteredServices = filteredServices.map((service: any) => ({
      ...service,
      // Ensure all required fields are present
      serviceId: service.serviceId || service.id || `service-${Date.now()}`,
      serviceName: service.serviceName || 'Unknown Service',
      serviceAmount: service.serviceAmount || 0,
      serviceDiscount: service.serviceDiscount || 0,
      avgProcessingTime: service.avgProcessingTime || 0,
      serviceCategoryId: service.serviceCategoryId || '',
      serviceCategoryName: service.serviceCategoryName || '',
      serviceStatus: service.serviceStatus || 'active',
      employee: service.employee || [],
      // Add customer context
      customerId: client.customerId,
      salonId: client.salonId,
      clientId: client.clientId,
      clientName: client.clientName,
      // Add service date
      serviceDate: service.serviceDate || service.createdAt || service.dateCreated || new Date().toISOString(),
      // Add any missing fields that SingleService might expect
      createdAt: service.createdAt || service.dateCreated || new Date().toISOString(),
      updatedAt: service.updatedAt || new Date().toISOString(),
    }));

    setFilteredServiceList(processedFilteredServices);
  };

  const applyProductFilter = (products: any[], filter: string) => {
    if (filter === 'all') {
      setFilteredProductList(products);
    } else {
      const filtered = products.filter((product: any) =>
        product.productName === filter
      );
      setFilteredProductList(filtered);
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
        // Use custom selected dates - only show data when both dates are selected
        if (customStartDate && customEndDate) {
          startDate = moment(customStartDate).startOf('day');
          endDate = moment(customEndDate).endOf('day');
        } else {
          // If only one date is selected, don't show any data
          startDate = moment().add(1, 'day'); // Future date to ensure no matches
          endDate = moment().add(1, 'day');
        }
        break;
      default:
        startDate = now.clone().startOf('day');
        endDate = now.clone().endOf('day');
    }

    // Filter service list and ensure complete structure
    const filteredServices = (serviceList || []).filter((service: any) => {
      try {
        // Handle different date formats from API
        let serviceDate;
        if (service.serviceDate) {
          // Convert YYYY/MM/DD to moment
          serviceDate = moment(service.serviceDate, 'YYYY/MM/DD');
        } else if (service.dateCreated) {
          // Convert DD/MM/YYYY to moment
          serviceDate = moment(service.dateCreated, 'DD/MM/YYYY');
        } else {
          // If no date, include in today's filter
          serviceDate = moment();
        }

        return serviceDate.isBetween(startDate, endDate, 'day', '[]');
      } catch (error) {
        console.log('Service date filtering error in applyDateRangeFilter:', error, 'for service:', service);
        return false;
      }
    }).map((service: any) => ({
      ...service,
      // Ensure all required fields are present
      serviceId: service.serviceId || service.id || `service-${Date.now()}`,
      serviceName: service.serviceName || 'Unknown Service',
      serviceAmount: service.serviceAmount || 0,
      serviceDiscount: service.serviceDiscount || 0,
      avgProcessingTime: service.avgProcessingTime || 0,
      serviceCategoryId: service.serviceCategoryId || '',
      serviceCategoryName: service.serviceCategoryName || '',
      serviceStatus: service.serviceStatus || 'active',
      employee: service.employee || [],
      // Add customer context
      customerId: client.customerId,
      salonId: client.salonId,
      clientId: client.clientId,
      clientName: client.clientName,
      // Add service date
      serviceDate: service.serviceDate || service.dateCreated || new Date().toISOString(),
      // Add any missing fields that SingleService might expect
      createdAt: service.createdAt || service.dateCreated || new Date().toISOString(),
      updatedAt: service.updatedAt || new Date().toISOString(),
    }));

    // Filter product list
    const filteredProducts = (productList || []).filter((product: any) => {
      try {
        // Handle different date formats from API
        let productDate;
        if (product.purchaseDate) {
          // Convert YYYY/MM/DD to moment
          productDate = moment(product.purchaseDate, 'YYYY/MM/DD');
        } else if (product.dateCreated) {
          // Convert DD/MM/YYYY to moment
          productDate = moment(product.dateCreated, 'DD/MM/YYYY');
        } else {
          // If no date, include in today's filter
          productDate = moment();
        }

        return productDate.isBetween(startDate, endDate, 'day', '[]');
      } catch (error) {
        console.log('Product date filtering error in applyDateRangeFilter:', error, 'for product:', product);
        return false;
      }
    });

    // Filter invoices based on date range
    const filteredInvoices = (invoiceList || []).filter((invoice: any) => {
      try {
        const invoiceDate = moment(invoice.date, 'DD/MM/YYYY');
        return invoiceDate.isBetween(startDate, endDate, 'day', '[]');
      } catch (error) {
        console.log('Invoice date filtering error:', error, 'for invoice:', invoice);
        return false;
      }
    });

    setFilteredInvoiceList(filteredInvoices);
    setFilteredServiceList(filteredServices);
    setFilteredProductList(filteredProducts);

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
      setIsCustomDateFiltering(true);

      if (customDatePickerType === 'start') {
        setCustomStartDate(selectedDate);
        // If end date is before start date, clear end date
        if (customEndDate && selectedDate > customEndDate) {
          setCustomEndDate(null);
        }
      } else if (customDatePickerType === 'end') {
        setCustomEndDate(selectedDate);
      }

      // Immediately update the filtered lists when custom date changes
      setTimeout(() => {
        applyDateRangeFilter();
        updateCardData(client, dateRange);
        setIsCustomDateFiltering(false);
      }, 100);
    }

    setCustomDatePickerType(null);
  };

  const clearCustomDates = () => {
    setIsCustomDateFiltering(true);
    setCustomStartDate(null);
    setCustomEndDate(null);
    // Immediately update the filtered lists when clearing custom dates
    setTimeout(() => {
      applyDateRangeFilter();
      updateCardData(client, dateRange);
      setIsCustomDateFiltering(false);
    }, 100);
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
    if (client.clientPhoneNumber && client.clientPhoneNumber !== '-') {
      Linking.openURL(`tel:${client.clientPhoneNumber}`);
    }
  };

  // Delete functionality
  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      const deleteData = {
        customerId: client.customerId,
        salonId: client.salonId,
        clientId: client.clientId,
        clientStatus: 'Inactive',
      };
      await deleteClient(deleteData);

      // Show success message
      // Toast.show({
      //   text1: 'Customer deleted successfully',
      //   type: 'success',
      //   text1Style: { fontSize: 16 },
      //   position: 'bottom',
      //   visibilityTime: 3000,
      // });


      // Navigate back to Customer list
      navigation.goBack();
      showToast(
        'Success',
        'Customer deleted successfully',
        'success'
      );

    } catch (error) {
      console.error('Error deleting customer:', error);
      // Toast.show({
      //   text1: 'Failed to delete customer',
      //   type: 'error',
      //   text1Style: { fontSize: 16 },
      //   position: 'bottom',
      //   visibilityTime: 3000,
      // });
      showToast(
        'Error',
        'Failed to delete customer',
        'error'
      );
    } finally {
      setIsDeleting(false);
      setDeleteModalVisible(false);
    }
  };

  const deleteServicePopUp = () => {
    setDeleteModalVisible(true);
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

  // const renderInvoiceItem = ({ item }: { item: any }) => (
  //   <TouchableOpacity
  //     style={styles.invoiceCard}
  //     onPress={async () => {
  //       try {
  //         console.log('🔍 Fetching invoice details for:', {
  //           customerId: item.clientId,
  //           salonId: client.salonId,
  //           invoiceId: item.id,
  //           invoiceDate: convertDateFormat(item.date)
  //         });

  //         const response = await getSingleInvoice(
  //           item.clientId || '',
  //           client.salonId,
  //           item.id,
  //           convertDateFormat(item.date)
  //         );

  //         console.log('📄 API Response:', response);

  //         if (response?.data && response.statuscode === 200) {
  //           const navigationParams = {
  //             customerId: item.clientId || '',
  //             salonId: client.salonId,
  //             invoiceId: item.id,
  //             invoiceDate: convertDateFormat(item.date),
  //             invoiceData: response.data,
  //             serviceData: client?.services || [] // Pass service data
  //           };

  //           console.log('✅ Navigating with fetched data:', navigationParams);
  //           navigation.navigate('SingleCustomerInvoiceDetail' as never, navigationParams as never);
  //         } else {
  //           console.log('❌ No data from API, using list data');
  //           // Fallback to list data if API fails
  //           const navigationParams = {
  //             customerId: item.clientId || '',
  //             salonId: client.salonId,
  //             invoiceId: item.id,
  //             invoiceDate: convertDateFormat(item.date),
  //             invoiceData: item,
  //             serviceData: client?.services || [] // Pass service data
  //           };
  //           navigation.navigate('SingleCustomerInvoiceDetail' as never, navigationParams as never);
  //         }
  //       } catch (error) {
  //         console.error('❌ Error fetching invoice:', error);
  //         showToast('Failed to fetch invoice details');

  //         // Fallback to list data
  //         const navigationParams = {
  //           customerId: item.clientId || '',
  //           salonId: client.salonId,
  //           invoiceId: item.id,
  //           invoiceDate: convertDateFormat(item.date),
  //           invoiceData: item,
  //           serviceData: client?.services || [] // Pass service data
  //         };
  //         navigation.navigate('SingleCustomerInvoiceDetail' as never, navigationParams as never);
  //       }
  //     }}
  //   >
  //     <View style={styles.invoiceHeader}>
  //       <View style={styles.avatarSection}>
  //         <View style={styles.avatarContainer}>
  //           <Image
  //             source={
  //               item.clientGender === 'Female'
  //                 ? require('../../assets/Icons/femaleAvatar.png')
  //                 : item.clientGender === 'Male'
  //                   ? require('../../assets/Icons/maleAvatar.png')
  //                   : require('../../assets/Icons/userAvatar.png')
  //             }
  //             style={styles.avatarImagee}
  //           />
  //         </View>
  //         <View>
  //           <Text style={styles.clientName}>
  //             {item.clientName && item.clientName.trim()
  //               ? item.clientName.charAt(0).toUpperCase() + item.clientName.slice(1)
  //               : '-'}
  //           </Text>
  //           <Text style={styles.dateText}>
  //             {(() => {
  //               const dateStr = item.date || item.invoiceDate || item.createdAt;
  //               console.log('📋 Rendering invoice date:', {
  //                 invoiceId: item.id,
  //                 itemDate: item.date,
  //                 itemInvoiceDate: item.invoiceDate,
  //                 itemCreatedAt: item.createdAt,
  //                 finalDateStr: dateStr
  //               });

  //               if (!dateStr) return 'N/A';

  //               // Handle DD/MM/YYYY format (invoice dates)
  //               if (dateStr.includes('/') && dateStr.split('/')[0].length === 2) {
  //                 return dateStr; // Already in DD/MM/YYYY format
  //               }

  //               // Handle YYYY/MM/DD format
  //               if (dateStr.includes('/') && dateStr.split('/')[0].length === 4) {
  //                 const [year, month, day] = dateStr.split('/');
  //                 return `${day}/${month}/${year}`;
  //               }

  //               // Try moment parsing as fallback
  //               const parsed = moment(dateStr);
  //               return parsed.isValid() ? parsed.format('DD/MM/YYYY') : 'N/A';
  //             })()}
  //           </Text>
  //         </View>
  //       </View>
  //       <View style={styles.amountContainer}>
  //         <Text style={[
  //           styles.amountText,
  //           item.isNegative && styles.negativeAmount
  //         ]}>
  //           ₹ {formatIndianCurrency(Number(item.amount.replace(/[^0-9.-]+/g, '')))}
  //         </Text>
  //         <Image
  //           source={require('../../assets/Icons/arrowleft.png')}
  //           style={styles.chevronIcon}
  //         />
  //       </View>
  //     </View>
  //   </TouchableOpacity>
  // );

  const renderInvoiceItem = ({ item }: { item: any }) => (
    // <TouchableOpacity
    //   style={styles.invoiceCard}
    //   onPress={async () => {
    //     try {
    //       // const invoiceDate = item.date.includes('/') && item.date.split('/')[0].length === 2 
    //       // ? item.date // Already in DD/MM/YYYY format
    //       // : moment(item.date).format('DD/MM/YYYY'); // Convert from other formats
    //       const invoiceDate = item.date; 

    //       console.log('🔍 Fetching invoice details for:', {
    //         customerId: item.clientId,
    //         salonId: client.salonId,
    //         invoiceId: item.id,
    //         // invoiceDate: convertDateFormat(item.date)
    //         invoiceDate: invoiceDate
    //       });
  
    //       const response = await getSingleInvoice(
    //         item.clientId || '',
    //         client.salonId,
    //         item.id,
    //         // convertDateFormat(item.date)
    //         invoiceDate
    //       );
  
    //       console.log('📄 API Response:', response);
  
    //       if (response?.data && response.statuscode === 200) {
    //         const formattedInvoice = {
    //           id: response.data.invoiceId || item.id,
    //           customer: {
    //             name: response.data.clientName || item.clientName,
    //             phone: response.data.clientPhoneNumber || item.clientPhoneNumber || '',
    //             email: response.data.clientEmail || item.clientEmail || '',
    //             gender: response.data.clientGender || item.clientGender || 'Other',
    //           },
    //           services: (response.data.services || []).map((service: any) => ({
    //             id: service.serviceId,
    //             name: service.serviceName,
    //             amount: Number(service.serviceAmount),
    //             count: Number(service.quantity || service.count || 1),
    //             employeeId: service.employee?.[0]?.employeeId || '',
    //             employeeName: service.employee?.[0]?.employeeName || '',
    //             employeeCommission: Number(service.employee?.[0]?.employeeCommission) || 0,
    //           })),
    //           products: (response.data.products || []).map((product: any) => ({
    //             id: product.productId,
    //             name: product.productName,
    //             amount: Number(product.productAmount),
    //             count: Number(product.quantity || product.count || 1),
    //             employeeId: product.employee?.[0]?.employeeId || '',
    //             employeeName: product.employee?.[0]?.employeeName || '',
    //             employeeCommission: Number(product.employee?.[0]?.employeeCommission) || 0,
    //           })),
    //           total: Number(response.data.totalInvoiceAmount || item.amount),
    //           totalBeforeDiscount: Number(response.data.totalBeforeDiscount) || 0,
    //           totalDiscount: Number(response.data.totalDiscount) || 0,
    //           defaultServiceAmount: Number(response.data.defaultServiceAmount) || 0,
    //           afterDiscountServiceAmount: Number(response.data.afterDiscountServiceAmount) || 0,
    //           discount: response.data.discountType && response.data.discount
    //             ? {
    //               type: response.data.discountType.toLowerCase() as 'none' | 'flat' | 'percentage',
    //               value: Number(response.data.discount),
    //             }
    //             : undefined,
    //           paymentMode: response.data.paymentMethod
    //             ? (response.data.paymentMethod.charAt(0).toUpperCase() +
    //               response.data.paymentMethod.slice(1).toLowerCase()) as 'Cash' | 'Online'
    //             : 'Cash',
    //           date: response.data.invoiceDate || item.date,
    //           customerId: response.data.clientId || item.clientId || '',
    //           salonId: client.salonId,
    //         };
  
    //         navigation.navigate('SingleInvoiceDetail', {
    //           invoice: formattedInvoice,
    //           mode: 'view',
    //           customerId: item.clientId || '',
    //           salonId: client.salonId,
    //           invoiceId: item.id,
    //           // invoiceDate: convertDateFormat(item.date),
    //           invoiceDate: invoiceDate
    //         });
    //       } else {
    //         console.log('❌ No data from API, using list data');
    //         // Fallback to list data if API fails
    //         const formattedInvoice = {
    //           id: item.id,
    //           customer: {
    //             name: item.clientName,
    //             phone: item.clientPhoneNumber || '',
    //             email: item.clientEmail || '',
    //             gender: item.clientGender || 'Other',
    //           },
    //           services: item.services || [],
    //           products: item.products || [],
    //           total: Number(item.amount),
    //           totalBeforeDiscount: 0,
    //           totalDiscount: 0,
    //           defaultServiceAmount: 0,
    //           afterDiscountServiceAmount: 0,
    //           paymentMode: 'Cash' as const,
    //           date: item.date,
    //           customerId: item.clientId || '',
    //           salonId: client.salonId,
    //         };
  
    //         navigation.navigate('SingleInvoiceDetail', {
    //           invoice: formattedInvoice,
    //           mode: 'view',
    //           customerId: item.clientId || '',
    //           salonId: client.salonId,
    //           invoiceId: item.id,
    //           // invoiceDate: convertDateFormat(item.date),
    //           invoiceDate: item.date
    //         });
    //       }
    //     } catch (error) {
    //       console.error('❌ Error fetching invoice:', error);
    //       showToast('Failed to fetch invoice details');
  
    //       // Fallback to list data
    //       const formattedInvoice = {
    //         id: item.id,
    //         customer: {
    //           name: item.clientName,
    //           phone: item.clientPhoneNumber || '',
    //           email: item.clientEmail || '',
    //           gender: item.clientGender || 'Other',
    //         },
    //         services: item.services || [],
    //         products: item.products || [],
    //         total: Number(item.amount),
    //         totalBeforeDiscount: 0,
    //         totalDiscount: 0,
    //         defaultServiceAmount: 0,
    //         afterDiscountServiceAmount: 0,
    //         paymentMode: 'Cash' as const,
    //         date: item.date,
    //         customerId: item.clientId || '',
    //         salonId: client.salonId,
    //       };
  
    //       navigation.navigate('SingleInvoiceDetail', {
    //         invoice: formattedInvoice,
    //         mode: 'view',
    //         customerId: item.clientId || '',
    //         salonId: client.salonId,
    //         invoiceId: item.id,
    //         // invoiceDate: convertDateFormat(item.date),
    //         invoiceDate: item.date
    //       });
    //     }
    //   }}
    // >

    <TouchableOpacity
    style={styles.invoiceCard}
    onPress={async () => {
      try {
        // Use client.customerId instead of item.clientId
        const customerId = client.customerId;
        const salonId = client.salonId;
        
        // Use the raw date format exactly as it comes from the item
        let invoiceDate = item.date;

         // If date is in DD/MM/YYYY format, convert to YYYY/MM/DD
         if (invoiceDate.includes('/') && invoiceDate.split('/')[0].length === 2) {
          const [day, month, year] = invoiceDate.split('/');
          invoiceDate = `${year}/${month}/${day}`;
        }


        console.log('🔍 Fetching invoice details with correct IDs:', {
          customerId: customerId, // Using client.customerId
          salonId: salonId,
          invoiceId: item.id,
          invoiceDate
        });

        const response = await getSingleInvoice(
          customerId, // Using client.customerId
          salonId,
          item.id,
          invoiceDate
        );

        if (response?.data && response.statuscode === 200) {
          const formattedInvoice = {
            id: response.data.invoiceId || item.id,
            customer: {
              name: response.data.clientName || item.clientName,
              phone: response.data.clientPhoneNumber || item.clientPhoneNumber || '',
              email: response.data.clientEmail || item.clientEmail || '',
              gender: response.data.clientGender || item.clientGender || 'Other',
            },
            services: (response.data.services || []).map((service: any) => ({
              id: service.serviceId,
              name: service.serviceName,
              amount: Number(service.serviceAmount),
              count: Number(service.quantity || service.count || 1),
              employeeId: service.employee?.[0]?.employeeId || '',
              employeeName: service.employee?.[0]?.employeeName || '',
              employeeCommission: Number(service.employee?.[0]?.employeeCommission) || 0,
            })),
            products: (response.data.products || []).map((product: any) => ({
              id: product.productId,
              name: product.productName,
              amount: Number(product.productAmount),
              count: Number(product.quantity || product.count || 1),
              employeeId: product.employee?.[0]?.employeeId || '',
              employeeName: product.employee?.[0]?.employeeName || '',
              employeeCommission: Number(product.employee?.[0]?.employeeCommission) || 0,
            })),
            total: Number(response.data.totalInvoiceAmount || item.amount),
            totalBeforeDiscount: Number(response.data.totalBeforeDiscount) || 0,
            totalDiscount: Number(response.data.totalDiscount) || 0,
            defaultServiceAmount: Number(response.data.defaultServiceAmount) || 0,
            afterDiscountServiceAmount: Number(response.data.afterDiscountServiceAmount) || 0,
            discount: response.data.discountType && response.data.discount
              ? {
                type: response.data.discountType.toLowerCase() as 'none' | 'flat' | 'percentage',
                value: Number(response.data.discount),
              }
              : undefined,
            paymentMode: response.data.paymentMethod
              ? (response.data.paymentMethod.charAt(0).toUpperCase() +
                response.data.paymentMethod.slice(1).toLowerCase()) as 'Cash' | 'Online'
              : 'Cash',
            date: response.data.invoiceDate || item.date,
            customerId: customerId, // Using client.customerId
            salonId: salonId,
          };

          navigation.navigate('SingleInvoiceDetail', {
            invoice: formattedInvoice,
            mode: 'view',
            customerId: customerId, // Using client.customerId
            salonId: salonId,
            invoiceId: item.id,
            invoiceDate: invoiceDate,
          });
        } else {
          // Fallback to list data with correct customerId
          const formattedInvoice = {
            id: item.id,
            customer: {
              name: item.clientName,
              phone: item.clientPhoneNumber || '',
              email: item.clientEmail || '',
              gender: item.clientGender || 'Other',
            },
            services: item.services || [],
            products: item.products || [],
            total: Number(item.amount),
            totalBeforeDiscount: 0,
            totalDiscount: 0,
            defaultServiceAmount: 0,
            afterDiscountServiceAmount: 0,
            paymentMode: 'Cash' as const,
            date: item.date,
            customerId: customerId, // Using client.customerId
            salonId: salonId,
          };

          navigation.navigate('SingleInvoiceDetail', {
            invoice: formattedInvoice,
            mode: 'view',
            customerId: customerId, // Using client.customerId
            salonId: salonId,
            invoiceId: item.id,
            invoiceDate: item.date,
          });
        }
      } catch (error) {
        console.error('❌ Error fetching invoice:', error);
        showToast('Failed to fetch invoice details');

        // Fallback with correct customerId
        const formattedInvoice = {
          id: item.id,
          customer: {
            name: item.clientName,
            phone: item.clientPhoneNumber || '',
            email: item.clientEmail || '',
            gender: item.clientGender || 'Other',
          },
          services: item.services || [],
          products: item.products || [],
          total: Number(item.amount),
          totalBeforeDiscount: 0,
          totalDiscount: 0,
          defaultServiceAmount: 0,
          afterDiscountServiceAmount: 0,
          paymentMode: 'Cash' as const,
          date: item.date,
          customerId: client.customerId, // Using client.customerId
          salonId: client.salonId,
        };

        navigation.navigate('SingleInvoiceDetail', {
          invoice: formattedInvoice,
          mode: 'view',
          customerId: client.customerId, // Using client.customerId
          salonId: client.salonId,
          invoiceId: item.id,
          invoiceDate: item.date,
        });
      }
    }}
  >
      {/* Rest of your invoice card UI remains the same */}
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
              {item.clientName && item.clientName.trim()
                ? item.clientName.charAt(0).toUpperCase() + item.clientName.slice(1)
                : '-'}
            </Text>
            <Text style={styles.dateText}>
              {(() => {
                const dateStr = item.date || item.invoiceDate || item.createdAt;
                console.log('📋 Rendering invoice date:', {
                  invoiceId: item.id,
                  itemDate: item.date,
                  itemInvoiceDate: item.invoiceDate,
                  itemCreatedAt: item.createdAt,
                  finalDateStr: dateStr
                });
  
                if (!dateStr) return 'N/A';
  
                // Handle DD/MM/YYYY format (invoice dates)
                if (dateStr.includes('/') && dateStr.split('/')[0].length === 2) {
                  return dateStr; // Already in DD/MM/YYYY format
                }
  
                // Handle YYYY/MM/DD format
                if (dateStr.includes('/') && dateStr.split('/')[0].length === 4) {
                  const [year, month, day] = dateStr.split('/');
                  return `${day}/${month}/${year}`;
                }
  
                // Try moment parsing as fallback
                const parsed = moment(dateStr);
                return parsed.isValid() ? parsed.format('DD/MM/YYYY') : 'N/A';
              })()}
            </Text>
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
      onPress={async () => {
        try {
          // Check if service has valid ID
          if (!item?.serviceId) {
            showToast('This service doesn\'t exist');
            return;
          }

          // Check service status from current data first
          if (item?.serviceStatus?.toLowerCase() === 'inactive' ||
            item?.serviceStatus?.toLowerCase() === 'deleted') {
            showToast('This service doesn\'t exist');
            return;
          }

          // Fetch fresh service data to double-check status
          const serviceResponse = await getSingleServiceData(
            client.customerId,
            client.salonId,
            item.serviceId
          );

          if (serviceResponse?.statuscode === 404 ||
            !serviceResponse?.data ||
            Object.keys(serviceResponse.data).length === 0 ||
            serviceResponse.data.serviceStatus?.toLowerCase() === 'deleted' ||
            serviceResponse.data.serviceStatus?.toLowerCase() === 'inactive') {
            showToast('This service doesn\'t exist');
            return;
          }

          // If service exists and is active, proceed with navigation
          const completeServiceData = {
            ...serviceResponse.data,
            // Ensure all required fields are present
            serviceId: serviceResponse.data.serviceId || item.id,
            serviceName: serviceResponse.data.serviceName || 'Unknown Service',
            serviceAmount: serviceResponse.data.serviceAmount || 0,
            serviceDiscount: serviceResponse.data.serviceDiscount || 0,
            avgProcessingTime: serviceResponse.data.avgProcessingTime || 0,
            serviceCategoryId: serviceResponse.data.serviceCategoryId || '',
            serviceCategoryName: serviceResponse.data.serviceCategoryName || '',
            serviceStatus: serviceResponse.data.serviceStatus || 'active',
            employee: serviceResponse.data.employee || [],
            // Add customer context
            customerId: client.customerId,
            salonId: client.salonId,
            clientId: client.clientId,
            clientName: client.clientName,
            // Add service date
            serviceDate: serviceResponse.data.serviceDate || serviceResponse.data.createdAt || serviceResponse.data.dateCreated || new Date().toISOString(),
            // Add any missing fields that SingleService might expect
            createdAt: serviceResponse.data.createdAt || serviceResponse.data.dateCreated || new Date().toISOString(),
            updatedAt: serviceResponse.data.updatedAt || new Date().toISOString(),
          };

          console.log('🔍 Navigating to SingleService with fresh data:', JSON.stringify(completeServiceData, null, 2));

          navigation.navigate('SingleService' as never, {
            service: completeServiceData,
            onDelete: () => {
              // Refresh data after deletion
              refreshData();
            },
            onUpdate: () => {
              // Refresh data after update
              refreshData();
            }
          } as never);

        } catch (error) {
          console.error('Error checking service status:', error);
          showToast('This service doesn\'t exist');
        }
      }}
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
                item.serviceName.charAt(0).toUpperCase() + item.serviceName.slice(1).toLowerCase()
                : 'Service'}
            </Text>
            <Text style={styles.dateText}>
              {(() => {
                const dateStr = item.serviceDate || item.createdAt || item.dateCreated || item.date;
                if (!dateStr) return 'N/A';

                // Handle DD/MM/YYYY format
                if (dateStr.includes('/') && dateStr.split('/')[0].length === 2) {
                  return dateStr; // Already in DD/MM/YYYY format
                }

                // Handle YYYY/MM/DD format (service dates)
                if (dateStr.includes('/') && dateStr.split('/')[0].length === 4) {
                  const [year, month, day] = dateStr.split('/');
                  return `${day}/${month}/${year}`;
                }

                // Try moment parsing as fallback
                const parsed = moment(dateStr);
                return parsed.isValid() ? parsed.format('DD/MM/YYYY') : 'N/A';
              })()}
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

  const renderProductItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.invoiceCard}
      onPress={() => navigation.navigate('SingleProduct' as never, { product: item } as never)}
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
              {item.productName ?
                item.productName.charAt(0).toUpperCase() + item.productName.slice(1).toLowerCase()
                : 'Product'}
            </Text>
            <Text style={styles.dateText}>
              {(() => {
                const dateStr = item.purchaseDate || item.productDate || item.createdAt || item.dateCreated;
                if (!dateStr) return 'N/A';

                // Handle DD/MM/YYYY format
                if (dateStr.includes('/') && dateStr.split('/')[0].length === 2) {
                  return dateStr; // Already in DD/MM/YYYY format
                }

                // Handle YYYY/MM/DD format (product dates)
                if (dateStr.includes('/') && dateStr.split('/')[0].length === 4) {
                  const [year, month, day] = dateStr.split('/');
                  return `${day}/${month}/${year}`;
                }

                // Try moment parsing as fallback
                const parsed = moment(dateStr);
                return parsed.isValid() ? parsed.format('DD/MM/YYYY') : 'N/A';
              })()}
            </Text>
          </View>
        </View>
        <View style={styles.amountContainer}>
          <Text style={styles.amountText}>
            ₹ {formatIndianCurrency(parseFloat(item.totalProductAmount || item.productAmount) || 0)}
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
      <AppProfileScreenHeader
        title={
          client.clientName && client.clientName.trim() && client.clientName !== '-'
            ? client.clientName
            : '-'
        }
        subtitle={
          client.clientPhoneNumber && client.clientPhoneNumber !== '-'
            ? client.clientPhoneNumber
            : '-'
        }
        renderRight={
          <>
            <TouchableOpacity
              onPress={() => {
                let initialDate: Date | null = null;
                if (client.clientDOB && client.clientDOB !== '-') {
                  const parsedDate = moment(client.clientDOB, ['YYYY-MM-DD', 'DD/MM/YYYY']);
                  if (parsedDate.isValid()) {
                    initialDate = parsedDate.toDate();
                  }
                }

                const initialServices = client.services || [];
                const uniqueServices = Array.from(new Map(initialServices.map((s: any) => [s.serviceId, s])).values());

                setUpdateFormData({
                  clientName: client.clientName === '-' ? '' : client.clientName,
                  clientEmail:
                    client.clientEmail === '-' || client.clientEmail === 'N/A' || client.clientEmail === 'null' || !client.clientEmail || client.clientEmail.trim() === ''
                      ? ''
                      : client.clientEmail,
                  clientPhoneNumber: client.clientPhoneNumber === '-' ? '' : client.clientPhoneNumber,
                  clientGender: client.clientGender === '-' ? '' : client.clientGender,
                  clientDOB: initialDate || null,
                  services: uniqueServices,
                });

                setSelectedServices(uniqueServices.map((service: any) => service.serviceId));
                setSelectedServiceNames(uniqueServices.map((service: any) => service.serviceName));
                setDate(initialDate || new Date());
                setUpdateModalVisible(true);
              }}
              style={styles.headerButton}
            >
              <Image
                source={require('../../assets/Icons/commonEdit.png')}
                style={{ height: 24, width: 24, tintColor: '#fff' }}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={deleteServicePopUp}
              style={[styles.headerButton, { marginLeft: responsiveWidth(2) }]}
            >
              <Image
                source={require('../../assets/Icons/commonDelete.png')}
                style={{ height: 24, width: 24, tintColor: '#fff' }}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleCall}
              style={[styles.headerButton, { marginLeft: responsiveWidth(2) }]}
            >
              <Image
                source={require('../../assets/Icons/phone-call.png')}
                style={{ height: 20, width: 20, tintColor: '#fff' }}
              />
            </TouchableOpacity>
          </>
        }
      />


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
          <View style={[styles.card, {
          }]}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>Product Count</Text>
              <Text style={styles.cardValue}>
                {cardData.productCount}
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
              <Text style={styles.cardLabel}>Total Income Generated</Text>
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
            Services
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'Products' && styles.activeTab]}
          onPress={() => setSelectedTab('Products')}
        >
          <Text style={[
            styles.tabText,
            selectedTab === 'Products' && styles.activeTabText,
          ]}>
            Products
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
              <TouchableOpacity
                style={styles.datePickerButton}
                onPress={() => handleCustomDateSelect('start')}
              >
                <Text style={styles.datePickerText}>
                  {customStartDate ? moment(customStartDate).format('DD/MM/YYYY') : 'Start Date'}
                </Text>
                <View style={styles.dateButtonIcons}>
                  {customStartDate && (
                    <TouchableOpacity
                      onPress={() => setCustomStartDate(null)}
                      style={styles.clearDateButton}
                    >
                      <Text style={styles.clearDateText}>×</Text>
                    </TouchableOpacity>
                  )}
                  <Image
                    source={require('../../assets/Icons/inputfieldCalendar.png')}
                    style={styles.calendarIcon}
                  />
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.datePickerButton}
                onPress={() => handleCustomDateSelect('end')}
              >
                <Text style={styles.datePickerText}>
                  {customEndDate ? moment(customEndDate).format('DD/MM/YYYY') : moment().format('DD/MM/YYYY')}
                </Text>
                <View style={styles.dateButtonIcons}>
                  {customEndDate && (
                    <TouchableOpacity
                      onPress={() => setCustomEndDate(null)}
                      style={styles.clearDateButton}
                    >
                      <Text style={styles.clearDateText}>×</Text>
                    </TouchableOpacity>
                  )}
                  <Image
                    source={require('../../assets/Icons/inputfieldCalendar.png')}
                    style={styles.calendarIcon}
                  />
                </View>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}

      {/* Service Filter - styled like range filter tabs - only show for Services tab */}
      {selectedTab === 'Services' && uniqueServices.length > 1 && (
        <View style={styles.serviceFilterContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.serviceFilterTabContainer}
          >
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
          </ScrollView>
        </View>
      )}

      {/* Product Filter - styled like range filter tabs - only show for Products tab */}
      {selectedTab === 'Products' && uniqueProducts.length > 1 && (
        <View style={styles.serviceFilterContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.serviceFilterTabContainer}
          >
            {uniqueProducts.map((productName) => (
              <TouchableOpacity
                key={productName}
                style={[
                  styles.serviceFilterTab,
                  selectedProductFilter === productName && styles.activeServiceFilterTab
                ]}
                onPress={() => {
                  setSelectedProductFilter(productName);
                  applyProductFilter(productList, productName);
                }}
              >
                <Text style={[
                  styles.serviceFilterTabText,
                  selectedProductFilter === productName && styles.activeServiceFilterTabText
                ]}>
                  {productName === 'all' ? 'All Products' :
                    productName.charAt(0).toUpperCase() + productName.slice(1).toLowerCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* List */}
      {isLoading || isCustomDateFiltering ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#7D3C98" />
          <Text style={styles.loadingText}>
            {isCustomDateFiltering
              ? 'Filtering data...'
              : `Loading ${selectedTab === 'Invoices' ? 'invoices' : selectedTab === 'Services' ? 'services' : 'products'}...`}
          </Text>
        </View>
      ) : (
        <FlatList
          data={selectedTab === 'Invoices' ? filteredInvoiceList : selectedTab === 'Services' ? filteredServiceList : filteredProductList}
          keyExtractor={(item, index) => `${selectedTab}-${item.id || item.invoiceId || item.productId || index}`}
          renderItem={selectedTab === 'Invoices' ? renderInvoiceItem : selectedTab === 'Services' ? renderServiceItem : selectedTab === 'Products' ? renderProductItem : null}
          ListEmptyComponent={() => (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                {selectedTab === 'Invoices'
                  ? dateRange === 'custom' && (customStartDate || customEndDate)
                    ? 'No invoices found for selected date range'
                    : 'No invoices found for this customer'
                  : selectedTab === 'Services'
                    ? 'No services found for this customer'
                    : 'No products found for this customer'}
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
          maximumDate={new Date()}
          minimumDate={customDatePickerType === 'end' && customStartDate ? customStartDate : undefined}
        />
      )}

      {/* Update Customer Modal */}
      <Modal
        isVisible={updateModalVisible}
        useNativeDriver={true}
        hideModalContentWhileAnimating={true}
        animationInTiming={300}
        animationOutTiming={300}
        backdropOpacity={0.3}
        style={{
          margin: 0,
          marginHorizontal: responsiveWidth(4),
          justifyContent: 'flex-end',
          marginTop: responsiveHeight(10),
        }}
      >
        <View style={{
          height: '99%',
          backgroundColor: '#fff',
          borderRadius: responsiveWidth(5),
          overflow: 'hidden',
        }}>
          {/* Gradient Header */}
          <LinearGradient
            colors={['#273186', '#E194D3']}
            start={{ x: 0.1, y: 0.1 }}
            end={{ x: 1, y: 0.5 }}
            style={{
              borderTopLeftRadius: responsiveWidth(5),
              borderTopRightRadius: responsiveWidth(5),
              paddingVertical: responsiveHeight(3),
              alignItems: 'center',
            }}
          >
            <Text style={{
              color: '#fff',
              fontSize: responsiveFontSize(2.5),
              fontWeight: '700',
            }}>Update Customer</Text>
          </LinearGradient>

          {/* White Box */}
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            style={{
              backgroundColor: '#fff',
              borderBottomLeftRadius: responsiveWidth(5),
              borderBottomRightRadius: responsiveWidth(5),
              paddingTop: responsiveHeight(2),
              paddingBottom: 5,
              shadowColor: '#000',
              shadowOpacity: 0.08,
              shadowRadius: 8,
              elevation: 5,
              height: responsiveHeight(80),
            }}>
            <ScrollView
              contentContainerStyle={{
                paddingHorizontal: responsiveWidth(3.5),
                paddingBottom: responsiveHeight(12),
                flexGrow: 1,
              }}
            >
              {/* Customer Name */}
              <View style={{}}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1),
                }}>Customer name</Text>
                <TextInput
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: validationErrors.clientName ? responsiveHeight(0.5) : responsiveHeight(1),
                    fontSize: responsiveFontSize(1.7),
                    borderWidth: 0,
                    color: '#000',
                    fontWeight: '400'
                  }}
                  placeholder="Enter customer name"
                  placeholderTextColor="#888"
                  value={updateFormData.clientName}
                  onChangeText={(text) => {
                    // Filter out non-alphabetic characters (only allow letters and spaces)
                    const filteredText = text.replace(/[^A-Za-z\s]/g, '');

                    // Remove multiple consecutive spaces but keep single spaces
                    const cleanedText = filteredText.replace(/\s+/g, ' ');

                    const processedText = cleanedText.length > 0
                      ? cleanedText.charAt(0).toUpperCase() + cleanedText.slice(1).slice(0, 99)
                      : cleanedText;

                    setUpdateFormData(prev => ({
                      ...prev,
                      clientName: processedText
                    }));

                    // Add validation - allow empty names
                    if (processedText.trim().length > 100) {
                      setValidationErrors(prev => ({
                        ...prev,
                        clientName: 'Customer name can\'t exceed 100 characters',
                      }));
                    } else if (processedText.trim() && !/^[A-Za-z]+(\s*[A-Za-z]*)*$/.test(processedText)) {
                      setValidationErrors(prev => ({
                        ...prev,
                        clientName: 'Only alphabet characters are allowed with space between names',
                      }));
                    } else {
                      setValidationErrors(prev => ({
                        ...prev,
                        clientName: '',
                      }));
                    }
                  }}
                  maxLength={100}
                />
                {validationErrors.clientName && (
                  <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                    {validationErrors.clientName}
                  </Text>
                )}
              </View>

              {/* Email */}
              <View style={{}}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1),
                }}>Email</Text>
                <TextInput
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: validationErrors.clientEmail ? responsiveHeight(0.5) : responsiveHeight(1),
                    fontSize: responsiveFontSize(1.7),
                    borderWidth: 0,
                    color: '#000',
                    fontWeight: '400'
                  }}
                  placeholder="Enter email address"
                  placeholderTextColor="#888"
                  value={updateFormData.clientEmail}
                  onChangeText={(text) => {
                    const emailValue = text.toLowerCase();
                    setUpdateFormData(prev => ({ ...prev, clientEmail: emailValue }));

                    // Add email validation
                    if (emailValue && emailValue.trim()) {
                      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                      if (!emailRegex.test(emailValue)) {
                        setValidationErrors(prev => ({
                          ...prev,
                          clientEmail: 'Please enter a valid email address'
                        }));
                      } else {
                        setValidationErrors(prev => ({
                          ...prev,
                          clientEmail: ''
                        }));
                      }
                    } else {
                      setValidationErrors(prev => ({
                        ...prev,
                        clientEmail: ''
                      }));
                    }
                  }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                {validationErrors.clientEmail && (
                  <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                    {validationErrors.clientEmail}
                  </Text>
                )}
              </View>

              {/* Phone Number */}
              <View >
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1),
                }}>Phone number *</Text>
                <TextInput
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: validationErrors.clientPhoneNumber ? responsiveHeight(0.5) : responsiveHeight(1),
                    fontSize: responsiveFontSize(1.7),
                    borderWidth: 0,
                    color: '#000',
                    fontWeight: '400'
                  }}
                  placeholder="Enter phone number"
                  placeholderTextColor="#888"
                  value={updateFormData.clientPhoneNumber}
                  onChangeText={(text) => {
                    // Only allow numbers and limit to 10 digits
                    const numericValue = text.replace(/\D/g, '').slice(0, 10);
                    setUpdateFormData(prev => ({ ...prev, clientPhoneNumber: numericValue }));

                    // Add phone validation
                    if (!numericValue.trim()) {
                      setValidationErrors(prev => ({
                        ...prev,
                        clientPhoneNumber: 'Phone number is required',
                      }));
                    } else if (!/^[6-9]\d{9}$/.test(numericValue)) {
                      setValidationErrors(prev => ({
                        ...prev,
                        clientPhoneNumber: 'Please enter a valid 10-digit mobile number',
                      }));
                    } else {
                      setValidationErrors(prev => ({
                        ...prev,
                        clientPhoneNumber: '',
                      }));
                    }
                  }}
                  keyboardType="numeric"
                  maxLength={10}
                />
                {validationErrors.clientPhoneNumber && (
                  <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                    {validationErrors.clientPhoneNumber}
                  </Text>
                )}
              </View>

              {/* Date of Birth */}
              <View style={{}}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1),
                }}>Date of birth</Text>
                <TouchableOpacity
                  onPress={() => setOpen(true)}
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    justifyContent: 'center',
                    marginBottom: responsiveHeight(1),
                  }}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={{
                      fontSize: responsiveFontSize(1.7),
                      color: updateFormData.clientDOB ? '#000' : '#888',
                    }}>
                      {updateFormData.clientDOB instanceof Date
                        ? moment(updateFormData.clientDOB).format('DD/MM/YYYY')
                        : 'Select date of birth'}
                    </Text>
                    <Image
                      source={require('../../assets/Icons/inputfieldCalendar.png')}
                      style={{ width: 20, height: 20, opacity: 0.5 }}
                    />
                  </View>
                </TouchableOpacity>
              </View>

              {open && (
                <DateTimePicker
                  value={date}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={(event, selectedDate) => {
                    setOpen(false);
                    if (event.type === 'set' && selectedDate) {
                      setDate(selectedDate);
                      setUpdateFormData(prev => ({
                        ...prev,
                        clientDOB: selectedDate
                      }));
                    }
                  }}
                  maximumDate={new Date()}
                />
              )}

              {/* Gender */}
              <View style={{}}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  marginTop: responsiveHeight(1),
                }}>Gender</Text>
                {/* <Dropdown
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: responsiveHeight(1),
                    borderWidth: 0,
                  }}
                  itemTextStyle={{
                    color: '#000',
                    fontSize: responsiveFontSize(1.7),
                    paddingVertical: responsiveHeight(0.5)
                  }}
                  placeholderStyle={{
                    color: '#888',
                    fontSize: responsiveFontSize(1.7),
                    paddingVertical: responsiveHeight(0.5)
                  }}
                  selectedTextStyle={{
                    color: '#000',
                    fontSize: responsiveFontSize(1.7),
                    paddingVertical: responsiveHeight(0.5)
                  }}
                  containerStyle={{
                    borderRadius: responsiveWidth(2),
                    marginHorizontal: responsiveWidth(1),
                    marginVertical: responsiveHeight(0.2),
                    overflow: 'hidden'
                  }}
                  data={[
                    { label: 'Male', value: 'Male' },
                    { label: 'Female', value: 'Female' },
                    { label: 'Other', value: 'Other' },
                  ]}
                  maxHeight={responsiveHeight(40)}
                  labelField="label"
                  valueField="value"
                  placeholder="Select gender"
                  value={updateFormData.clientGender}
                  onChange={item => {
                    setUpdateFormData({ ...updateFormData, clientGender: item.value });
                  }}
                  iconStyle={{ tintColor: '#6643b5' }}
                  renderItem={(item, selected) => (
                    <View style={{
                      paddingVertical: responsiveHeight(1),
                      paddingHorizontal: responsiveWidth(3),
                      borderRadius: responsiveWidth(2),
                      backgroundColor: selected ? '#E194D3' : 'transparent'
                    }}>
                      <Text style={{
                        color: selected ? '#000' : '#000',
                        fontSize: responsiveFontSize(1.7),
                        paddingVertical: responsiveHeight(0.5),
                        paddingLeft: responsiveWidth(2),
                      }}>
                        {item.label}
                      </Text>
                    </View>
                  )}
                /> */}
                <View style={{}}>
                  <DropdownComponentUI
                    data={[
                      { label: 'Male', value: 'Male' },
                      { label: 'Female', value: 'Female' },
                      { label: 'Other', value: 'Other' },
                    ]}
                    placeholder="Select gender"
                    value={updateFormData.clientGender}
                    onChange={item => {
                      setUpdateFormData({ ...updateFormData, clientGender: item.value });
                    }}
                    showSearch={false}
                    labelField="label"
                    valueField="value"
                    maxHeight={300}
                    widthPercent={84.5}
                  />
                </View>
              </View>
            </ScrollView>
          </ScrollView>
        </View>
        {/* Buttons Row */}
        <View style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: '#fff',
          marginTop: responsiveHeight(-8),
          marginBottom: responsiveHeight(0),
          padding: 8,
          gap: 2,
        }}>
          <TouchableOpacity
            style={{
              backgroundColor: '#fff',
              borderRadius: 10,
              borderWidth: 1.5,
              borderColor: '#E8E7E7',
              flex: 1,
              height: responsiveHeight(6),
              justifyContent: 'center',
              alignItems: 'center',
              marginHorizontal: responsiveWidth(2),
              marginRight: 6,
            }}
            onPress={() => setUpdateModalVisible(false)}
          >
            <Text style={{ color: '#888282', fontWeight: '700', fontSize: responsiveFontSize(2) }}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={{ flex: 1, height: responsiveHeight(6), borderRadius: 10, overflow: 'hidden', marginHorizontal: responsiveWidth(2), }}
            onPress={async () => {
              // Check for validation errors before proceeding
              const hasValidationErrors = Object.values(validationErrors).some(error => error !== '');

              if (hasValidationErrors) {
                showToast('Please fix validation errors before updating');
                return;
              }

              // Additional validation checks
              if (!updateFormData.clientPhoneNumber.trim()) {
                setValidationErrors(prev => ({
                  ...prev,
                  clientPhoneNumber: 'Phone number is required',
                }));
                showToast('Phone number is required');
                return;
              }

              // Only validate email if it's not empty
              if (updateFormData.clientEmail && updateFormData.clientEmail.trim()) {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(updateFormData.clientEmail)) {
                  setValidationErrors(prev => ({
                    ...prev,
                    clientEmail: 'Please enter a valid email address',
                  }));
                  showToast('Please enter a valid email address');
                  return;
                }
              }

              try {
                setIsUpdating(true);

                const formattedDOB = updateFormData.clientDOB instanceof Date
                  ? moment(updateFormData.clientDOB).format('YYYY-MM-DD')
                  : '';

                const updateData = {
                  customerId: client.customerId,
                  salonId: client.salonId,
                  clientId: client.clientId,
                  clientName: updateFormData.clientName.trim() || '-',
                  clientPhoneNumber: updateFormData.clientPhoneNumber.replace(/\D/g, ''),
                  clientEmail: updateFormData.clientEmail.trim() || '-',
                  clientGender: updateFormData.clientGender || '-',
                  clientDOB: formattedDOB || '-',
                  serviceIdToRemove: '',
                  services: [],
                  clientStatus: client.clientStatus,
                  status: client.status,
                };

                const response = await updateClient(updateData);

                if (response?.data?.statuscode === 200) {
                  // Update local state immediately with the new values
                  setClient((prev: any) => ({
                    ...prev,
                    clientName: updateFormData.clientName.trim() || '-',
                    clientEmail: updateFormData.clientEmail.trim() || '-',
                    clientPhoneNumber: updateFormData.clientPhoneNumber.replace(/\D/g, ''),
                    clientGender: updateFormData.clientGender || '-',
                    clientDOB: formattedDOB || '-',
                  }));

                  setUpdateModalVisible(false);
                  // showToast('Customer updated successfully');
                  showToast(
                    'Success',
                    'Customer updated successfully',
                    'success'
                  );
                } else {
                  throw new Error(response?.data?.message || 'Update failed');
                }
              } catch (error) {
                console.error('Update error:', error);
                showToast('Error updating customer');
              } finally {
                setIsUpdating(false);
              }
            }}
            disabled={isUpdating}
          >
            <LinearGradient
              colors={['#273186', '#E194D3']}
              start={{ x: 0.1, y: 0.1 }}
              end={{ x: 1, y: 0.5 }}
              style={{
                borderRadius: responsiveWidth(2),
                height: responsiveHeight(6),
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: responsiveFontSize(2) }}>
                {isUpdating ? 'Updating...' : 'Update'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isVisible={deleteModalVisible}
        useNativeDriver={true}
        hideModalContentWhileAnimating={true}
        onBackdropPress={() => setDeleteModalVisible(false)}
      >
        <View style={styles.deleteModalContainer}>
          <Text style={styles.deleteModalText}>
            Are you sure you want to delete this customer?
          </Text>
          <View style={styles.deleteModalButtons}>
            <TouchableOpacity
              style={[styles.deleteModalButton, styles.cancelButton]}
              onPress={() => setDeleteModalVisible(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.deleteModalButton, styles.yesBtn]}
              onPress={() => {
                setDeleteModalVisible(false);
                setIsDeleting(true);
                handleDelete();
              }}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Text style={styles.deleteButtonText}>Delete</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <CustomToastModal/>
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
  callIcon: {
    width: responsiveWidth(6),
    height: responsiveWidth(6),
    paddingVertical: responsiveHeight(2),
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
    // backgroundColor: ''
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
    paddingVertical: responsiveHeight(1.5),
    paddingHorizontal: responsiveWidth(3),
    alignItems: 'center',
    borderRadius: 10,
    marginHorizontal: responsiveWidth(1),
    minWidth: responsiveWidth(25),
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: '5%',
    marginTop: responsiveHeight(1),
    marginBottom: responsiveHeight(2),
    marginHorizontal: responsiveWidth(3),
  },
  datePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F5F5F5',
    width: '47%',
    height: responsiveHeight(5),
    borderRadius: responsiveWidth(2),
    paddingHorizontal: responsiveWidth(3),
  },
  datePickerText: {
    color: '#000',
    marginLeft: 8,
    fontSize: 12,
  },
  dateButtonIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  clearDateButton: {
    padding: 5,
    marginRight: 5,
  },
  clearDateText: {
    fontSize: 20,
    color: '#666',
    fontWeight: 'bold',
  },
  calendarIcon: {
    width: 15,
    height: 15,
    marginRight: responsiveWidth(1),
    alignSelf: 'center',
  },
  deleteModalContainer: {
    backgroundColor: '#fff',
    borderRadius: responsiveWidth(4),
    padding: responsiveWidth(6),
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteModalText: {
    fontSize: responsiveFontSize(2),
    color: '#2D2D2D',
    textAlign: 'center',
    marginBottom: responsiveHeight(3),
    fontWeight: '600',
  },
  deleteModalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: responsiveHeight(2),
  },
  deleteModalButton: {
    flex: 1,
    height: responsiveHeight(5.5),
    borderRadius: responsiveWidth(2),
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: responsiveWidth(1.5),
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  cancelButtonText: {
    color: '#888282',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '700',
  },
  yesBtn: {
    backgroundColor: '#E194D3',
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '700',
  },
});

export default SingleCustomerScreen;

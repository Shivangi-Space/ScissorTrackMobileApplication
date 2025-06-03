import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Share,
  Image,
  Linking,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../Navigation/AuthStack';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import { createInvoice, getSingleInvoice } from '../../Store/Api';
import Toast from 'react-native-toast-message';
import RNPrint from 'react-native-print';
import ViewShot from "react-native-view-shot";
import * as FileSystem from 'react-native-fs';
import RNFS from 'react-native-fs';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import moment from 'moment';

type Props = NativeStackScreenProps<RootStackParamList, 'InvoicePreview'> & {
  route: {
    params: {
      invoice: Invoice;
      mode?: 'create' | 'view';
      customerId?: string;
      salonId?: string;
      invoiceDate?: string;
      invoiceId?: string;
    }
  }
};

interface Service {
  id: string;
  name: string;
  amount: number;
  count: number;
  employeeId?: string;
  employeeName?: string;
  employeeCommission?: number;
}

interface Product {
  id: string;
  name: string;
  amount: number;
  count: number;
  employeeId?: string;
  employeeName?: string;
  employeeCommission?: number;
}

interface Invoice {
  id: string;
  customerId: string;
  salonId: string;
  clientId: string;
  date: string;
  invoiceDate?: string;
  customer: {
    name: string;
    phone?: string;
    email?: string;
    gender?: string;
  };
  services: Array<{
    id: string;
    name: string;
    amount: number;
    count: number;
    employeeId?: string;
    employeeName?: string;
    employeeCommission?: number;
    discountedAmount?: number;
    serviceDiscount?: number;
  }>;
  products: Array<{
    id: string;
    name: string;
    amount: number;
    count: number;
    employeeId?: string;
    employeeName?: string;
    employeeCommission?: number;
    totalAmount?: number;
    purchasingAmount?: number;
    productDiscount?: number;
    purchaseDate?: string;
  }>;
  total: number;
  discount?: {
    type: 'none' | 'flat' | 'percentage';
    value: number;
  };
  paymentMode: 'Cash' | 'Online';
  totalBeforeDiscount?: number;
  totalDiscount?: number;
  afterDiscountServiceAmount?: number;
  afterDiscountProductAmount?: number;
}

interface ApiResponse {
  data: any;
  message: string;
  statuscode: number;
}

// Helper function to format invoice data consistently
// const formatInvoiceData = (data: any, mode: 'create' | 'view'): Invoice => {
//   if (mode === 'create') {
//     console.log('Create mode - Received data:', data); // Add this log

//     const services = (data.services || []).map((service: any) => {
//       console.log('Processing service:', service);
//       return {
//         id: service.serviceId || service.id || '',
//         name: service.serviceName || service.name || '',
//         amount: Number(service.serviceAmount || service.amount || 0),
//         count: Number(service.count || service.quantity || 1),
//         employeeId: service.employeeId || '',
//         employeeName: service.employeeName || '',
//         employeeCommission: service.employeeCommission ? Number(service.employeeCommission) : undefined,
//         discountedAmount: Number(service.discountedAmount || service.serviceAmount || service.amount || 0),
//         serviceDiscount: Number(service.serviceDiscount || 0)
//       };
//     });

//     const products = (data.products || []).map((product: any) => {
//       console.log('Processing product:', product);
//       return {
//         id: product.productId || product.id || '',
//         name: product.productName || product.name || '',
//         amount: Number(product.productAmount || product.amount || 0),
//         count: Number(product.count || product.quantity || 1),
//         employeeId: product.employeeId || '',
//         employeeName: product.employeeName || '',
//         employeeCommission: product.employeeCommission ? Number(product.employeeCommission) : undefined,
//         totalAmount: Number(product.totalAmount || product.productAmount || product.amount || 0),
//         purchasingAmount: Number(product.purchasingAmount || 0),
//         productDiscount: Number(product.productDiscount || 0)
//       };
//     });

//     // Calculate totals with proper discount handling
//     const serviceSubtotal = services.reduce((sum: number, service: Service) => sum + (service.amount * service.count), 0);
//     const productSubtotal = products.reduce((sum: number, product: Product) => sum + (product.amount * product.count), 0);
//     const subtotal = serviceSubtotal + productSubtotal;

//     // Calculate discount amount based on type
//     let discountAmount = 0;
//     let serviceDiscountAmount = 0;
//     let productDiscountAmount = 0;

//     // Log the discount data
//     console.log('Discount data:', {
//       discount: data.discount,
//       discountType: data.discountType,
//       discountValue: data.discount
//     });

//     if (data.discount || data.discountType) {
//       const discountType = data.discount?.type || data.discountType;
//       const discountValue = Number(data.discount?.value || data.discount || 0);

//       console.log('Processing discount:', { discountType, discountValue });

//       if (discountType === 'flat') {
//         // For flat discount, distribute proportionally between services and products
//         const serviceRatio = serviceSubtotal / subtotal;
//         const productRatio = productSubtotal / subtotal;
        
//         serviceDiscountAmount = discountValue * serviceRatio;
//         productDiscountAmount = discountValue * productRatio;
//         discountAmount = discountValue;
//       } else if (discountType === 'percentage') {
//         // For percentage discount, calculate separately for services and products
//         serviceDiscountAmount = (serviceSubtotal * discountValue) / 100;
//         productDiscountAmount = (productSubtotal * discountValue) / 100;
//         discountAmount = serviceDiscountAmount + productDiscountAmount;
//       }
//     }

//     const finalTotal = subtotal - discountAmount;

//     console.log('Create mode - Final calculations:', {
//       subtotal,
//       serviceSubtotal,
//       productSubtotal,
//       discountType: data.discount?.type || data.discountType,
//       discountValue: data.discount?.value || data.discount,
//       serviceDiscountAmount,
//       productDiscountAmount,
//       discountAmount,
//       finalTotal
//     });

//     return {
//       id: data.id || '',
//       customerId: data.customerId || '',
//       salonId: data.salonId || '',
//       clientId: data.clientId || '',
//       date: data.invDate || data.date || '',
//       customer: {
//         name: data.clientName || data.customer?.name || '',
//         phone: data.clientPhoneNumber || data.customer?.phone || '',
//         email: data.clientEmail || data.customer?.email || 'N/A',
//         gender: data.customer?.gender || ''
//       },
//       services,
//       products,
//       total: finalTotal,
//       discount: {
//         type: data.discount?.type || data.discountType || 'none',
//         value: Number(data.discount?.value || data.discount || 0)
//       },
//       paymentMode: data.paymentMethod || data.paymentMode || 'Cash',
//       totalBeforeDiscount: subtotal,
//       totalDiscount: discountAmount,
//       afterDiscountServiceAmount: serviceSubtotal - serviceDiscountAmount,
//       afterDiscountProductAmount: productSubtotal - productDiscountAmount
//     };
//   } else {
//     // View mode - API response format
//     const apiData = data.data || data;
//     console.log('API Data:', apiData); // Log the API data

//     const services = Array.isArray(apiData.services) ? apiData.services.map((service: any) => {
//       console.log('Processing API service:', service); // Log each service
//       return {
//         id: service.serviceId || '',
//         name: service.serviceName || '',
//         amount: Number(service.serviceAmount || service.amount || 0),
//         count: Number(service.quantity || service.count || 1),
//         employeeId: service.employee?.[0]?.employeeId || '',
//         employeeName: service.employee?.[0]?.employeeName || '',
//         employeeCommission: service.employee?.[0]?.employeeCommission 
//           ? Number(service.employee[0].employeeCommission.replace('%', '')) 
//           : undefined,
//         discountedAmount: Number(service.discountedServiceAmount || service.serviceAmount || 0),
//         serviceDiscount: Number(service.serviceDiscount || 0)
//       };
//     }) : [];

//     const products = Array.isArray(apiData.products) ? apiData.products.map((product: any) => {
//       console.log('Processing API product:', product); // Log each product
//       return {
//         id: product.productId || '',
//         name: product.productName || '',
//         amount: Number(product.productAmount || product.amount || 0),
//         count: Number(product.quantity || product.count || 1),
//         employeeId: product.employee?.[0]?.employeeId || '',
//         employeeName: product.employee?.[0]?.employeeName || '',
//         employeeCommission: product.employee?.[0]?.employeeCommission 
//           ? Number(product.employee[0].employeeCommission.replace('%', '')) 
//           : undefined,
//         totalAmount: Number(product.totalProductAmount || product.productAmount || 0),
//         purchasingAmount: Number(product.purchasingAmount || 0),
//         productDiscount: Number(product.productDiscount || 0),
//         purchaseDate: product.purchaseDate || ''
//       };
//     }) : [];

//     // Calculate totals for view mode with proper discount handling
//     const serviceSubtotal = services.reduce((sum: number, service: Service) => sum + (service.amount * service.count), 0);
//     const productSubtotal = products.reduce((sum: number, product: Product) => sum + (product.amount * product.count), 0);
//     const subtotal = serviceSubtotal + productSubtotal;

//     // Calculate discount amount based on type
//     let discountAmount = 0;
//     let serviceDiscountAmount = 0;
//     let productDiscountAmount = 0;

//     if (apiData.discountType) {
//       if (apiData.discountType === 'flat') {
//         // For flat discount, distribute proportionally between services and products
//         const serviceRatio = serviceSubtotal / subtotal;
//         const productRatio = productSubtotal / subtotal;
        
//         serviceDiscountAmount = Number(apiData.discount || 0) * serviceRatio;
//         productDiscountAmount = Number(apiData.discount || 0) * productRatio;
//         discountAmount = Number(apiData.discount || 0);
//       } else if (apiData.discountType === 'percentage') {
//         // For percentage discount, calculate separately for services and products
//         serviceDiscountAmount = (serviceSubtotal * Number(apiData.discount || 0)) / 100;
//         productDiscountAmount = (productSubtotal * Number(apiData.discount || 0)) / 100;
//         discountAmount = serviceDiscountAmount + productDiscountAmount;
//       }
//     }

//     const finalTotal = subtotal - discountAmount;

//     console.log('View mode - Discount calculations:', {
//       discountType: apiData.discountType,
//       discountValue: apiData.discount,
//       subtotal,
//       serviceSubtotal,
//       productSubtotal,
//       serviceDiscountAmount,
//       productDiscountAmount,
//       discountAmount,
//       finalTotal,
//       apiTotal: apiData.totalInvoiceAmount
//     });

//     return {
//       id: apiData.invoiceId || '',
//       customerId: apiData.clientId || '',
//       salonId: apiData.salonId || '',
//       clientId: apiData.clientId || '',
//       date: apiData.dateCreated || apiData.invDate || '',
//       customer: {
//         name: apiData.clientName || '',
//         phone: apiData.clientPhoneNumber || '',
//         email: apiData.clientEmail || 'N/A',
//         gender: apiData.clientGender || ''
//       },
//       services,
//       products,
//       total: Number(apiData.totalInvoiceAmount || finalTotal),
//       discount: apiData.discountType ? {
//         type: apiData.discountType as 'none' | 'flat' | 'percentage',
//         value: Number(apiData.discount || 0)
//       } : undefined,
//       paymentMode: (apiData.paymentMethod?.charAt(0).toUpperCase() + 
//         apiData.paymentMethod?.slice(1)) as 'Cash' | 'Online' || 'Cash',
//       totalBeforeDiscount: Number(apiData.totalBeforeDiscount || subtotal),
//       totalDiscount: Number(apiData.totalDiscount || discountAmount),
//       afterDiscountServiceAmount: Number(apiData.afterDiscountServiceAmount || (serviceSubtotal - serviceDiscountAmount)),
//       afterDiscountProductAmount: Number(apiData.afterDiscountProductAmount || (productSubtotal - productDiscountAmount))
//     };
//   }
// };

const formatInvoiceData = (data: any, mode: 'create' | 'view'): Invoice => {
  if (mode === 'create') {
    console.log('Create mode - Received data:', data);
    console.log('Raw date fields:', data.invoiceDate, data.invDate, data.date);
    

    const services = (data.services || []).map((service: any) => {
      console.log('Processing service:', service);
      return {
        id: service.serviceId || service.id || '',
        name: service.serviceName || service.name || '',
        amount: Number(service.serviceAmount || service.amount || 0),
        count: Number(service.count || service.quantity || 1),
        employeeId: service.employee?.[0]?.employeeId || '',
        employeeName: service.employee?.[0]?.employeeName || '',
        employeeCommission: service.employee?.[0]?.employeeCommission
          ? Number(service.employee[0].employeeCommission.replace('%', ''))
          : undefined,
        discountedAmount: Number(service.discountedAmount || service.amount || 0),
        serviceDiscount: Number(service.serviceDiscount || 0)
      };
    });

    const products = (data.products || []).map((product: any) => {
      console.log('Processing product:', product);
      return {
        id: product.productId || product.id || '',
        name: product.productName || product.name || '',
        amount: Number(product.productAmount || product.amount || 0),
        count: Number(product.count || product.quantity || 1),
        employeeId: product.employee?.[0]?.employeeId || '',
        employeeName: product.employee?.[0]?.employeeName || '',
        employeeCommission: product.employee?.[0]?.employeeCommission
          ? Number(product.employee[0].employeeCommission.replace('%', ''))
          : undefined,
        totalAmount: Number(product.totalAmount || product.productAmount || 0),
        purchasingAmount: Number(product.purchasingAmount || 0),
        productDiscount: Number(product.productDiscount || 0)
      };
    });

    const serviceSubtotal = services.reduce((sum: number, service: Service) => sum + (service.amount * service.count), 0);
    const productSubtotal = products.reduce((sum: number, product: Product) => sum + (product.amount * product.count), 0);
    const subtotal = serviceSubtotal + productSubtotal;

    let discountAmount = 0;
    let serviceDiscountAmount = 0;
    let productDiscountAmount = 0;

    if (data.discountType) {
      if (data.discountType === 'flat') {
        const serviceRatio = serviceSubtotal / subtotal;
        const productRatio = productSubtotal / subtotal;
        serviceDiscountAmount = Number(data.discount || 0) * serviceRatio;
        productDiscountAmount = Number(data.discount || 0) * productRatio;
        discountAmount = Number(data.discount || 0);
      } else if (data.discountType === 'percentage') {
        serviceDiscountAmount = (serviceSubtotal * Number(data.discount || 0)) / 100;
        productDiscountAmount = (productSubtotal * Number(data.discount || 0)) / 100;
        discountAmount = serviceDiscountAmount + productDiscountAmount;
      }
    }

    const finalTotal = subtotal - discountAmount;

    return {
      id: data.id || '',
      customerId: data.customerId || '',
      salonId: data.salonId || '',
      clientId: data.clientId || '',
      date: data.invoiceDate || data.invDate || data.date || '',
      customer: {
        name: data.clientName || '',
        phone: data.clientPhoneNumber || '',
        email: data.clientEmail || 'N/A',
        gender: data.clientGender || ''
      },
      services,
      products,
      total: finalTotal,
      discount: {
        type: data.discountType || 'none',
        value: Number(data.discount || 0)
      },
      paymentMode: data.paymentMethod?.charAt(0).toUpperCase() + data.paymentMethod?.slice(1) || 'Cash',
      totalBeforeDiscount: subtotal,
      totalDiscount: discountAmount,
      afterDiscountServiceAmount: serviceSubtotal - serviceDiscountAmount,
      afterDiscountProductAmount: productSubtotal - productDiscountAmount
    };
  } else {
    // View mode (unchanged from your original)
    const apiData = data.data || data;
    console.log('API Data:', apiData);

    const services = Array.isArray(apiData.services) ? apiData.services.map((service: any) => ({
      id: service.serviceId || '',
      name: service.serviceName || '',
      amount: Number(service.serviceAmount || service.amount || 0),
      count: Number(service.quantity || service.count || 1),
      employeeId: service.employee?.[0]?.employeeId || '',
      employeeName: service.employee?.[0]?.employeeName || '',
      employeeCommission: service.employee?.[0]?.employeeCommission
        ? Number(service.employee[0].employeeCommission.replace('%', ''))
        : undefined,
      discountedAmount: Number(service.discountedServiceAmount || service.serviceAmount || 0),
      serviceDiscount: Number(service.serviceDiscount || 0)
    })) : [];

    const products = Array.isArray(apiData.products) ? apiData.products.map((product: any) => ({
      id: product.productId || '',
      name: product.productName || '',
      amount: Number(product.productAmount || product.amount || 0),
      count: Number(product.quantity || product.count || 1),
      employeeId: product.employee?.[0]?.employeeId || '',
      employeeName: product.employee?.[0]?.employeeName || '',
      employeeCommission: product.employee?.[0]?.employeeCommission
        ? Number(product.employee[0].employeeCommission.replace('%', ''))
        : undefined,
      totalAmount: Number(product.totalProductAmount || product.productAmount || 0),
      purchasingAmount: Number(product.purchasingAmount || 0),
      productDiscount: Number(product.productDiscount || 0),
      purchaseDate: product.purchaseDate || ''
    })) : [];

    const serviceSubtotal = services.reduce((sum: number, service: Service) => sum + (service.amount * service.count), 0);
    const productSubtotal = products.reduce((sum: number, product: Product) => sum + (product.amount * product.count), 0);
    const subtotal = serviceSubtotal + productSubtotal;

    let discountAmount = 0;
    let serviceDiscountAmount = 0;
    let productDiscountAmount = 0;

    if (apiData.discountType) {
      if (apiData.discountType === 'flat') {
        const serviceRatio = serviceSubtotal / subtotal;
        const productRatio = productSubtotal / subtotal;
        serviceDiscountAmount = Number(apiData.discount || 0) * serviceRatio;
        productDiscountAmount = Number(apiData.discount || 0) * productRatio;
        discountAmount = Number(apiData.discount || 0);
      } else if (apiData.discountType === 'percentage') {
        serviceDiscountAmount = (serviceSubtotal * Number(apiData.discount || 0)) / 100;
        productDiscountAmount = (productSubtotal * Number(apiData.discount || 0)) / 100;
        discountAmount = serviceDiscountAmount + productDiscountAmount;
      }
    }

    const finalTotal = subtotal - discountAmount;

    return {
      id: apiData.invoiceId || '',
      customerId: apiData.clientId || '',
      salonId: apiData.salonId || '',
      clientId: apiData.clientId || '',
      date: apiData.invoiceDate || apiData.invDate || '',
      // date: apiData.invDate || '',
      customer: {
        name: apiData.clientName || '',
        phone: apiData.clientPhoneNumber || '',
        email: apiData.clientEmail || 'N/A',
        gender: apiData.clientGender || ''
      },
      services,
      products,
      total: Number(apiData.totalInvoiceAmount || finalTotal),
      discount: apiData.discountType ? {
        type: apiData.discountType as 'none' | 'flat' | 'percentage',
        value: Number(apiData.discount || 0)
      } : undefined,
      paymentMode: (apiData.paymentMethod?.charAt(0).toUpperCase() + apiData.paymentMethod?.slice(1)) || 'Cash',
      totalBeforeDiscount: Number(apiData.totalBeforeDiscount || subtotal),
      totalDiscount: Number(apiData.totalDiscount || discountAmount),
      afterDiscountServiceAmount: Number(apiData.afterDiscountServiceAmount || (serviceSubtotal - serviceDiscountAmount)),
      afterDiscountProductAmount: Number(apiData.afterDiscountProductAmount || (productSubtotal - productDiscountAmount))
    };
  }
};


const InvoicePreview: React.FC<Props> = ({ navigation, route }) => {
  const { 
    invoice: initialInvoice, 
    mode = 'create',
    customerId,
    salonId,
    invoiceDate,
    invoiceId 
  } = route.params;
  const viewShotRef = useRef<any>(null);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [invoice, setInvoice] = useState<Invoice>(() => formatInvoiceData(initialInvoice, mode));

  console.log('InvoicePreview received invoice:', initialInvoice);

  // useEffect(() => {
  //   const fetchInvoice = async () => {
  //     if (mode === 'create') {
  //       // For create mode, just format the initial invoice data
  //       const formattedInvoice = formatInvoiceData(initialInvoice, mode);
  //       console.log('Create mode - Formatted invoice:', formattedInvoice);
  //       setInvoice(formattedInvoice);
  //       return;
  //     }

  //     if (mode === 'view') {
  //       try {
  //         setIsLoading(true);
          
  //         // Format date if needed
  //         const formatDate = (dateString: string) => {
  //           if (!dateString) return '';
  //           const parts = dateString.split('/');
  //           // If already in DD/MM/YYYY format, return as is
  //           if (parts[0].length === 2) return dateString;
  //           // Convert from YYYY/MM/DD to DD/MM/YYYY
  //           return `${parts[2]}/${parts[1]}/${parts[0]}`;
  //         };

  //         // Log the initial route params
  //         console.log('=== Initial Route Params ===');
  //         console.log('Mode:', mode);
  //         console.log('Route Params:', {
  //           customerId,
  //           salonId,
  //           invoiceId,
  //           invoiceDate,
  //           initialInvoice
  //         });

  //         // Use initialInvoice data if route params are not provided
  //         const fetchParams = {
  //           customerId: customerId || initialInvoice?.customerId,
  //           salonId: salonId || initialInvoice?.salonId,
  //           invoiceId: invoiceId || initialInvoice?.id,
  //           invoiceDate: formatDate(invoiceDate || initialInvoice?.date),
  //         };

  //         // Log the final parameters being used
  //         console.log('=== Fetch Parameters ===');
  //         console.log('Final Parameters:', fetchParams);
  //         console.log('Initial Invoice:', initialInvoice);

  //         // Validate required parameters
  //         if (!fetchParams.customerId || !fetchParams.salonId || !fetchParams.invoiceId || !fetchParams.invoiceDate) {
  //           console.error('Missing required parameters:', {
  //             customerId: fetchParams.customerId,
  //             salonId: fetchParams.salonId,
  //             invoiceId: fetchParams.invoiceId,
  //             invoiceDate: fetchParams.invoiceDate,
  //             fromRoute: { customerId, salonId, invoiceId, invoiceDate },
  //             fromInitial: {
  //               customerId: initialInvoice?.customerId,
  //               salonId: initialInvoice?.salonId,
  //               id: initialInvoice?.id,
  //               date: initialInvoice?.date
  //             }
  //           });
  //           // Instead of throwing error, use initial invoice data
  //           console.log('Using initial invoice data due to missing parameters');
  //           const formattedInvoice = formatInvoiceData(initialInvoice, 'create');
  //           setInvoice(formattedInvoice);
  //           return;
  //         }

  //         // Log before API call
  //         console.log('=== Calling getSingleInvoice ===');
  //         console.log('Parameters:', fetchParams);

  //         // Fetch invoice from API
  //         const response = await getSingleInvoice(
  //           fetchParams.customerId,
  //           fetchParams.salonId,
  //           fetchParams.invoiceId,
  //           fetchParams.invoiceDate,
  //           'view'
  //         );

  //         // Log API response
  //         console.log('=== API Response ===');
  //         console.log('Status:', response?.statuscode);
  //         console.log('Message:', response?.message);
  //         console.log('Has Data:', !!response?.data);
  //         console.log('Data Type:', typeof response?.data);
  //         console.log('Raw Response:', JSON.stringify(response, null, 2));

  //         if (response?.statuscode === 200 && response?.data) {
  //           // Handle both array and object response formats
  //           const invoiceData = Array.isArray(response.data) ? response.data[0] : response.data;
            
  //           if (invoiceData) {
  //             // Format and set invoice data
  //             const formattedInvoice = formatInvoiceData(invoiceData, mode);
  //             console.log('=== Formatted Invoice ===');
  //             console.log('Formatted Data:', {
  //               id: formattedInvoice.id,
  //               customerId: formattedInvoice.customerId,
  //               salonId: formattedInvoice.salonId,
  //               date: formattedInvoice.date,
  //               servicesCount: formattedInvoice.services.length,
  //               productsCount: formattedInvoice.products.length,
  //               total: formattedInvoice.total
  //             });
              
  //             setInvoice(formattedInvoice);
  //           } else {
  //             console.log('No invoice data in response, using initial invoice data');
  //             const formattedInvoice = formatInvoiceData(initialInvoice, 'create');
  //             setInvoice(formattedInvoice);
  //           }
  //         } else {
  //           console.log('API returned error or no data, using initial invoice data');
  //           // Use initial invoice data as fallback
  //           const formattedInvoice = formatInvoiceData(initialInvoice, 'create');
  //           setInvoice(formattedInvoice);
            
  //           if (response?.statuscode !== 200) {
  //             Toast.show({
  //               type: 'error',
  //               text1: 'Failed to load invoice details',
  //               text2: response?.message || 'No data found',
  //               position: 'top',
  //               visibilityTime: 3000,
  //             });
  //           }
  //         }
  //       } catch (error: any) {
  //         console.error('=== Error Fetching Invoice ===');
  //         console.error('Error:', {
  //           message: error?.message,
  //           response: error?.response?.data,
  //           params: {
  //             customerId,
  //             salonId,
  //             invoiceId,
  //             invoiceDate
  //           }
  //         });

  //         // Use initial invoice data as fallback
  //         console.log('Using initial invoice data due to error');
  //         const formattedInvoice = formatInvoiceData(initialInvoice, 'create');
  //         setInvoice(formattedInvoice);
          
  //         Toast.show({
  //           type: 'error',
  //           text1: 'Failed to load invoice details',
  //           text2: error?.response?.data?.message || error?.message,
  //           position: 'top',
  //           visibilityTime: 3000,
  //         });
  //       } finally {
  //         setIsLoading(false);
  //       }
  //     }
  //   };

  //   fetchInvoice();
  // }, [mode, customerId, salonId, invoiceDate, invoiceId, initialInvoice]);

  useEffect(() => {
    const fetchInvoice = async () => {
      if (mode === 'create') {
        // For create mode, just format the initial invoice data
        const formattedInvoice = formatInvoiceData(initialInvoice, mode);
        console.log('Create mode - Formatted invoice:', formattedInvoice);
        setInvoice(formattedInvoice);
        return;
      }
  
      if (mode === 'view') {
        try {
          setIsLoading(true);
  
          // Helper to format invoiceDate if needed (expecting ISO or Date string)
          const formatDate = (dateInput: string | Date) => {
            if (!dateInput) return '';
            const dateObj = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
            // Format as 'DD/MM/YYYY'
            const dd = String(dateObj.getDate()).padStart(2, '0');
            const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
            const yyyy = dateObj.getFullYear();
            return `${dd}/${mm}/${yyyy}`;
          };
  
          // Log initial route params and invoice dates
          console.log('=== Initial Route Params ===');
          console.log('Mode:', mode);
          console.log('customerId:', customerId);
          console.log('salonId:', salonId);
          console.log('invoiceId:', invoiceId);
          console.log('invoiceDate (raw):', invoiceDate);
          console.log('initialInvoice.dateCreated:', initialInvoice?.dateCreated);
          console.log('initialInvoice.invoiceDate:', initialInvoice?.invoiceDate);
  
          // Determine the invoiceDate and dateCreated to use for fetching
          // Prefer route param invoiceDate or fallback to initialInvoice.invoiceDate
          const invDateToUse = invoiceDate || initialInvoice?.invoiceDate;
          const dateCreatedToUse = initialInvoice?.dateCreated || null;
  
          // Format invoiceDate for API call (string in DD/MM/YYYY format)
          const formattedInvoiceDate = formatDate(invDateToUse);
  
          // Prepare fetch parameters
          const fetchParams = {
            customerId: customerId || initialInvoice?.customerId,
            salonId: salonId || initialInvoice?.salonId,
            invoiceId: invoiceId || initialInvoice?.id,
            invoiceDate: formattedInvoiceDate,
            dateCreated: dateCreatedToUse,  // optional, log only, not sent to API here
          };
  
          // Log the final parameters and dates used for fetch
          console.log('=== Fetch Parameters ===');
          console.log('CustomerId:', fetchParams.customerId);
          console.log('SalonId:', fetchParams.salonId);
          console.log('InvoiceId:', fetchParams.invoiceId);
          console.log('InvoiceDate (formatted DD/MM/YYYY):', fetchParams.invoiceDate);
          console.log('DateCreated (from invoice data):', fetchParams.dateCreated);
  
          // Validate required parameters
          if (!fetchParams.customerId || !fetchParams.salonId || !fetchParams.invoiceId || !fetchParams.invoiceDate) {
            console.error('Missing required parameters for fetching invoice:', fetchParams);
            console.log('Using initial invoice data due to missing params');
            const formattedInvoice = formatInvoiceData(initialInvoice, 'create');
            setInvoice(formattedInvoice);
            return;
          }
  
          // Call API with correct params
          const response = await getSingleInvoice(
            fetchParams.customerId,
            fetchParams.salonId,
            fetchParams.invoiceId,
            fetchParams.invoiceDate,
            'view'
          );
  
          // Log API response details
          console.log('=== API Response ===');
          console.log('Status:', response?.statuscode);
          console.log('Message:', response?.message);
          console.log('Has Data:', !!response?.data);
  
          if (response?.statuscode === 200 && response?.data) {
            const invoiceData = Array.isArray(response.data) ? response.data[0] : response.data;
            if (invoiceData) {
              // Log fetched invoice dates from response
              console.log('Fetched Invoice invoiceDate:', invoiceData.invoiceDate);
              console.log('Fetched Invoice dateCreated:', invoiceData.dateCreated);
  
              // Format and set invoice
              const formattedInvoice = formatInvoiceData(invoiceData, mode);
              setInvoice(formattedInvoice);
            } else {
              console.log('No invoice data returned, fallback to initial invoice');
              const formattedInvoice = formatInvoiceData(initialInvoice, 'create');
              setInvoice(formattedInvoice);
            }
          } else {
            console.log('API returned error or no data, fallback to initial invoice');
            const formattedInvoice = formatInvoiceData(initialInvoice, 'create');
            setInvoice(formattedInvoice);
  
            if (response?.statuscode !== 200) {
              Toast.show({
                type: 'error',
                text1: 'Failed to load invoice details',
                text2: response?.message || 'No data found',
                position: 'top',
                visibilityTime: 3000,
              });
            }
          }
        } catch (error: any) {
          console.error('Error fetching invoice:', error);
          console.log('Using initial invoice data due to error');
          const formattedInvoice = formatInvoiceData(initialInvoice, 'create');
          setInvoice(formattedInvoice);
  
          Toast.show({
            type: 'error',
            text1: 'Failed to load invoice details',
            text2: error?.response?.data?.message || error?.message,
            position: 'top',
            visibilityTime: 3000,
          });
        } finally {
          setIsLoading(false);
        }
      }
    };
  
    fetchInvoice();
  }, [mode, customerId, salonId, invoiceDate, invoiceId, initialInvoice]);
  
  

  console.log('Invoice services:', invoice.services);

const handleShare = async () => {
  try {
    setIsLoading(true);

    if (!viewShotRef.current) {
      Toast.show({
        type: 'error',
        text1: 'Invoice preview not ready',
        position: 'top',
        visibilityTime: 2000,
      });
      return;
    }

    // Capture the invoice view as an image
    const uri = await viewShotRef.current.capture({
      format: 'jpg',
      quality: 0.9,
      width: 1080,
      height: 1920,
      result: 'data-uri',
    });

    // Create a temporary file name
    const fileName = `invoice_${invoice.id}_${Date.now()}.jpg`;
    const base64Data = uri.replace('data:image/jpeg;base64,', '');
    const filePath = `${RNFS.CachesDirectoryPath}/${fileName}`;

    // Write the image to a temporary file
    await RNFS.writeFile(filePath, base64Data, 'base64');

    // Format the invoice details as text
    const formattedText = `
*Invoice Details*

*Customer Information*
Name: ${capitalizeFirstLetter(invoice.customer.name)}
Phone: ${invoice.customer.phone || '-'}
Email: ${invoice.customer.email || '-'}
Date: ${invoice.date}

*Services*
${invoice.services.map(service => `
Name: ${capitalizeFirstLetter(service.name)}
Amount: ₹${formatIndianCurrency(service.amount)}
Quantity: ${service.count}
Total: ₹${formatIndianCurrency(service.amount * service.count)}
${service.employeeName ? `Employee: ${capitalizeFirstLetter(service.employeeName)} (${service.employeeCommission}%)` : ''}
`).join('\n')}

${invoice.products && invoice.products.length > 0 ? `
*Products*
${invoice.products.map(product => `
Name: ${capitalizeFirstLetter(product.name)}
Amount: ₹${formatIndianCurrency(product.amount)}
Quantity: ${product.count}
Total: ₹${formatIndianCurrency(product.amount * product.count)}
${product.employeeName ? `Employee: ${capitalizeFirstLetter(product.employeeName)} (${product.employeeCommission}%)` : ''}
`).join('\n')}
` : ''}

*Summary*
Subtotal: ₹${formatIndianCurrency(calculateSubtotal())}
${invoice.discount ? `Discount (${invoice.discount.type === 'percentage' ? `${invoice.discount.value}%` : 'flat'}): ₹${formatIndianCurrency(calculateDiscountAmount())}` : ''}
Payment Mode: ${capitalizeFirstLetter(invoice.paymentMode)}
Grand Total: ₹${formatIndianCurrency(calculateFinalTotal())}

*Thanks for visiting us!*
`;

    // Share both the image and formatted text
    await Share.share({
      title: `Invoice #${invoice.id}`,
      message: formattedText,
      url: Platform.OS === 'ios' ? uri : `file://${filePath}`,
    });

    // Clean up the temporary file after sharing
    setTimeout(async () => {
      try {
        await RNFS.unlink(filePath);
      } catch (err) {
        console.log('Cleanup error:', err);
      }
    }, 3000);

    Toast.show({
      type: 'success',
      text1: 'Invoice shared successfully',
      position: 'top',
      visibilityTime: 2000,
    });
  } catch (error) {
    console.error('Error sharing invoice:', error);
    Toast.show({
      type: 'error',
      text1: 'Failed to share invoice',
      position: 'top',
      visibilityTime: 3000,
    });
  } finally {
    setIsLoading(false);
  }
};

  const handlePrint = async () => {
    try {
      // Generate HTML content for printing
      const htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; }
              .header { text-align: center; margin-bottom: 20px; }
              .customer-info { 
                margin: 20px 0;
                padding: 10px;
                border-bottom: 1px solid #eee;
              }
              .table {
                width: 100%;
                border-collapse: collapse;
                margin: 20px 0;
              }
              .table th, .table td {
                border: 1px solid #ddd;
                padding: 8px;
                text-align: left;
              }
              .table th {
                background-color: #f8f8f8;
                color: #6C33A3;
                text-align: center;
              }
                .table td {
                text-align: center;
              }
              .employee-info {
                font-size: 12px;
                color: #666;
                margin-top: 4px;
              }
              .summary {
                margin-top: 20px;
                border-top: 1px solid #eee;
                padding-top: 10px;
              }
              .grand-total {
                font-size: 18px;
                font-weight: bold;
                color: #6C33A3;
                margin-top: 10px;
              }
              .section-title {
                color: #6C33A3;
                font-weight: bold;
                margin: 20px 0 20px 0;
                text-align: center;
              }
            </style>
          </head>
          <body>
            <div class="header">
              <h2>Invoice</h2>
              <p>Date: ${invoice.date}</p>
            </div>
  
            <div class="customer-info">
              <h3>Customer Details</h3>
              <p>Name: ${capitalizeFirstLetter(invoice.customer.name)}</p>
              ${invoice.customer.phone ? `<p>Phone: ${invoice.customer.phone}</p>` : ''}
              ${invoice.customer.email ? `<p>Email: ${invoice.customer.email}</p>` : ''}
            </div>
  
           
            <table class="table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Amount</th>
                  <th>Qty</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                ${invoice.services.map(service => `
                  <tr>
                    <td>
                      ${capitalizeFirstLetter(service.name)}
                      ${service.employeeName ? 
                        `<div class="employee-info">${capitalizeFirstLetter(service.employeeName)} (${service.employeeCommission}%)</div>` 
                        : ''}
                    </td>
                    <td>₹ ${formatIndianCurrency(service.amount)}</td>
                    <td>${service.count}</td>
                    <td>₹ ${formatIndianCurrency(service.amount * service.count)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
  
            ${invoice.products && invoice.products.length > 0 ? `
             
              
              <table class="table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Amount</th>
                    <th>Qty</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${invoice.products.map(product => `
                    <tr>
                      <td>
                        ${capitalizeFirstLetter(product.name)}
                        ${product.employeeName ? 
                          `<div class="employee-info">${capitalizeFirstLetter(product.employeeName)} (${product.employeeCommission}%)</div>` 
                          : ''}
                      </td>
                      <td>₹ ${formatIndianCurrency(product.amount)}</td>
                      <td>${product.count}</td>
                      <td>₹ ${formatIndianCurrency(product.amount * product.count)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            ` : ''}
  
            <div class="summary">
              <p>Subtotal: ₹ ${formatIndianCurrency(calculateSubtotal())}</p>
              ${invoice.discount ? 
                `<p>Discount ${invoice.discount.type === 'percentage' 
                  ? `(${invoice.discount.value}%)` 
                  : '(flat)'}: ₹ ${formatIndianCurrency(calculateDiscountAmount())}</p>` 
                : ''}
              <p>Payment mode: ${capitalizeFirstLetter(invoice.paymentMode)}</p>
              <p class="grand-total">Grand Total: ₹ ${formatIndianCurrency(calculateFinalTotal())}</p>
            </div>
          </body>
        </html>
      `;
  
      // Print the HTML content
      await RNPrint.print({
        html: htmlContent,
        printerURL: undefined, // iOS only
        jobName: `Invoice-${invoice.id}`,
      });
  
    } catch (error) {
      console.error('Error printing:', error);
      Toast.show({
        text1: 'Failed to print invoice',
        type: 'error',
        position: 'top',
        visibilityTime: 3000,
      });
    }
  };

  const handleDownload = async () => {
    try {
      setIsLoading(true);
      
      // Capture the view as an image
      const uri = await viewShotRef.current.capture();
      
      if (Platform.OS === 'android') {
        // For Android, save to Downloads folder
        const fileName = `Invoice-${Date.now()}.jpg`;
        const downloadPath = `${FileSystem.DownloadDirectoryPath}/${fileName}`;
        
        await FileSystem.copyFile(uri, downloadPath);
        
        Toast.show({
          text1: 'Invoice downloaded successfully',
          text2: `Saved to Downloads folder as ${fileName}`,
          type: 'success',
          position: 'top',
          visibilityTime: 3000,
        });
      } else {
        // For iOS, use share sheet
        await Share.share({
          url: uri,
          title: `Invoice #${invoice.id}`,
        });
      }
    } catch (error) {
      console.error('Error downloading invoice:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateInvoiceHTML = () => {
    return `
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; }
            .header { text-align: center; margin-bottom: 20px; }
            .customer-info { margin-bottom: 20px; }
            table { width: 100%; border-collapse: collapse; }
            th, td { padding: 8px; border: 1px solid #ddd; }
            th { background-color: #f5f5f5; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Invoice #${invoice.id}</h1>
            <p>Date: ${invoice.date}</p>
          </div>
          
          <div class="customer-info">
            <h3>Customer Details</h3>
            <p>Name: ${invoice.customer.name}</p>
            <p>Phone: ${invoice.customer.phone}</p>
            <p>Email: ${invoice.customer.email}</p>
          </div>

          <table>
            <thead>
              <tr>
                <th>Service</th>
                <th>Amount</th>
                <th>Quantity</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${invoice.services.map(service => `
                <tr>
                  <td>${service.name}</td>
                  <td>₹ ${service.amount}</td>
                  <td>${service.count}</td>
                  <td>₹ ${service.amount * service.count}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div style="margin-top: 20px;">
            <p><strong>Subtotal:</strong> ₹ ${calculateSubtotal()}</p>
            ${invoice.discount ? `
              <p><strong>Discount:</strong> ₹ ${calculateDiscountAmount()}</p>
            ` : ''}
            <p><strong>Grand Total:</strong> ₹ ${calculateFinalTotal()}</p>
            <p><strong>Payment Mode:</strong> ${invoice.paymentMode}</p>
          </div>
        </body>
      </html>
    `;
  };

  // Add function to calculate subtotal
  const calculateSubtotal = () => {
    const serviceSubtotal = (invoice.services || []).reduce((sum: number, service: Service) => 
      sum + (service.amount * service.count), 0);
    const productSubtotal = (invoice.products || []).reduce((sum: number, product: Product) => 
      sum + (product.amount * product.count), 0);
    return serviceSubtotal + productSubtotal;
  };

  // Update the calculateDiscountAmount function
  const calculateDiscountAmount = () => {
    console.log('Calculating discount amount for invoice:', invoice);
    
    if (!invoice.discount || invoice.discount.type === 'none') {
      console.log('No discount applied');
      return 0;
    }
    
    const subtotal = calculateSubtotal();
    const serviceSubtotal = invoice.services.reduce((sum, service) => sum + (service.amount * service.count), 0);
    const productSubtotal = invoice.products.reduce((sum, product) => sum + (product.amount * product.count), 0);

    console.log('Discount calculation inputs:', {
      discountType: invoice.discount.type,
      discountValue: invoice.discount.value,
      subtotal,
      serviceSubtotal,
      productSubtotal
    });

    let discountAmount = 0;

    if (invoice.discount.type === 'flat') {
      // For flat discount, distribute proportionally between services and products
      const serviceRatio = serviceSubtotal / subtotal;
      const productRatio = productSubtotal / subtotal;
      
      const serviceDiscount = invoice.discount.value * serviceRatio;
      const productDiscount = invoice.discount.value * productRatio;
      
      discountAmount = serviceDiscount + productDiscount;
    } else if (invoice.discount.type === 'percentage') {
      // For percentage discount, calculate the total discount amount
      discountAmount = (subtotal * invoice.discount.value) / 100;
    }

    console.log('Calculated discount amount:', discountAmount);
    return discountAmount;
  };

  // Update the calculateFinalTotal function
  const calculateFinalTotal = () => {
    const subtotal = calculateSubtotal();
    const discountAmount = calculateDiscountAmount();
    const finalTotal = subtotal - discountAmount;

    console.log('Final total calculation:', {
      subtotal,
      discountAmount,
      finalTotal
    });

    return finalTotal;
  };
  
  // Format number in Indian currency format (with commas)
  const formatIndianCurrency = (num: number) => {
    return num.toLocaleString('en-IN');
  };

  // Add this helper function after the formatIndianCurrency function
  const capitalizeFirstLetter = (str: string | undefined) => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  // const handleCreateInvoice = async () => {
  //   try {
  //     setIsLoading(true);
  
  //     // Get the invoice date and format it to "DD/MM/YYYY"
  //     const rawDate = route.params.invoiceDate || invoice.invoiceDate;
  //     if (!rawDate) throw new Error('Invoice date is required');
  
  //     const invoiceDate = moment(rawDate).format('DD/MM/YYYY');
  
  //     console.log('Invoice date:', invoiceDate);
  //     console.log('Current invoice state:', {
  //       invoice,
  //       date: invoiceDate,
  //       discount: invoice.discount
  //     });
  
  //     // Validate required fields
  //     if (!invoice.customerId || !invoice.salonId) {
  //       throw new Error('Missing required fields');
  //     }
  
  //     // Build request payload
  //     const invoiceData = {
  //       customerId: invoice.customerId,
  //       salonId: invoice.salonId,
  //       clientId: invoice.clientId || '',
  //       invDate: invoiceDate,
  //       clientName: invoice.customer.name || '',
  //       clientPhoneNumber: invoice.customer.phone || '',
  //       clientDOB: '',
  //       clientEmail: invoice.customer.email || '',
  
  //       services: invoice.services.map(service => ({
  //         serviceId: service.id,
  //         employee: service.employeeId
  //           ? [{
  //               employeeId: service.employeeId,
  //               employeeCommission: service.employeeCommission
  //                 ? `${service.employeeCommission}%`
  //                 : '0%'
  //             }]
  //           : []
  //       })),
  
  //       products: invoice.products.map(product => ({
  //         productId: product.id,
  //         quantityUsed: product.count || 1,
  //         employee: product.employeeId
  //           ? [{
  //               employeeId: product.employeeId,
  //               employeeCommission: product.employeeCommission
  //                 ? `${product.employeeCommission}%`
  //                 : '0%'
  //             }]
  //           : []
  //       })),
  
  //       discountType: invoice.discount?.type || 'none',
  //       discount: Number(invoice.discount?.value || 0),
  //       paymentMethod: invoice.paymentMode.toLowerCase()
  //     };
  
  //     // Log final request payload
  //     console.log('Creating invoice with data:', {
  //       invoiceDate,
  //       routeParams: route.params,
  //       requestBody: invoiceData,
  //       discountInfo: {
  //         type: invoiceData.discountType,
  //         value: invoiceData.discount
  //       }
  //     });
  
  //     // Ensure at least one service or product exists
  //     if (!invoiceData.services.length && !invoiceData.products.length) {
  //       throw new Error('Invoice must have at least one service or product');
  //     }
  
  //     // Send API request
  //     const response = await createInvoice(invoiceData);
  //     const responseData = response.data as ApiResponse;
  
  //     console.log('Invoice Response:', JSON.stringify(responseData, null, 2));
  
  //     if (responseData.statuscode === 200) {
  //       Toast.show({
  //         type: 'success',
  //         text1: 'Invoice created successfully',
  //         position: 'bottom'
  //       });
  
  //       // Navigate to Invoice list
  //       navigation.reset({
  //         index: 0,
  //         routes: [
  //           {
  //             name: 'Dashboard',
  //             state: {
  //               routes: [{
  //                 name: 'InvoicesList',
  //                 params: {
  //                   selectedDate: invoiceDate
  //                 }
  //               }]
  //             }
  //           }
  //         ]
  //       });
  //     } else {
  //       throw new Error(responseData.message || 'Failed to create invoice');
  //     }
  
  //   } catch (error: any) {
  //     console.error('Error creating invoice:', {
  //       error,
  //       message: error.message,
  //       response: error.response?.data,
  //       request: error.request
  //     });
  
  //     let errorMessage = 'Failed to create invoice';
  //     if (error.message === 'Network Error') {
  //       errorMessage = 'Network error: Please check your internet connection';
  //     } else if (error.response?.data?.message) {
  //       errorMessage = error.response.data.message;
  //     } else if (error.message) {
  //       errorMessage = error.message;
  //     }
  
  //     Toast.show({
  //       type: 'error',
  //       text1: 'Error creating invoice',
  //       text2: errorMessage,
  //       position: 'bottom',
  //       visibilityTime: 4000
  //     });
  
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  const handleCreateInvoice = async () => {
    try {
      setIsLoading(true);
  
      // Get the invoiceDate from route or invoice object (Date or ISO string)
      const rawDate = route.params.invoiceDate || invoice.invoiceDate;
      if (!rawDate) throw new Error('Invoice date is required');
  
      // Format invoiceDate as DD/MM/YYYY
      const invoiceDate = moment(rawDate).format('DD/MM/YYYY');
  
      console.log('Invoice date:', invoiceDate);
      console.log('Current invoice state:', {
        invoice,
        date: invoiceDate,
        discount: invoice.discount
      });
  
      // Validate required fields
      if (!invoice.customerId || !invoice.salonId) {
        throw new Error('Missing required fields: customerId or salonId');
      }
  
      // Build services array in required format
      const servicesPayload = invoice.services.map(service => ({
        serviceId: service.id,
        employee: service.employeeId
          ? service.employeeId.map((empId: string, idx: number) => ({
              employeeId: empId,
              employeeCommission: service.employeeCommission && service.employeeCommission[idx]
                ? `${service.employeeCommission[idx]}%`
                : '0%'
            }))
          : []
      }));
  
      // Build products array in required format
      const productsPayload = invoice.products.map(product => ({
        productId: product.id,
        quantityUsed: product.count || 1,
        employee: product.employeeId
          ? product.employeeId.map((empId: string, idx: number) => ({
              employeeId: empId,
              employeeCommission: product.employeeCommission && product.employeeCommission[idx]
                ? `${product.employeeCommission[idx]}%`
                : '0%'
            }))
          : []
      }));
  
      const invoiceData = {
        customerId: invoice.customerId,
        salonId: invoice.salonId,
        clientId: invoice.clientId || '',
        invDate: invoiceDate,
        clientName: invoice.customer?.name || '',
        clientPhoneNumber: invoice.customer?.phone || '',
        clientDOB: '',
        clientEmail: invoice.customer?.email || '',
        services: servicesPayload,
        products: productsPayload,
        discountType: invoice.discount?.type || 'none',
        discount: Number(invoice.discount?.value || 0),
        paymentMethod: (invoice.paymentMode || '').toLowerCase()
      };
  
      console.log('Creating invoice with data:', {
        invoiceDate,
        routeParams: route.params,
        requestBody: invoiceData,
        discountInfo: {
          type: invoiceData.discountType,
          value: invoiceData.discount
        }
      });
  
      // Ensure at least one service or product
      if (!invoiceData.services.length && !invoiceData.products.length) {
        throw new Error('Invoice must have at least one service or product');
      }
  
      // API call
      const response = await createInvoice(invoiceData);
      const responseData = response.data;
  
      console.log('Invoice Response:', JSON.stringify(responseData, null, 2));
  
      if (responseData.statuscode === 200) {
        Toast.show({
          type: 'success',
          text1: 'Invoice created successfully',
          position: 'bottom'
        });
  
        // Navigate to invoices list with selected date
        navigation.reset({
          index: 0,
          routes: [
            {
              name: 'Dashboard',
              state: {
                routes: [{
                  name: 'InvoicesList',
                  params: {
                    selectedDate: invoiceDate
                  }
                }]
              }
            }
          ]
        });
      } else {
        throw new Error(responseData.message || 'Failed to create invoice');
      }
  
    } catch (error: any) {
      console.error('Error creating invoice:', {
        error,
        message: error.message,
        response: error.response?.data,
        request: error.request
      });
  
      let errorMessage = 'Failed to create invoice';
      if (error.message === 'Network Error') {
        errorMessage = 'Network error: Please check your internet connection';
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
  
      Toast.show({
        type: 'error',
        text1: 'Error creating invoice',
        text2: errorMessage,
        position: 'bottom',
        visibilityTime: 4000
      });
    } finally {
      setIsLoading(false);
    }
  };
  

  return (
    <SafeAreaView style={styles.container}>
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
            <Text style={styles.headerTitle}>Invoice Preview</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content}>
        <ViewShot ref={viewShotRef} style={{flex: 1, backgroundColor: '#ffffff'}} options={{ format: 'jpg', quality: 0.9 }}>
        <View style={styles.customerSection}>
        <View style={{
            // marginLeft: responsiveWidth(1),
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: '#ffffff',
            borderRadius: 60,
            width: 40,
            height: 40,
          }}>
          <Image
            source={
              invoice.customer.gender === 'Female'
                ? require('../../assets/Icons/femaleAvatar.png')
                : invoice.customer.gender === 'Male'
                ? require('../../assets/Icons/maleAvatar.png')
                : require('../../assets/Icons/userAvatar.png')
            }
            style={{
              height: 30,
              width: 30,
              borderRadius: 50,
            }}
          />
        </View>
          <View style={styles.customerInfo}>
            <Text style={styles.customerName}>{invoice.customer.name || '-'}</Text>
            <Text style={styles.customerPhone}>{invoice.customer.phone}</Text>
          </View>
          {/* <Text style={styles.invoiceDate}>{invoice.date}</Text> */}
          <Text style={styles.invoiceDate}>
  {invoice.date ? new Date(invoice.date).toLocaleDateString() : 'N/A'}
</Text>

        </View>

        <View style={styles.servicesTable}>
          <View style={styles.tableHeader}>
            <Text style={[styles.headerCell]}>SERVICES</Text>
            <Text style={[styles.headerCelll]}>AMOUNT</Text>
            
            <Text style={[styles.headerCelllll]}>TOTAL</Text>
          </View>

            {invoice.services.map((service: Service, index: number) => (
              <View key={`service-${index}`} style={styles.tableRow}>
                <View style={[styles.serviceNameContainer, { flex: 2 }]}>
                  <Text style={styles.serviceName}>
                    {capitalizeFirstLetter(service.name)}
                    
                  </Text>
                  {service.employeeCommission && service.employeeName && (
                    <Text style={styles.serviceCommission}>
                      {capitalizeFirstLetter(service.employeeName)}:   
                      {service.employeeCommission}%
                    </Text>
                  )}
                </View>
                <View style={[styles.cellContainer]}>
                  <Text style={styles.cellText}>₹ {service.amount}{service.count > 1 ? ` x ${service.count}` : ''}</Text>
                </View>
                <View style={[styles.cellContainerrr]}>
                  <Text style={styles.cellText}>₹ {service.amount * service.count}</Text>
                </View>
              </View>
            ))}
          </View>

          {/* Products Section */}
          {invoice.products && invoice.products.length > 0 && (
            <View style={[styles.servicesTable, styles.productsTable]}>
              <View style={styles.tableHeader}>
                <Text style={[styles.headerCell]}>PRODUCTS</Text>
                <Text style={[styles.headerCelll]}>AMOUNT</Text>
                <Text style={[styles.headerCelllll]}>TOTAL</Text>
              </View>

              {invoice.products.map((product: Product, index: number) => (
                <View key={`product-${index}`} style={styles.tableRow}>
                  <View style={[styles.serviceNameContainer, { flex: 2 }]}>
                    <Text style={styles.serviceName}>
                      {capitalizeFirstLetter(product.name)}
                      {product.count > 1 ? ` x${product.count}` : ''}
                    </Text>
                    {product.employeeCommission && product.employeeName && (
                      <Text style={styles.serviceCommission}>
                        {capitalizeFirstLetter(product.employeeName)}: {product.employeeCommission}%
                      </Text>
                    )}
                  </View>
                  <View style={[styles.cellContainer]}>
                    <Text style={styles.cellText}>₹ {product.amount}</Text>
                  </View>
                  <View style={[styles.cellContainerrr]}>
                    <Text style={styles.cellText}>₹ {product.amount * product.count}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

        <View style={styles.summary}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}> ₹ {formatIndianCurrency(calculateSubtotal())}</Text>
          </View>
          {invoice.discount && (
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>
                Discount {invoice.discount.type === 'percentage' 
                  ? `(${invoice.discount.value}%)` 
                  : `(${invoice.discount.type})`}
              </Text>
              <Text style={styles.summaryValuee}>
                ₹ {formatIndianCurrency(calculateDiscountAmount())}
              </Text>
            </View>
          )}
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Payment Mode</Text>
            <Text style={styles.summaryValueee}>{invoice.paymentMode}</Text>
          </View>
          <View style={[styles.summaryRow, styles.grandTotal]}>
            <Text style={styles.grandTotalLabel}>GRAND TOTAL</Text>
            <Text style={styles.grandTotalValue}>₹ {formatIndianCurrency(calculateFinalTotal())}</Text>
          </View>
        </View>
        </ViewShot>
      </ScrollView>

      <View style={styles.actionButtons}>
        <View style={styles.topActions}>
          <TouchableOpacity style={styles.actionButton} onPress={handlePrint}>
            <MaterialIcons name="print" size={20} color="#6C33A3" />
            <Text style={styles.actionButtonText}>Print</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton} onPress={handleShare}>
            <MaterialIcons name="share" size={20} color="#6C33A3" />
            <Text style={styles.actionButtonText}>Share</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton} onPress={handleDownload}>
            <MaterialIcons name="download" size={20} color="#6C33A3" />
            <Text style={styles.actionButtonText}>Download</Text>
          </TouchableOpacity>
        </View>

        {mode === 'create' && (
          <TouchableOpacity 
            style={[styles.dashboardButton, isLoading && styles.disabledButton]}
            onPress={handleCreateInvoice }
            disabled={isLoading}
          >
            <LinearGradient
              colors={['#E194D3', '#273186']}
              start={{x: 0.65, y: 0.95}}
              end={{x: 0.41, y: 0.01}}
              locations={[0, 1]}
              style={styles.dashboardButtonGradient}
            >
              <Text style={styles.dashboardButtonText}>
                {isLoading ? 'Creating Invoice...' : 'Create Invoice'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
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
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  content: {
    flex: 1,
  },
  customerSection: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: responsiveWidth(4),
    marginHorizontal: responsiveWidth(2),
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  customerInfo: {
    flex: 1,
    marginLeft: 12,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
    justifyContent: 'center',
  },
  customerPhone: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  invoiceDate: {
    fontSize: 12,
    color: '#666',
  },
  servicesTable: {
  
  },
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',

  },
  headerCell: {
    fontSize: 12,
    color: '#6C33A3',
    fontWeight: 'bold',
    textAlign: 'center',
    width: responsiveWidth(30),
    marginVertical: responsiveHeight(1),

  },
  headerCelll: {
    fontSize: 12,
    color: '#6C33A3',
    fontWeight: '600',
    textAlign: 'left',
    width: responsiveWidth(25),
    
    marginLeft: responsiveWidth(10),
 
  },
  headerCelllll: {
    fontSize: 12,
    color: '#6C33A3',
    fontWeight: '600',
    textAlign: 'left',
    width: responsiveWidth(20),
    marginLeft: responsiveWidth(10),
   
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
 
    alignItems: 'center',

    
  },
  serviceNameContainer: {
    // justifyContent: 'center',
    textAlign: 'left',
  },
  cellContainer: {
    width: responsiveWidth(25),
    marginLeft: responsiveWidth(10),

    textAlign: 'center',

  },
  cellContainerrr: {
    width: responsiveWidth(25),
    marginLeft: responsiveWidth(10),
    alignItems: 'center',
  },
  cellText: {
    fontSize: 14,
    color: '#000',
    fontWeight: '500',
    textAlign: 'center',
    
  },
  serviceName: {
    fontSize: 14,
    color: '#000',
    marginBottom: 2,
    fontWeight: '500',
    textAlign: 'center',
  },
  serviceCommission: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  summary: {
    marginTop: responsiveHeight(1.5),
    marginHorizontal: responsiveWidth(4),
    marginRight: responsiveWidth(4),
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    marginRight: responsiveWidth(2),
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
    marginLeft: responsiveWidth(4),
  },
  summaryValuee: {
    fontSize: 14,
    color: '#000',
    fontWeight: '500',
  },
  summaryValue: {
    fontSize: 14,
    color: '#000',
  fontWeight: '500',
  },
  summaryValueee: {
    fontSize: 14,
    color: '#000',
   fontWeight: '500',

  },
  grandTotal: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
   
  },
  grandTotalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6C33A3',
    marginLeft: responsiveWidth(4),
  },
  grandTotalValue: {
    fontSize: 20,
    fontWeight: '600',
    color: '#6C33A3',
  },
  actionButtons: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    marginHorizontal: responsiveWidth(4),
    marginTop: responsiveHeight(2),
  },
  topActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
    marginLeft: responsiveWidth(4),
  },
  actionButton: {
    alignItems: 'center',
  },
  actionButtonText: {
    fontSize: 12,
    color: '#6C33A3',
    marginTop: 4,
  },
  dashboardButton: {
    borderRadius: responsiveHeight(2),
    overflow: 'hidden',
    marginTop: responsiveHeight(2),
  },
  dashboardButtonGradient: {
    backgroundColor: '#6C33A3',
    padding: 16,
    alignItems: 'center',
    borderRadius: responsiveHeight(2),
  },
  dashboardButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.7,
  },
  productsTable: {
    marginTop: responsiveHeight(2),
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: responsiveHeight(2),
  },
});

export default InvoicePreview;
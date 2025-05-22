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
import { responsiveHeight, responsiveWidth, responsiveFontSize } from 'react-native-responsive-dimensions';
import { createInvoice, getSingleInvoice } from '../../Store/Api';
import Toast from 'react-native-toast-message';
import RNPrint from 'react-native-print';
import ViewShot from "react-native-view-shot";
import * as FileSystem from 'react-native-fs';
import RNFS from 'react-native-fs';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

type Props = NativeStackScreenProps<RootStackParamList, 'InvoicePreview'>;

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
  customer: {
    name: string;
    phone?: string;
    email?: string;
    gender?: string; 
  };
  services: Service[];
  products: Product[];
  total: number;
  discount?: {
    type: 'none' | 'flat' | 'percentage';
    value: number;
  };
  paymentMode: 'Cash' | 'Online';
  date: string;
  customerId: string;
  salonId: string;
  clientId: string;
}

interface ApiResponse {
  data: any;
  message: string;
  statuscode: number;
}

const InvoicePreview: React.FC<Props> = ({ navigation, route }): JSX.Element => {
  const { 
    invoice: initialInvoice, 
    mode = 'create',
    customerId,
    salonId,
    invoiceDate,
    invoiceId 
  } = route.params as { 
    invoice: Invoice; 
    mode: 'create' | 'view';
    customerId?: string;
    salonId?: string;
    invoiceDate?: string;
    invoiceId?: string;
  };
  const viewShotRef = useRef<any>(null);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [invoice, setInvoice] = useState<Invoice>(initialInvoice);

  console.log('InvoicePreview received invoice:', initialInvoice);

  useEffect(() => {
    const fetchInvoice = async () => {
      if (mode === 'create') {
        // Format the invoice data to match the expected structure
        const formattedInvoice: Invoice = {
          id: initialInvoice.id,
          customerId: initialInvoice.customerId,
          salonId: initialInvoice.salonId,
          clientId: initialInvoice.clientId,
          date: initialInvoice.date,
          customer: {
            name: initialInvoice.customer.name,
            phone: initialInvoice.customer.phone || '',
            email: initialInvoice.customer.email || 'N/A'
          },
          services: initialInvoice.services.map(service => {
            const s = service as any;
            return {
              id: s.serviceId || s.id,
              name: s.serviceName || s.name,
              amount: s.serviceAmount !== undefined ? Number(s.serviceAmount) : (s.amount !== undefined ? Number(s.amount) : 0),
              count: s.count || 1,
              employeeId: s.employeeId,
              employeeName: s.employeeName || '',
              employeeCommission: s.employeeCommission
            };
          }),
          products: initialInvoice.products.map(product => {
            const p = product as any;
            return {
              id: p.productId || p.id,
              name: p.productName || p.name,
              amount: p.productAmount !== undefined ? Number(p.productAmount) : (p.amount !== undefined ? Number(p.amount) : 0),
              count: p.count || 1,
              employeeId: p.employeeId,
              employeeName: p.employeeName || '',
              employeeCommission: p.employeeCommission
            };
          }),
          total: initialInvoice.total,
          discount: initialInvoice.discount ? {
            type: initialInvoice.discount.type,
            value: typeof initialInvoice.discount.value === 'string' ? parseFloat(initialInvoice.discount.value) : initialInvoice.discount.value
          } : undefined,
          paymentMode: initialInvoice.paymentMode
        };
        setInvoice(formattedInvoice);
        return;
      }
      if (mode === 'view') {
        try {
          setIsLoading(true);
          const fetchParams = {
            customerId: customerId || initialInvoice.customerId,
            salonId: salonId || initialInvoice.salonId,
            invoiceDate: invoiceDate || initialInvoice.date,
            invoiceId: invoiceId || initialInvoice.id
          };
  
          console.log('View mode - Fetching invoice with params:', fetchParams);
  
          const response = await getSingleInvoice(
            fetchParams.customerId,
            fetchParams.salonId,
            fetchParams.invoiceDate,
            fetchParams.invoiceId
          );
  
          if (response?.data) {
            const formattedInvoice: Invoice = {
              id: response.data.invoiceId || initialInvoice.id,
              customerId: fetchParams.customerId,
              salonId: fetchParams.salonId,
              clientId: response.data.clientId || initialInvoice.clientId,
              date: response.data.invoiceDate || initialInvoice.date,
              customer: {
                name: response.data.clientName || initialInvoice.customer.name,
                phone: response.data.clientPhoneNumber || initialInvoice.customer.phone || 'N/A',
                email: response.data.clientEmail || initialInvoice.customer.email || 'N/A'
              },
              services: Array.isArray(response.data.services) ? response.data.services.map((service: any) => ({
                id: service.serviceId,
                name: service.serviceName,
                amount: parseFloat(service.serviceAmount) || 0,
                count: parseInt(service.quantity) || 1,
                employeeName: service.employee?.[0]?.employeeName || '',
                employeeCommission: service.employee?.[0]?.employeeCommission 
                  ? parseInt(service.employee[0].employeeCommission) 
                  : undefined
              })) : initialInvoice.services,
              products: Array.isArray(response.data.products) ? response.data.products.map((product: any) => ({
                id: product.productId,
                name: product.productName,
                amount: parseFloat(product.productAmount) || 0,
                count: parseInt(product.quantity) || 1,
                employeeName: product.employee?.[0]?.employeeName || '',
                employeeCommission: product.employee?.[0]?.employeeCommission 
                  ? parseInt(product.employee[0].employeeCommission) 
                  : undefined
              })) : initialInvoice.products,
              total: parseFloat(response.data.totalInvoiceAmount) || initialInvoice.total,
              discount: response.data.discount ? {
                type: response.data.discount.type || 'flat',
                value: parseFloat(response.data.discount.value) || 0
              } : initialInvoice.discount,
              paymentMode: (response.data.paymentMethod?.charAt(0).toUpperCase() + 
                response.data.paymentMethod?.slice(1)) as 'Cash' | 'Online' || initialInvoice.paymentMode
            };
  
            console.log('Formatted invoice data:', formattedInvoice);
            setInvoice(formattedInvoice);
          }
        } catch (error) {
          console.error('Error fetching invoice:', error);
          // Keep using initial invoice data on error
          setInvoice(initialInvoice);
          Toast.show({
            type: 'error',
            text1: 'Failed to load invoice details',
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
Name: ${invoice.customer.name}
Phone: ${invoice.customer.phone || '-'}
Email: ${invoice.customer.email || '-'}
Date: ${invoice.date}

*Services*
${invoice.services.map(service => `
Name: ${service.name}
Amount: ₹${formatIndianCurrency(service.amount)}
Quantity: ${service.count}
Total: ₹${formatIndianCurrency(service.amount * service.count)}
${service.employeeName ? `Employee: ${service.employeeName}` : ''}
`).join('\n')}

*Products*
${invoice.products.map(product => `
Name: ${product.name}
Amount: ₹${formatIndianCurrency(product.amount)}
Quantity: ${product.count}
Total: ₹${formatIndianCurrency(product.amount * product.count)}
${product.employeeName ? `Employee: ${product.employeeName}` : ''}
`).join('\n')}

*Summary*
Subtotal: ₹${formatIndianCurrency(calculateSubtotal())}
${invoice.discount ? `Discount (${invoice.discount.type}): ₹${formatIndianCurrency(calculateDiscountAmount())}` : ''}
Payment Mode: ${invoice.paymentMode}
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
              .services-table {
                width: 100%;
                border-collapse: collapse;
                margin: 20px 0;
              }
              .services-table th, .services-table td {
                border: 1px solid #ddd;
                padding: 8px;
                text-align: left;
              }
              .services-table th {
                background-color: #f8f8f8;
                color: #6C33A3;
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
            </style>
          </head>
          <body>
            <div class="header">
              <h2>Invoice #${invoice.id}</h2>
              <p>Date: ${invoice.date}</p>
            </div>
  
            <div class="customer-info">
              <h3>Customer Details</h3>
              <p>Name: ${invoice.customer.name}</p>
              ${invoice.customer.phone ? `<p>Phone: ${invoice.customer.phone}</p>` : ''}
            </div>
  
            <table class="services-table">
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
                      ${service.name}
                      ${service.employeeCommission ? 
                        `<br><small>${service.employeeName} (${service.employeeCommission}%)</small>` 
                        : ''}
                    </td>
                    <td>₹ ${formatIndianCurrency(service.amount)}</td>
                    <td>${service.count}</td>
                    <td>₹ ${formatIndianCurrency(service.amount * service.count)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
  
            <div class="summary">
              <p>Subtotal: ₹ ${formatIndianCurrency(calculateSubtotal())}</p>
              ${invoice.discount ? 
                `<p>Discount ${invoice.discount.type === 'percentage' 
                  ? `(${invoice.discount.value}%)` 
                  : '(flat)'}: ₹ ${formatIndianCurrency(calculateDiscountAmount())}</p>` 
                : ''}
              <p>Payment mode: ${invoice.paymentMode}</p>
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
        const fileName = `Invoice-${invoice.id}-${Date.now()}.jpg`;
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
    return invoice.services.reduce((sum, service) => sum + (service.amount * service.count), 0);
  };

  // Update the calculateDiscountAmount function
  const calculateDiscountAmount = () => {
    if (!invoice.discount) return 0;
    const subtotal = calculateSubtotal();
    if (invoice.discount.type === 'percentage') {
      return (subtotal * invoice.discount.value) / 100;
    }
    return invoice.discount.value;
  };

  // Calculate final total
  const calculateFinalTotal = () => {
    const subtotal = calculateSubtotal();
    const discountAmount = calculateDiscountAmount();
    return subtotal - discountAmount;
  };
  
  // Format number in Indian currency format (with commas)
  const formatIndianCurrency = (num: number) => {
    return num.toLocaleString('en-IN');
  };

  const handleCreateInvoice = async () => {
    try {
      setIsLoading(true);

      // Calculate totals
      const servicesTotal = invoice.services.reduce((sum, service) => sum + (service.amount * service.count), 0);
      const productsTotal = invoice.products.reduce((sum, product) => sum + (product.amount * product.count), 0);
      const subtotal = servicesTotal + productsTotal;
      const discountAmount = invoice.discount?.type === 'flat' 
        ? invoice.discount.value 
        : invoice.discount?.type === 'percentage' 
          ? (subtotal * invoice.discount.value) / 100 
          : 0;
      const finalTotal = subtotal - discountAmount;
      
      // Transform the invoice data to match API requirements
      const invoiceData = {
        customerId: invoice.customerId,
        salonId: invoice.salonId,
        clientId: invoice.clientId,
        clientName: invoice.customer.name || '-',
        clientPhoneNumber: invoice.customer.phone || '',
        clientDOB: '',
        clientEmail: invoice.customer.email || '',
        services: invoice.services.map(service => ({
          serviceId: service.id,
          serviceName: service.name,
          serviceAmount: service.amount.toString().padStart(5, '0'),
          employee: service.employeeId ? [{
            employeeId: service.employeeId,
            employeeCommission: service.employeeCommission ? `${service.employeeCommission}%` : '0%'
          }] : []
        })),
        products: invoice.products.map(product => ({
          productId: product.id,
          productName: product.name,
          productAmount: product.amount.toString().padStart(5, '0'),
          employee: product.employeeId ? [{
            employeeId: product.employeeId,
            employeeCommission: product.employeeCommission ? `${product.employeeCommission}%` : '0%'
          }] : []
        })),
        discountType: invoice.discount?.type || 'none',
        discount: Number(invoice.discount?.value || 0),
        paymentMethod: invoice.paymentMode.toLowerCase(),
        defaultServiceAmount: subtotal.toString().padStart(5, '0'),
        afterDiscountServiceAmount: finalTotal,
        totalInvoiceAmount: finalTotal
      };

      // Log the data before sending
      console.log('Service Details:', invoice.services.map(service => ({
        name: service.name,
        amount: service.amount,
        count: service.count,
        total: service.amount * service.count
      })));
      console.log('Product Details:', invoice.products.map(product => ({
        name: product.name,
        amount: product.amount,
        count: product.count,
        total: product.amount * product.count
      })));
      console.log('Subtotal:', subtotal);
      console.log('Discount:', discountAmount);
      console.log('Final Total:', finalTotal);
      console.log('Invoice Data:', JSON.stringify(invoiceData, null, 2));

      const response = await createInvoice(invoiceData);
      const responseData = response.data as ApiResponse;
      console.log('Invoice Response:', JSON.stringify(responseData, null, 2));

      if (responseData.statuscode === 200) {
        Toast.show({
          type: 'success',
          text1: 'Invoice created successfully',
          position: 'bottom'
        });
        navigation.navigate('Dashboard');
      } else {
        throw new Error(responseData.message || 'Failed to create invoice');
      }
    } catch (error: any) {
      console.error('Error creating invoice:', error);
      Toast.show({
        type: 'error',
        text1: error.message || 'Failed to create invoice',
        position: 'bottom'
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
          <Text style={styles.invoiceDate}>{invoice.date}</Text>
        </View>

        {/* Services Section */}
        {invoice.services.length > 0 && (
          <View style={styles.servicesTable}>
            <Text style={styles.sectionTitle}>Services</Text>
            <View style={styles.tableHeader}>
              <Text style={[styles.headerCell]}>SERVICES</Text>
              <Text style={[styles.headerCelll]}>AMOUNT</Text>
              <Text style={[styles.headerCellll]}>QTY</Text>
              <Text style={[styles.headerCellll]}>TOTAL</Text>
            </View>

            {invoice.services.map((service: Service, index) => (
              <View key={index} style={styles.tableRow}>
                <View style={[styles.serviceNameContainer, { flex: 2 }]}>
                  <Text style={styles.serviceName}>{service.name}</Text>
                  {service.employeeCommission && (
                    <Text style={styles.serviceCommission}>
                      {service.employeeName}: {service.employeeCommission}%
                    </Text>
                  )}
                </View>
                <View style={[styles.cellContainer]}>
                  <Text style={styles.cellText}>₹ {service.amount}</Text>
                </View>
                <View style={[styles.cellContainerr]}>
                  <Text style={styles.cellText}>{service.count}</Text>
                </View>
                <View style={[styles.cellContainerrr]}>
                  <Text style={styles.cellText}>₹ {service.amount * service.count}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Products Section */}
        {invoice.products.length > 0 && (
          <View style={styles.servicesTable}>
            <Text style={styles.sectionTitle}>Products</Text>
            <View style={styles.tableHeader}>
              <Text style={[styles.headerCell]}>PRODUCTS</Text>
              <Text style={[styles.headerCelll]}>AMOUNT</Text>
              <Text style={[styles.headerCellll]}>QTY</Text>
              <Text style={[styles.headerCellll]}>TOTAL</Text>
            </View>

            {invoice.products.map((product: Product, index) => (
              <View key={index} style={styles.tableRow}>
                <View style={[styles.serviceNameContainer, { flex: 2 }]}>
                  <Text style={styles.serviceName}>{product.name}</Text>
                  {product.employeeCommission && (
                    <Text style={styles.serviceCommission}>
                      {product.employeeName}: {product.employeeCommission}%
                    </Text>
                  )}
                </View>
                <View style={[styles.cellContainer]}>
                  <Text style={styles.cellText}>₹ {product.amount}</Text>
                </View>
                <View style={[styles.cellContainerr]}>
                  <Text style={styles.cellText}>{product.count}</Text>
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
            onPress={handleCreateInvoice}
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
                {isLoading ? 'Creating Invoice...' : 'Go To Dashboard'}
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
    marginHorizontal: responsiveWidth(4),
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
    marginHorizontal: responsiveWidth(4),
  },
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  headerCell: {
    fontSize: 12,
    color: '#6C33A3',
    fontWeight: 'bold',
    textAlign: 'left',
    width: responsiveWidth(20),
    marginVertical: responsiveHeight(2),
  },
  headerCelll: {
    fontSize: 12,
    color: '#6C33A3',
    fontWeight: '600',
    textAlign: 'right',
    width: responsiveWidth(25),
  },
  headerCellll: {
    fontSize: 12,
    color: '#6C33A3',
    fontWeight: '600',
    textAlign: 'right',
    width: responsiveWidth(20),
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    marginLeft: responsiveWidth(4),
  },
  serviceNameContainer: {
    justifyContent: 'center',
  },

  cellContainer: {
    width: responsiveWidth(25),
    marginRight: responsiveWidth(2),
  },
  cellContainerr: {
  
    marginRight: responsiveWidth(10),
  },
  cellContainerrr: {
   
    marginRight: responsiveWidth(2),

   
  },
  cellText: {
    fontSize: 14,
    color: '#000',
    fontWeight: '500',
  },
  serviceName: {
    fontSize: 14,
    color: '#000',
    marginBottom: 2,
    fontWeight: '500',
  },
  serviceCommission: {
    fontSize: 12,
    color: '#666',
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
  sectionTitle: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
    color: '#6C33A3',
    marginBottom: responsiveHeight(1),
    marginLeft: responsiveWidth(4),
  },
});

export default InvoicePreview;
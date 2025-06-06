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
  Platform,
  ActivityIndicator,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../Navigation/AuthStack';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import { getSingleInvoice } from '../../Store/Api';
import Toast from 'react-native-toast-message';
import RNPrint from 'react-native-print';
import ViewShot from "react-native-view-shot";
import * as FileSystem from 'react-native-fs';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { PermissionsAndroid } from 'react-native';
import RNFS from 'react-native-fs';
import moment from 'moment';

type Props = NativeStackScreenProps<RootStackParamList, 'InvoicesList'> & {
  route: {
    params: {
      customerId: string;
      salonId: string;
      invoiceId: string;
      invoiceDate: string;
    }
  }
};

interface InvoiceData {
  invoiceId: string;
  clientId: string;
  clientName: string;
  clientPhoneNumber: string;
  clientEmail: string;
  services: Array<{
    serviceId: string;
    serviceName: string;
    serviceAmount: number;
    discountedServiceAmount: number;
    serviceDiscount: number;
    employee: any[];
  }>;
  products: Array<{
    productId: string;
    productName: string;
    quantity: number;
    productAmount: number;
    totalProductAmount: number;
    purchasingAmount: number;
    productDiscount: number;
    purchaseDate: string;
    employee: any[];
  }>;
  totalBeforeDiscount: number;
  discountType: string;
  discount: number;
  totalDiscount: number;
  totalInvoiceAmount: number;
  paymentMethod: string;
  dateCreated: string;
  invoiceDate: string;
}

const SingleInvoiceDetails: React.FC<Props> = ({ navigation, route }) => {
  const { customerId, salonId, invoiceId, invoiceDate } = route.params;
  const viewShotRef = useRef<any>(null);
  const [invoiceData, setInvoiceData] = useState<InvoiceData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Add this helper function after the formatIndianCurrency function
  const capitalizeFirstLetter = (str: string | undefined) => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  useEffect(() => {
    fetchInvoiceDetails();
  }, []);

  // const fetchInvoiceDetails = async () => {
  //   console.log('💡 Fetching invoice with:', {
  //     customerId,
  //     salonId,
  //     invoiceId,
  //     invoiceDate
  //   });
  
  //   if (!customerId || !salonId || !invoiceId || !invoiceDate) {
  //     Toast.show({
  //       type: 'error',
  //       text1: 'Error',
  //       text2: 'Invalid invoice details',
  //     });
  //     return;
  //   }
  
  //   try {
  //     const response = await getSingleInvoice(customerId, salonId, invoiceId, invoiceDate);
  
  //     console.log('💡 Raw response:', response);
  
  //     if (response?.data && response.statuscode === 200) {
  //       console.log('✅ Invoice Details:', response.data);
  //       setInvoiceData(response.data);
  //     } else {
  //       console.log('❌ No invoice data:', response.data);
  //       Toast.show({
  //         type: 'error',
  //         text1: 'Error',
  //         text2: response.message || 'No invoice data received',
  //       });
  //     }
  //   } catch (error) {
  //     console.error('❌ API call error:', error);
  //     Toast.show({
  //       type: 'error',
  //       text1: 'Error',
  //       text2: 'Failed to fetch invoice details',
  //     });
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };
  
  const fetchInvoiceDetails = async () => {
    console.log('🗓️ invoiceDate before API call:', invoiceDate);
    // invoiceDate is a Date object passed from props/state
    if (!customerId || !salonId || !invoiceId || !invoiceDate) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Invalid invoice details',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
      return;
    }
  
    setIsLoading(true);
  
    try {
      // getSingleInvoice expects invoiceDate as a Date object (not formatted string)
      console.log('💡 Fetching invoice with:', {
        customerId,
        salonId,
        invoiceId,
        invoiceDate,
      });
  
      const response = await getSingleInvoice(customerId, salonId, invoiceId, invoiceDate);
  
      console.log('💡 Raw response:', response);
  
      // if (response?.data && response.statuscode === 200) {
      //   console.log('📅 Invoice date in response.data:', response.data.invoiceDate);
      //   console.log('✅ Invoice Details:', response.data);
      //   setInvoiceData(response.data);
      // } 
      if (response?.data && response.statuscode === 200) {
        const invoiceDetails = {
          ...response.data,
          invoiceDate: invoiceDate, // manually add the invoiceDate here
        };
        setInvoiceData(invoiceDetails);
      }
      
      else {
        console.log('❌ No invoice data:', response.data);
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response.message || 'No invoice data received',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
      }
    } catch (error) {
      console.error('❌ API call error:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to fetch invoice details',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    } finally {
      setIsLoading(false);
    }
  };
  

  const handleShare = async () => {
    try {
      if (!viewShotRef.current) {
        Toast.show({
          type: 'error',
          text1: 'Invoice preview not ready',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
        return;
      }

      // Direct capture and share
      const uri = await viewShotRef.current.capture({
        format: 'jpg',
        quality: 0.9,
        width: 1080,
        height: 1920,
        result: 'data-uri',
      });

      const fileName = `invoice_${invoiceData?.invoiceId}_${Date.now()}.jpg`;
      const base64Data = uri.replace('data:image/jpeg;base64,', '');
      const filePath = `${RNFS.CachesDirectoryPath}/${fileName}`;

      await RNFS.writeFile(filePath, base64Data, 'base64');

      const formattedText = `
*Invoice Details*

*Customer Information*
Name: ${capitalizeFirstLetter(invoiceData?.clientName)}
Phone: ${invoiceData?.clientPhoneNumber || '-'}
Email: ${invoiceData?.clientEmail || '-'}
Date: ${invoiceData?.invoiceDate}

*Services*
${invoiceData?.services.map(service => `
Name: ${capitalizeFirstLetter(service.serviceName)}
Amount: ₹${service.serviceAmount.toLocaleString('en-IN')}
Total: ₹${service.discountedServiceAmount.toLocaleString('en-IN')}
${service.employee?.[0]?.employeeName ? `Employee: ${capitalizeFirstLetter(service.employee[0].employeeName)} (${service.employee[0].employeeCommission}%)` : ''}
`).join('\n')}

${invoiceData?.products && invoiceData.products.length > 0 ? `
*Products*
${invoiceData.products.map(product => `
Name: ${capitalizeFirstLetter(product.productName)}
Amount: ₹${product.productAmount.toLocaleString('en-IN')}
Total: ₹${product.totalProductAmount.toLocaleString('en-IN')}
${product.employee?.[0]?.employeeName ? `Employee: ${capitalizeFirstLetter(product.employee[0].employeeName)} (${product.employee[0].employeeCommission}%)` : ''}
`).join('\n')}
` : ''}

*Summary*
Subtotal: ₹${invoiceData?.totalBeforeDiscount?.toLocaleString('en-IN')}
${invoiceData?.discountType ? `Discount (${invoiceData.discountType === 'percentage' ? `${invoiceData.discount}%` : 'flat'}): ₹${invoiceData.totalDiscount?.toLocaleString('en-IN')}` : ''}
Payment Mode: ${capitalizeFirstLetter(invoiceData?.paymentMethod)}
Grand Total: ₹${invoiceData?.totalInvoiceAmount?.toLocaleString('en-IN')}

*Thanks for visiting us!*
`;

      await Share.share({
        title: `Invoice #${invoiceData?.invoiceId}`,
        message: formattedText,
        url: Platform.OS === 'ios' ? uri : `file://${filePath}`,
      });

      // Clean up after sharing
      setTimeout(async () => {
        try {
          await RNFS.unlink(filePath);
        } catch (err) {
          console.log('Cleanup error:', err);
        }
      }, 3000);

    } catch (error) {
      console.error('Error sharing invoice:', error);
      Toast.show({
        type: 'error',
        text1: 'Failed to share invoice',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    }
  };

  const handlePrint = async () => {
    try {
      // Format the date using moment to show only date in DD/MM/YYYY format
      const formattedDate = moment(invoiceData?.invoiceDate).format('DD/MM/YYYY');

      const htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <style>
              body { 
                font-family: Arial, sans-serif; 
                padding: 20px;
                margin: 0;
              }
              .header { 
                text-align: center; 
                margin-bottom: 20px; 
              }
              .customer-info { 
                margin: 20px 0;
                padding: 10px;
                border-bottom: 1px solid #eee;
              }
              .table {
                width: 100%;
                border-collapse: collapse;
                margin: 20px 0;
                table-layout: fixed;
              }
              .table th, .table td {
                border: 1px solid #ddd;
                padding: 8px;
                text-align: center;
                word-wrap: break-word;
              }
              .table th {
                background-color: #f8f8f8;
                color: #6C33A3;
                font-weight: bold;
              }
              .table td {
                vertical-align: middle;
              }
              .service-name {
                width: 40%;
              }
              .service-amount {
                width: 20%;
              }
              .service-quantity {
                width: 15%;
              }
              .service-total {
                width: 25%;
              }
              .employee-info {
                font-size: 12px;
                color: #666;
                margin-top: 4px;
                font-style: italic;
              }
              .summary {
                margin-top: 20px;
                border-top: 1px solid #eee;
                padding-top: 10px;
              }
              .summary-row {
                display: flex;
                justify-content: space-between;
                margin-bottom: 8px;
              }
              .summary-label {
                font-weight: bold;
                color: #666;
              }
              .summary-value {
                text-align: right;
              }
              .grand-total {
                font-size: 18px;
                font-weight: bold;
                color: #6C33A3;
                margin-top: 10px;
                border-top: 2px solid #eee;
                padding-top: 10px;
              }
              .section-title {
                color: #6C33A3;
                font-weight: bold;
                margin: 20px 0;
                text-align: center;
              }
            </style>
          </head>
          <body>
            <div class="header">
              <h2>Invoice</h2>
              <p>Date: ${formattedDate}</p>
            </div>

            <div class="customer-info">
              <h3>Customer Details</h3>
              <p>Name: ${invoiceData?.clientName || '-'}</p>
              ${invoiceData?.clientPhoneNumber ? `<p>Phone: ${invoiceData.clientPhoneNumber}</p>` : ''}
              ${invoiceData?.clientEmail ? `<p>Email: ${invoiceData.clientEmail}</p>` : ''}
            </div>

            <h3 class="section-title">Services</h3>
            <table class="table">
              <thead>
                <tr>
                  <th class="service-name">Service</th>
                  <th class="service-amount">Amount</th>
                  <th class="service-total">Total</th>
                </tr>
              </thead>
              <tbody>
                ${invoiceData?.services.map(service => `
                  <tr>
                    <td class="service-name">
                      ${service.serviceName}
                      ${service.employee?.[0]?.employeeName ? 
                        `<div class="employee-info">${service.employee[0].employeeName} (${service.employee[0].employeeCommission}%)</div>` 
                        : ''}
                    </td>
                    <td class="service-amount">₹ ${service.serviceAmount.toLocaleString('en-IN')}</td>
                    <td class="service-total">₹ ${service.discountedServiceAmount.toLocaleString('en-IN')}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>

            ${invoiceData?.products && invoiceData.products.length > 0 ? `
              <h3 class="section-title">Products</h3>
              <table class="table">
                <thead>
                  <tr>
                    <th class="service-name">Product</th>
                    <th class="service-amount">Amount</th>
                    <th class="service-total">Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${invoiceData.products.map(product => `
                    <tr>
                      <td class="service-name">
                        ${product.productName}
                        ${product.employee?.[0]?.employeeName ? 
                          `<div class="employee-info">${product.employee[0].employeeName} (${product.employee[0].employeeCommission}%)</div>` 
                          : ''}
                      </td>
                      <td class="service-amount">₹ ${product.productAmount.toLocaleString('en-IN')}</td>
                      <td class="service-total">₹ ${product.totalProductAmount.toLocaleString('en-IN')}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            ` : ''}

            <div class="summary">
              <div class="summary-row">
                <span class="summary-label">Subtotal:</span>
                <span class="summary-value">₹ ${invoiceData?.totalBeforeDiscount?.toLocaleString('en-IN')}</span>
              </div>
              ${invoiceData?.discountType ? `
                <div class="summary-row">
                  <span class="summary-label">Discount ${invoiceData.discountType === 'percentage' 
                    ? `(${invoiceData.discount}%)` 
                    : '(flat)'}:</span>
                  <span class="summary-value">₹ ${invoiceData.totalDiscount?.toLocaleString('en-IN')}</span>
                </div>
              ` : ''}
              <div class="summary-row">
                <span class="summary-label">Payment mode:</span>
                <span class="summary-value">${invoiceData?.paymentMethod}</span>
              </div>
              <div class="summary-row grand-total">
                <span class="summary-label">Grand Total:</span>
                <span class="summary-value">₹ ${invoiceData?.totalInvoiceAmount?.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </body>
        </html>
      `;

      // Print the HTML content
      await RNPrint.print({
        html: htmlContent,
        printerURL: undefined, // iOS only
        jobName: `Invoice-${invoiceData?.invoiceId}`,
      });

    } catch (error) {
      console.error('Error printing:', error);
      Toast.show({
        text1: 'Failed to print invoice',
        type: 'error',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    }
  };

  // const handleDownload = async () => {
  //   if (viewShotRef.current) {
  //     try {
  //       const uri = await viewShotRef.current.capture();
  //       const path = `${FileSystem.DocumentDirectoryPath}/invoice_${invoiceId}.jpg`;
  //       await FileSystem.moveFile(uri, path);
  //       Toast.show({
  //         type: 'success',
  //         text1: 'Success',
  //         text2: 'Invoice downloaded successfully',
  //       });
  //     } catch (error) {
  //       console.error('Error downloading:', error);
  //     }
  //   }
  // };

    // Helper to request storage permission (Android API 23+)
    async function requestStoragePermission() {
      if (Platform.OS === 'android' && Platform.Version >= 23) {
        try {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
            {
              title: 'Storage Permission Needed',
              message: 'App needs access to your storage to save the invoice',
              buttonNeutral: 'Ask Me Later',
              buttonNegative: 'Cancel',
              buttonPositive: 'OK',
            }
          );
          return granted === PermissionsAndroid.RESULTS.GRANTED;
        } catch (err) {
          console.warn('Permission error:', err);
          return false;
        }
      }
      return true; // iOS or older Android versions don't require this permission
    }
  
  const handleDownload = async () => {
    try {
      if (!viewShotRef.current) {
        Toast.show({
          type: 'error',
          text1: 'Invoice preview not ready',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
        return;
      }
      
      // Direct capture and save
      const uri = await viewShotRef.current.capture();
      
      if (Platform.OS === 'android') {
        const fileName = `Invoice-${invoiceData?.invoiceId}-${Date.now()}.jpg`;
        const downloadPath = `${FileSystem.DownloadDirectoryPath}/${fileName}`;
        
        await FileSystem.copyFile(uri, downloadPath);
        
        Toast.show({
          text1: 'Invoice downloaded successfully',
          text2: `Saved to Downloads folder as ${fileName}`,
          type: 'success',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true, 
        });
      } else {
        // For iOS, use share sheet
        await Share.share({
          url: uri,
          title: `Invoice #${invoiceData?.invoiceId}`,
        });
      }
    } catch (error) {
      console.error('Error downloading invoice:', error);
      Toast.show({
        type: 'error',
        text1: 'Failed to download invoice',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    }
  };
  

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <LinearGradient
          colors={['#E194D3', '#273186']}
          start={{x: 0.65, y: 0.95}}
          end={{x: 0.41, y: 0.01}}
          locations={[0, 1]}
          style={styles.headerGradient}
        >
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Image
                source={require('../../assets/Icons/arrowleft.png')}
                style={{
                  height: responsiveHeight(4.2),
                  width: responsiveWidth(9),
                }}
              />
            </TouchableOpacity>
            <View style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: responsiveWidth(12),
            }}>
              <Text style={styles.headerTitle}>Invoice Details</Text>
            </View>
          </View>
        </LinearGradient>
        <View style={styles.loadingContent}>
          <ActivityIndicator size="large" color="#6C33A3" />
          <Text style={styles.loadingText}>Loading Invoice Details...</Text>
        </View>
      </View>
    );
  }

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
            {/* <MaterialIcons name="arrow-back" size={28} color="#fff" /> */}
            <Image
              source={require('../../assets/Icons/arrowleft.png')}
              style={{
                height: responsiveHeight(4.2),
                width: responsiveWidth(9),

              }}
            />
          </TouchableOpacity>
         <View style={{
           flex:1,
           alignItems:'center',
           justifyContent:'center',
           marginRight: responsiveWidth(12),
         }}>
         <Text style={styles.headerTitle}>Invoice Details</Text>
         </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content}>
        <ViewShot ref={viewShotRef} style={styles.invoiceContainer}>
          <View style={styles.customerSection}>
            <View style={styles.customerInfo}>
              <Text style={styles.customerName}>{invoiceData?.clientName}</Text>
              <Text style={styles.customerPhone}>{invoiceData?.clientPhoneNumber}</Text>
            </View>
            <Text style={styles.invoiceDate}>
              {/* {invoiceData?.dateCreated} */}
              {invoiceData?.invoiceDate
              ? invoiceData.invoiceDate.split('/').reverse().join('/')
            : ''}
            </Text>
          </View>

          <View style={styles.servicesTable}>
            <View style={styles.tableHeader}>
              <Text style={styles.headerCell}>SERVICES</Text>
              <Text style={styles.headerCell}>AMOUNT</Text>
              <Text style={styles.headerCell}>TOTAL</Text>
            </View>

            {invoiceData?.services && Array.isArray(invoiceData.services) && invoiceData.services.map((service, index) => (
              <View key={`service-${index}`} style={styles.tableRow}>
                <Text style={styles.serviceCell}>{service.serviceName}</Text>
                <Text style={styles.amountCell}>₹ {service.serviceAmount}</Text>
                <Text style={styles.totalCell}>₹ {service.discountedServiceAmount}</Text>
              </View>
            ))}
          </View>

          {invoiceData?.products && invoiceData.products.length > 0 && (
            <View style={styles.productsTable}>
              <View style={styles.tableHeader}>
                <Text style={styles.headerCell}>PRODUCTS</Text>
                <Text style={styles.headerCell}>AMOUNT</Text>
                <Text style={styles.headerCell}>TOTAL</Text>
              </View>

              {invoiceData.products.map((product, index) => (
                <View key={`product-${index}`} style={styles.tableRow}>
                  <Text style={styles.serviceCell}>{product.productName}</Text>
                  <Text style={styles.amountCell}>₹ {product.productAmount}</Text>
                  <Text style={styles.totalCell}>₹ {product.totalProductAmount}</Text>
                </View>
              ))}
            </View>
          )}

          <View style={styles.summary}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>₹ {invoiceData?.totalBeforeDiscount}</Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>
                Discount ({invoiceData?.discountType === 'percentage' ? `${invoiceData?.discount}%` : 'flat'})
              </Text>
              <Text style={styles.summaryValue}>₹ {invoiceData?.totalDiscount}</Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Payment Mode</Text>
              <Text style={styles.summaryValue}>{invoiceData?.paymentMethod}</Text>
            </View>

            <View style={[styles.summaryRow, styles.grandTotal]}>
              <Text style={styles.grandTotalLabel}>GRAND TOTAL</Text>
              <Text style={styles.grandTotalValue}>₹ {invoiceData?.totalInvoiceAmount}</Text>
            </View>
          </View>
        </ViewShot>

        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.actionButton} onPress={handlePrint}>
            <MaterialIcons name="print" size={24} color="#6B3FA0" />
            <Text style={styles.actionButtonText}>Print</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton} onPress={handleShare}>
            <MaterialIcons name="share" size={24} color="#6B3FA0" />
            <Text style={styles.actionButtonText}>Share</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton} onPress={handleDownload}>
            <MaterialIcons name="download" size={24} color="#6B3FA0" />
            <Text style={styles.actionButtonText}>Download</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5'
  },
  headerGradient: {
    // paddingTop: Platform.OS === 'ios' ? 0 : responsiveHeight(4),
    paddingTop: responsiveHeight(2),
    paddingBottom: responsiveHeight(3),
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(4),
    marginTop: responsiveHeight(1),
  },
  backButton: {
    padding: 8
  },
  headerTitle: {
    fontSize: responsiveFontSize(2.4),
    fontWeight: 'bold',
    color: '#fff',
  },
  content: {
    flex: 1
  },
  invoiceContainer: {
    backgroundColor: '#fff',
    margin: responsiveWidth(4),
    borderRadius: 12,
    padding: responsiveWidth(4),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  customerSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: responsiveHeight(3)
  },
  customerInfo: {
    flex: 1
  },
  customerName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333'
  },
  customerPhone: {
    fontSize: 14,
    color: '#666',
    marginTop: 4
  },
  invoiceDate: {
    fontSize: 14,
    color: '#666'
  },
  servicesTable: {
    marginBottom: responsiveHeight(3),
  },
  productsTable: {
    marginBottom: responsiveHeight(3)
  },
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerCell: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#6B3FA0',
    textAlign: 'center'
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0'
  },
  serviceCell: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    // marginLeft: responsiveWidth(4),
    textAlign: 'center'
  },
  amountCell: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    textAlign: 'center'
  },
  totalCell: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    textAlign: 'center'
  },
  summary: {
    marginTop: responsiveHeight(2)
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666'
  },
  summaryValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500'
  },
  grandTotal: {
    marginTop: responsiveHeight(2),
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingTop: responsiveHeight(2)
  },
  grandTotalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B3FA0'
  },
  grandTotalValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B3FA0'
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: responsiveHeight(2),
    marginHorizontal: responsiveWidth(4),
    marginBottom: responsiveHeight(2)
  },
  actionButton: {
    alignItems: 'center'
  },
  actionButtonText: {
    marginTop: 4,
    fontSize: 12,
    color: '#6B3FA0'
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#F5F5F5'
  },
  loadingContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5'
  },
  loadingText: {
    marginTop: responsiveHeight(2),
    fontSize: responsiveFontSize(1.8),
    color: '#6C33A3',
    fontWeight: '500'
  }
});

export default SingleInvoiceDetails;
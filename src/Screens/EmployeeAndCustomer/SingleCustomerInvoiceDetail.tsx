import React, { useRef, useState } from 'react';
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
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import Toast from 'react-native-toast-message';
import RNPrint from 'react-native-print';
import ViewShot from "react-native-view-shot";
import * as FileSystem from 'react-native-fs';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { PermissionsAndroid } from 'react-native';
import RNFS from 'react-native-fs';
import moment from 'moment';

type RootStackParamList = {
  SingleCustomerInvoiceDetail: {
    customerId: string;
    salonId: string;
    invoiceId: string;
    invoiceDate: string;
    invoiceData: any; // Direct invoice data
    serviceData?: any; // Service data if it's a service
  };
};

type Props = NativeStackScreenProps<RootStackParamList, 'SingleCustomerInvoiceDetail'> & {
  route: {
    params: {
      customerId: string;
      salonId: string;
      invoiceId: string;
      invoiceDate: string;
      invoiceData: any;
      serviceData?: any;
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

const SingleCustomerInvoiceDetails: React.FC<Props> = ({ navigation, route }) => {
  const { customerId, salonId, invoiceId, invoiceDate, invoiceData, serviceData } = route.params;
  const viewShotRef = useRef<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  console.log('📄 SingleCustomerInvoiceDetail received data:', {
    customerId,
    salonId,
    invoiceId,
    invoiceDate,
    invoiceData,
    serviceData
  });

  // Determine if this is a service or invoice
  const hasServiceData = serviceData && Array.isArray(serviceData) && serviceData.length > 0;
  const hasInvoiceData = invoiceData && Object.keys(invoiceData).length > 0;
  const title = 'Customer Details';

  // Add this helper function after the formatIndianCurrency function
  const capitalizeFirstLetter = (str: string | undefined) => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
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
${invoiceData?.services?.map(service => `
Name: ${capitalizeFirstLetter(service.serviceName)}
Amount: ₹${service.serviceAmount.toLocaleString('en-IN')}
Total: ₹${service.discountedServiceAmount.toLocaleString('en-IN')}
${service.employee?.[0]?.employeeName ? `Employee: ${capitalizeFirstLetter(service.employee[0].employeeName)} (${service.employee[0].employeeCommission}%)` : ''}
`).join('\n') || 'No services'}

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
                margin: 5px 0;
              }
              .total {
                font-weight: bold;
                font-size: 18px;
                color: #6C33A3;
              }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Invoice #${invoiceData?.invoiceId}</h1>
              <p>Date: ${formattedDate}</p>
            </div>
            
            <div class="customer-info">
              <h3>Customer Information</h3>
              <p><strong>Name:</strong> ${capitalizeFirstLetter(invoiceData?.clientName)}</p>
              <p><strong>Phone:</strong> ${invoiceData?.clientPhoneNumber || 'N/A'}</p>
              <p><strong>Email:</strong> ${invoiceData?.clientEmail || 'N/A'}</p>
            </div>

            ${invoiceData?.services && invoiceData.services.length > 0 ? `
            <table class="table">
              <thead>
                <tr>
                  <th class="service-name">Service</th>
                  <th class="service-amount">Amount</th>
                  <th class="service-total">Total</th>
                </tr>
              </thead>
              <tbody>
                ${invoiceData.services.map(service => `
                  <tr>
                    <td>${capitalizeFirstLetter(service.serviceName)}</td>
                    <td>₹${service.serviceAmount.toLocaleString('en-IN')}</td>
                    <td>₹${service.discountedServiceAmount.toLocaleString('en-IN')}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            ` : ''}

            ${invoiceData?.products && invoiceData.products.length > 0 ? `
            <table class="table">
              <thead>
                <tr>
                  <th class="service-name">Product</th>
                  <th class="service-amount">Amount</th>
                  <th class="service-quantity">Qty</th>
                  <th class="service-total">Total</th>
                </tr>
              </thead>
              <tbody>
                ${invoiceData.products.map(product => `
                  <tr>
                    <td>${capitalizeFirstLetter(product.productName)}</td>
                    <td>₹${product.productAmount.toLocaleString('en-IN')}</td>
                    <td>${product.quantity}</td>
                    <td>₹${product.totalProductAmount.toLocaleString('en-IN')}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            ` : ''}

            <div class="summary">
              <div class="summary-row">
                <span>Subtotal:</span>
                <span>₹${invoiceData?.totalBeforeDiscount?.toLocaleString('en-IN')}</span>
              </div>
              ${invoiceData?.discountType ? `
              <div class="summary-row">
                <span>Discount (${invoiceData.discountType === 'percentage' ? `${invoiceData.discount}%` : 'flat'}):</span>
                <span>₹${invoiceData.totalDiscount?.toLocaleString('en-IN')}</span>
              </div>
              ` : ''}
              <div class="summary-row">
                <span>Payment Method:</span>
                <span>${capitalizeFirstLetter(invoiceData?.paymentMethod)}</span>
              </div>
              <div class="summary-row total">
                <span>Grand Total:</span>
                <span>₹${invoiceData?.totalInvoiceAmount?.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </body>
        </html>
      `;

      await RNPrint.print({
        html: htmlContent,
        printerURL: 'default',
        jobName: `Invoice_${invoiceData?.invoiceId}`,
      });

      Toast.show({
        type: 'success',
        text1: 'Print job sent successfully',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });

    } catch (error) {
      console.error('Error printing invoice:', error);
      Toast.show({
        type: 'error',
        text1: 'Failed to print invoice',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    }
  };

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

  if (!invoiceData) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#6643B5" />
          <Text style={styles.loaderText}>Loading invoice...</Text>
        </View>
      </SafeAreaView>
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
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <MaterialIcons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{title}</Text>
          <View style={styles.headerActions}>
            <TouchableOpacity onPress={handleShare} style={styles.actionButton}>
              <MaterialIcons name="share" size={20} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity onPress={handlePrint} style={styles.actionButton}>
              <MaterialIcons name="print" size={20} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleDownload} style={styles.actionButton}>
              <MaterialIcons name="download" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <ViewShot ref={viewShotRef} style={styles.invoiceContainer}>
          {/* Services Section */}
          {hasServiceData && (
            <>
              <Text style={styles.sectionTitle}>Services</Text>
              {serviceData.map((service: any, index: number) => (
                <View key={`service-${index}`} style={styles.serviceCard}>
                  <View style={styles.serviceHeader}>
                    <View style={styles.serviceInfo}>
                      <Text style={styles.serviceName}>{service.serviceName}</Text>
                      <Text style={styles.serviceDetails}>
                        Count: {service.serviceCount} | Amount: ₹{service.serviceAmount}
                      </Text>
                    </View>
                  </View>
                  
                  {service.employee && service.employee.length > 0 && (
                    <View style={styles.employeeSection}>
                      <Text style={styles.subSectionTitle}>Employee Details</Text>
                      {service.employee.map((emp: any, empIndex: number) => (
                        <View key={`employee-${empIndex}`} style={styles.employeeCard}>
                          <Text style={styles.employeeName}>Name: {emp.employeeName}</Text>
                          <Text style={styles.employeeCommission}>Commission: {emp.employeeCommission}</Text>
                          <Text style={styles.employeeGender}>Gender: {emp.employeeGender}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              ))}
            </>
          )}

          {/* Invoice Details Section */}
          {hasInvoiceData && (
            <>
              <Text style={styles.sectionTitle}>Invoice Details</Text>
              <View style={styles.customerSection}>
                <View style={styles.customerInfo}>
                  <Text style={styles.customerName}>{invoiceData?.clientName}</Text>
                  <Text style={styles.customerPhone}>{invoiceData?.clientPhoneNumber}</Text>
                </View>
                <Text style={styles.invoiceDate}>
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

                {invoiceData?.services && Array.isArray(invoiceData.services) && invoiceData.services.map((service: any, index: number) => (
                  <View key={`service-${index}`} style={styles.tableRow}>
                    <Text style={styles.serviceCell}>{service.serviceName}</Text>
                    <Text style={styles.amountCell}>₹ {service.serviceAmount}</Text>
                    <Text style={styles.totalCell}>₹ {service.discountedServiceAmount}</Text>
                  </View>
                ))}
              </View>

              {invoiceData?.products && Array.isArray(invoiceData.products) && invoiceData.products.length > 0 && (
                <View style={styles.productsTable}>
                  <View style={styles.tableHeader}>
                    <Text style={styles.headerCell}>PRODUCTS</Text>
                    <Text style={styles.headerCell}>AMOUNT</Text>
                    <Text style={styles.headerCell}>TOTAL</Text>
                  </View>

                  {invoiceData.products.map((product: any, index: number) => (
                    <View key={`product-${index}`} style={styles.tableRow}>
                      <Text style={styles.serviceCell}>{product.productName}</Text>
                      <Text style={styles.amountCell}>₹ {product.productAmount}</Text>
                      <Text style={styles.totalCell}>₹ {product.totalProductAmount}</Text>
                    </View>
                  ))}
                </View>
              )}

              <View style={styles.summarySection}>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Subtotal:</Text>
                  <Text style={styles.summaryValue}>₹ {invoiceData?.totalBeforeDiscount}</Text>
                </View>
                
                {invoiceData?.discountType && (
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>
                      Discount ({invoiceData.discountType === 'percentage' ? `${invoiceData.discount}%` : 'flat'}):
                    </Text>
                    <Text style={styles.summaryValue}>₹ {invoiceData?.totalDiscount}</Text>
                  </View>
                )}
                
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Payment Method:</Text>
                  <Text style={styles.summaryValue}>{capitalizeFirstLetter(invoiceData?.paymentMethod)}</Text>
                </View>
                
                <View style={[styles.summaryRow, styles.totalRow]}>
                  <Text style={styles.totalLabel}>Grand Total:</Text>
                  <Text style={styles.totalValue}>₹ {invoiceData?.totalInvoiceAmount}</Text>
                </View>
              </View>
            </>
          )}

          {!hasServiceData && !hasInvoiceData && (
            <View style={styles.emptyMessage}>
              <Text style={styles.emptyMessageText}>No data found</Text>
            </View>
          )}
        </ViewShot>
      </ScrollView>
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
    justifyContent: 'space-between',
    paddingHorizontal: responsiveWidth(4),
  },
  backButton: {
    padding: responsiveWidth(2),
  },
  headerTitle: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
    textAlign: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    padding: responsiveWidth(2),
    marginLeft: responsiveWidth(1),
  },
  content: {
    flex: 1,
    paddingHorizontal: responsiveWidth(4),
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderText: {
    marginTop: responsiveHeight(2),
    fontSize: responsiveFontSize(1.8),
    color: '#666',
  },
  invoiceContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: responsiveWidth(4),
    marginTop: responsiveHeight(2),
    marginBottom: responsiveHeight(4),
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  customerSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: responsiveHeight(3),
    paddingBottom: responsiveHeight(2),
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  customerInfo: {
    flex: 1,
  },
  customerName: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: responsiveHeight(0.5),
  },
  customerPhone: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
  },
  invoiceDate: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
    color: '#6C33A3',
  },
  servicesTable: {
    marginBottom: responsiveHeight(3),
  },
  productsTable: {
    marginBottom: responsiveHeight(3),
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#F8F9FA',
    paddingVertical: responsiveHeight(1.5),
    paddingHorizontal: responsiveWidth(2),
    borderRadius: 8,
    marginBottom: responsiveHeight(1),
  },
  headerCell: {
    flex: 1,
    fontSize: responsiveFontSize(1.6),
    fontWeight: 'bold',
    color: '#6C33A3',
    textAlign: 'center',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: responsiveHeight(1.5),
    paddingHorizontal: responsiveWidth(2),
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  serviceCell: {
    flex: 1,
    fontSize: responsiveFontSize(1.6),
    color: '#1A1A1A',
    textAlign: 'left',
  },
  amountCell: {
    flex: 1,
    fontSize: responsiveFontSize(1.6),
    color: '#1A1A1A',
    textAlign: 'center',
  },
  totalCell: {
    flex: 1,
    fontSize: responsiveFontSize(1.6),
    fontWeight: '600',
    color: '#1A1A1A',
    textAlign: 'center',
  },
  summarySection: {
    borderTopWidth: 2,
    borderTopColor: '#E0E0E0',
    paddingTop: responsiveHeight(2),
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: responsiveHeight(1),
  },
  summaryLabel: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
  },
  summaryValue: {
    fontSize: responsiveFontSize(1.6),
    fontWeight: '600',
    color: '#1A1A1A',
  },
  totalRow: {
    marginTop: responsiveHeight(1),
    paddingTop: responsiveHeight(1),
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  totalLabel: {
    fontSize: responsiveFontSize(2),
    fontWeight: 'bold',
    color: '#6C33A3',
  },
  totalValue: {
    fontSize: responsiveFontSize(2),
    fontWeight: 'bold',
    color: '#6C33A3',
  },
  employeeSection: {
    marginTop: responsiveHeight(3),
    padding: responsiveWidth(4),
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: responsiveFontSize(2),
    fontWeight: 'bold',
    color: '#6C33A3',
    marginBottom: responsiveHeight(2),
  },
  employeeCard: {
    marginBottom: responsiveHeight(1),
  },
  employeeName: {
    fontSize: responsiveFontSize(1.6),
    color: '#1A1A1A',
  },
  employeeCommission: {
    fontSize: responsiveFontSize(1.4),
    color: '#666',
  },
  employeeGender: {
    fontSize: responsiveFontSize(1.4),
    color: '#666',
  },
  emptyMessage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyMessageText: {
    fontSize: responsiveFontSize(1.8),
    color: '#666',
  },
  serviceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: responsiveWidth(4),
    marginBottom: responsiveHeight(2),
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  serviceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: responsiveHeight(1),
  },
  serviceInfo: {
    flex: 1,
  },
  serviceName: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: responsiveHeight(0.5),
  },
  serviceDetails: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
  },
  subSectionTitle: {
    fontSize: responsiveFontSize(2),
    fontWeight: 'bold',
    color: '#6C33A3',
    marginBottom: responsiveHeight(2),
  },
});

export default SingleCustomerInvoiceDetails; 
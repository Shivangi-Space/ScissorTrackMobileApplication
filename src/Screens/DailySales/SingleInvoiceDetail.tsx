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
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../Navigation/AuthStack';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import { getSingleInvoice } from '../../Store/Api';
import Toast from 'react-native-toast-message';
import RNPrint from 'react-native-print';
import ViewShot from "react-native-view-shot";
import * as FileSystem from 'react-native-fs';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

type Props = NativeStackScreenProps<RootStackParamList, 'SingleInvoiceDetail'>;

// Reuse the same interfaces from InvoicePreview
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
  totalBeforeDiscount?: number;
  totalDiscount?: number;
  afterDiscountServiceAmount?: number;
  afterDiscountProductAmount?: number;
}

const SingleInvoiceDetail: React.FC<Props> = ({ navigation, route }) => {
  const { invoiceId, customerId, salonId, invoiceDate } = route.params;
  const viewShotRef = useRef<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [invoice, setInvoice] = useState<Invoice | null>(null);

  useEffect(() => {
    fetchInvoiceDetails();
  }, [invoiceId, customerId, salonId, invoiceDate]);

  const fetchInvoiceDetails = async () => {
    try {
      setIsLoading(true);
      
      const response = await getSingleInvoice(
        customerId,
        salonId,
        invoiceId,
        invoiceDate,
        'view'
      );

      if (response?.statuscode === 200 && response?.data) {
        const invoiceData = Array.isArray(response.data) ? response.data[0] : response.data;
        if (invoiceData) {
          const formattedInvoice = formatInvoiceData(invoiceData);
          setInvoice(formattedInvoice);
        }
      } else {
        Toast.show({
          type: 'error',
          text1: 'Failed to load invoice details',
          text2: response?.message || 'No data found',
          position: 'top',
          visibilityTime: 3000,
        });
      }
    } catch (error: any) {
      console.error('Error fetching invoice:', error);
      Toast.show({
        type: 'error',
        text1: 'Error loading invoice',
        text2: error?.message || 'Something went wrong',
        position: 'top',
        visibilityTime: 3000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatInvoiceData = (data: any): Invoice => {
    return {
      id: data.invoiceId || '',
      customerId: data.clientId || '',
      salonId: data.salonId || '',
      clientId: data.clientId || '',
      date: data.dateCreated || '',
      customer: {
        name: data.clientName || '',
        phone: data.clientPhoneNumber || '',
        email: data.clientEmail || 'N/A',
        gender: data.clientGender || ''
      },
      services: (data.services || []).map((service: any) => ({
        id: service.serviceId || '',
        name: service.serviceName || '',
        amount: Number(service.serviceAmount || 0),
        count: Number(service.quantity || 1),
        employeeId: service.employee?.[0]?.employeeId || '',
        employeeName: service.employee?.[0]?.employeeName || '',
        employeeCommission: service.employee?.[0]?.employeeCommission 
          ? Number(service.employee[0].employeeCommission.replace('%', '')) 
          : undefined
      })),
      products: (data.products || []).map((product: any) => ({
        id: product.productId || '',
        name: product.productName || '',
        amount: Number(product.productAmount || 0),
        count: Number(product.quantity || 1),
        employeeId: product.employee?.[0]?.employeeId || '',
        employeeName: product.employee?.[0]?.employeeName || '',
        employeeCommission: product.employee?.[0]?.employeeCommission 
          ? Number(product.employee[0].employeeCommission.replace('%', '')) 
          : undefined
      })),
      total: Number(data.totalInvoiceAmount || 0),
      discount: data.discountType ? {
        type: data.discountType as 'none' | 'flat' | 'percentage',
        value: Number(data.discount || 0)
      } : undefined,
      paymentMode: (data.paymentMethod?.charAt(0).toUpperCase() + 
        data.paymentMethod?.slice(1)) as 'Cash' | 'Online' || 'Cash',
      totalBeforeDiscount: Number(data.totalBeforeDiscount || 0),
      totalDiscount: Number(data.totalDiscount || 0),
      afterDiscountServiceAmount: Number(data.afterDiscountServiceAmount || 0),
      afterDiscountProductAmount: Number(data.afterDiscountProductAmount || 0)
    };
  };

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

      const uri = await viewShotRef.current.capture({
        format: 'jpg',
        quality: 0.9,
        width: 1080,
        height: 1920,
        result: 'data-uri',
      });

      const fileName = `invoice_${invoice?.id}_${Date.now()}.jpg`;
      const base64Data = uri.replace('data:image/jpeg;base64,', '');
      const filePath = `${FileSystem.CachesDirectoryPath}/${fileName}`;

      await FileSystem.writeFile(filePath, base64Data, 'base64');

      const formattedText = `
*Invoice Details*

*Customer Information*
Name: ${invoice?.customer.name}
Phone: ${invoice?.customer.phone || '-'}
Email: ${invoice?.customer.email || '-'}
Date: ${invoice?.date}

*Services*
${invoice?.services.map(service => `
Name: ${service.name}
Amount: ₹${service.amount}
Quantity: ${service.count}
Total: ₹${service.amount * service.count}
${service.employeeName ? `Employee: ${service.employeeName} (${service.employeeCommission}%)` : ''}
`).join('\n')}

${invoice?.products && invoice.products.length > 0 ? `
*Products*
${invoice.products.map(product => `
Name: ${product.name}
Amount: ₹${product.amount}
Quantity: ${product.count}
Total: ₹${product.amount * product.count}
${product.employeeName ? `Employee: ${product.employeeName} (${product.employeeCommission}%)` : ''}
`).join('\n')}
` : ''}

*Summary*
Subtotal: ₹${invoice?.totalBeforeDiscount || 0}
${invoice?.discount ? `Discount (${invoice.discount.type === 'percentage' ? `${invoice.discount.value}%` : 'flat'}): ₹${invoice.totalDiscount || 0}` : ''}
Payment Mode: ${invoice?.paymentMode}
Grand Total: ₹${invoice?.total || 0}

*Thanks for visiting us!*
`;

      await Share.share({
        title: `Invoice #${invoice?.id}`,
        message: formattedText,
        url: Platform.OS === 'ios' ? uri : `file://${filePath}`,
      });

      setTimeout(async () => {
        try {
          await FileSystem.unlink(filePath);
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
      if (!invoice) return;

      const htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; }
              .header { text-align: center; margin-bottom: 20px; }
              .customer-info { margin: 20px 0; padding: 10px; border-bottom: 1px solid #eee; }
              .table { width: 100%; border-collapse: collapse; margin: 20px 0; }
              .table th, .table td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              .table th { background-color: #f8f8f8; color: #6C33A3; }
              .employee-info { font-size: 12px; color: #666; margin-top: 4px; }
              .summary { margin-top: 20px; border-top: 1px solid #eee; padding-top: 10px; }
              .grand-total { font-size: 18px; font-weight: bold; color: #6C33A3; margin-top: 10px; }
              .section-title { color: #6C33A3; font-weight: bold; margin: 20px 0 10px 0; }
            </style>
          </head>
          <body>
            <div class="header">
              <h2>Invoice</h2>
              <p>Date: ${invoice.date}</p>
            </div>
  
            <div class="customer-info">
              <h3>Customer Details</h3>
              <p>Name: ${invoice.customer.name}</p>
              ${invoice.customer.phone ? `<p>Phone: ${invoice.customer.phone}</p>` : ''}
              ${invoice.customer.email ? `<p>Email: ${invoice.customer.email}</p>` : ''}
            </div>
  
            <h3 class="section-title">Services</h3>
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
                      ${service.name}
                      ${service.employeeName ? 
                        `<div class="employee-info">${service.employeeName} (${service.employeeCommission}%)</div>` 
                        : ''}
                    </td>
                    <td>₹ ${service.amount}</td>
                    <td>${service.count}</td>
                    <td>₹ ${service.amount * service.count}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
  
            ${invoice.products && invoice.products.length > 0 ? `
              <h3 class="section-title">Products</h3>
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
                        ${product.name}
                        ${product.employeeName ? 
                          `<div class="employee-info">${product.employeeName} (${product.employeeCommission}%)</div>` 
                          : ''}
                      </td>
                      <td>₹ ${product.amount}</td>
                      <td>${product.count}</td>
                      <td>₹ ${product.amount * product.count}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            ` : ''}
  
            <div class="summary">
              <p>Subtotal: ₹ ${invoice.totalBeforeDiscount || 0}</p>
              ${invoice.discount ? 
                `<p>Discount ${invoice.discount.type === 'percentage' 
                  ? `(${invoice.discount.value}%)` 
                  : '(flat)'}: ₹ ${invoice.totalDiscount || 0}</p>` 
                : ''}
              <p>Payment mode: ${invoice.paymentMode}</p>
              <p class="grand-total">Grand Total: ₹ ${invoice.total}</p>
            </div>
          </body>
        </html>
      `;
  
      await RNPrint.print({
        html: htmlContent,
        printerURL: undefined,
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
      
      if (!viewShotRef.current || !invoice) {
        Toast.show({
          type: 'error',
          text1: 'Invoice preview not ready',
          position: 'top',
          visibilityTime: 2000,
        });
        return;
      }

      const uri = await viewShotRef.current.capture();
      
      if (Platform.OS === 'android') {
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
        await Share.share({
          url: uri,
          title: `Invoice #${invoice.id}`,
        });
      }
    } catch (error) {
      console.error('Error downloading invoice:', error);
      Toast.show({
        type: 'error',
        text1: 'Failed to download invoice',
        position: 'top',
        visibilityTime: 3000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading invoice details...</Text>
      </View>
    );
  }

  if (!invoice) {
    return (
      <View style={styles.errorContainer}>
        <Text>No invoice data found</Text>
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
            <MaterialIcons name="arrow-back" size={28} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Invoice Details</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content}>
        <ViewShot ref={viewShotRef} style={{flex: 1, backgroundColor: '#ffffff'}}>
          <View style={styles.customerSection}>
            <View style={styles.avatarContainer}>
              <Image
                source={
                  invoice.customer.gender === 'Female'
                    ? require('../../assets/Icons/femaleAvatar.png')
                    : invoice.customer.gender === 'Male'
                    ? require('../../assets/Icons/maleAvatar.png')
                    : require('../../assets/Icons/userAvatar.png')
                }
                style={styles.avatar}
              />
            </View>
            <View style={styles.customerInfo}>
              <Text style={styles.customerName}>{invoice.customer.name}</Text>
              <Text style={styles.customerPhone}>{invoice.customer.phone}</Text>
            </View>
            <Text style={styles.invoiceDate}>{invoice.date}</Text>
          </View>

          <View style={styles.servicesTable}>
            <View style={styles.tableHeader}>
              <Text style={styles.headerCell}>SERVICES</Text>
              <Text style={styles.headerCelll}>AMOUNT</Text>
              <Text style={styles.headerCellll}>QTY</Text>
              <Text style={styles.headerCelllll}>TOTAL</Text>
            </View>

            {invoice.services.map((service, index) => (
              <View key={`service-${index}`} style={styles.tableRow}>
                <View style={styles.serviceNameContainer}>
                  <Text style={styles.serviceName}>{service.name}</Text>
                  {service.employeeName && service.employeeCommission && (
                    <Text style={styles.employeeInfo}>
                      {service.employeeName}: {service.employeeCommission}%
                    </Text>
                  )}
                </View>
                <View style={styles.cellContainer}>
                  <Text style={styles.cellText}>₹ {service.amount}</Text>
                </View>
                <View style={styles.cellContainerr}>
                  <Text style={styles.cellText}>{service.count}</Text>
                </View>
                <View style={styles.cellContainerrr}>
                  <Text style={styles.cellText}>₹ {service.amount * service.count}</Text>
                </View>
              </View>
            ))}
          </View>

          {invoice.products.length > 0 && (
            <View style={styles.productsTable}>
              <View style={styles.tableHeader}>
                <Text style={styles.headerCell}>PRODUCTS</Text>
                <Text style={styles.headerCelll}>AMOUNT</Text>
                <Text style={styles.headerCellll}>QTY</Text>
                <Text style={styles.headerCelllll}>TOTAL</Text>
              </View>

              {invoice.products.map((product, index) => (
                <View key={`product-${index}`} style={styles.tableRow}>
                  <View style={styles.serviceNameContainer}>
                    <Text style={styles.serviceName}>{product.name}</Text>
                    {product.employeeName && product.employeeCommission && (
                      <Text style={styles.employeeInfo}>
                        {product.employeeName}: {product.employeeCommission}%
                      </Text>
                    )}
                  </View>
                  <View style={styles.cellContainer}>
                    <Text style={styles.cellText}>₹ {product.amount}</Text>
                  </View>
                  <View style={styles.cellContainerr}>
                    <Text style={styles.cellText}>{product.count}</Text>
                  </View>
                  <View style={styles.cellContainerrr}>
                    <Text style={styles.cellText}>₹ {product.amount * product.count}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          <View style={styles.summary}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>₹ {invoice.totalBeforeDiscount || 0}</Text>
            </View>
            {invoice.discount && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>
                  Discount {invoice.discount.type === 'percentage' 
                    ? `(${invoice.discount.value}%)` 
                    : '(flat)'}
                </Text>
                <Text style={styles.summaryValuee}>₹ {invoice.totalDiscount || 0}</Text>
              </View>
            )}
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Payment Mode</Text>
              <Text style={styles.summaryValueee}>{invoice.paymentMode}</Text>
            </View>
            <View style={[styles.summaryRow, styles.grandTotal]}>
              <Text style={styles.grandTotalLabel}>GRAND TOTAL</Text>
              <Text style={styles.grandTotalValue}>₹ {invoice.total}</Text>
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
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  avatarContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  customerInfo: {
    flex: 1,
    marginLeft: 12,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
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
  productsTable: {
    marginTop: responsiveHeight(2),
    marginHorizontal: responsiveWidth(4),
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: responsiveHeight(2),
  },
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    marginLeft: responsiveWidth(4),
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
    width: responsiveWidth(10),
    marginLeft: responsiveWidth(15),
  },
  headerCelllll: {
    fontSize: 12,
    color: '#6C33A3',
    fontWeight: '600',
    textAlign: 'right',
    width: responsiveWidth(10),
    marginLeft: responsiveWidth(6),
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
    flex: 2,
  },
  serviceName: {
    fontSize: 14,
    color: '#000',
    marginBottom: 2,
    fontWeight: '500',
  },
  employeeInfo: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  cellContainer: {
    width: responsiveWidth(25),
    marginRight: responsiveWidth(6),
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
  summaryValue: {
    fontSize: 14,
    color: '#000',
    fontWeight: '500',
  },
  summaryValuee: {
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
});

export default SingleInvoiceDetail; 
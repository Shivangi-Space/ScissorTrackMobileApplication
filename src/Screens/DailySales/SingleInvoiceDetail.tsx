import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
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
import AppProfileScreenHeader from '../../@ui/app-header/AppProfileScreenHeader';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import Share from 'react-native-share'
// import RNFetchBlob from 'rn-fetch-blob';
import RNFetchBlob from 'react-native-blob-util';

type Props = NativeStackScreenProps<RootStackParamList, 'SingleInvoiceDetail'> & {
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
    totalServiceAmount: number;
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

  const fetchInvoiceDetails = async () => {
    console.log('🗓️ invoiceDate before API call:', JSON.stringify(invoiceDate, null, 2));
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
      console.log('API call params:', { customerId, salonId, invoiceId, invoiceDate });

      const response = await getSingleInvoice(customerId, salonId, invoiceId, invoiceDate);

      console.log('💡 Raw response:', JSON.stringify(response, null, 2));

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

  const formatDateToDDMMYYYY = (dateStr?: string) => {
    if (!dateStr) return '';

    // Agar date me "-" ho to assume ISO format (YYYY-MM-DD)
    if (dateStr.includes('-')) {
      const parts = dateStr.split('-'); // ["YYYY", "MM", "DD"]
      if (parts.length === 3) {
        return `${parts[2].padStart(2, '0')}/${parts[1].padStart(2, '0')}/${parts[0]}`;
      }
    }

    // Agar date me "/" ho to check format
    if (dateStr.includes('/')) {
      const parts = dateStr.split('/'); // Could be DD/MM/YYYY or YYYY/MM/DD
      if (parts.length === 3) {
        // Agar year element 4 digit to usko last me move karo
        if (parts[2].length === 4) {
          // Assume DD/MM/YYYY
          return `${parts[0].padStart(2, '0')}/${parts[1].padStart(2, '0')}/${parts[2]}`;
        } else if (parts[0].length === 4) {
          // Assume YYYY/MM/DD → convert to DD/MM/YYYY
          return `${parts[2].padStart(2, '0')}/${parts[1].padStart(2, '0')}/${parts[0]}`;
        }
      }
    }

    // Try to parse Date object fallback
    try {
      const d = new Date(dateStr);
      if (!isNaN(d.getTime())) {
        return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
      }
    } catch {
      // Fallback to original string
    }

    // Default fallback
    return dateStr;
  };

  const formatIndianCurrency = (num: number) => {
    return num.toLocaleString('en-IN');
  };


  const generateInvoiceHtml = (data: InvoiceData) => {
    const formatCurrency = (amt?: number) =>
      amt !== undefined ? `₹${amt.toLocaleString('en-IN')}` : '₹0';

    const formattedDate = formatDateToDDMMYYYY(data.invoiceDate);


    return `
      <!DOCTYPE html>
      <html>
      <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Invoice with Discount Calculation</title>
      <style>
        body { margin: 0; background-color: #F5F5F5; font-family: Arial, sans-serif; }
        .header-gradient {
          background: linear-gradient(135deg, #E194D3 0%, #273186 100%);
          padding: 20px;
          border-bottom-left-radius: 20px;
          border-bottom-right-radius: 20px;
          color: white;
          text-align: center;
        }
        .header-title { font-size: 20px; font-weight: bold; margin: 0; }
        .invoice-container {
          background: white; margin: 20px; border-radius: 12px; padding: 20px;
          box-shadow: 0px 2px 6px rgba(0,0,0,0.1);
        }
        .customer-section { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
        .customer-info { font-size: 14px; }
        .customer-name { font-weight: 600; font-size: 16px; color: #333; }
        .customer-phone { color: #666; margin-top: 4px; }
        .invoice-date { color: #666; font-size: 14px; }
        .invoice-number { color: #888; font-size: 12px; margin-top: 2px; } /* ✅ New style for Invoice Number */
        .table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        .table th {
          background-color: #F8F8F8; color: #6B3FA0; font-weight: 600; padding: 10px; font-size: 14px; text-align: center;
        }
        .table td {
          padding: 10px; text-align: center; font-size: 14px; border-bottom: 1px solid #F0F0F0; vertical-align: top;
        }
        .service-name { text-align: left; }
        .count-text { color: #666; font-size: 12px; margin-left: 5px; }
        .discount-info { font-size: 13px; color: #E194D3; margin-top: 2px; }
        .summary { margin-top: 10px; }
        .summary-row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 14px; }
        .grand-total { border-top: 1px solid #E0E0E0; margin-top: 10px; padding-top: 10px; font-size: 16px; font-weight: bold; color: #6B3FA0; }
      </style>
      </head>
      <body>
        <div class="header-gradient">
          <div class="header-title">Invoice Details</div>
        </div>
        <div class="invoice-container">
          <div class="customer-section">
            <div class="customer-info">
              <div class="customer-name">${capitalizeFirstLetter(data.clientName) || '-'}</div>
              <div class="customer-phone">${data.clientPhoneNumber || '-'}</div>
            </div>
            <div style="text-align:right">
              <div class="invoice-date">${formattedDate}</div>
              <!-- ✅ Added invoice number -->
              <div class="invoice-number">Invoice No: ${data.invoiceNumber || '-'}</div>
            </div>
          </div>
    
          <!-- Services -->
          ${data.services?.length ? `
          <table class="table">
            <tr>
              <th>SERVICE</th><th>QTY</th><th>AMOUNT</th><th>TOTAL</th>
              <th>DISCOUNT</th><th>FINAL AMOUNT</th>
            </tr>
            ${data.services.map(s => `
              <tr>
                <td class="service-name">${capitalizeFirstLetter(s.serviceName)}</td>
                <td>${(s as any).serviceCount || 1}</td>
                <td>${formatCurrency(s.serviceAmount)}</td>
                <td>${formatCurrency(s.totalServiceAmount)}</td>
                <td>${formatCurrency(s.serviceDiscount)}<div class="discount-info">(Total discount on service)</div></td>
                <td>${formatCurrency(s.discountedServiceAmount)}<div class="discount-info">(Discounted total amount)</div></td>
              </tr>
            `).join('')}
          </table>
          ` : ''}
    
          <!-- Products -->
          ${data.products?.length ? `
          <table class="table">
            <tr>
              <th>PRODUCT</th><th>QTY</th><th>AMOUNT</th><th>TOTAL</th>
              <th>DISCOUNT</th><th>FINAL AMOUNT</th>
            </tr>
            ${data.products.map(p => `
              <tr>
                <td class="service-name">${capitalizeFirstLetter(p.productName)}</td>
                <td>${p.quantity}</td>
                <td>${formatCurrency(p.productAmount)}</td>
                <td>${formatCurrency(p.totalProductAmount)}</td>
                <td>${formatCurrency(p.productDiscount)}<div class="discount-info">(Total discount on product)</div></td>
                <td>${formatCurrency(p.totalProductAmount - p.productDiscount)}<div class="discount-info">(Discounted total amount)</div></td>
              </tr>
            `).join('')}
          </table>
          ` : ''}
    
          <!-- Summary -->
          <div class="summary">
            <div class="summary-row"><span>Subtotal</span><span>${formatCurrency(data.totalBeforeDiscount)}</span></div>
            ${data.discountType && data.discountType !== 'none' ? `<div class="summary-row"><span>Discount (${data.discountType})</span><span>${formatCurrency(data.totalDiscount)}</span></div>` : ''}
            <div class="summary-row"><span>Payment Mode</span><span>${data.paymentMethod}</span></div>
            <div class="summary-row grand-total"><span>GRAND TOTAL</span><span>${formatCurrency(data.totalInvoiceAmount)}</span></div>
          </div>
        </div>
      </body>
      </html>
      `;
  };

  const handleShare = async () => {
    if (!invoiceData) return;
    try {
      const html = generateInvoiceHtml(invoiceData);
      const file = await RNHTMLtoPDF.convert({
        html,
        fileName: `Invoice-${invoiceData.invoiceId}`,
        base64: false,
      });
      await Share.open({
        url: `file://${file.filePath}`,
        type: 'application/pdf',
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handlePrint = async () => {
    if (!invoiceData) return;
    const html = generateInvoiceHtml(invoiceData);
    await RNPrint.print({ html });
  };

  const handleDownload = async () => {
    if (!invoiceData) return;

    try {
      // Step 1: Android storage permission (Android 9 below ke liye zaruri hai)
      if (Platform.OS === 'android' && Platform.Version < 30) {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE
        );

        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          console.log('Storage permission denied');
          Toast.show({
            type: 'error',
            text1: 'Permission Denied',
            text2: 'Cannot save invoice without storage permission',
          });
          return;
        }
      }

      // Step 2: PDF generate karo cache ya default directory me, with 'Download' directory option
      const file = await RNHTMLtoPDF.convert({
        html: generateInvoiceHtml(invoiceData), // Aapka HTML generator function
        fileName: `Invoice-${invoiceData.invoiceId}`,
        base64: false,
        directory: 'Download',
      });

      // Step 3: Agar Android 10+ (API 29+) hai to file ko system downloads me properly register karvao
      if (Platform.OS === 'android' && Platform.Version >= 29) {
        const fs = RNFetchBlob.fs;
        await RNFetchBlob.android.addCompleteDownload({
          title: `Invoice-${invoiceData.invoiceId}`,
          description: 'Invoice PDF downloaded successfully.',
          mime: 'application/pdf',
          path: file.filePath,
          showNotification: true,
        });
      }

      // Step 4: Success Toast dikhao user ko
      Toast.show({
        type: 'success',
        text1: 'Invoice Downloaded Successfully',
        text2: `Saved at ${file.filePath}`,
      });

    } catch (err) {
      console.error('Error downloading invoice:', err);
      Toast.show({
        type: 'error',
        text1: 'Failed to Download Invoice',
        text2: err.message || 'An error occurred',
      });
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
{/* 
        <AppProfileScreenHeader
          title="Invoice Details"
          renderRight={
            <TouchableOpacity onPress={() => console.log('View Profile')}>
              <Text style={{ color: '#fff', fontSize: responsiveFontSize(1.8), fontWeight: '500' }}>
                View Profile
              </Text>
            </TouchableOpacity>
          }
        /> */}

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
        start={{ x: 0.65, y: 0.95 }}
        end={{ x: 0.41, y: 0.01 }}
        locations={[0, 1]}
        style={styles.headerGradient}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.menuButton}>
            <Image
              source={require('../../assets/Icons/arrowleft.png')}
              style={styles.backIcon}
            />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Invoice Details</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content}>
        <ViewShot ref={viewShotRef} style={styles.invoiceContainer}>
          <View style={styles.customerSection}>
            <View style={styles.customerInfo}>
              <Text style={styles.customerName}>{capitalizeFirstLetter(invoiceData?.clientName) || '-'}</Text>
              <Text style={styles.customerPhone}>{invoiceData?.clientPhoneNumber || '-'}</Text>
            </View>
            <View style={{
              alignItems: 'flex-end'
            }}>
              <Text style={styles.invoiceDate}>
                {invoiceData?.invoiceDate
                  ? invoiceData.invoiceDate.split('/').reverse().join('/')
                  : ''}
              </Text>
              <Text style={[styles.invoiceDate, {
                marginTop: responsiveHeight(1)
              }]}>
                {invoiceData?.invoiceNumber}
              </Text>
            </View>
          </View>

          <View style={styles.servicesTable}>
            <View style={styles.tableHeader}>
              <Text style={[styles.headerCell, {
                marginLeft: responsiveWidth(2)
              }]}>SERVICES</Text>
              <Text style={styles.headerCell}>AMOUNT</Text>
              <Text style={styles.headerCell}>TOTAL</Text>
              <Text style={styles.headerCell}>DISCOUNT</Text>
              <Text style={styles.headerCell}>FINAL AMOUNT</Text>
            </View>

            {invoiceData?.services && Array.isArray(invoiceData.services) && invoiceData.services.map((service, index) => (
              <View key={`service-${index}`} style={styles.tableRow}>
                <View style={[{ 
                    alignItems: 'center',
                    marginLeft: responsiveWidth(2),
                  }]}>
                  <Text style={styles.serviceCell}>{capitalizeFirstLetter(service.serviceName)}</Text>
                  {service.serviceCount > 1 && (
                    <Text style={styles.countText}>
                      <Text style={styles.crossIcon}>×</Text> {service.serviceCount}
                    </Text>
                  )}
                </View>
                <Text style={styles.amountCell}>₹ {formatIndianCurrency(service.serviceAmount)}</Text>
                <Text style={[styles.totalCell, {
                      width: responsiveWidth(12), 
                }]}>₹ {formatIndianCurrency(service.totalServiceAmount)}</Text>
                <Text style={[styles.totalCell, {
                      width: responsiveWidth(15), 
                }]}>₹ {formatIndianCurrency(service.serviceDiscount)}</Text>
                 <Text style={[styles.totalCell, {
                      width: responsiveWidth(20), 
                }]}>₹ {formatIndianCurrency(service.discountedServiceAmount)}</Text>
              </View>
            ))}
          </View>

          {invoiceData?.products && invoiceData.products.length > 0 && (
            <View style={styles.productsTable}>
              <View style={[styles.tableHeader, {
                gap: responsiveWidth(4),
              }]}>
                <Text style={[styles.headerCell, {
                  marginLeft: responsiveWidth(2)
                }]}>PRODUCTS</Text>
                <Text style={styles.headerCell}>AMOUNT</Text>
                <Text style={styles.headerCell}>TOTAL</Text>
                <Text style={styles.headerCell}>DISCOUNT</Text>
                <Text style={[styles.headerCell, {
                }]}>FINAL AMOUNT</Text>
              </View>

              {invoiceData.products.map((product, index) => (
                <View key={`product-${index}`} style={styles.tableRow}>
                  <View style={[{ 
                    alignItems: 'center',
                    marginLeft: responsiveWidth(3),
                  }]}>
                    <Text style={styles.serviceCell}>{product.productName}</Text>
                    {product.quantity > 1 && (
                      <Text style={styles.countText}>
                        <Text style={styles.crossIcon}>×</Text> {product.quantity}
                      </Text>
                    )}
                  </View>
                  <Text style={styles.amountCell}>₹ {formatIndianCurrency(product.productAmount)}</Text>
                  <Text style={[styles.totalCell, {
                      width: responsiveWidth(12), 
                }]}>₹ {formatIndianCurrency(product.totalProductAmount)}</Text>
                  <Text style={[styles.totalCell, {
                      width: responsiveWidth(15), 
                }]}>₹ {formatIndianCurrency(product.productDiscount)}</Text>
                  <Text style={[styles.totalCell, {
                      width: responsiveWidth(20), 
                }]}>₹ {formatIndianCurrency(product.purchasingAmount)}</Text>
                </View>
              ))}
            </View>
          )}

          <View style={styles.summary}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>₹ {formatIndianCurrency(Number(invoiceData?.totalBeforeDiscount) || 0)}</Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>
                Discount ({invoiceData?.discountType === 'Percentage' ? `${invoiceData?.discount}%` : 'Flat'})
              </Text>
              <Text style={styles.summaryValue}>₹ {formatIndianCurrency(Number(invoiceData?.totalDiscount) || 0)}</Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Payment Mode</Text>
              <Text style={styles.summaryValue}>{capitalizeFirstLetter(invoiceData?.paymentMethod)}</Text>
            </View>

            <View style={[styles.summaryRow, styles.grandTotal]}>
              <Text style={styles.grandTotalLabel}>GRAND TOTAL</Text>
              <Text style={styles.grandTotalValue}> ₹ {formatIndianCurrency(Number(invoiceData?.totalInvoiceAmount) || 0)}</Text>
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
    paddingTop: responsiveHeight(2),
    paddingBottom: responsiveHeight(3),
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(3),
  },
  menuButton: {
    marginLeft: responsiveWidth(4),
    position: 'absolute',
    zIndex: 1,
  },
  backIcon: {
    width: 28,
    height: 28,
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
  content: {
    flex: 1
  },
  invoiceContainer: {
    backgroundColor: '#fff',
    margin: responsiveWidth(4),
    borderRadius: 12,
    paddingVertical: responsiveWidth(4),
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
    marginBottom: responsiveHeight(3),
    paddingHorizontal: responsiveWidth(3.5)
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
    fontSize: 12,
    color: '#666'
  },
  servicesTable: {
    marginBottom: responsiveHeight(3),
    // paddingHorizontal: responsiveWidth(3)
  },
  productsTable: {
    marginBottom: responsiveHeight(3)
  },
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    gap: responsiveWidth(5),
  },
  headerCell: {
    fontSize: 10,
    color: '#6C33A3',
    fontWeight: '600',
    textAlign: 'center',
    marginVertical: responsiveHeight(1),
    marginHorizontal: responsiveWidth(0.2),
    flexWrap: 'wrap',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    gap: responsiveWidth(1),
  },
  serviceCell: {
    fontSize: 11,
    color: '#333',
    textAlign: 'left',
    flexWrap: 'wrap',
    width: responsiveWidth(15), 
    // backgroundColor: 'cyan'
  },
  amountCell: {
    fontSize: 11,
    color: '#333',
    textAlign: 'center',
    flexWrap: 'wrap',       // wrapping allow kare
    width: responsiveWidth(15), // har column ki apni fix width
    // backgroundColor: 'red'
  },
  totalCell: {
    fontSize: 11,
    color: '#333',
    textAlign: 'center',
    flexWrap: 'wrap', 
    // backgroundColor: 'yellow'
  },
  summary: {
    marginTop: responsiveHeight(2),
    paddingHorizontal: responsiveWidth(3.5)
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
  },
  serviceCellContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  countText: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
    marginLeft: 5,
  },
  crossIcon: {
    fontSize: responsiveFontSize(1.4),
    color: '#666',
  },
});

export default SingleInvoiceDetails; 
import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Share,
  Image,
  ActivityIndicator,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import { getSingleInvoice } from '../Store/Api';
import Toast from 'react-native-toast-message';
import RNPrint from 'react-native-print';
import ViewShot from "react-native-view-shot";
import * as FileSystem from 'react-native-fs';
import RNFS from 'react-native-fs';

// interface Service {
//   id: string;
//   name: string;
//   amount: number;
//   count: number;
//   employeeId?: string;
//   employeeName?: string;
//   employeeCommission?: number;
// }

interface Invoice {
  invoiceId: string;
  clientName: string;
  clientPhoneNumber: string;
  invoiceDate: string;
  services: Array<{
    serviceId: string;
    serviceName: string;
    serviceAmount: number;
    count: number;
    employeeCommission?: string;
    employee?: Array<{
      id?: string;
      name?: string;
      commission?: number;
    }>;
  }>;
  subtotal: number;
  discount: number;
  discountType: 'flat' | 'percentage';
  paymentMethod: string;
  totalInvoiceAmount: number;
}


const InvoiceDetailsScreen = ({ route, navigation }) => {
  const [invoiceData, setInvoiceData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { invoiceData: routeData } = route.params;
  const viewShotRef = useRef<any>(null);

  useEffect(() => {
     // Log the complete route params
    //  console.log('=== Route Params ===');
    //  console.log(JSON.stringify(route.params, null, 2));
    //  console.log('==================');
 
     // Log the specific invoice data
     console.log('=== Incoming Invoice Data ===');
     console.log('Invoice ID:', routeData.id);
     console.log('Customer ID:', routeData.customerId);
     console.log('Salon ID:', routeData.salonId);
     console.log('Date Created:', routeData.date);
     console.log('Customer:', routeData.customer);
     console.log('Services:', routeData.services);
     console.log('Total Amount:', routeData.total);
     console.log('Payment Mode:', routeData.paymentMode);
     console.log('Discount:', routeData.discount);
     console.log('===========================');
     
    // console.log('=== Current Invoice Data State ===');
    // console.log(JSON.stringify(invoiceData, null, 2));
    // console.log('================================');
  }, [invoiceData]);

    // If we already have formatted data, use it directly
    useEffect(() => {
    if (routeData.customer) {
      console.log('Using formatted data:', routeData);

      const formattedData: Invoice = {
        invoiceId: routeData.id,
        invoiceDate: routeData.date,
        paymentMethod: routeData.paymentMode || 'Cash',
        clientName: routeData.customer.name,
        clientPhoneNumber: routeData.customer.phone,
        clientEmail: routeData.customer.email,
        // services: routeData.services.map(service => ({
        //   serviceId: service.id,
        //   serviceName: service.name,
        //   serviceAmount: service.amount,
        //   count: service.count,
        //   employeeId: service.employeeId,
        //   employeeName: service.employeeName,
        //   employeeCommission: service.employeeCommission
        // })),
        services: routeData.services.map(service => ({
          serviceId: service.id || service.serviceId,
          serviceName: service.name || service.serviceName,
          serviceAmount: service.serviceAmount || service.amount,
          count: service.count || 1,
          employee: service.employee || [],
          employeeCommission: service.employeeCommission
        })),
        totalInvoiceAmount: routeData.total,
        discount: routeData.discount?.value,
        discountType: routeData.discount?.type,
        clientId: routeData.clientId
      };
      setInvoiceData(formattedData);
      setIsLoading(false);
      return;
    }else if (routeData.clientName) {
      // Handle the direct invoice data format
      console.log('Using direct invoice data:', routeData);
      const formattedData = {
        invoiceId: routeData.invoiceId,
        invoiceDate: routeData.invoiceDate,
        paymentMethod: routeData.paymentMethod || 'Cash',
        clientName: routeData.clientName,
        clientPhoneNumber: routeData.clientPhoneNumber || 'N/A',
        clientEmail: routeData.clientEmail || 'N/A',
        services: routeData.services || [],
        totalInvoiceAmount: routeData.totalInvoiceAmount,
        discount: routeData.discount,
        discountType: routeData.discountType
      };

      console.log('=== Invoice Details ===');
      console.log('Customer Name:', formattedData.clientName);
      console.log('Customer Number:', formattedData.clientPhoneNumber);
      console.log('Services:', formattedData.services);
      console.log('Discount:', formattedData.discount ? {
        type: formattedData.discountType,
        value: formattedData.discount
      } : 'No Discount');
      console.log('Payment Mode:', formattedData.paymentMethod);
      console.log('Total Amount:', formattedData.totalInvoiceAmount);
      console.log('=====================');

      setInvoiceData(formattedData);
      setIsLoading(false);
      return;
    }

    // Otherwise fetch from API
    const fetchInvoiceDetails = async () => {
      try {
        const formatDate = (dateString) => {
          if (!dateString) return '';
          const parts = dateString.split('/');
          // If already in DD/MM/YYYY format, return as is
          if (parts[0].length === 2) return dateString;
          // Convert from YYYY/MM/DD to DD/MM/YYYY
          return `${parts[2]}/${parts[1]}/${parts[0]}`;
        };
        const formattedDate = formatDate(routeData.date);

        console.log('Attempting to fetch invoice with:', {
          customerId: routeData.customerId,
          salonId: routeData.salonId,
          date: routeData.date,
          id: routeData.id
        });
        
        const response = await getSingleInvoice(
          routeData.customerId,
          routeData.salonId,
          formattedDate,
          routeData.id
        );

console.log('\n=== Recent Invoice Details ===');
console.log('API Parameters:', {
  customerId: routeData.customerId,
  salonId: routeData.salonId,
  date: formattedDate,
  invoiceId: routeData.id
});
console.log('\n=== Recent Invoice Details ===');
console.log('API Parameters:', {
  customerId: routeData.customerId,
  salonId: routeData.salonId,
  date: formattedDate,
  invoiceId: routeData.id
});
console.log('Response Status:', response?.data?.statuscode);
console.log('Invoice Details:', {
  invoiceId: response?.data?.data?.invoiceId,
  clientName: response?.data?.data?.clientName,
  clientPhone: response?.data?.data?.clientPhoneNumber,
  dateCreated: response?.data?.data?.dateCreated,
  services: response?.data?.data?.services,
  totalAmount: response?.data?.data?.totalInvoiceAmount,
  defaultAmount: response?.data?.data?.defaultServiceAmount,
  afterDiscountAmount: response?.data?.data?.afterDiscountServiceAmount,
  discount: response?.data?.data?.extraDiscount,
  discountType: response?.data?.data?.discountType,
  paymentMethod: response?.data?.data?.paymentMethod
});
console.log('Raw Response:', JSON.stringify(response?.data?.data, null, 2));
console.log('============================\n');

        console.log('Raw API Response:', JSON.stringify(response, null, 2));
        console.log('Response Status:', response?.status);
        console.log('Response Data:', JSON.stringify(response?.data, null, 2));

        if (response?.status === 404) {
          console.log('Invoice not found in database, using route data');
          // Use the route data as fallback
          const fallbackData: Invoice = {
            invoiceId: routeData.id,
            invoiceDate: routeData.date,
            paymentMethod: routeData.paymentMode || 'Cash',
            clientName: routeData.clientName,
            clientPhoneNumber: routeData.clientPhoneNumber || 'N/A',
            clientEmail: routeData.clientEmail || 'N/A',
            services: routeData.services?.map(service => ({
              serviceId: service.id || service.serviceId,
              serviceName: service.name || service.serviceName,
              serviceAmount: service.amount || service.serviceAmount,
              count: service.count || 1,
              employeeId: service.employeeId,
              employeeName: service.employeeName,
              employeeCommission: service.employeeCommission
            })) || [],
            totalInvoiceAmount: routeData.total || routeData.totalInvoiceAmount,
            clientId: routeData.clientId
          };
          setInvoiceData(fallbackData);
          return;
        }

        // if (response?.data) {
        //   console.log('API Response:', response.data);
        //   const data: Invoice = {
        //     invoiceId: response.data.invoiceId || response.data.id,
        //     invoiceDate: response.data.invoiceDate || response.data.date,
        //     paymentMethod: response.data.paymentMethod || response.data.paymentMode || 'Cash',
        //     clientName: response.data.clientName || response.data.customer?.name,
        //     clientPhoneNumber: response.data.clientPhoneNumber || response.data.customer?.phone || 'N/A',
        //     clientEmail: response.data.clientEmail || response.data.customer?.email || 'N/A',
        //     services: response.data.services?.map(service => ({
        //       serviceId: service.serviceId || service.id,
        //       serviceName: service.serviceName || service.name,
        //       serviceAmount: service.serviceAmount || service.amount,
        //       count: service.count || 1,
        //       employeeId: service.employeeId,
        //       employeeName: service.employeeName,
        //       employeeCommission: service.employeeCommission
        //     })) || [],
        //     totalInvoiceAmount: response.data.totalInvoiceAmount || response.data.total,
        //     discount: response.data.discount?.value || response.data.discount,
        //     discountType: response.data.discount?.type || response.data.discountType,
        //     clientId: response.data.clientId || response.data.customerId
        //   };
        //   console.log('Formatted API data:', data);
        //   setInvoiceData(data);
        // }
        if (response?.data?.data) {
          const apiData = response.data.data;
          const data: Invoice = {
            invoiceId: apiData.invoiceId,
            clientId: apiData.clientId,
            clientName: apiData.clientName,
            clientPhoneNumber: apiData.clientPhoneNumber || 'N/A',
            clientEmail: apiData.clientEmail || 'N/A',
            services: apiData.services?.map(service => ({
              serviceId: service.serviceId,
              serviceName: service.serviceName,
              serviceAmount: service.serviceAmount,
              count: 1,
              employee: service.employee || []
            })) || [],
            totalInvoiceAmount: apiData.totalInvoiceAmount,
            afterDiscountServiceAmount: apiData.afterDiscountServiceAmount,
            discountType: apiData.discountType,
            discount: apiData.extraDiscount,
            paymentMethod: apiData.paymentMethod,
            invoiceDate: apiData.dateCreated
          };
          
          console.log('Formatted API data:', data);
          setInvoiceData(data);
          setIsLoading(false);
        }
      } catch (error) {
        console.log('Using route data due to API error');
        // Use route data as fallback in case of any error
        const fallbackData = {
          invoiceId: routeData.invoiceId,
          clientId: routeData.clientId,
          clientName: routeData.clientName,
          clientPhoneNumber: routeData.clientPhoneNumber || 'N/A',
          clientEmail: routeData.clientEmail || 'N/A',
          services: routeData.services || [],
          totalInvoiceAmount: routeData.totalInvoiceAmount,
          paymentMethod: routeData.paymentMethod || 'Cash',
          invoiceDate: routeData.dateCreated
        };
        setInvoiceData(fallbackData);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInvoiceDetails();
  }, [routeData]);

  const handleShare = async () => {
    try {
      setIsLoading(true);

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

      // Capture the invoice view as an image
      const uri = await viewShotRef.current.capture({
        format: 'jpg',
        quality: 0.9,
        width: 1080,
        height: 1920,
        result: 'data-uri',
      });

      // Create a temporary file name
      const fileName = `invoice_${invoiceData.invoiceId}_${Date.now()}.jpg`;
      const base64Data = uri.replace('data:image/jpeg;base64,', '');
      const filePath = `${RNFS.CachesDirectoryPath}/${fileName}`;

      // Write the image to a temporary file
      await RNFS.writeFile(filePath, base64Data, 'base64');

      // Format the invoice details as text
      const formattedText = `
*Invoice Details*

*Customer Information*
Name: ${invoiceData.clientName}
Phone: ${invoiceData.clientPhoneNumber || '-'}
Email: ${invoiceData.clientEmail || '-'}
Date: ${invoiceData.invoiceDate}

*Services*
${invoiceData.services?.map(service => `
Name: ${service.serviceName}
Amount: ₹${service.serviceAmount}
Quantity: ${service.count || 1}
Total: ₹${service.serviceAmount * (service.count || 1)}
${service.employeeName ? `Employee: ${service.employeeName}` : ''}
`).join('\n')}

*Summary*
Total Amount: ₹${invoiceData.totalInvoiceAmount}
${invoiceData.discount > 0 ? `Discount (${invoiceData.discountType}): ₹${invoiceData.discount}` : ''}
Payment Mode: ${invoiceData.paymentMethod}

*Thanks for visiting us!*
`;

      // Share both the image and formatted text
      await Share.share({
        title: `Invoice #${invoiceData.invoiceId}`,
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
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    } catch (error) {
      console.error('Error sharing invoice:', error);
      Toast.show({
        type: 'error',
        text1: 'Failed to share invoice',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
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
              <h2>Invoice #${invoiceData.invoiceId}</h2>
              <p>Date: ${invoiceData.invoiceDate}</p>
            </div>
  
            <div class="customer-info">
              <h3>Customer Details</h3>
              <p>Name: ${invoiceData.clientName}</p>
              ${invoiceData.clientPhoneNumber ? `<p>Phone: ${invoiceData.clientPhoneNumber}</p>` : ''}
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
                ${invoiceData.services?.map(service => `
                  <tr>
                    <td>
                      ${service.serviceName}
                      ${service.employeeName ? 
                        `<br><small>${service.employeeName}</small>` 
                        : ''}
                    </td>
                    <td>₹ ${service.serviceAmount}</td>
                    <td>${service.count || 1}</td>
                    <td>₹ ${service.serviceAmount * (service.count || 1)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
  
            <div class="summary">
              <p>Total Amount: ₹ ${invoiceData.totalInvoiceAmount}</p>
              ${invoiceData.discount > 0 ? 
                `<p>Discount (${invoiceData.discountType}): ₹ ${invoiceData.discount}</p>` 
                : ''}
              <p>Payment mode: ${invoiceData.paymentMethod}</p>
            </div>
          </body>
        </html>
      `;
  
      // Print the HTML content
      await RNPrint.print({
        html: htmlContent,
        printerURL: undefined, // iOS only
        jobName: `Invoice-${invoiceData.invoiceId}`,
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

  const handleDownload = async () => {
    try {
      setIsLoading(true);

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
      
      // Capture the view as an image
      const uri = await viewShotRef.current.capture({
        format: 'jpg',
        quality: 0.9,
        width: 1080,
        height: 1920,
        result: 'data-uri',
      });
      
      if (Platform.OS === 'android') {
        // For Android, save to Downloads folder
        const fileName = `Invoice-${invoiceData.invoiceId}-${Date.now()}.jpg`;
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
          title: `Invoice #${invoiceData.invoiceId}`,
        });
      }
    } catch (error) {
      console.error('Error downloading invoice:', error);
      Toast.show({
        text1: 'Failed to download invoice',
        type: 'error',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6C33A3" />
      </View>
    );
  }

  if (!invoiceData) {
    return (
      <View style={styles.errorContainer}>
        <Text>No invoice data found</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}>
          <Image
            source={require('../assets/Icons/arrowleft.png')}
            style={{
              height: responsiveHeight(4),
              width: responsiveWidth(8),
            }}
          />
        </TouchableOpacity>
        <Text style={styles.title}>Invoice Details</Text>
      </View>

      <ScrollView style={styles.content}>
        <ViewShot ref={viewShotRef} style={{flex: 1, backgroundColor: '#ffffff'}} options={{ format: 'jpg', quality: 0.9 }}>
          {/* Invoice Info */}
          <View style={styles.section}>
            {/* <Text style={styles.label}>Invoice ID:</Text>
            <Text style={styles.value}>{invoiceData.invoiceId}</Text> */}

            <Text style={styles.label}>Date:</Text>
            <Text style={styles.value}>{invoiceData.invoiceDate}</Text>

            <Text style={styles.label}>Payment Method:</Text>
            <Text style={styles.value}>{invoiceData.paymentMethod}</Text>
          </View>

          {/* Customer Info */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Customer Information</Text>
            <Text style={styles.label}>Name:</Text>
            <Text style={styles.value}>{invoiceData.clientName}</Text>

            <Text style={styles.label}>Phone:</Text>
            <Text style={styles.value}>{invoiceData.clientPhoneNumber || 'N/A'}</Text>

            {/* <Text style={styles.label}>Email:</Text>
            <Text style={styles.value}>{invoiceData.clientEmail || 'N/A'}</Text> */}
          </View>

          {/* Services */}
          {/* <View style={styles.section}>
        <Text style={styles.sectionTitle}>Services</Text>
        {invoiceData.services?.map((service, index) => (
          <View key={index} style={styles.serviceItem}>
            <Text style={styles.serviceName}>{service.serviceName}</Text>
            <Text style={styles.serviceDetail}>Amount: ₹{service.serviceAmount}</Text>
            <Text style={styles.serviceDetail}>Quantity: {service.count}</Text>
            {service.employeeName && (
              <Text style={styles.serviceDetail}>
                By: {service.employeeName}
              </Text>
            )}
          </View>
        ))}
      </View> */}
      <View style={styles.section}>
    <Text style={styles.sectionTitle}>Services</Text>
    {invoiceData.services?.map((service, index) => (
      <View key={index} style={styles.serviceItem}>
        <Text style={styles.serviceName}>{service.serviceName}</Text>
        <Text style={styles.serviceDetail}>Amount: ₹{service.serviceAmount}</Text>
        <Text style={styles.serviceDetail}>Quantity: {service.count || 1}</Text>
        
        {/* Display employee details if available */}
        {(service.employeeName || (service.employee && service.employee[0]?.name)) && (
          <View style={styles.employeeInfo}>
            <Text style={styles.serviceDetail}>
              Staff: {service.employeeName || service.employee[0]?.name}
            </Text>
            <Text style={styles.serviceDetail}>
              Commission: {service.employeeCommission || service.employee[0]?.commission || 0}%
            </Text>
          </View>
        )}
      </View>
    ))}
  </View>

          {/* Amount Details */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Amount Details</Text>
            <Text style={styles.label}>Total Amount:</Text>
            <Text style={styles.value}>₹{invoiceData.totalInvoiceAmount}</Text>

            {invoiceData.discount > 0 && (
              <>
                <Text style={styles.label}>Discount:</Text>
                <Text style={styles.value}>
                  {invoiceData.discountType === 'percentage' 
                    ? `${invoiceData.discount}%` 
                    : `₹${invoiceData.discount}`}
                </Text>
              </>
            )}
          </View>
        </ViewShot>
      </ScrollView>

      <View style={styles.actionButtons}>
        <View style={styles.topActions}>
          <TouchableOpacity style={styles.actionButton} onPress={handlePrint}>
            <Icon name="print" size={20} color="#6C33A3" />
            <Text style={styles.actionButtonText}>Print</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton} onPress={handleShare}>
            <Icon name="share" size={20} color="#6C33A3" />
            <Text style={styles.actionButtonText}>Share</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton} onPress={handleDownload}>
            <Icon name="download" size={20} color="#6C33A3" />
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: responsiveHeight(2),
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  backButton: {
    marginHorizontal: responsiveWidth(4),
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#6C33A3',
    marginLeft: responsiveWidth(4),
  },
  content: {
    flex: 1,
    padding: responsiveWidth(4),
  },
  section: {
    marginBottom: responsiveHeight(3),
    padding: responsiveWidth(4),
    backgroundColor: '#F8F8F8',
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: responsiveHeight(2),
  },
  label: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
  value: {
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
  },
  serviceItem: {
    marginBottom: responsiveHeight(2),
    padding: responsiveWidth(3),
    backgroundColor: '#FFFFFF',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  serviceName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  serviceDetail: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  employeeInfo: {
    marginTop: 4,
    paddingTop: 4,
    borderTopWidth: 0.5,
    borderTopColor: '#E5E5E5',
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


export default InvoiceDetailsScreen;
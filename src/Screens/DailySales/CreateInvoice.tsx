import React, { useState, useContext, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Image,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../Navigation/AuthStack';
import { responsiveHeight, responsiveFontSize } from 'react-native-responsive-dimensions';
import { responsiveWidth } from 'react-native-responsive-dimensions';
import { AuthContext } from '../Context/authContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Toast from 'react-native-toast-message';
import AddCustomerModal from '../Components/AddCustomerInvoiceModal'
import AddProductModal from '../Components/AddInventoryInvoiceModal';
import AddServiceModal from '../Components/AddServiceInvoiceModal';

type Props = NativeStackScreenProps<RootStackParamList, 'InvoicePreview'>;


interface CreateInvoiceProps {
  navigation: any;
}

interface Customer {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  gender?: string;
}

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

const CreateInvoice: React.FC<CreateInvoiceProps> = ({ navigation }) => {
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [discount, setDiscount] = useState<{ type: 'flat' | 'percentage'; value: number } | null>(null);
  const [paymentMode, setPaymentMode] = useState<'Cash' | 'Online'>('Cash');
  const [customerId, setCustomerId] = useState<string>('');
  const [salonId, setSalonId] = useState<string>('');
  const [org, setOrg]: any = useContext(AuthContext);
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [showAddServiceModal, setShowAddServiceModal] = useState(false);

  useEffect(() => {
    resetForm();
  }, []);

  useEffect(() => {
    getSalonIdFromLocalStorage();
  }, []);

  useEffect(() => {
    if (org) {
      setSalonId(org.salonId);
    }
  }, [org]);

  useEffect(() => {
    console.log('Customer state changed:', customer);
  }, [customer]);

  const getSalonIdFromLocalStorage = async () => {
    try {
      const customerIdFromStorage = await AsyncStorage.getItem('customerId');
      const salonIdFromStorage = await AsyncStorage.getItem('salonId');
      setCustomerId(customerIdFromStorage || '');
      setSalonId(salonIdFromStorage || '');
    } catch (err) {
      console.log(err);
    }
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setSelectedDate(selectedDate);
    }
  };

  const handleAddCustomer = () => {
    navigation.navigate('AddCustomer', {
      mode: 'invoice',
      onCustomerAdd: (newCustomer: Customer) => {
        console.log('Received new customer:', newCustomer);
        setCustomer({
          id: newCustomer.id,
          name: newCustomer.name,
          phone: newCustomer.phone || '',
          email: newCustomer.email || '',
          gender: newCustomer.gender || ''
        });
      },
    });
  };

  // Update the handleCustomerAdded function
  const handleCustomerAdded = (newCustomer: Customer) => {
    setCustomer({
      id: newCustomer.id,
      name: newCustomer.name,
      phone: newCustomer.phone || '', // This will now include any edits
      email: newCustomer.email || '',
      gender: newCustomer.gender || ''
    });
    setShowAddCustomerModal(false);
  };

  const handleAddProduct = () => {
    setShowAddProductModal(true);
  };

  const handleProductAdd = (newProduct: Product) => {
    setProducts(prevProducts => [...prevProducts, newProduct]);
    setShowAddProductModal(false);
  };

  const handleAddDiscount = () => {
    navigation.navigate('AddDiscount', {
      onDiscountAdd: (newDiscount: { type: 'flat' | 'percentage'; value: number }) => {
        setDiscount(newDiscount);
      },
    });
  };

  const handlePaymentModeChange = (mode: 'Cash' | 'Online') => {
    setPaymentMode(mode);
  };

  const handleRemoveService = (serviceId: string) => {
    setServices(services.filter(service => service.id !== serviceId));
  };

  const handleRemoveProduct = (productId: string) => {
    setProducts(products.filter(product => product.id !== productId));
  };

  const handleRemoveDiscount = () => {
    setDiscount(null);
  };

  const calculateTotal = () => {
    const serviceSubtotal = services.reduce((sum, service) => sum + (service.amount * service.count), 0);
    const productSubtotal = products.reduce((sum, product) => sum + (product.amount * product.count), 0);
    const subtotal = serviceSubtotal + productSubtotal;
    const discountAmount = discount?.type === 'flat'
      ? discount.value
      : discount?.type === 'percentage'
        ? (subtotal * discount.value) / 100
        : 0;
    return subtotal - discountAmount;
  };

  // Format number in Indian currency format (with commas)
  const formatIndianCurrency = (num: number) => {
    return num.toLocaleString('en-IN');
  };

  const isFormValid = () => {
    return services.length > 0 && calculateTotal() >= 0;
  };

  const resetForm = () => {
    setSelectedDate(new Date());
    setCustomer(null);
    setServices([]);
    setProducts([]);
    setDiscount(null);
    setPaymentMode('Cash');
  };

  // const handleCreateInvoice = () => {
  //   try {
  //     if (!selectedDate) {
  //       Toast.show({
  //         type: 'error',
  //         text1: 'Invoice date is required',
  //         text2: 'Please select a date before generating the invoice.',
  //         position: 'bottom'
  //       });
  //       return;
  //     }

  //     const invoiceDate = selectedDate; // date selected by user
  //     const dateCreated = new Date();   // current timestamp for invoice creation

  //     // Calculate totals with proper discount handling
  //     const serviceSubtotal = services.reduce((sum, service) => sum + (service.amount * service.count), 0);
  //     const productSubtotal = products.reduce((sum, product) => sum + (product.amount * product.count), 0);
  //     const subtotal = serviceSubtotal + productSubtotal;

  //     // Calculate discount amounts
  //     let discountAmount = 0;
  //     let serviceDiscountAmount = 0;
  //     let productDiscountAmount = 0;

  //     if (discount) {
  //       if (discount.type === 'flat') {
  //         const serviceRatio = serviceSubtotal / subtotal;
  //         const productRatio = productSubtotal / subtotal;

  //         serviceDiscountAmount = discount.value * serviceRatio;
  //         productDiscountAmount = discount.value * productRatio;
  //         discountAmount = discount.value;
  //       } else if (discount.type === 'percentage') {
  //         serviceDiscountAmount = (serviceSubtotal * discount.value) / 100;
  //         productDiscountAmount = (productSubtotal * discount.value) / 100;
  //         discountAmount = serviceDiscountAmount + productDiscountAmount;
  //       }
  //     }

  //     const finalTotal = subtotal - discountAmount;

  //     // Prepare invoice data object
  //     const invoiceData = {
  //       customerId,
  //       salonId,
  //       clientId: customer?.id || '',
  //       invoiceDate,  // <-- user selected date as Date object
  //       dateCreated,  // <-- actual creation timestamp as Date object
  //       clientName: customer?.name || '',
  //       clientPhoneNumber: customer?.phone || '',
  //       clientDOB: '',
  //       clientEmail: customer?.email || '',
  //       services: services.map(service => {
  //         const serviceTotal = service.amount * service.count;
  //         const serviceDiscount = discount?.type === 'flat'
  //           ? (serviceTotal / subtotal) * discount.value
  //           : discount?.type === 'percentage'
  //             ? (serviceTotal * discount.value) / 100
  //             : 0;

  //         return {
  //           serviceId: service.id,
  //           serviceName: service.name,
  //           serviceAmount: service.amount,
  //           count: service.count,
  //           employee: service.employeeId ? [{
  //             employeeId: service.employeeId,
  //             employeeCommission: service.employeeCommission ? `${service.employeeCommission}%` : '0%'
  //           }] : [],
  //           amount: service.amount,
  //           discountedAmount: serviceTotal - serviceDiscount,
  //           serviceDiscount
  //         };
  //       }),
  //       products: products.map(product => {
  //         const productTotal = product.amount * product.count;
  //         const productDiscount = discount?.type === 'flat'
  //           ? (productTotal / subtotal) * discount.value
  //           : discount?.type === 'percentage'
  //             ? (productTotal * discount.value) / 100
  //             : 0;

  //         return {
  //           productId: product.id,
  //           productName: product.name,
  //           productAmount: product.amount,
  //           count: product.count,
  //           employee: product.employeeId ? [{
  //             employeeId: product.employeeId,
  //             employeeCommission: product.employeeCommission ? `${product.employeeCommission}%` : '0%'
  //           }] : [],
  //           amount: product.amount,
  //           totalAmount: productTotal,
  //           purchasingAmount: product.amount,
  //           productDiscount
  //         };
  //       }),
  //       discountType: discount?.type || 'none',
  //       discount: Number(discount?.value || 0),
  //       paymentMethod: paymentMode.toLowerCase(),
  //       total: finalTotal,
  //       totalBeforeDiscount: subtotal,
  //       totalDiscount: discountAmount,
  //       afterDiscountServiceAmount: serviceSubtotal - serviceDiscountAmount,
  //       afterDiscountProductAmount: productSubtotal - productDiscountAmount
  //     };

  //     // Logging invoiceDate and dateCreated
  //     console.log('Invoice Date (user selected):', invoiceDate);
  //     console.log('Date Created (timestamp):', dateCreated);
  //     console.log('Invoice Data:', invoiceData);

  //     navigation.navigate('InvoicePreview', {
  //       invoice: invoiceData,
  //       mode: 'create',
  //       onInvoiceCreated: resetForm,
  //       invoiceDate,   // sending Date object
  //       dateCreated    // sending Date object
  //     });

  //   } catch (error) {
  //     console.error('Error creating invoice:', error);
  //     Toast.show({
  //       type: 'error',
  //       text1: 'Error creating invoice',
  //       text2: error instanceof Error ? error.message : 'Unknown error occurred',
  //       position: 'bottom'
  //     });
  //   }
  // };

  const handleCreateInvoice = () => {
    try {
      if (!selectedDate) {
        Toast.show({
          type: 'error',
          text1: 'Invoice date is required',
          text2: 'Please select a date before generating the invoice.',
          position: 'bottom'
        });
        return;
      }

      const invoiceDate = selectedDate; // date selected by user
      const dateCreated = new Date();   // current timestamp for invoice creation

      // Log raw input arrays to debug employee data structure
      console.log('Raw services array:', services);
      console.log('Raw products array:', products);

      // Calculate totals
      const serviceSubtotal = services.reduce((sum, service) => sum + (service.amount * service.count), 0);
      const productSubtotal = products.reduce((sum, product) => sum + (product.amount * product.count), 0);
      const subtotal = serviceSubtotal + productSubtotal;

      // Calculate discounts
      let discountAmount = 0;
      let serviceDiscountAmount = 0;
      let productDiscountAmount = 0;

      if (discount) {
        if (discount.type === 'flat') {
          const serviceRatio = serviceSubtotal / subtotal;
          const productRatio = productSubtotal / subtotal;

          serviceDiscountAmount = discount.value * serviceRatio;
          productDiscountAmount = discount.value * productRatio;
          discountAmount = discount.value;
        } else if (discount.type === 'percentage') {
          serviceDiscountAmount = (serviceSubtotal * discount.value) / 100;
          productDiscountAmount = (productSubtotal * discount.value) / 100;
          discountAmount = serviceDiscountAmount + productDiscountAmount;
        }
      }

      const finalTotal = subtotal - discountAmount;

      // Helper: extract employee info directly from service/product item
      function extractEmployeesFromItem(item: any) {
        // If employeeName exists, create an array with one employee object
        if (item.employeeId && item.employeeName) {
          return [{
            employeeId: item.employeeId,  // using name as ID since no ID provided
            employeeName: item.employeeName,
            employeeCommission: item.employeeCommission ? `${item.employeeCommission}%` : '0%'
          }];
        }
        return [];
      }

      // Prepare services payload
      const servicesPayload = services.map(service => {
        const serviceTotal = service.amount * service.count;
        const serviceDiscount = discount?.type === 'flat'
          ? (serviceTotal / subtotal) * discount.value
          : discount?.type === 'percentage'
            ? (serviceTotal * discount.value) / 100
            : 0;

        return {
          serviceId: service.id,
          serviceName: service.name,
          serviceAmount: service.amount,
          count: service.count,
          employee: extractEmployeesFromItem(service),
          amount: service.amount,
          discountedAmount: serviceTotal - serviceDiscount,
          serviceDiscount
        };
      });

      // Prepare products payload
      const productsPayload = products.map(product => {
        const productTotal = product.amount * product.count;
        const productDiscount = discount?.type === 'flat'
          ? (productTotal / subtotal) * discount.value
          : discount?.type === 'percentage'
            ? (productTotal * discount.value) / 100
            : 0;

        return {
          productId: product.id,
          productName: product.name,
          productAmount: product.amount,
          count: product.count,
          employee: extractEmployeesFromItem(product),
          amount: product.amount,
          totalAmount: productTotal,
          purchasingAmount: product.amount,
          productDiscount
        };
      });

      // Log extracted employee IDs and names
      const serviceEmployees = servicesPayload.flatMap(s => s.employee.map(emp => emp.employeeId));
      const productEmployees = productsPayload.flatMap(p => p.employee.map(emp => emp.employeeId));
      const allEmployees = [...new Set([...serviceEmployees, ...productEmployees])];

      console.log('Employees in services:', serviceEmployees);
      console.log('Employees in products:', productEmployees);
      console.log('All unique employees:', allEmployees);

      const invoiceData = {
        customerId,
        salonId,
        clientId: customer?.id || '',
        invoiceDate,
        dateCreated,
        clientName: customer?.name || '',
        clientPhoneNumber: customer?.phone || '',
        clientDOB: '',
        clientEmail: customer?.email || '',
        services: servicesPayload,
        products: productsPayload,
        discountType: discount?.type || 'none',
        discount: Number(discount?.value || 0),
        paymentMethod: paymentMode.toLowerCase(),
        total: finalTotal,
        totalBeforeDiscount: subtotal,
        totalDiscount: discountAmount,
        afterDiscountServiceAmount: serviceSubtotal - serviceDiscountAmount,
        afterDiscountProductAmount: productSubtotal - productDiscountAmount
      };

      console.log('Invoice Date (user selected):', invoiceDate);
      console.log('Date Created (timestamp):', dateCreated);
      console.log('Invoice Data:', invoiceData);
      console.log(
        'Employees in services payload:',
        JSON.stringify(
          servicesPayload.map(s => ({
            serviceName: s.serviceName,
            employees: s.employee
          })),
          null,
          2
        )
      );


      navigation.navigate('InvoicePreview', {
        invoice: invoiceData,
        mode: 'create',
        onInvoiceCreated: resetForm,
        invoiceDate,
        dateCreated
      });

    } catch (error) {
      console.error('Error creating invoice:', error);
      Toast.show({
        type: 'error',
        text1: 'Error creating invoice',
        text2: error instanceof Error ? error.message : 'Unknown error occurred',
        position: 'bottom'
      });
    }
  };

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
          <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.backButton}>
            {/* <MaterialIcons name="arrow-back" size={28} color="#fff" /> */}

            <MaterialIcons name="menu" size={28} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Create Invoice</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content}>
        {/* Invoice Date */}
        <View style={styles.dateSection}>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowDatePicker(true)}
          >
            {selectedDate ? (
              <View style={styles.selectedDateContainer}>
                <Text style={styles.dateText}>
                  {selectedDate.toLocaleDateString()}
                </Text>
                {/* <MaterialIcons name="calendar-today" size={20} color="#6C33A3" /> */}
                <Image
                  source={require('../../assets/Icons/inputfieldCalendar.png')}
                  style={{
                    width: 16,
                    height: 16,
                    marginRight: responsiveWidth(1),
                    alignSelf: 'center',
                  }}
                />
              </View>
            ) : (
              <View style={styles.placeholderContainer}>
                <Text style={styles.placeholderText}>Invoice date *</Text>
                {/* <MaterialIcons name="calendar-today" size={20} color="#6C33A3" /> */}
                <Image
                  source={require('../../assets/Icons/inputfieldCalendar.png')}
                  style={{
                    width: 16,
                    height: 16,
                    marginRight: responsiveWidth(1),
                    alignSelf: 'center',
                  }}
                />
              </View>
            )}
          </TouchableOpacity>
        </View>


        {/* Customer Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.label}>Customer name</Text>
            <TouchableOpacity
              //  onPress={handleAddCustomer}
              onPress={() => setShowAddCustomerModal(true)}
            >
              <Text style={styles.addLink}>+ Add Customer</Text>
            </TouchableOpacity>
          </View>
          {/* Add Customer Modal */}
          {showAddCustomerModal && (
            <AddCustomerModal
              onClose={() => setShowAddCustomerModal(false)}
              onCustomerAdd={handleCustomerAdded}
              salonId={salonId}
              customerId={customerId}
            />
          )}
          {customer ? (
            <View style={styles.customerCard}>
              <View style={styles.customerInfo}>
                <Text style={styles.customerName}>{customer.name}</Text>
                <Text style={styles.customerPhone}>{customer.phone}</Text>
                {/* {customer.email && <Text style={styles.customerPhone}>{customer.email}</Text>} */}
              </View>
              <TouchableOpacity onPress={() => setCustomer(null)}>
                <MaterialIcons name="close" size={20} color="#000" />
              </TouchableOpacity>
            </View>
          ) : null}
        </View>

        {/* Services Section */}
        {/* Services Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.label}>Services*</Text>
            <TouchableOpacity onPress={() => setShowAddServiceModal(true)}>
              <Text style={styles.addLink}>+ Add Service</Text>
            </TouchableOpacity>
          </View> 

          {services.map((service) => (
            <View key={service.id} style={styles.serviceCard}>
              <View style={styles.serviceInfo}>
                <View style={styles.serviceHeader}>
                  <Text style={styles.serviceName}>
                    {service.name} ×{service.count}
                  </Text>
                  <Text style={styles.serviceEmployee}>{service.employeeName}</Text>
                </View>
              </View>
              <View style={styles.servicePriceContainer}>
                <Text style={styles.servicePrice}>₹ {service.amount}</Text>
                <Text style={styles.serviceCommission}>{service.employeeCommission}%</Text>
              </View>
              <View style={styles.serviceCommissionContainer}>
                <TouchableOpacity onPress={() => handleRemoveService(service.id)}>
                  <MaterialIcons name="close" size={20} color="#000" />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {/* Products Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.label}>Products</Text>
            <TouchableOpacity onPress={() => setShowAddProductModal(true)}>
              <Text style={styles.addLink}>+ Add Product</Text>
            </TouchableOpacity>
          </View>

          {products.map((product) => (
            <View key={product.id} style={styles.serviceCard}>
              <View style={styles.serviceInfo}>
                <View style={styles.serviceHeader}>
                  <Text style={styles.serviceName}>
                    {product.name} ×{product.count}
                  </Text>
                  <Text style={styles.serviceEmployee}>{product.employeeName}</Text>
                </View>
              </View>
              <View style={styles.servicePriceContainer}>
                <Text style={styles.servicePrice}>₹ {product.amount}</Text>
              </View>
              <View style={styles.serviceCommissionContainer}>
                <TouchableOpacity onPress={() => handleRemoveProduct(product.id)}>
                  <MaterialIcons name="close" size={20} color="#000" />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {/* Discount Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.label}>Discount</Text>
            <TouchableOpacity onPress={handleAddDiscount}>
              <Text style={styles.addLink}>+ Add Discount</Text>
            </TouchableOpacity>
          </View>
          {discount && (
            <View style={styles.discountCard}>
              <Text style={styles.discountType}>
                {discount.type === 'flat' ? 'Flat Discount' : 'Percentage Discount'}
              </Text>
              <View style={styles.discountInfo}>
                <Text style={styles.discountAmount}>
                  {discount.type === 'flat' ? `₹${discount.value}` : `${discount.value}%`}
                </Text>
                <TouchableOpacity onPress={handleRemoveDiscount}>
                  <MaterialIcons name="close" size={20} color="#000" />
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>

        {/* Payment Mode */}
        <View style={styles.section}>
          <View style={styles.paymentModeContainer}>
            <Text style={styles.label}>Payment mode</Text>
            <View style={styles.paymentOptions}>
              <TouchableOpacity
                style={[
                  styles.paymentOption,
                  paymentMode === 'Cash' && styles.paymentOptionSelected
                ]}
                onPress={() => handlePaymentModeChange('Cash')}
              >
                <Text style={[
                  styles.paymentOptionText,
                  paymentMode === 'Cash' && styles.paymentOptionTextSelected
                ]}>Cash</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.paymentOption,
                  paymentMode === 'Online' && styles.paymentOptionSelected
                ]}
                onPress={() => handlePaymentModeChange('Online')}
              >
                <Text style={[
                  styles.paymentOptionText,
                  paymentMode === 'Online' && styles.paymentOptionTextSelected
                ]}>Online</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Total Amount */}
      <View style={styles.totalSection}>
        <Text style={styles.totalLabel}>Total Amount</Text>
        <Text style={[
          styles.totalAmount,
          calculateTotal() < 0 && { color: 'red' }
        ]}>
          {calculateTotal() < 0 ? '- ₹ ' : '₹ '}
          {formatIndianCurrency(Math.abs(calculateTotal()))}
        </Text>
      </View>

      <TouchableOpacity
        style={[
          styles.generateButton,
          (!services.length && !products.length || calculateTotal() < 0) && styles.disabledButton
        ]}
        onPress={handleCreateInvoice}
        disabled={(!services.length && !products.length) || calculateTotal() < 0}
      >
        <LinearGradient
          colors={['#E194D3', '#273186']}
          start={{ x: 0.65, y: 0.95 }}
          end={{ x: 0.41, y: 0.01 }}
          locations={[0, 1]}
          style={styles.generateButtonGradient}
        >
          <Text style={styles.generateButtonText}>
            {calculateTotal() < 0 ? 'Total Amount Cannot Be Negative' : 'Generate Bill'}
          </Text>
        </LinearGradient>
      </TouchableOpacity>

      {/* Modals */}
      {showAddServiceModal && (
  <AddServiceModal
    visible={true}
    onClose={() => setShowAddServiceModal(false)}
    onServiceAdd={(newService: Service) => {
      setServices(prev => [...prev, newService]);
      setShowAddServiceModal(false);
    }}
  />
)}

      <AddProductModal
        visible={showAddProductModal}
        onClose={() => setShowAddProductModal(false)}
        onProductAdd={handleAddProduct}
      />


      {showDatePicker && (
        <DateTimePicker
          value={selectedDate || new Date()}
          mode="date"
          display="default"
          onChange={handleDateChange}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    marginBottom: responsiveHeight(11),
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
    fontSize: responsiveFontSize(2.4),
    fontWeight: 'bold',
    color: '#fff',
  },
  content: {
    flex: 1,
    marginHorizontal: responsiveWidth(4),
    marginTop: responsiveHeight(2),
  },
  dateSection: {
    marginBottom: responsiveHeight(2),
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#D7D7D7',
    borderRadius: 10,
    marginHorizontal: responsiveWidth(0),
  },
  dateButton: {
    width: '100%',
  },
  selectedDateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(4),
  },
  placeholderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(5),
  },
  dateText: {
    fontSize: responsiveFontSize(2),
    color: '#000',
    fontWeight: '500',
  },
  placeholderText: {
    fontSize: responsiveFontSize(2),
    color: '#999',
  },
  label: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
    marginBottom: 4,
  },
  section: {
    marginVertical: responsiveWidth(4),
    borderBottomWidth: 1,
    borderBottomColor: '#D7D7D7',
    paddingBottom: responsiveHeight(2),
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  addLink: {
    color: '#6C33A3',
    fontSize: 14,
    fontWeight: '500',
  },
  customerCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#F8F8F8',
    borderRadius: 8,

    marginTop: 8,
  },
  customerInfo: {
    flex: 1,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 4,
  },
  customerPhone: {
    fontSize: 14,
    color: '#666666',
    marginTop: 4,
  },
  serviceCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: responsiveWidth(2),
    backgroundColor: '#F8F8F8',
    borderRadius: 8,
    marginBottom: responsiveHeight(1),
  },
  serviceInfo: {
    width: responsiveWidth(30),
  },
  serviceHeader: {
    flexDirection: 'column',
    justifyContent: 'space-between',
    marginLeft: responsiveWidth(1),
  },
  serviceName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  serviceEmployee: {
    fontSize: 14,
    color: '#6C33A3',
    fontWeight: '500',
    marginTop: responsiveHeight(1),
  },
  serviceCommission: {
    fontSize: 14,
    color: '#666',
  },
  serviceCommissionContainer: {
    marginVertical: responsiveHeight(1),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  servicePrice: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginVertical: responsiveHeight(0.5),
  },
  servicePriceContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 10,
  },
  discountCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: responsiveWidth(2),
    backgroundColor: '#F8F8F8',
    borderRadius: 8,
    marginBottom: responsiveHeight(1),
    marginTop: responsiveHeight(1),
  },
  discountType: {
    fontSize: 16,
    color: '#333',
  },
  discountInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  discountAmount: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginRight: 12,
  },
  paymentModeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  paymentOptions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentOption: {
    paddingVertical: responsiveHeight(1.2),
    paddingHorizontal: responsiveWidth(6),
    borderRadius: 20,
    marginLeft: responsiveWidth(3),
    borderWidth: 1,
    borderColor: '#D7D7D7',
  },
  paymentOptionSelected: {
    backgroundColor: '#6C33A3',
    borderColor: '#6C33A3',
  },
  paymentOptionText: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
    fontWeight: '500',
  },
  paymentOptionTextSelected: {
    color: '#FFFFFF',
  },
  totalSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: responsiveHeight(2),
    marginTop: responsiveHeight(2),
    marginHorizontal: responsiveWidth(4),
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginLeft: responsiveWidth(4),
  },
  totalAmount: {
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
    color: '#333',
    marginRight: responsiveWidth(4),
  },
  generateButton: {
    marginBottom: responsiveHeight(4),
    marginHorizontal: responsiveWidth(4),
    borderRadius: responsiveHeight(2),
    overflow: 'hidden',
  },
  generateButtonGradient: {
    padding: 16,
    alignItems: 'center',
  },
  generateButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.7,
  },
});

export default CreateInvoice;
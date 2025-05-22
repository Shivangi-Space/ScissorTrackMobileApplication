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

type Props = NativeStackScreenProps<RootStackParamList, 'InvoicePreview'>;


interface CreateInvoiceProps {
  navigation: any;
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

interface Customer {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  gender?: string;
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
  const [activeTab, setActiveTab] = useState<'services' | 'products'>('services');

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

  const handleAddService = () => {
    navigation.navigate('AddingService', {
      onServiceAdd: (newService: Service) => {
        setServices(prevServices => [...prevServices, newService]);
      },
    });
  };

  const handleAddProduct = () => {
    navigation.navigate('AddingProduct', {
      onProductAdd: (newProduct: Product) => {
        setProducts(prevProducts => [...prevProducts, newProduct]);
      },
    });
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
    const servicesTotal = services.reduce((sum, service) => sum + (service.amount * service.count), 0);
    const productsTotal = products.reduce((sum, product) => sum + (product.amount * product.count), 0);
    const subtotal = servicesTotal + productsTotal;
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
    return (services.length > 0 || products.length > 0) && calculateTotal() >= 0;
  };

  const resetForm = () => {
    setSelectedDate(new Date());
    setCustomer(null);
    setServices([]);
    setProducts([]);
    setDiscount(null);
    setPaymentMode('Cash');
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
                <MaterialIcons name="calendar-today" size={20} color="#6C33A3" />
              </View>
            ) : (
              <View style={styles.placeholderContainer}>
                <Text style={styles.placeholderText}>Invoice date *</Text>
                <MaterialIcons name="calendar-today" size={20} color="#6C33A3" />
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Customer Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.label}>Customer name</Text>
            <TouchableOpacity onPress={handleAddCustomer}>
              <Text style={styles.addLink}>+ Add Customer</Text>
            </TouchableOpacity>
          </View>
          {customer ? (
            <View style={styles.customerCard}>
              <View style={styles.customerInfo}>
                <Text style={styles.customerName}>{customer.name}</Text>
                <Text style={styles.customerPhone}>{customer.phone}</Text>
                {customer.email && <Text style={styles.customerPhone}>{customer.email}</Text>}
              </View>
              <TouchableOpacity onPress={() => setCustomer(null)}>
                <MaterialIcons name="close" size={20} color="#000" />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.emptyCustomerCard}>
              <Text style={styles.emptyCustomerText}>No customer selected</Text>
            </View>
          )}
        </View>

        {/* Services and Products Tabs */}
        <View style={styles.tabContainer}>
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'services' && styles.activeTab]}
            onPress={() => setActiveTab('services')}
          >
            <Text style={[styles.tabText, activeTab === 'services' && styles.activeTabText]}>
              Services
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'products' && styles.activeTab]}
            onPress={() => setActiveTab('products')}
          >
            <Text style={[styles.tabText, activeTab === 'products' && styles.activeTabText]}>
              Products
            </Text>
          </TouchableOpacity>
        </View>

        {/* Services Section */}
        {activeTab === 'services' && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.label}>Services</Text>
              <TouchableOpacity onPress={handleAddService}>
                <Text style={styles.addLink}>+ Add Service*</Text>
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
        )}

        {/* Products Section */}
        {activeTab === 'products' && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.label}>Products</Text>
              <TouchableOpacity onPress={handleAddProduct}>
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
                  <Text style={styles.serviceCommission}>{product.employeeCommission}%</Text>
                </View>
                <View style={styles.serviceCommissionContainer}>
                  <TouchableOpacity onPress={() => handleRemoveProduct(product.id)}>
                    <MaterialIcons name="close" size={20} color="#000" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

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
        onPress={() => {
          const formattedDate = selectedDate ? 
            `${selectedDate.getDate().toString().padStart(2, '0')}/${(selectedDate.getMonth() + 1).toString().padStart(2, '0')}/${selectedDate.getFullYear()}` : 
            new Date().toLocaleDateString('en-IN', {day: '2-digit', month: '2-digit', year: 'numeric'}).replace(/\//g, '/');
            
          navigation.navigate('InvoicePreview', {
            invoice: {
              id: Math.random().toString(36).substring(2, 10),
              customer: { 
                name: customer?.name || '', 
                phone: customer?.phone || '',
                email: customer?.email || '' 
              },
              services: services.map(service => ({
                serviceId: service.id,
                serviceName: service.name,
                serviceAmount: service.amount,
                count: service.count,
                employeeId: service.employeeId,
                employeeName: service.employeeName,
                employeeCommission: service.employeeCommission
              })),
              products: products.map(product => ({
                productId: product.id,
                productName: product.name,
                productAmount: product.amount,
                count: product.count,
                employeeId: product.employeeId,
                employeeName: product.employeeName,
                employeeCommission: product.employeeCommission
              })),
              total: calculateTotal(),
              discount: discount,
              paymentMode: paymentMode,
              date: formattedDate,
              customerId: customerId,
              salonId: salonId,
              clientId: customer?.id || ''
            },
            mode: 'create',
            onInvoiceCreated: resetForm
          });
        }}
        disabled={(!services.length && !products.length) || calculateTotal() < 0}
      >
        <LinearGradient
          colors={['#E194D3', '#273186']}
          start={{x: 0.65, y: 0.95}}
          end={{x: 0.41, y: 0.01}}
          locations={[0, 1]}
          style={styles.generateButtonGradient}
        >
          <Text style={styles.generateButtonText}>
            {calculateTotal() < 0 ? 'Total Amount Cannot Be Negative' : 'Generate Bill'}
          </Text>
        </LinearGradient>
      </TouchableOpacity>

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
    padding: responsiveWidth(4),
    marginTop: responsiveHeight(2),
  },
  dateSection: {
    marginBottom: responsiveHeight(2),
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#D7D7D7',
    borderRadius: 10,
    marginHorizontal: responsiveWidth(4),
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
    margin: responsiveWidth(4),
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
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginTop: 8,
  },
  emptyCustomerCard: {
    padding: 12,
    backgroundColor: '#F8F8F8',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginTop: 8,
  },
  emptyCustomerText: {
    color: '#666666',
    fontSize: 14,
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
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: responsiveWidth(4),
    marginBottom: responsiveHeight(2),
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  tab: {
    flex: 1,
    paddingVertical: responsiveHeight(1.5),
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#6C33A3',
  },
  tabText: {
    fontSize: responsiveFontSize(1.8),
    color: '#666',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#6C33A3',
    fontWeight: '600',
  },
});

export default CreateInvoice;
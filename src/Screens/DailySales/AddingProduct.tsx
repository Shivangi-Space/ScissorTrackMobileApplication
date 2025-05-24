import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Platform,
  ScrollView,
  KeyboardAvoidingView,
} from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../Navigation/AuthStack';
import { getAllProducts, getAllEmployeeList } from '../../Store/Api';
import { AuthContext } from '../Context/authContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

type Props = NativeStackScreenProps<RootStackParamList, 'AddingProduct'>;

interface Product {
  id: string;
  name: string;
  amount: number;
  count: number;
  employeeId?: string;
  employeeName?: string;
  employeeCommission?: number;
}

const MOCK_PRODUCTS = [
  {
    productId: '1',
    productName: 'Shampoo',
    currentProductAmount: 250,
    defaultProductCommission: 10,
    productCategoryId: '1',
    productCategoryName: 'Hair Care',
    productProviderEmployees: [
      {
        employeeId: '1',
        employeeName: 'John Doe'
      }
    ],
    customerId: '1',
    salonId: '1'
  },
  {
    productId: '2',
    productName: 'Conditioner',
    currentProductAmount: 300,
    defaultProductCommission: 15,
    productCategoryId: '1',
    productCategoryName: 'Hair Care',
    productProviderEmployees: [
      {
        employeeId: '1',
        employeeName: 'John Doe'
      }
    ],
    customerId: '1',
    salonId: '1'
  },
  {
    productId: '3',
    productName: 'Hair Color',
    currentProductAmount: 500,
    defaultProductCommission: 20,
    productCategoryId: '1',
    productCategoryName: 'Hair Care',
    productProviderEmployees: [
      {
        employeeId: '1',
        employeeName: 'John Doe'
      }
    ],
    customerId: '1',
    salonId: '1'
  }
];

const MOCK_EMPLOYEES = [
  {
    employeeId: '1',
    employeeName: 'John Doe'
  },
  {
    employeeId: '2',
    employeeName: 'Jane Smith'
  },
  {
    employeeId: '3',
    employeeName: 'Mike Johnson'
  }
];

const AddingProduct: React.FC<Props> = ({ navigation, route }) => {
  const [productData, setProductData] = useState<Product>({
    id: Date.now().toString(),
    name: '',
    amount: 0,
    count: 0,
    employeeId: '',
    employeeName: '',
    employeeCommission: 0,
  });

  const [products, setProducts] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [org, setOrg]: any = useContext(AuthContext);
  const [customerId, setCustomerId] = useState<string | null>('');
  const [idSalon, setIdSalon] = useState<string | null>('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({
    product: '',
    amount: '',
    count: '',
    employee: '',
    commission: ''
  });

  useEffect(() => {
    if (org) {
      setIdSalon(org.salonId);
    }
  }, [org]);

  useEffect(() => {
    getSalonIdFromLocalStorage();
  }, []);

  useEffect(() => {
    if (customerId && idSalon) {
      initializeMockData();
    }
  }, [customerId, idSalon]);

  const getSalonIdFromLocalStorage = async () => {
    try {
      const customerIdFromStorage = await AsyncStorage.getItem('customerId');
      const salonIdFromStorage = await AsyncStorage.getItem('salonId');
      setCustomerId(customerIdFromStorage);
      setIdSalon(salonIdFromStorage);
    } catch (err) {
      console.log(err);
    }
  };

  const initializeMockData = async () => {
    try {
      // Store mock data in AsyncStorage
      await AsyncStorage.setItem('mockProducts', JSON.stringify(MOCK_PRODUCTS));
      await AsyncStorage.setItem('mockEmployees', JSON.stringify(MOCK_EMPLOYEES));
      
      // Fetch the stored data
      fetchProducts();
      fetchEmployees();
    } catch (error) {
      console.error('Error initializing mock data:', error);
      Toast.show({
        type: 'error',
        text1: 'Failed to initialize data',
        position: 'bottom'
      });
    }
  };

  const fetchProducts = async () => {
    try {
      setIsLoading(true);
      const storedProducts = await AsyncStorage.getItem('mockProducts');
      if (storedProducts) {
        const productsData = JSON.parse(storedProducts);
        console.log('Mock products from storage:', productsData);
        const formattedProducts = productsData.map((product: any) => ({
          label: product.productName,
          value: product.productId,
          productAmount: product.currentProductAmount,
          defaultProductCommission: product.defaultProductCommission,
          categoryId: product.productCategoryId,
          categoryName: product.productCategoryName,
          productProviderEmployees: product.productProviderEmployees,
          customerId: product.customerId,
          salonId: product.salonId
        }));
        console.log('Formatted Products:', formattedProducts);
        setProducts(formattedProducts);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      Toast.show({
        type: 'error',
        text1: 'Failed to fetch products',
        position: 'bottom'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      setIsLoading(true);
      const storedEmployees = await AsyncStorage.getItem('mockEmployees');
      if (storedEmployees) {
        const employeesData = JSON.parse(storedEmployees);
        const formattedEmployees = employeesData.map((employee: any) => ({
          label: employee.employeeName,
          value: employee.employeeId
        }));
        console.log('Formatted Employees:', formattedEmployees);
        setEmployees(formattedEmployees);
      }
    } catch (error) {
      console.error('Error fetching employees:', error);
      Toast.show({
        type: 'error',
        text1: 'Failed to fetch employees',
        position: 'bottom'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleProductSelect = (item: any) => {
    console.log('Selected item in handleProductSelect:', item);
    const amountValue = 
      item.productAmount !== undefined && item.productAmount !== null
        ? Number(item.productAmount)
        : 0;
    console.log('Amount value being set:', amountValue);

    setProductData(prev => ({
      ...prev,
      name: item.label,
      id: item.value,
      amount: amountValue,
      count: 1,
      employeeCommission: item.defaultProductCommission ? parseFloat(item.defaultProductCommission) : 0,
      categoryId: item.categoryId || '',
      categoryName: item.categoryName || '',
      productProviderEmployees: item.productProviderEmployees || [],
      customerId: item.customerId || '',
      salonId: item.salonId || '',
      employeeId: item.productProviderEmployees && item.productProviderEmployees[0]?.employeeId ? item.productProviderEmployees[0].employeeId : '',
      employeeName: item.productProviderEmployees && item.productProviderEmployees[0]?.employeeName ? item.productProviderEmployees[0].employeeName : '',
    }));
    setErrors(prev => ({ ...prev, product: '' }));
  };

  const handleEmployeeSelect = (item: any) => {
    console.log('Selected Employee:', item);
    setProductData({
      ...productData,
      employeeId: item.value,
      employeeName: item.label
    });
    setErrors(prev => ({ ...prev, employee: '' }));
  };

  const validateForm = () => {
    let isValid = true;
    const newErrors = {
      product: '',
      amount: '',
      count: '',
      employee: '',
      commission: ''
    };

    if (!productData.name) {
      newErrors.product = 'Please select a product';
      isValid = false;
    }

    if (!productData.amount) {
      newErrors.amount = 'Please enter an amount';
      isValid = false;
    }

    if (!productData.count) {
      newErrors.count = 'Please enter a count';
      isValid = false;
    }

    if (!productData.employeeId) {
      newErrors.employee = 'Please select an employee';
      isValid = false;
    }

    if (!productData.employeeCommission) {
      newErrors.commission = 'Please enter commission percentage';
      isValid = false;
    } else if (productData.employeeCommission > 100) {
      newErrors.commission = 'Invalid percentage';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = () => {
    if (!validateForm()) {
      return;
    }

    // Find the selected product from the products array to get all details
    const selectedProduct = products.find(p => p.value === productData.id);
    
    // Prepare the product data with all necessary fields
    const productToAdd = {
      id: productData.id,
      name: productData.name,
      amount: Number(productData.amount),
      count: Number(productData.count),
      employeeId: productData.employeeId,
      employeeName: productData.employeeName,
      employeeCommission: Number(productData.employeeCommission),
      categoryId: selectedProduct?.categoryId || '',
      categoryName: selectedProduct?.categoryName || '',
      productProviderEmployees: selectedProduct?.productProviderEmployees || [],
      customerId: selectedProduct?.customerId || '',
      salonId: selectedProduct?.salonId || ''
    };

    console.log('Submitting product data:', productToAdd);

    // Call the onProductAdd callback with the formatted product data
    if (route.params?.onProductAdd) {
      route.params.onProductAdd({
        id: productToAdd.id,
        name: productToAdd.name,
        amount: productToAdd.amount,
        count: productToAdd.count,
        employeeId: productToAdd.employeeId,
        employeeName: productToAdd.employeeName,
        employeeCommission: productToAdd.employeeCommission
      });
    }

    // Navigate back
    navigation.goBack();
  };

  return (
    <Modal
      transparent
      animationType="slide"
      visible={true}
      onRequestClose={() => navigation.goBack()}
    >
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.modalOverlay}
      >
        <View style={styles.modalContent}>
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
                <Text style={styles.headerTitle}>Add Product</Text>
              </View>
            </View>
          </LinearGradient>
          <ScrollView 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <View style={styles.inputGroup}>
              <Dropdown
                style={[styles.dropdown, errors.product ? styles.inputError : null]}
                placeholderStyle={styles.placeholderStyle}
                selectedTextStyle={styles.selectedTextStyle}
                itemTextStyle={styles.dropdownItemText}
                data={products}
                maxHeight={300}
                labelField="label"
                valueField="value"
                placeholder="Select product *"
                value={productData.id}
                onChange={handleProductSelect}
                iconStyle={{
                  tintColor: '#8A2BE2',
                  marginRight: responsiveWidth(5),
                }}
                containerStyle={{
                  borderRadius: 10,
                  backgroundColor: '#FFFFFF',
                  marginTop: 2
                }}
                activeColor="#F4F6F8"
                dropdownPosition="bottom"
                renderItem={(item, selected) => (
                  <View style={{
                    padding: responsiveHeight(1.5),
                    backgroundColor: selected ? '#F4F6F8' : '#FFFFFF'
                  }}>
                    <Text style={{
                      color: selected ? '#8A2BE2' : 'black',
                      fontSize: responsiveFontSize(1.5)
                    }}>
                      {item.label}
                    </Text>
                  </View>
                )}
              />
              {errors.product ? <Text style={styles.errorText}>{errors.product}</Text> : null}
            </View>

            <View style={styles.inputGroup}>
              <TextInput
                style={[styles.input, errors.amount ? styles.inputError : null]}
                placeholder="Enter amount *"
                placeholderTextColor="grey"
                keyboardType="numeric"
                value={productData.amount !== undefined && productData.amount !== null ? productData.amount.toString() : ''}
                onChangeText={(text) => {
                  setProductData({ ...productData, amount: parseFloat(text) || 0 });
                  setErrors(prev => ({ ...prev, amount: '' }));
                }}
              />
              {errors.amount ? <Text style={styles.errorText}>{errors.amount}</Text> : null}
            </View>

            <View style={styles.inputGroup}>
              <TextInput
                style={[styles.input, errors.count ? styles.inputError : null]}
                placeholder="Enter count *"
                placeholderTextColor="grey"
                keyboardType="numeric"
                value={productData.count === 0 ? '' : productData.count.toString()}
                onChangeText={(text) => {
                  setProductData({ ...productData, count: parseInt(text) || 0 });
                  setErrors(prev => ({ ...prev, count: '' }));
                }}
              />
              {errors.count ? <Text style={styles.errorText}>{errors.count}</Text> : null}
            </View>

            <View style={styles.inputGroup}>
              <Dropdown
                style={[styles.dropdown, errors.employee ? styles.inputError : null]}
                placeholderStyle={styles.placeholderStyle}
                selectedTextStyle={styles.selectedTextStyle}
                itemTextStyle={styles.dropdownItemText}
                data={employees}
                maxHeight={300}
                labelField="label"
                valueField="value"
                placeholder="Select employee *"
                value={productData.employeeId}
                onChange={handleEmployeeSelect}
                iconStyle={{
                  tintColor: '#8A2BE2',
                  marginRight: responsiveWidth(5),
                }}
                containerStyle={{
                  borderRadius: 10,
                  backgroundColor: '#FFFFFF',
                  marginTop: 2
                }}
                activeColor="#F4F6F8"
                dropdownPosition="bottom"
                renderItem={(item, selected) => (
                  <View style={{
                    padding: responsiveHeight(1.5),
                    backgroundColor: selected ? '#F4F6F8' : '#FFFFFF'
                  }}>
                    <Text style={{
                      color: selected ? '#8A2BE2' : 'black',
                      fontSize: responsiveFontSize(1.5)
                    }}>
                      {item.label}
                    </Text>
                  </View>
                )}
              />
              {errors.employee ? <Text style={styles.errorText}>{errors.employee}</Text> : null}
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.commissionInput}>
                <TextInput
                  style={[styles.commissionInputField, errors.commission ? styles.inputError : null]}
                  placeholder="Enter commission *"
                  placeholderTextColor="grey"
                  keyboardType="numeric"
                  value={productData.employeeCommission === 0 ? '' : productData.employeeCommission?.toString()}
                  onChangeText={(text) => {
                    const commission = parseFloat(text) || 0;
                    setProductData({ ...productData, employeeCommission: commission });
                    if (commission <= 100) {
                      setErrors(prev => ({ ...prev, commission: '' }));
                    } else {
                      setErrors(prev => ({ ...prev, commission: 'Invalid percentage' }));
                    }
                  }}
                />
                <Text style={styles.percentageSign}>%</Text>
              </View>
              {errors.commission ? <Text style={styles.errorText}>{errors.commission}</Text> : null}
            </View>

            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => navigation.goBack()}>
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.submitButtonGradient]}
                onPress={handleSubmit}>
                <LinearGradient
                  colors={['#E194D3', '#273186']}
                  start={{x: 0.65, y: 0.95}}
                  end={{x: 0.41, y: 0.01}}
                  locations={[0, 1]}
                  style={styles.gradientButtonBg}
                >
                  <Text style={styles.buttonTextt}>Add Product</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 0,
    width: '90%',
    maxHeight: '90%',
    marginTop: Platform.OS === 'ios' ? responsiveHeight(5) : responsiveHeight(10),
    overflow: 'hidden',
  },
  headerGradient: {
    paddingTop: responsiveHeight(2),
    paddingBottom: responsiveHeight(3),
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginLeft: 16,
    position: 'absolute',
    zIndex: 1,
  },
  headerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: 'bold',
    color: '#fff',
    paddingVertical: 8,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    paddingBottom: 20,
  },
  modalTitle: {
    display: 'none',
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
    color: '#333',
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: 'grey',
  },
  inputt: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: 'grey',
    width: '100%',
  },
  dropdown: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
  },
  dropdownContainer: {
    borderRadius: 8,
  },
  placeholderStyle: {
    fontSize: 16,
    color: 'grey',
  },
  selectedTextStyle: {
    fontSize: 16,
    color: 'grey',
  },
  dropdownItemText: {
    color: 'grey',
    fontSize: 16,
  },
  commissionInput: {
    position: 'relative',
    width: '100%',
  },
  commissionInputField: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    paddingRight: 30, // Make space for the percentage sign
    fontSize: 16,
    color: 'grey',
    width: '100%',
  },
  percentageSign: {
    position: 'absolute',
    right: 12,
    top: '50%',
    transform: [{ translateY: -10 }],
    fontSize: 16,
    color: 'grey',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 24,
  },
  button: {
    flex: 1,
    height: 48,
    borderRadius: 8,
    overflow: 'hidden',
    marginHorizontal: 0,
  },
  cancelButton: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#ddd',
    marginRight: 8, // small gap between buttons
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonGradient: {
    marginLeft: 8, // small gap between buttons
    padding: 0,
  },
  gradientButtonBg: {
    flex: 1,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    padding: 0,
  },
  buttonText: {
    color: 'grey',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
    width: '100%',
  },
  buttonTextt: {
    color: 'white',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
  },
  inputError: {
    borderColor: 'red',
    borderWidth: 1,
  },
  errorText: {
    color: 'red',
    fontSize: 12,
    marginTop: 5,
  },
});

export default AddingProduct; 
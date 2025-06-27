import React, { useState, useEffect, useContext, useCallback } from 'react';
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
  ActivityIndicator,
} from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../Navigation/AuthStack';
import { getAllProducts, getProductCategoryList } from '../../Store/Api';
import { AuthContext } from '../Context/authContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useFocusEffect } from '@react-navigation/native';

type Props = NativeStackScreenProps<RootStackParamList, 'AddingProduct'>;

interface Product {
  productId: string;
  productName: string;
  brand: string;
  price: number;
  category: {
    productCategoryId: string;
    categoryName: string;
  };
  sku: string;
  stockDetails: {
    stockQuantity: number;
    currentStock: number;
    minimumStock: number;
  };
  productStatus: string;
  dateCreated: string;
}

interface FormData {
  productId: string;
  productName: string;
  brand: string;
  price: number;
  categoryId: string;
  categoryName: string;
  sku: string;
  stockQuantity: number;
}

const AddingProduct: React.FC<Props> = ({ navigation, route }) => {
  const [formData, setFormData] = useState<FormData>({
    productId: '',
    productName: '',
    brand: '',
    price: 0,
    categoryId: '',
    categoryName: '',
    sku: '',
    stockQuantity: 0
  });

  const [products, setProducts] = useState<Product[]>([]);
  const [org, setOrg]: any = useContext(AuthContext);
  const [customerId, setCustomerId] = useState<string | null>('');
  const [idSalon, setIdSalon] = useState<string | null>('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({
    product: '',
    brand: '',
    price: '',
    category: '',
    sku: '',
    stockQuantity: ''
  });

  // Store the callback in a ref to avoid navigation warning
  const onProductAddRef = React.useRef<((data: any) => void) | null>(null);

  useEffect(() => {
    if (route.params?.onProductAdd) {
      onProductAddRef.current = route.params.onProductAdd;
    }
    return () => {
      onProductAddRef.current = null;
    };
  }, [route.params?.onProductAdd]);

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
      fetchProducts();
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

  // const fetchProducts = async () => {
  //   if (!customerId || !idSalon) {
  //     console.log('Missing customerId or salonId');
  //     return;
  //   }

  //   try {
  //     setIsLoading(true);
      
  //     // First get product categories
  //     const categoryResponse = await getProductCategoryList(customerId, idSalon);
      
  //     if (categoryResponse?.data?.length > 0) {
  //       // Use the first category's ID to fetch products
  //       const firstCategoryId = categoryResponse.data[0].productCategoryId;
  //       const response = await getAllProducts(customerId, idSalon, firstCategoryId);
        
  //       if (response?.statuscode === 400) {
  //         console.log('API Error:', response.message);
  //         Toast.show({
  //           type: 'error',
  //           text1: 'Failed to fetch products',
  //           text2: response.message || 'Please try again',
  //           position: 'bottom'
  //         });
  //         setProducts([]);
  //         return;
  //       }

  //       if (response?.data) {
  //         console.log('Products fetched successfully:', response.data);
  //         setProducts(response.data);
  //       } else {
  //         console.log('No products found');
  //         setProducts([]);
  //         Toast.show({
  //           type: 'info',
  //           text1: 'No products found',
  //           position: 'bottom'
  //         });
  //       }
  //     } else {
  //       console.log('No product categories found');
  //       Toast.show({
  //         type: 'info',
  //         text1: 'No product categories found',
  //         text2: 'Please add a product category first',
  //         position: 'bottom'
  //       });
  //       setProducts([]);
  //     }
  //   } catch (error: any) {
  //     console.error('Error fetching products:', error);
  //     Toast.show({
  //       type: 'error',
  //       text1: 'Failed to fetch products',
  //       text2: error?.message || 'Please try again',
  //       position: 'bottom'
  //     });
  //     setProducts([]);
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  const fetchProducts = async () => {
    if(!customerId || !idSalon) {
      console.log('Missing customerId or salonId');
      return;
    }
    try{
      setIsLoading(true);
      const response = await getAllProducts(customerId, idSalon, "all");

      console.log('Products fetched successfully:', response.data);

      if (response?.statuscode === 400) {
        console.log('API Error:', response.message);
        Toast.show({
          type: 'error',
          text1: 'Failed to fetch products',
          text2: response.message || 'Please try again',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
        setProducts([]);
        return;
      }

      if (response?.data) {
        console.log('Products fetched successfully:', response.data);
        setProducts(response.data);
      } else {
        console.log('No products found');
        setProducts([]);
        Toast.show({
          type: 'info',
          text1: 'No products found',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
      } 
    }catch (error: any) {
      console.error('Error fetching products:', error);
      Toast.show({
        type: 'error',
        text1: 'Failed to fetch products',
        text2: error?.message || 'Please try again',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
      setProducts([]);
    } finally {
      setIsLoading(false);
    }
  }

  const handleProductSelect = (item: any) => {
    setFormData({
      ...formData,
      productId: item.productId,
      productName: item.productName,
      brand: item.brand,
      price: item.price,
      categoryId: item.category.productCategoryId,
      categoryName: item.category.categoryName,
      sku: item.sku,
      stockQuantity: item.stockDetails.stockQuantity
    });
    setErrors(prev => ({ ...prev, product: '' }));
  };

  const validateForm = () => {
    let isValid = true;
    const newErrors = {
      product: '',
      brand: '',
      price: '',
      category: '',
      sku: '',
      stockQuantity: ''
    };

    if (!formData.productId) {
      newErrors.product = 'This field is required';
      isValid = false;
    }

    if (!formData.brand) {
      newErrors.brand = 'This field is required';
      isValid = false;
    }

    if (!formData.price || formData.price <= 0) {
      newErrors.price = 'This field is required';
      isValid = false;
    }

    if (!formData.categoryId) {
      newErrors.category = 'This field is required';
      isValid = false;
    }

    // if (!formData.sku) {
    //   newErrors.sku = 'Please enter SKU';
    //   isValid = false;
    // }

    if (!formData.stockQuantity || formData.stockQuantity < 0) {
      newErrors.stockQuantity = 'This field is required';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = () => {
    if (!validateForm()) {
      return;
    }

    console.log('Submitting product data:', formData);

    // Transform the formData to match the expected type
    const transformedData = {
      id: formData.productId,
      name: formData.productName,
      amount: formData.price,
      count: formData.stockQuantity,
      employeeName: '', // Optional field
      employeeCommission: 0 // Optional field
    };
    
    // Call the callback if it exists
    if (onProductAddRef.current) {
      onProductAddRef.current(transformedData);
    }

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
            {isLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#8A2BE2" />
                <Text style={styles.loadingText}>Loading products...</Text>
              </View>
            ) : (
              <>
                <View style={styles.inputGroup}>
                  <Dropdown
                    style={[styles.dropdown, errors.product ? styles.inputError : null]}
                    placeholderStyle={styles.placeholderStyle}
                    selectedTextStyle={styles.selectedTextStyle}
                    itemTextStyle={styles.dropdownItemText}
                    data={products.map(product => ({
                      label: product.productName,
                      value: product.productId,
                      ...product
                    }))}
                    maxHeight={300}
                    labelField="label"
                    valueField="value"
                    placeholder="Select product *"
                    value={formData.productId}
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
                    style={[styles.input, errors.brand ? styles.inputError : null]}
                    placeholder="Brand *"
                    placeholderTextColor="grey"
                    value={formData.brand}
                    onChangeText={(text) => {
                      setFormData({ ...formData, brand: text });
                      setErrors(prev => ({ ...prev, brand: '' }));
                    }}
                  />
                  {errors.brand ? <Text style={styles.errorText}>{errors.brand}</Text> : null}
                </View>

                <View style={styles.inputGroup}>
                  <TextInput
                    style={[styles.input, errors.price ? styles.inputError : null]}
                    placeholder="Price *"
                    placeholderTextColor="grey"
                    keyboardType="numeric"
                    value={formData.price ? formData.price.toString() : ''}
                    onChangeText={(text) => {
                      setFormData({ ...formData, price: parseFloat(text) || 0 });
                      setErrors(prev => ({ ...prev, price: '' }));
                    }}
                  />
                  {errors.price ? <Text style={styles.errorText}>{errors.price}</Text> : null}
                </View>

                <View style={styles.inputGroup}>
                  <TextInput
                    style={[styles.input, errors.category ? styles.inputError : null]}
                    placeholder="Category *"
                    placeholderTextColor="grey"
                    value={formData.categoryName}
                    editable={false}
                  />
                  {errors.category ? <Text style={styles.errorText}>{errors.category}</Text> : null}
                </View>

                <View style={styles.inputGroup}>
                  <TextInput
                    style={[styles.input, errors.sku ? styles.inputError : null]}
                    placeholder="SKU"
                    placeholderTextColor="grey"
                    value={formData.sku}
                    onChangeText={(text) => {
                      setFormData({ ...formData, sku: text });
                      setErrors(prev => ({ ...prev, sku: '' }));
                    }}
                  />
                  {errors.sku ? <Text style={styles.errorText}>{errors.sku}</Text> : null}
                </View>

                <View style={styles.inputGroup}>
                  <TextInput
                    style={[styles.input, errors.stockQuantity ? styles.inputError : null]}
                    placeholder="Stock Quantity *"
                    placeholderTextColor="grey"
                    keyboardType="numeric"
                    value={formData.stockQuantity ? formData.stockQuantity.toString() : ''}
                    onChangeText={(text) => {
                      setFormData({ ...formData, stockQuantity: parseInt(text) || 0 });
                      setErrors(prev => ({ ...prev, stockQuantity: '' }));
                    }}
                  />
                  {errors.stockQuantity ? <Text style={styles.errorText}>{errors.stockQuantity}</Text> : null}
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
                      <Text style={styles.buttonTextt}>Add</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </>
            )}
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
    borderRadius: 8,
    overflow: 'hidden',
    marginLeft: 0,
    padding: 0,
    flex:1,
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
});

export default AddingProduct; 
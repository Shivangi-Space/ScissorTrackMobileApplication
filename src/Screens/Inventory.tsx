import React, { useContext, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Image,
  KeyboardAvoidingView,
} from 'react-native';
import { responsiveHeight, responsiveWidth, responsiveFontSize } from 'react-native-responsive-dimensions';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import Modal from 'react-native-modal';
import Toast from 'react-native-toast-message';
import { Dropdown } from 'react-native-element-dropdown';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthContext } from './Context/authContext';
import { useInitialData } from './useInitialData';
import axios from 'axios';
import { createProduct, createBrand, getAllBrand } from '../Store/Api';

const Inventory = () => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  // Add state for search focus
  const [searchFocused, setSearchFocused] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [isCategoryModalVisible, setIsCategoryModalVisible] = useState(false);
  const [org, setOrg]: any = useContext(AuthContext);
  const { customerIds, salonId, isLoading: initialDataLoading } = useInitialData();
  const [isAddBrandModalVisible, setIsAddBrandModalVisible] = useState(false);
  const [brandName, setBrandName] = useState('');
  const [brandNameError, setBrandNameError] = useState('');
  const [brands, setBrands] = useState([]);
const [isLoadingBrands, setIsLoadingBrands] = useState(false);
  const [productFormData, setProductFormData] = useState({
    name: '',
    brand: '',
    price: '',
    stock: '',
    category: '',
  });


  const categories = ['All', 'Hair Care', 'Color', 'Styling', 'Tools', 'Treatment'];

  const fetchBrands = async () => {
  setIsLoadingBrands(true);
  try {
    const response = await getAllBrand(customerIds, salonId);
    if (response) {
      setBrands(response);
    }
  } catch (error) {
    console.error('Error fetching brands:', error);
    Toast.show({
      text1: 'Failed to fetch brands',
      type: 'error',
      position: 'top',
    });
  } finally {
    setIsLoadingBrands(false);
  }
};

// Add useEffect to fetch brands when component mounts
useEffect(() => {
  if (customerIds && salonId) {
    fetchBrands();
  }
}, [customerIds, salonId]);


  const toggleAddBrand = () => {
    setIsAddBrandModalVisible(!isAddBrandModalVisible);
    setBrandName('');
    setBrandNameError('');
  };

  const handleAddBrand = async () => {
    if (!brandName.trim()) {
      setBrandNameError('This field is required');
      return;
    }
  
    try {
      const brandPayload = {
        customerId: customerIds,
        salonId: salonId,
        brandName: brandName.trim(),
        brandStatus: "active",
        user: {
          userId: "9876",
          role: "owner"
        }
      };
  
      const response = await createBrand(brandPayload);
  
      if (response && response.data) {
        Toast.show({
          text1: 'Brand added successfully',
          text1Style: { fontSize: 16 },
          type: 'success',
          position: 'top',
          visibilityTime: 3000,
        });
        
        setBrandName('');
        setIsAddBrandModalVisible(false);
        // Update the product form with the new brand
        setProductFormData(prev => ({
          ...prev,
          brand: brandName.trim()
        }));
      } else {
        throw new Error('Failed to add brand');
      }
    } catch (error: any) {
      console.error('Error adding brand:', error);
      Toast.show({
        text1: error.response?.data?.message || 'Failed to add brand',
        text1Style: { fontSize: 14, color: 'red' },
        type: 'error',
        position: 'top',
        visibilityTime: 3000,
      });
    }
  };

  const handleAddProduct = async () => {
    try {

      if (!productFormData.name || !productFormData.brand || !productFormData.price ||
        !productFormData.stock || !productFormData.category) {
        Toast.show({
          text1: 'Please fill all required fields',
          text1Style: { fontSize: 14, color: 'red' },
          type: 'error',
          position: 'top',
          visibilityTime: 3000,
        });
        return;
      }
      // Add your product creation logic here
      setIsAdding(true);

      const payload = {
        customerId: customerIds,
        salonId: salonId,
        productName: productFormData.name,
        brandId: "uEcrm", // You might want to make this dynamic
        sku: `SKU${Date.now()}`, // Generate unique SKU
        price: parseFloat(productFormData.price),
        productCategoryId: "8R9pQ", // You might want to make this dynamic based on selected category
        user: {
          userId: "9876", // You might want to make this dynamic
          role: "owner"
        },
        stockQuantity: productFormData.stock
      };

      const response = await createProduct(payload);

      // Simulate API call
      if (response) {
        Toast.show({
          text1: 'Product added successfully',
          text1Style: { fontSize: 16 },
          type: 'success',
          position: 'top',
          visibilityTime: 3000,
        });
        setIsModalVisible(false);
        setProductFormData({
          name: '',
          brand: '',
          price: '',
          stock: '',
          category: '',
        });
      }
    } catch (error) {
      console.error('Error adding product:', error);
      Toast.show({
        text1: 'Error Adding Product',
        text1Style: { fontSize: 14, color: 'red' },
        type: 'error',
        position: 'top',
        visibilityTime: 3000,
      });
    } finally {
      setIsAdding(false);
    }
  };

  const products = [
    {
      id: 'SH001',
      name: 'Professional Shampoo',
      brand: 'LuxHair',
      stock: 15,
      price: 24.99,
      category: 'Hair Care'
    },
    {
      id: 'CL002',
      name: 'Hair Color Kit',
      brand: 'ColorPro',
      stock: 8,
      price: 45.99,
      category: 'Color'
    },
    {
      id: 'ST003',
      name: 'Styling Gel',
      brand: 'StyleMaster',
      stock: 25,
      price: 18.99,
      category: 'Styling'
    }
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Inventory</Text>
      </View>

      {/* Search Bar */}
      <View style={[styles.searchContainer, searchFocused && {
        borderColor: '#273186',
        borderWidth: 1,
        shadowOpacity: 0.2,
      }]}>
        <Icon
          name="search"
          size={responsiveWidth(5)}
          color="#7A92A5"
          style={{
            marginHorizontal: responsiveWidth(2),
            opacity: 0.7
          }}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Search products..."
          placeholderTextColor="#999"
        />
      </View>

      {/* Categories */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesContainer}
      >
        {categories.map((category) => (
          <TouchableOpacity
            key={category}
            style={[
              styles.categoryButton,
              selectedCategory === category && styles.selectedCategory
            ]}
            onPress={() => setSelectedCategory(category)}
          >
            <Text style={[
              styles.categoryText,
              selectedCategory === category && styles.selectedCategoryText
            ]}>
              {category}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Products List */}
      <ScrollView style={styles.productsList}>
        {products.map((product) => (
          <View key={product.id} style={styles.productCard}>
            <View style={styles.productInfo}>
              <View>
                <Text style={styles.productName}>{product.name}</Text>
                <Text style={styles.brandName}>{product.brand}</Text>
              </View>

              <View style={{
                flexDirection: 'row',
              }}>
                <TouchableOpacity style={styles.editButton}>
                  {/* <Icon name="edit" size={20} color="#666" /> */}
                  <Image
                    source={require('../assets/Icons/commonEdit.png')}
                    style={{
                      height: responsiveWidth(6),
                      width: responsiveWidth(6),
                      tintColor: 'grey',
                    }}
                  />
                </TouchableOpacity>

                <TouchableOpacity style={styles.deleteButton}>
                  {/* <Icon name="edit" size={20} color="#666" /> */}
                  <Image
                    source={require('../assets/Icons/commonDelete.png')}
                    style={{
                      height: responsiveWidth(6),
                      width: responsiveWidth(6),
                      tintColor: 'grey',
                    }}
                  />
                </TouchableOpacity>
              </View>


            </View>

            {/* Stock Level Indicator */}
            <View style={styles.stockContainer}>
              <Text style={styles.stockLabel}>Stock Level:</Text>
              <View style={styles.stockBarContainer}>
                <View
                  style={[
                    styles.stockBar,
                    { width: `${(product.stock / 30) * 100}%` },
                    product.stock < 10 ? styles.lowStock : styles.goodStock
                  ]}
                />
              </View>
              <Text style={styles.stockValue}>{product.stock} units</Text>
            </View>

            <View style={styles.productFooter}>
              <Text style={styles.price}>₹ {product.price}</Text>
              <Text style={styles.productId}>{product.id}</Text>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Add Product Button */}
      <TouchableOpacity style={styles.addButton} onPress={() => setIsModalVisible(true)}>
        <Icon name="add" size={24} color="#FFF" />
      </TouchableOpacity>


      {/* Add Product Modal */}
      <Modal
        isVisible={isModalVisible}
        animationIn="slideInUp"
        animationOut="slideOutDown"
        onBackdropPress={() => setIsModalVisible(false)}
        useNativeDriver={true}
        hideModalContentWhileAnimating={true}
        animationInTiming={300}
        animationOutTiming={300}
        backdropOpacity={0.3}
        style={{
          margin: 0,
          justifyContent: 'flex-end'
        }}
      >
        <KeyboardAvoidingView>
          <View style={styles.modalContainer}>
            <LinearGradient
              colors={['#273186', '#E194D3']}
              start={{ x: 0.1, y: 0.1 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.modalHeader}
            >
              <Text style={styles.modalTitle}>Add Product</Text>
            </LinearGradient>

            <View style={styles.modalContent}>
              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.scrollContent}
              >
                <TextInput
                  style={styles.input}
                  placeholder="Product name *"
                  placeholderTextColor="grey"
                  value={productFormData.name}
                  onChangeText={(text) => setProductFormData({ ...productFormData, name: text })}
                />

<View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: responsiveHeight(2) }}>
  <TextInput
    style={{
      backgroundColor: '#f5f5f5',
      borderRadius: responsiveWidth(3),
      paddingHorizontal: responsiveWidth(4),
      height: responsiveHeight(6),
      flex: 1,
      fontSize: responsiveFontSize(1.8),
      borderWidth: 0,
    }}
    placeholder="Brand name"
    value={productFormData.brand}
    onChangeText={text => handleInputChange('brand', text)}
  />
  <TouchableOpacity
    onPress={toggleAddBrand}
    style={{
      marginLeft: responsiveWidth(3),
      height: responsiveHeight(5),
      width: responsiveHeight(5),
      borderRadius: responsiveHeight(2.5),
      overflow: 'hidden',
      zIndex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    }}>
    <LinearGradient
      colors={['#E194D3', '#273186']}
      start={{x: 0.65, y: 0.95}}
      end={{x: 0.41, y: 0.01}}
      locations={[0, 1]}
      style={{ 
        flex: 1,
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <Text style={{ 
        color: '#fff', 
        fontSize: responsiveFontSize(2.5), 
        fontWeight: '400',
        textAlign: 'center',
        lineHeight: responsiveHeight(4),
        height: responsiveHeight(4)
      }}>+</Text>
    </LinearGradient>
  </TouchableOpacity>
</View>

{/* Add Brand Modal */}
<Modal
  isVisible={isAddBrandModalVisible}
  animationIn="slideInUp"
  animationOut="slideOutDown"
  onBackdropPress={toggleAddBrand}
  useNativeDriver={true}
  hideModalContentWhileAnimating={true}
  animationInTiming={300}
  animationOutTiming={300}
  backdropOpacity={0.3}
  style={{
    margin: 0,
    justifyContent: 'flex-end',
  }}
>
  <View style={styles.container2}>
  <LinearGradient
              colors={['#273186', '#E194D3']}
              start={{ x: 0.1, y: 0.1 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.modalHeader}
            >
      <Text style={styles.modalHeaderText}>Add Brand</Text>
    </LinearGradient>

    <View style={styles.AddServiceBox}>
      <TextInput
        style={{
          backgroundColor: '#f5f5f5',
          borderRadius: responsiveWidth(3),
          paddingHorizontal: responsiveWidth(4),
          height: responsiveHeight(6),
          marginBottom: responsiveHeight(2),
          fontSize: responsiveFontSize(1.8),
          borderWidth: 0,
          color: '#000',
          marginTop: responsiveHeight(2),
        }}
        placeholder="Enter brand name"
        value={brandName}
        onChangeText={text => {
          setBrandName(text);
          setBrandNameError('');
        }}
      />
      {brandNameError ? (
        <Text style={styles.errorText}>{brandNameError}</Text>
      ) : null}

      <View style={styles.btnFlex}>
        <TouchableOpacity
          style={styles.CancalBtn}
          onPress={toggleAddBrand}>
          <Text style={styles.CancalText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.UpdateBtn}
          onPress={handleAddBrand}>
          <LinearGradient
            colors={['#273186', '#E194D3']}
            start={{ x: 0.1, y: 0.1 }}
            end={{ x: 1, y: 0.5 }}
            locations={[0, 1]}
            style={styles.updateBtnGradient}
          >
            <Text style={styles.UpdateText}>Add</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  </View>
</Modal>

                <TextInput
                  style={styles.input}
                  placeholder="Price *"
                  placeholderTextColor="grey"
                  keyboardType="numeric"
                  value={productFormData.price}
                  onChangeText={(text) => setProductFormData({ ...productFormData, price: text })}
                />

                <TextInput
                  style={styles.input}
                  placeholder="Stock quantity *"
                  placeholderTextColor="grey"
                  keyboardType="numeric"
                  value={productFormData.stock}
                  onChangeText={(text) => setProductFormData({ ...productFormData, stock: text })}
                />

                <TouchableOpacity
                  style={[styles.input, { justifyContent: 'center' }]}
                  onPress={() => setIsCategoryModalVisible(true)}
                >
                  <Text style={{ color: productFormData.category ? '#000' : 'grey' }}>
                    {productFormData.category || 'Category *'}
                  </Text>
                </TouchableOpacity>

                <Modal
                  isVisible={isCategoryModalVisible}
                  onBackdropPress={() => setIsCategoryModalVisible(false)}
                  style={{ margin: 0, justifyContent: 'flex-end' }}
                  animationIn="slideInUp"
                  animationOut="slideOutDown"
                  useNativeDriver={true}
                  hideModalContentWhileAnimating={true}
                >
                  <View style={styles.categoryModalContainer}>
                    <LinearGradient
                      colors={['#273186', '#E194D3']}
                      start={{ x: 0.1, y: 0.1 }}
                      end={{ x: 1, y: 0.5 }}
                      style={styles.categoryModalHeader}
                    >
                      <Text style={styles.categoryModalTitle}>Select Category</Text>
                    </LinearGradient>
                    <ScrollView style={styles.categoryList}>
                      {categories.filter(cat => cat !== 'All').map((category) => (
                        <TouchableOpacity
                          key={category}
                          style={styles.categoryItem}
                          onPress={() => {
                            setProductFormData({ ...productFormData, category });
                            setIsCategoryModalVisible(false);
                          }}
                        >
                          <Text style={[
                            styles.categoryItemText,
                            productFormData.category === category && styles.selectedCategoryItemText
                          ]}>
                            {category}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                </Modal>
              </ScrollView>

              {/* Buttons */}
              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setIsModalVisible(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.addButton2}
                  onPress={handleAddProduct}
                  disabled={isAdding}
                >
                  <LinearGradient
                    colors={['#273186', '#E194D3']}
                    start={{ x: 0.1, y: 0.1 }}
                    end={{ x: 1, y: 0.5 }}
                    style={styles.gradientButton}
                  >
                    <Text style={styles.addButtonText}>
                      {isAdding ? 'Adding...' : 'Add'}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 0, // Removed extra padding
    paddingTop: 0,
  },
  header: {
    marginTop: responsiveHeight(5), // Remove top margin

  },
  title: {
    fontSize: responsiveFontSize(2.5),
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: responsiveHeight(2),
    marginHorizontal: responsiveWidth(8),
  },
  searchContainer: {
    height: responsiveHeight(5.5),
    backgroundColor: '#F5F5F8',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(2),
    marginHorizontal: responsiveWidth(8),
    marginBottom: responsiveHeight(1),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: responsiveFontSize(1.7),
    color: '#1A1A1A',
    fontWeight: '400',
    paddingVertical: 0,
    paddingTop: 0,
    paddingBottom: 0,
    marginTop: 0,
    marginBottom: 0,
    height: responsiveHeight(5.5),
  },
  categoriesContainer: {
    flexDirection: 'row',
    // marginTop: responsiveHeight(1),
    marginRight: responsiveWidth(5),
    paddingHorizontal: responsiveWidth(6),
    marginBottom: responsiveHeight(2),
  },
  categoryButton: {
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(1),
    borderRadius: 20,
    alignSelf: 'center',
    backgroundColor: '#F5F5F8',
    marginRight: responsiveWidth(2),
  },
  selectedCategory: {
    backgroundColor: '#6C33A3',
  },
  categoryText: {
    color: '#666',
    fontSize: responsiveFontSize(1.6),
  },
  selectedCategoryText: {
    color: '#FFF',
  },
  productsList: {
    paddingHorizontal: responsiveWidth(4),
  },
  productCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: responsiveWidth(3),
    marginBottom: responsiveHeight(2),
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginHorizontal: responsiveWidth(1.5),
    // marginTop: responsiveHeight(2),
  },
  productInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  productName: {
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
    color: '#333',
  },
  brandName: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
    marginTop: 2,
  },
  editButton: {
    padding: 4,
  },
  deleteButton: {
    padding: 4,
  },
  stockContainer: {
    marginTop: responsiveHeight(1.5),
  },
  stockLabel: {
    fontSize: responsiveFontSize(1.4),
    color: '#666',
    marginBottom: 4,
  },
  stockBarContainer: {
    height: responsiveHeight(1),
    backgroundColor: '#F0F0F0',
    borderRadius: 10,
    overflow: 'hidden',
  },
  stockBar: {
    height: '100%',
    borderRadius: 10,
  },
  goodStock: {
    backgroundColor: '#4CAF50',
  },
  lowStock: {
    backgroundColor: '#FF9800',
  },
  stockValue: {
    fontSize: responsiveFontSize(1.4),
    color: '#666',
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  productFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: responsiveHeight(1),
  },
  price: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
    color: '#333',
  },
  productId: {
    fontSize: responsiveFontSize(1.4),
    color: '#666',
  },
  addButton: {
    position: 'absolute',
    bottom: responsiveHeight(2),
    right: responsiveWidth(4),
    backgroundColor: '#6C33A3',
    width: responsiveWidth(14),
    height: responsiveWidth(14),
    borderRadius: responsiveWidth(7),
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
  },
  modalContainer: {
    borderRadius: responsiveWidth(5),
    overflow: 'hidden',
    backgroundColor: 'transparent',
  },
  modalHeader: {
    borderTopLeftRadius: responsiveWidth(5),
    borderTopRightRadius: responsiveWidth(5),
    paddingVertical: responsiveHeight(3),
    alignItems: 'center',
  },
  modalTitle: {
    color: '#fff',
    fontSize: responsiveFontSize(2.5),
    fontWeight: '700',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderBottomLeftRadius: responsiveWidth(5),
    borderBottomRightRadius: responsiveWidth(5),
    paddingTop: responsiveHeight(2),
    paddingBottom: 0,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 5,
  },
  scrollContent: {
    paddingHorizontal: responsiveWidth(5),
    paddingBottom: responsiveHeight(4),
  },
  input: {
    backgroundColor: '#f5f5f5',
    borderRadius: responsiveWidth(3),
    paddingHorizontal: responsiveWidth(4),
    height: responsiveHeight(6),
    marginBottom: responsiveHeight(2),
    fontSize: responsiveFontSize(1.8),
    borderWidth: 0,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(5),
    paddingBottom: responsiveHeight(2),
    marginTop: 0,
  },
  cancelButton: {
    backgroundColor: '#fff',
    borderRadius: responsiveWidth(2),
    borderWidth: 1,
    borderColor: '#E8E7E7',
    flex: 1,
    marginRight: responsiveWidth(2),
    height: responsiveHeight(6),
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#888282',
    fontWeight: '700',
    fontSize: responsiveFontSize(2),
  },
  addButton2: {
    flex: 1,
    height: responsiveHeight(6),
  },
  gradientButton: {
    borderRadius: responsiveWidth(2),
    height: responsiveHeight(6),
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: responsiveFontSize(2),
  },
  categoryModalContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: responsiveWidth(5),
    borderTopRightRadius: responsiveWidth(5),
    maxHeight: responsiveHeight(50),
  },
  categoryModalHeader: {
    paddingVertical: responsiveHeight(2),
    borderTopLeftRadius: responsiveWidth(5),
    borderTopRightRadius: responsiveWidth(5),
  },
  categoryModalTitle: {
    color: '#fff',
    fontSize: responsiveFontSize(2.2),
    fontWeight: '600',
    textAlign: 'center',
  },
  categoryList: {
    maxHeight: responsiveHeight(40),
  },
  categoryItem: {
    paddingVertical: responsiveHeight(2),
    paddingHorizontal: responsiveWidth(5),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  categoryItemText: {
    fontSize: responsiveFontSize(1.8),
    color: '#333',
  },
  selectedCategoryItemText: {
    color: '#6C33A3',
    fontWeight: '600',
  },
  container2: {
    backgroundColor: '#fff',
    borderTopLeftRadius: responsiveWidth(5),
    borderTopRightRadius: responsiveWidth(5),
    maxHeight: responsiveHeight(50),
  },
  modalHeaderText: {
    color: '#fff',
    fontSize: responsiveFontSize(2.2),
    fontWeight: '600',
    textAlign: 'center',
  },
  AddServiceBox: {
    padding: responsiveWidth(5),
  },
  errorText: {
    color: 'red',
    fontSize: responsiveFontSize(1.4),
    marginBottom: responsiveHeight(1),
  },
  btnFlex: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: responsiveHeight(2),
  },
  CancalBtn: {
    backgroundColor: '#fff',
    borderRadius: responsiveWidth(2),
    borderWidth: 1,
    borderColor: '#E8E7E7',
    flex: 1,
    marginRight: responsiveWidth(2),
    height: responsiveHeight(6),
    justifyContent: 'center',
    alignItems: 'center',
  },
  CancalText: {
    color: '#888282',
    fontWeight: '700',
    fontSize: responsiveFontSize(2),
  },
  UpdateBtn: {
    flex: 1,
    height: responsiveHeight(6),
  },
  updateBtnGradient: {
    borderRadius: responsiveWidth(2),
    height: responsiveHeight(6),
    justifyContent: 'center',
    alignItems: 'center',
  },
  UpdateText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: responsiveFontSize(2),
  },
});

export default Inventory;

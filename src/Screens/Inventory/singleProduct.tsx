//SingleProduct.tsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  KeyboardAvoidingView,
  ActivityIndicator,
  StyleSheet,
  FlatList,
  TextInput,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Modal from 'react-native-modal';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import LinearGradient from 'react-native-linear-gradient';
import Toast from 'react-native-toast-message';
import { Dropdown } from 'react-native-element-dropdown';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getAllClientList, getAllEmployeeList, getProductCategoryList, createProductCategory, getSingleProduct, deleteProduct, updateProduct } from '../../Store/Api';
import Icon from 'react-native-vector-icons/MaterialIcons';

interface CustomerItem {
  clientId?: string;
  clientName?: string;
  name?: string;
  clientGender?: string;
}

interface EmployeeItem {
  employeeId?: string;
  employeeName?: string;
  name?: string;
  employeeGender?: string;
}

type SingleProductRouteParams = {
  product: any;
  onDelete?: () => void;
  onUpdate?: () => void;
};

const SingleProduct = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const params = route.params as SingleProductRouteParams;
  const { product } = params;

  const [isDeleteModalVisible, setDeleteModalVisible] = useState(false);
  const [isUpdateModalVisible, setUpdateModalVisible] = useState(false);
  // const [updateFormData, setUpdateFormData] = useState({
  //   name: product?.name || '-',
  //   brand: product?.brand || '-',
  //   price: product?.price?.toString() || '-',
  //   stock: product?.productStock?.toString() || '',
  //   category: product?.category || '',
  // });

  const [updateFormData, setUpdateFormData] = useState({
    name: product?.productName || '-',
    brand: product?.brand || '-',
    price: product?.price?.toString() || '-',
    stock: product?.stockLevel?.toString() || '',
    category: product?.categoryId || '',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [customerId, setCustomerId] = useState('');
  const [salonId, setSalonId] = useState('');

  const [selectedTab, setSelectedTab] = useState<string>('Customer');
  const [customerList, setCustomerList] = useState<CustomerItem[]>([]);
  const [employeeList, setEmployeeList] = useState<EmployeeItem[]>([]);
  const [isLoadingList, setIsLoadingList] = useState(true);

  const [productCategories, setProductCategories] = useState([]);
  const [selectedProductCategory, setSelectedProductCategory] = useState(null);
  const [showProductCategoryDropdown, setShowProductCategoryDropdown] = useState(false);
  const [isLoadingProductCategories, setIsLoadingProductCategories] = useState(false);
  const [isAddProductCategoryModalVisible, setIsAddProductCategoryModalVisible] = useState(false);
  const [productCategoryName, setProductCategoryName] = useState('');
  const [productCategoryNameError, setProductCategoryNameError] = useState('');

  const [productDetails, setProductDetails] = useState(null);
  const [isLoadingProduct, setIsLoadingProduct] = useState(false);

  useEffect(() => {
    getCustomerIdFromLocalStorage();
  }, []);

  const getCustomerIdFromLocalStorage = async () => {
    try {
      const customerId = await AsyncStorage.getItem('customerId');
      const salonId = await AsyncStorage.getItem('salonId');
      if (customerId && salonId) {
        setCustomerId(customerId);
        setSalonId(salonId);
      }
    } catch (error) {
      console.error('Error retrieving from AsyncStorage:', error);
    }
  };

  const handleDeleteProduct = async () => {
    setIsLoading(true);
    try {
      await deleteProduct({
        customerId,
        salonId,
        inventoryId: product?.inventoryId,
        productId: product?.productId,
        productStatus: 'inActive'
      });

      Toast.show({
        text1: 'Product deleted successfully',
        type: 'success',
        position: 'top',
        visibilityTime: 3000,
      });

      // Call the onDelete callback if it exists
      if (params.onDelete) {
        params.onDelete();
      }

      setDeleteModalVisible(false);
      navigation.goBack();
    } catch (error) {
      console.error('Error deleting product:', error);
      Toast.show({
        text1: 'Failed to delete product',
        type: 'error',
        position: 'top',
        visibilityTime: 3000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // const fetchProductCategories = async () => {
  //   setIsLoadingProductCategories(true);
  //   try {
  //     const response = await getProductCategoryList(customerId, salonId);
  //     if (response?.data) {
  //       const formattedCategories = response.data
  //         .filter(category => category.productCategoryStatus === 'active')
  //         .map(category => ({
  //           categoryId: category.productCategoryId,
  //           categoryName: category.productCategoryName.charAt(0).toUpperCase() + 
  //             category.productCategoryName.slice(1).toLowerCase(),
  //           createdAt: category.createdAt || Date.now()
  //         }))
  //         .sort((a, b) => b.createdAt - a.createdAt);
  //       setProductCategories(formattedCategories);
  //     }
  //   } catch (error) {
  //     console.error('Error fetching product categories:', error);
  //   } finally {
  //     setIsLoadingProductCategories(false);
  //   }
  // };

  useEffect(() => {
    const fetchProductCategories = async () => {
      setIsLoadingProductCategories(true);
      try {
        const response = await getProductCategoryList(customerId, salonId);
        console.log('Product Details:', product); // Add this log to see product data

        if (response?.data) {
          const formattedCategories = response.data
            .filter(category => category.productCategoryStatus === 'active')
            .map(category => ({
              categoryId: category.productCategoryId,
              categoryName: category.productCategoryName.charAt(0).toUpperCase() +
                category.productCategoryName.slice(1).toLowerCase(),
              createdAt: category.createdAt || Date.now()
            }));
          setProductCategories(formattedCategories);

          // Find and set the current product's category
          const currentCategory = formattedCategories.find(
            cat => cat.categoryId === product?.categoryId
          );
          if (currentCategory) {
            setSelectedProductCategory(currentCategory);
          }
        }
      } catch (error) {
        console.error('Error fetching product categories:', error);
      } finally {
        setIsLoadingProductCategories(false);
      }
    };

    if (customerId && salonId) {
      fetchProductCategories();
    }
  }, [customerId, salonId, product?.categoryId]);

  // useEffect(() => {
  //   if (customerId && salonId) {
  //     fetchProductCategories();
  //   }
  // }, [customerId, salonId]);

  useEffect(() => {
    const fetchProductDetails = async () => {
      if (!customerId || !salonId || !product?.productId) return;

      setIsLoadingProduct(true);
      try {
        const response = await getSingleProduct(customerId, salonId, product.productId);
        console.log('🔍 Single Product API Response:', {
          fullResponse: response,
          productData: response?.data,
          details: {
            productName: response?.data?.productName,
            brand: response?.data?.brand,
            price: response?.data?.price,
            stock: response?.data?.stockDetails?.stockQuantity,
            category: response?.data?.productCategoryId,
            sku: response?.data?.sku,
            status: response?.data?.productStatus,
            createdAt: response?.data?.createdAt,
          }
        });

        if (response?.data) {
          setProductDetails(response.data);
          setUpdateFormData({
            name: response.data.productName || '-',
            brand: response.data.brand?.brandName || '-',
            price: response.data.price?.toString() || '-',
            stock: response.data.stockDetails?.stockQuantity?.toString() || '',
            category: response.data.productCategoryId || '',
          });
        }
      } catch (error) {
        console.error('❌ Error fetching product details:', error?.response?.data || error.message);
        Toast.show({
          text1: 'Failed to fetch product details',
          type: 'error',
          position: 'top',
          visibilityTime: 3000,
        });
      } finally {
        setIsLoadingProduct(false);
      }
    };

    if (customerId && salonId && product?.productId) {
      fetchProductDetails();
    }
  }, [customerId, salonId, product?.productId]);

  const handleProductCategorySelect = (item) => {
    setSelectedProductCategory(item);
    setUpdateFormData(prev => ({
      ...prev,
      category: item.categoryId
    }));
  };

  const handleAddCategory = async () => {
    if (!productCategoryName.trim()) {
      setProductCategoryNameError('This field is required');
      return;
    }

    try {
      const response = await createProductCategory({
        customerId: customerId,
        salonId: salonId,
        productCategoryName: productCategoryName.trim(),
        productCategoryStatus: "active"
      });

      if (response?.data) {
        Toast.show({
          text1: 'Category added successfully',
          type: 'success',
          position: 'top',
          visibilityTime: 3000,
        });
        setProductCategoryName('');
        setIsAddProductCategoryModalVisible(false);
        fetchProductCategories();
      }
    } catch (error) {
      Toast.show({
        text1: 'Failed to add category',
        type: 'error',
        position: 'top',
        visibilityTime: 3000,
      });
    }
  };

  const handleUpdateProduct = async () => {
    try {
      const payload = {
        customerId,
        salonId,
        inventoryId: product?.inventoryId,
        productId: product?.productId,
        productName: updateFormData.name,
        brand: updateFormData.brand,
        price: parseFloat(updateFormData.price),
        stockLevel: parseInt(updateFormData.stock),
        categoryId: selectedProductCategory?.categoryId || product?.categoryId,
        productStatus: 'active'
      };

      console.log('🔄 Updating Product - Payload:', {
        ...payload,
        currentCategory: selectedProductCategory?.categoryName || product?.categoryName
      });

      const response = await updateProduct(payload);

      console.log('✅ Product Update Response:', {
        success: true,
        updatedData: response?.data,
        details: {
          name: response?.data?.productName,
          brand: response?.data?.brand,
          price: response?.data?.price,
          stock: response?.data?.stockLevel,
          category: response?.data?.categoryId
        }
      });

      if (response?.data) {
        Toast.show({
          text1: 'Product updated successfully',
          type: 'success',
          position: 'top',
          visibilityTime: 3000,
        });

        if (params.onUpdate) {
          params.onUpdate();
        }

        setUpdateModalVisible(false);
        navigation.goBack();
      }
    } catch (error) {
      console.error('❌ Error updating product:', error?.response?.data || error.message);
      Toast.show({
        text1: 'Failed to update product',
        type: 'error',
        position: 'top',
        visibilityTime: 3000,
      });
    }
  };

  const getCustomerList = async (customerId: string, salonId: string) => {
    try {
      setCustomerList([]);
      const response = await getAllClientList(customerId, salonId, '');
      if (response && response.data && response.data.length > 0) {
        setCustomerList(response.data);
      }
    } catch (error) {
      console.error('Error fetching customer list:', error);
    }
  };

  const getEmployeeList = async (customerId: string, salonId: string) => {
    try {
      setEmployeeList([]);
      const response = await getAllEmployeeList(customerId, salonId);
      const employeeLists = response.data.filter(
        (d: any) => d.employeeStatus === 'active',
      );
      if (employeeLists.length > 0) {
        setEmployeeList(employeeLists);
      }
    } catch (error) {
      console.error('Error fetching employee list:', error);
    }
  };

  // Add this useEffect
  useEffect(() => {
    if (customerId && salonId) {
      if (selectedTab === 'Customer') {
        getCustomerList(customerId, salonId);
      } else {
        getEmployeeList(customerId, salonId);
      }
    }
  }, [selectedTab, customerId, salonId]);


  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#E194D3', '#273186']}
        start={{ x: 0.65, y: 0.95 }}
        end={{ x: 0.41, y: 0.01 }}
        locations={[0, 1]}
        style={styles.headerGradient}
      >
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}>
            <Image
              source={require('../../assets/Icons/arrowleft.png')}
              style={{
                height: responsiveHeight(4.2),
                width: responsiveWidth(9),
              }}
            />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>{product?.productName}</Text>
            <Text style={styles.headerSubtitle}>
              {productCategories.find(cat => cat.categoryId === product?.categoryId)?.categoryName || 'N/A'}
            </Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={() => setUpdateModalVisible(true)}
              style={styles.headerButton}
            >
              <Image
                source={require('../../assets/Icons/commonEdit.png')}
                style={{
                  height: 24,
                  width: 24,
                  tintColor: '#fff'
                }}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setDeleteModalVisible(true)}
              style={[styles.headerButton, { marginLeft: responsiveWidth(4) }]}
            >
              <Image
                source={require('../../assets/Icons/commonDelete.png')}
                style={{
                  height: 24,
                  width: 24,
                  tintColor: '#fff'
                }}
              />
            </TouchableOpacity>
            <Modal
              isVisible={isDeleteModalVisible}
              useNativeDriver={true}
              hideModalContentWhileAnimating={true}
              onBackdropPress={() => setDeleteModalVisible(false)}
              backdropOpacity={0.3}
              style={{ margin: 20 }}
            >
              <View style={styles.deleteModalContainer}>
                <Text style={styles.deleteModalText}>
                  Are you sure you want to delete this product?
                </Text>
                <View style={styles.deleteModalButtons}>
                  <TouchableOpacity
                    style={[styles.deleteModalButton, styles.cancelButton]}
                    onPress={() => setDeleteModalVisible(false)}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.deleteModalButton, styles.yesBtn]}
                    onPress={handleDeleteProduct}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <Text style={styles.deleteButtonText}>Delete</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            </Modal>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.cardContainer}>
        <View style={styles.cardRow}>
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>Current Stock</Text>
              <Text style={styles.cardValue}>
                {/* {product?.stock || 0} */}
                {productDetails?.stockLevel || product?.stock || 0}
              </Text>
            </View>
          </View>
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>Price</Text>
              <Text style={styles.cardValue}>₹ {productDetails?.price || product?.price || 0}
                {/* {product?.price || 0} */}
              </Text>
            </View>
          </View>
        </View>
        <View style={styles.cardRow}>
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>Brand</Text>
              <Text style={styles.cardValue}>
                {/* {product?.brand || 'N/A'} */}
                {productDetails?.brand || product?.brand || '-'}
              </Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'Customer' && styles.activeTab]}
          onPress={() => setSelectedTab('Customer')}>
          <Text style={[styles.tabText, selectedTab === 'Customer' && styles.activeTabText]}>
            Customer
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'Employees' && styles.activeTab]}
          onPress={() => setSelectedTab('Employees')}>
          <Text style={[styles.tabText, selectedTab === 'Employees' && styles.activeTabText]}>
            Employees
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={selectedTab === 'Customer' ? (customerList || []) : (employeeList || [])}
        keyExtractor={(item, index) => {
          if (!item) return `empty-${index}`;
          if (selectedTab === 'Customer' && (item as CustomerItem).clientId) {
            return `${(item as CustomerItem).clientId}-${index}`;
          }
          if (selectedTab === 'Employees' && (item as EmployeeItem).employeeId) {
            return `${(item as EmployeeItem).employeeId}-${index}`;
          }
          return `${index}`;
        }}
        renderItem={({ item }: { item: CustomerItem | EmployeeItem }) => {
          if (!item) return null;

          const getAvatarSource = () => {
            const gender = selectedTab === 'Customer' ? (item as CustomerItem)?.clientGender : (item as EmployeeItem)?.employeeGender;
            if (gender?.toLowerCase() === 'male') {
              return require('../../assets/Icons/maleAvatar.png');
            } else if (gender?.toLowerCase() === 'female') {
              return require('../../assets/Icons/femaleAvatar.png');
            }
            return require('../../assets/Icons/userAvatar.png');
          };

          return (
            <TouchableOpacity style={styles.listItem}>
              <View style={styles.avatarContainer}>
                <Image
                  source={getAvatarSource()}
                  style={styles.avatar}
                />
              </View>
              <View style={styles.listItemContent}>
                <Text style={styles.listItemName}>
                  {selectedTab === 'Customer'
                    ? (((item as CustomerItem)?.clientName || (item as CustomerItem)?.name || 'Unknown Customer').charAt(0).toUpperCase() +
                      ((item as CustomerItem)?.clientName || (item as CustomerItem)?.name || 'Unknown Customer').slice(1))
                    : (((item as EmployeeItem)?.employeeName || (item as EmployeeItem)?.name || 'Unknown Employee').charAt(0).toUpperCase() +
                      ((item as EmployeeItem)?.employeeName || (item as EmployeeItem)?.name || 'Unknown Employee').slice(1))}
                </Text>
                <Text style={styles.listItemSubtext}>
                  {selectedTab === 'Customer' ? 'Last visit: Today' : 'Active'}
                </Text>
              </View>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            {isLoadingList ? (
              <View style={styles.loaderContainer}>
                <ActivityIndicator size="large" color="#7D3C98" />
                <Text style={styles.loadingText}>
                  Loading {selectedTab === 'Customer' ? 'customers' : 'employees'}...
                </Text>
              </View>
            ) : (
              <Text style={styles.emptyText}>
                No {selectedTab === 'Customer' ? 'customers' : 'employees'} found
              </Text>
            )}
          </View>
        )}
        style={styles.list}
      />

      {/* Delete Modal */}

      {/* Update Modal */}
      {/* Add your update modal here similar to SingleService.tsx */}

      <Modal
        isVisible={isUpdateModalVisible}
        animationIn="slideInUp"
        animationOut="slideOutDown"
        onBackdropPress={() => setUpdateModalVisible(false)}
        useNativeDriver={true}
        hideModalContentWhileAnimating={true}
        style={{ margin: 0, justifyContent: 'flex-end' }}
      >
        <View style={styles.container2}>
          <LinearGradient
            colors={['#E194D3', '#273186']}
            start={{ x: 0.65, y: 0.95 }}
            end={{ x: 0.41, y: 0.01 }}
            locations={[0, 1]}
            style={styles.modalHeader}
          >
            <Text style={styles.modalHeaderText}>Update Product</Text>
          </LinearGradient>

          <View style={styles.AddServiceBox}>
            {/* <TextInput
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
              placeholder="Product name"
              // value={updateFormData.name}
              value={product?.productName || updateFormData.name}
              onChangeText={(text) => setUpdateFormData({ ...updateFormData, name: text })}
            />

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
              }}
              placeholder="Brand"
              value={product?.brand || updateFormData.brand}
              onChangeText={(text) => setUpdateFormData({ ...updateFormData, brand: text })}
            />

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
              }}
              placeholder="Price"
              keyboardType="numeric"
              value={product?.price?.toString() || updateFormData.price}
              onChangeText={(text) => setUpdateFormData({ ...updateFormData, price: text })}
            />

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
              }}
              placeholder="Stock"
              keyboardType="numeric"
              vvalue={product?.stockLevel?.toString() || updateFormData.stock}
              onChangeText={(text) => setUpdateFormData({ ...updateFormData, stock: text })}
            /> */}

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
              placeholder="Product name"
              value={updateFormData.name}
              onChangeText={(text) => setUpdateFormData({ ...updateFormData, name: text })}
            />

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
              }}
              placeholder="Brand"
              value={updateFormData.brand}
              onChangeText={(text) => setUpdateFormData({ ...updateFormData, brand: text })}
            />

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
              }}
              placeholder="Price"
              keyboardType="numeric"
              value={updateFormData.price}
              onChangeText={(text) => setUpdateFormData({ ...updateFormData, price: text })}
            />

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
              }}
              placeholder="Stock"
              keyboardType="numeric"
              value={updateFormData.stock}
              onChangeText={(text) => setUpdateFormData({ ...updateFormData, stock: text })}
            />

            <TouchableOpacity
              style={{
                backgroundColor: '#f5f5f5',
                borderRadius: responsiveWidth(3),
                paddingHorizontal: responsiveWidth(4),
                height: responsiveHeight(6),
                marginBottom: responsiveHeight(2),
                justifyContent: 'center',
                flexDirection: 'row',  // Add this
                alignItems: 'center',  // Add this
              }}
              onPress={() => setShowProductCategoryDropdown(!showProductCategoryDropdown)}
            >
              <Text style={{ color: '#000', fontSize: responsiveFontSize(1.8), flex: 1 }}>
                {selectedProductCategory?.categoryName || product?.categoryName || 'Select Category'}
              </Text>
              <Icon 
                name={showProductCategoryDropdown ? 'keyboard-arrow-up' : 'keyboard-arrow-down'} 
                size={24} 
                color="#6643b5" 
              />
            </TouchableOpacity>

            {showProductCategoryDropdown && (
              <View style={{
                backgroundColor: '#fff',
                borderRadius: responsiveWidth(3),
                marginBottom: responsiveHeight(2),
                maxHeight: responsiveHeight(20),
                borderWidth: 1,
                borderColor: '#f0f0f0',
              }}>
                <ScrollView>
                  {productCategories.map((category) => (
                    <TouchableOpacity
                      key={category.categoryId}
                      style={{
                        padding: responsiveWidth(4),
                        borderBottomWidth: 1,
                        borderBottomColor: '#f0f0f0',
                      }}
                      onPress={() => {
                        handleProductCategorySelect(category);
                        setShowProductCategoryDropdown(false);
                      }}
                    >
                      <Text style={{ color: '#000', fontSize: responsiveFontSize(1.8) }}>
                        {category.categoryName}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}


            <View style={styles.btnFlex}>
              <TouchableOpacity
                style={styles.CancalBtn}
                onPress={() => setUpdateModalVisible(false)}
              >
                <Text style={styles.CancalText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.UpdateBtn}
                onPress={handleUpdateProduct}
              >
                <LinearGradient
                  colors={['#E194D3', '#273186']}
                  start={{ x: 0.65, y: 0.95 }}
                  end={{ x: 0.41, y: 0.01 }}
                  locations={[0, 1]}
                  style={styles.updateBtnGradient}
                >
                  <Text style={styles.UpdateText}>Update</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  headerGradient: {
    paddingTop: responsiveHeight(4),
    paddingBottom: responsiveHeight(2),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(4),
  },
  backButton: {
    padding: responsiveWidth(2),
  },
  headerContent: {
    flex: 1,
    marginLeft: responsiveWidth(2),
  },
  headerTitle: {
    color: '#fff',
    fontSize: responsiveFontSize(2.2),
    fontWeight: '700',
  },
  headerSubtitle: {
    color: '#fff',
    fontSize: responsiveFontSize(1.8),
    opacity: 0.8,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    padding: responsiveWidth(2),
  },
  cardContainer: {
    padding: responsiveWidth(4),
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: responsiveHeight(2),
  },
  card: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: responsiveWidth(3),
    marginHorizontal: responsiveWidth(1),
    padding: responsiveWidth(4),
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardContent: {
    alignItems: 'center',
  },
  cardLabel: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
    marginBottom: responsiveHeight(1),
  },
  cardValue: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: '700',
    color: '#273186',
  },
  deleteModalContainer: {
    backgroundColor: '#fff',
    borderRadius: responsiveWidth(4),
    padding: responsiveWidth(6),
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteModalText: {
    fontSize: responsiveFontSize(2),
    color: '#2D2D2D',
    textAlign: 'center',
    marginBottom: responsiveHeight(3),
    fontWeight: '600',
  },
  deleteModalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: responsiveHeight(2),
  },
  deleteModalButton: {
    flex: 1,
    height: responsiveHeight(5.5),
    borderRadius: responsiveWidth(2),
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: responsiveWidth(1.5),
  },
  cancelButton: {
    backgroundColor: '#F2F2F2',
  },
  yesBtn: {
    backgroundColor: '#E194D3',
  },
  cancelButtonText: {
    color: '#888282',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '700',
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '700',
  },
  avatarContainer: {
    width: responsiveWidth(12),
    height: responsiveWidth(12),
    borderRadius: responsiveWidth(6),
    backgroundColor: '#F4F6F8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: responsiveWidth(8),
    height: responsiveWidth(8),
  },
  list: {
    flex: 1,
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: responsiveHeight(2),

  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: responsiveWidth(4),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    marginBottom: responsiveHeight(1),
  },
  listItemContent: {
    flex: 1,
    marginLeft: responsiveWidth(3),
  },
  listItemName: {
    fontSize: responsiveFontSize(1.6),
    fontWeight: '500',
    color: '#2D2D2D',
  },
  listItemSubtext: {
    fontSize: responsiveFontSize(1.4),
    color: '#666',
    marginTop: 2,
  },
  loaderContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: responsiveHeight(4),
  },
  loadingText: {
    marginTop: responsiveHeight(2),
    fontSize: responsiveFontSize(1.8),
    color: '#666',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: responsiveWidth(4),
    borderRadius: 12,
    padding: 4,
    marginBottom: responsiveHeight(2),
  },
  tab: {
    flex: 1,
    paddingVertical: responsiveHeight(1.5),
    alignItems: 'center',
    borderRadius: 10,
  },
  activeTab: {
    backgroundColor: '#E194D3',
  },
  tabText: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#fff',
    fontWeight: '600',
  },

  container2: {
    backgroundColor: '#fff',
    borderTopLeftRadius: responsiveWidth(4),
    borderTopRightRadius: responsiveWidth(4),
    overflow: 'hidden',
    maxHeight: responsiveHeight(85),
    width: '100%',
  },
  modalHeader: {
    paddingVertical: responsiveHeight(2),
    borderTopLeftRadius: responsiveWidth(4),
    borderTopRightRadius: responsiveWidth(4),
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalHeaderText: {
    color: '#fff',
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
  },
  updateBtnGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  CancalBtn: {
    width: responsiveWidth(35),
    height: responsiveHeight(5),
    backgroundColor: '#fff',
    borderRadius: responsiveWidth(2),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  UpdateBtn: {
    width: responsiveWidth(35),
    height: responsiveHeight(5),
    borderRadius: responsiveWidth(2),
    overflow: 'hidden',
  },
  CancalText: {
    color: '#888282',
    fontSize: responsiveFontSize(1.9),
    fontWeight: '800',
    textAlign: 'center',
  },
  UpdateText: {
    color: 'white',
    fontSize: responsiveFontSize(1.9),
    fontWeight: '800',
    textAlign: 'center',
  },
  btnFlex: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: responsiveWidth(2),
    paddingVertical: responsiveHeight(1.5),
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    backgroundColor: '#fff',
    marginTop: responsiveHeight(1),
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: responsiveHeight(10),
  },
  emptyText: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
    textAlign: 'center',
  },
  AddServiceBox: {
    backgroundColor: '#fff',
    padding: responsiveWidth(3),
    paddingBottom: 0,
  },
  deleteBtn: {
    backgroundColor: '#FF4444',
  },
});

export default SingleProduct;
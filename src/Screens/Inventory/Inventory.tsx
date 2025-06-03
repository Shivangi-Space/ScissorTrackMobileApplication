import React, { useCallback, useContext, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Image,
  KeyboardAvoidingView,
  ActivityIndicator,
  RefreshControl
} from 'react-native';
import { responsiveHeight, responsiveWidth, responsiveFontSize } from 'react-native-responsive-dimensions';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import Modal from 'react-native-modal';
import Toast from 'react-native-toast-message';
import { Dropdown } from 'react-native-element-dropdown';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthContext } from '../Context/authContext';
import { useInitialData } from '../useInitialData';
import axios from 'axios';
import { createProduct, createBrand, getAllBrand, getProductCategoryList, createProductCategory, getAllProducts } from '../../Store/Api';
import { useNavigation } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import ProductDetails from '../ParticularProductFolder/ProductDetails';

const Inventory = () => {
  const navigation = useNavigation();
  const [selectedCategory, setSelectedCategory] = useState('All');
  // Add state for search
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
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [showBrandDropdown, setShowBrandDropdown] = useState(false);
  const [isLoadingBrands, setIsLoadingBrands] = useState(false);

  const [productCategories, setProductCategories] = useState([]);
  const [selectedProductCategory, setSelectedProductCategory] = useState(null);
  const [showProductCategoryDropdown, setShowProductCategoryDropdown] = useState(false);
  const [isLoadingProductCategories, setIsLoadingProductCategories] = useState(false);
  const [isAddProductCategoryModalVisible, setIsAddProductCategoryModalVisible] = useState(false);
  const [productCategoryName, setProductCategoryName] = useState('');
  const [productCategoryNameError, setProductCategoryNameError] = useState('');
  const handleInputChange = (field: string, value: string) => {
    setProductFormData(prev => ({
      ...prev,
      [field]: value
    }));
    // Clear error for the field being typed in
    setFormErrors(prev => ({
      ...prev,
      [field]: ''
    }));
  };

  const [formErrors, setFormErrors] = useState({
    name: '',
    brand: '',
    price: '',
    stock: '',
    category: ''
  });
<<<<<<< HEAD
  
=======

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0

  const [searchText, setSearchText] = useState('');
  const [filteredProducts, setFilteredProducts] = useState([]);

  const [productsList, setProductsList] = useState([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);
  const [productsError, setProductsError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const resetProductForm = () => {
    setProductFormData({
      name: '',
      brand: '',
      price: '',
      stock: '',
      category: '',
    });
    setSelectedBrand(null);
    setSelectedProductCategory(null);
  };

  // Update the search handler
  const handleSearch = (text: string) => {
    setSearchText(text);
<<<<<<< HEAD
  
    const searchTerm = text.trim().toLowerCase();
  
=======

    const searchTerm = text.trim().toLowerCase();

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
    if (!searchTerm) {
      // If search is cleared, show all active products
      const filtered = productsList.filter((product: any) =>
        product.productStatus === 'active'
      );
      setFilteredProducts(filtered);
      return;
    }
<<<<<<< HEAD
  
=======

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
    const filtered = productsList.filter((product: any) =>
      product.productStatus === 'active' &&
      (
        product.productName?.toLowerCase().includes(searchTerm) ||
        product.sku?.toLowerCase().includes(searchTerm)
      )
    );
<<<<<<< HEAD
  
    setFilteredProducts(filtered);
  };
  
=======

    setFilteredProducts(filtered);
  };

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0


  const resetBrandForm = () => {
    setBrandName('');
    setBrandNameError('');
  };

  const resetProductCategoryForm = () => {
    setProductCategoryName('');
    setProductCategoryNameError('');
  };

  const [productFormData, setProductFormData] = useState({
    name: '',
    brand: '',
    price: '',
    stock: '',
    sku: '',
    category: '',
  });

<<<<<<< HEAD
    // Add this useEffect to fetch categories when component mounts
    useEffect(() => {
      if (customerIds && salonId) {
        fetchProductCategories();
      }
    }, [customerIds, salonId]);

     // Add focus effect to refresh inventory and reset search
=======
  // Add this useEffect to fetch categories when component mounts
  useEffect(() => {
    if (customerIds && salonId) {
      fetchProductCategories();
    }
  }, [customerIds, salonId]);

  // Add focus effect to refresh inventory and reset search
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      if (customerIds && salonId) {
        // Reset search state
        setSearchText('');
        // Fetch fresh data
        fetchProducts();
        fetchBrands();
        fetchProductCategories();
      }
    });

    return unsubscribe;
  }, [navigation, customerIds, salonId]);


  // const handleProductPress = (product) => {
  //   navigation.navigate('SingleProduct', {
  //     product,
  //     productCategory: productCategories.find(
  //       cat => cat.categoryId === product.productCategoryId
  //     ),
  //     onDelete: () => {
  //       fetchProducts();
  //     }
  //   });
  // };
  const handleProductPress = (product) => {
    console.log('Pressed Product:', product); // <- Add this log
    const fullProduct = {
      ...product,
      inventoryId: product.inventoryId, // current "productId" is actually inventoryId
      productId: product.productId           // get actual productId from createProduct response
    };
    console.log('full product: ', fullProduct);
<<<<<<< HEAD
  
=======

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
    navigation.navigate('SingleProduct', {
      product: fullProduct,
      productCategory: productCategories.find(
        cat => cat.categoryId === product.productCategoryId
      ),
      onDelete: () => {
        fetchProducts();
      }
    });
  };
<<<<<<< HEAD
  
  const StringReduce = ({ text, maxLength = 20 }: { text: string; maxLength?: number }) => {
    if (!text) return null;
    
    const reducedText = text.length > maxLength 
      ? `${text.substring(0, maxLength)}...` 
      : text;
      
=======

  const StringReduce = ({ text, maxLength = 20 }: { text: string; maxLength?: number }) => {
    if (!text) return null;

    const reducedText = text.length > maxLength
      ? `${text.substring(0, maxLength)}...`
      : text;

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
    return reducedText;
  };


  const categories = ['All', 'Hair Care', 'Color', 'Styling', 'Tools', 'Treatment'];

  useEffect(() => {
    setFilteredProducts(productsList);
  }, [productsList]);

  const fetchProducts = async () => {
    setIsLoadingProducts(true);
    setProductsError(null);
    try {
      const selectedCategoryObj = productCategories.find(cat => cat.categoryName === selectedCategory);
      const response = await getAllProducts(
        customerIds,
        salonId,
        selectedCategory === 'All' ? 'all' : selectedCategoryObj?.categoryId
      );
<<<<<<< HEAD
  
=======

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
      if (response?.data) {
        console.log('List: ', response?.data);
        const activeProducts = response.data.filter(product => product.productStatus === 'active');
        // setProductsList(response.data);
        setProductsList(activeProducts);
        setFilteredProducts(activeProducts); // Initialize both
<<<<<<< HEAD
      } 
=======
      }
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
      else {
        setProductsList([]);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      setProductsError('Failed to fetch products');
      // Toast.show({
      //   text1: 'Failed to fetch products',
      //   type: 'error',
      //   position: 'top',
      // });
    } finally {
      setIsLoadingProducts(false);
    }
  };

  // const fetchProducts = async () => {
  //   setIsLoadingProducts(true);
  //   setProductsError(null);
  //   try {
  //     const selectedCategoryObj = productCategories.find(cat => cat.categoryName === selectedCategory);
  //     const response = await getAllProducts(
  //       customerIds,
  //       salonId,
  //       selectedCategory === 'All' ? 'all' : selectedCategoryObj?.categoryId
  //     );
<<<<<<< HEAD
  
=======

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
  //     if (response?.data) {
  //       console.log('List: ', response?.data);
  //       // Filter out inactive products
  //       const activeProducts = response.data.filter(product => product.productStatus === 'active');
  //       setProductsList(activeProducts);
  //     } 
  //     else {
  //       setProductsList([]);
  //     }
  //   } catch (error) {
  //     console.error('Error fetching products:', error);
  //     setProductsError('Failed to fetch products');
  //   } finally {
  //     setIsLoadingProducts(false);
  //   }
  // };
<<<<<<< HEAD
  
=======

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
  useEffect(() => {
    if (customerIds && salonId) {
      fetchProducts();
    }
  }, [customerIds, salonId, selectedCategory]);

<<<<<<< HEAD
=======
  // const fetchProductCategories = async () => {
  //   setIsLoadingProductCategories(true);
  //   try {
  //     const response = await getProductCategoryList(customerIds, salonId);
  //     console.log('Product Categories Response:', response);

  //     if (response?.data) {
  //       const formattedCategories = response.data
  //         // Remove the filter to show all categories
  //         .map(category => ({
  //           categoryId: category.productCategoryId,
  //           categoryName: category.productCategoryName.charAt(0).toUpperCase() +
  //             category.productCategoryName.slice(1).toLowerCase(),
  //           productCategoryStatus: category.productCategoryStatus // Keep the status in the formatted data
  //         }));
  //       setProductCategories(formattedCategories);
  //     }
  //   } catch (error) {
  //     console.error('Error fetching categories:', error);
  //     // Toast.show({
  //     //   text1: 'Failed to fetch categories',
  //     //   type: 'error',
  //     //   position: 'top',
  //     //   visibilityTime: 3000,
  //     // });
  //   } finally {
  //     setIsLoadingProductCategories(false);
  //   }
  // };

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
  const fetchProductCategories = async () => {
    setIsLoadingProductCategories(true);
    try {
      const response = await getProductCategoryList(customerIds, salonId);
      console.log('Product Categories Response:', response);
<<<<<<< HEAD
      
      if (response?.data) {
        const formattedCategories = response.data
          // Remove the filter to show all categories
          .map(category => ({
            categoryId: category.productCategoryId,
            categoryName: category.productCategoryName.charAt(0).toUpperCase() +
              category.productCategoryName.slice(1).toLowerCase(),
            productCategoryStatus: category.productCategoryStatus // Keep the status in the formatted data
          }));
        setProductCategories(formattedCategories);
=======

      if (response?.data && response.data.length > 0) {
        console.log('✅ API returned categories:', response.data);
        const activeCategories = response.data
          .filter(category => category.productCategoryStatus === 'active') // only active
          // .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) // newest first
          .map(category => ({
            ...category,
            // productCategoryName: category.productCategoryName.charAt(0).toUpperCase() +
            //   category.productCategoryName.slice(1).toLowerCase(),
            categoryId: category.productCategoryId, // 👈 map it here!
    categoryName: category.productCategoryName.charAt(0).toUpperCase() +
      category.productCategoryName.slice(1).toLowerCase(),
          }));

          console.log('✅ Active product categories:', activeCategories);

        if (activeCategories.length === 0) {
          console.warn('⚠️ No active product categories found.');
        }

        setProductCategories(activeCategories);
      } else {
        console.warn('🚨 No categories found in API response.');
        setProductCategories([]);
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      // Toast.show({
      //   text1: 'Failed to fetch categories',
      //   type: 'error',
      //   position: 'top',
      //   visibilityTime: 3000,
      // });
    } finally {
      setIsLoadingProductCategories(false);
    }
  };

<<<<<<< HEAD
  const fetchBrands = async () => {
  setIsLoadingBrands(true);
  try {
    const response = await getAllBrand(customerIds, salonId);
    console.log('Brands Response:', response);
    
    if (response?.data) {  // Access the first data property
      const formattedBrands = response.data
        .filter(brand => brand.brandStatus === 'active')
        .map(brand => ({
          brandId: brand.brandId,
          brandName: brand.brandName.charAt(0).toUpperCase() +
            brand.brandName.slice(1).toLowerCase(),
          createdAt: brand.dateCreated || Date.now()
        }))
        .sort((a, b) => b.createdAt - a.createdAt);
        // If no brands, add an unselectable placeholder item
if (formattedBrands.length === 0) {
  formattedBrands.push({
    brandId: 'no_brands',
    brandName: 'No brand found',
    disabled: true
  });
}
setBrands(formattedBrands);
      console.log('Formatted Brands:', formattedBrands);
      setBrands(formattedBrands);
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
=======

  const fetchBrands = async () => {
    setIsLoadingBrands(true);
    try {
      const response = await getAllBrand(customerIds, salonId);
      console.log('Brands Response:', response);

      if (response?.data) {  // Access the first data property
        const formattedBrands = response.data
          .filter(brand => brand.brandStatus === 'active')
          .map(brand => ({
            brandId: brand.brandId,
            brandName: brand.brandName.charAt(0).toUpperCase() +
              brand.brandName.slice(1).toLowerCase(),
            createdAt: brand.dateCreated || Date.now()
          }))
          .sort((a, b) => b.createdAt - a.createdAt);
        // If no brands, add an unselectable placeholder item
        if (formattedBrands.length === 0) {
          formattedBrands.push({
            brandId: 'no_brands',
            brandName: 'No brand found',
            disabled: true
          });
        }
        setBrands(formattedBrands);
        console.log('Formatted Brands:', formattedBrands);
        setBrands(formattedBrands);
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
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0

  const handleBrandSelect = (item) => {
    setSelectedBrand(item);
    setProductFormData(prev => ({
      ...prev,
      brand: item.brandId
    }));
  };



  // Add useEffect to fetch brands when component mounts
  useEffect(() => {
    if (customerIds && salonId) {
      fetchBrands();
    }
  }, [customerIds, salonId]);

  const toggleAddProductModal = () => {
    setIsModalVisible(!isModalVisible);
    if (isModalVisible) { // If closing the modal
      resetProductForm();
      setFormErrors({
        name: '',
        brand: '',
        price: '',
        stock: '',
        // sku: '',
        category: ''
      });
    }
  };



  const toggleAddBrand = () => {
    setIsAddBrandModalVisible(!isAddBrandModalVisible);
    if (isAddBrandModalVisible) { // If closing the modal
      resetBrandForm();
    }
  };

  // const handleAddCategory = async () => {
  //   if (!productCategoryName.trim()) {
  //     setProductCategoryNameError('This field is required');
  //     return;
  //   }
<<<<<<< HEAD
  
=======

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
  //   try {
  //     // Simulated category addition
  //     const newCategory = {
  //       categoryId: Date.now().toString(),
  //       categoryName: productCategoryName.trim(),
  //       productCategoryStatus: 'active'
  //     };
<<<<<<< HEAD
      
=======

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
  //     setProductCategories([...productCategories, newCategory]);
  //     Toast.show({
  //       text1: 'Category added successfully',
  //       type: 'success',
  //       position: 'top',
  //       visibilityTime: 3000,
  //     });
  //     resetProductCategoryForm();
  //     setIsAddProductCategoryModalVisible(false);
  //   } catch (error) {
  //     console.error('Error adding category:', error);
  //     Toast.show({
  //       text1: 'Failed to add category',
  //       type: 'error',
  //       position: 'top',
  //       visibilityTime: 3000,
  //     });
  //   }
  // };

<<<<<<< HEAD
  
=======

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
  const handleAddCategory = async () => {
    if (!productCategoryName.trim()) {
      setProductCategoryNameError('This field is required');
      return;
    }
<<<<<<< HEAD
  
=======

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
    try {
      // Simulated category addition
      const newCategory = {
        categoryId: Date.now().toString(),
        categoryName: productCategoryName.trim(),
        productCategoryStatus: 'active'
      };
<<<<<<< HEAD
      
=======

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
      setProductCategories([...productCategories, newCategory]);
      Toast.show({
        text1: 'Category added successfully',
        type: 'success',
        position: 'top',
        visibilityTime: 3000,
      });
      resetProductCategoryForm();
      setIsAddProductCategoryModalVisible(false);
    } catch (error) {
      console.error('Error adding category:', error);
      Toast.show({
        text1: 'Failed to add category',
        type: 'error',
        position: 'top',
        visibilityTime: 3000,
      });
    }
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
        brandStatus: "active"
      };

      console.log('Sending brand payload:', brandPayload);
      const response = await createBrand(brandPayload);
      console.log('Brand creation response:', response);

      if (response?.data) {
        Toast.show({
          text1: 'Brand added successfully',
          text1Style: { fontSize: 16 },
          type: 'success',
          position: 'top',
          visibilityTime: 3000,
        });
        resetBrandForm();
        setBrandName('');
        setIsAddBrandModalVisible(false);
        fetchBrands();
      }
    } catch (error: any) {
      console.error('Error adding brand details:', error);
<<<<<<< HEAD
      const errorMessage = error.response?.data?.message || 
                          'Failed to add brand. Please try again later.';
=======
      const errorMessage = error.response?.data?.message ||
        'Failed to add brand. Please try again later.';
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
      Toast.show({
        text1: errorMessage,
        text1Style: { fontSize: 14, color: 'red' },
        type: 'error',
        position: 'top',
        visibilityTime: 3000,
      });
    }
  };

<<<<<<< HEAD
=======
  const capitalizeFirstLetter = (str) => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
  };
  

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
  const handleProductCategorySelect = (item) => {
    console.log('Selected category:', item); // Add logging
    setSelectedProductCategory(item);
    setProductFormData(prev => ({
      ...prev,
      category: item.categoryId // Ensure we're setting the categoryId
    }));
  };

  const toggleAddProductCategory = () => {
    setIsAddProductCategoryModalVisible(!isAddProductCategoryModalVisible);
    if (isAddProductCategoryModalVisible) { // If closing the modal
      resetProductCategoryForm();
    }
  };

  const handleAddProduct = async () => {
    try {
      const errors = {
        name: !productFormData.name ? 'This field is required' : '',
        brand: !selectedBrand ? 'This field is required' : '',
        price: !productFormData.price ? 'This field is required' : '',
        stock: !productFormData.stock ? 'This field is required' : '',
        category: !selectedProductCategory ? 'This field is required' : ''
      };
<<<<<<< HEAD
  
=======

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
      setFormErrors(errors);
      if (Object.values(errors).some(error => error !== '')) {
        return;
      }

      setIsAdding(true);

      // const productPayload = {
      //   customerId: customerIds,
      //   salonId: salonId,
      //   productName: productFormData.name,
      //   brandId: selectedBrand.brandId,
      //   price: parseFloat(productFormData.price),
      //   productCategoryId: selectedProductCategory.categoryId,
      //   productStatus: 'active',
      //   // sku: `SKU${Date.now()}`,
      //   sku: productFormData.sku || '' ,
      //   stockDetails: {
      //     stockQuantity: parseInt(productFormData.stock)
      //   }
      // };
      const productPayload = {
        customerId: customerIds,
        salonId: salonId,
        productName: productFormData.name,
        brandId: selectedBrand.brandId,
        price: parseFloat(productFormData.price),
        productCategoryId: selectedProductCategory.categoryId,
        productStatus: 'active',
        sku: productFormData.sku && productFormData.sku.trim() !== '' ? productFormData.sku : `SKU${Date.now()}`, // <-- changed here
        stockDetails: {
          stockQuantity: parseInt(productFormData.stock)
        }
      };
<<<<<<< HEAD
      
=======

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0

      console.log('Creating product with payload:', productPayload);
      const response = await createProduct(productPayload);
      console.log('Product creation response:', response);

      if (response?.data) {
        Toast.show({
          text1: 'Product added successfully',
          type: 'success',
          position: 'top',
          visibilityTime: 3000,
        });
<<<<<<< HEAD
        
=======

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
        resetProductForm();
        setFormErrors({
          name: '',
          brand: '',
          price: '',
          stock: '',
          category: ''
        });
        setIsModalVisible(false);
        fetchProducts();
      } else {
        throw new Error(response?.message || 'Failed to add product');
      }
    } catch (error: any) {
      console.error('Error adding product:', error);
      Toast.show({
        text1: error?.response?.data?.message || error.message || 'Failed to add product',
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

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    if (customerIds && salonId) {
      await fetchProducts();
      await fetchBrands();
      await fetchProductCategories();
    }
    setRefreshing(false);
  }, [customerIds, salonId]);

  return (
    <View style={styles.container}>
      {/* <View style={styles.header}>
        <Text style={styles.title}>Inventory</Text>
      </View> */}
      <LinearGradient
        colors={['#E194D3', '#273186']}
        start={{ x: 0.65, y: 0.95 }}
        end={{ x: 0.41, y: 0.01 }}
        locations={[0, 1]}
        style={styles.headerGradient}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.menuButton}>
            <MaterialIcons name="menu" size={28} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={[styles.headerTitle, {
              marginRight: responsiveWidth(12),
            }]}>Inventory</Text>
          </View>
        </View>
      </LinearGradient>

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
<<<<<<< HEAD
  style={styles.searchInput}
  placeholder="Search products..."
  placeholderTextColor="#999"
  value={searchText}
  onChangeText={handleSearch}
/>
=======
          style={styles.searchInput}
          placeholder="Search by products..."
          placeholderTextColor="#999"
          value={searchText}
          onChangeText={handleSearch}
        />
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
      </View>

      <View style={{ marginTop: responsiveHeight(3), }}>
        <View style={{ marginTop: responsiveHeight(1), }}>
          {/* Categories */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.categoriesContainer}
          >
            <TouchableOpacity
              key="All"
              style={[
                styles.categoryButton,
                selectedCategory === 'All' && styles.selectedCategory
              ]}
              onPress={() => setSelectedCategory('All')}
            >
              <Text style={[
                styles.categoryText,
                selectedCategory === 'All' && styles.selectedCategoryText
              ]}>
                All
              </Text>
            </TouchableOpacity>

            {productCategories.map((category) => (
              <TouchableOpacity
                key={category.categoryId}
                style={[
                  styles.categoryButton,
                  selectedCategory === category.categoryName && styles.selectedCategory
                ]}
                onPress={() => setSelectedCategory(category.categoryName)}
              >
                <Text style={[
                  styles.categoryText,
                  selectedCategory === category.categoryName && styles.selectedCategoryText
                ]}>
                  {category.categoryName}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={{ marginTop: responsiveHeight(3), }}>
          {/* Products List */}
          {filteredProducts.length > 0 ? (
            <ScrollView style={[styles.productsList, { maxHeight: responsiveHeight(65) }]}
<<<<<<< HEAD
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={['#2C3E50']} // Android
                tintColor="#2C3E50" // iOS
              />
            }>
            {isLoadingProducts ? (
              <ActivityIndicator size="large" color="#273186" style={{ marginTop: 20 }} />
            ) : productsError ? (
              <Text style={styles.errorText}>{productsError}</Text>
            ) : productsList.length === 0 ? (
              <View style={{
                flex: 1,
                height: responsiveHeight(50),
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <Text style={{
                  fontSize: responsiveFontSize(1.8),
                  color: '#666',
                  textAlign: 'center'
                }}>No products found</Text>
              </View>
            ) : (
              filteredProducts.map((product) => ( //Changed from productsList to filteredProducts
                <TouchableOpacity
                  key={product.productId}
                  onPress={() => handleProductPress(product)}
                >
                  <View style={styles.productCard}>
                    <View style={styles.productInfo}>
                      <View>
                        <Text style={styles.productName}>
                          <StringReduce 
                            text={product.productName}
                            maxLength={20}
                          />
                        </Text>
                        {/* <Text style={styles.brandName}>{product.brand}</Text> */}
                      </View>

                      <View style={{
                        backgroundColor: '#F3EEFF',
                        paddingHorizontal: responsiveWidth(3),
                        paddingVertical: responsiveHeight(0.5),
                        borderRadius: 16,
                        alignSelf: 'flex-start',
                        marginBottom: responsiveHeight(1),
                        marginTop: responsiveHeight(0.2),
                      }}>
                        <Text style={{
                          color: '#6643B5',
                          fontSize: responsiveFontSize(1.4),
                          fontWeight: '500',
                        }}>
                          {product.brand && typeof product.brand === 'string' 
    ? product.brand.charAt(0).toUpperCase() + product.brand.slice(1).toLowerCase() 
    : product.brand}
                        </Text>
                      </View>
                    </View>

                    {/* <View style={styles.stockContainer}>
=======
              showsVerticalScrollIndicator={false}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  colors={['#2C3E50']} // Android
                  tintColor="#2C3E50" // iOS
                />
              }>
              {isLoadingProducts ? (
                <ActivityIndicator size="large" color="#273186" style={{ marginTop: 20 }} />
              ) : productsError ? (
                <Text style={styles.errorText}>{productsError}</Text>
              ) : productsList.length === 0 ? (
                <View style={{
                  flex: 1,
                  height: responsiveHeight(50),
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  <Text style={{
                    fontSize: responsiveFontSize(1.8),
                    color: '#666',
                    textAlign: 'center'
                  }}>No products found</Text>
                </View>
              ) : (
                filteredProducts.map((product) => ( //Changed from productsList to filteredProducts
                  <TouchableOpacity
                    key={product.productId}
                    onPress={() => handleProductPress(product)}
                  >
                    <View style={styles.productCard}>
                      <View style={styles.productInfo}>
                        <View>
                          <Text style={styles.productName}>
                            <StringReduce
                              text={product.productName}
                              maxLength={20}
                            />
                          </Text>
                          {/* <Text style={styles.brandName}>{product.brand}</Text> */}
                        </View>

                        <View style={{
                          backgroundColor: '#F3EEFF',
                          paddingHorizontal: responsiveWidth(3),
                          paddingVertical: responsiveHeight(0.5),
                          borderRadius: 16,
                          alignSelf: 'flex-start',
                          marginBottom: responsiveHeight(1),
                          marginTop: responsiveHeight(0.2),
                        }}>
                          <Text style={{
                            color: '#6643B5',
                            fontSize: responsiveFontSize(1.4),
                            fontWeight: '500',
                          }}>
                            {product.brand && typeof product.brand === 'string'
                              ? product.brand.charAt(0).toUpperCase() + product.brand.slice(1).toLowerCase()
                              : product.brand}
                          </Text>
                        </View>
                      </View>

                      {/* <View style={styles.stockContainer}>
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                      <Text style={styles.stockLabel}>Stock Quantity: {product.stockQuantity}</Text>
                      <View style={styles.stockBarContainer}>
                        <View
                          style={[
                            styles.stockBar,
                            { width: `${(product.stockLevel / 30) * 100}%` },
                            product.stockLevel < 10 ? styles.lowStock : styles.goodStock
                          ]}
                        />
                      </View>
                      <Text style={styles.stockValue}>{product.stockLevel} units</Text>
                    </View> */}

<<<<<<< HEAD
                    <View style={styles.productFooter}>
                      <Text style={styles.price}>₹ {product.price}</Text>
                      <Text style={styles.productId}>{product.sku}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </ScrollView>
          ) : isLoadingProducts ? (
            <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#8A2BE2" />
        <Text style={styles.loadingText}>Loading products...</Text>
      </View>
          ) : (
            <>
            <Image
              source={require('../../assets/Images/MaskGroup.png')}
              style={[styles.emptyStateImage, {
                marginTop: responsiveHeight(10),
              }]}
            />
            <Text style={styles.emptyStateTitle}>No Product added yet</Text>
            <Text style={styles.emptyStateSubtitle}>
              Looks like you haven't added any product yet.{'\n'}
              Tap '+' to create a product!
            </Text>
          </>
=======
                      <View style={styles.productFooter}>
                        <Text style={styles.price}>₹ {product.price}</Text>
                        <Text style={styles.productId}>{product.sku}</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>
          ) : isLoadingProducts ? (
            <View style={styles.centerContainer}>
              <ActivityIndicator size="large" color="#8A2BE2" />
              <Text style={styles.loadingText}>Loading products...</Text>
            </View>
          ) : (
            <>
              <Image
                source={require('../../assets/Images/MaskGroup.png')}
                style={[styles.emptyStateImage, {
                  marginTop: responsiveHeight(10),
                }]}
              />
              <Text style={styles.emptyStateTitle}>No Product added yet</Text>
              <Text style={styles.emptyStateSubtitle}>
                Looks like you haven't added any product yet.{'\n'}
                Tap '+' to create a product!
              </Text>
            </>
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
          )}
        </View>
      </View>

      {/* Add Product Button */}
      <TouchableOpacity style={styles.AddButtonContainer} onPress={() => setIsModalVisible(true)}>
        {/* <Icon name="add" size={24} color="#FFF" /> */}
        <LinearGradient
          colors={['#E194D3', '#273186']}
          start={{ x: 0.65, y: 0.95 }}
          end={{ x: 0.41, y: 0.01 }}
          locations={[0, 1]}
          style={styles.AddButtonCircular}>
          <Text style={styles.AddText}>+</Text>
        </LinearGradient>
      </TouchableOpacity>


      {/* Add Product Modal */}
      <Modal
        isVisible={isModalVisible}
        animationIn="slideInUp"
        animationOut="slideOutDown"
        // onBackdropPress={() => setIsModalVisible(false)}
        onBackdropPress={toggleAddProductModal}
        useNativeDriver={true}
        hideModalContentWhileAnimating={true}
        animationInTiming={300}
        animationOutTiming={300}
        backdropOpacity={0.3}
        style={{
          marginTop: responsiveHeight(25),
          justifyContent: 'flex-end'
        }}
      >
        <KeyboardAvoidingView>
<<<<<<< HEAD
          <View  style={{ borderRadius: responsiveWidth(5), overflow: 'hidden', backgroundColor: 'transparent'}}>
=======
          <View style={{ borderRadius: responsiveWidth(5), overflow: 'hidden', backgroundColor: 'transparent' }}>
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
            <LinearGradient
              colors={['#273186', '#E194D3']}
              start={{ x: 0.1, y: 0.1 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.modalHeader}
            >
              <Text style={styles.modalTitle}>Add Product</Text>
            </LinearGradient>

            {/* <View style={styles.modalContent}> */}
<<<<<<< HEAD
              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={[styles.scrollContent, {
                  backgroundColor: '#fff',
                  paddingHorizontal: responsiveWidth(5),
                  paddingVertical: responsiveHeight(2),
                  // borderRadius: responsiveWidth(5),
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.2,
                  paddingBottom: responsiveHeight(8),
                }]}
              > 
                <View style={{marginBottom: responsiveHeight(2)}}>
=======
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={[styles.scrollContent, {
                backgroundColor: '#fff',
                paddingHorizontal: responsiveWidth(5),
                paddingVertical: responsiveHeight(2),
                // borderRadius: responsiveWidth(5),
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.2,
                paddingBottom: responsiveHeight(8),
              }]}
            >
              <View style={{ marginBottom: responsiveHeight(2) }}>
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                <TextInput
                  style={styles.input}
                  placeholder="Product name *"
                  placeholderTextColor="grey"
                  value={productFormData.name}
                  onChangeText={(value) => handleInputChange('name', value)}
                />
                {formErrors.name && (
<<<<<<< HEAD
  <Text style={styles.errorMessage}>{formErrors.name}</Text>
)}
                </View>

                <View style={{marginBottom: responsiveHeight(2)}}>
=======
                  <Text style={styles.errorMessage}>{formErrors.name}</Text>
                )}
              </View>

              <View style={{ marginBottom: responsiveHeight(2) }}>
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: responsiveHeight(2) }}>
                  <Dropdown
                    style={{
                      backgroundColor: '#f5f5f5',
                      borderRadius: responsiveWidth(3),
                      paddingHorizontal: responsiveWidth(4),
                      height: responsiveHeight(6),
                      flex: 1,
                      borderWidth: 0,
                    }}
                    itemTextStyle={{ color: '#000', fontSize: responsiveFontSize(1.8) }}
                    placeholderStyle={{ color: '#888', fontSize: responsiveFontSize(1.8) }}
                    selectedTextStyle={{ color: '#000', fontSize: responsiveFontSize(1.8) }}
                    containerStyle={{
                      borderRadius: responsiveWidth(3), backgroundColor: '#FFFFFF',
                      marginTop: 2, maxHeight: responsiveHeight(30)
                    }}
                    showsVerticalScrollIndicator={true}
                    activeColor="#F4F6F8"
<<<<<<< HEAD
                    data={brands}
=======
                    // data={brands}
                    data={
                      brands.length > 0
                        ? brands.map(brand => ({
                            brandId: brand.brandId,
                            brandName: brand.brandName,
                            disabled: false,
                          }))
                        : [{
                            brandId: 'no_brands',
                            brandName: 'No brands found',
                            disabled: true,
                          }]
                    }
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                    maxHeight={responsiveHeight(40)}
                    labelField="brandName"
                    valueField="brandId"
                    placeholder="Select brand *"
                    search
                    searchPlaceholder="Search brand"
                    value={selectedBrand?.brandId}
                    onFocus={() => setShowBrandDropdown(true)}
                    onBlur={() => setShowBrandDropdown(false)}
                    // onChange={(item) => {
                    //   handleBrandSelect(item);
                    //   setFormErrors({ ...formErrors, brand: '' });
                    // }}
                    onChange={(item) => {
<<<<<<< HEAD
  if (item.brandId === 'no_brands') return; // do nothing
  handleBrandSelect(item);
  setFormErrors({ ...formErrors, brand: '' });
}}
=======
                      if (item.brandId === 'no_brands') return; // do nothing
                      handleBrandSelect(item);
                      setFormErrors({ ...formErrors, brand: '' });
                    }}
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0

                    disable={isLoadingBrands}
                    iconStyle={{ tintColor: '#6643b5' }}
                    renderEmptyMessage={() => (
                      <View style={{
                        padding: responsiveHeight(2),
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <Text style={{
                          fontSize: responsiveFontSize(1.8),
                          color: '#666',
                          textAlign: 'center'
                        }}>
                          No brands found
                        </Text>
                      </View>
                    )}
                    renderItem={(item) => (
                      <View style={{
                        padding: responsiveHeight(1.5),
                        paddingHorizontal: responsiveWidth(4),
<<<<<<< HEAD
                        backgroundColor: item.brandId === 'no_brands' ? '#f0f0f0' : '#fff'
=======
                        backgroundColor: item.brandId === 'no_brands' ? '#F4F6F8' : 'transparent'
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                      }}>
                        <Text style={{
                          color: item.brandId === 'no_brands' ? '#999' : '#000',
                          fontSize: responsiveFontSize(1.8)
                        }}>
                          {item.brandName}
                        </Text>
                      </View>
                    )}
<<<<<<< HEAD
                    
=======
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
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
                      start={{ x: 0.65, y: 0.95 }}
                      end={{ x: 0.41, y: 0.01 }}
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
<<<<<<< HEAD
{formErrors.brand && (
  <Text style={styles.errorMessage}>{formErrors.brand}</Text>
)}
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
                        placeholder="Enter brand name *"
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
                          onPress={handleAddBrand}
                         
                          >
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

                <View style={{marginBottom: responsiveHeight(2)}}>
=======
                {formErrors.brand && (
                  <Text style={styles.errorMessage}>{formErrors.brand}</Text>
                )}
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
                      placeholder="Enter brand name *"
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
                        onPress={handleAddBrand}

                      >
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

              <View style={{ marginBottom: responsiveHeight(2) }}>
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                <TextInput
                  style={styles.input}
                  placeholder="Price *"
                  placeholderTextColor="grey"
                  keyboardType="numeric"
                  value={productFormData.price}
                  onChangeText={(value) => handleInputChange('price', value)}
                />
                {formErrors.price && (
<<<<<<< HEAD
  <Text style={styles.errorMessage}>{formErrors.price}</Text>
)}
                </View>

                <View style={{marginBottom: responsiveHeight(2)}}>
=======
                  <Text style={styles.errorMessage}>{formErrors.price}</Text>
                )}
              </View>

              <View style={{ marginBottom: responsiveHeight(2) }}>
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                <TextInput
                  style={styles.input}
                  placeholder="Stock quantity *"
                  placeholderTextColor="grey"
                  keyboardType="numeric"
                  value={productFormData.stock}
                  onChangeText={(value) => handleInputChange('stock', value)}
                />
                {formErrors.stock && (
<<<<<<< HEAD
  <Text style={styles.errorMessage}>{formErrors.stock}</Text>
)}
                </View>

                <View style={{marginBottom: responsiveHeight(2)}}>
=======
                  <Text style={styles.errorMessage}>{formErrors.stock}</Text>
                )}
              </View>

              <View style={{ marginBottom: responsiveHeight(2) }}>
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                <TextInput
                  style={styles.input}
                  placeholder="Stock keeping unit (SKU)"
                  placeholderTextColor="grey"
                  // keyboardType="numeric"
                  value={productFormData.sku}
                  onChangeText={(value) => handleInputChange('sku', value)}
                />
                {/* {formErrors.price && (
  <Text style={styles.errorMessage}>{formErrors.price}</Text>
)} */}
<<<<<<< HEAD
                </View>

                {/* <View style={{marginBottom: responsiveHeight(2)}}>
=======
              </View>

              {/* <View style={{marginBottom: responsiveHeight(2)}}>
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: responsiveHeight(2) }}>
                  <Dropdown
                    style={{
                      backgroundColor: '#f5f5f5',
                      borderRadius: responsiveWidth(3),
                      paddingHorizontal: responsiveWidth(4),
                      height: responsiveHeight(6),
                      flex: 1,
                      borderWidth: 0,
                    }}
                    itemTextStyle={{ color: '#000', fontSize: responsiveFontSize(1.8) }}
                    placeholderStyle={{ color: '#888', fontSize: responsiveFontSize(1.8) }}
                    selectedTextStyle={{ color: '#000', fontSize: responsiveFontSize(1.8) }}
                    containerStyle={{ borderRadius: responsiveWidth(3), backgroundColor: '#FFFFFF', marginTop: 2 }}
                    activeColor="#F4F6F8"
                    // data={categories.filter(cat => cat !== 'All').map(category => ({
                    //   categoryId: category,
                    //   categoryName: category
                    // }))}
                    data={productCategories}
                    maxHeight={responsiveHeight(40)}
                    labelField="categoryName"
                    valueField="categoryId"
                    placeholder="Select category *"
                    search
                    searchPlaceholder="Search category"
                    value={selectedProductCategory?.categoryId}
                    onFocus={() => setShowProductCategoryDropdown(true)}
                    onBlur={() => setShowProductCategoryDropdown(false)}
                    // onChange={handleProductCategorySelect}
                    onChange={(item) => {
                      handleProductCategorySelect(item);
                      setFormErrors({ ...formErrors, category: '' });
                    }}
                    disable={isLoadingProductCategories}
                    iconStyle={{ tintColor: '#6643b5' }}
                    renderEmptyMessage={() => (
                      <View style={{
                        padding: responsiveHeight(2),
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <Text style={{
                          fontSize: responsiveFontSize(1.8),
                          color: '#666',
                          textAlign: 'center'
                        }}>
                          No category found
                        </Text>
                      </View>
                    )}
                  />
                  <TouchableOpacity
                    onPress={toggleAddProductCategory}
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
                      start={{ x: 0.65, y: 0.95 }}
                      end={{ x: 0.41, y: 0.01 }}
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
                {formErrors.category && (
  <Text style={styles.errorMessage}>{formErrors.category}</Text>
)}
                </View> */}

<<<<<<< HEAD
<View style={{ marginBottom: responsiveHeight(2) }}>
  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: responsiveHeight(2) }}>
  {/* <Dropdown
=======
              <View style={{ marginBottom: responsiveHeight(2) }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: responsiveHeight(2) }}>
                  {/* <Dropdown
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
  style={{
    backgroundColor: '#f5f5f5',
    borderRadius: responsiveWidth(3),
    paddingHorizontal: responsiveWidth(4),
    height: responsiveHeight(6),
    flex: 1,
    borderWidth: 0,
  }}
  itemTextStyle={{ color: '#000', fontSize: responsiveFontSize(1.8) }}
  placeholderStyle={{ color: '#888', fontSize: responsiveFontSize(1.8) }}
  selectedTextStyle={{ color: '#000', fontSize: responsiveFontSize(1.8) }}
  containerStyle={{ borderRadius: responsiveWidth(3), backgroundColor: '#FFFFFF', marginTop: 2 }}
  activeColor="#F4F6F8"
  data={productCategories.length > 0 ? productCategories : []}
  maxHeight={responsiveHeight(40)}
  labelField="categoryName"
  valueField="categoryId"
  placeholder={productCategories.length > 0 ? "Select category *" : "No category found"}
  search={productCategories.length > 0}
  searchPlaceholder="Search category"
  value={selectedProductCategory?.categoryId}
  onFocus={() => setShowProductCategoryDropdown(true)}
  onBlur={() => setShowProductCategoryDropdown(false)}
  onChange={(item) => {
    handleProductCategorySelect(item);
    setFormErrors({ ...formErrors, category: '' });
  }}
  disable={isLoadingProductCategories || productCategories.length === 0}
  iconStyle={{ tintColor: '#6643b5' }}
/> */}

<<<<<<< HEAD
<Dropdown
  style={{
    backgroundColor: '#f5f5f5',
    borderRadius: responsiveWidth(3),
    paddingHorizontal: responsiveWidth(4),
    height: responsiveHeight(6),
    flex: 1,
    borderWidth: 0,
  }}
  itemTextStyle={{
    color: '#000',
    fontSize: responsiveFontSize(1.8),
    paddingVertical: responsiveHeight(0.5),
  }}
  placeholderStyle={{
    color: '#888',
    fontSize: responsiveFontSize(1.8),
    paddingVertical: responsiveHeight(0.5),
  }}
  selectedTextStyle={{
    color: '#000',
    fontSize: responsiveFontSize(1.8),
    paddingVertical: responsiveHeight(0.5),
  }}
  containerStyle={{
    borderRadius: responsiveWidth(3),
    backgroundColor: '#FFFFFF',
    marginTop: 2,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  }}
  data={
    productCategories.length > 0
      ? productCategories
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .map(category => ({
            categoryId: category.productCategoryId,
            categoryName: category.productCategoryName
              ? category.productCategoryName.charAt(0).toUpperCase() + category.productCategoryName.slice(1)
              : 'Unnamed Category',
            disabled: false,
          }))
      : [
          {
            categoryId: 'no-categories',
            categoryName: 'No categories found',
            disabled: true,
          },
        ]
  }
  
  maxHeight={responsiveHeight(40)}
  labelField="categoryName"
  valueField="categoryId"
  placeholder="Select category *"
  search
  searchPlaceholder="Search category"
  value={selectedProductCategory?.categoryId}
  onFocus={() => setShowProductCategoryDropdown(true)}
  onBlur={() => setShowProductCategoryDropdown(false)}
  onChange={(item) => {
    if (!item.disabled) {
      handleProductCategorySelect(item);
      setFormErrors({ ...formErrors, category: '' });
    }
  }}
  disable={isLoadingProductCategories}
  iconStyle={{ tintColor: '#6643b5' }}
  renderItem={(item, selected) => (
    <View
      style={{
        padding: responsiveHeight(1.5),
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
        backgroundColor: selected ? '#F4F6F8' : 'transparent',
        opacity: item.disabled ? 0.5 : 1,
      }}
    >
      <Text
        style={{
          color: item.disabled ? '#888' : selected ? '#6643b5' : '#000',
          fontSize: responsiveFontSize(1.8),
          paddingVertical: responsiveHeight(0.5),
          paddingLeft: responsiveWidth(2),
        }}
      >
        {item.categoryName}
      </Text>
    </View>
  )}
/>


    <TouchableOpacity
      onPress={toggleAddProductCategory}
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
        start={{ x: 0.65, y: 0.95 }}
        end={{ x: 0.41, y: 0.01 }}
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
  {formErrors.category && (
    <Text style={styles.errorMessage}>{formErrors.category}</Text>
  )}
</View>


                {/* Add Category Modal */}
                <Modal
                  isVisible={isAddProductCategoryModalVisible}
                  animationIn="slideInUp"
                  animationOut="slideOutDown"
                  onBackdropPress={toggleAddProductCategory}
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
                      <Text style={styles.modalHeaderText}>Add Category</Text>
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
                        placeholder="Enter category name *"
                        value={productCategoryName}
                        onChangeText={text => {
                          setProductCategoryName(text);
                          setProductCategoryNameError('');
                        }}
                      />
                      {productCategoryNameError ? (
                        <Text style={styles.errorText}>{productCategoryNameError}</Text>
                      ) : null}

                      <View style={styles.btnFlex}>
                        <TouchableOpacity
                          style={styles.CancalBtn}
                          onPress={toggleAddProductCategory}>
                          <Text style={styles.CancalText}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.UpdateBtn}
                          // onPress={async () => {
                          //   try {
                          //     if (!productCategoryName.trim()) {
                          //       setProductCategoryNameError('This field is required');
                          //       return;
                          //     }

                          //     const response = await createProductCategory({
                          //       customerId: customerIds,
                          //       salonId: salonId,
                          //       productCategoryName: productCategoryName.trim()
                          //     });

                          //     if (response?.data) {
                          //       setIsAddProductCategoryModalVisible(false);
                          //       Toast.show({
                          //         text1: 'Category added successfully',
                          //         text1Style: { fontSize: 16 },
                          //         type: 'success',
                          //         position: 'top',
                          //         visibilityTime: 3000,
                          //       });

                          //       // Add the new category to the list
                          //       const newCategory = {
                          //         categoryId: response.data.productCategoryId,
                          //         categoryName: productCategoryName.trim()
                          //       };
                          //       setSelectedProductCategory(newCategory);
                          //       setProductFormData(prev => ({
                          //         ...prev,
                          //         category: newCategory.categoryId
                          //       }));

                          //       // Reset the input
                          //       setProductCategoryName('');
                          //     }
                          //   } catch (error: any) {
                          //     console.error('Error adding category:', error);
                          //     Toast.show({
                          //       text1: error.response?.data?.message || 'Failed to add category',
                          //       text1Style: { fontSize: 14, color: 'red' },
                          //       type: 'error',
                          //       position: 'top',
                          //       visibilityTime: 3000,
                          //     });
                          //   }
                          // }}
                           onPress={async () => {
                            try {
                              if (!productCategoryName.trim()) {
                                setProductCategoryNameError('This field is required');
                                return;
                              }
                        
                              const response = await createProductCategory({
                                customerId: customerIds,
                                salonId: salonId,
                                productCategoryName: productCategoryName.trim()
                              });
                        
                              if (response?.data) {
                                Toast.show({
                                  text1: 'Category created successfully',
                                  type: 'success',
                                  position: 'top',
                                  visibilityTime: 3000,
                                });
                                fetchProductCategories(); // Refresh the categories list
                                setProductCategoryName('');
                                toggleAddProductCategory(); // Close the modal
                              } else {
                                throw new Error('Failed to create category');
                              }
                            } catch (error) {
                              console.error('Error creating category:', error);
                              Toast.show({
                                text1: 'Failed to create category',
                                type: 'error',
                                position: 'top',
                                visibilityTime: 3000,
                              });
                            }
                          }}
                          // onPress={handleAddCategory} 
                          >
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
              </ScrollView>
            {/* </View> */}
            {/* Buttons */}
            <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  // onPress={() => setIsModalVisible(false)}
                  onPress={toggleAddProductModal}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.addButton2}
                  onPress={handleAddProduct}
                  disabled={isAdding}
                >
=======
                  <Dropdown
                    style={{
                      backgroundColor: '#f5f5f5',
                      borderRadius: responsiveWidth(3),
                      paddingHorizontal: responsiveWidth(4),
                      height: responsiveHeight(6),
                      flex: 1,
                      borderWidth: 0,
                    }}
                    itemTextStyle={{
                      color: '#000',
                      fontSize: responsiveFontSize(1.8),
                      paddingVertical: responsiveHeight(0.5),
                    }}
                    placeholderStyle={{
                      color: '#888',
                      fontSize: responsiveFontSize(1.8),
                      paddingVertical: responsiveHeight(0.5),
                    }}
                    selectedTextStyle={{
                      color: '#000',
                      fontSize: responsiveFontSize(1.8),
                      paddingVertical: responsiveHeight(0.5),
                    }}
                    containerStyle={{
                      borderRadius: responsiveWidth(3),
                      backgroundColor: '#FFFFFF',
                      marginTop: 2,
                      elevation: 5,
                      shadowColor: '#000',
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.1,
                      shadowRadius: 4,
                    }}
                    data={
                      productCategories.length > 0
                        ? productCategories.map(category => ({
                          categoryId: category.productCategoryId,
                          // categoryName: category.productCategoryName,
                          categoryName: capitalizeFirstLetter(category.productCategoryName),
                          disabled: false,
                        }))
                        : [{
                          categoryId: 'no-categories',
                          categoryName: 'No categories found',
                          disabled: true,
                        }]
                    }
                    maxHeight={responsiveHeight(40)}
                    labelField="categoryName"
                    valueField="categoryId"
                    placeholder="Select category *"
                    search
                    searchPlaceholder="Search category"
                    value={selectedProductCategory?.categoryId}
                    onFocus={() => setShowProductCategoryDropdown(true)}
                    onBlur={() => setShowProductCategoryDropdown(false)}
                    onChange={(item) => {
                      if (!item.disabled) {
                        handleProductCategorySelect(item);
                        setFormErrors({ ...formErrors, category: '' });
                      }
                    }}
                    disable={isLoadingProductCategories}
                    iconStyle={{ tintColor: '#6643b5' }}
                    renderItem={(item, selected) => (
                      <View
                        style={{
                          padding: responsiveHeight(1.5),
                          borderBottomWidth: 1,
                          borderBottomColor: '#f0f0f0',
                          backgroundColor: selected ? '#F4F6F8' : 'transparent',
                          opacity: item.disabled ? 0.5 : 1,
                        }}
                      >
                        <Text
                          style={{
                            color: item.disabled ? '#888' : (selected ? '#6643b5' : '#000'),
                            fontSize: responsiveFontSize(1.8),
                            paddingVertical: responsiveHeight(0.5),
                            paddingLeft: responsiveWidth(2),
                          }}
                        >
                          {item.categoryName}
                        </Text>
                      </View>
                    )}
                  />


                  <TouchableOpacity
                    onPress={toggleAddProductCategory}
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
                      start={{ x: 0.65, y: 0.95 }}
                      end={{ x: 0.41, y: 0.01 }}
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
                {formErrors.category && (
                  <Text style={styles.errorMessage}>{formErrors.category}</Text>
                )}
              </View>


              {/* Add Category Modal */}
              <Modal
                isVisible={isAddProductCategoryModalVisible}
                animationIn="slideInUp"
                animationOut="slideOutDown"
                onBackdropPress={toggleAddProductCategory}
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
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
                  <LinearGradient
                    colors={['#273186', '#E194D3']}
                    start={{ x: 0.1, y: 0.1 }}
                    end={{ x: 1, y: 0.5 }}
<<<<<<< HEAD
                    style={styles.gradientButton}
                  >
                    <Text style={styles.addButtonText}>
                      {isAdding ? 'Adding...' : 'Add'}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
=======
                    style={styles.modalHeader}
                  >
                    <Text style={styles.modalHeaderText}>Add Category</Text>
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
                      placeholder="Enter category name *"
                      value={productCategoryName}
                      onChangeText={text => {
                        setProductCategoryName(text);
                        setProductCategoryNameError('');
                      }}
                    />
                    {productCategoryNameError ? (
                      <Text style={styles.errorText}>{productCategoryNameError}</Text>
                    ) : null}

                    <View style={styles.btnFlex}>
                      <TouchableOpacity
                        style={styles.CancalBtn}
                        onPress={toggleAddProductCategory}>
                        <Text style={styles.CancalText}>Cancel</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.UpdateBtn}
                        // onPress={async () => {
                        //   try {
                        //     if (!productCategoryName.trim()) {
                        //       setProductCategoryNameError('This field is required');
                        //       return;
                        //     }

                        //     const response = await createProductCategory({
                        //       customerId: customerIds,
                        //       salonId: salonId,
                        //       productCategoryName: productCategoryName.trim()
                        //     });

                        //     if (response?.data) {
                        //       setIsAddProductCategoryModalVisible(false);
                        //       Toast.show({
                        //         text1: 'Category added successfully',
                        //         text1Style: { fontSize: 16 },
                        //         type: 'success',
                        //         position: 'top',
                        //         visibilityTime: 3000,
                        //       });

                        //       // Add the new category to the list
                        //       const newCategory = {
                        //         categoryId: response.data.productCategoryId,
                        //         categoryName: productCategoryName.trim()
                        //       };
                        //       setSelectedProductCategory(newCategory);
                        //       setProductFormData(prev => ({
                        //         ...prev,
                        //         category: newCategory.categoryId
                        //       }));

                        //       // Reset the input
                        //       setProductCategoryName('');
                        //     }
                        //   } catch (error: any) {
                        //     console.error('Error adding category:', error);
                        //     Toast.show({
                        //       text1: error.response?.data?.message || 'Failed to add category',
                        //       text1Style: { fontSize: 14, color: 'red' },
                        //       type: 'error',
                        //       position: 'top',
                        //       visibilityTime: 3000,
                        //     });
                        //   }
                        // }}
                        onPress={async () => {
                          try {
                            if (!productCategoryName.trim()) {
                              setProductCategoryNameError('This field is required');
                              return;
                            }

                            const response = await createProductCategory({
                              customerId: customerIds,
                              salonId: salonId,
                              productCategoryName: productCategoryName.trim()
                            });

                            if (response?.data) {
                              Toast.show({
                                text1: 'Category created successfully',
                                type: 'success',
                                position: 'top',
                                visibilityTime: 3000,
                              });
                              fetchProductCategories(); // Refresh the categories list
                              setProductCategoryName('');
                              toggleAddProductCategory(); // Close the modal
                            } else {
                              throw new Error('Failed to create category');
                            }
                          } catch (error) {
                            console.error('Error creating category:', error);
                            Toast.show({
                              text1: 'Failed to create category',
                              type: 'error',
                              position: 'top',
                              visibilityTime: 3000,
                            });
                          }
                        }}
                      // onPress={handleAddCategory} 
                      >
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
            </ScrollView>
            {/* </View> */}
            {/* Buttons */}
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={styles.cancelButton}
                // onPress={() => setIsModalVisible(false)}
                onPress={toggleAddProductModal}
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
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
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
  headerGradient: {
    paddingTop: responsiveHeight(2),
    paddingBottom: responsiveHeight(1),
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    marginBottom: responsiveHeight(4),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(4),
  },
  menuButton: {
    padding: responsiveWidth(2),
  },
  headerContent: {
    flex: 1,
    marginLeft: responsiveWidth(2),
  },
  headerTitle: {
    color: '#fff',
    fontSize: responsiveFontSize(2.4),
    fontWeight: '700',
    textAlign: 'center'
  },
  searchContainer: {
    height: responsiveHeight(5.5),
    backgroundColor: '#F5F5F8',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(4),
    marginTop: responsiveHeight(2),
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
    height: responsiveHeight(5.5),
  },
  categoriesContainer: {
    flexDirection: 'row',
    // marginTop: responsiveHeight(1),
    marginRight: responsiveWidth(4),
    paddingHorizontal: responsiveWidth(4),
    marginBottom: responsiveHeight(1.5),
  },
  categoryButton: {
    paddingHorizontal: responsiveWidth(3),
    paddingVertical: responsiveHeight(0.8),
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
    paddingHorizontal: responsiveWidth(3),
  },
  productCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: responsiveWidth(3),
    marginBottom: responsiveHeight(2.5),
    // elevation: 2,
    borderWidth: 1,
    borderColor: '#F5F5F8',
    // shadowColor: '#000',
    // shadowOffset: { width: 0, height: 2 },
    // shadowOpacity: 0.1,
    // shadowRadius: 4,
    marginHorizontal: responsiveWidth(1.5),
    // marginTop: responsiveHeight(2),
  },
  productInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: responsiveHeight(0.5), // Added to reduce space
  },
  productName: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
    color: '#333',
  },
  brandName: {
    fontSize: responsiveFontSize(1.4),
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
    marginTop: responsiveHeight(1),
  },
  stockLabel: {
    fontSize: responsiveFontSize(1.3),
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
  AddButtonContainer: {
    position: 'absolute',
    bottom: responsiveHeight(10),
    right: responsiveWidth(10),
    alignItems: 'center',
    justifyContent: 'center',
  },
  AddButtonCircular: {
    height: responsiveHeight(6),
    width: responsiveHeight(6),
    borderRadius: responsiveHeight(3),
    alignItems: 'center',
    justifyContent: 'center',
  },
  AddText: {
    color: '#fff',
    fontSize: responsiveFontSize(3.5),
    fontWeight: '400',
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
    marginBottom: responsiveHeight(1),
    fontSize: responsiveFontSize(1.8),
    borderWidth: 0,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(5),
    paddingBottom: responsiveHeight(2),
    marginTop: responsiveHeight(-2),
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
    marginTop: responsiveHeight(-1),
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
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(4),
  },
  emptyStateImage: {
    width: responsiveWidth(40),
    height: responsiveWidth(40),
    resizeMode: 'contain',
    marginBottom: responsiveHeight(0),
    alignSelf: 'center',
  },
  emptyStateTitle: {
    // fontSize: responsiveFontSize(2.5),
    fontSize: 15,
    fontWeight: '600',
    color: '#222',
    marginBottom: responsiveHeight(1),
    textAlign: 'center',
  },
  emptyStateSubtitle: {
    fontSize: responsiveFontSize(1.9),
    color: '#666',
    textAlign: 'center',
    lineHeight: responsiveHeight(2.5),
  },
  noResultsText: {
    fontSize: responsiveFontSize(2),
    color: '#666',
    textAlign: 'center',
  },
  loadingText: {
    marginTop: responsiveHeight(2),
    fontSize: responsiveFontSize(2),
    color: '#8A2BE2',
  },
  errorMessage: {
    color: 'red',
    fontSize: responsiveFontSize(1.4),
    marginTop: responsiveHeight(0),
    marginBottom: responsiveHeight(0),
    marginLeft: responsiveWidth(1),
  },
});

export default Inventory;



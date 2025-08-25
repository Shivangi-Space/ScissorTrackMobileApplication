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
  RefreshControl,
  Keyboard,
  Platform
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
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import ProductDetails from '../ParticularProductFolder/ProductDetails';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AppMainHeader from '../../@ui/app-header/AppMainHeader';
import DropdownComponentUI from '../../@ui/dropdownUI/DropdownComponent';
import AddButton from '../../@ui/AddButton/AddButton';
import { CustomToastModal, showToast } from '../../@ui/CustomToast/CustomToastModal';
import QRCodeScanner from 'react-native-qrcode-scanner';
import { PermissionsAndroid } from 'react-native';
import { ToastAndroid, Linking, Alert } from 'react-native';


const Inventory = () => {
  const navigation = useNavigation();
  const route = useRoute();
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
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [isAddingBrand, setIsAddingBrand] = useState(false);

  // Add keyboard visibility state
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  // Scanner Things 1


  // const [isScannerVisible, setIsScannerVisible] = useState(false);
  // // New state for camera permission
  // const [hasCameraPermission, setHasCameraPermission] = useState(false);

  // const requestCameraPermission = async () => {
  //   if (Platform.OS === 'android') {
  //     try {
  //       const hasPermission = await PermissionsAndroid.check(
  //         PermissionsAndroid.PERMISSIONS.CAMERA
  //       );

  //       if (hasPermission) {
  //         setHasCameraPermission(true);
  //         setIsScannerVisible(true);
  //         return;
  //       }

  //       const granted = await PermissionsAndroid.request(
  //         PermissionsAndroid.PERMISSIONS.CAMERA,
  //         {
  //           title: 'Camera Permission',
  //           message: 'App needs access to your camera to scan QR codes',
  //           buttonNeutral: 'Ask Me Later',
  //           buttonNegative: 'Cancel',
  //           buttonPositive: 'OK',
  //         }
  //       );

  //       if (granted === PermissionsAndroid.RESULTS.GRANTED) {
  //         setHasCameraPermission(true);
  //         setIsScannerVisible(true);
  //       } else if (granted === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
  //         ToastAndroid.show('Camera permission denied permanently. Please allow it from settings.', ToastAndroid.LONG);
  //         // Optionally alert with button to open app settings
  //         Alert.alert(
  //           'Camera Permission',
  //           'Camera permission denied permanently. You can enable it from app settings.',
  //           [
  //             { text: 'Cancel', style: 'cancel' },
  //             { text: 'Open Settings', onPress: () => Linking.openSettings() },
  //           ]
  //         );
  //       } else {
  //         ToastAndroid.show('Camera permission denied', ToastAndroid.SHORT);
  //       }
  //     } catch (err) {
  //       console.warn(err);
  //       ToastAndroid.show('Failed to request camera permission', ToastAndroid.SHORT);
  //     }
  //   } else {
  //     // iOS flow - directly open scanner
  //     setHasCameraPermission(true);
  //     setIsScannerVisible(true);
  //   }
  // };

  // const onPressScannerIcon = () => {
  //   requestCameraPermission();
  // };

  // Add keyboard listeners
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
      setIsKeyboardVisible(true);
    });
    const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
      setIsKeyboardVisible(false);
    });

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);


  const validateInventoryName = (name: string | any[]) => {
    if (name.length > 100) {
      return 'Inventory name cannot exceed 100 characters';
    }
    return '';
  };

  const validateCategoryName = (name: string | any[]) => {
    if (name.length > 50) {
      return 'Category name cannot exceed 50 characters';
    }
    return '';
  };

  const validateBrandName = (name: string | any[]) => {
    if (name.length > 50) {
      return 'Brand name cannot exceed 50 characters';
    }
    return '';
  };

  const validatePrice = (price: string | any[]) => {
    if (price.length > 10) {
      return 'Price cannot exceed more than 10 digits';
    }
    return '';
  };

  const validateCostPrice = (costPrice: string | any[]) => {
    if (costPrice.length > 10) {
      return 'Cost price cannot exceed more than 10 digits';
    }
    return '';
  }

  const validateStock = (stock: string | any[]) => {
    if (stock.length > 5) {
      return 'Stock Quantity cannot be more than 5 digits';
    }
    return '';
  };

  const validateSKUFormat = (sku: string) => {
    if (sku && !/^[A-Z0-9_-]+$/.test(sku)) {
      return 'Only uppercase letters, numbers, hyphens, and underscores are allowed.';
    }
    return '';
  };

  const validateSKU = (sku: string | any[]) => {
    if (sku.length > 30) {
      return 'SKU cannot exceed 30 characters';
    } else
      return validateSKUFormat(sku);
  };


  const handleInputChange = (field: string, value: string) => {
    // Apply character limits and validation
    let validationError = '';

    if (field === 'name') {
      validationError = validateInventoryName(value);
    } else if (field === 'price') {
      validationError = validatePrice(value);
    } else if (field === 'costPrice') {
      validationError = validateCostPrice(value); // Ya custom validation banalo
    } else if (field === 'stock') {
      validationError = validateStock(value);
    } else if (field === 'sku') {
      validationError = validateSKU(value);
    }

    setProductFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Set validation error for the specific field
    setFormErrors(prev => ({
      ...prev,
      [field]: validationError
    }));
  };

  const [formErrors, setFormErrors] = useState({
    name: '',
    brand: '',
    price: '',
    costPrice: '',
    stock: '',
    category: '',
    inventoryType: '',
    sku: ''
  });

  const inventoryTypes = [
    { label: 'Inventory', value: 'inventory' },
    { label: 'Expense', value: 'expense' }
  ];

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
      costPrice: '',
      stock: '',
      category: '',
      inventoryType: '',
      sku: ''
    });

    setSelectedBrand(null);
    setSelectedProductCategory(null);
  };

  // Scanner Things 2

  // const toggleScannerModal = () => {
  //   setIsScannerVisible(!isScannerVisible);
  // };

  // const onSuccess = (e) => {
  //   try {
  //     const scannedData = JSON.parse(e.data); // Assume JSON encoded object with keys matching form fields; adjust parsing as per QR data format
  //     setProductFormData(prev => ({
  //       ...prev,
  //       name: scannedData.name || '',
  //       price: scannedData.price?.toString() || '',
  //       costPrice: scannedData.costPrice?.toString() || '',
  //       stock: scannedData.stock?.toString() || '',
  //       sku: scannedData.sku || '',
  //       category: scannedData.category || '',
  //       inventoryType: scannedData.inventoryType || ''
  //     }));

  //     // Optionally set brand from scanned data, else keep it empty
  //     // find matching brand object from brands list
  //     if (scannedData.brand) {
  //       const matchedBrand = brands.find(b => b.brandName.toLowerCase() === scannedData.brand.toLowerCase());
  //       if (matchedBrand) {
  //         setSelectedBrand(matchedBrand);
  //       }
  //     }

  //     setIsScannerVisible(false);
  //     setIsModalVisible(true);  // show the Add Inventory modal with filled details
  //   } catch (error) {
  //     console.error('Invalid QR code format', error);
  //     Toast.show({
  //       text1: 'Invalid QR code data',
  //       type: 'error',
  //       position: 'bottom',
  //       visibilityTime: 2000
  //     });
  //     setIsScannerVisible(false);
  //   }
  // };


  // Update the search handler
  const handleSearch = (text: string) => {
    setSearchText(text);
    const searchTerm = text.trim().toLowerCase();
    if (!searchTerm) {
      // If search is cleared, show all active products
      const filtered = productsList.filter((product: any) =>
        product.productStatus === 'active'
      );
      setFilteredProducts(filtered);
      return;
    }
    const filtered = productsList.filter((product: any) =>
      product.productStatus === 'active' &&
      (
        product.productName?.toLowerCase().includes(searchTerm) ||
        product.sku?.toLowerCase().includes(searchTerm) ||
        product.brand?.toLowerCase().includes(searchTerm)
      )
    );
    setFilteredProducts(filtered);
  };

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
    costPrice: '',
    stock: '',
    sku: '',
    category: '',
    inventoryType: ''
  });

  // Add this useEffect to fetch categories when component mounts
  useEffect(() => {
    if (customerIds && salonId) {
      fetchProductCategories();
    }
  }, [customerIds, salonId]);

  useFocusEffect(
    React.useCallback(() => {
      if (route.params?.showDeletedToast) {
        setTimeout(() => {
          showToast('Success', 'Inventory deleted successfully', 'success');
        }, 1000); // 2 second delay for better UX

        // Clear the param so the toast is not shown again
        navigation.setParams({ showDeletedToast: undefined });
      }
    }, [route.params])
  );

  // Add focus effect to refresh inventory and reset search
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

  const formatIndianCurrency = (num: number) => {
    return num.toLocaleString('en-IN');
  };

  const handleProductPress = (product) => {
    console.log('Pressed Product:', product); // <- Add this log
    const fullProduct = {
      ...product,
      inventoryId: product.inventoryId, // current "productId" is actually inventoryId
      productId: product.productId           // get actual productId from createProduct response
    };
    console.log('full product: ', fullProduct);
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

  const StringReduce = ({ text, maxLength = 20 }: { text: string; maxLength?: number }) => {
    if (!text) return null;

    const reducedText = text.length > maxLength
      ? `${text.substring(0, maxLength)}...`
      : text;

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
      if (response?.data) {
        console.log('List: ', response?.data);
        const activeProducts = response.data.filter(product => product.productStatus === 'active');
        // setProductsList(response.data);
        setProductsList(activeProducts);
        setFilteredProducts(activeProducts); // Initialize both
      }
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

  useEffect(() => {
    if (customerIds && salonId) {
      fetchProducts();
    }
  }, [customerIds, salonId, selectedCategory]);

  const fetchProductCategories = async () => {
    setIsLoadingProductCategories(true);
    try {
      const response = await getProductCategoryList(customerIds, salonId);
      console.log('Product Categories Response:', response);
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
        // console.warn('🚨 No categories found in API response.');
        setProductCategories([]);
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

  const fetchBrands = async () => {
    setIsLoadingBrands(true);
    try {
      const response = await getAllBrand(customerIds, salonId);
      console.log('Brands Response:', response);

      if (response?.data) {
        const formattedBrands = response.data
          .filter(brand => brand.brandStatus === 'active')
          .map(brand => ({
            brandId: brand.brandId,
            brandName: brand.brandName.charAt(0).toUpperCase() +
              brand.brandName.slice(1).toLowerCase(),
            createdAt: brand.dateCreated || Date.now()
          }))
          .sort((a, b) => b.createdAt - a.createdAt);

        setBrands(formattedBrands);
        console.log('Formatted Brands:', formattedBrands);
      }
    } catch (error) {
      // console.error('Error fetching brands:', error);
      Toast.show({
        text1: 'Failed to fetch brands',
        type: 'error',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    } finally {
      setIsLoadingBrands(false);
    }
  };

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

  const handleAddCategory = async () => {
    if (!productCategoryName.trim()) {
      setProductCategoryNameError('This field is required');
      return;
    }
    try {
      // Simulated category addition
      const newCategory = {
        categoryId: Date.now().toString(),
        categoryName: productCategoryName.trim(),
        productCategoryStatus: 'active'
      };
      setProductCategories([...productCategories, newCategory]);
      Toast.show({
        text1: 'Category added successfully',
        type: 'success',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
      resetProductCategoryForm();
      setIsAddProductCategoryModalVisible(false);
    } catch (error) {
      console.error('Error adding category:', error);
      Toast.show({
        text1: 'Failed to add category',
        type: 'error',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    }
  };

  // const handleAddBrand = async () => {
  //   if (!brandName.trim()) {
  //     setBrandNameError('This field is required');
  //     return;
  //   }

  //   try {
  //     const brandPayload = {
  //       customerId: customerIds,
  //       salonId: salonId,
  //       brandName: brandName.trim(),
  //       brandStatus: "active"
  //     };

  //     console.log('Sending brand payload:', brandPayload);
  //     const response = await createBrand(brandPayload);
  //     console.log('Brand creation response:', response);

  //     if (response?.data) {
  //       Toast.show({
  //         text1: 'Brand added successfully',
  //         text1Style: { fontSize: 16 },
  //         type: 'success',
  //         position: 'bottom',
  //         visibilityTime: 3000,
  //         autoHide: true,
  //       });
  //       resetBrandForm();
  //       setBrandName('');
  //       setIsAddBrandModalVisible(false);
  //       fetchBrands();
  //     }
  //   } catch (error: any) {
  //     console.error('Error adding brand details:', error);
  //     const errorMessage = error.response?.data?.message ||
  //       'Failed to add brand. Please try again later.';
  //     Toast.show({
  //       text1: errorMessage,
  //       text1Style: { fontSize: 14, color: 'red' },
  //       type: 'error',
  //       position: 'bottom',
  //       visibilityTime: 3000,
  //       autoHide: true,
  //     });
  //   }
  // };
  const handleAddBrand = async () => {
    if (!brandName.trim()) {
      setBrandNameError('This field is required');
      return;
    }

    // Check character limit
    const brandValidationError = validateBrandName(brandName);
    if (brandValidationError) {
      setBrandNameError(brandValidationError);
      return;
    }

    try {
      setIsAddingBrand(true);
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
        // Toast.show({
        //   text1: 'Brand added successfully',
        //   text1Style: { fontSize: 16 },
        //   type: 'success',
        //   position: 'bottom',
        //   visibilityTime: 3000,
        //   autoHide: true,
        // });

        showToast(
          'Success',
          'Brand created successfully',
          'success'
        )
        resetBrandForm();
        setBrandName('');
        setIsAddBrandModalVisible(false);
        fetchBrands();
      }
    } catch (error: any) {
      console.error('Error adding brand details:', error);
      const errorMessage = error.response?.data?.message ||
        'Failed to add brand. Please try again later.';
      Toast.show({
        text1: errorMessage,
        text1Style: { fontSize: 14, color: 'red' },
        type: 'error',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    }
  };

  const capitalizeFirstLetter = (str) => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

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
      // Validate fields
      const nameError = validateInventoryName(productFormData.name);
      const priceError = validatePrice(productFormData.price);
      const costPriceError = validateCostPrice(productFormData.costPrice);
      const stockError = validateStock(productFormData.stock);
      const skuError = productFormData.sku ? validateSKU(productFormData.sku) : ''; // Only validate SKU if it exists

      const errors = {
        name: !productFormData.name ? 'This field is required' : nameError,
        brand: !selectedBrand ? 'This field is required' : '',
        price: !productFormData.price ? 'This field is required' : priceError,
        costPrice: !productFormData.costPrice ? 'This field is required' : costPriceError,
        stock: !productFormData.stock ? 'This field is required' : stockError,
        category: !selectedProductCategory ? 'This field is required' : '',
        inventoryType: !productFormData.inventoryType ? 'This field is required' : '',
        sku: skuError
      };

      setFormErrors(errors);
      if (Object.values(errors).some(error => error !== '')) {
        return;
      }

      setIsAdding(true);

      // Build the product payload
      const productPayload = {
        customerId: customerIds,
        salonId: salonId,
        inventoryType: productFormData.inventoryType,
        productName: productFormData.name,
        brandId: selectedBrand.brandId,
        price: parseFloat(productFormData.price),
        costPrice: parseFloat(productFormData.costPrice),
        productCategoryId: selectedProductCategory.categoryId,
        sku: productFormData.sku || null, // Ensure SKU is null if empty
        stockDetails: {
          stockQuantity: parseInt(productFormData.stock)
        }
      };

      console.log('Creating product with payload:', productPayload);
      const response = await createProduct(productPayload);
      console.log('Product creation response:', response);

      if (response?.data) {
        // Toast.show({
        //   text1: 'Product added successfully',
        //   type: 'success',
        //   position: 'bottom',
        //   visibilityTime: 3000,
        //   autoHide: true,
        // });
        showToast(
          'Success',
          'Inventory created successfully',
          'success'
        )
        resetProductForm();
        setFormErrors({
          name: '',
          brand: '',
          price: '',
          costPrice: '',
          stock: '',
          category: '',
          inventoryType: '',
          sku: ''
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
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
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

      <AppMainHeader
        title='Inventory'
        leftButtonType='menu'
      />

      {/* Search Bar */}
      <View style={[styles.searchContainer, searchFocused && {
        borderColor: '#273186',
        borderWidth: 1,
        shadowOpacity: 0.2,
      }]}>

        <Image
          source={require('../../assets/Icons/search.png')}
          style={{
            width: responsiveWidth(5),
            height: responsiveWidth(5),
            tintColor: '#7A92A5',
            marginRight: responsiveWidth(2),
            resizeMode: 'contain',
            opacity: 0.7
          }}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Search inventory..."
          placeholderTextColor="#7A92A5"
          value={searchText}
          onChangeText={handleSearch}
        />
      </View>

      <View style={{ marginTop: responsiveHeight(2), }}>
        <View style={{ marginTop: responsiveHeight(0), }}>
          {/* Categories */}
          {productCategories.length > 0 && (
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
          )}
        </View>

        <View style={{ marginTop: responsiveHeight(1.5), }}>
          {filteredProducts.length > 0 ? (
            <ScrollView style={[styles.productsList, { maxHeight: responsiveHeight(65) }]}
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
                <View style={styles.centerContainer}>
                  <ActivityIndicator size="large" color="#8A2BE2" />
                  <Text style={styles.loadingText}>Loading inventory...</Text>
                </View>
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
                  }}>No inventory found</Text>
                </View>
              ) : (
                filteredProducts.map((product) => ( //Changed from productsList to filteredProducts
                  <TouchableOpacity
                    key={product.productId}
                    onPress={() => handleProductPress(product)}
                  >
                    <View style={styles.productCard}>
                      <View style={styles.productInfo}>
                        <View style={{
                          flexDirection: 'row',
                          justifyContent: 'center',
                          alignItems: 'center',
                        }}>
                          <View style={{
                            width: responsiveWidth(10),
                            height: responsiveWidth(10),
                            borderRadius: responsiveWidth(5),
                            backgroundColor: '#F3EEFF',
                            justifyContent: 'center',
                            alignItems: 'center',
                            marginRight: responsiveWidth(2),
                          }}>
                            <MaterialCommunityIcons
                              name="cube-outline"
                              size={responsiveFontSize(2.5)} // Slightly larger size for visibility
                              color="#6643B5"
                            />
                          </View>

                          <Text style={styles.productName}>
                            <StringReduce
                              text={product.productName}
                              maxLength={20}
                            />
                          </Text>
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

                      <View style={styles.productFooter}>

                        <Text style={styles.productId}>{product.sku}</Text>
                        <Text style={styles.price}>₹ {formatIndianCurrency(product.price)}</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>
          ) : isLoadingProducts ? (
            <View style={styles.centerContainer}>
              <ActivityIndicator size="large" color="#8A2BE2" />
              <Text style={styles.loadingText}>Loading inventory...</Text>
            </View>
          ) : (
            <View style={[
              {
                marginTop: responsiveHeight(4.2),
                marginBottom: responsiveHeight(0)
              },
              isKeyboardVisible && {
                marginTop: responsiveHeight(0.5),
                marginBottom: responsiveHeight(50),
                paddingBottom: responsiveHeight(100),
                marginHorizontal: responsiveWidth(3.5)
              }
            ]}>
              <Image
                source={require('../../assets/Images/MaskGroup.png')}
                style={[styles.emptyStateImage, {
                  marginTop: isKeyboardVisible ? responsiveHeight(9) : responsiveHeight(12),
                }]}
              />
              {searchText ? (
                <>
                  <Text style={styles.emptyStateTitle}>No inventory found</Text>
                  <Text style={styles.emptyStateSubtitle}>
                    {/* No results found for your search */}
                    We couldn't find any employees matching "{searchText}"
                    {'\n'}Try adjusting your search or add a new employee.
                  </Text>
                </>
              ) : (
                <>
                  <Text style={styles.emptyStateTitle}>No Inventory added yet</Text>
                  <Text style={styles.emptyStateSubtitle}>
                    Looks like you haven't added any inventory yet.{'\n'}
                    Tap '+' to add a new inventory!
                  </Text>
                </>
              )}
            </View>
          )}
        </View>
      </View>

      {/* Scanner things 3 */}

      {/* Scanner Add */}
      {/* <TouchableOpacity onPress={onPressScannerIcon} style={{ marginLeft: 10 }}>
        <Icon name="qr-code-scanner" size={28} color="#273186" />
      </TouchableOpacity> */}


      <AddButton
        onPress={() => setIsModalVisible(true)}
        containerStyle={{ bottom: responsiveHeight(25), right: responsiveWidth(10), }} // override default position
      />

      {/* Scanner Things 4 */}

      {/* Scanner Modal */}
      {/* <Modal
        isVisible={isScannerVisible}
        onBackdropPress={toggleScannerModal}
        style={{ margin: 0, flex: 1, justifyContent: 'center', alignItems: 'center' }}
      >
        <View style={{ flex: 1, width: '100%' }}>
          <QRCodeScanner
            onRead={onSuccess}
            reactivate={true}
            showMarker={true}
            androidCameraPermissionOptions={{
              title: 'Permission to use camera',
              message: 'We need your permission to use your camera',
              buttonPositive: 'OK',
              buttonNegative: 'Cancel',
            }}
            topContent={<Text style={{ fontSize: 18, padding: 16, color: '#fff' }}>Scan QR code to fill inventory details</Text>}
            bottomContent={
              <TouchableOpacity onPress={toggleScannerModal} style={{ padding: 16 }}>
                <Text style={{ color: 'red' }}>Cancel</Text>
              </TouchableOpacity>
            }
          />
        </View>
      </Modal> */}

      {/* Add Product Modal */}
      <Modal
        isVisible={isModalVisible}
        animationIn="slideInUp"
        animationOut="slideOutDown"
        // onBackdropPress={() => setIsModalVisible(false)}
        // onBackdropPress={toggleAddProductModal}
        useNativeDriver={true}
        hideModalContentWhileAnimating={true}
        animationInTiming={300}
        animationOutTiming={300}
        backdropOpacity={0.3}
        style={{
          marginTop: responsiveHeight(15),
          justifyContent: 'flex-end',
          marginHorizontal: responsiveWidth(4.1),
        }}

      >
        <KeyboardAvoidingView
          behavior="padding"
          style={{ flex: 1 }}
        >
          <View style={{
            borderTopLeftRadius: responsiveWidth(5),
            borderTopRightRadius: responsiveWidth(5),
            overflow: 'hidden',
            backgroundColor: 'transparent',
            flex: 1,
            marginBottom: responsiveHeight(-3)
          }}>
            <LinearGradient
              colors={['#273186', '#E194D3']}
              start={{ x: 0.1, y: 0.1 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.modalHeader}
            >
              <Text style={styles.modalTitle}>
                {/* Add Product */}
                Add Inventory
              </Text>
            </LinearGradient>

            {/* <View style={styles.modalContent}> */}
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              style={{
                backgroundColor: '#fff',
                borderBottomLeftRadius: responsiveWidth(5),
                borderBottomRightRadius: responsiveWidth(5),
                paddingTop: responsiveHeight(1),
                paddingBottom: responsiveHeight(12),
                shadowColor: '#000',
                shadowOpacity: 0.08,
                shadowRadius: 8,
                elevation: 5,
                // marginBottom: responsiveHeight(5),
              }}
            >

              {/* Inventory Type Dropdown */}
              <View style={{ marginBottom: responsiveHeight(1), marginHorizontal: responsiveWidth(3.5) }}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1),
                }}>Inventory type *</Text>

                <DropdownComponentUI
                  data={inventoryTypes}
                  onFocus={() => { }}
                  onBlur={() => { }}
                  labelField="label"
                  valueField="value"
                  placeholder="Select inventory type"
                  widthPercent={84}
                  isMultiSelect={false}
                  showSearch={false}
                  value={productFormData.inventoryType}
                  onChange={(item) => {
                    handleInputChange('inventoryType', item.value);
                    setFormErrors({ ...formErrors, inventoryType: '' });
                  }}
                />
                {formErrors.inventoryType && (
                  <Text style={{
                    color: 'red',
                    fontSize: responsiveFontSize(1.4),
                    marginTop: responsiveHeight(1),
                    marginBottom: responsiveHeight(0),
                    marginLeft: responsiveWidth(1),
                  }}>{formErrors.inventoryType}</Text>
                )}
              </View>

              <View style={{ marginBottom: responsiveHeight(0), marginHorizontal: responsiveWidth(3.5), }}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1),
                }}>Select inventory category *</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: responsiveHeight(1) }}>

                  {productCategories.length > 0 ? (
                    <DropdownComponentUI
                      data={productCategories
                        .map(category => ({
                          categoryId: category.productCategoryId,
                          categoryName: capitalizeFirstLetter(category.productCategoryName),
                          disabled: false
                        }))}
                      onFocus={() => setShowProductCategoryDropdown(true)}
                      onBlur={() => setShowProductCategoryDropdown(false)}
                      labelField="categoryName"
                      valueField="categoryId"
                      placeholder="Select category"
                      searchPlaceholder="Search category"
                      widthPercent={70}
                      isMultiSelect={false}
                      showSearch={true}
                      value={selectedProductCategory?.categoryId}
                      onChange={(item) => {
                        if (!item.disabled) {
                          handleProductCategorySelect(item);
                          setFormErrors({ ...formErrors, category: '' });
                        }
                      }}
                    />
                  ) : (
                    <View style={{
                      backgroundColor: '#f5f5f5',
                      borderRadius: responsiveWidth(3),
                      paddingHorizontal: responsiveWidth(4),
                      height: responsiveHeight(6),
                      flex: 1,
                      borderWidth: 0,
                      justifyContent: 'center'
                    }}>
                      <Text style={{
                        color: '#888',
                        fontSize: responsiveFontSize(1.8)
                      }}>
                        No categories found
                      </Text>
                    </View>
                  )}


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
                  <Text style={{
                    color: 'red',
                    fontSize: responsiveFontSize(1.4),
                    marginTop: responsiveHeight(-0.5),
                    marginBottom: responsiveHeight(0),
                    marginLeft: responsiveWidth(1),
                  }}>{formErrors.category}</Text>
                )}
              </View>

              <View style={{ marginBottom: responsiveHeight(1) }}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  marginLeft: responsiveWidth(3.5),
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1)
                }}>Inventory name *</Text>
                <TextInput
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: responsiveHeight(1),
                    fontSize: responsiveFontSize(1.7),
                    marginHorizontal: responsiveWidth(3.5),
                    borderWidth: 0,
                    color: '#000',
                    fontWeight: '400'
                  }}
                  placeholder="Enter inventory name"
                  placeholderTextColor="grey"
                  value={productFormData.name}
                  onChangeText={(value) => handleInputChange('name', value)}
                />
                {formErrors.name && (
                  <Text style={{
                    color: 'red',
                    fontSize: 10,
                    marginLeft: responsiveWidth(3.5),
                    marginBottom: responsiveHeight(1),
                  }}>{formErrors.name}</Text>
                )}
              </View>

              <View style={{ marginBottom: responsiveHeight(1), marginHorizontal: responsiveWidth(3.5), }}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  // marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1),
                }}>Brand name *</Text>

                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: responsiveHeight(0) }}>
                  {brands.length > 0 ? (
                    <DropdownComponentUI
                      data={brands}
                      showSearch={true}
                      value={selectedBrand?.brandId}
                      onChange={(item) => {
                        handleBrandSelect(item);
                        setFormErrors({ ...formErrors, brand: '' });
                      }}
                      onFocus={() => setShowBrandDropdown(true)}
                      onBlur={() => setShowBrandDropdown(false)}
                      labelField="brandName"
                      valueField="brandId"
                      placeholder="Select brand"
                      searchPlaceholder="Search brand"
                      widthPercent={70}
                      isMultiSelect={false}
                    />
                  ) : (
                    <View style={{
                      backgroundColor: '#f5f5f5',
                      borderRadius: responsiveWidth(3),
                      paddingHorizontal: responsiveWidth(4),
                      height: responsiveHeight(6),
                      flex: 1,
                      borderWidth: 0,
                      justifyContent: 'center'
                    }}>
                      <Text style={{
                        color: '#888',
                        fontSize: responsiveFontSize(1.8)
                      }}>
                        No brand found
                      </Text>
                    </View>
                  )}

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
                {formErrors.brand && (
                  <Text style={{
                    color: 'red',
                    fontSize: responsiveFontSize(1.4),
                    marginTop: responsiveHeight(1),
                    marginBottom: responsiveHeight(0),
                    marginLeft: responsiveWidth(1),
                  }}>{formErrors.brand}</Text>
                )}
              </View>

              {/* Add Brand Modal */}
              <Modal
                isVisible={isAddBrandModalVisible}
                animationIn="slideInUp"
                animationOut="slideOutDown"
                // onBackdropPress={toggleAddBrand}
                useNativeDriver={true}
                hideModalContentWhileAnimating={true}
                animationInTiming={300}
                animationOutTiming={300}
                backdropOpacity={0.3}
                style={{
                  margin: 0,
                  justifyContent: 'flex-end',
                  marginHorizontal: responsiveWidth(4),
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
                    <Text style={{
                      color: '#666',
                      fontSize: responsiveFontSize(1.6),
                      fontWeight: '500',
                      // marginTop: responsiveHeight(1),
                      marginBottom: responsiveHeight(0),
                    }}>Brand name *</Text>
                    <TextInput
                      style={{
                        backgroundColor: '#f5f5f5',
                        borderRadius: responsiveWidth(3),
                        paddingHorizontal: responsiveWidth(4),
                        height: responsiveHeight(6),
                        marginBottom: responsiveHeight(1),
                        fontSize: responsiveFontSize(1.7),
                        borderWidth: 0,
                        color: '#000',
                        marginTop: responsiveHeight(1),
                      }}
                      placeholder="Enter brand name"
                      placeholderTextColor={'grey'}
                      value={brandName}
                      // onChangeText={text => {
                      //   setBrandName(text);
                      //   setBrandNameError('');
                      // }}
                      onChangeText={text => {
                        setBrandName(text);
                        const validationError = validateBrandName(text);
                        setBrandNameError(validationError || (!text.trim() ? '' : ''));
                      }}
                    />
                    {brandNameError ? (
                      <Text style={{
                        color: 'red',
                        fontSize: 10,
                        marginLeft: responsiveWidth(0),
                        marginBottom: responsiveHeight(1),
                      }}>{brandNameError}</Text>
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
                          <Text style={styles.UpdateText}>
                            {/* Add */}
                            {isAddingBrand ? 'Adding...' : 'Add'}
                          </Text>
                        </LinearGradient>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </Modal>

              <View style={{ marginBottom: responsiveHeight(0) }}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  marginLeft: responsiveWidth(3.5),
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1)
                }}>Price *</Text>
                <TextInput
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: responsiveHeight(1),
                    fontSize: responsiveFontSize(1.7),
                    marginHorizontal: responsiveWidth(3.5),
                    borderWidth: 0,
                    color: '#000',
                    fontWeight: '400'
                  }}
                  placeholder="Enter inventory price"
                  placeholderTextColor="grey"
                  keyboardType="numeric"
                  value={productFormData.price}
                  onChangeText={(value) => handleInputChange('price', value)}
                />
                {formErrors.price && (
                  <Text style={{
                    color: 'red',
                    fontSize: 10,
                    marginLeft: responsiveWidth(3.5),
                    marginBottom: responsiveHeight(1),
                  }}>{formErrors.price}</Text>
                )}
              </View>

              <View style={{ marginBottom: responsiveHeight(1) }}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  marginLeft: responsiveWidth(3.5),
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1)
                }}>Cost price *</Text>
                <TextInput
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: responsiveHeight(1),
                    fontSize: responsiveFontSize(1.7),
                    marginHorizontal: responsiveWidth(3.5),
                    borderWidth: 0,
                    color: '#000',
                    fontWeight: '400'
                  }}
                  placeholder="Enter cost price"
                  placeholderTextColor="grey"
                  keyboardType="numeric"
                  value={productFormData.costPrice}
                  onChangeText={(value) => handleInputChange('costPrice', value)}
                />
                {/* Optionally error bhi dikha sakte ho */}
                {formErrors.costPrice && (
                  <Text style={{
                    color: 'red',
                    fontSize: 10,
                    marginLeft: responsiveWidth(3.5),
                    marginBottom: responsiveHeight(1),
                  }}>{formErrors.costPrice}</Text>
                )}
              </View>


              <View style={{ marginBottom: responsiveHeight(1) }}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  marginLeft: responsiveWidth(3.5),
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1)
                }}>Stock quantity *</Text>
                <TextInput
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: responsiveHeight(1),
                    fontSize: responsiveFontSize(1.7),
                    marginHorizontal: responsiveWidth(3.5),
                    borderWidth: 0,
                    color: '#000',
                    fontWeight: '400'
                  }}
                  placeholder="Enter stock quantity"
                  placeholderTextColor="grey"
                  keyboardType="numeric"
                  value={productFormData.stock}
                  onChangeText={(value) => handleInputChange('stock', value)}
                />
                {formErrors.stock && (
                  <Text style={{
                    color: 'red',
                    fontSize: 10,
                    marginLeft: responsiveWidth(3.5),
                    marginBottom: responsiveHeight(1),
                  }}>{formErrors.stock}</Text>
                )}
              </View>

              <View style={{ marginBottom: responsiveHeight(10) }}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  marginLeft: responsiveWidth(3.5),
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1)
                }}>Stock keeping unit (SKU)</Text>
                <TextInput
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: responsiveHeight(1),
                    fontSize: responsiveFontSize(1.7),
                    marginHorizontal: responsiveWidth(3.5),
                    borderWidth: 0,
                    color: '#000',
                    fontWeight: '400',
                    textTransform: 'uppercase'
                  }}
                  placeholder="Enter SKU"
                  placeholderTextColor="grey"
                  value={productFormData.sku}
                  onChangeText={(value) => handleInputChange('sku', value.toUpperCase())}
                />
                {formErrors.sku && (
                  <Text style={{
                    color: 'red',
                    fontSize: 10,
                    marginLeft: responsiveWidth(3.5),
                    marginBottom: responsiveHeight(1),
                  }}>{formErrors.sku}</Text>
                )}
              </View>

              {/* Add Category Modal */}
              <Modal
                isVisible={isAddProductCategoryModalVisible}
                animationIn="slideInUp"
                animationOut="slideOutDown"
                // onBackdropPress={toggleAddProductCategory}
                useNativeDriver={true}
                hideModalContentWhileAnimating={true}
                animationInTiming={300}
                animationOutTiming={300}
                backdropOpacity={0.3}
                style={{
                  margin: 0,
                  justifyContent: 'flex-end',
                  marginHorizontal: responsiveWidth(4),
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
                    <Text style={{
                      color: '#666',
                      fontSize: responsiveFontSize(1.6),
                      fontWeight: '500',
                      // marginTop: responsiveHeight(1),
                      marginBottom: responsiveHeight(0),
                    }}>Category name *</Text>
                    <TextInput
                      style={{
                        backgroundColor: '#f5f5f5',
                        borderRadius: responsiveWidth(3),
                        paddingHorizontal: responsiveWidth(4),
                        height: responsiveHeight(6),
                        marginBottom: responsiveHeight(1),
                        fontSize: responsiveFontSize(1.7),
                        borderWidth: 0,
                        color: '#000',
                        marginTop: responsiveHeight(1),
                      }}
                      placeholder="Enter category name"
                      placeholderTextColor={'grey'}
                      value={productCategoryName}
                      // onChangeText={text => {
                      //   setProductCategoryName(text);
                      //   setProductCategoryNameError('');
                      // }}
                      onChangeText={text => {
                        setProductCategoryName(text);
                        const validationError = validateCategoryName(text);
                        setProductCategoryNameError(validationError || (!text.trim() ? '' : ''));
                      }}
                    />
                    {productCategoryNameError ? (
                      <Text style={{
                        color: 'red',
                        fontSize: 10,
                        marginLeft: responsiveWidth(0),
                        marginBottom: responsiveHeight(1),
                      }}>{productCategoryNameError}</Text>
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
                        //       Toast.show({
                        //         text1: 'Category created successfully',
                        //         type: 'success',
                        //         position: 'bottom',
                        //         visibilityTime: 3000,
                        //         autoHide: true,
                        //       });
                        //       fetchProductCategories(); // Refresh the categories list
                        //       setProductCategoryName('');
                        //       toggleAddProductCategory(); // Close the modal
                        //     } else {
                        //       throw new Error('Failed to create category');
                        //     }
                        //   } catch (error) {
                        //     console.error('Error creating category:', error);
                        //     Toast.show({
                        //       text1: 'Failed to create category',
                        //       type: 'error',
                        //       position: 'bottom',
                        //       visibilityTime: 3000,
                        //       autoHide: true,
                        //     });
                        //   }
                        // }}
                        onPress={async () => {
                          try {
                            if (!productCategoryName.trim()) {
                              setProductCategoryNameError('This field is required');
                              return;
                            }

                            // Check character limit
                            const categoryValidationError = validateCategoryName(productCategoryName);
                            if (categoryValidationError) {
                              setProductCategoryNameError(categoryValidationError);
                              return;
                            }

                            const response = await createProductCategory({
                              customerId: customerIds,
                              salonId: salonId,
                              productCategoryName: productCategoryName.trim()
                            });

                            if (response?.data) {
                              // Toast.show({
                              //   text1: 'Category created successfully',
                              //   type: 'success',
                              //   position: 'bottom',
                              //   visibilityTime: 3000,
                              //   autoHide: true,
                              // });
                              showToast(
                                'Success',
                                'Category created successfully',
                                'success'
                              )
                              fetchProductCategories();
                              setProductCategoryName('');
                              toggleAddProductCategory();
                            } else {
                              throw new Error('Failed to create category');
                            }
                          } catch (error) {
                            console.error('Error creating category:', error);
                            Toast.show({
                              text1: 'Failed to create category',
                              type: 'error',
                              position: 'bottom',
                              visibilityTime: 3000,
                              autoHide: true,
                            });
                          }
                        }}
                      >
                        <LinearGradient
                          colors={['#273186', '#E194D3']}
                          start={{ x: 0.1, y: 0.1 }}
                          end={{ x: 1, y: 0.5 }}
                          locations={[0, 1]}
                          style={styles.updateBtnGradient}
                        >
                          <Text style={styles.UpdateText}>
                            {/* Add */}
                            {isAddingCategory ? 'Adding...' : 'Add'}
                          </Text>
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
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <CustomToastModal />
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
    paddingTop: responsiveHeight(0.8),
    paddingBottom: responsiveHeight(1.6),
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuButton: {
    padding: responsiveWidth(2),
    marginLeft: responsiveWidth(2),
  },
  headerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: '#fff',
    fontSize: responsiveFontSize(2.4),
    fontWeight: 'bold',
    textAlign: 'center'
  },
  searchContainer: {
    height: responsiveHeight(5.5),
    backgroundColor: '#F5F5F8',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(4),
    marginTop: responsiveHeight(2),
    marginHorizontal: responsiveWidth(5.2),
    marginBottom: responsiveHeight(0),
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
    marginHorizontal: responsiveWidth(4.5),
    // paddingHorizontal: responsiveWidth(4),
    marginBottom: responsiveHeight(0),
    backgroundColor: '#fff'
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
    paddingHorizontal: responsiveWidth(3.5),
  },
  productCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: responsiveWidth(4),
    marginBottom: responsiveHeight(1),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: '#F5F5F8',
    marginHorizontal: responsiveWidth(1.5),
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
    bottom: responsiveHeight(25),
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
    justifyContent: 'center',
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
    color: '#000',
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(3.5),
    paddingVertical: 10,
    marginTop: responsiveHeight(-2),
    marginBottom: responsiveHeight(0),
    gap: responsiveWidth(4),
  },
  cancelButton: {
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#E8E7E7',
    flex: 1,
    // marginRight: responsiveWidth(2),
    height: responsiveHeight(6),
    justifyContent: 'center',
    alignItems: 'center',

  },
  cancelButtonText: {
    color: '#888282',
    fontWeight: '700',
    fontSize: responsiveFontSize(2)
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
    backgroundColor: '#fff',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    paddingTop: 20,
    paddingBottom: 10,
    paddingHorizontal: responsiveWidth(3.5),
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
    width: '100%',
    backgroundColor: '#fff',
    marginBottom: responsiveHeight(0),
    paddingTop: 14,
    marginHorizontal: responsiveWidth(0.5),
    gap: responsiveWidth(2),
  },
  CancalBtn: {
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1.5,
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
    borderRadius: 10,
    overflow: 'hidden',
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
    paddingTop: responsiveHeight(30),
    paddingBottom: responsiveHeight(35),
    //  backgroundColor: 'red'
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
    fontWeight: '500',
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
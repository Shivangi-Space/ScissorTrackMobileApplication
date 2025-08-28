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
import { getAllClientList, getAllEmployeeList, getProductCategoryList, createProductCategory, getSingleProduct, deleteProduct, updateProduct, getAllBrand, createBrand, getBarcodeForProduct } from '../../Store/Api';
import Icon from 'react-native-vector-icons/MaterialIcons';
import AppProfileScreenHeader from '../../@ui/app-header/AppProfileScreenHeader';
import { CustomToastModal, showToast } from '../../@ui/CustomToast/CustomToastModal';
import { launchImageLibrary } from 'react-native-image-picker';
import Ionicons from "react-native-vector-icons/Ionicons";
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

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
  // const handleUpdateInputChange = (field: string, value: string) => {
  //   setUpdateFormData(prev => ({
  //     ...prev,
  //     [field]: value
  //   }));
  //   // Clear error for the field being typed in
  //   setFormErrors(prev => ({
  //     ...prev,
  //     [field]: ''
  //   }));
  // };

  const validateSKUFormat = (sku) => {
    if (sku && !/^[A-Z0-9_-]+$/.test(sku)) {
      return 'Only uppercase letters, numbers, hyphens, and underscores are allowed';
    }
    return '';
  };

  const validateSKU = (sku) => {
    if (sku.length > 30) {
      return 'SKU cannot exceed 30 characters';
    } else {
      return validateSKUFormat(sku);
    }
  };

  const handleUpdateInputChange = (field: string, value: string) => {
    // Add character limit validation for inventory name
    if (field === 'name' && value.length > 100) {
      setFormErrors(prev => ({
        ...prev,
        [field]: 'Inventory name cannot exceed 100 characters'
      }));
      return; // Don't update the state if limit exceeded
    }

    // Add digit limit validation for price
    if (field === 'price' && value.length > 10) {
      setFormErrors(prev => ({
        ...prev,
        [field]: 'Price cannot exceed more than 10 digits'
      }));
      return; // Don't update the state if limit exceeded
    }

    if (field === 'costPrice' && value.length > 10) {
      setFormErrors(prev => ({
        ...prev,
        [field]: 'Cost price cannot exceed more than 10 digits'
      }));
      return;
    }


    // Add validation for stock operation quantity
    if (field === 'stockOperationQuantity' && value.length > 5) {
      setFormErrors(prev => ({
        ...prev,
        [field]: 'Stock quantity cannot be more than 5 digits'
      }));
      return;
    }

    if (field === 'stock' && value.length > 5) {
      setFormErrors(prev => ({
        ...prev,
        [field]: 'Stock Quantity cannot be more than 5 digits'
      }));
      return; // Don't update the state if limit exceeded
    }

    // Add character limit validation for SKU
    if (field === 'sku') {
      const skuError = validateSKU(value);
      if (skuError) {
        setFormErrors(prev => ({
          ...prev,
          sku: skuError
        }));
        return;
      }
      // Convert to uppercase if no error
      value = value.toUpperCase();
    }

    // Handle stock operation quantity
    if (field === 'stockOperationQuantity') {
      setStockOperationQuantity(value);
    } else {
      setUpdateFormData(prev => ({
        ...prev,
        [field]: value
      }));
    }
    // Clear error for the field being typed in
    setFormErrors(prev => ({
      ...prev,
      [field]: ''
    }));
  };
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

  const [selectedBrand, setSelectedBrand] = useState(null);
  const [showBrandDropdown, setShowBrandDropdown] = useState(false);
  const [brandList, setBrandList] = useState([]);
  const [isLoadingBrands, setIsLoadingBrands] = useState(false); // Add this line
  const [isAddBrandModalVisible, setIsAddBrandModalVisible] = useState(false);
  const [brandName, setBrandName] = useState('');
  const [brandNameError, setBrandNameError] = useState('');


  // const [updateFormData, setUpdateFormData] = useState({
  //   name: product?.productName || '-',
  //   brand: product?.brand || '-',
  //   price: product?.price?.toString() || '-',
  //   stock: product?.stockLevel?.toString() || '',
  //   category: product?.categoryId || '',
  // });

  const [updateFormData, setUpdateFormData] = useState({
    name: product?.productName || '-',
    brand: product?.brand || '-',
    price: product?.price?.toString() || '-',
    costPrice: product?.costPrice?.toString() || '',
    stock: product?.stockDetails?.stockQuantity?.toString() || '',
    currentStock: product?.stockDetails?.currentStock?.toString() || '',
    minimumStock: product?.stockDetails?.minimumStock?.toString() || '5',
    sku: product?.sku || '',
    category: product?.categoryId || ''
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

  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [isAddingBrand, setIsAddingBrand] = useState(false);
  const [isUpdatingProduct, setIsUpdatingProduct] = useState(false);

  const [customerGenderMap, setCustomerGenderMap] = useState({});
  const [employeeGenderMap, setEmployeeGenderMap] = useState({});
  const [isLoadingGenderData, setIsLoadingGenderData] = useState(false);

  // Newly implemented
  const [stockOperation, setStockOperation] = useState(''); // 'restock' or 'remove'
  const [stockOperationQuantity, setStockOperationQuantity] = useState('');

  // Barcode states
  const [barcodeBase64, setBarcodeBase64] = useState<string | null>(null);
  const [isBarcodeModalVisible, setBarcodeModalVisible] = useState(false);


  // const [formErrors, setFormErrors] = useState({
  //   name: '',
  //   brand: '',
  //   price: '',
  //   stock: '',
  //   category: ''
  // });

  const [formErrors, setFormErrors] = useState({
    name: '',
    brand: '',
    price: '',
    costPrice: '',
    stock: '',
    currentStock: '',
    minimumStock: '',
    category: '',
    sku: '',
    stockOperationQuantity: '',
  });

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
      const payload = {
        customerId: customerId?.trim(),
        salonId: salonId?.trim(),
        inventoryId: productDetails?.inventoryId,
        productId: product?.productId,
        productStatus: 'inActive',
      };

      if (!payload.customerId || !payload.salonId || !payload.inventoryId || !payload.productId) {
        Toast.show({
          type: 'error',
          text1: `Missing required fields: ${[!payload.customerId ? 'customerId' : '',
          !payload.salonId ? 'salonId' : '',
          !payload.inventoryId ? 'inventoryId' : '',
          !payload.productId ? 'productId' : ''].filter(Boolean).join(', ')}`,
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
        setIsLoading(false);
        return;
      }

      const response = await deleteProduct(payload);

      setDeleteModalVisible(false);

      // if (params.onDelete) {
      //   params.onDelete();
      // }

      // Navigate back to Inventory screen and pass param for success toast
      navigation.navigate('MainTabs', {
        screen: 'Inventory',
        params: { showDeletedToast: true, }
      });
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Failed to delete product',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    } finally {
      setIsLoading(false);
    }
  };


  const fetchBrands = async () => {
    try {
      const response = await getAllBrand(customerId, salonId);
      if (response?.data) {
        const formattedBrands = response.data
          .filter(brand => brand.brandStatus === 'active')
          .map(brand => ({
            brandId: brand.brandId,
            brandName: brand.brandName.charAt(0).toUpperCase() + brand.brandName.slice(1).toLowerCase()
          }));
        setBrandList(formattedBrands);
      }
    } catch (error) {
      console.error('Error fetching brands:', error);
    }
  };

  useEffect(() => {
    // console.log('Fetching barcode with:', customerId, salonId, product?.productId);

    const fetchBarcode = async () => {
      if (!customerId || !salonId || !product?.productId) {
        // console.log('Missing required params for barcode fetch');
        return;
      }
      try {
        const response = await getBarcodeForProduct(customerId, salonId, product.productId);
        // console.log('Barcode API response:', response);

        if (response?.barcode) {
          // Hamesha prefix ke sath hi state me save kar do
          setBarcodeBase64(`data:image/png;base64,${response.barcode}`);
        }
      } catch (error) {
        // console.error('Failed to fetch barcode:', error);
        showToast(
          'Error',
          'No barcode found for this inventory',
          'error'
        )
        setBarcodeBase64(null);
      }
    };

    if (customerId && salonId && product?.productId) {
      fetchBarcode();
    }
  }, [customerId, salonId, product?.productId]);


  useEffect(() => {
    if (customerId && salonId) {
      fetchBrands();
    }
  }, [customerId, salonId]);


  const toggleAddBrand = () => {
    if (isAddBrandModalVisible) {
      // Reset form when closing
      setBrandName('');
      setBrandNameError('');
    }
    setIsAddBrandModalVisible(!isAddBrandModalVisible);
  };

  const handleAddBrand = async () => {
    if (!brandName.trim()) {
      setBrandNameError('This field is required');
      return;
    }

    // Check character limit for brand name
    if (brandName.length > 50) {
      setBrandNameError('Brand name cannot exceed 50 characters');
      return;
    }

    try {
      setIsAddingBrand(true);
      const newBrand = {
        customerId: customerId,
        salonId: salonId,
        brandId: Date.now().toString(),
        brandName: brandName.trim(),
      };

      // console.log('Sending brand payload:', newBrand);
      const response = await createBrand(newBrand);
      // console.log('Brand creation response:', response);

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
        toggleAddBrand();
        setBrandName('');
        setIsAddBrandModalVisible(false);
        fetchBrands();
        setBrandList((prev) => [...prev, newBrand]);
        setSelectedBrand(newBrand);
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

  const handleBrandSelect = (brand) => {
    const formattedBrand = {
      ...brand,
      brandName: brand.brandName.charAt(0).toUpperCase() + brand.brandName.slice(1).toLowerCase()
    };
    setSelectedBrand(formattedBrand);
    setUpdateFormData(prev => ({
      ...prev,
      brand: formattedBrand.brandName
    }));
    setShowBrandDropdown(false);
    setFormErrors(prev => ({ ...prev, brand: '' }));
  };

  const fetchProductCategories = async () => {
    setIsLoadingProductCategories(true);
    try {
      const response = await getProductCategoryList(customerId, salonId);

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

  useEffect(() => {
    if (customerId && salonId) {
      fetchProductCategories();
    }
  }, [customerId, salonId, product?.categoryId]);

  const fetchProductDetails = async () => {
    if (!customerId || !salonId || !product?.productId) return;
    setIsLoadingProduct(true);
    try {
      console.log('SingleProduct API Request:', {
        customerId,
        salonId,
        productId: product?.productId
      });

      const response = await getSingleProduct(customerId, salonId, product?.productId);
      console.log('Full SingleProduct API Response:', JSON.stringify(response, null, 2));

      if (response?.data?.product) {
        const productData = response.data.product;
        setProductDetails(productData);

        // If API returned barcode image (base64 or URI)
        // if (productData.barcode) {
        //   setBarcodePreview(productData.barcode); // directly use base64 string from API
        //   setBarcodeBase64(productData.barcode);
        // }

        // Brand ko properly set kariye
        if (productData.brand) {
          const brandData = {
            brandId: productData.brand.brandId,
            brandName: productData.brand.brandName.charAt(0).toUpperCase() +
              productData.brand.brandName.slice(1).toLowerCase()
          };
          setSelectedBrand(brandData);
        }

        // Category ko properly set kariye - API response ke according
        if (productData.category) {
          const categoryData = {
            categoryId: productData.category.productCategoryId,
            categoryName: productData.category.categoryName // Ye categoryName hai, productCategoryName nahi
          };
          setSelectedProductCategory(categoryData);
        }

        // Form data ko properly update kariye
        setUpdateFormData({
          name: productData.productName || '',
          brand: productData.brand?.brandId || '',
          price: productData.price?.toString() || '',
          costPrice: productData.costPrice?.toString() || '',
          stock: productData.stockDetails?.stockQuantity?.toString() || '',
          currentStock: productData.stockDetails?.currentStock?.toString() || '',
          minimumStock: productData.stockDetails?.minimumStock?.toString() || '',
          sku: productData.sku || '',
          category: productData.category?.productCategoryId || ''
        });
      }

      // Lists ko update kariye
      setCustomerList(response.data.customerList || []);
      setEmployeeList(response.data.employeeList || []);

    } catch (error) {
      console.error('Error fetching product details:', error?.response?.data || error.message);
      Toast.show({
        text1: 'Failed to fetch product details',
        type: 'error',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    } finally {
      setIsLoadingProduct(false);
    }
  };

  useEffect(() => {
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

    // Check character limit for category name
    if (productCategoryName.length > 50) {
      setProductCategoryNameError('Category name cannot exceed 50 characters');
      return;
    }

    try {
      setIsAddingCategory(true);
      const response = await createProductCategory({
        customerId: customerId,
        salonId: salonId,
        productCategoryName: productCategoryName.trim(),
        productCategoryStatus: "active"
      });

      if (response?.data) {
        // Toast.show({
        //   text1: 'Category added successfully',
        //   type: 'success',
        //   position: 'bottom',
        //   visibilityTime: 3000,
        //   autoHide: true,
        // });
        showToast(
          'Succes',
          'Category created successfully',
          'success'
        )
        setProductCategoryName('');
        setIsAddProductCategoryModalVisible(false);
        fetchProductCategories();
      }
    } catch (error: any) {
      console.error('Error adding category:', error?.response?.data || error.message);
      Toast.show({
        text1: error?.response?.data?.message || 'Failed to add category',
        type: 'error',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    }
  };

  const handleBrandNameChange = (text: string) => {
    if (text.length > 50) {
      setBrandNameError('Brand name cannot exceed 50 characters');
    } else {
      setBrandNameError('');
    }
    setBrandName(text);
  };

  // Updated category name change handler
  const handleCategoryNameChange = (text: string) => {
    if (text.length > 50) {
      setProductCategoryNameError('Category name cannot exceed 50 characters');
    } else {
      setProductCategoryNameError('');
    }
    setProductCategoryName(text);
  };

  const cancelAddCategory = () => {
    setProductCategoryName('');
    setProductCategoryNameError('');
    setIsAddProductCategoryModalVisible(false);
  };

  // WIth new check handleUpdateProduct function:

  // const handleUpdateProduct = async () => {
  //   try {
  //     setIsUpdatingProduct(true);
  //     setIsLoading(true);

  //     if (!customerId || !salonId) {
  //       console.log('❌ Missing customerId or salonId');
  //       Toast.show({
  //         type: 'error',
  //         text1: 'Customer ID and Salon ID are required',
  //         position: 'bottom',
  //         visibilityTime: 3000,
  //         autoHide: true,
  //       });
  //       return;
  //     }

  //     const hasValidationErrors =
  //       formErrors.name ||
  //       formErrors.price ||
  //       formErrors.stock ||
  //       formErrors.sku;

  //     if (hasValidationErrors) {
  //       Toast.show({
  //         type: 'error',
  //         text1: 'Please fix the validation errors before updating',
  //         position: 'bottom',
  //         visibilityTime: 3000,
  //         autoHide: true,
  //       });
  //       return;
  //     }

  //     const brandIdToUse = selectedBrand?.brandId || productDetails?.brand?.brandId || null;
  //     const categoryIdToUse = selectedProductCategory?.categoryId || productDetails?.category?.productCategoryId || null;

  //     const errors = {
  //       name: !updateFormData.name ? 'This field is required' : '',
  //       brand: !brandIdToUse ? 'This field is required' : '',
  //       price: !updateFormData.price ? 'This field is required' : '',
  //       stock: !updateFormData.stock ? 'This field is required' : '',
  //       category: !categoryIdToUse ? 'This field is required' : '',
  //     };

  //     const missingFields = Object.entries(errors)
  //       .filter(([_, errorMsg]) => errorMsg !== '')
  //       .map(([field, _]) => field);

  //     if (missingFields.length > 0) {
  //       console.log('❌ Missing required fields:', missingFields);
  //       Toast.show({
  //         type: 'error',
  //         text1: 'All fields are required',
  //         position: 'bottom',
  //         visibilityTime: 3000,
  //         autoHide: true,
  //       });
  //       setFormErrors(errors);
  //       return;
  //     }

  //     const skuToUse = updateFormData.sku && updateFormData.sku.trim() !== ''
  //       ? updateFormData.sku.trim()
  //       : null;

  //        const stockDetailsPayload: any = {};

  //   // Compare old and new stockQuantity; only include if changed
  //   const originalStockQuantity = productDetails?.stockDetails?.stockQuantity != null
  //     ? productDetails.stockDetails.stockQuantity.toString()
  //     : '';
  //   if (updateFormData.stock !== originalStockQuantity) {
  //     stockDetailsPayload.stockQuantity = parseInt(updateFormData.stock);
  //   }
  //    // Always include minimumStock if present (you can adjust logic if needed)
  //   if (updateFormData.minimumStock) {
  //     stockDetailsPayload.minimumStock = parseInt(updateFormData.minimumStock);
  //   }

  //     const payload = {
  //       customerId: customerId.trim(),
  //       salonId: salonId.trim(),
  //       inventoryId: productDetails?.inventoryId,
  //       productId: productDetails?.productId,
  //       productName: updateFormData.name,
  //       brandId: brandIdToUse,
  //       sku: skuToUse,
  //       price: parseFloat(updateFormData.price),
  //       // stockDetails: {
  //       //   stockQuantity: parseInt(updateFormData.stock),
  //       //   currentStock: updateFormData.currentStock
  //       //     ? parseInt(updateFormData.currentStock)
  //       //     : null,
  //       //   minimumStock: updateFormData.minimumStock
  //       //     ? parseInt(updateFormData.minimumStock)
  //       //     : null,
  //       // },
  //       stockDetails: stockDetailsPayload,
  //       productCategoryId: categoryIdToUse,
  //     };

  //     console.log('🔄 Updating Product - Payload:', JSON.stringify(payload, null, 2));
  //     const response = await updateProduct(payload);
  //     console.log('✅ Product Update Response:', response);

  //     if (response?.statuscode === 6001 &&
  //       response?.message?.includes('Missing required fields')) {
  //       console.log('❌ API says missing required fields!');
  //       Toast.show({
  //         type: 'error',
  //         text1: `Missing required fields: ${[
  //           !payload.customerId?.trim() ? 'customerId' : '',
  //           !payload.salonId?.trim() ? 'salonId' : '',
  //           !payload.productId ? 'productId' : '',
  //           !payload.inventoryId ? 'inventoryId' : ''
  //         ].filter(Boolean).join(', ')}`,
  //         position: 'bottom',
  //         visibilityTime: 3000,
  //         autoHide: true,
  //       });
  //       return;
  //     }

  //     if (response) {

  //       // YE IMPORTANT HAI - Fresh data fetch kariye
  //       await fetchProductDetails();

  //       setUpdateModalVisible(false);
  //       showToast(
  //         'Success',
  //         'Inventory updated successfully',
  //         'success'
  //       );
  //       if (params.onUpdate) params.onUpdate();
  //     }

  //   } catch (error) {
  //     console.error('❌ Error updating product:', error);
  //     Toast.show({
  //       type: 'error',
  //       text1: error?.response?.data?.message || 'Failed to update product',
  //       position: 'bottom',
  //       visibilityTime: 3000,
  //       autoHide: true,
  //     });
  //   } finally {
  //     setIsUpdatingProduct(false);
  //     setIsLoading(false);
  //   }
  // };


  // const handleUpdateProduct = async () => {
  //   try {
  //     setIsUpdatingProduct(true);
  //     setIsLoading(true);
  //     if (!customerId || !salonId) {
  //       console.log('❌ Missing customerId or salonId');
  //       Toast.show({
  //         type: 'error',
  //         text1: 'Customer ID and Salon ID are required',
  //         position: 'bottom',
  //         visibilityTime: 3000,
  //         autoHide: true,
  //       });
  //       return;
  //     }

  //     const hasValidationErrors =
  //       formErrors.name ||
  //       formErrors.price ||
  //       formErrors.stock ||
  //       formErrors.sku;

  //     if (hasValidationErrors) {
  //       Toast.show({
  //         type: 'error',
  //         text1: 'Please fix the validation errors before updating',
  //         position: 'bottom',
  //         visibilityTime: 3000,
  //         autoHide: true,
  //       });
  //       return;
  //     }


  //     // Check for character limit errors before proceeding
  //     const hasCharacterLimitErrors =
  //       formErrors.name === 'Inventory name cannot exceed 100 characters' ||
  //       formErrors.price === 'Price cannot exceed more than 10 digits' ||
  //       formErrors.stock === 'Stock Quantity cannot be more than 5 digits' ||
  //       formErrors.sku === 'SKU cannot exceed 30 characters';

  //     if (hasCharacterLimitErrors) {
  //       Toast.show({
  //         type: 'error',
  //         text1: 'Please fix the validation errors before updating',
  //         position: 'bottom',
  //         visibilityTime: 3000,
  //         autoHide: true,
  //       });
  //       return;
  //     }

  //     const brandIdToUse =
  //       selectedBrand?.brandId || productDetails?.brand?.brandId || null;

  //     const categoryIdToUse =
  //       selectedProductCategory?.categoryId ||
  //       productDetails?.category?.productCategoryId ||
  //       null;

  //     const errors = {
  //       name: !updateFormData.name ? 'This field is required' : '',
  //       brand: !brandIdToUse ? 'This field is required' : '',
  //       price: !updateFormData.price ? 'This field is required' : '',
  //       stock: !updateFormData.stock ? 'This field is required' : '',
  //       category: !categoryIdToUse ? 'This field is required' : '',
  //     };

  //     const missingFields = Object.entries(errors)
  //       .filter(([_, errorMsg]) => errorMsg !== '')
  //       .map(([field, _]) => field);

  //     if (missingFields.length > 0) {
  //       console.log('❌ Missing required fields:', missingFields);
  //       Toast.show({
  //         type: 'error',
  //         text1: 'All fields are required',
  //         position: 'bottom',
  //         visibilityTime: 3000,
  //         autoHide: true,
  //       });
  //       setFormErrors(errors);
  //       return;
  //     }

  //     const skuToUse =
  //       updateFormData.sku && updateFormData.sku.trim() !== ''
  //         ? updateFormData.sku.trim()
  //         : null;

  //     const payload = {
  //       customerId: customerId.trim(),
  //       salonId: salonId.trim(),
  //       inventoryId: productDetails?.inventoryId,
  //       productId: productDetails?.productId,
  //       productName: updateFormData.name,
  //       brandId: brandIdToUse,
  //       sku: skuToUse,
  //       price: parseFloat(updateFormData.price),
  //       stockDetails: {
  //         stockQuantity: parseInt(updateFormData.stock),
  //         currentStock: updateFormData.currentStock
  //           ? parseInt(updateFormData.currentStock)
  //           : null,
  //         minimumStock: updateFormData.minimumStock
  //           ? parseInt(updateFormData.minimumStock)
  //           : null,
  //       },
  //       productCategoryId: categoryIdToUse,
  //     };

  //     console.log('🔄 Updating Product - Payload:', JSON.stringify(payload, null, 2));

  //     const response = await updateProduct(payload);
  //     console.log('✅ Product Update Response:', response);

  //     if (response?.statuscode === 6001 &&
  //       response?.message?.includes('Missing required fields')) {
  //       console.log('❌ API says missing required fields!');
  //       Toast.show({
  //         type: 'error',
  //         text1: `Missing required fields: ${[
  //           !payload.customerId?.trim() ? 'customerId' : '',
  //           !payload.salonId?.trim() ? 'salonId' : '',
  //           !payload.productId ? 'productId' : '',
  //           !payload.inventoryId ? 'inventoryId' : ''
  //         ].filter(Boolean).join(', ')}`,
  //         position: 'bottom',
  //         visibilityTime: 3000,
  //         autoHide: true,
  //       });
  //       return;
  //     }

  //     if (response) {
  //       showToast(
  //         'Success',
  //         'Inventory updated successfully',
  //         'success'
  //       )
  //       // fetchProductDetails();
  //       setUpdateModalVisible(false);
  //       if (params.onUpdate) params.onUpdate();
  //       // navigation.goBack();
  //     }
  //   } catch (error: any) {
  //     console.error('❌ Error updating product:', error);
  //     Toast.show({
  //       type: 'error',
  //       text1: error?.response?.data?.message || 'Failed to update product',
  //       position: 'bottom',
  //       visibilityTime: 3000,
  //       autoHide: true,
  //     });
  //   } finally {
  //     setIsUpdatingProduct(false);
  //     setIsLoading(false); // loader band karna jab update complete ho jaye
  //   }
  // };

  // const handleBarcodeUpload = async () => {
  //   try {
  //     const result = await launchImageLibrary({
  //       mediaType: "photo",
  //       includeBase64: true,
  //       maxHeight: 1024,
  //       maxWidth: 1024,
  //       quality: 0.7,
  //     });
  //     if (result.didCancel) return;
  //     if (result.errorMessage) {
  //       console.error("Image picker error:", result.errorMessage);
  //       return;
  //     }

  //     if (result.assets && result.assets.length > 0) {
  //       const selectedImage = result.assets[0];
  //       setBarcodePreview(selectedImage.uri || "");
  //       setBarcodeBase64(
  //         selectedImage.base64
  //           ? `data:${selectedImage.type};base64,${selectedImage.base64}`
  //           : ""
  //       );
  //     }
  //   } catch (error) {
  //     console.error("Barcode upload failed:", error);
  //   }
  // };

  const handleUpdateProduct = async () => {
    try {
      setIsUpdatingProduct(true);
      setIsLoading(true);

      if (!customerId || !salonId) {
        console.log('❌ Missing customerId or salonId');
        Toast.show({
          type: 'error',
          text1: 'Customer ID and Salon ID are required',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
        return;
      }

      const hasValidationErrors =
        formErrors.name ||
        formErrors.price ||
        formErrors.costPrice ||
        formErrors.sku ||
        formErrors.stockOperationQuantity;

      if (hasValidationErrors) {
        Toast.show({
          type: 'error',
          text1: 'Please fix the validation errors before updating',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
        return;
      }

      // Check for character limit errors before proceeding
      const hasCharacterLimitErrors =
        formErrors.name === 'Inventory name cannot exceed 100 characters' ||
        formErrors.price === 'Price cannot exceed more than 10 digits' ||
        formErrors.costPrice === 'Cost price cannot exceed more than 10 digits' ||
        formErrors.stockOperationQuantity === 'Stock quantity cannot be more than 5 digits' ||
        formErrors.sku === 'SKU cannot exceed 30 characters';

      if (hasCharacterLimitErrors) {
        Toast.show({
          type: 'error',
          text1: 'Please fix the validation errors before updating',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
        return;
      }

      const brandIdToUse =
        selectedBrand?.brandId || productDetails?.brand?.brandId || null;

      const categoryIdToUse =
        selectedProductCategory?.categoryId ||
        productDetails?.category?.productCategoryId ||
        null;

      // Updated validation for required fields
      const errors = {
        name: !updateFormData.name ? 'This field is required' : '',
        brand: !brandIdToUse ? 'This field is required' : '',
        price: !updateFormData.price ? 'This field is required' : '',
        costPrice: !updateFormData.costPrice ? 'This field is required' : '',
        category: !categoryIdToUse ? 'This field is required' : '',
        stockOperationQuantity: stockOperation && !stockOperationQuantity ? 'Stock quantity is required when operation is selected' : '',
      };

      // Check if stock operation is selected but quantity is missing
      if (stockOperation && !stockOperationQuantity) {
        errors.stockOperationQuantity = 'Stock quantity is required when operation is selected';
      }

      const missingFields = Object.entries(errors)
        .filter(([_, errorMsg]) => errorMsg !== '')
        .map(([field, _]) => field);

      if (missingFields.length > 0) {
        console.log('❌ Missing required fields:', missingFields);
        Toast.show({
          type: 'error',
          text1: 'All required fields must be filled',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
        setFormErrors(errors);
        return;
      }

      const skuToUse =
        updateFormData.sku && updateFormData.sku.trim() !== ''
          ? updateFormData.sku.trim()
          : null;

      // Create payload with conditional stockDetails
      const payload = {
        customerId: customerId.trim(),
        salonId: salonId.trim(),
        inventoryId: productDetails?.inventoryId,
        productId: productDetails?.productId,
        productName: updateFormData.name,
        brandId: brandIdToUse,
        sku: skuToUse,
        price: parseFloat(updateFormData.price),
        costPrice: parseFloat(updateFormData.costPrice),
        productCategoryId: categoryIdToUse,
        // barcodeImage: barcodeBase64 || "",
      };

      // Add stockDetails only if stock operation is selected
      if (stockOperation && stockOperationQuantity) {
        payload.stockDetails = {
          operation: stockOperation === 'restock' ? 'add' : 'remove',
          stockQuantity: parseInt(stockOperationQuantity)
        };
      }

      // Add minimum stock if provided
      if (updateFormData.minimumStock) {
        if (!payload.stockDetails) {
          payload.stockDetails = {};
        }
        payload.stockDetails.minimumStock = parseInt(updateFormData.minimumStock);
      }

      console.log('🔄 Updating Product - Payload:', JSON.stringify(payload, null, 2));

      const response = await updateProduct(payload);
      console.log('✅ Product Update Response:', response);

      if (response?.statuscode === 6001 &&
        response?.message?.includes('Missing required fields')) {
        console.log('❌ API says missing required fields!');
        Toast.show({
          type: 'error',
          text1: `Missing required fields: ${[
            !payload.customerId?.trim() ? 'customerId' : '',
            !payload.salonId?.trim() ? 'salonId' : '',
            !payload.productId ? 'productId' : '',
            !payload.inventoryId ? 'inventoryId' : ''
          ].filter(Boolean).join(', ')}`,
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
        return;
      }

      if (response) {
        showToast(
          'Success',
          'Inventory updated successfully',
          'success'
        )
        setUpdateModalVisible(false);
        await fetchProductDetails();
        if (params.onUpdate) params.onUpdate();
      }
    } catch (error: any) {
      console.error('❌ Error updating product:', error);
      Toast.show({
        type: 'error',
        text1: error?.response?.data?.message || 'Failed to update product',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    } finally {
      setIsUpdatingProduct(false);
      setIsLoading(false);
    }
  };

  const formatIndianCurrency = (num: number) => {
    return num.toLocaleString('en-IN');
  };

  // const resetUpdateForm = () => {
  //   setUpdateFormData({
  //     name: product?.productName || '-',
  //     brand: product?.brand || '-',
  //     price: product?.price?.toString() || '-',
  //     stock: product?.stockDetails?.stockQuantity?.toString() || '',
  //     currentStock: product?.stockDetails?.currentStock?.toString() || '',
  //     minimumStock:
  //       product?.stockDetails?.minimumStock != null &&
  //         product.stockDetails.minimumStock !== 0
  //         ? product.stockDetails.minimumStock.toString()
  //         : '',
  //     sku: product?.sku || '',
  //     category: product?.categoryId || product?.category?.productCategoryId || ''
  //   });
  //   setFormErrors({
  //     name: '',
  //     brand: '',
  //     price: '',
  //     stock: '',
  //     category: '',
  //     currentStock: '',
  //     minimumStock: ''
  //   });

  //   // Set the selected brand from product data
  //   if (product?.brand) {
  //     const brandData = {
  //       brandId: product.brand.brandId,
  //       brandName: product.brand.brandName
  //         ? product.brand.brandName.charAt(0).toUpperCase() + product.brand.brandName.slice(1).toLowerCase()
  //         : 'Unknown'
  //     };
  //     setSelectedBrand(brandData);
  //   }

  //   // Set the selected category from product data
  //   if (product?.category) {
  //     const categoryData = {
  //       categoryId: product.category.productCategoryId,
  //       categoryName: product.category.productCategoryName
  //         ? product.category.productCategoryName.charAt(0).toUpperCase() +
  //         product.category.productCategoryName.slice(1).toLowerCase()
  //         : 'Unknown'
  //     };
  //     setSelectedProductCategory(categoryData);
  //   }
  // };

  // const resetUpdateForm = () => {
  //   // API response ke according data set kariye
  //   const currentProduct = productDetails || product;

  //   setUpdateFormData({
  //     name: currentProduct?.productName || '',
  //     brand: currentProduct?.brand?.brandId || '',
  //     price: currentProduct?.price?.toString() || '',
  //     stock: currentProduct?.stockDetails?.stockQuantity?.toString() || '',
  //     currentStock: currentProduct?.stockDetails?.currentStock?.toString() || '',
  //     minimumStock: currentProduct?.stockDetails?.minimumStock != null &&
  //       currentProduct.stockDetails.minimumStock !== 0
  //       ? currentProduct.stockDetails.minimumStock.toString()
  //       : '',
  //     sku: currentProduct?.sku || '',
  //     category: currentProduct?.category?.productCategoryId || ''
  //   });

  //   setFormErrors({
  //     name: '',
  //     brand: '',
  //     price: '',
  //     stock: '',
  //     category: '',
  //     currentStock: '',
  //     minimumStock: '',
  //     sku: '',
  //   });

  //   // Brand set kariye
  //   if (currentProduct?.brand) {
  //     const brandData = {
  //       brandId: currentProduct.brand.brandId,
  //       brandName: currentProduct.brand.brandName
  //         ? currentProduct.brand.brandName.charAt(0).toUpperCase() +
  //         currentProduct.brand.brandName.slice(1).toLowerCase()
  //         : 'Unknown'
  //     };
  //     setSelectedBrand(brandData);
  //   }

  //   // Category set kariye - API response ke according
  //   if (currentProduct?.category) {
  //     const categoryData = {
  //       categoryId: currentProduct.category.productCategoryId,
  //       categoryName: currentProduct.category.categoryName // Ye categoryName hai
  //         ? currentProduct.category.categoryName.charAt(0).toUpperCase() +
  //         currentProduct.category.categoryName.slice(1).toLowerCase()
  //         : 'Unknown'
  //     };
  //     setSelectedProductCategory(categoryData);
  //   }
  // };

  const resetUpdateForm = () => {
    const currentProduct = productDetails || product;

    setUpdateFormData({
      name: currentProduct?.productName || '',
      brand: currentProduct?.brand?.brandId || '',
      price: currentProduct?.price?.toString() || '',
      costPrice: currentProduct?.costPrice?.toString() || '',
      currentStock: currentProduct?.stockDetails?.currentStock?.toString() || '',
      minimumStock: currentProduct?.stockDetails?.minimumStock != null &&
        currentProduct.stockDetails.minimumStock !== 0
        ? currentProduct.stockDetails.minimumStock.toString()
        : '',
      sku: currentProduct?.sku || '',
      category: currentProduct?.category?.productCategoryId || '',
    });

    // Reset stock operation states
    setStockOperation('');
    setStockOperationQuantity('');

    setFormErrors({
      name: '',
      brand: '',
      price: '',
      costPrice: '',
      stock: '',
      category: '',
      currentStock: '',
      minimumStock: '',
      sku: '',
      stockOperationQuantity: '',
    });

    // Brand set kariye
    if (currentProduct?.brand) {
      const brandData = {
        brandId: currentProduct.brand.brandId,
        brandName: currentProduct.brand.brandName
          ? currentProduct.brand.brandName.charAt(0).toUpperCase() +
          currentProduct.brand.brandName.slice(1).toLowerCase()
          : 'Unknown'
      };
      setSelectedBrand(brandData);
    }

    // Category set kariye
    if (currentProduct?.category) {
      const categoryData = {
        categoryId: currentProduct.category.productCategoryId,
        categoryName: currentProduct.category.categoryName
          ? currentProduct.category.categoryName.charAt(0).toUpperCase() +
          currentProduct.category.categoryName.slice(1).toLowerCase()
          : 'Unknown'
      };
      setSelectedProductCategory(categoryData);
    }
  };

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const storedCustomerId = await AsyncStorage.getItem('customerId');
        const storedSalonId = await AsyncStorage.getItem('salonId');

        if (storedCustomerId && storedSalonId) {
          setCustomerId(storedCustomerId);
          setSalonId(storedSalonId);
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      }
    };

    fetchUserData();
  }, []);

  const StockOperationSection = () => (
    <View style={{ marginBottom: responsiveHeight(1) }}>
      <Text style={{
        color: '#666',
        fontSize: responsiveFontSize(1.6),
        fontWeight: '500',
        marginTop: responsiveHeight(1),
        marginBottom: responsiveHeight(1)
      }}>Do you want to restock or remove stock?</Text>

      {/* Radio buttons */}
      <View style={{
        flexDirection: 'row',
        marginBottom: responsiveHeight(1.5),
        paddingHorizontal: responsiveWidth(2)
      }}>
        <TouchableOpacity
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginRight: responsiveWidth(8),
          }}
          onPress={() => {
            setStockOperation('restock');
            setStockOperationQuantity('');
            setFormErrors(prev => ({ ...prev, stockOperationQuantity: '' }));
          }}
        >
          <View style={{
            width: 20,
            height: 20,
            borderRadius: 10,
            borderWidth: 2,
            borderColor: stockOperation === 'restock' ? '#7E57C2' : '#ccc',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: responsiveWidth(2),
          }}>
            {stockOperation === 'restock' && (
              <View style={{
                width: 10,
                height: 10,
                borderRadius: 5,
                backgroundColor: '#7E57C2',
              }} />
            )}
          </View>
          <Text style={{
            fontSize: responsiveFontSize(1.7),
            color: '#000',
          }}>Restock</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            flexDirection: 'row',
            alignItems: 'center',
          }}
          onPress={() => {
            setStockOperation('remove');
            setStockOperationQuantity('');
            setFormErrors(prev => ({ ...prev, stockOperationQuantity: '' }));
          }}
        >
          <View style={{
            width: 20,
            height: 20,
            borderRadius: 10,
            borderWidth: 2,
            borderColor: stockOperation === 'remove' ? '#7E57C2' : '#ccc',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: responsiveWidth(2),
          }}>
            {stockOperation === 'remove' && (
              <View style={{
                width: 10,
                height: 10,
                borderRadius: 5,
                backgroundColor: '#7E57C2',
              }} />
            )}
          </View>
          <Text style={{
            fontSize: responsiveFontSize(1.7),
            color: '#000',
          }}>Remove stock</Text>
        </TouchableOpacity>
      </View>

      {/* Conditional quantity input */}
      {stockOperation && (
        <View>
          <Text style={{
            color: '#666',
            fontSize: responsiveFontSize(1.6),
            fontWeight: '500',
            marginBottom: responsiveHeight(1)
          }}>
            {stockOperation === 'restock' ? 'Restock quantity *' : 'Remove stock quantity *'}
          </Text>
          <TextInput
            style={[{
              backgroundColor: '#f5f5f5',
              borderRadius: responsiveWidth(3),
              paddingHorizontal: responsiveWidth(4),
              height: responsiveHeight(6),
              marginBottom: responsiveHeight(1),
              fontSize: responsiveFontSize(1.7),
              borderWidth: 0,
              color: '#000',
              fontWeight: '400'
            }, formErrors.stockOperationQuantity && styles.inputError]}
            placeholder={stockOperation === 'restock' ? 'Enter restock quantity' : 'Enter remove quantity'}
            placeholderTextColor="grey"
            keyboardType="numeric"
            value={stockOperationQuantity}
            onChangeText={(value) => handleUpdateInputChange('stockOperationQuantity', value)}
          />
          {formErrors.stockOperationQuantity && (
            <Text style={{
              color: 'red',
              fontSize: 10,
              marginBottom: responsiveHeight(1),
            }}>{formErrors.stockOperationQuantity}</Text>
          )}
        </View>
      )}
    </View>
  );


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

  // useEffect(() => {
  //   if (customerId && salonId && selectedTab === 'Customer') {
  //     getCustomerList(customerId, salonId);
  //   }
  // }, [selectedTab, customerId, salonId]);
  // const formattedCategoryName = product?.category?.categoryName
  //   ? product.category.categoryName.charAt(0).toUpperCase() + product.category.categoryName.slice(1)
  //   : 'N/A';
  const formattedCategoryName = productDetails?.category?.categoryName
    ? productDetails.category.categoryName.charAt(0).toUpperCase() +
    productDetails.category.categoryName.slice(1)
    : product?.category?.categoryName
      ? product.category.categoryName.charAt(0).toUpperCase() +
      product.category.categoryName.slice(1)
      : 'N/A';

  const capitalizeFirstLetter = (str) => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
  };
  const StringReduce = ({ text, maxLength = 20 }: { text: string; maxLength?: number }) => {
    if (!text) return null;

    const reducedText = text.length > maxLength
      ? `${text.substring(0, maxLength)}...`
      : text;

    return reducedText;
  };

  if (isLoading) {
    return (
      <View style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
      }}>
        <ActivityIndicator size="large" color='#8A2BE2' />
        <Text style={{
          color: '#8A2BE2',
          fontSize: 15,
          fontWeight: '500',
          marginTop: 10,
          textAlign: 'center'
        }}>
          Loading inventory details...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>

      <AppProfileScreenHeader
        // title={product?.productName || 'N/A'}
        title={productDetails?.productName || product?.productName || 'N/A'}
        subtitle={formattedCategoryName}
        renderRight={
          <>
            <TouchableOpacity
              onPress={() => setUpdateModalVisible(true)}
              style={styles.headerButton}
            >
              <Image
                source={require('../../assets/Icons/commonEdit.png')}
                style={{
                  height: 24,
                  width: 24,
                  tintColor: '#fff',
                }}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setDeleteModalVisible(true)}
              style={[styles.headerButton, { marginLeft: responsiveWidth(2) }]}
            >
              <Image
                source={require('../../assets/Icons/commonDelete.png')}
                style={{
                  height: 24,
                  width: 24,
                  tintColor: '#fff',
                }}
              />
            </TouchableOpacity>

            {/* Delete Confirmation Modal */}
            <Modal
              isVisible={isDeleteModalVisible}
              useNativeDriver
              hideModalContentWhileAnimating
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
          </>
        }
      />


      <View style={styles.cardContainer}>
        {/* First row */}
        <View style={styles.cardRow}>
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>Stock Quantity</Text>
              <Text style={styles.cardValue}>
                {/* {product?.stock || 0} */}
                {/* {productDetails?.stockLevel || product?.stock || 0} */}
                {productDetails?.stockDetails?.stockQuantity || product?.stockDetails?.stockQuantity || 0}
                {/* {productDetails?.stockDetails?.currentStock || product?.stockDetails?.currentStock || 0}  */}
              </Text>
            </View>
          </View>
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>Price</Text>
              <Text style={styles.cardValue}>₹ {formatIndianCurrency(productDetails?.price || product?.price || 0)}
                {/* {product?.price || 0} */}
              </Text>
            </View>
          </View>
        </View>

        {/* Second row */}
        <View style={styles.cardRow}>
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>Current Stock</Text>
              <Text style={styles.cardValue}>
                {productDetails?.stockDetails?.currentStock || product?.stockDetails?.currentStock || 0}
              </Text>
            </View>
          </View>

          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>Brand</Text>
              <Text style={styles.cardValue}>
                {/* {productDetails?.brandName
                  ? productDetails.brandName.charAt(0).toUpperCase() + productDetails.brandName.slice(1)
                  : product?.brand
                    ? product.brand.charAt(0).toUpperCase() + product.brand.slice(1)
                    : '-'} */}
                {productDetails?.brand?.brandName
                  ? productDetails.brand.brandName.charAt(0).toUpperCase() +
                  productDetails.brand.brandName.slice(1).toLowerCase()
                  : product?.brand?.brandName
                    ? product.brand.brandName.charAt(0).toUpperCase() +
                    product.brand.brandName.slice(1).toLowerCase()
                    : '-'}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {barcodeBase64 && (
        <TouchableOpacity
          activeOpacity={0.7}
          style={{ alignItems: 'center', marginVertical: 16 }}
          onPress={() => setBarcodeModalVisible(true)}
        >
          <Image
            source={{ uri: barcodeBase64 }}  // yahan prefix already included hai
            style={{
              width: 180,
              height: 60,
              resizeMode: 'contain',
              borderRadius: 8,
              backgroundColor: '#fff'
            }}
          />
          <Text style={{ color: '#888', marginTop: 6 }}>Tap to view details</Text>
        </TouchableOpacity>
      )}


      <Modal
        isVisible={isBarcodeModalVisible}
        // onBackdropPress={() => setBarcodeModalVisible(false)}
        useNativeDriver
      >
        <View
          style={{
            backgroundColor: '#fff',
            borderRadius: 16,
            padding: 20,
            shadowColor: '#000',
            shadowOpacity: 0.15,
            shadowRadius: 8,
            elevation: 5,
          }}
        >
          {/* Title */}
          <Text
            style={{
              fontWeight: '700',
              fontSize: 20,
              marginBottom: 16,
              textAlign: 'center',
              color: '#333',
            }}
          >
            Inventory Details
          </Text>
          {/* <TouchableOpacity
            onPress={() => setBarcodeModalVisible(false)}
            style={{
              backgroundColor: '#F9F9F9',
              height: responsiveHeight(3),
              width: responsiveWidth(5.9),
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 10,
            }}
          >
            <Text style={{ color: '#333' }}>
              {'\u00D7'}
            </Text>
          </TouchableOpacity> */}

          {/* Details List */}
          {[
            { label: 'Inventory Name', value: StringReduce({ text: capitalizeFirstLetter(productDetails?.productName) || '-' }) },
            { label: 'Category', value: StringReduce({ text: capitalizeFirstLetter(productDetails?.category?.categoryName) || '-' }) },
            { label: 'Stock', value: productDetails?.stockDetails?.stockQuantity || '-' },
            { label: 'Brand', value: StringReduce({ text: capitalizeFirstLetter(productDetails?.brand?.brandName) || '-' }) },
            { label: 'Purchase Price', value: `₹${productDetails?.costPrice || '-'}` },
            { label: 'Selling Price', value: `₹${productDetails?.price || '-'}` },
            { label: 'SKU', value: productDetails?.sku || '-' },
            { label: 'Date Created', value: productDetails?.dateCreated || '-' },
          ].map((item, index) => (
            <View
              key={index}
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginBottom: 10,
                paddingVertical: 6,
                borderBottomWidth: 0.5,
                borderColor: '#eee',
              }}
            >
              <Text style={{ fontWeight: '600', color: '#555' }}>{item.label}</Text>
              <Text style={{ color: '#333' }}>{item.value}</Text>
            </View>
          ))}

          {/* Close Button */}
          <TouchableOpacity
            style={{
              alignSelf: 'center',
              marginTop: 20,
              backgroundColor: '#E194D3',
              borderRadius: 10,
              paddingHorizontal: 24,
              paddingVertical: 10,
            }}
            onPress={() => setBarcodeModalVisible(false)}
          >
            <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600' }}>
              Close
            </Text>
          </TouchableOpacity>
        </View>
      </Modal>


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
        data={selectedTab === 'Customer' ? customerList : employeeList}

        keyExtractor={(item, index) => {
          if (!item) return `empty-${index}`;
          if (selectedTab === 'Customer' && item.clientId) {
            return `${item.clientId}-${index}`;
          }
          if (selectedTab === 'Employee' && item.employeeId) {
            return `${item.employeeId}-${index}`;
          }
          return `${index}`;
        }} item
        renderItem={({ item }) => {
          if (!item) return null;

          const getAvatarSource = () => {
            const gender = selectedTab === 'Customer' ? item?.clientGender : item?.employeeGender;
            if (gender?.toLowerCase() === 'male') {
              return require('../../assets/Icons/maleAvatar.png');
            } else if (gender?.toLowerCase() === 'female') {
              return require('../../assets/Icons/femaleAvatar.png');
            }
            return require('../../assets/Icons/userAvatar.png');
          };

          return (
            <TouchableOpacity style={styles.listItem}
              onPress={async () => {
                if (selectedTab === 'Customer') {
                  // Customer profile par jao, SingleCustomer screen me, client object ke sath
                  if (!item?.clientId) {
                    Toast.show({
                      text1: 'Invalid customer',
                      type: 'error',
                      position: 'bottom',
                    });
                    return;
                  }
                  // (Aap optional: status bhi check kar sakte, jaise SingleService me)
                  navigation.navigate('SingleCustomer', {
                    client: {
                      ...item,
                      customerId,
                      salonId,
                    },
                  });
                } else {
                  // Employee profile par jao, EmployeeProfile screen me
                  if (!item?.employeeId) {
                    Toast.show({
                      text1: 'Invalid employee',
                      type: 'error',
                      position: 'bottom',
                    });
                    return;
                  }

                  // Optional: aap fetchEmployeeProfile API call laga ke status check kar sakte hain.
                  navigation.navigate('EmployeeProfile', {
                    employeeId: item.employeeId,
                    customerId,
                    salonId,
                  });
                }
              }}
            >
              <View style={styles.avatarContainer}>
                <Image
                  source={getAvatarSource()}
                  style={styles.avatar}
                />
              </View>
              <View style={styles.listItemContent}>
                <Text style={styles.listItemName}>
                  {selectedTab === 'Customer'
                    ? (item?.clientName || 'Unknown Customer').charAt(0).toUpperCase() +
                    (item?.clientName || 'Unknown Customer').slice(1)
                    : (item?.employeeName || 'Unknown Employee').charAt(0).toUpperCase() +
                    (item?.employeeName || 'Unknown Employee').slice(1)}
                </Text>
                {/* <Text style={styles.listItemSubtext}>
                  {selectedTab === 'Customer'
                    ? `Products: ${item?.products?.reduce((sum, prod) => sum + (prod.quantity || 0), 0) || 0} | Total Amount: ${item?.products?.reduce((sum, prod) => sum + (prod.totalProductAmount || 0), 0) || 0}`
                    : `Products: ${item?.products?.reduce((sum, prod) => sum + (prod.quantity || 0), 0) || 0} | Commission: ${item?.products?.[0]?.commission || 'N/A'}`}
                </Text> */}
                <Text style={styles.listItemSubtext}>
                  {selectedTab === 'Customer'
                    ? `Products: ${item?.products?.reduce((sum, prod) => sum + (prod.quantity || 0), 0) || 0
                    } | Total Amount: ₹${formatIndianCurrency(
                      item?.products?.reduce(
                        (sum, prod) => sum + (prod.totalProductAmount || 0),
                        0
                      ) || 0
                    )
                    }`
                    : `Products: ${item?.products?.reduce((sum, prod) => sum + (prod.quantity || 0), 0) || 0
                    } | Commission: ${item?.products?.[0]?.commission
                      ? `₹${formatIndianCurrency(item?.products?.[0]?.commission)}`
                      : 'N/A'
                    }`}
                </Text>

              </View>
              <Image
                source={require('../../assets/Icons/arrowleft.png')}
                style={{
                  width: responsiveWidth(5),
                  height: responsiveWidth(5),
                  marginRight: responsiveWidth(2),
                  transform: [{ rotate: '180deg' }],
                }}
              />
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            {isLoadingProduct ? (
              <View style={styles.loaderContainer}>
                <ActivityIndicator size="large" color="#7D3C98" />
                <Text style={styles.loadingText}>
                  Loading {selectedTab === 'Customer' ? 'customers' : 'employees'}...
                </Text>
              </View>
            ) : (
              <Text style={styles.emptyText}>
                {selectedTab === 'Customer' ? 'No customer found' : 'No employee found'}
              </Text>
            )}
          </View>
        )}
        style={styles.list}
      />

      <Modal
        isVisible={isUpdateModalVisible}
        animationIn="slideInUp"
        animationOut="slideOutDown"
        // onBackdropPress={() => {
        //   setUpdateModalVisible(false);
        //   resetUpdateForm();
        // }}
        onShow={() => resetUpdateForm()}
        useNativeDriver={true}
        hideModalContentWhileAnimating={true}
        animationInTiming={300}
        animationOutTiming={300}
        backdropOpacity={0.3}
        style={{
          marginTop: responsiveHeight(15),
          justifyContent: 'flex-end',
          marginHorizontal: responsiveWidth(4.5),
        }}
      >
        <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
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
              style={[styles.modalHeader]}
            >
              <Text style={styles.modalTitle}>Update Inventory</Text>
            </LinearGradient>

            <View style={{
              flex: 1,
              backgroundColor: '#fff',
              shadowColor: '#000',
              shadowOpacity: 0.08,
              shadowRadius: 8,
              elevation: 5,
            }}>
              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{
                  paddingTop: responsiveHeight(1),
                  paddingBottom: responsiveHeight(10), // Extra padding for absolute buttons
                  paddingHorizontal: responsiveWidth(3.5),
                  shadowColor: '#000',
                  shadowOpacity: 0.08,
                  shadowRadius: 8,
                }}
              >

                <View style={{ marginBottom: responsiveHeight(0) }}>
                  <Text style={{
                    color: '#666',
                    fontSize: responsiveFontSize(1.6),
                    fontWeight: '500',
                    marginTop: responsiveHeight(1),
                    marginBottom: responsiveHeight(1),
                  }}>Select inventory category *</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: responsiveHeight(1) }}>
                    <Dropdown
                      style={[{
                        backgroundColor: '#f5f5f5',
                        borderColor: '#e5e5e5',
                        borderRadius: responsiveWidth(3),
                        paddingHorizontal: responsiveWidth(4),
                        height: responsiveHeight(6),
                        width: responsiveWidth(70),
                        borderWidth: 0,
                        color: '#000',
                        fontWeight: '400'
                      }, formErrors.category && styles.dropdownError]}
                      itemTextStyle={styles.dropdownItemText}
                      placeholderStyle={{
                        color: 'black',
                        fontSize: responsiveFontSize(1.8),
                      }}
                      selectedTextStyle={{
                        color: 'black',
                        fontSize: responsiveFontSize(1.8),
                      }}
                      containerStyle={{
                        borderRadius: responsiveWidth(2),
                        marginHorizontal: responsiveWidth(0.5),
                        marginVertical: responsiveHeight(0.2),
                      }}
                      inputSearchStyle={{
                        borderRadius: responsiveWidth(2)
                      }}
                      showsVerticalScrollIndicator={true}
                      activeColor="#E194D3"
                      data={productCategories}
                      maxHeight={responsiveHeight(40)}
                      labelField="categoryName"
                      valueField="categoryId"
                      placeholder={productDetails?.category?.categoryName || "Select category *"}
                      search
                      searchPlaceholder="Search category"
                      value={selectedProductCategory?.categoryId || updateFormData.category}
                      onFocus={() => setShowProductCategoryDropdown(true)}
                      onBlur={() => setShowProductCategoryDropdown(false)}
                      onChange={(item) => {
                        handleProductCategorySelect(item);
                        setFormErrors({ ...formErrors, category: '' });
                      }}
                      disable={isLoadingProductCategories}
                      iconStyle={{ tintColor: '#6643b5' }}
                      renderItem={(item) => {
                        const isSelected = item.categoryId === (selectedProductCategory?.categoryId || updateFormData.category);
                        return (
                          <View style={{
                            paddingVertical: responsiveHeight(1),
                            paddingHorizontal: responsiveWidth(3),
                            borderRadius: responsiveWidth(2),
                            backgroundColor: isSelected ? '#E194D3' : 'transparent',

                          }}>
                            <Text style={{
                              fontSize: responsiveFontSize(1.7),
                              color: isSelected ? '#fff' : '#000',
                              paddingVertical: responsiveHeight(0.5),
                              paddingLeft: responsiveWidth(2),
                            }}>
                              {item.categoryName}
                            </Text>
                          </View>
                        );
                      }}
                    />
                    <TouchableOpacity
                      onPress={() => setIsAddProductCategoryModalVisible(true)}
                      style={styles.addButton}
                    >
                      <LinearGradient
                        colors={['#E194D3', '#273186']}
                        start={{ x: 0.65, y: 0.95 }}
                        end={{ x: 0.41, y: 0.01 }}
                        locations={[0, 1]}
                        style={styles.addButtonGradient}
                      >
                        <Text style={styles.addButtonText}>+</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                  {formErrors.category && (
                    <Text style={styles.errorMessage}>{formErrors.category}</Text>
                  )}
                </View>

                <View style={{ marginBottom: responsiveHeight(1) }}>
                  <Text style={{
                    color: '#666',
                    fontSize: responsiveFontSize(1.6),
                    fontWeight: '500',
                    marginTop: responsiveHeight(1),
                    marginBottom: responsiveHeight(1)
                  }}>Inventory name *</Text>
                  <TextInput
                    style={[{
                      backgroundColor: '#f5f5f5',
                      borderRadius: responsiveWidth(3),
                      paddingHorizontal: responsiveWidth(4),
                      height: responsiveHeight(6),
                      marginBottom: responsiveHeight(1),
                      fontSize: responsiveFontSize(1.7),
                      borderWidth: 0,
                      color: '#000',
                      fontWeight: '400'
                    }, formErrors.name && styles.inputError]}
                    placeholder="Enter inventory name"
                    placeholderTextColor="grey"
                    value={updateFormData.name}
                    onChangeText={(value) => handleUpdateInputChange('name', value)}
                  />
                  {formErrors.name && (
                    <Text style={{
                      color: 'red',
                      fontSize: 10,
                      marginBottom: responsiveHeight(1),
                    }}>{formErrors.name}</Text>
                  )}
                </View>

                <View style={{ marginBottom: responsiveHeight(0) }}>
                  <Text style={{
                    color: '#666',
                    fontSize: responsiveFontSize(1.6),
                    fontWeight: '500',
                    // marginTop: responsiveHeight(1),
                    marginBottom: responsiveHeight(1),
                  }}>Brand name *</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: responsiveHeight(0) }}>
                    <Dropdown
                      style={[{
                        backgroundColor: '#f5f5f5',
                        borderRadius: responsiveWidth(3),
                        paddingHorizontal: responsiveWidth(4),
                        height: responsiveHeight(6),
                        flex: 1,
                        borderWidth: 0,
                      }, formErrors.brand && styles.dropdownError,]}
                      itemTextStyle={styles.dropdownItemText}
                      placeholderStyle={{
                        color: '#000',
                        fontSize: responsiveFontSize(1.8),
                      }}
                      selectedTextStyle={{
                        color: 'black',
                        fontSize: responsiveFontSize(1.8),
                      }}
                      containerStyle={{
                        borderRadius: responsiveWidth(2),
                        marginHorizontal: responsiveWidth(0.5),
                        marginVertical: responsiveHeight(0.2),
                      }}
                      showsVerticalScrollIndicator={true}
                      activeColor="#E194D3"
                      data={brandList}
                      maxHeight={responsiveHeight(40)}
                      labelField="brandName"
                      valueField="brandId"
                      placeholder={capitalizeFirstLetter(productDetails?.brand?.brandName || "Select brand *")}
                      search
                      searchPlaceholder="Search brand"
                      value={selectedBrand?.brandId || updateFormData.brand}
                      inputSearchStyle={{
                        borderRadius: responsiveWidth(2)
                      }}
                      onFocus={() => setShowBrandDropdown(true)}
                      onBlur={() => setShowBrandDropdown(false)}
                      onChange={(item) => {
                        handleBrandSelect(item);
                        setFormErrors({ ...formErrors, brand: '' });
                      }}
                      disable={isLoadingBrands}
                      iconStyle={{ tintColor: '#6643b5' }}
                      renderItem={(item, selected) => {
                        const isSelected = selectedBrand?.brandId === item.brandId || updateFormData.brand === item.brandId;

                        return (
                          <View
                            style={{
                              paddingVertical: responsiveHeight(1),
                              paddingHorizontal: responsiveWidth(4),
                              backgroundColor: isSelected ? '#E194D3' : 'transparent',
                              borderBottomWidth: 1,
                              borderBottomColor: '#eee',
                              borderRadius: responsiveWidth(2),
                            }}
                          >
                            <Text
                              style={{
                                color: isSelected ? '#fff' : '#000',
                                fontSize: responsiveFontSize(1.8),
                                paddingVertical: responsiveHeight(0.5),
                                paddingLeft: responsiveWidth(2),
                              }}
                            >
                              {item.brandName}
                            </Text>
                          </View>
                        );
                      }}
                    />
                    <TouchableOpacity
                      onPress={() => setIsAddBrandModalVisible(true)}
                      style={styles.addButton}
                    >
                      <LinearGradient
                        colors={['#E194D3', '#273186']}
                        start={{ x: 0.65, y: 0.95 }}
                        end={{ x: 0.41, y: 0.01 }}
                        locations={[0, 1]}
                        style={styles.addButtonGradient}
                      >
                        <Text style={styles.addButtonText}>+</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                  {formErrors.brand && (
                    <Text style={{
                      color: 'red',
                      fontSize: responsiveFontSize(1.4),
                      marginTop: responsiveHeight(1),
                      marginBottom: responsiveHeight(0),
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
                        value={brandName}
                        // onChangeText={text => {
                        //   setBrandName(text);
                        //   setBrandNameError('');
                        // }}
                        onChangeText={handleBrandNameChange}
                        placeholderTextColor='#333'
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
                          style={{
                            backgroundColor: '#fff',
                            borderRadius: 10,
                            borderWidth: 1.5,
                            borderColor: '#E8E7E7',
                            flex: 1,
                            marginRight: responsiveWidth(2),
                            height: responsiveHeight(6),
                            justifyContent: 'center',
                            alignItems: 'center',
                          }}
                          onPress={toggleAddBrand}
                        >
                          <Text style={{ color: '#888282', fontWeight: '700', fontSize: responsiveFontSize(2) }}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={{
                            flex: 1,
                            height: responsiveHeight(6),
                            borderRadius: 10,
                            overflow: 'hidden',
                          }}
                          onPress={handleAddBrand}
                        >
                          <LinearGradient
                            colors={['#273186', '#E194D3']}
                            start={{ x: 0.1, y: 0.1 }}
                            end={{ x: 1, y: 0.5 }}
                            locations={[0, 1]}
                            style={{
                              borderRadius: responsiveWidth(2),
                              height: responsiveHeight(6),
                              justifyContent: 'center',
                              alignItems: 'center',
                            }}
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
                    marginTop: responsiveHeight(1),
                    marginBottom: responsiveHeight(1)
                  }}>Purchase Price *</Text>
                  <TextInput
                    style={[{
                      backgroundColor: '#f5f5f5',
                      borderRadius: responsiveWidth(3),
                      paddingHorizontal: responsiveWidth(4),
                      height: responsiveHeight(6),
                      marginBottom: responsiveHeight(1),
                      fontSize: responsiveFontSize(1.7),
                      borderWidth: 0,
                      color: '#000',
                      fontWeight: '400'
                    }, formErrors.costPrice && styles.inputError]}
                    placeholder="Enter cost price"
                    placeholderTextColor="grey"
                    keyboardType="numeric"
                    value={updateFormData?.costPrice}
                    onChangeText={(value) => handleUpdateInputChange('costPrice', value)}
                  />
                  {formErrors.costPrice && (
                    <Text style={{
                      color: 'red',
                      fontSize: 10,
                      marginBottom: responsiveHeight(1),
                    }}>{formErrors.costPrice}</Text>
                  )}
                </View>

                <View style={{ marginBottom: responsiveHeight(0) }}>
                  <Text style={{
                    color: '#666',
                    fontSize: responsiveFontSize(1.6),
                    fontWeight: '500',
                    marginTop: responsiveHeight(1),
                    marginBottom: responsiveHeight(1)
                  }}>Selling price *</Text>
                  <TextInput
                    style={[{
                      backgroundColor: '#f5f5f5',
                      borderRadius: responsiveWidth(3),
                      paddingHorizontal: responsiveWidth(4),
                      height: responsiveHeight(6),
                      marginBottom: responsiveHeight(1),
                      fontSize: responsiveFontSize(1.7),
                      borderWidth: 0,
                      color: '#000',
                      fontWeight: '400'
                    }, formErrors.price && styles.inputError]}
                    placeholder="Enter inventory price"
                    placeholderTextColor="grey"
                    keyboardType="numeric"
                    value={updateFormData.price}
                    onChangeText={(value) => handleUpdateInputChange('price', value)}
                  />
                  {formErrors.price && (
                    <Text style={{
                      color: 'red',
                      fontSize: 10,
                      marginBottom: responsiveHeight(1),
                    }}>{formErrors.price}</Text>
                  )}
                </View>

                {/* Stock Quantity */}
                <StockOperationSection />

                {/* Minimum stock */}
                <View style={{ marginBottom: responsiveHeight(0) }}>
                  <Text style={{
                    color: '#666',
                    fontSize: responsiveFontSize(1.6),
                    fontWeight: '500',
                    marginTop: responsiveHeight(1),
                    marginBottom: responsiveHeight(1)
                  }}>Minimum stock</Text>
                  <TextInput
                    style={[
                      {
                        backgroundColor: '#f5f5f5',
                        borderRadius: responsiveWidth(3),
                        paddingHorizontal: responsiveWidth(4),
                        height: responsiveHeight(6),
                        marginBottom: responsiveHeight(1),
                        fontSize: responsiveFontSize(1.7),
                        borderWidth: 0,
                        color: '#000',
                        fontWeight: '400'
                      },
                      formErrors.minimumStock && styles.inputError,
                      {
                        color:
                          !updateFormData.minimumStock || updateFormData.minimumStock === '0'
                            ? 'grey'
                            : 'black',
                      },
                    ]}
                    placeholder="Enter minimum Stock "
                    placeholderTextColor="grey"
                    keyboardType="numeric"
                    value={
                      !updateFormData.minimumStock || updateFormData.minimumStock === '0'
                        ? ''
                        : updateFormData.minimumStock
                    }
                    onChangeText={(value) => handleUpdateInputChange('minimumStock', value)}
                  />
                </View>

                <View style={{ marginBottom: responsiveHeight(0) }}>
                  <Text style={{
                    color: '#666',
                    fontSize: responsiveFontSize(1.6),
                    fontWeight: '500',
                    marginTop: responsiveHeight(1),
                    marginBottom: responsiveHeight(1)
                  }}>Stock keeping unit (SKU)</Text>
                  <TextInput
                    style={[
                      {
                        backgroundColor: '#f5f5f5',
                        borderRadius: responsiveWidth(3),
                        paddingHorizontal: responsiveWidth(4),
                        height: responsiveHeight(6),
                        marginBottom: responsiveHeight(1),
                        fontSize: responsiveFontSize(1.7),
                        borderWidth: 0,
                        color: '#000',
                        fontWeight: '400',
                        textTransform: 'uppercase'
                      },
                      {
                        color:
                          !updateFormData.sku || updateFormData.sku === '0'
                            ? 'grey'
                            : 'black',
                      },
                    ]}
                    placeholder="Enter SKU"
                    placeholderTextColor="grey"
                    value={
                      !updateFormData.sku || updateFormData.sku === '0'
                        ? ''
                        : updateFormData.sku
                    }
                    // onChangeText={(value) => handleUpdateInputChange('sku', value)}
                    onChangeText={(value) => {
                      // Automatically convert to uppercase and update
                      const upperValue = value.toUpperCase();
                      handleUpdateInputChange('sku', upperValue);
                    }}
                    editable={true}
                  />
                  {formErrors.sku && (
                    <Text style={{
                      color: 'red',
                      fontSize: 10,
                      marginBottom: responsiveHeight(1),
                    }}>{formErrors.sku}</Text>
                  )}
                </View>

                {/* Barcode Image */}
                {/* <View style={{ marginBottom: responsiveHeight(2) }}>
                  <Text
                    style={{
                      color: "#666",
                      fontSize: responsiveFontSize(1.6),
                      fontWeight: "500",
                      marginTop: responsiveHeight(1),
                      marginBottom: responsiveHeight(1),
                    }}
                  >
                    Barcode Image
                  </Text>

                  <TouchableOpacity
                    onPress={handleBarcodeUpload}
                    style={{
                      flexDirection: "row",
                      backgroundColor: "#f5f5f5",
                      borderRadius: responsiveWidth(3),
                      paddingHorizontal: responsiveWidth(4),
                      marginHorizontal: responsiveWidth(0),
                      height: responsiveHeight(6),
                      marginBottom: responsiveHeight(1),
                      alignItems: "center",
                    }}
                  >
                    <Ionicons
                      name="cloud-upload-outline"
                      size={20}
                      color="grey"
                      style={{ marginRight: 10 }}
                    />
                    <Text
                      style={{
                        color: barcodePreview ? "#000" : "#888",
                        fontSize: responsiveFontSize(1.7),
                      }}
                    >
                      {barcodePreview ? "Barcode uploaded" : "Upload barcode image"}
                    </Text>
                  </TouchableOpacity>

                  {barcodePreview && (
                    <View
                      style={{
                        marginBottom: responsiveHeight(2),
                        borderRadius: responsiveWidth(3),
                        overflow: "hidden",
                      }}
                    >
                      <Image
                        source={{ uri: barcodePreview }}
                        style={{
                          width: "100%",
                          height: responsiveHeight(15),
                          borderRadius: responsiveWidth(3),
                        }}
                        resizeMode="contain"
                      />
                      <TouchableOpacity
                        onPress={() => {
                          setBarcodePreview(null);
                          setBarcodeBase64(null);
                        }}
                        style={{
                          position: "absolute",
                          top: responsiveHeight(1),
                          right: responsiveWidth(2),
                          backgroundColor: "rgba(0,0,0,0.5)",
                          borderRadius: responsiveWidth(2),
                          padding: responsiveWidth(1),
                        }}
                      >
                        <MaterialIcons name="close" size={20} color="#fff" />
                      </TouchableOpacity>
                    </View>
                  )}
                </View> */}


                {/* Add category modal */}
                <Modal
                  isVisible={isAddProductCategoryModalVisible}
                  animationIn="slideInUp"
                  animationOut="slideOutDown"
                  // onBackdropPress={cancelAddCategory}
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
                      style={{
                        paddingVertical: responsiveHeight(2),
                        borderTopLeftRadius: responsiveWidth(4),
                        borderTopRightRadius: responsiveWidth(4),
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Text style={styles.modalHeaderText}>Add Category</Text>
                    </LinearGradient>

                    <View style={styles.AddServiceBox}>
                      <Text style={{
                        color: '#666',
                        fontSize: responsiveFontSize(1.6),
                        fontWeight: '500',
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
                        value={productCategoryName}
                        // onChangeText={text => {
                        //   setProductCategoryName(text);
                        //   setProductCategoryNameError('');
                        // }}
                        onChangeText={handleCategoryNameChange}
                        placeholderTextColor='#333'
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
                          style={{
                            backgroundColor: '#fff',
                            borderRadius: 10,
                            borderWidth: 1.5,
                            borderColor: '#E8E7E7',
                            flex: 1,
                            marginRight: responsiveWidth(2),
                            height: responsiveHeight(6),
                            justifyContent: 'center',
                            alignItems: 'center',
                          }}
                          onPress={cancelAddCategory}
                        >
                          <Text style={{ color: '#888282', fontWeight: '700', fontSize: responsiveFontSize(2) }}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={{
                            flex: 1,
                            height: responsiveHeight(6),
                            borderRadius: 10,
                            overflow: 'hidden',
                          }}
                          onPress={handleAddCategory}
                        >
                          <LinearGradient
                            colors={['#273186', '#E194D3']}
                            start={{ x: 0.1, y: 0.1 }}
                            end={{ x: 1, y: 0.5 }}
                            locations={[0, 1]}
                            style={{
                              borderRadius: responsiveWidth(2),
                              height: responsiveHeight(6),
                              justifyContent: 'center',
                              alignItems: 'center',
                            }}
                          >
                            <Text style={{
                              color: '#fff',
                              fontWeight: '700',
                              fontSize: responsiveFontSize(2),
                            }}>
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

              {/* Absolute positioned buttons */}
              <View style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                backgroundColor: '#fff',
                padding: responsiveWidth(4),
                flexDirection: 'row',
                justifyContent: 'space-between',
                gap: responsiveWidth(2),
              }}>
                <TouchableOpacity
                  style={{
                    backgroundColor: '#fff',
                    borderRadius: 10,
                    borderWidth: 1.5,
                    borderColor: '#E8E7E7',
                    flex: 1,
                    marginRight: responsiveWidth(2),
                    height: responsiveHeight(6),
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                  onPress={() => setUpdateModalVisible(false)}
                >
                  <Text style={{
                    color: '#888282',
                    fontWeight: '700',
                    fontSize: responsiveFontSize(2),
                  }}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={{
                    flex: 1,
                    height: responsiveHeight(6),
                    borderRadius: 10,
                    overflow: 'hidden',
                  }}
                  onPress={handleUpdateProduct}
                >
                  <LinearGradient
                    colors={['#E194D3', '#273186']}
                    start={{ x: 0.65, y: 0.95 }}
                    end={{ x: 0.41, y: 0.01 }}
                    locations={[0, 1]}
                    style={{
                      height: responsiveHeight(6),
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                  >
                    <Text style={{
                      color: '#fff',
                      fontWeight: '700',
                      fontSize: responsiveFontSize(2),
                    }}>
                      {/* Update */}
                      {isUpdatingProduct ? 'Updating' : 'Update'}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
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
    // backgroundColor: '#fff',
  },
  headerGradient: {
    paddingTop: responsiveHeight(1),
    paddingBottom: responsiveHeight(3),
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(3),
    marginTop: responsiveHeight(1)
  },
  backButton: {
    marginLeft: responsiveWidth(1.8),
  },
  headerContent: {
    flex: 1,
    marginLeft: responsiveWidth(4),
  },
  headerTitle: {
    fontSize: responsiveFontSize(2.4),
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: responsiveFontSize(1.6),
    color: '#fff',
    opacity: 0.8,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  headerButton: {
    marginRight: responsiveWidth(3),
    marginTop: responsiveHeight(0.5),
  },
  cardContainer: {
    padding: responsiveWidth(4),
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: responsiveHeight(2),
    gap: responsiveWidth(2)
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
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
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
    borderTopLeftRadius: responsiveWidth(5),
    borderTopRightRadius: responsiveWidth(5),
    maxHeight: responsiveHeight(50),
  },
  modalHeader: {
    borderTopLeftRadius: responsiveWidth(5),
    borderTopRightRadius: responsiveWidth(5),
    paddingVertical: responsiveHeight(3),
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
    color: '#fff',
    fontWeight: '700',
    fontSize: responsiveFontSize(2),
    textAlign: 'center',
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
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    paddingTop: 20,
    paddingBottom: 10,
    paddingHorizontal: responsiveWidth(3.5),
  },
  deleteBtn: {
    backgroundColor: '#FF4444',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: responsiveWidth(4),
    borderTopRightRadius: responsiveWidth(4),
    overflow: 'hidden',
    maxHeight: responsiveHeight(85),
  },

  modalTitle: {
    color: '#fff',
    fontSize: responsiveFontSize(2.2),
    fontWeight: '700',
  },
  modalContent: {
    padding: responsiveWidth(4),
  },
  scrollContent: {
    paddingBottom: responsiveHeight(4),
  },
  input: {
    backgroundColor: '#f5f5f5',
    borderRadius: responsiveWidth(3),
    paddingHorizontal: responsiveWidth(4),
    height: responsiveHeight(6),
    fontSize: responsiveFontSize(1.8),
    color: '#000',
  },
  inputError: {
    borderWidth: 1,
    borderColor: 'red',
  },
  errorMessage: {
    color: 'red',
    fontSize: responsiveFontSize(1.4),
    marginTop: responsiveHeight(-0.5),
    marginBottom: responsiveHeight(0),
    marginLeft: responsiveWidth(1),
  },
  dropdown: {
    backgroundColor: '#f5f5f5',
    borderRadius: responsiveWidth(3),
    paddingHorizontal: responsiveWidth(4),
    height: responsiveHeight(6),
    flex: 1,
  },
  dropdownError: {
    borderWidth: 1,
    borderColor: 'red',
  },
  dropdownItemText: {
    color: '#000',
    fontSize: responsiveFontSize(1.8),
  },
  dropdownPlaceholder: {
    color: '#888',
    fontSize: responsiveFontSize(1.8),
  },
  dropdownSelectedText: {
    color: 'black',
    fontSize: responsiveFontSize(1.8),
  },
  dropdownContainer: {
    borderRadius: responsiveWidth(3),
    backgroundColor: '#FFFFFF',
    marginTop: 2,
    maxHeight: responsiveHeight(30),
  },
  dropdownEmptyMessage: {
    padding: responsiveHeight(2),
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropdownEmptyText: {
    fontSize: responsiveFontSize(1.8),
    color: '#666',
    textAlign: 'center',
  },
  addButton: {
    marginLeft: responsiveWidth(3),
    height: responsiveHeight(5),
    width: responsiveHeight(5),
    borderRadius: responsiveHeight(2.5),
    overflow: 'hidden',
  },
  addButtonGradient: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: responsiveFontSize(2.5),
    fontWeight: '400',
    textAlign: 'center',
    lineHeight: responsiveHeight(4),
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(3.5),
    paddingVertical: 10,
    marginTop: responsiveHeight(-2),
    marginBottom: responsiveHeight(0),
    gap: responsiveWidth(2),
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#F2F2F2',
    borderRadius: responsiveWidth(2),
    padding: responsiveWidth(3),
    marginRight: responsiveWidth(2),
  },
  cancelButtonText: {
    color: '#888282',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
    textAlign: 'center',
  },
  updateButton: {
    flex: 1,
    borderRadius: responsiveWidth(2),
    overflow: 'hidden',
    marginLeft: responsiveWidth(2),
  },
  updateButtonGradient: {
    padding: responsiveWidth(3),
  },
  updateButtonText: {
    color: '#fff',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default SingleProduct;
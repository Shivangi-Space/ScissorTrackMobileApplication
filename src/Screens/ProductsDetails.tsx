/* eslint-disable react-hooks/exhaustive-deps */
import {
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Pressable,
  Platform,
} from 'react-native';
// import _ from 'lodash';

import {Avatar} from '@rneui/themed';

import Modal from 'react-native-modal';
import Icon from 'react-native-vector-icons/AntDesign';
import Toast from 'react-native-toast-message';

import React, {useContext, useEffect, useState} from 'react';
import Snackbar from 'react-native-snackbar';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import Edit from 'react-native-vector-icons/Ionicons';
import Delete from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import {
  createProduct,
  deleteProduct,
  getAllBrand,
  getAllProducts,
  getAllVendor,
  updateProduct,
} from '../Store/Api';
import * as yup from 'yup';
import {Dropdown} from 'react-native-element-dropdown';
import {ActivityIndicator} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {AuthContext} from './Context/authContext';
import {useNavigation} from '@react-navigation/native';
import {RootStackParamList} from '../Navigation/AuthStack';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';

interface AddVendorProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'AddEmployee'>;
}

const ProductsDetails = ({navigation}: AddVendorProps) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [filteredProduct, setFilteredProduct] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [isLoading, setLoading] = useState(true);
  const [productList, setProductList] = useState([]);
  const [vendorList, setVendorList] = useState([]);
  const [vendorNameList, setVendorNameList] = useState<any>([]);
  const [brandList, setBrandList] = useState([]);
  const [brandNameList, setBrandNameList] = useState<any>([]);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteData, setDeleteData] = useState({});
  const [filteredBrand, setFilteredBrand] = useState([]);
  const [addModalVisible, setAddModalVisible] = useState(true);
  const [isProductVisible, setProductVisible] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [salonId, setSalonId] = useState<string | null>('');
  const [customerId, setcustomerId] = useState<string | null>('');
  let customerIdw: any;
  let salonIds: any;

  const [org, setOrg]: any = useContext(AuthContext);
  const [idSalon, setIdSalon] = useState<any>();
  useEffect(() => {
    if (org) {
      setIdSalon(org.salonId);
    }
  }, [org]);

  const [productData, setProductData] = useState<any>({
    customerId: customerId,
    salonId: idSalon,
    productName: '',
    Barcode: '',
    costPrice: '',
    fullPrice: '',
    sellPrice: '',
    productDescription: '',
    brandId: '',
    vendorId: '',
    productCategoryId: '',
    availableStock: {
      retail: {
        retailStock: '',
      },
      inHouse: {
        inHouseStock: '',
      },
    },
  });
  const [validationErrors, setValidationErrors] = useState({
    customerId: customerId,
    salonId: idSalon,
    productName: '',
    Barcode: '',
    costPrice: '',
    fullPrice: '',
    sellPrice: '',
    productDescription: '',
    brandId: '',
    vendorId: '',
    productStatus: '',
    productCategoryId: '',
    availableStock: {
      retail: {
        retailStock: '',
      },
      inHouse: {
        inHouseStock: '',
      },
    },
  });

  const getList = async (customerId: any, idSalon: any) => {
    try {
      const response = await getAllProducts(customerId, idSalon);
      if (response?.data.length > 0) {
        setProductList(response.data);
      }
      if (response?.data.length > 0) {
        setFilteredProduct(
          response?.data?.filter((d: any) => d.productStatus == 'active'),
        );
      }
      setLoading(false);
    } catch (error: any) {
      console.log('error', error);
    }
  };

  const getVendorList = async (customerId: any, idSalon: any) => {
    try {
      const response = await getAllVendor(customerId, idSalon);
      if (response.data.length > 0) {
        // Filter out inactive vendors
        const activeVendors = response.data.filter(
          (d: any) => d.vendorStatus === 'active',
        );
        setVendorList(activeVendors);
      }
      setLoading(false);
    } catch (error: any) {
      console.log('error', error);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      getVendorList(customerId, idSalon);
    });

    return unsubscribe;
  }, [navigation, customerId, idSalon]);

  const getBrandList = async (customerId: any, idSalon: any) => {
    try {
      const response = await getAllBrand(customerId, idSalon);
      if (response.data.length > 0) {
        const activeBrand = response.data.filter(
          (d: any) => d.brandStatus === 'active',
        );
        setBrandList(activeBrand);
      }
    } catch (error: any) {
      console.log('error', error);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      // Fetch vendor list when component gains focus (i.e., navigated to)
      getBrandList(customerId, idSalon);
    });

    // Return cleanup function to unsubscribe from event listener
    return unsubscribe;
  }, [navigation, customerId, idSalon]);

  useEffect(() => {
    if (customerId && idSalon) {
      getList(customerId, idSalon);
    }
    if (customerId && idSalon) {
      getVendorList(customerId, idSalon);
    }
    if (customerId && idSalon) {
      getBrandList(customerId, idSalon);
    }
  }, [customerId, idSalon]);

  // const handleInputChange = (key: any, value: any) => {
  //   setProductData({...productData, [key]: value});
  //   setValidationErrors({...validationErrors, [key]: ''});
  // };

  const handleInputChange = (keyPath: string, value: any) => {
    const keys = keyPath.split('.');

    // if (['costPrice', 'fullPrice', 'sellPrice','retailStock'].includes(keys[keys.length - 1])) {
    //   value = parseInt(value) || 0;
    // }

    setProductData((prevState: any) => {
      let newState = {...prevState};
      let currentState = newState;

      keys.forEach((key, index) => {
        if (index === keys.length - 1) {
          currentState[key] = value;
        } else {
          currentState = currentState[key];
        }
      });

      return newState;
    });

    setValidationErrors(prevState => ({
      ...prevState,
      [keys[keys.length - 1]]: '',
    }));
  };

  const toggleModal = async () => {
    setProductVisible(!isProductVisible);
    await getVendorList(customerId, idSalon);
    await getBrandList(customerId, idSalon);
    setProductData({
      customerId: customerId,
      salonId: idSalon,
      productName: '',
      Barcode: '',
      costPrice: '',
      fullPrice: '',
      sellPrice: '',
      productDescription: '',
      brandId: '',
      vendorId: '',
      brandName: '',
      vendorName: '',
      productCategoryId: '',
      availableStock: {
        retail: {
          retailStock: '',
        },
        inHouse: {
          inHouseStock: '',
        },
      },
    });
    setValidationErrors({
      customerId: customerId,
      salonId: idSalon,
      productName: '',
      Barcode: '',
      costPrice: '',
      fullPrice: '',
      sellPrice: '',
      productDescription: '',
      brandId: '',
      vendorId: '',
      productStatus: '',
      productCategoryId: '',
      availableStock: {
        retail: {
          retailStock: '',
        },
        inHouse: {
          inHouseStock: '',
        },
      },
    });
    setBrandNameList('');
    setVendorNameList('');
  };

  const [active, setActive] = useState([]);
  const activeData = (productList: any) => {
    const res = productList.filter((e: any) => {
      return e.productStatus === 'active';
    });
    setActive(res);
  };

  useEffect(() => {
    activeData(productList);
  }, [productList]);

  const handleSearch = (text: any) => {
    setSearchText(text);
    const filteredList = productList.filter(
      (product: any) =>
        product.productName &&
        product.productName.toLowerCase().includes(text.toLowerCase()),
    );

    setFilteredProduct(filteredList);
  };

  const productFormSchema = yup.object().shape({
    productName: yup
      .string()
      .matches(
        /^[A-Za-z]+(\s*[A-Za-z]*)*$/,
        'Only alphabet characters are allowed with spaces between names',
      )
      .max(25, 'Product name must be 25 characters')
      .required('Product name is required'),
    fullPrice: yup
      .string()
      .max(20, 'Must be at most 20 characters')
      .matches(/^[0-9]+$/, 'Contains only Number')
      .required('Product MRP Price required'),

    sellPrice: yup
      .string()
      .max(20, 'Must be at most 20 characters')
      .matches(/^[0-9]+$/, 'Contains only Number')
      .required('Product Selling Price required'),

    costPrice: yup
      .string()
      .max(20, 'Must be at most 20 characters')
      .matches(/^[0-9]+$/, 'Contains only Number')
      .required('Product Cost Price required'),
  });

  const updateProductPop = async (value: any) => {
    setModalVisible(true);
    setProductData({
      ...value,
      stockId: value.availableStock.filter(
        (row: any) => row?.productAmountStatus != 'inActive',
      )[0].stockId,
      availableStock: {
        retail: {
          retailStock: Number(
            value.availableStock.filter(
              (row: any) => row?.productAmountStatus != 'inActive',
            )[0].retailStock || 0,
          ),
        },
      },
    });
  };
  const ProductPopoff = async () => {
    setModalVisible(false);
    setProductData({
      customerId: customerId,
      salonId: idSalon,
      productId: '',
      stockId: '',
      brandId: '',
      productName: '',
      productStatus: '',
      Barcode: '',
      costPrice: 0,
      fullPrice: 0,
      sellPrice: 0,
      productDescription: '',
      vendorId: '',
      brandName: '',
      vendorName: '',
      availableStock: {
        retail: {
          retailStock: 0,
        },
      },
    });
  };

  const debounce = (func: any, wait: any) => {
    let timeout: any;
    return function (...args: any) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  };

  const handleBrandChange = (item: any) => {
    setBrandNameList(item.brandId);
    setProductData((prevData: any) => ({
      ...prevData,
      brandId: item.brandId,
    }));

    setValidationErrors(prevErrors => ({
      ...prevErrors,
      brandId: '',
    }));
  };

  const handleVendorChange = (item: any) => {
    setBrandNameList(item.vendorId);
    setProductData((prevData: any) => ({
      ...prevData,
      vendorId: item.vendorId,
    }));

    setValidationErrors(prevErrors => ({
      ...prevErrors,
      vendorId: '',
    }));
  };
  const handleSubmit = async () => {
    try {
      setIsAdding(true);
      setIsAdding(true);
      await productFormSchema.validate(productData, {abortEarly: false});
      await createProduct(productData);
      await getList(customerId, idSalon);
      toggleModal();
      setProductData({
        customerId: customerId,
        salonId: idSalon,
        productName: '',
        Barcode: '',
        costPrice: '',
        fullPrice: '',
        sellPrice: '',
        productDescription: '',
        brandId: '',
        productStatus: '',
        vendorId: '',
        productCategoryId: '',
        availableStock: {
          retail: {
            retailStock: 0,
          },
          inHouse: {
            inHouseStock: 0,
          },
        },
      });
      Toast.show({
        text1: 'Product Created Successfully ',
        text1Style: {fontSize: 16},
        type: 'success',
        position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
      });
    } catch (error) {
      if (error instanceof yup.ValidationError) {
        const errors: any = {};
        error.inner.forEach((e: any) => {
          errors[e.path] = e.message;
        });
        setValidationErrors(errors);
        Toast.show({
          text1: 'Form Validation Error',
          text2: 'Please correct the following issues before submitting:',
          text1Style: {fontSize: 18, color: 'red'},
          text2Style: {fontSize: 11, color: 'red'},
          type: 'error',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
      } else {
        console.error('validation error:', error);
      }
    } finally {
      setIsAdding(false);
    }
  };
  const debouncedhandleSubmit = debounce(handleSubmit, 1000);

  const handleUpdate = async () => {
    try {
      setIsAdding(true);
      await productFormSchema.validate(productData, {abortEarly: false});
      await updateProduct(productData);
      await getList(customerId, idSalon);
      setProductData({
        customerId: customerId,
        salonId: idSalon,
        productName: '',
        Barcode: '',
        costPrice: '',
        fullPrice: '',
        sellPrice: '',
        productDescription: '',
        brandId: productData,
        brandName: '',
        vendorName: '',
        vendorId: productData,
        productStatus: '',
        productCategoryId: '',
        availableStock: {
          retail: {
            retailStock: '',
          },
          inHouse: {
            inHouseStock: '',
          },
        },
      });
      setModalVisible(false);

      Toast.show({
        text1: 'Product updated successfully',
        text1Style: {fontSize: 16},
        type: 'info',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    } catch (error) {
      if (error instanceof yup.ValidationError) {
        const errors: any = {};
        error.inner.forEach((e: any) => {
          errors[e.path] = e.message;
        });
        setValidationErrors(errors);
        Toast.show({
          text1: 'Form Validation Error',
          text2: 'Please correct the following issues before submitting:',
          text1Style: {fontSize: 18, color: 'red'},
          text2Style: {fontSize: 11, color: 'red'},
          type: 'error',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
      } else {
        console.error('validation error:', error);
      }
    } finally {
      setIsAdding(false);
    }
  };
  const debouncedhandleUpdate = debounce(handleUpdate, 1000);

  const handleDeleteProduct = async () => {
    try {
      setDeleteModalVisible(false);
      await deleteProduct(deleteData);
      await getList(customerId, idSalon);

      Toast.show({
        text1: 'Product Deleted Successfully ',
        text1Style: {fontSize: 16},
        type: 'error',
        position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
      });
    } catch (error) {
      console.log(error);
    }
  };
  const debouncedHandleDelete = debounce(handleDeleteProduct, 100);

  const handleDelete = async (value: any) => {
    setDeleteModalVisible(true);
    const productDelete = {
      customerId: value?.customerId,
      salonId: value?.salonId,
      productId: value?.productId,
      productStatus: 'inActive',
    };
    setDeleteData(productDelete);
  };
  const getSalonIdFromLocalStorage = async () => {
    try {
      customerIdw = await AsyncStorage.getItem('customerId');
      salonIds = await AsyncStorage.getItem('salonId');

      setSalonId(idSalon);
      setcustomerId(customerIdw);
    } catch (err) {
      console.log(err);
    }
  };
  useEffect(() => {
    getSalonIdFromLocalStorage();
  }, []);

  useEffect(() => {
    setProductData({
      ...productData,
      customerId: customerId,
      salonId: idSalon,
    });
  }, [customerId, idSalon]);

  return (
    <View style={styles.container}>
      <View
        style={{
          top: responsiveHeight(1),
          height: responsiveHeight(9),
        }}>
        <View style={styles.FirstFlex}>
          <View style={styles.searchInput}>
            <Image
              source={require('../assets/Icons/Vector.png')}
              style={styles.searchImg}
            />
            <TextInput
              style={styles.textInput}
              placeholder="Search"
              placeholderTextColor={'grey'}
              onChangeText={handleSearch}
              value={searchText}
            />
          </View>

          <TouchableOpacity onPress={toggleModal}>
            <View style={styles.AddButton}>
              <Text style={styles.AddText}>Add Product</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>
      {isProductVisible && (
        <>
          <View style={{top: responsiveHeight(1), flex: 1}}>
            {active.length > 0 && (
              <>
                <ScrollView>
                  {isLoading && productList.length === 0 ? (
                    <ActivityIndicator
                      size="large"
                      color="#0000ff"
                      style={{marginTop: responsiveHeight(25)}}
                    />
                  ) : filteredProduct.length === 0 ? (
                    <View>
                      <Text
                        style={{
                          marginTop: responsiveHeight(25),
                          textAlign: 'center',
                          color: 'gray',
                        }}>
                        Data not found
                      </Text>
                    </View>
                  ) : (
                    <View>
                      {filteredProduct.map((value: any, index) => {
                        return (
                          <>
                            <View>
                              {value.productStatus &&
                              value.productStatus === 'active' ? (
                                <View key={index}>
                                  <View style={styles.CategoryList}>
                                    <Pressable
                                      onPress={() => {
                                        navigation.navigate(
                                          'particularProduct',
                                          {productId: value.productId},
                                        );
                                      }}>
                                      <View style={styles.AvatarName}>
                                        <Avatar
                                          size={40}
                                          rounded
                                          title={
                                            value.productName &&
                                            value.productName
                                              .toUpperCase()
                                              .split(' ')
                                              .map((word: any) =>
                                                word.charAt(0),
                                              )
                                              .join('')
                                          }
                                          containerStyle={{
                                            backgroundColor:
                                              'rgba(141, 75, 205, 1)',
                                          }}
                                        />
                                        <View>
                                          <Text style={styles.listName}>
                                            {value?.productName &&
                                              value.productName
                                                .charAt(0)
                                                .toUpperCase() +
                                                value.productName.slice(1)}
                                          </Text>
                                          <Text style={styles.CategoryStatus}>
                                            MRP Price: {'\u20B9'}{' '}
                                            {value.fullPrice}
                                          </Text>
                                          <Text style={styles.CategoryStatus}>
                                            Cost Price: {'\u20B9'}{' '}
                                            {value.costPrice}
                                          </Text>
                                          <Text style={styles.CategoryStatus}>
                                            Selling Price: {'\u20B9'}{' '}
                                            {value.sellPrice}
                                          </Text>

                                          <Text style={styles.CategoryStatus}>
                                            {value?.productDescription
                                              ? value?.productDescription
                                              : '---'}
                                          </Text>
                                        </View>
                                      </View>
                                    </Pressable>

                                    <View
                                      style={{
                                        flexDirection: 'row',
                                        right: responsiveWidth(3),
                                        gap: 9,
                                      }}>
                                      <TouchableOpacity
                                        onPress={() => updateProductPop(value)}>
                                        <Edit
                                          name="pencil"
                                          size={23}
                                          color={'rgba(115, 199, 108, 1)'}
                                        />
                                      </TouchableOpacity>

                                      <TouchableOpacity
                                        onPress={() => handleDelete(value)}>
                                        <Delete
                                          name="delete"
                                          size={25}
                                          color={'rgba(188, 77, 77, 1)'}
                                        />
                                      </TouchableOpacity>
                                    </View>
                                  </View>
                                </View>
                              ) : (
                                ''
                              )}
                            </View>
                          </>
                        );
                      })}
                    </View>
                  )}
                </ScrollView>
              </>
            )}
            {!isLoading && filteredProduct.length === 0 && (
              <View
                style={{
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginTop: responsiveHeight(24),
                }}>
                <Image
                  source={require('../assets/Images/Datanotfound.png')}
                  style={{
                    height: responsiveHeight(11),
                    width: responsiveWidth(20),
                  }}
                />
              </View>
            )}
          </View>
        </>
      )}

      {isProductVisible ? null : (
        <Modal isVisible={addModalVisible}>
          <KeyboardAvoidingView
            // style={styles.container2}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={100}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.scrollViewContent}>
              <View style={styles.AddServiceBox}>
                <View>
                  <Text style={styles.InputHeading}> Product Name*</Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        borderColor: validationErrors.productName
                          ? 'red'
                          : 'white',
                      },
                    ]}
                    placeholder="Product Name"
                    placeholderTextColor={'grey'}
                    onChangeText={text =>
                      handleInputChange('productName', text)
                    }
                    value={productData.productName}
                  />
                  {validationErrors.productName ? (
                    <Text
                      style={{color: 'red', marginLeft: responsiveWidth(7)}}>
                      {validationErrors.productName}
                    </Text>
                  ) : null}
                </View>

                <View>
                  <Text style={[styles.InputHeading]}>Product MRP Price*</Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        borderColor: validationErrors.fullPrice
                          ? 'red'
                          : 'white',
                      },
                    ]}
                    keyboardType="numeric"
                    placeholder="Product MRP Price"
                    placeholderTextColor={'grey'}
                    onChangeText={text => handleInputChange('fullPrice', text)}
                    value={productData.fullPrice}
                  />
                  {validationErrors.fullPrice ? (
                    <Text
                      style={{
                        color: 'red',
                        marginLeft: responsiveWidth(6),
                      }}>
                      {validationErrors.fullPrice}
                    </Text>
                  ) : null}
                </View>

                <View>
                  <Text
                    style={[
                      styles.InputHeadings,
                      {marginTop: responsiveHeight(2.3)},
                    ]}>
                    Product Selling Price*
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        borderColor: validationErrors.sellPrice
                          ? 'red'
                          : 'white',
                      },
                    ]}
                    placeholder="Product Selling Price"
                    keyboardType="numeric"
                    placeholderTextColor={'grey'}
                    onChangeText={text => handleInputChange('sellPrice', text)}
                    value={productData.sellPrice}
                  />
                  {validationErrors.sellPrice ? (
                    <Text
                      style={{
                        color: 'red',
                        marginLeft: responsiveWidth(6),
                      }}>
                      {validationErrors.sellPrice}
                    </Text>
                  ) : null}
                </View>

                <View>
                  <Text style={[styles.InputHeading]}>
                    {' '}
                    Product Cost Price*
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        borderColor: validationErrors.costPrice
                          ? 'red'
                          : 'white',
                      },
                    ]}
                    keyboardType="numeric"
                    placeholder="Product Cost Price"
                    placeholderTextColor={'grey'}
                    onChangeText={text => handleInputChange('costPrice', text)}
                    value={productData.costPrice}
                  />
                  {validationErrors.costPrice ? (
                    <Text
                      style={{
                        color: 'red',
                        marginLeft: responsiveWidth(6),
                      }}>
                      {validationErrors.costPrice}
                    </Text>
                  ) : null}
                </View>

                <View>
                  <Text style={[styles.InputHeading]}>RetailStock*</Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        borderColor: validationErrors.retailStock
                          ? 'red'
                          : 'white',
                      },
                    ]}
                    keyboardType="numeric"
                    placeholder="RetailStock"
                    placeholderTextColor={'grey'}
                    onChangeText={text =>
                      handleInputChange(
                        'availableStock.retail.retailStock',
                        text,
                      )
                    }
                    value={productData.availableStock.retail.retailStock}
                  />
                  {/* {validationErrors.retailStock ? (
                      <Text
                        style={{
                          color: 'red',
                          marginLeft: responsiveWidth(6),
                        }}>
                        {validationErrors.retailStock}
                      </Text>
                    ) : null} */}
                </View>

                <View>
                  <View>
                    <Text
                      style={[
                        styles.InputHeadings,
                        {marginTop: responsiveHeight(4)},
                      ]}>
                      {' '}
                      Vendor Name
                    </Text>

                    <Dropdown
                      style={[
                        styles.dropdown2,
                        {
                          borderColor: validationErrors.vendorId
                            ? 'red'
                            : 'white',
                        },
                      ]}
                      itemTextStyle={{color: 'black'}}
                      placeholderStyle={styles.placeholderStyle}
                      selectedTextStyle={styles.selectedTextStyle}
                      // style={styles.dropdown2}
                      data={
                        vendorList && vendorList.length > 0
                          ? vendorList
                          : [{vendorName: 'Data not found', vendorId: null}]
                      }
                      search={vendorList && vendorList.length > 0}
                      inputSearchStyle={styles.inputSearchStyles}
                      maxHeight={200}
                      labelField="vendorName"
                      valueField="vendorId"
                      placeholder="Vendor Name.."
                      searchPlaceholder="Search..."
                      value={vendorNameList}
                      // onChange={item => setVendorNameList(item)}
                      onChange={handleVendorChange}
                      renderEmpty={() => {
                        if (!vendorList || vendorList.length === 0) {
                          return (
                            <Text style={styles.emptyText}>Data not found</Text>
                          );
                        }
                        return null;
                      }}
                    />
                    {validationErrors.vendorId ? (
                      <Text
                        style={{
                          color: 'red',
                          marginLeft: responsiveWidth(6),
                        }}>
                        {validationErrors.vendorId}
                      </Text>
                    ) : null}
                  </View>

                  <View>
                    <Text
                      style={[
                        styles.InputHeadings,
                        {marginTop: responsiveHeight(4)},
                      ]}>
                      Brand Name
                    </Text>
                    <Dropdown
                      style={[
                        styles.dropdown2,
                        {
                          borderColor: validationErrors.brandId
                            ? 'red'
                            : 'white',
                        },
                      ]}
                      itemTextStyle={{color: 'black'}}
                      placeholderStyle={styles.placeholderStyle}
                      selectedTextStyle={styles.selectedTextStyle}
                      // style={styles.dropdown2}

                      inputSearchStyle={styles.inputSearchStyles}
                      data={
                        brandList && brandList.length > 0
                          ? brandList
                          : [{brandName: 'Data not found', brandId: null}]
                      }
                      search={brandList && brandList.length > 0}
                      maxHeight={200}
                      labelField="brandName"
                      valueField="brandId"
                      placeholder="Brand Name"
                      searchPlaceholder="Search..."
                      value={brandNameList}
                      // onChange={item => setBrandNameList(item)}
                      onChange={handleBrandChange}
                      renderEmpty={() => {
                        if (
                          (isLoading && !brandList) ||
                          brandList.length === 0
                        ) {
                          return (
                            <Text style={styles.emptyText}>Data not found</Text>
                          );
                        }
                        return null;
                      }}
                    />
                    {validationErrors.brandId ? (
                      <Text
                        style={{
                          color: 'red',
                          marginLeft: responsiveWidth(6),
                        }}>
                        {validationErrors.brandId}
                      </Text>
                    ) : null}
                  </View>
                </View>

                <View>
                  <Text style={styles.InputHeadings}>Description</Text>
                  <TextInput
                    style={styles.inputs}
                    placeholder="Description..."
                    placeholderTextColor={'grey'}
                    value={productData.productDescription}
                    onChangeText={text =>
                      handleInputChange('productDescription', text)
                    }
                  />
                </View>

                <View style={styles.btnFlex}>
                  <TouchableOpacity
                    style={styles.CancalBtn}
                    onPress={toggleModal}>
                    <Text style={styles.CancalText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.UpdateBtn}
                    onPress={debouncedhandleSubmit}
                    disabled={isAdding}>
                    <Text style={styles.UpdateText}>
                      {isAdding ? 'Adding...' : 'Add'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </Modal>
      )}

      <Modal isVisible={modalVisible}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          <View style={styles.AddServiceBox}>
            <View>
              <Text style={styles.InputHeading}> Product Name*</Text>
              <TextInput
                style={[
                  styles.input,
                  {borderColor: validationErrors.productName ? 'red' : 'white'},
                ]}
                placeholder="Product Name"
                placeholderTextColor={'grey'}
                onChangeText={text => handleInputChange('productName', text)}
                value={productData.productName}
              />
              {validationErrors.productName ? (
                <Text style={{color: 'red', marginLeft: responsiveWidth(7)}}>
                  {validationErrors.productName}
                </Text>
              ) : null}
            </View>
            <View
              style={{alignItems: 'center', marginTop: responsiveHeight(2)}}>
            
            </View>

            <View>
              <View>
                <Text
                  style={[
                    styles.InputHeadings,
                    {marginTop: responsiveHeight(0.7)},
                  ]}>
                  {' '}
                  Product MRP Price*
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {borderColor: validationErrors.fullPrice ? 'red' : 'white'},
                  ]}
                  placeholder="Product MRP Price"
                  keyboardType="numeric"
                  placeholderTextColor={'grey'}
                  onChangeText={text => handleInputChange('fullPrice', text)}
                  value={productData.fullPrice}
                />
                {validationErrors.fullPrice ? (
                  <Text
                    style={{
                      color: 'red',
                      marginLeft: responsiveWidth(6),
                    }}>
                    {validationErrors.fullPrice}
                  </Text>
                ) : null}
              </View>

              <View>
                <Text
                  style={[
                    styles.InputHeadings,
                    {marginTop: responsiveHeight(2.2)},
                  ]}>
                  Product Selling Cost*
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {borderColor: validationErrors.sellPrice ? 'red' : 'white'},
                  ]}
                  placeholder=" Product Selling Cost"
                  keyboardType="numeric"
                  placeholderTextColor={'grey'}
                  onChangeText={text => handleInputChange('sellPrice', text)}
                  value={productData.sellPrice}
                />
                {validationErrors.sellPrice ? (
                  <Text
                    style={{
                      color: 'red',
                      marginLeft: responsiveWidth(6),
                      // fontSize: responsiveFontSize(1.4),
                    }}>
                    {validationErrors.sellPrice}
                  </Text>
                ) : null}
              </View>

              <View>
                <Text
                  style={[
                    styles.InputHeadings,
                    {marginTop: responsiveHeight(2.2)},
                  ]}>
                  Product Cost Price*
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {borderColor: validationErrors.costPrice ? 'red' : 'white'},
                  ]}
                  placeholder="Product Cost Price"
                  keyboardType="numeric"
                  placeholderTextColor={'grey'}
                  onChangeText={text => handleInputChange('costPrice', text)}
                  value={productData.costPrice}
                />
                {validationErrors.costPrice ? (
                  <Text
                    style={{
                      color: 'red',
                      marginLeft: responsiveWidth(6),
                      // fontSize: responsiveFontSize(1.4),
                    }}>
                    {validationErrors.costPrice}
                  </Text>
                ) : null}
              </View>

              <View>
                <Text
                  style={[
                    styles.InputHeadings,
                    {marginTop: responsiveHeight(2.2)},
                  ]}>
                  RetailStock*
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {borderColor: validationErrors.costPrice ? 'red' : 'white'},
                  ]}
                  placeholder="Retail Stock"
                  keyboardType="numeric"
                  placeholderTextColor={'grey'}
                  onChangeText={text =>
                    handleInputChange('availableStock.retail.retailStock', text)
                  }
                  value={productData.availableStock.retail.retailStock}
                />
                {/* {validationErrors.retailStock ? (
                  <Text
                    style={{
                      color: 'red',
                      marginLeft: responsiveWidth(6),
                      // fontSize: responsiveFontSize(1.4),
                    }}>
                    {validationErrors.retailStock}
                  </Text>
                ) : null} */}
              </View>
            </View>

            <View>
              <View>
                <Text
                  style={[
                    styles.InputHeadings,
                    {marginTop: responsiveHeight(2.8)},
                  ]}>
                  {' '}
                  Vendor Name
                </Text>
                <Dropdown
                  itemTextStyle={{color: 'black'}}
                  placeholderStyle={styles.placeholderStyle}
                  selectedTextStyle={styles.selectedTextStyle}
                  style={[
                    styles.dropdown2,
                    {
                      borderColor: validationErrors.vendorId ? 'red' : 'white',
                    },
                  ]}
                  data={
                    vendorList && vendorList.length > 0
                      ? vendorList
                      : [{vendorName: 'Data not found', vendorId: null}]
                  }
                  search={vendorList && vendorList.length > 0}
                  inputSearchStyle={styles.inputSearchStyles}
                  // search
                  maxHeight={200}
                  labelField="vendorName"
                  valueField="vendorId"
                  placeholder="Vendor Name.."
                  searchPlaceholder="Search..."
                  value={vendorNameList}
                  // onChange={item => setVendorNameList(item)}
                  onChange={handleVendorChange}
                />
                {validationErrors.vendorId ? (
                  <Text
                    style={{
                      color: 'red',
                      marginLeft: responsiveWidth(6),
                    }}>
                    {validationErrors.vendorId}
                  </Text>
                ) : null}
              </View>

              <View>
                <Text
                  style={[
                    styles.InputHeadings,
                    {marginTop: responsiveHeight(1.5)},
                  ]}>
                  Brand Name
                </Text>
                <Dropdown
                  itemTextStyle={{color: 'black'}}
                  placeholderStyle={styles.placeholderStyle}
                  selectedTextStyle={styles.selectedTextStyle}
                  style={[
                    styles.dropdown2,
                    {
                      borderColor: validationErrors.brandId ? 'red' : 'white',
                    },
                  ]}
                  data={
                    brandList && brandList.length > 0
                      ? brandList
                      : [{brandName: 'Data not found', brandId: null}]
                  }
                  search={brandList && brandList.length > 0}
                  inputSearchStyle={styles.inputSearchStyles}
                  // search
                  maxHeight={200}
                  labelField="brandName"
                  valueField="brandId"
                  placeholder="Brand Name"
                  searchPlaceholder="Search..."
                  value={brandNameList}
                  // onChange={item => setBrandNameList(item)}
                  onChange={handleBrandChange}
                />
                {validationErrors.brandId ? (
                  <Text
                    style={{
                      color: 'red',
                      marginLeft: responsiveWidth(6),
                    }}>
                    {validationErrors.brandId}
                  </Text>
                ) : null}
              </View>
            </View>

            <View>
              <Text style={styles.InputHeadings}>Description</Text>
              <TextInput
                style={styles.inputs}
                placeholder="Description..."
                placeholderTextColor={'grey'}
                value={productData.productDescription}
                onChangeText={text =>
                  handleInputChange('productDescription', text)
                }
              />
            </View>
            <View style={styles.btnFlex}>
              <TouchableOpacity
                style={styles.CancalBtn}
                onPress={ProductPopoff}>
                <Text style={styles.CancalText}>Cancel</Text>
              </TouchableOpacity>
              {/* <TouchableOpacity style={styles.UpdateBtn}>
                  <Text style={styles.UpdateText} onPress={handleUpdate}>
                    Update
                  </Text>
                </TouchableOpacity> */}

              <TouchableOpacity
                onPress={() => {
                  debouncedhandleUpdate();
                }}
                disabled={isAdding}>
                <View style={styles.UpdateBtn}>
                  <Text style={styles.UpdateText}>
                    {' '}
                    {isAdding ? 'Updating...' : 'Update'}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </Modal>

      <Modal isVisible={deleteModalVisible}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer2}>
            <Text style={styles.modalText}>
              Are you sure you want to delete Product?
            </Text>
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[styles.popUpButtons, styles.cancelButton]}
                onPress={() => setDeleteModalVisible(false)}>
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.popUpButtons, styles.deleteButton]}
                onPress={() => debouncedHandleDelete()}>
                <Text style={[styles.buttonText, styles.deleteButtonText]}>
                  Delete
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default ProductsDetails;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  scrollViewContent: {},
  headText3: {
    color: 'black',
    fontSize: responsiveFontSize(2),
    fontWeight: '800',
    marginTop: responsiveHeight(2),
  },
  container2: {
    flex: 1,
    // width: responsiveWidth(100),
    backgroundColor: '#FFFFFF',
    paddingBottom: responsiveHeight(2),
  },
  service: {
    width: responsiveWidth(90),
    height: responsiveHeight(7),
    // display: 'flex',
    flexDirection: 'row',
    alignSelf: 'center',
    marginTop: responsiveHeight(4),
    borderRadius: responsiveWidth(3),
    justifyContent: 'space-around',
    marginBottom: 8,
  },
  AddIconBox: {
    height: responsiveHeight(4),
    width: responsiveWidth(12),
    backgroundColor: 'white',
    marginTop: responsiveHeight(1),
    borderRadius: responsiveWidth(3),
    elevation: 5,
  },
  image: {
    height: responsiveHeight(2),
    width: responsiveWidth(4),
    alignSelf: 'center',
    marginTop: responsiveHeight(1),
  },
  AddServiceBox: {
    height: responsiveHeight(120),
    width: responsiveWidth(90),
    marginTop: responsiveHeight(2),
    borderRadius: responsiveWidth(5),
    backgroundColor: 'white',
    alignSelf: 'center',
  },
  dropdown: {
    height: responsiveHeight(5),
    width: responsiveWidth(80),
    borderRadius: 20,
    paddingHorizontal: 8,
    backgroundColor: 'white',
    elevation: 5,
    marginLeft: responsiveWidth(5),
    marginTop: responsiveHeight(1),
  },
  input: {
    height: responsiveHeight(5),
    width: responsiveWidth(80),
    borderRadius: responsiveWidth(3),
    padding: 10,
    borderWidth: 1,
    borderColor: 'white',
    marginLeft: responsiveWidth(5),
    color: 'black',
    marginTop: responsiveHeight(0.5),
    paddingLeft: 25,
    backgroundColor: 'white',
    elevation: 5,
  },
  inputs: {
    height: responsiveHeight(12),
    width: responsiveWidth(80),
    borderRadius: responsiveWidth(6),
    padding: 10,
    marginLeft: responsiveWidth(5),
    color: 'black',
    marginTop: responsiveHeight(0.5),
    textAlignVertical: 'top',
    paddingLeft: 25,
    backgroundColor: 'white',
    elevation: 5,
  },
  InputHeading: {
    color: 'black',
    marginLeft: responsiveWidth(9),
    marginTop: responsiveHeight(3),
    fontWeight: '700',
  },

  InputHeadings: {
    color: 'black',
    marginLeft: responsiveWidth(9),
    marginTop: responsiveHeight(4),
    fontWeight: '700',
  },
  inputss2: {
    height: responsiveHeight(5),
    width: responsiveWidth(40),
    borderRadius: responsiveWidth(10),
    padding: 10,
    marginLeft: responsiveWidth(2),
    color: 'black',
    marginTop: responsiveHeight(0.5),
    paddingLeft: 25,
    backgroundColor: 'white',
    elevation: 5,
  },
  AddBtn: {
    height: responsiveHeight(5),
    width: responsiveWidth(20),
    borderRadius: responsiveWidth(10),
    backgroundColor: 'rgba(23, 4, 42, 1)',
    marginTop: responsiveHeight(4),
    marginBottom: responsiveHeight(2),
    justifyContent: 'center',
    alignItems: 'center',
  },
  AddBtnText: {
    color: 'white',
  },
  btnFlex: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  button: {
    height: responsiveHeight(6),
    width: responsiveWidth(55),
    backgroundColor: 'rgba(55, 20, 98, 0.9)',
    // alignSelf: 'center',
    borderRadius: responsiveWidth(10),
    marginTop: responsiveHeight(2),
    // marginBottom: responsiveHeight(3),
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-evenly',
  },
  btnText: {
    color: 'white',
    marginTop: responsiveHeight(1.8),
    fontSize: responsiveFontSize(1.6),
    fontWeight: '500',
  },
  ArrowBtn: {
    height: responsiveHeight(3.5),
    width: responsiveWidth(15),
    backgroundColor: 'white',
    borderRadius: responsiveWidth(20),
    marginTop: responsiveHeight(1.2),
    justifyContent: 'center',
    alignItems: 'center',
  },
  ArrowIcon: {
    width: responsiveWidth(9),
    height: responsiveHeight(4),
    tintColor: '#271447',
    // marginLeft: responsiveWidth(2),
  },
  inputSearchStyle: {
    height: 40,
    width: responsiveWidth(76),
    fontSize: 16,
    color: 'black',
  },
  inputSearchStyles: {
    height: 40,
    width: responsiveWidth(75),
    fontSize: 13,
    color: 'black',
  },
  placeholderStyle: {
    fontSize: 14,
    color: 'gray',
    paddingLeft: 10,
  },
  selectedTextStyle: {
    fontSize: 14,
    color: 'black',
    paddingLeft: 10,
  },
  buttonFlex: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  list: {
    height: responsiveHeight(6),
    width: responsiveWidth(100),
    borderBottomWidth: 1,
    borderTopWidth: 1,
    borderColor: 'rgba(158, 153, 153, 0.45)',
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginTop: responsiveHeight(2),
  },
  dropdown2: {
    height: responsiveHeight(5),
    width: responsiveWidth(80),
    borderRadius: responsiveWidth(3),
    padding: 10,
    marginLeft: responsiveWidth(5),
    color: 'black',
    marginTop: responsiveHeight(0.5),
    paddingLeft: 5,
    backgroundColor: 'white',
    fontSize: responsiveFontSize(2),
    elevation: 5,
  },
  headLineTxt: {
    color: '#000000',
    fontSize: responsiveFontSize(1.7),
    fontWeight: '700',
  },
  listLineTxt: {
    color: '#000',
    fontSize: responsiveFontSize(1.7),
    fontWeight: '700',
    opacity: 0.8,
    width: responsiveWidth(12),
    flexWrap: 'wrap',
  },
  headerListBox: {
    backgroundColor: '#E9CCFF',
    flexDirection: 'row',
    alignItems: 'center',
    height: responsiveHeight(5.2),
    gap: 33,
    paddingLeft: responsiveWidth(2),
  },
  listbox: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 5,
    borderBottomColor: '#000',
    borderBottomWidth: 0.2,
    height: responsiveHeight(5),
    opacity: 0.9,
    width: responsiveWidth(100),
    justifyContent: 'space-around',
  },
  wapperTexView: {
    height: responsiveHeight(2.8),
    width: responsiveWidth(15),
    borderRadius: 20,
    paddingTop: 4,
  },
  listheaderTxt: {
    color: '#000',
    fontSize: responsiveFontSize(2.1),
    fontWeight: '600',
    flexWrap: 'wrap',
  },
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(5),
    marginBottom: responsiveHeight(5),
  },

  modalOverlay: {
    //  flex: 1,
    // backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer2: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    width: '80%',
  },
  modalText: {
    color: 'black',
    fontSize: 20,
    marginBottom: 20,
    textAlign: 'center',
  },
  popUpButtons: {
    borderRadius: 5,
    paddingVertical: 10,
    width: '45%',
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#3498db',
  },
  deleteButton: {
    backgroundColor: '#e74c3c',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
  },
  deleteButtonText: {
    fontWeight: 'bold',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  emptyText: {
    color: 'gray', // Choose your desired color
    textAlign: 'center', // Align the text in the center
  },

  CategoryList: {
    marginTop: 1,
    height: responsiveHeight(22),
    alignSelf: 'center',
    width: responsiveWidth(89.3),
    backgroundColor: 'white',
    borderRadius: responsiveWidth(3),
    marginVertical: responsiveWidth(5),
    elevation: 2,
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    shadowRadius: 3,
  },
  AvatarName: {
    marginRight: 80,
    width: responsiveWidth(40),
    display: 'flex',
    flexDirection: 'row',
    gap: 10,
    // alignItems: 'center',
  },
  listName: {
    fontSize: responsiveFontSize(2),
    color: 'black',
    fontWeight: '700',
    marginBottom: 4,
  },
  CategoryStatus: {
    color: 'gray',
    fontSize: responsiveFontSize(1.9),
    width: responsiveWidth(50),
  },
  CancalBtn: {
    height: responsiveHeight(6),
    width: responsiveWidth(30),
    backgroundColor: 'white',
    marginTop: responsiveHeight(3),
    borderRadius: responsiveWidth(3),
    borderWidth: 2,
    borderColor: 'rgba(141, 75, 205, 1)',
  },
  CancalText: {
    color: 'rgba(141, 75, 205, 1)',
    alignSelf: 'center',
    fontSize: responsiveFontSize(1.9),
    fontWeight: '800',
    marginTop: responsiveHeight(1.5),
  },
  UpdateText: {
    color: 'white',
    alignSelf: 'center',
    fontSize: responsiveFontSize(1.9),
    fontWeight: '800',
    marginTop: responsiveHeight(1.5),
  },
  UpdateBtn: {
    height: responsiveHeight(6),
    width: responsiveWidth(30),
    backgroundColor: 'rgba(141, 75, 205, 1)',
    marginTop: responsiveHeight(3),
    borderRadius: responsiveWidth(3),
  },

  FirstFlex: {
    display: 'flex',
    flexDirection: 'row',
    gap: 20,
  },
  searchInput: {
    height: responsiveHeight(5),
    width: responsiveWidth(50),
    borderRadius: responsiveWidth(2),
    marginLeft: responsiveWidth(5),
    color: 'red',
    backgroundColor: 'white',
    elevation: 5,
    shadowOpacity: 0.3,
    shadowRadius: 2,
    shadowOffset: {width: 0, height: 2},
    display: 'flex',
    flexDirection: 'row',
    marginTop: responsiveHeight(2),
  },
  searchImg: {
    alignSelf: 'center',
    marginLeft: responsiveWidth(5),
  },
  textInput: {
    height: responsiveHeight(5),
    width: responsiveWidth(80),
    color: 'black',
    paddingLeft: 20,
  },
  AddButton: {
    height: responsiveHeight(5),
    width: responsiveWidth(35),
    backgroundColor: 'rgba(141, 75, 205, 1)',
    alignSelf: 'center',
    marginTop: responsiveHeight(2),
    borderRadius: responsiveWidth(3),
    justifyContent: 'center',
  },
  AddText: {
    color: 'white',
    textAlign: 'center',
    fontWeight: '800',
    fontSize: responsiveFontSize(1.8),
  },
});

import {
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ScrollView,
  Alert,
} from 'react-native';
import {Avatar} from '@rneui/themed';
// import _ from 'lodash';
import React, {useContext, useEffect, useState} from 'react';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import Toast from 'react-native-toast-message';
import Edit from 'react-native-vector-icons/Ionicons';
import Delete from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import {createBrand, deleteBrand, getAllBrand, updateBrand} from '../Store/Api';
import * as yup from 'yup';
import {ActivityIndicator} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {AuthContext} from './Context/authContext';
import Modal from 'react-native-modal';

const ServicesProductsDetails = () => {
  const [isVendorVisible, setVendorVisible] = useState(true);
  const [addModalVisible, setAddModalVisible] = useState(true);
  const [isLoading, setLoading] = useState(true);
  const [filteredBrand, setFilteredBrand] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [brandList, setBrandList] = useState([]);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteData, setDeleteData] = useState({});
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

  const [brandData, setBrandData] = useState<any>({
    customerId: customerId,
    salonId: idSalon,
    brandName: '',
  });

  const [validationErrors, setValidationErrors] = useState({
    customerId: 'customerId',
    salonId: idSalon,
    brandName: '',
  });

  const getList = async (customerId: any, idSalon: any) => {
    try {
      const response = await getAllBrand(customerId, idSalon);
      if (response?.data.length > 0) {
        setBrandList(response?.data);
      }
      if (response?.data.length > 0) {
        setFilteredBrand(
          response?.data?.filter((d:any) => d.brandStatus == 'active'),
        );
      }
      setLoading(false);
    } catch (error: any) {
      console.log('error', error);
    }
  };

  useEffect(() => {
    if (customerId && idSalon) {
      getList(customerId, idSalon);
    }
  }, [customerId, idSalon]);

  const handleInputChange = (key: any, value: any) => {
    setBrandData({...brandData, [key]: value});
    setValidationErrors({...validationErrors, [key]: ''});
  };


  const toggleModal = () => {
    setVendorVisible(!isVendorVisible);
    setBrandData({
      customerId: customerId,
      salonId: idSalon,
      brandName: '',
    });
  };

  const deleteServicePopUp = async (data: any) => {
    setDeleteModalVisible(true);
    const obj = {
      userCustomerId: data.userCustomerId,
      customerId: data.customerId,
      salonId: data.salonId,
      brandId: data.brandId,
      brandStatus: 'Inactive',
    };
    setDeleteData(obj);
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

  const handleSubmit = async () => {
    try {
      setIsAdding(true);
      await BrandFormSchema.validate(brandData, {abortEarly: false});
      await createBrand(brandData);
      await getList(customerId, idSalon);
      toggleModal();
      setBrandData({
        customerId: customerId,
        salonId: idSalon,
        brandName: '',
      });

      Toast.show({
        text1: 'Brand Created Successfully ',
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
  const debouncedHandleSubmit = debounce(handleSubmit, 1000);

  const handleDeleteBrand = async () => {
    try {
      setDeleteModalVisible(false);
      await deleteBrand(deleteData);
      await getList(customerId, idSalon);
      Toast.show({
        text1: 'Brand Deleted Successfully ',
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
  const debouncedDeleteBrand = debounce(handleDeleteBrand, 1000);

  const handleUpdate = async () => {
    try {
      setIsAdding(true);
      await BrandFormSchema.validate(brandData, {abortEarly: false});
      await updateBrand(brandData);
      await getList(customerId, idSalon);
      setBrandData({
        customerId: customerId,
        salonId: idSalon,
        brandName: '',
      });
      setModalVisible(false);
      Toast.show({
        text1: 'Brand Updated Successfully ',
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
  const debouncedUpdateButton = debounce(handleUpdate, 100);

  const handleSearch = (text: any) => {
    setSearchText(text);
    const filteredList = brandList.filter(
      (brand: any) =>
        brand.brandName &&
        brand.brandName.toLowerCase().includes(text.toLowerCase()),
    );

    setFilteredBrand(filteredList);
  };

  const updateProductPop = async (value: any) => {
    setModalVisible(true);
    setBrandData(value);
  };

  const [active, setActive] = useState([]);

  const activeData = (brandList: any) => {
    const res = brandList.filter((e: any) => {
      return e.brandStatus === 'active';
    });
    setActive(res);
  };

  useEffect(() => {
    activeData(brandList);
  }, [brandList]);

  const BrandFormSchema = yup.object().shape({
    brandName: yup
      .string()
      .matches(
        /^[A-Za-z]+(\s*[A-Za-z]*)*$/,
        'Only alphabet characters are allowed with spaces between names',
      )
      .max(25, 'Brand name must be 25 characters')
      .required('Brand name is required'),
  });

  
  const ProductPopoff = async () => {
    setModalVisible(false);
    setBrandData({
      customerId: customerId,
      salonId: idSalon,
      brandId: '',
      brandName: '',
    });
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
    setBrandData({
      ...brandData,
      customerId: customerId,
      salonId: idSalon,
    });
  }, [customerId, idSalon]);

  return (
    <View style={styles.container}>
      {isVendorVisible && (
        <>
          <View style={{top: responsiveHeight(1), flex: 1}}>
            {/* {active.length > 0 && (
              <> */}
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
                  <Text style={styles.AddText}>Add Brand</Text>
                </View>
              </TouchableOpacity>
            </View>

            {isVendorVisible && (
              <View>
                <ScrollView nestedScrollEnabled={true}>
                  <View style={{marginBottom: responsiveHeight(30)}}>
                    {isLoading && brandList.length === 0 ? (
                      <ActivityIndicator
                        size="large"
                        color="#0000ff"
                        style={{marginTop: responsiveHeight(20)}}
                      />
                    ) : (
                      <View>
                        {filteredBrand.map((value: any, index: any) => {
                          return (
                            <View>
                              {value.brandStatus &&
                              value.brandStatus === 'active' ? (
                                <View style={styles.CategoryList}>
                                  <View
                                    style={{
                                      flexDirection: 'row',
                                      justifyContent: 'space-between',
                                      paddingHorizontal: 15,
                                    }}>
                                    <Text style={styles.BrandName}>
                                      {value?.brandName &&
                                        value.brandName
                                          .charAt(0)
                                          .toUpperCase() +
                                          value.brandName.slice(1)}
                                    </Text>
                                    <View
                                      style={{
                                        flexDirection: 'row',
                                        gap: 10,
                                      }}>
                                      <TouchableOpacity
                                        onPress={() => updateProductPop(value)}>
                                        <Edit
                                          name="pencil"
                                          size={23}
                                          color={'rgba(115, 199, 108, 1)'}
                                          style={{textAlign: 'auto'}}
                                        />
                                      </TouchableOpacity>
                                      <TouchableOpacity
                                        onPress={() =>
                                          deleteServicePopUp(value)
                                        }>
                                        <Delete
                                          name="delete"
                                          size={25}
                                          color={'rgba(188, 77, 77, 1)'}
                                          style={{textAlign: 'auto'}}
                                        />
                                      </TouchableOpacity>
                                    </View>
                                  </View>
                                </View>
                              ) : (
                                ''
                              )}
                            </View>
                          );
                        })}
                      </View>
                    )}
                  </View>
                </ScrollView>
              </View>
            )}
            {!isLoading && filteredBrand.length === 0 && (
              <View
                style={{
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginTop: responsiveHeight(-6),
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

      {isVendorVisible ? null : (
        <Modal isVisible={addModalVisible} >
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled">

            <View style={styles.AddServiceBox}>
              <View>
                <Text style={styles.InputHeading}>Brand Name*</Text>
                <TextInput
                  style={[
                    styles.input,
                    {borderColor: validationErrors.brandName ? 'red' : 'white'},
                  ]}
                  placeholder="Brand Name"
                  placeholderTextColor={'grey'}
                  onChangeText={text => handleInputChange('brandName', text)}
                  value={brandData.brandName}
                />
                {validationErrors.brandName && (
                  <Text style={{color: 'red', marginLeft: responsiveWidth(7)}}>
                    {validationErrors.brandName}
                  </Text>
                )}
              </View>

              <View style={styles.btnFlex}>
                <TouchableOpacity
                  style={styles.CancalBtn}
                  onPress={toggleModal}>
                  <Text style={styles.CancalText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.UpdateBtn}
                  onPress={debouncedHandleSubmit}
                  disabled={isAdding}>
                  <Text style={styles.UpdateText}>
                    {isAdding ? 'Adding...' : 'Add'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </Modal>
      )}

      <Modal isVisible={modalVisible}>
        <View style={styles.AddServiceBox1}>
          <View>
            <Text style={styles.InputHeading}> Brand Name*</Text>
            <TextInput
              style={[
                styles.input,
                {borderColor: validationErrors.brandName ? 'red' : 'white'},
              ]}
              placeholder="Brand Name"
              placeholderTextColor={'grey'}
              onChangeText={text => handleInputChange('brandName', text)}
              value={brandData.brandName}
            />
            {validationErrors.brandName ? (
              <Text style={{color: 'red', marginLeft: responsiveWidth(7)}}>
                {validationErrors.brandName}
              </Text>
            ) : null}
          </View>
          <View style={styles.btnFlex}>
            <TouchableOpacity style={styles.CancalBtn} onPress={ProductPopoff}>
              <Text style={styles.CancalText}>Cancel</Text>
            </TouchableOpacity>
            {/* <TouchableOpacity style={styles.UpdateBtn}>
              <Text style={styles.UpdateText} onPress={handleUpdate}>
                Update
              </Text>
            </TouchableOpacity> */}

            <TouchableOpacity
              onPress={() => {
                debouncedUpdateButton();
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
      </Modal>

      <Modal isVisible={deleteModalVisible} >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer2}>
            <Text style={styles.modalText}>
              Are you sure you want to delete Brand?
            </Text>
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[styles.popUpButtons, styles.cancelButton]}
                onPress={() => setDeleteModalVisible(false)}>
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.popUpButtons, styles.deleteButton]}
                onPress={() => debouncedDeleteBrand()}>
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

export default ServicesProductsDetails;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  headText3: {
    color: 'black',
    fontSize: responsiveFontSize(2),
    fontWeight: '800',
    marginTop: responsiveHeight(2),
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
    height: responsiveHeight(30),
    width: responsiveWidth(90),
    marginTop: responsiveHeight(30),
    borderRadius: responsiveWidth(5),
    backgroundColor: 'white',
    alignSelf: 'center',
  },
  AddServiceBox1: {
    height: responsiveHeight(30),
    width: responsiveWidth(90),
    // marginTop: responsiveHeight(30),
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
    marginTop: responsiveHeight(4),
    fontWeight: '700',
  },
  InputFlex: {
    display: 'flex',
    flexDirection: 'row',
  },
  InputHeadings: {
    color: 'black',
    marginLeft: responsiveWidth(9),
    marginTop: responsiveHeight(2),
    fontWeight: '700',
  },
  inputss: {
    height: responsiveHeight(5),
    width: responsiveWidth(40),
    borderRadius: responsiveWidth(10),
    padding: 10,
    marginLeft: responsiveWidth(4),
    color: 'black',
    marginTop: responsiveHeight(0.5),
    paddingLeft: 25,
    backgroundColor: 'white',
    elevation: 5,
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
    width: responsiveWidth(35),
    fontSize: 16,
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
    width: responsiveWidth(40),
    borderRadius: responsiveWidth(10),
    padding: 10,
    marginLeft: responsiveWidth(2),
    color: 'black',
    marginTop: responsiveHeight(0.5),
    paddingLeft: 20,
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
    fontSize: responsiveFontSize(2.2),
    fontWeight: '600',
    flexWrap: 'wrap',
  },
  centeredView: {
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

  CategoryList: {
    height: responsiveHeight(7),
    width: responsiveWidth(90),
    backgroundColor: 'white',
    borderRadius: responsiveWidth(3),
    elevation: 3,
    marginVertical: 2,
    marginHorizontal: 20,
    marginTop: 20,
    justifyContent: 'center',
  },

  CategoryName: {
    color: 'black',
    fontSize: responsiveFontSize(2),
    fontWeight: '500',
    width: responsiveWidth(45),
  },
  CategoryStatus: {
    color: 'green',
    fontSize: responsiveFontSize(1.9),
  },
  UpdateBtn: {
    height: responsiveHeight(6),
    width: responsiveWidth(30),
    backgroundColor: 'rgba(141, 75, 205, 1)',
    marginTop: responsiveHeight(5),
    borderRadius: responsiveWidth(3),
  },
  DeleteBtn: {
    height: responsiveHeight(6),
    width: responsiveWidth(30),
    backgroundColor: 'white',
    marginTop: responsiveHeight(5),
    borderRadius: responsiveWidth(3),
    borderWidth: 2,
    borderColor: 'rgba(141, 75, 205, 1)',
  },
  UpdateText: {
    color: 'white',
    alignSelf: 'center',
    fontSize: responsiveFontSize(1.9),
    fontWeight: '800',
    marginTop: responsiveHeight(1.5),
  },
  DeleteText: {
    color: 'rgba(141, 75, 205, 1)',
    alignSelf: 'center',
    fontSize: responsiveFontSize(1.9),
    fontWeight: '800',
    marginTop: responsiveHeight(1.5),
  },
  CancalText: {
    color: 'rgba(141, 75, 205, 1)',
    alignSelf: 'center',
    fontSize: responsiveFontSize(1.9),
    fontWeight: '800',
    marginTop: responsiveHeight(1.5),
  },
  CancalBtn: {
    height: responsiveHeight(6),
    width: responsiveWidth(30),
    backgroundColor: 'white',
    marginTop: responsiveHeight(5),
    borderRadius: responsiveWidth(3),
    borderWidth: 2,
    borderColor: 'rgba(141, 75, 205, 1)',
  },
  AvatarName: {
    marginRight: 30,
    width: responsiveWidth(40),
    display: 'flex',
    flexDirection: 'row',
    gap: 10,
    // alignItems: 'center',
  },

  FirstFlex: {
    display: 'flex',
    flexDirection: 'row',
    gap: 20,
    // backgroundColor:"red",
    height: 70,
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
    justifyContent: 'center',

    marginTop: responsiveHeight(2),
    borderRadius: responsiveWidth(3),
  },
  AddText: {
    color: 'white',
    textAlign: 'center',
    fontWeight: '800',
    fontSize: responsiveFontSize(1.8),
  },
  BrandName: {
    color: 'black',
    textAlign: 'auto',
    fontWeight:'700',
    width: responsiveWidth(30),
    marginTop: 3,
    marginLeft: 10,
  },
});

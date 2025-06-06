/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-shadow */
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Image,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import Toast from 'react-native-toast-message';

import Edit from 'react-native-vector-icons/Ionicons';
import Delete from 'react-native-vector-icons/MaterialCommunityIcons';
import React, {useState, useEffect, useContext} from 'react';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';

import {
  createServiceCategory,
  getAllServiceCategory,
  updateServiceCategory,
  deleteServiceCategory,
} from '../../Store/Api';
import {ActivityIndicator} from 'react-native';

import * as yup from 'yup';
import Modal from 'react-native-modal';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {AuthContext} from '../Context/authContext';
export default function DashboardCategory() {
  const [isModalVisible, setModalVisible] = useState(true);
  const [filteredCategories, setFilteredCategories] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [deleteData, setDeleteData] = useState({});

  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [isLoading, setLoading] = useState(true);
  const [allList, setAllList] = useState([]);
  const [salonId, setSalonId] = useState<string | null>('');
  const [customerId, setcustomerId] = useState<string | null>('');
  const [idSalon, setIdSalon] = useState<any>();
  const [addModalVisible, setAddModalVisible] = useState(true);

  const [modaalVisible, setModaalVisible] = useState(false);
  let customerIdw: any;
  let salonIds: any;

  const [categoryData, setCategoryData] = useState<any>({
    customerId: customerId,
    salonId: idSalon,
    serviceCategoryName: '',
  });
  const [org, setOrg]: any = useContext(AuthContext);

  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    if (org) {
      setIdSalon(org.salonId);
    }
  }, [org]);

  const [validationErrors, setValidationErrors] = useState({
    customerId: customerId,
    salonId: salonId,
    serviceCategoryName: '',
  });
  useEffect(() => {});

  const getCategory = async (customerId: any, idSalon: any) => {
    try {
      const response = await getAllServiceCategory(customerId, idSalon);
      if (response?.data.length > 0) {
        const formattedList = response?.data.map(item => {
          if (item.serviceCategoryName) {
            return {
              ...item,
              serviceCategoryName: capitalizeFirstLetter(
                item.serviceCategoryName,
              ),
            };
          }
          return item;
        });

        setAllList(formattedList);

        setFilteredCategories(
          formattedList.filter(d => d.serviceCategoryStatus === 'active'),
        );
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (customerId && org) {
      getCategory(customerId, idSalon);
    }
  }, [customerId, idSalon]);


  const debounce = (func: any, wait: any) => {
    let timeout: any;
    return function (...args: any) {
      let leter = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(leter, wait);
    };
  };
  const handleSubmit = async () => {
    try {
      setIsAdding(true);
      await categoryFormSchema.validate(categoryData, {abortEarly: false});
      const trimmedCategoryName = categoryData.serviceCategoryName.trim();

      const isDuplicate = allList.some(
        (item: {serviceCategoryName: string}) =>
          item.serviceCategoryName.trim().toLowerCase() ===
          trimmedCategoryName.toLowerCase(),
      );

      if (isDuplicate) {
        Toast.show({
          text1: 'Category with the same name already exists...',
          text1Style: {fontSize: 14, color: 'red'},
          type: 'error',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
        return;
      }

      await createServiceCategory({
        ...categoryData,
        serviceCategoryName: trimmedCategoryName,
      });

      toggleModal();
      await getCategory(customerId, idSalon);

      setCategoryData({
        customerId: customerId,
        salonId: idSalon,
        serviceCategoryName: '',
      });
      setValidationErrors({
        customerId: '',
        salonId: '',
        serviceCategoryName: '',
      });
      Toast.show({
        text1: 'Category Created Successfully',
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

  const handleUpdate = async () => {
    try {
      setIsAdding(true);
      await categoryFormSchema.validate(categoryData, {abortEarly: false});

      await updateServiceCategory(categoryData);
      await getCategory(customerId, idSalon);
      setModaalVisible(false);
      setCategoryData({
        customerId: customerId,
        salonId: idSalon,
        serviceCategoryName: '',
      });
      Toast.show({
        text1: 'Category Updated Successfully',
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
      } else {
        console.error('validation error:', error);
      }
    } finally {
      setIsAdding(false);
    }
  };
  const debouncedUpdateButton = debounce(handleUpdate, 1000);

  const handleDeletService = async () => {
    try {
      await deleteServiceCategory(deleteData);
      const updatedList: any = filteredCategories.filter(
        item => item.serviceCategoryId !== deleteData.serviceCategoryId,
      );
      setFilteredCategories(updatedList);
      setDeleteModalVisible(false);
      await getCategory(customerId, idSalon);
    } catch (error) {}
  };
  const debouncedDelete = debounce(handleDeletService, 100);

  const handleInputChange = (key: any, value: any) => {
    setCategoryData({...categoryData, [key]: value});
    setValidationErrors({...validationErrors, [key]: ''});
  };
  const toggleModal = () => {
    setModalVisible(!isModalVisible);
    setValidationErrors({
      customerId: '',
      salonId: '',
      serviceCategoryName: '',
    });
  };
  const capitalizeFirstLetter = (text: string) => {
    if (!text) return '';
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  };
  const toggleModaal = (data: any) => {
    setCategoryData(data);
    setModaalVisible(!modaalVisible);
    setValidationErrors({
      customerId: '',
      salonId: '',
      serviceCategoryName: '',
    });
  };
  const deleteServicePopUp = async (data: any) => {
    setDeleteModalVisible(true);

    const obj = {
      customerId: data?.customerId,
      salonId: data?.salonId,
      serviceCategoryId: data?.serviceCategoryId,
      serviceCategoryStatus: 'Inactive',
    };

    setDeleteData(obj);
  };

  const handleSearch = (text: string) => {
    setSearchText(text);
    const filteredList = allList.filter((serviceCategory: any) =>
      serviceCategory.serviceCategoryName
        .toLowerCase()
        .includes(text.toLowerCase()),
    );
    setFilteredCategories(filteredList);
  };
  const categoryFormSchema = yup.object().shape({
    serviceCategoryName: yup
      .string()
      .matches(
        /^[A-Za-z]+(\s*[A-Za-z]*)*$/,
        'Only alphabet characters are allowed with spaces between names',
      )
      .max(25, 'Category name must be 25 characters')
      .required('Category name is required'),
  });

  const getSalonIdFromLocalStorage = async () => {
    try {
      customerIdw = await AsyncStorage.getItem('customerId');
      salonIds = await AsyncStorage.getItem('salonId');

      setSalonId(idSalon);
      setcustomerId(customerIdw);
    } catch (err) {}
  };

  useEffect(() => {
    getSalonIdFromLocalStorage();
  }, []);
  useEffect(() => {
    setCategoryData({
      ...categoryData,
      customerId: customerId,
      salonId: idSalon,
    });
  }, [customerId, idSalon]);
  return (
    <View style={styles.container}>
      {isModalVisible && (
        <>
          <View style={styles.FirstFlex}>
            <View style={styles.searchInput}>
              <Image
                source={require('../../assets/Icons/Vector.png')}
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
                <Text style={styles.AddText}>Add Category</Text>
              </View>
            </TouchableOpacity>
          </View>

          {isModalVisible && (
            <View style={{flex: 1, marginBottom: responsiveHeight(25)}}>
              <ScrollView>
                {isLoading && allList.length === 0 ? (
                  <ActivityIndicator
                    size="large"
                    color="#0000ff"
                    style={{marginTop: responsiveHeight(10)}}
                  />
                ) : filteredCategories.length === 0 ? (
                  <View
                    style={{
                      justifyContent: 'center',
                      alignItems: 'center',
                      marginTop: responsiveHeight(20),
                    }}>
                    <Image
                      source={require('../../assets/Images/Datanotfound.png')}
                      style={{
                        height: responsiveHeight(11),
                        width: responsiveWidth(20),
                      }}
                    />
                  </View>
                ) : (
                  <View>
                    {filteredCategories?.map((value: any, index: any) => {
                      return value?.serviceCategoryStatus &&
                        value.serviceCategoryStatus === 'active' ? (
                        <View style={styles.Cart}>
                          <View
                            style={{
                              flexDirection: 'row',
                              justifyContent: 'space-between',
                              paddingHorizontal: 15,
                            }}>
                            <Text
                              style={{
                                color: 'black',
                                textAlign: 'auto',
                                width: responsiveWidth(30),
                                fontWeight: 700,
                                marginTop: 3,
                              }}>
                              {value.serviceCategoryName}
                            </Text>

                            <Text
                              style={{
                                color: 'rgba(115, 199, 108, 1)',
                                textAlign: 'auto',
                                marginTop: 3,
                                marginRight: 50,

                                fontWeight: 700,
                              }}>
                              {value?.serviceCategoryStatus &&
                                value.serviceCategoryStatus
                                  .charAt(0)
                                  .toUpperCase() +
                                  value.serviceCategoryStatus.slice(1)}
                            </Text>
                            <View
                              style={{
                                flexDirection: 'row',
                                gap: 5,
                              }}>
                              <TouchableOpacity
                                onPress={() => toggleModaal(value)}>
                                <Edit
                                  name="pencil"
                                  size={23}
                                  color={'rgba(115, 199, 108, 1)'}
                                  style={{textAlign: 'auto'}}
                                />
                              </TouchableOpacity>
                              <TouchableOpacity
                                onPress={() => deleteServicePopUp(value)}>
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
                      ) : null;
                    })}
                  </View>
                )}
              </ScrollView>
            </View>
          )}
        </>
      )}

      {isModalVisible ? null : (
        <Modal isVisible={addModalVisible} animationType="fade">
          <View style={styles.AddServiceBox}>
            <View>
              <View>
                <Text style={styles.InputHeadingName}>Category Name*</Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      borderColor: validationErrors.serviceCategoryName
                        ? 'red'
                        : 'white',
                    },
                  ]}
                  placeholder="Category Name"
                  placeholderTextColor={'grey'}
                  onChangeText={text =>
                    handleInputChange('serviceCategoryName', text)
                  }
                />
              </View>
              {validationErrors.serviceCategoryName ? (
                <Text style={{color: 'red', marginLeft: responsiveWidth(6)}}>
                  {validationErrors.serviceCategoryName}
                </Text>
              ) : null}
            </View>
            <View style={styles.btnFlex}>
              <TouchableOpacity onPress={toggleModal}>
                <View style={styles.DeleteBtn}>
                  <Text style={styles.DeleteText}>Cancel</Text>
                </View>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  debouncedHandleSubmit();
                  setModalVisible(false);
                }}
                disabled={isAdding}>
                <View style={styles.UpdateBtn}>
                  <Text style={styles.UpdateText}>
                    {' '}
                    {isAdding ? 'Adding...' : 'Add'}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}

      <Modal isVisible={modaalVisible}>
        <View>
          <View style={styles.AddServiceBox}>
            <View>
              <View>
                <Text style={styles.InputHeading}> Category Name*</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Category Name"
                  placeholderTextColor={'grey'}
                  value={categoryData.serviceCategoryName}
                  onChangeText={text =>
                    handleInputChange('serviceCategoryName', text)
                  }
                />
              </View>
              {validationErrors.serviceCategoryName ? (
                <Text style={{color: 'red', marginLeft: responsiveWidth(6)}}>
                  {validationErrors.serviceCategoryName}
                </Text>
              ) : null}
            </View>
            <View style={styles.btnFlex}>
              <TouchableOpacity style={styles.CancalBtn} onPress={toggleModaal}>
                <Text style={styles.CancalText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.UpdateBtn}
                onPress={() => {
                  debouncedUpdateButton();
                }}
                disabled={isAdding}>
                <Text style={styles.UpdateText}>
                  {' '}
                  {isAdding ? 'Updating...' : 'Update'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal isVisible={deleteModalVisible} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalText}>
              Are you sure you want to delete Category?
            </Text>
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[styles.popUpButtons, styles.cancelButton]}
                onPress={() => setDeleteModalVisible(false)}>
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.popUpButtons, styles.deleteButton]}
                onPress={() => debouncedDelete()}>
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
}
const styles = StyleSheet.create({
  container: {
    width: responsiveWidth(100),
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  AddServiceBox: {
    height: responsiveHeight(30),
    width: responsiveWidth(90),
    borderRadius: responsiveWidth(5),
    backgroundColor: 'white',
    alignSelf: 'center',
  },

  input: {
    height: responsiveHeight(5),
    width: responsiveWidth(80),
    borderRadius: responsiveWidth(3),
    padding: 10,
    marginLeft: responsiveWidth(5),
    color: 'black',
    marginTop: responsiveHeight(0.5),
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
  image: {
    height: responsiveHeight(2),
    width: responsiveWidth(4),
    alignSelf: 'center',
    marginTop: responsiveHeight(1),
  },
  AddIconBox: {
    height: responsiveHeight(4),
    width: responsiveWidth(12),
    backgroundColor: 'white',
    marginTop: responsiveHeight(1),
    borderRadius: responsiveWidth(3),
    elevation: 5,
  },
  headText3: {
    color: 'black',
    fontSize: responsiveFontSize(2),
    fontWeight: '800',
    marginTop: responsiveHeight(1.5),
  },
  service: {
    width: responsiveWidth(90),
    height: responsiveHeight(7),
    display: 'flex',
    flexDirection: 'row',
    alignSelf: 'center',
    marginBottom: responsiveHeight(20),
    borderRadius: responsiveWidth(3),
    justifyContent: 'space-around',
    marginTop: responsiveHeight(6),
  },
  button: {
    height: responsiveHeight(6),
    width: responsiveWidth(55),
    backgroundColor: 'rgba(55, 20, 98, 0.9)',
    borderRadius: responsiveWidth(10),
    marginLeft: responsiveWidth(10),
    marginTop: responsiveHeight(6),
    marginBottom: responsiveHeight(2),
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
  },
  ArrowIcon: {
    width: responsiveWidth(9),
    height: responsiveHeight(4),
    tintColor: '#271447',
    alignSelf: 'center',
  },
  AddBtn: {
    height: responsiveHeight(5),
    width: responsiveWidth(20),
    borderRadius: responsiveWidth(10),
    backgroundColor: 'rgba(23, 4, 42, 1)',
    marginTop: responsiveHeight(5),
    shadowColor: 'rgba(53, 10, 79, 1)',
    shadowOpacity: 0.9,
    elevation: 30,
    shadowRadius: 15,
    shadowOffset: {width: 56, height: 13},
  },
  skipBtn: {
    height: responsiveHeight(5),
    width: responsiveWidth(20),
    borderRadius: responsiveWidth(10),
    backgroundColor: 'rgba(23, 4, 42, 1)',
    marginTop: responsiveHeight(7),
    marginLeft: responsiveWidth(7),
    shadowColor: 'rgba(53, 10, 79, 1)',
    shadowOpacity: 0.9,
    elevation: 30,
    shadowRadius: 15,
    shadowOffset: {width: 56, height: 13},
  },
  AddBtnText: {
    color: 'white',
    alignSelf: 'center',
    marginTop: responsiveHeight(1),
  },
  buttonFlex: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-around',
    position: 'absolute',
    bottom: 0,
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
  btnFlex: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  modalOverlay: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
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
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
  innercart: {
    height: responsiveHeight(5),
    width: responsiveWidth(90),
    backgroundColor: 'white',
    borderRadius: responsiveWidth(3),
    marginVertical: responsiveWidth(4),
    marginTop: 30,
    alignSelf: 'center',
    elevation: 2,
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    // gap: 20,
    shadowColor: '#171717',
    shadowOffset: {width: -2, height: 4},
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  haircutCardTxt: {
    marginLeft: 5,
    fontSize: responsiveFontSize(2.3),
    color: '#271447',
    fontWeight: '700',
    width: responsiveWidth(100),
  },
  hourstxt: {
    color: '#271447',
    marginTop: responsiveHeight(1.5),
  },
  amount: {
    color: '#271447',
    fontSize: responsiveFontSize(2.7),
    fontWeight: '600',
  },
  secondamount: {
    color: '#271447',
    fontSize: responsiveFontSize(2.4),
    fontWeight: '600',
  },
  rupeeIcon: {
    color: '#271447',
  },
  discount: {
    color: '#271447',
    fontWeight: '500',
    fontSize: responsiveFontSize(1.7),
    marginTop: responsiveHeight(0.7),
  },
  delete: {
    height: responsiveHeight(2.2),
    width: responsiveWidth(3.4),
    marginBottom: responsiveHeight(2),
    left: responsiveWidth(10),
  },

  StatusColor: {
    color: 'green',
    fontSize: responsiveFontSize(2.5),
  },
  Cardtxt: {
    borderWidth: 0.1,
    height: responsiveHeight(50),
    width: responsiveWidth(90),
    left: responsiveWidth(3),
    backgroundColor: '#FFFFFF',
    elevation: 9,
  },
  arrow2: {
    height: responsiveHeight(1),
    width: responsiveWidth(5),
  },
  Cart: {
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
  wapperaddTxt: {
    height: responsiveHeight(5),
    width: responsiveWidth(25),
    justifyContent: 'center',
    borderRadius: 100,
    alignItems: 'center',
    borderColor: '#8E8E8E',
    borderWidth: 0.3,
  },

  IconFlex: {
    display: 'flex',
    flexDirection: 'row',
    gap: 18,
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
  textInput: {
    height: responsiveHeight(5),
    width: responsiveWidth(80),
    color: 'black',
    paddingLeft: responsiveWidth(5),
  },
  searchImg: {
    alignSelf: 'center',
    marginLeft: responsiveWidth(5),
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
  FirstFlex: {
    marginTop: 15,
    display: 'flex',
    flexDirection: 'row',
    gap: 20,
    marginBottom: responsiveHeight(1),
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
  InputHeadingName: {
    color: 'black',
    paddingLeft: responsiveWidth(6),
    marginTop: responsiveHeight(3),
    fontWeight: '700',
  },
});

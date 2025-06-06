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
  Pressable,
} from 'react-native';
import {Avatar} from '@rneui/themed';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useFocusEffect} from '@react-navigation/native';

import Modal from 'react-native-modal';
import Toast from 'react-native-toast-message';

import React, {useContext, useEffect, useState} from 'react';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import Edit from 'react-native-vector-icons/Ionicons';
import Delete from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import {
  createVendor,
  deleteVendor,
  getAllVendor,
  updateVendor,
} from '../Store/Api';
import * as yup from 'yup';
import {ActivityIndicator} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {AuthContext} from './Context/authContext';
import {RootStackParamList} from '../Navigation/AuthStack';


interface AddVendorProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'AddEmployee'>;
}
const ServicesProductsDetails = ({navigation}:AddVendorProps) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [addModalVisible, setAddModalVisible] = useState(true);
  const [isLoading, setLoading] = useState(true);
  const [filteredVendor, setFilteredVendor] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteData, setDeleteData] = useState({});
  const [isVendorVisible, setVendorVisible] = useState(true);
  const [salonId, setSalonId] = useState<string | null>('');
  const [isAdding, setIsAdding] = useState(false);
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

  const [vendorList, setVendorList] = useState([]);
  const [vendorData, setVendorData] = useState<any>({
    customerId: customerId,
    salonId: idSalon,
    vendorName: '',
    phoneNumber: '',
    address: '',
    email: '',
    vendorCertificate: [
      {
        certificateName: '',
        certificateImage: '',
      },
    ],
  });
  const [validationErrors, setValidationErrors] = useState({
    customerId: customerId,
    salonId: idSalon,
    vendorName: '',
    phoneNumber: '',
    address: '',
    email: '',
    vendorCertificate: [
      {
        certificateName: '',
        certificateImage: '',
      },
    ],
  });

  const getList = async (customerId: any, idSalon: any) => {
    try {
      const response = await getAllVendor(customerId, idSalon);
      if (response?.data.length > 0) {
        setVendorList(response.data);
        
      }
      if (response?.data.length > 0) {
        setFilteredVendor(
          response?.data?.filter((d:any) => d.vendorStatus == 'active'),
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
    if (key === 'email') {
      value = value.toLowerCase();
    }
    setVendorData({...vendorData, [key]: value});
    setValidationErrors({...validationErrors, [key]: ''});
  };
  const toggleModal = () => {
    setVendorVisible(!isVendorVisible);
    setValidationErrors({
      customerId: customerId,
      salonId: idSalon,
      vendorName: '',
      phoneNumber: '',
      address: '',
      email: '',
      vendorCertificate: [
        {
          certificateName: '',
          certificateImage: '',
        },
      ],
    });
    setVendorData({
      customerId: customerId,
      salonId: idSalon,
      vendorName: '',
      phoneNumber: '',
      address: '',
      email: '',
      vendorCertificate: [
        {
          certificateName: '',
          certificateImage: '',
        },
      ],
    });
  };

  const VendorFormSchema = yup.object().shape({
    vendorName: yup
      .string()
      .matches(
        /^[A-Za-z]+(\s*[A-Za-z]*)*$/,
        'Only alphabet characters are allowed with spaces between names',
      )
      .max(25, 'Vendor name must be 25 characters')
      .required('Vendor name is required'),

    phoneNumber: yup
      .string()
      .matches(/^[0-9]{10}$/, 'Please enter a valid contact number')
      .required('Mobile number required'),

    email: yup
      .string()
      .matches(
        /^[a-zA-Z0-9._%+-]+@(gmail\.com|yahoo\.com|org)$/i,
        'Invalid email format',
      )
      .email('Invalid email format')
      .nullable()
      .transform((curr, orig) => (orig === '' ? null : curr)),
  });

  const updateVendorPop = async (value: any) => {
    setModalVisible(true);
    setVendorData({
      customerId: value.customerId,
      salonId: value.salonId,
      vendorId: value.vendorId,
      vendorName: value.vendorName,
      phoneNumber: value.vendorPhoneNumber,
      address: value.vendorAddress,
      email: value.vendorEmail,
    });

   
  };
  const VendorPopoff = async () => {
    setModalVisible(false);
    setVendorData({
      customerId: customerId,
      salonId: idSalon,
      vendorName: '',
      phoneNumber: '',
      address: '',
      email: '',
      vendorCertificate: [
        {
          certificateName: '',
          certificateImage: '',
        },
      ],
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
    setVendorData({
      ...vendorData,
      customerId: customerId,
      salonId: idSalon,
    });
  }, [customerId, idSalon]);


  const debounce = (func:any,wait:any)=>{
    let timeout:any
    return function(...args:any){
      const Leter = ()=>{
        clearTimeout(timeout)
        func (...args)
      };
      clearTimeout(timeout)
      timeout = setTimeout(Leter,wait)
    }
  }

  const handleSubmit = async () => {
    try {
      setIsAdding(true);
      await VendorFormSchema.validate(vendorData, {abortEarly: false});
      await createVendor(vendorData);
      await getList(customerId, idSalon);
      toggleModal();
      setVendorData({
        customerId: customerId,
        salonId: idSalon,
        vendorName: '',
        phoneNumber: '',
        address: '',
        email: '',
        vendorCertificate: [
          {
            certificateName: '',
            certificateImage: '',
          },
        ],
      });
      Toast.show({
        text1: 'Vendor Created Successfully ',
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
      // Reset isAdding to false after the process completes
      setIsAdding(false);
    }
  };
const debouncedHandleSubmit = debounce(handleSubmit,1000)



  const handleUpdate = async () => {
    try {
      setIsAdding(true);
      await VendorFormSchema.validate(vendorData, {abortEarly: false});
      await updateVendor(vendorData);
      await getList(customerId, idSalon);
      setVendorData({
        customerId: customerId,
        salonId: idSalon,
        vendorName: '',
        phoneNumber: '',
        address: '',
        email: '',
        vendorCertificate: [
          {
            certificateName: '',
            certificateImage: '',
          },
        ],
      });
      setModalVisible(false);

      Toast.show({
        text1: 'Vendor Updated Successfully ',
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
  const debouncedhandleUpdate = debounce(handleUpdate,1000)

  const handleDeleteVendor = async () => {
    try {
      setDeleteModalVisible(false);
      await deleteVendor(deleteData);
      await getList(customerId, idSalon);
      Toast.show({
        text1: 'Vendor Deleted Successfully ',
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
  const debouncedhandleDelete = debounce(handleDeleteVendor,100)

  const handleDelete = async (value: any) => {
    setDeleteModalVisible(true);
    await getList(customerId, idSalon);
    const vendorDelete = {
      customerId: value?.customerId,
      salonId: value?.salonId,
      vendorId: value?.vendorId,
      vendorStatus: 'inActive',
    };
    setDeleteData(vendorDelete);
  };

 


  const handleSearch = (text: any) => {
    setSearchText(text);
    const filteredList = vendorList.filter(
      (vendor: any) =>
        vendor.vendorName &&
        vendor.vendorName.toLowerCase().includes(text.toLowerCase()),
    );

    setFilteredVendor(filteredList);
  };

  const [active, setActive] = useState([]);

  const activeData = (vendorList: any) => {
    const res = vendorList.filter((e: any) => {
      return e.vendorStatus === 'active';
    });
    setActive(res);
  };

  useEffect(() => {
    activeData(vendorList);
  }, [vendorList]);

  return (
    <View style={styles.container}>
      {isVendorVisible && (
        <>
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
                  <Text style={styles.AddText}>Add Vendor</Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>

          {isVendorVisible && (
            <View>
              <ScrollView nestedScrollEnabled={true}>
                <View style={{marginBottom: responsiveHeight(30)}}>
                  {isLoading && vendorList.length === 0 ? (
                    <ActivityIndicator
                      size="large"
                      color="#0000ff"
                      style={{marginTop: responsiveHeight(20)}}
                    />
                  ) : (
                    <View>
                      {filteredVendor.map((value: any, index: any) => {
                        return (
                          <>
                            <View>
                              {value.vendorStatus &&
                              value.vendorStatus === 'active' ? (
                               
                                <View key={index}>

                                  <View style={styles.CategoryList}>
                                  <Pressable onPress={() => navigation.navigate('ParticularVendor', { vendorId:value.vendorId })}>
                                    <View style={styles.AvatarName}>
                                      <Avatar
                                        size={40}
                                        rounded
                                        title={
                                          value.vendorName &&
                                          value.vendorName
                                            .toUpperCase()
                                            .split(' ')
                                            .map((word: any) => word.charAt(0))
                                            .join('')
                                        }
                                        containerStyle={{
                                          backgroundColor:
                                            'rgba(141, 75, 205, 1)',
                                        }}
                                      />
                                      <View>
                                        <Text style={styles.listName}>
                                          {/* {value.vendorName} */}
                                          {value?.vendorName &&
                                            value.vendorName
                                              .charAt(0)
                                              .toUpperCase() +
                                              value.vendorName.slice(1)}
                                        </Text>
                                        {/* <Text style={styles.CategoryStatus}>
                                          {value.vendorPhoneNumber}
                                        </Text>

                                        <Text style={styles.CategoryStatus}>
                                          {value?.vendorEmail
                                            ? value?.vendorEmail
                                            : '---'}
                                        </Text>
                                        <Text style={styles.CategoryStatus}>
                                          {value?.vendorAddress
                                            ? value?.vendorAddress
                                            : '---'}
                                        </Text> */}
                                      </View>
                                    </View>
                                    </Pressable> 
                                    <View
                                      style={{
                                        flexDirection: 'row',
                                        gap: 10,
                                        left: responsiveWidth(0),
                                      }}>
                                      <TouchableOpacity
                                        onPress={() => updateVendorPop(value)}>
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
                </View>
              </ScrollView>
            </View>
          )}
          {!isLoading && filteredVendor.length === 0 && (
            <View
              style={{
                justifyContent: 'center',
                alignItems: 'center',
                marginTop: responsiveHeight(-5),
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
        </>
      )}
      {isVendorVisible ? null : (
        <Modal isVisible={addModalVisible}>
          <View style={styles.AddServiceBox}>
            <View>
              <Text style={styles.InputHeading}>Vendor Name*</Text>
              <TextInput
                style={[
                  styles.input,
                  {borderColor: validationErrors.vendorName ? 'red' : 'white'},
                ]}
                placeholder="Vendor Name"
                placeholderTextColor={'grey'}
                onChangeText={text => handleInputChange('vendorName', text)}
                value={vendorData.vendorName}
              />
              {validationErrors.vendorName ? (
                <Text style={{color: 'red', marginLeft: responsiveWidth(7)}}>
                  {validationErrors.vendorName}
                </Text>
              ) : null}
            </View>

            <View>
              <Text style={styles.InputHeadings}>Mobile Number*</Text>
              <TextInput
                style={[
                  styles.input,
                  {borderColor: validationErrors.phoneNumber ? 'red' : 'white'},
                ]}
                placeholder="Mobile number"
                keyboardType="numeric"
                placeholderTextColor={'grey'}
                onChangeText={text => handleInputChange('phoneNumber', text)}
                value={vendorData.phoneNumber}
              />
              {validationErrors.phoneNumber ? (
                <Text style={{color: 'red', marginLeft: responsiveWidth(7)}}>
                  {validationErrors.phoneNumber}
                </Text>
              ) : null}
            </View>
            <View>
              <Text style={styles.InputHeadings}>E-mail</Text>
              <TextInput
                style={styles.input}
                placeholder="E-mail"
                keyboardType="email-address"
                placeholderTextColor={'grey'}
                onChangeText={text => handleInputChange('email', text)}
                value={vendorData.email}
              />
              {validationErrors.email ? (
                <Text style={{color: 'red', marginLeft: responsiveWidth(7)}}>
                  {validationErrors.email}
                </Text>
              ) : null}
            </View>

            <View>
              <Text style={styles.InputHeadings}>Address</Text>
              <TextInput
                style={styles.inputs}
                placeholder="Address.."
                placeholderTextColor={'grey'}
                onChangeText={text => handleInputChange('address', text)}
                value={vendorData.address}
              />
              {validationErrors.address ? (
                <Text style={{color: 'red', marginLeft: responsiveWidth(7)}}>
                  {validationErrors.address}
                </Text>
              ) : null}
            </View>

            <View style={styles.btnFlex}>
              <TouchableOpacity style={styles.CancalBtn} onPress={toggleModal}>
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
        </Modal>
      )}

      <Modal isVisible={modalVisible}>
        <View style={styles.AddServiceBox}>
          <View>
            <Text style={styles.InputHeading}>Vendor Name*</Text>
            <TextInput
              style={[
                styles.input,
                {
                  borderColor: validationErrors.vendorName ? 'red' : 'white',
                },
              ]}
              placeholder="Vendor Name"
              placeholderTextColor={'grey'}
              onChangeText={text => handleInputChange('vendorName', text)}
              value={vendorData.vendorName}
            />
            {validationErrors.vendorName ? (
              <Text style={{color: 'red', marginLeft: responsiveWidth(7)}}>
                {validationErrors.vendorName}
              </Text>
            ) : null}
          </View>

          <View>
            <Text style={styles.InputHeadings}>Mobile Number*</Text>
            <TextInput
              style={[
                styles.input,
                {
                  borderColor: validationErrors.phoneNumber ? 'red' : 'white',
                },
              ]}
              placeholder="Mobile number"
              placeholderTextColor={'grey'}
              onChangeText={text => handleInputChange('phoneNumber', text)}
              value={vendorData.phoneNumber}
            />
            {validationErrors.phoneNumber ? (
              <Text style={{color: 'red', marginLeft: responsiveWidth(7)}}>
                {validationErrors.phoneNumber}
              </Text>
            ) : null}
          </View>
          <View>
            <Text style={styles.InputHeadings}>E-mail</Text>
            <TextInput
              style={styles.input}
              placeholder="E-mail"
              placeholderTextColor={'grey'}
              onChangeText={text => handleInputChange('email', text)}
              value={vendorData.email}
            />
            {validationErrors.email ? (
              <Text style={{color: 'red', marginLeft: responsiveWidth(7)}}>
                {validationErrors.email}
              </Text>
            ) : null}
          </View>
          <View>
            <Text style={styles.InputHeadings}>Address</Text>
            <TextInput
              style={styles.inputs}
              placeholder="Address..."
              placeholderTextColor={'grey'}
              onChangeText={text => handleInputChange('address', text)}
              value={vendorData.address}
            />
            {validationErrors.address ? (
              <Text style={{color: 'red', marginLeft: responsiveWidth(7)}}>
                {validationErrors.address}
              </Text>
            ) : null}
          </View>

          <View style={styles.btnFlex}>
            <TouchableOpacity style={styles.CancalBtn} onPress={VendorPopoff}>
              <Text style={styles.CancalText}>Cancel</Text>
            </TouchableOpacity>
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
      </Modal>

      <Modal isVisible={deleteModalVisible}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer2}>
            <Text style={styles.modalText}>
              Are you sure you want to delete Vendor?
            </Text>
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[styles.popUpButtons, styles.cancelButton]}
                onPress={() => setDeleteModalVisible(false)}>
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.popUpButtons, styles.deleteButton]}
                onPress={() => debouncedhandleDelete()}>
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
    height: responsiveHeight(66),
    width: responsiveWidth(90),
    marginTop: responsiveHeight(3.5),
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
    backgroundColor: 'white',
    marginTop: responsiveHeight(4),
    marginBottom: responsiveHeight(2),
    justifyContent: 'center',
    alignItems: 'center',
  },

  UpdateBtn: {
    height: responsiveHeight(6),
    width: responsiveWidth(30),
    backgroundColor: 'rgba(141, 75, 205, 1)',
    marginTop: responsiveHeight(5),
    borderRadius: responsiveWidth(3),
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
    fontSize: responsiveFontSize(2.2),
    fontWeight: '600',
    flexWrap: 'wrap',
  },
  centeredView: {
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(19.8),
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
    marginTop: 5,
    height: responsiveHeight(7),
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
    marginTop:9,
    fontSize: responsiveFontSize(2),
    color: 'black',
    fontWeight: '700',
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
    marginTop: responsiveHeight(5),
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

  FirstFlex: {
    display: 'flex',
    flexDirection: 'row',
    gap: 20,
  },
  searchInput: {
    // height: responsiveHeight(5),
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
    justifyContent: 'center',
    borderRadius: responsiveWidth(3),
  },
  AddText: {
    color: 'white',
    textAlign: 'center',
    fontWeight: '800',
    fontSize: responsiveFontSize(1.8),
    // marginTop: responsiveHeight(1),
  },
});

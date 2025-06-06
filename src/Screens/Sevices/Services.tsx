import React, {useContext, useEffect, useState} from 'react';
import * as yup from 'yup';
import Edit from 'react-native-vector-icons/Ionicons';
import Delete from 'react-native-vector-icons/MaterialCommunityIcons';
import Toast from 'react-native-toast-message';
import Modal from 'react-native-modal';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  TextInput,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';

import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
  responsiveScreenWidth,
} from 'react-native-responsive-dimensions';
import {Dropdown} from 'react-native-element-dropdown';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  getAllServiceCategory,
  createService,
  getAllServiceList,
  getAllEmployeeList,
  deleteService,
  updateService,
  getSingleServiceData,
} from '../../Store/Api';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../Navigation/AuthStack';
import {AuthContext} from '../Context/authContext';

interface ServiceFormData {
  customerId: string;
  salonId: any;
  serviceCategoryId: string;
  serviceName: string;
  serviceDescription: string;
  serviceTime: string;
  selectStaff: [
    {
      employeeId: String;
    },
  ];

  serviceAmount: number;
}

interface AddServiceProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'SingleService'>;
}
const serviceFormSchema = yup.object().shape({
  serviceName: yup
    .string()
    .matches(
      /^[A-Za-z]+(\s*[A-Za-z]*)*$/,
      'Only alphabet characters are allowed with spaces between names',
    )
    .max(25, 'Service name must be 25 characters')
    .required('Service name is required'),
  serviceAmount: yup
    .string()
    .matches(/^\d*\.?\d+$/, 'Amount must be a valid number')
    .test('is-positive', 'Amount must be a positive number', value => {
      if (value === undefined) {
        return false;
      }
      const number = parseFloat(value);
      return !isNaN(number) && number > 0;
    })
    .max(8, 'Amount must be up to 8 characters')
    .required('Amount is required'),
});

const DashboardServices = ({navigation}: AddServiceProps) => {
  const [updateModalVisible, setUpdateModalVisible] = useState(false);
  const [employeeList, setEmployeeList] = useState([]);
  const [addModalVisible, setAddModalVisible] = useState(true);

  const [deleteData, setDeleteData] = useState({});

  const [allList, setAllList] = useState([]);
  const [isModalVisible, setModalVisible] = useState(true);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [allCategory, setAllCategory] = useState<any>([]);
  const [serviceAmountId, setServiceAmountId] = useState('');
  const [serviceAmount, setServiceAmount] = useState('');
  const [search, setSearch] = useState('');
  const [salonId, setSalonId] = useState<string | null>('');
  const [serviceId, setServiceId] = useState<any>('');
  const [customerIds, setCustomerIds] = useState<string | null>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [customerId, setCustomerId] = useState('');
  const [org, setOrg]: any = useContext(AuthContext);
  const [idSalon, setIdSalon] = useState<any>();
  const [employeeCount, setEmployeeCount] = useState(0);
  const [isAdding, setIsAdding] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (org) {
      setIdSalon(org.salonId);
    }
  }, [org]);

  const [updateServiceFormData, setUpdateServiceFormData] = useState<any>({
    customerId: customerIds,
    salonId: idSalon,
    serviceId: serviceId,
    serviceCategoryId: '',
    serviceAmountId: '',
    serviceName: '',
    serviceDescription: '',
    selectStaff: [
      {
        employeeId: '',
      },
    ],

    serviceAmount: '',
  });

  const [serviceFormData, setServiceFormData] = useState<any>({
    customerId: customerIds,
    salonId: idSalon,
    serviceCategoryId: '',
    serviceName: 'mitali',
    serviceDescription: '',
    serviceTime: '',
    selectStaff: [
      {
        employeeId: '',
      },
    ],
    serviceAmount: '',
  });
  const [vailidationErrors, setVailidationErrors] = useState({
    serviceCategoryId: '',
    serviceName: '',
    serviceDescription: '',
    serviceTime: '',
    selectStaff: [
      {
        employeeId: '',
      },
    ],
    serviceAmount: '',
  });
  useEffect(() => {
    setUpdateServiceFormData({
      ...updateServiceFormData,
    });
  }, [serviceAmountId]);
  const singleService = async (value: any) => {
    try {
      const response = await getSingleServiceData(
        value.customerId,
        value.idSalon,
        value.serviceId,
      );

      const amountHistory = response.data.amountHistory.filter((value: any) => {
        return value.serviceAmountStatus == 'active';
      });

      setServiceAmount(amountHistory[0].serviceAmount);

      setServiceAmountId(amountHistory[0].serviceAmountId);

      setUpdateServiceFormData(response?.data);
    } catch (err) {}
  };
  const capitalizeFirstLetter = (text: any) => {
    if (!text) return '';
    return text[0].toUpperCase() + text.slice(1).toLowerCase();
  };

  const getSalonIdFromLocalStorage = async () => {
    try {
      const customerId = await AsyncStorage.getItem('customerId');
      const salonIds = await AsyncStorage.getItem('salonId');

      setSalonId(idSalon);
      setCustomerIds(customerId);
      getEmployeeList(customerId, idSalon);
    } catch (err) {}
  };
  useEffect(() => {
    getSalonIdFromLocalStorage();
  }, []);
  useEffect(() => {
    setServiceFormData({
      ...serviceFormData,
      customerId: customerIds,
      salonId: idSalon,
    });
  }, [customerIds, idSalon]);

  const getCategory = async (customerIds: any, idSalon: any) => {
    try {
      const response = await getAllServiceCategory(customerIds, idSalon);

      if (response.data.length > 0) {
        const serviceCategoryList = response.data.filter(
          d => d.serviceCategoryStatus === 'active',
        );
        setAllCategory(serviceCategoryList);
      } else {
      }
    } catch (error) {}
  };

  useEffect(() => {
    if (customerIds && idSalon) {
      getCategory(customerIds, idSalon);
    }
  }, [customerIds, idSalon]);

  const getEmployeeList = async (customerIds: any, idSalon: any) => {
    try {
      const response = await getAllEmployeeList(customerIds, idSalon);

      const employeeLists = response.data.filter(
        (d: any) => d.employeeStatus === 'active',
      );

      if (employeeLists.length > 0) {
        setEmployeeList(employeeLists);
      } else {
      }
    } catch (error: any) {}
  };

  useEffect(() => {
    if (customerIds && idSalon) {
      getEmployeeList(customerIds, idSalon);
    }
  }, [customerIds, idSalon]);

  const getAllList = async (customerIds: any, idSalon: any) => {
    try {
      const response = await getAllServiceList(customerIds, idSalon);
      const formattedList = response?.data.map(item => {
        if (item.serviceName) {
          return {
            ...item,
            serviceName: capitalizeFirstLetter(item.serviceName),
          };
        }
        return item;
      });

      setAllList(formattedList);

      setIsLoading(false);
    } catch (error) {}
  };

  useEffect(() => {
    if (customerId && idSalon) {
      getAllList(customerId, idSalon);
    }
  }, [customerId, idSalon]);

  const toggleModal = () => {
    setModalVisible(!isModalVisible);
    setSelectedCategory(null);
    getCategory(customerIds, idSalon);
    setVailidationErrors({
      serviceCategoryId: '',
      serviceName: '',
      serviceDescription: '',
      serviceTime: '',
      selectStaff: [
        {
          employeeId: '',
        },
      ],
      serviceAmount: '',
    });
    setServiceFormData({
      customerId: customerIds,
      salonId: idSalon,
      serviceCategoryId: '',
      serviceName: '',
      serviceDescription: '',
      serviceTime: '',
      selectStaff: [
        {
          employeeId: '',
        },
      ],
      serviceAmount: '',
    });
  };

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
      await serviceFormSchema.validate(serviceFormData, {
        abortEarly: false,
      });

      const trimmedServiceName = serviceFormData.serviceName.trim();

      const isDuplicate = allList.some(
        (item: {serviceName: string}) =>
          item.serviceName.trim().toLowerCase() ===
          trimmedServiceName.toLowerCase(),
      );

      if (isDuplicate) {
        Toast.show({
          text1: 'Service with the same name already exists...',
          text1Style: {fontSize: 14, color: 'red'},
          type: 'error',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
        return;
      }

      const formattedData = {
        customerId: serviceFormData.customerId,
        salonId: serviceFormData.salonId,
        serviceName: serviceFormData.serviceName,
        serviceCategoryId: serviceFormData.serviceCategoryId,
        serviceProviderEmployees: serviceFormData.selectStaff.map((staff: any) => staff.employeeId),
        serviceAmount: Number(serviceFormData.serviceAmount),
        avgProcessingTime: serviceFormData.serviceTime || '10mint',
        repetitionCount: 0,
        repetitionIntervalDays: 5,
        defaultServiceCommission: '20%'
      };

      console.log('Sending service data:', JSON.stringify(formattedData, null, 2));
      const response = await createService(formattedData);
      console.log('Service creation response:', response);

      if (!response || response.success === false) {
        throw new Error(response?.error || 'Failed to create service');
      }

      setEmployeeCount(prevCount => prevCount + 1);
      setServiceFormData({
        customerId: customerIds,
        salonId: idSalon,
        serviceCategoryId: '',
        serviceName: '',
        serviceDescription: '',
        serviceTime: 'selectedTime',
        selectStaff: [
          {
            employeeId: '',
          },
        ],
        serviceAmount: '',
      });
      setSelectedCategory(null);
      toggleModal();
      await getAllList(customerId, idSalon);

      Toast.show({
        text1: 'Service Created Successfully',
        text1Style: {fontSize: 16},
        type: 'success',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    } catch (error: any) {
      console.error('Service creation error:', error);
      if (error instanceof yup.ValidationError) {
        const errors: any = {};
        error.inner.forEach((e: any) => {
          errors[e.path.split('.').pop()] = e.message;
        });
        setVailidationErrors(errors);
      } else {
        Toast.show({
          text1: 'Error Creating Service',
          text2: error.message || 'Something went wrong!',
          type: 'error',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
      }
    } finally {
      setIsAdding(false);
    }
  };
  const debouncedHandleSubmit = debounce(handleSubmit, 1000);

  const handleUpdate = async () => {
    if (
      vailidationErrors.serviceAmount == '' ||
      vailidationErrors.serviceName == ''
    ) {
      try {
        setIsAdding(true);
        await serviceFormSchema.validate(updateServiceFormData, {
          abortEarly: false,
        });

        let res = await updateService({
          customerId: customerIds,
          salonId: idSalon,
          serviceId: serviceId,
          serviceAmountId: serviceAmountId,
          serviceCategoryId: updateServiceFormData.serviceCategoryId,
          serviceName: updateServiceFormData.serviceName,
          serviceTime: '7:00',
          serviceDescription: updateServiceFormData.serviceDescription,
          selectStaff: [
            {
              employeeId: '67',
            },
          ],
          amountHistory: [
            {
              serviceAmount: updateServiceFormData.serviceAmount,
            },
          ],
        });

        await getAllList(customerIds, idSalon);
        setModalVisible(true);
        setServiceFormData({
          customerId: customerIds,
          salonId: idSalon,
          serviceId: serviceId,
          serviceCategoryId: '',
          serviceName: '',
          serviceDescription: '',
          serviceTime: '',
          selectStaff: [{employeeId: ''}],
          serviceAmount: '',
        });
        Toast.show({
          text1: 'Service updated successfully',
          text1Style: {fontSize: 16},
          type: 'info',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
        setUpdateModalVisible(false);
        setVailidationErrors({
          serviceCategoryId: '',
          serviceName: '',
          serviceDescription: '',
          serviceTime: '',
          selectStaff: [
            {
              employeeId: '',
            },
          ],
          serviceAmount: '',
        });
      } catch (error) {
        if (error instanceof yup.ValidationError) {
          const errors: any = {};
          error.inner.forEach((e: any) => {
            errors[e.path] = e.message;
          });
          setVailidationErrors(errors);
        } else {
          console.error('validation error:', error);
        }
      } finally {
        setIsAdding(false);
      }
    }
  };
  const debouncedUpdateButton = debounce(handleUpdate, 1000);

  const handleDeletService = async () => {
    try {
      await deleteService(deleteData);
      await getAllList(customerId, idSalon);

      setDeleteModalVisible(false);
    } catch (err) {}
  };
  const debouncedDelete = debounce(handleDeletService, 100);

  const toggleUpdateModal = async (value: any) => {
    setServiceId(value.serviceId);

    await singleService(value);
    setUpdateModalVisible(true);
    setUpdateServiceFormData({
      serviceCategoryId: value.serviceCategoryId,
      serviceName: value.serviceName,
      serviceDescription: value.serviceDescription,
      selectStaff: [
        {
          employeeId: value.selectStaff.employeeId,
        },
      ],
      serviceAmount: value.currentServiceAmount,
    });
  };

  const getCustomerIdFromLocalStorage = async () => {
    try {
      const customerId = await AsyncStorage.getItem('customerId');
      const salonIds = await AsyncStorage.getItem('salonId');

      if (customerId !== null && idSalon !== null) {
        setCustomerId(customerId);
        setSalonId(idSalon);
        getEmployeeList(customerId, idSalon);
      } else {
        return null;
      }
    } catch (error) {
      return null;
    }
  };
  useEffect(() => {
    getCustomerIdFromLocalStorage();
  }, []);
  const deleteServicePopUp = async (data: any) => {
    setDeleteModalVisible(true);
    const obj = {
      customerId: data.customerId,
      salonId: data.salonId,
      serviceId: data.serviceId,
      serviceStatus: 'Inactive',
    };
    setDeleteData(obj);
  };

  const handleInputChange = (key: any, value: any) => {
    setServiceFormData({...serviceFormData, [key]: value});
    setVailidationErrors({...vailidationErrors, [key]: ''});
  };

  let lengthAmount = 0;
  useEffect(() => {
    if (serviceFormData.amountHistory) {
      lengthAmount = serviceFormData.amountHistory - 1;
    }
  }, [serviceFormData]);

  const handleUpdateInputChange = (name: string, value: any) => {
    setUpdateServiceFormData({...updateServiceFormData, [name]: value});

    setVailidationErrors({...vailidationErrors, [name]: ''});
    if (value !== '') {
      setVailidationErrors({...vailidationErrors, [name]: ''});
    } else {
      setVailidationErrors({
        ...vailidationErrors,
        [name]: 'Service name is required',
      });
    }
  };

  const filterList = allList.filter(
    (value: any) =>
      value.serviceName.toLowerCase().includes(search.toLowerCase()) ||
      value.currentServiceAmount.toString().includes(search.toLowerCase()),
  );
  const handleNavigation = () => {
    if (employeeCount > 0) {
      navigation.navigate('Home');
    } else {
      Toast.show({
        text1: 'Please Add Service ',
        text2: 'Add at least one service before proceeding...',
        text1Style: {fontSize: responsiveFontSize(2), color: 'red'},
        text2Style: {fontSize: responsiveFontSize(1.5), color: 'red'},
        type: 'error',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    }
  };

  const handleServiceAmountChange = (amount: any) => {
    setUpdateServiceFormData((prevState: any) => ({
      ...prevState,
      serviceAmount: amount,
    }));
    if (amount !== '') {
      setVailidationErrors({...vailidationErrors, serviceAmount: ''});
    } else {
      setVailidationErrors({
        ...vailidationErrors,
        serviceAmount: 'Amount is required',
      });
    }
  };

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    if (customerIds && idSalon) {
      await getAllList(customerIds, idSalon);
      await getCategory(customerIds, idSalon);
      await getEmployeeList(customerIds, idSalon);
    }
    setRefreshing(false);
  }, [customerIds, idSalon]);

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
                onChangeText={text => setSearch(text)}
              />
            </View>

            <TouchableOpacity onPress={toggleModal}>
              <View style={styles.AddButton}>
                <Text style={styles.AddText}>Add Service</Text>
              </View>
            </TouchableOpacity>
          </View>

          <View style={{height: responsiveScreenWidth(105), marginTop: 10}}>
            <ScrollView
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  colors={['#2C3E50']}
                  tintColor="#2C3E50"
                />
              }
            >
              {isLoading && allList.length === 0 ? (
                <ActivityIndicator
                  size="large"
                  color="#0000ff"
                  style={{marginTop: responsiveHeight(25)}}
                />
              ) : allList.length === 0 ? (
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
                <View style={{marginBottom: 120}}>
                  {filterList.map((value: any, index: any) => {
                    return value?.serviceStatus &&
                      value.serviceStatus === 'active' ? (
                      <View style={styles.Cart} key={index}>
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
                            {value?.serviceName}
                          </Text>

                          <Text
                            style={{
                              color: 'rgba(115, 199, 108, 1)',
                              textAlign: 'auto',
                              marginTop: 3,
                              width: responsiveScreenWidth(30),
                              fontWeight: 700,
                            }}>
                            {' '}
                            {'\u20B9'}
                            {value?.currentServiceAmount}
                          </Text>
                          <View
                            style={{
                              flexDirection: 'row',
                              gap: 5,
                            }}>
                            <TouchableOpacity
                              onPress={() => toggleUpdateModal(value)}>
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
          <View style={styles.buttonFlex}>
            <TouchableOpacity onPress={() => navigation.navigate('Home')}>
              <View style={styles.DeleteBtn}>
                <Text style={styles.DeleteText}>Skip</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity onPress={handleNavigation}>
              <View style={styles.UpdateBtn}>
                <Text style={styles.UpdateText}>Continue</Text>
              </View>
            </TouchableOpacity>
          </View>
        </>
      )}

      {isModalVisible ? null : (
        <Modal isVisible={addModalVisible} animationType="fade">
          <View style={styles.AddServiceBox}>
            <View>
              <Text style={styles.InputHeading}>Select Category</Text>
              <Dropdown
                itemTextStyle={{color: 'black'}}
                placeholderStyle={styles.placeholderStyle}
                selectedTextStyle={styles.selectedTextStyle}
                style={styles.dropdown}
                data={
                  allCategory && allCategory.length > 0
                    ? allCategory
                    : [
                        {
                          serviceCategoryName: 'data not found',
                          serviceCategoryId: null,
                        },
                      ]
                }
                inputSearchStyle={styles.inputSearchStyle}
                search={allCategory && allCategory.length > 0}
                maxHeight={300}
                labelField="serviceCategoryName"
                valueField="serviceCategoryId"
                placeholder="Select category"
                searchPlaceholder="Search..."
                value={selectedCategory}
                onChange={(item: any) => {
                  setSelectedCategory(item);

                  handleInputChange(
                    'serviceCategoryId',
                    item?.serviceCategoryId,
                  );
                }}
                renderEmpty={() => {
                  if (allCategory || allCategory.length === 0) {
                    return <Text style={styles.emptyText}>Data not found</Text>;
                  }
                  return null;
                }}
              />
            </View>
            <View>
              <Text style={styles.InputHeading}> Service Name*</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    borderColor: vailidationErrors.serviceName
                      ? 'red'
                      : 'white',
                  },
                ]}
                placeholder="Service Name"
                placeholderTextColor={'grey'}
                onChangeText={text => handleInputChange('serviceName', text)}
                value={serviceFormData.serviceName}
              />
              {vailidationErrors.serviceName ? (
                <Text style={{color: 'red', marginLeft: 25, marginTop: 5}}>
                  {vailidationErrors.serviceName}
                </Text>
              ) : null}
            </View>
            <View>
              <Text style={styles.InputHeadings}>Amount*</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    borderColor: vailidationErrors.serviceAmount
                      ? 'red'
                      : 'white',
                  },
                ]}
                placeholder="Amount"
                keyboardType="numeric"
                placeholderTextColor={'grey'}
                onChangeText={text => handleInputChange('serviceAmount', text)}
              />
              {vailidationErrors?.serviceAmount ? (
                <Text style={{color: 'red', marginLeft: 25, marginTop: 5}}>
                  {vailidationErrors?.serviceAmount}
                </Text>
              ) : null}
            </View>
            <View style={styles.InputFlex}></View>
            <View>
              <Text style={styles.InputHeadings}>Description</Text>
              <TextInput
                style={styles.inputs}
                placeholder="Description"
                placeholderTextColor={'grey'}
                onChangeText={text =>
                  handleInputChange('serviceDescription', text)
                }
              />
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
                  {' '}
                  {isAdding ? 'Adding...' : 'Add'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}

      <Modal isVisible={updateModalVisible}>
        <View>
          <View style={styles.AddServiceBox}>
            <View>
              <Text style={styles.InputHeading}>Select Category</Text>
              <Dropdown
                itemTextStyle={{color: 'black'}}
                placeholderStyle={styles.placeholderStyle}
                selectedTextStyle={styles.selectedTextStyle}
                style={styles.dropdown}
                data={allCategory}
                inputSearchStyle={styles.inputSearchStyle}
                search
                maxHeight={300}
                labelField="serviceCategoryName"
                valueField="serviceCategoryId"
                placeholder="Select category"
                searchPlaceholder="Search..."
                value={
                  updateServiceFormData &&
                  updateServiceFormData.serviceCategoryId
                }
                onChange={(item: any) => {
                  setSelectedCategory(item);
                  handleUpdateInputChange(
                    'serviceCategoryId',
                    item.serviceCategoryId,
                  );
                }}
              />
              {vailidationErrors.serviceCategoryId ? (
                <Text style={{color: 'red', marginLeft: 25, marginTop: 5}}>
                  {vailidationErrors.serviceCategoryId}
                </Text>
              ) : null}
            </View>
            <View>
              <Text style={styles.InputHeading}> Service Name*</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    borderColor: vailidationErrors.serviceName
                      ? 'red'
                      : 'white',
                  },
                ]}
                placeholder="Service Name"
                placeholderTextColor={'grey'}
                value={updateServiceFormData.serviceName}
                onChangeText={text =>
                  handleUpdateInputChange('serviceName', text)
                }
              />
              {vailidationErrors.serviceName ? (
                <Text style={{color: 'red', marginLeft: 25, marginTop: 5}}>
                  {vailidationErrors?.serviceName}
                </Text>
              ) : null}
            </View>
            <View>
              <Text style={styles.InputHeadings}>Amount*</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    borderColor: vailidationErrors.serviceAmount
                      ? 'red'
                      : 'white',
                  },
                ]}
                placeholder="Amount"
                keyboardType="numeric"
                placeholderTextColor={'grey'}
                value={updateServiceFormData?.serviceAmount}
                onChangeText={handleServiceAmountChange}
              />
              {vailidationErrors.serviceAmount ? (
                <Text style={{color: 'red', marginLeft: 25, marginTop: 5}}>
                  {vailidationErrors.serviceAmount}
                </Text>
              ) : null}
            </View>

            <View>
              <Text style={styles.InputHeadings}>Description</Text>
              <TextInput
                style={styles.inputs}
                placeholder="Description"
                placeholderTextColor={'grey'}
                value={updateServiceFormData.serviceDescription}
                onChangeText={text =>
                  handleUpdateInputChange('serviceDescription', text)
                }
              />
            </View>
            <View style={styles.btnFlex}>
              <TouchableOpacity
                style={styles.CancalBtn}
                onPress={() => {
                  setUpdateModalVisible(false),
                    setVailidationErrors({
                      serviceCategoryId: '',
                      serviceName: '',
                      serviceDescription: '',
                      serviceTime: '',
                      selectStaff: [
                        {
                          employeeId: '',
                        },
                      ],
                      serviceAmount: '',
                    });
                }}>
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
};

export default DashboardServices;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  headText3: {
    color: 'black',
    fontSize: responsiveFontSize(2),
    fontWeight: '800',
    marginTop: responsiveHeight(1.5),
    alignSelf: 'center',
  },
  service: {
    width: responsiveWidth(90),
    height: responsiveHeight(7),
    display: 'flex',
    flexDirection: 'row',
    alignSelf: 'center',
    // marginTop: responsiveHeight(2),
    borderRadius: responsiveWidth(3),
    justifyContent: 'space-around',
    marginBottom: responsiveWidth(19),
  },
  modalContainer2: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    width: '80%',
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

  dropdown: {
    height: responsiveHeight(5),
    width: responsiveWidth(80),
    borderRadius: 9,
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
    borderRadius: responsiveWidth(3),
    padding: 10,
    marginLeft: responsiveWidth(5),
    color: 'black',
    marginTop: responsiveHeight(1),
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
    justifyContent: 'space-evenly',
  },
  InputHeadings: {
    color: 'black',
    marginLeft: responsiveWidth(9),
    marginTop: responsiveHeight(5),
    fontWeight: '700',
  },

  AddBtn: {
    height: responsiveHeight(5),
    width: responsiveWidth(20),
    borderRadius: responsiveWidth(10),
    backgroundColor: 'rgba(23, 4, 42, 1)',
    marginTop: responsiveHeight(3),
    marginBottom: responsiveHeight(2),
  },
  AddBtnText: {
    color: 'white',
    alignSelf: 'center',
    marginTop: responsiveHeight(1),
  },
  btnFlex: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  AddServiceBox: {
    height: responsiveHeight(77),
    width: responsiveWidth(90),
    borderRadius: responsiveWidth(5),
    backgroundColor: 'white',
    alignSelf: 'center',
  },
  AddServiceBox2: {
    height: responsiveHeight(85),
    width: responsiveWidth(90),
    borderRadius: responsiveWidth(5),
    backgroundColor: 'white',
    alignSelf: 'center',
  },
  button: {
    height: responsiveHeight(6),
    width: responsiveWidth(55),
    backgroundColor: 'rgba(55, 20, 98, 0.9)',

    borderRadius: responsiveWidth(10),
    marginTop: responsiveHeight(2),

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
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginBottom: responsiveHeight(4),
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
    // shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  haircutCardTxt: {
    fontSize: responsiveFontSize(2.3),
    color: '#271447',
    fontWeight: '700',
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
    color: 'green',
    fontSize: responsiveFontSize(2.5),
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

  editIcon: {
    tintColor: 'blue',
    height: responsiveHeight(2.5),
    width: responsiveWidth(4),
  },
  stylistname: {
    color: '#271447',
    marginBottom: responsiveHeight(0.2),
    fontSize: responsiveFontSize(1.7),
    fontWeight: '500',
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

  closeButton: {
    backgroundColor: 'black',
    padding: 10,
    alignItems: 'center',
    borderRadius: responsiveWidth(2),
  },
  InputHeadingss: {
    color: 'black',
    marginLeft: responsiveWidth(5),
    marginTop: responsiveHeight(4),
    fontWeight: '700',
  },
  dropdown1: {
    height: responsiveHeight(5),
    width: responsiveWidth(80),
    borderRadius: 20,
    paddingHorizontal: 8,
    backgroundColor: 'white',
    elevation: 5,
    marginLeft: responsiveWidth(0),
    marginTop: responsiveHeight(1),
  },
  emptyText: {
    color: 'gray',
    textAlign: 'center',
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
    marginTop: 10,
    display: 'flex',
    flexDirection: 'row',
    gap: 20,
  },
  AddButton: {
    height: responsiveHeight(5),
    width: responsiveWidth(35),
    backgroundColor: 'rgba(141, 75, 205, 1)',
    alignSelf: 'center',
    justifyContent: 'center',

    marginTop: responsiveHeight(2),
    borderRadius: responsiveWidth(1.3),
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

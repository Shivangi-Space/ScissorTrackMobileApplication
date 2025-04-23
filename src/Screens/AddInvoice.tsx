/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-shadow */
import {View, Text, StyleSheet, Pressable} from 'react-native';
import moment from 'moment';
import React, {useContext, useEffect} from 'react';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';

import {useState} from 'react';

import {ScrollView} from 'react-native-gesture-handler';
import {AuthContext} from './Context/authContext';
import {getSingleInvoice} from '../Store/Api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useRoute} from '@react-navigation/native';
const AddInvoice = ({navigation}: any) => {
  const route = useRoute();
  const {invoiceIds}: any = route.params;
  const {allDicount}: any = route.params;

  const [isModalVisible, setModalVisible] = useState(false);
  const [salonId, setSalonId] = useState<string | null>('');
  const [customerId, setcustomerId] = useState<string | null>('');
  const [idSalon, setIdSalon] = useState<any>();

  let customerIdw: any;
  let salonIds: any;
  const [org, setOrg]: any = useContext(AuthContext);
  const [singleData, setSingleData] = useState<any>();

  useEffect(() => {
    if (org) {
      setIdSalon(org.salonId);
    }
  }, [org]);

  const toggleModal = () => {
    setModalVisible(!isModalVisible);
  };
  const hadleSubmitt: any = async () => {
    await AsyncStorage.removeItem('dailyServiceArray');
    await AsyncStorage.removeItem('dailyProductArray');
    await AsyncStorage.removeItem('clientDataInvoice');

    navigation.navigate('Dashboard');
  };
  let todayDate = new Date();

  let timestamp = singleData?.dateCreated;
  let date = new Date(timestamp);

  date.setTime(date.getTime() + 5 * 60 * 60 * 1000 + 30 * 60 * 1000);

  let ISTDateString = date.toLocaleString('en-IN', {timeZone: 'Asia/Kolkata'});

  console.log(ISTDateString);

  let monthformat = date.toLocaleString('default', {month: 'long'});

  let dayformat = date.getDate();

  let year = todayDate.getFullYear();
  let month = ('0' + (todayDate.getMonth() + 1)).slice(-2);
  let day = ('0' + todayDate.getDate()).slice(-2);

  let invoiceDate = year + '/' + month + '/' + day;

  const getInvoice = async (
    customerId: any,
    idSalon: any,
    invoiceDate: any,
    invoiceIds: any,
  ) => {
    try {
      const response = await getSingleInvoice(
        customerId,
        idSalon,
        invoiceDate,
        invoiceIds,
      );

      if (invoiceIds) {
        setSingleData(response?.data?.data);
      }
    } catch (error) {
      console.log('error', error);
    }
  };

  useEffect(() => {
    if (customerId && idSalon && invoiceIds) {
      getInvoice(customerId, idSalon, invoiceDate, invoiceIds);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customerId, idSalon, invoiceIds]);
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

  return (
    <View style={{flex: 1, backgroundColor: '#FFFFFF', paddingTop: 20}}>
      <ScrollView>
        <View>
          {singleData?.services &&
            singleData?.services.map((value: any, index: any) => {
              return (
                <ScrollView>
                  <View
                    key={index}
                    style={{
                      height: responsiveHeight(8),
                      backgroundColor: '#FFFFFF',
                      marginHorizontal: 20,
                      marginVertical: 5,
                      elevation: 4,
                      borderRadius: 10,
                    }}>
                    <View
                      style={{
                        flexDirection: 'row',
                        paddingHorizontal: 15,
                        paddingVertical: 5,
                        justifyContent: 'space-between',
                      }}>
                      <Text
                        style={{
                          fontSize: responsiveFontSize(2.2),
                          fontWeight: '600',
                          color: '#000000',
                          textAlign: 'auto',
                        }}>
                        {value?.serviceName
                          ? value.serviceName.charAt(0).toUpperCase() +
                            value.serviceName.slice(1)
                          : '-----'}
                      </Text>
                      <Text style={{color: '#000000', textAlign: 'auto'}}>
                        {value?.servicetiming
                          ? moment(value?.servicetiming, 'HH:mm:ss').format(
                              'hh:mm A',
                            )
                          : '------'}
                      </Text>
                    </View>
                    {value?.serviceProviders.map((item: any, index: any) => {
                      return (
                        <Text
                          key={index}
                          style={{paddingHorizontal: 14, color: '#000000'}}>
                          Stylist:{' '}
                          <Text style={{color: '#000000'}}>
                            {item?.employeeName
                              ? item.employeeName.charAt(0).toUpperCase() +
                                item.employeeName.slice(1)
                              : '------'}
                          </Text>
                        </Text>
                      );
                    })}
                  </View>
                </ScrollView>
              );
            })}
        </View>
        <View>
          {singleData?.products.map((valuee: any, index: any) => {
            return (
              <View
                key={index}
                style={{
                  paddingVertical: 10,
                  backgroundColor: '#FFFFFF',
                  marginHorizontal: 20,
                  marginVertical: 5,
                  elevation: 4,
                  borderRadius: 10,
                }}>
                <View
                  style={{
                    flexDirection: 'row',
                    paddingHorizontal: 15,
                    paddingVertical: 5,
                    justifyContent: 'space-between',
                  }}>
                  <Text
                    style={{
                      fontSize: responsiveFontSize(2.2),
                      fontWeight: '600',
                      color: '#000000',
                      textAlign: 'auto',
                      width: responsiveWidth(30),
                    }}>
                    {valuee?.productName
                      ? valuee.productName.charAt(0).toUpperCase() +
                        valuee.productName.slice(1)
                      : '-----'}
                  </Text>
                  <Text
                    style={{
                      color: '#000000',
                      textAlign: 'right',
                      width: responsiveWidth(30),
                    }}>
                    Qty:{' '}
                    {valuee?.productQuantity ? valuee?.productQuantity : '---'}
                  </Text>
                </View>

                <Text style={{color: '#000000', paddingLeft: 15}}>
                  Staff Name:{' '}
                  {valuee?.employeeName
                    ? valuee.employeeName.charAt(0).toUpperCase() +
                      valuee.employeeName.slice(1)
                    : '------'}
                </Text>
              </View>
            );
          })}
        </View>
        <View
          style={{
            borderRadius: 10,
            backgroundColor: '#FFFFFF',
            elevation: 3,
            marginHorizontal: 23,
            marginVertical: 10,
          }}>
          <View
            style={{
              flexDirection: 'row',
              marginTop: 10,
              paddingHorizontal: 15,
              justifyContent: 'space-between',
            }}>
            <Text
              style={{
                color: '#979191',
                fontSize: responsiveFontSize(2.4),
                fontWeight: '500',
                textAlign: 'auto',
                width: responsiveWidth(30),
              }}>
              Total
            </Text>
            <Text
              style={{
                color: '#000000',
                fontSize: responsiveFontSize(2.4),
                fontWeight: '500',
                textAlign: 'right',
                width: responsiveWidth(50),
              }}>
              {'\u20B9'} {singleData?.totalIncome ? singleData?.totalIncome : 0}
            </Text>
          </View>
          {singleData?.discountType === 'percentage' && (
            <View
              style={{
                flexDirection: 'row',
                marginTop: 10,
                paddingHorizontal: 15,
                justifyContent: 'space-between',
              }}>
              <Text
                style={{
                  color: '#979191',
                  fontSize: responsiveFontSize(2.4),
                  fontWeight: '500',
                  textAlign: 'auto',
                }}>
                Discounted Percentage
              </Text>
              <Text
                style={{
                  color: '#000000',
                  fontSize: responsiveFontSize(2.4),
                  fontWeight: '500',
                  textAlign: 'auto',
                }}>
                {singleData.extraDiscount ? singleData.extraDiscount : 0}%
              </Text>
            </View>
          )}

          <View
            style={{
              flexDirection: 'row',
              marginTop: 10,
              paddingHorizontal: 15,
              justifyContent: 'space-between',
            }}>
            <Text
              style={{
                color: '#979191',
                fontSize: responsiveFontSize(2.4),
                fontWeight: '500',
                textAlign: 'auto',
              }}>
              Discounted Amount
            </Text>
            <Text
              style={{
                color: '#000000',
                fontSize: responsiveFontSize(2.4),
                fontWeight: '500',
                textAlign: 'right',
                width: responsiveWidth(23),
              }}>
              {'\u20B9'}

              {allDicount ? allDicount : 0}
            </Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              marginTop: 10,
              paddingHorizontal: 15,
              backgroundColor: '#6C33A3',

              borderBottomEndRadius: 10,
              borderBottomStartRadius: 10,
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingVertical: 8,
            }}>
            <Text
              style={{
                color: '#FFFFFF',
                fontSize: responsiveFontSize(2.4),
                fontWeight: '500',
                textAlign: 'auto',
                width: responsiveWidth(40),
              }}>
              Payable Amount
            </Text>
            <Text
              style={{
                color: '#FFFFFF',
                fontSize: responsiveFontSize(2.4),
                fontWeight: '500',
                textAlign: 'right',
                width: responsiveWidth(40),
              }}>
              {'\u20B9'}{' '}
              {singleData?.grossTotalIncome ? singleData?.grossTotalIncome : 0}
            </Text>
          </View>
        </View>
        <View
          style={{
            justifyContent: 'center',
            flexDirection: 'row',
            marginBottom: 20,
            marginTop: 10,
          }}>
          <Pressable onPress={hadleSubmitt}>
            <View
              style={{
                backgroundColor: '#6C33A3',
                height: responsiveHeight(6.5),
                width: responsiveWidth(40),
                justifyContent: 'center',
                alignItems: 'center',
                borderRadius: 10,
              }}>
              <Text
                style={{
                  color: '#FFFFFF',
                  fontSize: responsiveFontSize(2.1),
                  fontWeight: '600',
                }}>
                Go to Dashboard
              </Text>
            </View>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
};

export default AddInvoice;
const styles = StyleSheet.create({
  Container: {
    height: responsiveHeight(100),
    width: responsiveWidth(100),
    backgroundColor: 'white',
  },
  button: {
    height: responsiveHeight(6),
    width: responsiveWidth(60),
    backgroundColor: 'black',
    borderRadius: responsiveWidth(10),
    marginTop: responsiveHeight(4),

    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignSelf: 'center',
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
  circle: {
    height: responsiveHeight(5),
    width: responsiveWidth(10),
    backgroundColor: 'white',
    borderRadius: responsiveWidth(5),
    marginLeft: responsiveWidth(2),
  },
  Deletecircle: {
    height: responsiveHeight(5),
    width: responsiveWidth(10),
    backgroundColor: 'white',

    borderRadius: responsiveWidth(5),
  },
  billBoxFlex: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  InvoiceContainer: {
    height: responsiveHeight(85),
    width: responsiveWidth(90),
    backgroundColor: 'white',
    position: 'relative',
    marginTop: responsiveHeight(10),
    borderRadius: responsiveWidth(5),
    zIndex: 1,
  },
  circles: {
    height: responsiveHeight(13),
    width: responsiveWidth(27),
    backgroundColor: 'white',
    borderRadius: responsiveWidth(50),
    position: 'absolute',
    marginLeft: responsiveWidth(32),
    bottom: responsiveHeight(79),
  },
  Image: {
    height: responsiveHeight(25),
    width: responsiveWidth(27),
    bottom: responsiveHeight(5),
  },
  text: {
    color: 'black',
    fontSize: responsiveFontSize(2.5),
    alignSelf: 'center',
  },
  texts: {
    color: 'black',
    fontSize: responsiveFontSize(2.5),
    fontWeight: '900',
    alignSelf: 'center',
    marginRight: responsiveWidth(4),
  },
  textView: {
    marginTop: responsiveHeight(7),

    alignSelf: 'center',
  },
  service: {
    width: responsiveWidth(80),
    height: responsiveHeight(25),
    borderWidth: 1,
    borderColor: 'rgba(210, 210, 210, 1)',
    alignSelf: 'center',
    marginTop: responsiveHeight(2),
    borderRadius: responsiveWidth(3),
  },
  services: {
    width: responsiveWidth(80),
    height: responsiveHeight(10),
    borderWidth: 1,
    borderColor: 'rgba(210, 210, 210, 1)',
    alignSelf: 'center',
    marginTop: responsiveHeight(2),
    borderRadius: responsiveWidth(3),
  },
  textFlex: {
    flexDirection: 'row',
    gap: 50,
    marginTop: responsiveHeight(2),
  },
  flex: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: responsiveHeight(2),
  },
  textStyle: {
    color: 'black',
    fontSize: responsiveHeight(2),
    marginTop: responsiveHeight(2),
    marginLeft: responsiveWidth(10),
  },
  box: {
    height: responsiveHeight(4),
    width: responsiveWidth(15),
    backgroundColor: 'rgba(233, 218, 243, 1)',
    marginLeft: responsiveWidth(10),
  },
  BoxFlex: {
    flexDirection: 'row',
    marginTop: responsiveHeight(3),
    gap: 10,
  },
});

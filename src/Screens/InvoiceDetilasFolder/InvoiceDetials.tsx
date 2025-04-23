/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-shadow */
import React, {useContext, useEffect, useState} from 'react';
import TabInvoiceNavigation from './TabInvoiceNavigation';
import {Text, View} from 'react-native-animatable';
import {ScrollView} from 'react-native-gesture-handler';

import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import {useRoute} from '@react-navigation/native';
import {getSingleInvoice} from '../../Store/Api';
import {AuthContext} from '../Context/authContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {ActivityIndicator} from 'react-native';

const InvoiceDetials = () => {
  const route = useRoute();
  const {invoiceId}: any = route.params;
  const [salonId, setSalonId] = useState<string | null>('');
  const [customerId, setcustomerId] = useState<string | null>('');
  const [idSalon, setIdSalon] = useState<any>();

  let customerIdw: any;
  let salonIds: any;
  const [org, setOrg]: any = useContext(AuthContext);
  const [singleInvoiceData, setSingleInvoiceData] = useState<any>({});

  const [percentageAmount, setPercentageAmount] = useState<any>(0);
  useEffect(() => {
    let discounted =
      (singleInvoiceData.totalIncome * singleInvoiceData.extraDiscount) / 100;

    setPercentageAmount(discounted);
  }, [singleInvoiceData]);

  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (org) {
      setIdSalon(org.salonId);
    }
  }, [org]);

  let todayDate = new Date();

  useEffect(() => {
    const getSalonIdFromLocalStorage = async () => {
      try {
        const customerIdw = await AsyncStorage.getItem('customerId');
        const salonIds = await AsyncStorage.getItem('salonId');
        setSalonId(salonIds);
        setcustomerId(customerIdw);
        setLoading(false);
      } catch (err) {
        console.log(err);
        setLoading(false);
      }
    };

    getSalonIdFromLocalStorage();
  }, []);

  useEffect(() => {
    const getInvoice = async (
      customerId: any,
      idSalon: any,
      invoiceDate: any,
      invoiceId: any,
    ) => {
      try {
        const response = await getSingleInvoice(
          customerId,
          idSalon,
          invoiceDate,
          invoiceId,
        );
        setSingleInvoiceData(response?.data?.data);
        setLoading(false);
      } catch (error) {
        console.log('error', error);
        setLoading(false);
      }
    };

    if (customerId && idSalon && invoiceId) {
      const todayDate = new Date();
      const year = todayDate.getFullYear();
      const month = ('0' + (todayDate.getMonth() + 1)).slice(-2);
      const day = ('0' + todayDate.getDate()).slice(-2);
      const invoiceDate = `${year}/${month}/${day}`;

      setLoading(true);
      getInvoice(customerId, idSalon, invoiceDate, invoiceId);
    }
  }, [customerId, idSalon, invoiceId]);

  if (loading) {
    return (
      <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }
  return (
    <View style={{flex: 1, backgroundColor: '#fff'}}>
      <ScrollView>
        <View style={{height: 880}}>
          <View>
            <Text
              style={{
                color: '#000000',
                fontSize: responsiveFontSize(4),
                fontWeight: '500',
                padding: 30,
              }}>
              Invoice Details
            </Text>
          </View>
          <View style={{height: responsiveHeight(60)}}>
            <TabInvoiceNavigation singleInvoiceData={singleInvoiceData} />
          </View>

          <View
            style={{
              borderWidth: 0.6,
              borderColor: '#000',
              marginHorizontal: 30,
              borderRadius: 10,
            }}>
            <View style={{padding: 20}}>
              <View
                style={{
                  flexDirection: 'row',
                  gap: 30,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}>
                <Text
                  style={{
                    fontSize: responsiveFontSize(2.5),
                    color: '#000000',
                    fontWeight: '500',
                  }}>
                  Payment Details
                </Text>
                <Text
                  style={{
                    backgroundColor: '#F3F7F8',
                    padding: 8,
                    borderRadius: 10,
                  }}>
                  <Text style={{color: '#6C33A3', fontWeight: '500'}}>
                    {singleInvoiceData?.paymentMethod
                      ? singleInvoiceData.paymentMethod
                          .charAt(0)
                          .toUpperCase() +
                        singleInvoiceData.paymentMethod.slice(1)
                      : '---'}{' '}
                    Payment
                  </Text>
                </Text>
              </View>
              <View
                style={{
                  backgroundColor: '#F3F7F8',
                  marginTop: 20,
                  borderRadius: 10,
                }}>
                <View
                  style={{
                    flexDirection: 'row',
                    paddingHorizontal: 15,
                    alignItems: 'center',
                    paddingTop: 10,
                    justifyContent: 'space-between',
                  }}>
                  <Text
                    style={{
                      color: '#888282',
                      fontSize: responsiveFontSize(2.4),
                      fontWeight: '600',
                    }}>
                    Service Amount
                  </Text>

                  <Text
                    style={{
                      color: '#888282',
                      fontSize: responsiveFontSize(2.4),
                      fontWeight: '600',
                      textAlign: 'right',
                      width: responsiveWidth(21),
                    }}>
                    {'\u20B9'}{' '}
                    {singleInvoiceData?.totalServiceIncome
                      ? singleInvoiceData?.totalServiceIncome
                      : 0}
                  </Text>
                </View>
                <View
                  style={{
                    flexDirection: 'row',
                    paddingHorizontal: 15,
                    alignItems: 'center',
                    paddingTop: 10,
                    justifyContent: 'space-between',
                  }}>
                  <Text
                    style={{
                      fontSize: responsiveFontSize(2.4),
                      fontWeight: '600',
                      color: '#888282',
                    }}>
                    Product Amount
                  </Text>

                  <Text
                    style={{
                      color: '#888282',
                      fontSize: responsiveFontSize(2.4),
                      fontWeight: '600',
                      textAlign: 'right',
                      width: responsiveWidth(21),
                    }}>
                    {'\u20B9'}{' '}
                    {singleInvoiceData?.totalProductIncome
                      ? singleInvoiceData?.totalProductIncome
                      : 0}
                  </Text>
                </View>
                {singleInvoiceData?.discountType === 'percentage' && (
                  <>
                    <View
                      style={{
                        flexDirection: 'row',
                        paddingHorizontal: 15,
                        alignItems: 'center',
                        paddingTop: 10,
                        justifyContent: 'space-between',
                      }}>
                      <Text
                        style={{
                          fontSize: responsiveFontSize(2.4),
                          color: '#6C33A2',
                          fontWeight: '600',
                          width: responsiveWidth(30),
                        }}>
                        Discounted Amount
                      </Text>
                      <Text
                        style={{
                          color: '#6C33A2',
                          fontSize: responsiveFontSize(2.2),
                          textAlign: 'right',
                          fontWeight: '600',
                          width: responsiveWidth(21),
                        }}>
                        {'\u20B9'} {percentageAmount ? percentageAmount : 0}
                      </Text>
                    </View>
                  </>
                )}
                {singleInvoiceData?.discountType === 'flat' && (
                  <View
                    style={{
                      flexDirection: 'row',
                      paddingHorizontal: 15,
                      alignItems: 'center',
                      paddingTop: 10,
                      justifyContent: 'space-between',
                    }}>
                    <Text
                      style={{
                        fontSize: responsiveFontSize(2.4),
                        color: '#6C33A2',
                        fontWeight: '600',
                        width: responsiveWidth(30),
                      }}>
                      Discounted Amount
                    </Text>
                    <Text
                      style={{
                        color: '#6C33A2',
                        fontSize: responsiveFontSize(2.2),
                        textAlign: 'right',
                        fontWeight: '600',
                        width: responsiveWidth(21),
                      }}>
                      {'\u20B9'}{' '}
                      {singleInvoiceData?.extraDiscount
                        ? singleInvoiceData?.extraDiscount
                        : 0}
                    </Text>
                  </View>
                )}
                <View
                  style={{
                    flexDirection: 'row',
                    backgroundColor: '#8D4BCD',
                    marginHorizontal: 16,
                    alignItems: 'center',
                    paddingHorizontal: 15,
                    borderRadius: 10,
                    marginTop: 10,
                    marginBottom: 10,
                    justifyContent: 'space-between',
                    paddingVertical: 10,
                  }}>
                  <Text
                    style={{
                      fontSize: responsiveFontSize(2.4),
                      color: '#FFFFFF',
                      fontWeight: '700',
                    }}>
                    Amount :
                  </Text>
                  <Text
                    style={{
                      color: '#FFFFFF',
                      fontSize: responsiveFontSize(2.2),
                      fontWeight: '700',
                      paddingBottom: 3,
                      textAlign: 'right',
                      width: responsiveWidth(30),
                    }}>
                    {'\u20B9'}
                    {singleInvoiceData?.grossTotalIncome
                      ? singleInvoiceData?.grossTotalIncome
                      : '---'}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default InvoiceDetials;

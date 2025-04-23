import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import React, {useContext, useEffect, useState} from 'react';
import {ScrollView, StyleSheet} from 'react-native';
import {Text, View} from 'react-native-animatable';
import {Avatar} from 'react-native-elements';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import {RootStackParamList} from '../../Navigation/AuthStack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {AuthContext} from '../Context/authContext';
import {getSingleVendorApi} from '../../Store/Api';
import {useRoute} from '@react-navigation/native';

const VendorProducts = ({vendorId}: any) => {
  const route = useRoute();
  const [customerId, setcustomerId] = useState<string | null>('');
  const [data, setData] = useState<any>([]);
  const [org, setOrg]: any = useContext(AuthContext);
  const [idSalon, setIdSalon] = useState<any>();
  const [salonId, setSalonId] = useState<string | null>('');
  let customerIdw: any;
  let salonIds: any;
  useEffect(() => {
    if (org) {
      setIdSalon(org.salonId);
    }
  }, [org]);

  interface PerticularEmployeeDataProps {
    navigation: NativeStackNavigationProp<
      RootStackParamList,
      'ParticularVendor'
    >;
  }

  const getSalonIdFromLocalStorage = async () => {
    try {
      customerIdw = await AsyncStorage.getItem('customerId');
      salonIds = await AsyncStorage.getItem('salonId');
      setSalonId(salonId);
      setcustomerId(customerIdw);
    } catch (err) {}
  };
  useEffect(() => {
    getSalonIdFromLocalStorage();
  }, []);

  const getList = async (customerId: any, idSalon: any) => {
    try {
      const res = await getSingleVendorApi(customerId, idSalon, vendorId);
      setData(res.data);
    } catch (err) {
      return err;
    }
  };

  useEffect(() => {
    if (customerId && idSalon) {
      getList(customerId, idSalon);
    }
  }, [customerId, idSalon, vendorId]);

  return (
    <View style={styles.container}>
      <View>
        <View style={styles.TableList}>
          <View
            style={{
              flexDirection: 'row',
              backgroundColor: '#EAD8F6',
              height: responsiveHeight(6),
              // justifyContent: 'space-around',
              gap: 38,
              alignItems: 'center',
              borderTopRightRadius: 10,
              borderTopLeftRadius: 10,
            }}>
            <Text style={styles.listheaderTxt}> Product Name</Text>
            <Text style={styles.listheaderTxt2}>Quantity</Text>
            <Text style={styles.listheaderTxt}>Amount</Text>
          </View>

          <View>
            {data &&
              data.map((value: any, index: any) => {
                return (
                  <View key={index}>
                    {value &&
                      value.orderHistroy.map((item: any, index: any) => {
                        return (
                          <View style={styles.CategoryList}>
                            <Avatar
                              size={40}
                              rounded
                              title={
                                item.productName &&
                                item.productName
                                  .toUpperCase()
                                  .split(' ')
                                  .map((word: any) => word.charAt(0))
                                  .join('')
                              }
                              containerStyle={{
                                backgroundColor: 'rgba(141, 75, 205, 1)',
                              }}
                            />
                            <View>
                              <View style={styles.AvatarName}>
                                <View>
                                  <Text style={styles.ListName} key={index}>
                                    {item.productName}
                                  </Text>
                                </View>
                                <View>
                                  <Text style={styles.ListName} key={index}>
                                    {item.retailStock}
                                  </Text>
                                </View>
                                <View>
                                  <Text style={styles.ListName} key={index}>
                                  {'\u20B9'}{item.amount}
                                  </Text>
                                </View>
                              </View>
                            </View>
                          </View>
                        );
                      })}
                  </View>
                );
              })}
          </View>
        </View>
      </View>
    </View>
  );
};

export default VendorProducts;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: responsiveWidth(100),
    backgroundColor: '#FFFFFF',
  },
  listheaderTxt: {
    color: '#000',
    fontSize: responsiveFontSize(2.2),
    fontWeight: '600',
    flexWrap: 'wrap',
    marginLeft: responsiveWidth(2),
  },
  TableList: {
    marginTop: 23,
    height: responsiveHeight(55),
    width: responsiveWidth(90),
    backgroundColor: 'white',
    borderRadius: responsiveWidth(3),
    alignSelf: 'center',
    elevation: 5,
  },
  listheaderTxt2: {
    color: '#000',
    fontSize: responsiveFontSize(2.2),
    fontWeight: '600',
    flexWrap: 'wrap',
  },
  AvatarName: {
    marginLeft: 10,
    width: responsiveWidth(20),
    display: 'flex',
    flexDirection: 'row',
    gap: 60,
    alignItems: 'center',
  },
  CategoryList: {
    marginLeft:4,
    alignItems: 'center',
    width: responsiveWidth(9),
    flexDirection: 'row',
    marginBottom: 10,
    paddingVertical: 10,
    borderBottomColor: '#8F8989',
    backgroundColor: '#FFFFFF',
  },
  ListName: {
    fontSize: responsiveFontSize(2),
    color: 'black',
    fontWeight: '600',
  },

  ProductList: {
    marginLeft: 10,
    width: responsiveWidth(40),
    display: 'flex',
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
});

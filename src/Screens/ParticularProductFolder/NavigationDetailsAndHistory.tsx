import React, {useContext, useEffect, useState} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {createMaterialTopTabNavigator} from '@react-navigation/material-top-tabs';
const Tab = createMaterialTopTabNavigator();
import ProductDetails from './ProductDetails';
import ProductHistory from './ProductHistory';
import {useRoute} from '@react-navigation/native';
import {AuthContext} from '../Context/authContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {getSingleProductApi} from '../../Store/Api';
import {Avatar} from 'react-native-elements';
import {responsiveFontSize, responsiveWidth} from 'react-native-responsive-dimensions';

const NavigationDetailsAndHistory = () => {
  const route = useRoute();
  const {productId}: any = route.params;
  const [data, setData] = useState<any>([]);
  const [customerId, setcustomerId] = useState<string | null>('');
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
      const res: any = await getSingleProductApi(
        customerId,
        idSalon,
        productId,
      );
      setData(res.data);
    } catch (err) {
      return err;
    }
  };

  useEffect(() => {
    if (customerId && idSalon) {
      getList(customerId, idSalon);
    }
  }, [customerId, idSalon, productId]);

  return (
    <>
      <View style={styles.container}>
        {}
        <View style = {styles.AvatarName}>
          <Avatar
            size={50}
            rounded
            title={
              data.productName &&
              data.productName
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
            <Text style={styles.ListName}>
              {data?.productName
                ? data.productName.charAt(0).toUpperCase() +
                  data.productName.slice(1)
                : '----'}
            </Text>
          </View>
        </View>
      </View>
      <Tab.Navigator
        screenOptions={{
          tabBarActiveTintColor: 'rgba(141, 75, 205, 1)',
          tabBarLabelStyle: {fontWeight: '800'},
          tabBarIndicatorStyle: {backgroundColor: 'rgba(141, 75, 205, 1)'},
        }}>
        <Tab.Screen name="Details">
          {props => <ProductDetails {...props} productId={productId} />}
        </Tab.Screen>
        <Tab.Screen name="History">
          {props => <ProductHistory {...props} productId={productId} />}
        </Tab.Screen>
      </Tab.Navigator>
    </>
  );
};

export default NavigationDetailsAndHistory;

const styles = StyleSheet.create({
  container: {
    // flex: 1,
    // width: responsiveWidth(100),
    backgroundColor: '#FFFFFF',
  },
  ListName: {
    fontSize: responsiveFontSize(2.8),
    color: 'black',
    fontWeight:"600"
  },
  AvatarName : {
    marginLeft: 20,
    // width: responsiveWidth(40),
    display: 'flex',
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    marginTop :23
  }
});

import React, {useContext, useEffect, useState} from 'react';
import {View} from 'react-native-animatable';
import {createMaterialTopTabNavigator} from '@react-navigation/material-top-tabs';
const Tab = createMaterialTopTabNavigator();
import VendorDetails from './VendorDetails';
import VendorProducts from './VendorProducts';
import {useRoute} from '@react-navigation/native';
import {StyleSheet, Text} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {AuthContext} from '../Context/authContext';
import {getSingleVendorApi} from '../../Store/Api';
import {Avatar} from 'react-native-elements';
import {
  responsiveFontSize,
  responsiveScreenWidth,
  responsiveWidth,
} from 'react-native-responsive-dimensions';

const NavigationDetailsAndProduct = ({
  vendorDetails,
  vendorProducts,
  isLoading,
}: any) => {
  const route = useRoute();
  const {vendorId}: any = route.params;

  const [data, setData] = useState([]);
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
  }, [customerId, salonId, vendorId]);

  return (
    <>
      <View style={styles.container}>
        {data &&
          data.map((value: any, index: any) => {
            return (
              <View style={styles.AvatarName} key={index}>
                <Avatar
                  size={50}
                  rounded
                  title={
                    value.vendorName && value.vendorName.toUpperCase().slice(0)
                    .toUpperCase()
                    .split(' ')
                    .map((word: any) =>
                      word.charAt(0),
                    )
                    .join('')
                  }
                  containerStyle={{
                    backgroundColor: 'rgba(141, 75, 205, 1)',
                  }}
                />
                <View>
                  <Text style={styles.ListName}>
                    {value?.vendorName
                      ? value.vendorName.charAt(0).toUpperCase() +
                        value.vendorName.slice(1)
                      : '----'}
                  </Text>
                </View>
              </View>
            );
          })}
      </View>
      <Tab.Navigator
        screenOptions={{
          tabBarActiveTintColor: 'rgba(141, 75, 205, 1)',
          tabBarLabelStyle: {fontWeight: '800'},
          tabBarIndicatorStyle: {backgroundColor: 'rgba(141, 75, 205, 1)'},
        }}>
        <Tab.Screen name="Details">
          {props => <VendorDetails {...props} vendorId={vendorId} />}
        </Tab.Screen>
        <Tab.Screen name="Products">
          {props => <VendorProducts {...props} vendorId={vendorId} />}
        </Tab.Screen>
      </Tab.Navigator>
    </>
  );
};

export default NavigationDetailsAndProduct;

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
  },

  AvatarName: {
    // width: responsiveWidth(50),
    marginTop: 20,
    marginLeft:20,
    display:"flex",
    flexDirection:"row",
    gap:10,
    alignItems:"center"
  },

  ListName: {
    fontSize: responsiveFontSize(2.8),
    color: 'black',
    fontWeight:"600"
  },
});

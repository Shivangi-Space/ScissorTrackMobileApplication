import React, {useEffect, useState} from 'react';
import {StyleSheet, Text, View, Image} from 'react-native';
import {responsiveHeight} from 'react-native-responsive-dimensions';
import {responsiveWidth} from 'react-native-responsive-dimensions';
import {responsiveFontSize} from 'react-native-responsive-dimensions';
import {ActivityIndicator} from 'react-native';
import {getSingleVendorApi} from '../../Store/Api';
import {useRoute} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {RootStackParamList} from '../../Navigation/AuthStack';
import {AuthContext} from '../Context/authContext';
import {useContext} from 'react';

const VendorDetails = ({vendorId}: any) => {
  const route = useRoute();
  const [org, setOrg]: any = useContext(AuthContext);
  const [idSalon, setIdSalon] = useState<any>();
  const [singleData, setSingleData] = useState<any>(null);
  const [salonId, setSalonId] = useState<string | null>('');
  const [customerId, setcustomerId] = useState<string | null>('');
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

      setSingleData(res.data);
    } catch (error) {
      console.error('Error fetching single vendor data:', error);
    }
  };

  useEffect(() => {
    if (customerId && idSalon) {
      getList(customerId, idSalon);
    }
  }, [customerId, idSalon, vendorId]);

 

  return (
    <View style={styles.container}>
      {singleData &&
        singleData.map((value: any, index: any) => {
          
          return (
            <View style={styles.table} key={index}>
              <View style={{gap: 25, padding: 35}}>
                <View style={styles.List}>
                  <Text style={styles.listName}>Vendor Name :</Text>
                  <Text style={styles.listNameEmail}>
                    {value?.vendorName ? value?.vendorName : '---'}
                  </Text>
                </View>

                <View style={styles.List}>
                  <Text style={styles.listName}>Vendor Email :</Text>
                  <Text style={styles.listNameEmail}>
                    {value?.vendorEmail ? value?.vendorEmail : '---'}
                  </Text>
                </View>

                <View style={styles.List}>
                  <Text style={styles.listName}>Phone Number : </Text>
                  <Text style={styles.listNameEmail}>
                    {value?.vendorPhoneNumber
                      ? value?.vendorPhoneNumber
                      : '---'}
                  </Text>
                </View>

                <View style={styles.List}>
                  <Text style={styles.listName}>Address :</Text>
                  <Text style={styles.listNames}>
                    {value?.vendorAddress ? value?.vendorAddress : '---'}
                  </Text>
                </View>
              </View>
            </View>
          );
        })}
    </View>
  );
};

export default VendorDetails;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: responsiveWidth(100),
    backgroundColor: '#FFFFFF',
  },
  List: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  table: {
    marginTop: 20,
    // height: responsiveHeight(31),
    width: responsiveWidth(94),
    backgroundColor: 'white',
    borderRadius: responsiveWidth(5),
    alignSelf: 'center',
    elevation: 5,
  },
  listNameEmail: {
    color: 'black',
    fontWeight: '500',
    width: responsiveWidth(50),
  },
  listNames: {
    marginLeft: 40,
    color: 'black',
    fontWeight: '500',
    width: responsiveWidth(50),
  },
  listNamess: {
    marginRight: 60,
    color: 'black',
    fontWeight: '700',
  },
  CategoryList: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 25,
    padding: 35,
  },
  listName: {
    fontSize: responsiveFontSize(2),
    color: 'black',
    fontWeight: '700',
    // width: responsiveWidth(18),
  },
});

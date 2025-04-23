import {useRoute} from '@react-navigation/native';
import React, {useContext, useEffect, useState} from 'react';
import {getSingleProductApi} from '../../Store/Api';
import {StyleSheet, Text, View} from 'react-native';
import {RootStackParamList} from '../../Navigation/AuthStack';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import {AuthContext} from '../Context/authContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {locale} from 'moment';
import {array} from 'yup';

const ProductDetails = ({productId}: any) => {
  const route = useRoute();
  const [singleData, setSingleData] = useState([]);
  const [filteredProductData, setFilteredProductData] = useState<any>([]);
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

  interface PerticularEmployeeDataProps {
    navigation: NativeStackNavigationProp<
      RootStackParamList,
      'particularProduct'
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

  const singleList = async (customerId: any, idSalon: any) => {
    try {
      const res = await getSingleProductApi(customerId, idSalon, productId);
      setSingleData(res.data);
      setFilteredProductData(res.data);
    } catch (err) {
      return err;
    }
  };

  useEffect(() => {
    if (customerId && idSalon) {
      singleList(customerId, idSalon);
    }
  }, [customerId, idSalon, productId]);

  return (
    <View style={styles.container}>
      <View style={styles.table}>
        <View style={{gap: 33, padding: 35}}>
          <View style={styles.List}>
            <Text style={styles.ListName}>Product Name :</Text>
            <Text style={styles.ValueName1}>
              {filteredProductData.productName}
            </Text>
          </View>

          <View style={styles.List}>
            <Text style={styles.ListName}> MRP Price :</Text>
            <Text style={styles.ValueName}>
              {'\u20B9'} {filteredProductData.fullPrice}
            </Text>
          </View>

          <View style={styles.List}>
            <Text style={styles.ListName}>Selling Price :</Text>
            <Text style={styles.ValueName}>
              {'\u20B9'} {filteredProductData.sellPrice}
            </Text>
          </View>

          <View style={styles.List}>
            <Text style={styles.ListName}>Cost Price :</Text>
            <Text style={styles.ValueName3}>
              {'\u20B9'} {filteredProductData.costPrice}
            </Text>
          </View>

          <View style={styles.List}>
            <Text style={styles.ListName}>Vendor Name :</Text>
            <Text style={styles.ValueName4}>
              {filteredProductData.vendorName}
            </Text>
          </View>

          <View style={styles.List}>
            <Text style={styles.ListName}>Brand Name :</Text>
            <Text style={styles.ValueName}>
              {filteredProductData.brandName}
            </Text>
          </View>

          <View style={styles.List}>
            <Text style={styles.ListName}>Available Stock:</Text>

            {filteredProductData.availableStock &&
              filteredProductData.availableStock.map((v: any, index: any) => {
                return (
                  <Text style={styles.ValueName} key={index}>
                    {v.retailStock}
                  </Text>
                );
              })}
          </View>
          <View style={styles.List}>
            <Text style={styles.ListName}>Desciption :</Text>
            <Text style={styles.ValueName3}>
              {filteredProductData.productDescription
                ? filteredProductData.productDescription
                : '---'}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default ProductDetails;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  table: {
    marginTop: 20,
    height: responsiveHeight(66),
    width: responsiveWidth(94),
    backgroundColor: 'white',
    borderRadius: responsiveWidth(5),
    alignSelf: 'center',
    elevation: 5,
  },
  List: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  ListName: {
    fontSize: responsiveFontSize(2.2),
    color: 'black',
    fontWeight: '700',
  },

  ValueName: {
    color: 'black',
    fontWeight: '500',
    width: responsiveWidth(50),
    left: 24,
  },
  ValueName1: {
    color: 'black',
    fontWeight: '500',
    width: responsiveWidth(50),
    left: 6,
  },
  ValueName3: {
    color: 'black',
    fontWeight: '500',
    width: responsiveWidth(50),
    left: 37,
  },
  ValueName4: {
    color: 'black',
    fontWeight: '500',
    width: responsiveWidth(50),
    left: 16,
  },
});

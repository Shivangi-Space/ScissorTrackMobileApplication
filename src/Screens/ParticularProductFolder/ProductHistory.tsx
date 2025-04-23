import {useRoute} from '@react-navigation/native';
import React, {useContext, useEffect, useState} from 'react';
import {Text, View} from 'react-native';
import {StyleSheet} from 'react-native';
import {getSingleProductApi, getSingleVendorApi} from '../../Store/Api';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import {AuthContext} from '../Context/authContext';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../Navigation/AuthStack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Avatar} from 'react-native-elements';

const ProductHistory = ({productId}: any) => {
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

  const getList = async (customerId: any, idSalon: any) => {
    try {
      const res: any = await getSingleProductApi(
        customerId,
        idSalon,
        productId,
      );
      setSingleData(res.data[0]);
      if (res.data) {
        setFilteredProductData(res.data);
        
      }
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
    <View style={styles.container}>
      <View>
        <View style={styles.TableList}>
          <View
            style={{
              flexDirection: 'row',
              backgroundColor: '#EAD8F6',
              height: responsiveHeight(6),
              justifyContent: 'space-around',
              alignItems: 'center',
              borderTopRightRadius: 10,
              borderTopLeftRadius: 10,
            }}>
            <Text style={styles.listheaderTxt}>Vendor Name</Text>
            <Text style={styles.listheaderTxt2}>Quantity</Text>
            <Text style={styles.listheaderTxt3}>Date </Text>
          </View>

          <View style={styles.CategoryList}>
            <View>
              <View style={styles.AvatarName}>
                <Avatar
                  size={40}
                  rounded
                  title={
                    filteredProductData.vendorName &&
                    filteredProductData.vendorName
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
                  <Text style={styles.listName}>
                    {filteredProductData?.vendorName
                      ? filteredProductData.vendorName
                          .charAt(0)
                          .toUpperCase() +
                        filteredProductData.vendorName.slice(1)
                      : '---'}
                  </Text>
                </View>
                
                <Text style={styles.listName}>
                  {filteredProductData.availableStock &&
                    filteredProductData.availableStock.map(
                      (value: any, index: any) => {
                        return (
                          <Text style={styles.listNames} key={index}>
                            {value.retailStock}
                          </Text>
                        );
                      },
                    )}
                </Text>

                <Text style={styles.listName}>
                  {filteredProductData.availableStock &&
                    filteredProductData.availableStock.map(
                      (value: any, index: any) => {
                        return (
                          <Text style={styles.listName}>
                            {value.dateCreated}
                          </Text>
                        );
                      },
                    )}{' '}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

export default ProductHistory;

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
    marginRight: responsiveWidth(3),
  },
  listheaderTxt3: {
    color: '#000',
    fontSize: responsiveFontSize(2.2),
    fontWeight: '600',
    flexWrap: 'wrap',
    marginRight: responsiveWidth(6),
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
    marginRight: responsiveWidth(10),
  },
  AvatarName: {
    marginLeft: 10,
    width: responsiveWidth(40),
    display: 'flex',
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },

  CategoryList: {
    alignItems: 'center',
    width: responsiveWidth(90.3),
    flexDirection: 'row',
    marginBottom: 10,
    // borderBottomWidth: 0.2,
    paddingVertical: 10,
    borderBottomColor: '#8F8989',
    backgroundColor: '#FFFFFF',
  },
  listName: {
    fontSize: responsiveFontSize(2),
    color: 'black',
    fontWeight: '700',
    width: responsiveWidth(20),
  },

  listNames: {
    fontSize: responsiveFontSize(2),
    color: 'black',
    fontWeight: '700',
    width: responsiveWidth(20),
    marginLeft:responsiveWidth(23)
  },
});

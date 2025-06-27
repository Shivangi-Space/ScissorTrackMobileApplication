/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-shadow */
import {
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import React, {useContext} from 'react';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import {Avatar} from '@rneui/themed';

import {getAllCustomerDetails, getAllSalonList} from './Store/Api';
import {useState, useEffect} from 'react';
const color = [
  '#2C3E50',
  '#34495E',
  '#1F618D',
  '#512E5F',
  '#4A235A',
  '#5D6D7E',
  '#6C3483',
  '#273746',
  '#884EA0',
  '#1A237E',
];
import AsyncStorage from '@react-native-async-storage/async-storage';
import {GoogleSignin} from '@react-native-google-signin/google-signin';
import {useNavigation} from '@react-navigation/native';
import {logout} from 'react-native-app-auth';
import {AuthContext} from './Screens/Context/authContext';

import ProfileNavigation from './Screens/ProfileFolder/ProfileNavigation';
const SettingPage = () => {
  const [org, setOrg]: any = useContext(AuthContext);

  const [allList, setAllList] = useState<any>([]);
  const [salonList, setSalonList] = useState([]);
  const navigation = useNavigation<any>();
  const [isLoading, setIsLoading] = useState(true);

  const [customerIds, setCustomerIds] = useState<string | null>('');
  const getSalonIdFromLocalStorage = async () => {
    try {
      const customerId = await AsyncStorage.getItem('customerId');
      setCustomerIds(customerId);
    } catch (err) {
      console.log(err);
    }
  };
  useEffect(() => {
    getSalonIdFromLocalStorage();
  }, []);

  const getList = async (customerIds: any) => {
    try {
      const response = await getAllCustomerDetails(customerIds);
      setAllList(response.data);
    } catch (error: any) {
      console.log('error', error);
    }
  };
  useEffect(() => {
    if (customerIds) {
      getList(customerIds);
    }
  }, [customerIds]);

  const getSalonList = async () => {
    try {
      const response = await getAllSalonList(customerIds);
      setSalonList(response.data);
    } catch (error: any) {
      console.log('error', error);
    }
  };
  useEffect(() => {
    if (customerIds) {
      getSalonList();
    }
  }, [customerIds]);

  const signOut = async () => {
    try {
      await GoogleSignin.revokeAccess();
      await GoogleSignin.signOut();
      await AsyncStorage.clear();
      navigation.navigate('GoogleSignIn');
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const logOut = () => {
    Alert.alert(
      'Do you want to Logout',
      '',
      [
        {
          text: 'Exit',
          onPress: () => null,
        },
        {
          text: 'Logout',
          onPress: async () => await signOut(),
        },
      ],
      {cancelable: true},
    );
  };

  return (
    <View style={{flex: 1, backgroundColor: '#FFFFFF'}}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: 20,
          paddingVertical: 22,
        }}>
        <Avatar
          size={65}
          rounded
          title={
            allList?.customerName &&
            allList?.customerName
              .split(' ')
              .map((word: any) => word.charAt(0))
              .join('')
          }
          containerStyle={{
            backgroundColor: '#8D4BCD',
          }}
        />
        {isLoading && allList.length === 0 ? (
          //           // Display loading indicator when data is loading
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#0000ff" />
          </View>
        ) : (
          <View
            style={{
              paddingRight: responsiveWidth(10),
              width: responsiveWidth(50),
            }}>
            <View>
              <Text
                style={{
                  color: '#000000',
                  fontSize: responsiveFontSize(2.7),
                  fontWeight: '700',
                }}>
                {allList?.customerName ? allList?.customerName : '-----'}
              </Text>
            </View>
            <Text>
              <Text style={{color: '#888282'}}>
                {allList?.customerEmail ? allList?.customerEmail : '----'}
              </Text>
            </Text>
          </View>
        )}

        <TouchableOpacity
          onPress={() => {
            logOut();
          }}>
          <Image
            source={require('./assets/Images/LogoutProfile.png')}
            style={{
              height: responsiveHeight(5),
              width: responsiveWidth(10),
            }}
          />
        </TouchableOpacity>
      </View>
      <View style={{flex: 1}}>
        <ProfileNavigation />
      </View>
    </View>
  );
};

export default SettingPage;

const styles = StyleSheet.create({
  container: {
    height: responsiveHeight(100),
    width: responsiveWidth(100),
    backgroundColor: '#794BDA69',
  },
  linearGradient: {
    flexDirection: 'row',
    height: responsiveHeight(10),
    width: responsiveWidth(80),
    borderRadius: 20,
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    marginBottom: 10,
  },
  container2: {
    flex: 1,
    width: responsiveWidth(100),
    backgroundColor: 'white',
    marginTop: responsiveHeight(22),
    borderTopLeftRadius: responsiveWidth(20),
    borderTopRightRadius: responsiveWidth(20),
  },
  employeeBox: {
    height: responsiveHeight(26),
    width: responsiveWidth(86),
    backgroundColor: 'white',
    borderRadius: responsiveWidth(10),
    position: 'absolute',
    bottom: responsiveHeight(62),
    marginLeft: responsiveWidth(8),
    elevation: 10,
  },
  textFlex: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 3,
  },
  employeeName: {
    color: 'black',
    fontSize: responsiveFontSize(2.5),
    bottom: responsiveHeight(2),
    fontWeight: '600',
  },
  employeeDesignation: {
    color: 'gray',
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
    alignSelf: 'center',
    bottom: responsiveHeight(2),
  },
  button: {
    height: responsiveHeight(7),
    width: responsiveWidth(40),
    borderRadius: responsiveWidth(4),
  },
  buttonFlex: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  textFlex2: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
});

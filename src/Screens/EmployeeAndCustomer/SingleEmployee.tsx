import React, {useContext, useEffect, useState} from 'react';
import {View, Text, TouchableOpacity, Image, StyleSheet} from 'react-native';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import {getSingleEmployee} from '../../Store/Api';
import {RootStackParamList} from '../../Navigation/AuthStack'; // Adjust import path if needed
import {ActivityIndicator} from 'react-native-paper';
import {AuthContext} from '../Context/authContext';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

type SingleEmployeeRouteProp = RouteProp<RootStackParamList, 'SingleEmployee'>;

const SingleEmployeeScreen = () => {
  const route = useRoute<SingleEmployeeRouteProp>();
  const {employeeId} = route.params;
  const navigation = useNavigation<NavigationProp>();

  const [org, setOrg]: any = useContext(AuthContext);

  const [employee, setEmployee] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [salonId, setSalonId] = useState<string | null>('');
  const [customerId, setcustomerId] = useState<string | null>('');
  const [idSalon, setIdSalon] = useState<any>();
  let customerIdw: any;
  let salonIds: any;

  const [isMounted, setIsMounted] = useState(true);

  // useEffect(() => {

  //   const fetchEmployeeDetails = async () => {
  //     try {
  //       setLoading(true);
  //       const storedCustomerId = await AsyncStorage.getItem('customerId');
         
  //       console.log('Current salonId from context:', org?.salonId);
  //       console.log('CustomerId:', storedCustomerId);
  //       console.log('EmployeeId:', employeeId);

  //       if (!storedCustomerId || !org?.salonId || !employeeId) {
  //         console.error('Missing required IDs:', {
  //           customerId: storedCustomerId,
  //           salonId: org?.salonId,
  //           employeeId: employeeId,
  //         });
  //         return;
  //       }

  //       const response = await getSingleEmployee(
  //         storedCustomerId,
  //         org.salonId, // Use salonId from context
  //         employeeId,
  //       );

  //       console.log('API Response:', response);

  //       if (isMounted && response?.data) {
  //         setEmployee(response.data);
  //       } else {
  //         console.error('No employee data in response');
  //       }
  //     } catch (error) {
  //       console.error('Error fetching employee details:', error);
  //     } finally {
  //       if (isMounted) {
  //         setLoading(false);
  //       }
  //     }
  //   };

  //   fetchEmployeeDetails();
  //   return () => {
  //     setIsMounted(false);
  //   };
  // }, [employeeId, org?.customerId, org?.salonId]);

  useEffect(() => {
    const fetchEmployeeDetails = async () => {
      if (!employeeId || !org?.customerId || !org?.salonId) return;

      try {
        setLoading(true);
        const response = await getSingleEmployee(
          org.customerId,
          org.salonId,
          employeeId,
        );

        if (isMounted && response?.data) {
          setEmployee(response.data);
        }
      } catch (error) {
        console.error('Error:', error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchEmployeeDetails();
    return () => setIsMounted(false);
  }, [employeeId, org?.customerId, org?.salonId]);

  // const getSalonIdFromLocalStorage = async () => {
  //   try {
  //     customerIdw = await AsyncStorage.getItem('customerId');
  //     salonIds = await AsyncStorage.getItem('salonId');

  //     setSalonId(idSalon);
  //     setcustomerId(customerIdw);
  //   } catch (err) {
  //     console.log(err);
  //   }
  // };
  // useEffect(() => {
  //   getSalonIdFromLocalStorage();
  // }, []);

  const getSingleEmployeeDataFunc = async (customerId: string) => {
    try {
      const response = await getSingleEmployee(customerId, idSalon, employeeId);
      if (response.data) {
        setEmployee(response.data);
      }
      console.log(response.data, 'empDet');
    } catch (err) {
      console.error('Error fetching details: ', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#884EA0" />
        <Text style={{
          color: '#884EA0',
          fontSize: 15,
          fontWeight: '500',
          marginTop: 10,
          textAlign: 'center'
        }}>
          Loading Employee Details...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <>
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={styles.backbutton}>
        <Image
          source={require('../../assets/Icons/arrowleft.png')}
          style={{
            height: responsiveHeight(4),
            width: responsiveWidth(8),
          }}
        />
      </TouchableOpacity>

      {/* Profile screen */}
      <View style={styles.profileSection}>
        <View style={styles.leftProfileSection}>
          {/* <Image
            source={require('../../assets/Icons/profiletem.png')}
            style={styles.avatar}
          /> */}
          <View
          style={{
            marginLeft: responsiveWidth(3),
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: '#F4F6F8',
            borderRadius: 60,
            width: 40,
            height: 40,
          }}>
          
          <Image
        source={
          employee?.employeeGender === 'Female'
            ? require('../../assets/Icons/femaleAvatar.png')
            : employee?.employeeGender === 'Male'
            ? require('../../assets/Icons/maleAvatar.png')
            : require('../../assets/Icons/userAvatar.png')
        }
        style={{
          height: 30,
          width: 30,
          borderRadius: 50,
        }}
      />
        </View>
          <View style={styles.secondProfileSection}>
            <Text style={styles.name}>
              {employee?.employeeName}
            </Text>
            <Text style={styles.jobRoleStyle}>{employee?.employeeJobRole}</Text>
          </View>
        </View>
        <TouchableOpacity
        onPress={() => {
          console.log('Navigating with employeeId:', employeeId);
          navigation.navigate('EmployeeProfile', {
            employeeId: employeeId
          });
        }}
      >
          <Text style={styles.viewProfile}>View Profile</Text>
        </TouchableOpacity>
      </View>

      {/* Navigation options */}
      <View style={styles.navOptions}>
      <TouchableOpacity
          style={styles.servicesGiven}
          onPress={() => {
            console.log('Navigating to Services Given with employeeId:', employeeId);
            // Navigate to the new ServicesGiven screen, passing employeeId
            navigation.navigate('ServicesGiven', {
              employeeId: employeeId
            });
          }}
        >
        <View style={styles.leftSide}>
            <Image
              source={require('../../assets/Images/Vector.png')}
              style={{
                width: 22,
                height: 24,
              }}
            />
            <Text style={{color: 'black'}}>Services given</Text>
          </View>
          {/* Navigation arrow */}
          <View>
            <Image
              source={require('../../assets/Icons/arrowright.png')}
              style={{
                height: responsiveHeight(3),
                width: responsiveWidth(6),
                marginRight: 4,
              }}
            />
          </View>
        </TouchableOpacity>
        <TouchableOpacity style={styles.specialServices}
        onPress={() => {
          console.log('Navigating to Specialized Services with employeeId:', employeeId);
          navigation.navigate('EmployeeSpecializedServices', {
            employeeId: employeeId
          });
        }}
        >
          <View style={styles.leftSide}>
          <Image
            source={require('../../assets/Images/specializedServices.png')}
            style={{
              width: 24,
              height: 24,
            }}
          />
          <Text style={{color: 'black'}}>Specialized services</Text>
          </View>
           {/* Navigation arrow */}
           <View>
            <Image
              source={require('../../assets/Icons/arrowright.png')}
              style={{
                height: responsiveHeight(3),
                width: responsiveWidth(6),
                marginRight: 4,
              }}
            />
          </View>
        </TouchableOpacity>
      </View>
      </>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: responsiveWidth(6),
    backgroundColor: '#fff',
  },
  backbutton: {
    marginBottom: responsiveHeight(3),
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    // backgroundColor: 'yellow',
    height: responsiveHeight(8),
    paddingBottom: responsiveHeight(3),
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    marginTop: 10,
  },
  leftProfileSection: {
    display: 'flex',
    flexDirection: 'row',
  },
  avatar: {
    width: responsiveWidth(12),
    height: responsiveHeight(5.5),
    borderRadius: 25,
    backgroundColor: '#ddd',
  },
  secondProfileSection: {
    // backgroundColor: 'red',
    marginLeft: responsiveWidth(4),
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    marginRight: responsiveWidth(12),
    color: 'black',
  },
  jobRoleStyle: {
    fontSize: 14,
    color: '#868686',
  },
  phone: {
    color: 'gray',
  },
  viewProfile: {
    color: '#884EA0',
    fontWeight: 'bold',
  },
  actionbutton: {
    flexDirection: 'row',
    marginTop: responsiveHeight(5),
    gap: responsiveHeight(2),
    justifyContent: 'space-between',
  },
  callbutton: {
    padding: 10,
    backgroundColor: 'white',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'grey',
    paddingHorizontal: responsiveWidth(14),
  },
  option: {
    marginTop: responsiveHeight(4),
    padding: responsiveWidth(4),
    flexDirection: 'row',
  },
  avatarr: {
    width: responsiveWidth(6),
    height: responsiveHeight(3),
    borderRadius: 25,
  },
  optionText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'black',
    marginLeft: responsiveWidth(4),
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  navOptions: {
    // height: responsiveHeight(15),
    padding: 10,
    // borderWidth: 1,
    // borderColor: 'red',
    gap: 20,
    marginTop: 15,
  },
  servicesGiven: {
    display: 'flex',
    flexDirection: 'row',
    // backgroundColor: 'yellow',
    justifyContent: 'space-between',
    height: 40,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  leftSide: {
    display: 'flex',
    flexDirection: 'row',
    gap: 10,
  },
  specialServices: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
});

export default SingleEmployeeScreen;
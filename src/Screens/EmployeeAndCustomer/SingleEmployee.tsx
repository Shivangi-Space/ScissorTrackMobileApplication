import React, {useContext, useEffect, useState} from 'react';
import {View, Text, TouchableOpacity, Image, StyleSheet, Platform} from 'react-native';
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
import LinearGradient from 'react-native-linear-gradient';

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
  const capitalizeFirstLetter = (str: string) => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  return (
    <View style={styles.container}>
      {/* Gradient Header */}
      <LinearGradient
        colors={['#273186', '#E194D3']}
        start={{ x: 0.1, y: 0.1 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.headerGradient}
      >
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Image
              source={require('../../assets/Icons/arrowleft.png')}
              style={styles.backIcon}
            />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>
              {capitalizeFirstLetter(employee?.employeeName)}
            </Text>
            <Text style={styles.headerSubtitle}>
              {capitalizeFirstLetter(employee?.employeeJobRole)}
            </Text>
          </View>
          <View style={styles.viewProfileGradient}>
          <TouchableOpacity
            style={styles.viewProfileButton}
            onPress={() => {
              navigation.navigate('EmployeeProfile', {
                employeeId: employeeId
              });
            }}
          >
            <Text style={styles.viewProfileText}>View Profile</Text>
          </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.contentContainer}>
        {/* Profile Card */}
        {/* <View style={styles.profileCard}>
          <View style={styles.profileInfo}>
            <View style={styles.avatarContainer}>
              <Image
                source={
                  employee?.employeeGender === 'Female'
                    ? require('../../assets/Icons/femaleAvatar.png')
                    : employee?.employeeGender === 'Male'
                    ? require('../../assets/Icons/maleAvatar.png')
                    : require('../../assets/Icons/userAvatar.png')
                }
                style={styles.avatarImage}
              />
            </View>
            <View style={styles.nameContainer}>
              <Text style={styles.nameText}>{employee?.employeeName.charAt(0).toUpperCase() + employee?.employeeName.slice(1) || 'N/A'}</Text>
              <Text style={styles.roleText}>{employee?.employeeJobRole.charAt(0).toUpperCase() + employee?.employeeJobRole.slice(1) || 'N/A'}</Text>  
            </View>
          </View>
          <TouchableOpacity
            style={styles.viewProfileButton}
            onPress={() => {
              navigation.navigate('EmployeeProfile', {
                employeeId: employeeId
              });
            }}
          >
            <LinearGradient
              colors={['#273186', '#E194D3']}
              start={{ x: 0.1, y: 0.1 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.viewProfileGradient}
            >
              <Text style={styles.viewProfileText}>View Profile</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View> */}

        {/* Navigation Options */}
        <View style={styles.optionsContainer}>
          <TouchableOpacity
            style={styles.optionCard}
            onPress={() => {
              navigation.navigate('ServicesGiven', {
                employeeId: employeeId
              });
            }}
          >
            <View style={styles.optionContent}>
              <View style={styles.optionIconContainer}>
                <Image
                  source={require('../../assets/Images/Vector.png')}
                  style={styles.optionIcon}
                />
              </View>
              <Text style={styles.optionText}>Services Given</Text>
            </View>
            <Image
              source={require('../../assets/Icons/arrowright.png')}
              style={styles.arrowIcon}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.optionCard}
            onPress={() => {
              navigation.navigate('EmployeeSpecializedServices', {
                employeeId: employeeId
              });
            }}
          >
            <View style={styles.optionContent}>
              <View style={styles.optionIconContainer}>
                <Image
                  source={require('../../assets/Images/specializedServices.png')}
                  style={styles.optionIcon}
                />
              </View>
              <Text style={styles.optionText}>Specialized Services</Text>
            </View>
            <Image
              source={require('../../assets/Icons/arrowright.png')}
              style={styles.arrowIcon}
            />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F8',
  },
  headerGradient: {
    paddingTop: Platform.OS === 'ios' ? responsiveHeight(5) : responsiveHeight(2),
    paddingBottom: responsiveHeight(2),
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center', // Center items horizontally
    paddingHorizontal: responsiveWidth(3),
  },
  backButton: {
    marginLeft: responsiveWidth(1.8),
  },
  backIcon: {
    width: 28,
    height: 28,
  },
  headerContent: {
    flex: 1,
    marginLeft: responsiveWidth(4),
  },
  headerTitle: {
    fontSize: responsiveFontSize(2.4),
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: responsiveFontSize(1.6),
    color: '#fff',
    opacity: 0.8,
    marginTop: responsiveHeight(0.5),
  },
  contentContainer: {
    flex: 1,
    padding: responsiveWidth(4),
  },
  // profileCard:{
  //   backgroundColor: '#fff',
  //   borderRadius: 15,
  //   padding: responsiveWidth(4),
  //   marginBottom: responsiveHeight(3),
  //   shadowColor: '#000',
  //   shadowOffset: {
  //     width: 0,
  //     height: 2,
  //   },
  //   shadowOpacity: 0.1,
  //   shadowRadius: 3,
  //   elevation: 3,
  // },
  // profileInfo: {
  //   flexDirection: 'row',
  //   alignItems: 'center',
  //   marginBottom: responsiveHeight(2),
  // },
  // avatarContainer: {
  //   width: responsiveWidth(15),
  //   height: responsiveWidth(15),
  //   borderRadius: responsiveWidth(7.5),
  //   backgroundColor: '#F4F6F8',
  //   justifyContent: 'center',
  //   alignItems: 'center',
  // },
  // avatarImage: {
  //   width: responsiveWidth(10),
  //   height: responsiveWidth(10),
  //   borderRadius: responsiveWidth(5),
  // },
  // nameContainer: {
  //   marginLeft: responsiveWidth(3),
  // },
  // nameText: {
  //   fontSize: responsiveFontSize(2.2),
  //   fontWeight: '600',
  //   color: '#1A1A1A',
  //   marginBottom: responsiveHeight(0.5),
  // },
  // roleText: {
  //   fontSize: responsiveFontSize(1.8),
  //   color: '#666',
  // },
  viewProfileButton: {
    alignSelf: 'flex-start',
    borderRadius: 8,
    overflow: 'hidden',
    // backgroundColor: 'black'
  },
  viewProfileGradient: {
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(1),
  },
  viewProfileText: {
    color: '#fff',
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
  },
  optionsContainer: {
    marginTop: responsiveHeight(2),
  },
  optionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: responsiveWidth(4),
    marginBottom: responsiveHeight(2),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionIconContainer: {
    width: responsiveWidth(10),
    height: responsiveWidth(10),
    borderRadius: responsiveWidth(5),
    backgroundColor: '#F4F6F8',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: responsiveWidth(3),
  },
  optionIcon: {
    width: responsiveWidth(6),
    height: responsiveWidth(6),
  },
  optionText: {
    fontSize: responsiveFontSize(1.8),
    color: '#1A1A1A',
    fontWeight: '500',
  },
  arrowIcon: {
    width: responsiveWidth(6),
    height: responsiveWidth(6),
    
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
});

export default SingleEmployeeScreen;
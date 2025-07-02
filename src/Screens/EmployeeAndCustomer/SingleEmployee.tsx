import React, { useContext, useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, Platform, ScrollView, FlatList } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import { getSingleEmployee } from '../../Store/Api';
import { RootStackParamList } from '../../Navigation/AuthStack'; // Adjust import path if needed
import { ActivityIndicator } from 'react-native-paper';
import { AuthContext } from '../Context/authContext';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

type SingleEmployeeRouteProp = RouteProp<RootStackParamList, 'SingleEmployee'>;

const SingleEmployeeScreen = () => {
  const route = useRoute<SingleEmployeeRouteProp>();
  const { employeeId } = route.params;
  const navigation = useNavigation<NavigationProp>();

  const [org, setOrg]: any = useContext(AuthContext);

  const [employee, setEmployee] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [salonId, setSalonId] = useState<string | null>('');
  const [customerId, setcustomerId] = useState<string | null>('');
  const [idSalon, setIdSalon] = useState<any>();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedTab, setSelectedTab] = useState<string>('Services');
  let customerIdw: any;
  let salonIds: any;

  const [isMounted, setIsMounted] = useState(true);

  const [cardData, setCardData] = useState({
    employeeIncome: 0, // Employee Income generated
    employeeOverallCommission: 0, // Employee Overall commission
    serviceCount: 0,
    serviceGeneratedIncome: 0,
    totalExpensePaid: 0,
    totalExpenseDue: 0,
    productSoldCount: 0,
    totalProductIncome: 0,
  });

  const [selectedServiceFilter, setSelectedServiceFilter] = useState('all');
  const [serviceList, setServiceList] = useState<any[]>([]);
  const [serviceGivenList, setServiceGivenList] = useState<any[]>([]);
  const [uniqueServices, setUniqueServices] = useState<string[]>([]);
  const [serviceExpertList, setserviceExpertList] = useState<any[]>([]);
  const [filteredServiceList, setFilteredServiceList] = useState<any[]>([]);

  // Product states for Products Sold tab
  const [productList, setProductList] = useState<any[]>([]);
  const [uniqueProducts, setUniqueProducts] = useState<string[]>([]);
  const [filteredProductList, setFilteredProductList] = useState<any[]>([]);
  const [selectedProductFilter, setSelectedProductFilter] = useState('all');

  // Expense states for Expenses tab
  const [expenseList, setExpenseList] = useState<any[]>([]);
  const [filteredExpenseList, setfilteredExpenseList] = useState<any[]>([]);
  const [selectedExpenseFilter, setSelectedExpenseFilter] = useState('all');

  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [selectedServiceNames, setSelectedServiceNames] = useState<string[]>([]);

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

      {/* Cards container */}
      <View style={styles.cardContainer}>
        {/* First row */}
        <View style={styles.cardRow}>
          {/* Employee Income */}
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>
                Employee Income
              </Text>
              <Text style={styles.cardValue}>
                {/* Employee Income */}
                2400
              </Text>
            </View>
          </View>

          {/* Employee overall commission */}
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>
                Employee overall commission
              </Text>
              <Text style={styles.cardValue}>
                {/* Employee overall commission */}
                45
              </Text>
            </View>
          </View>
        </View>

        {/* Second row */}
        <View style={styles.cardRow}>
          {/* Service count */}
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>
                Services given
              </Text>
              <Text style={styles.cardValue}>
                {/* Service count */}
                5
              </Text>
            </View>
          </View>

          {/* Number of customers attended */}
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>
                Service generated income
              </Text>
              <Text style={styles.cardValue}>
                {/* Number of customers attended */}
                3
              </Text>
            </View>
          </View>
        </View>

        {/* Third row */}
        <View style={styles.cardRow}>
          {/* Total paid expense amount */}
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>
                Expense paid
              </Text>
              <Text style={styles.cardValue}>
                {/* Expense paid */}
                4500
              </Text>
            </View>
          </View>

          {/* Total due expense amount */}
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>
                Expense due
              </Text>
              <Text style={styles.cardValue}>
                {/* Expense due */}
                0
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Navigation Options */}
      {/* <View style={styles.optionsContainer}>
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
      </View> */}

      {/* Tab container */}
      <View style={styles.tabContainer}>
        {/* Service tab */}
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'Services' && styles.activeTab]}
          onPress={() => setSelectedTab('Services')}
        >
          <Text style={[
            styles.tabText,
            selectedTab === 'Services' && styles.activeTabText,
          ]}>
            Services
          </Text>
        </TouchableOpacity>

        {/* Products tab */}
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'Products' && styles.activeTab]}
          onPress={() => setSelectedTab('Products')}
        >
          <Text style={[
            styles.tabText,
            selectedTab === 'Products' && styles.activeTabText,
          ]}>
            Products
          </Text>
        </TouchableOpacity>

        {/* Expenses tab */}
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'Expenses' && styles.activeTab]}
          onPress={() => setSelectedTab('Expenses')}
        >
          <Text style={[
            styles.tabText,
            selectedTab === 'Expenses' && styles.activeTabText,
          ]}>
            Expenses
          </Text>
        </TouchableOpacity>
      </View>

      {/* Service Filter - styled like range filter tabs - only show for Services tab */}
      {selectedTab === 'Services' && uniqueServices.length > 1 && (
        <View style={styles.serviceFilterContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.serviceFilterTabContainer}
          >
            {uniqueServices.map((serviceName) => (
              <TouchableOpacity
                key={serviceName}
                style={[
                  styles.serviceFilterTab,
                  selectedServiceFilter === serviceName && styles.activeServiceFilterTab
                ]}
                onPress={() => {
                  setSelectedServiceFilter(serviceName);
                  applyServiceFilter(serviceList, serviceName);
                }}
              >
                <Text style={[
                  styles.serviceFilterTabText,
                  selectedServiceFilter === serviceName && styles.activeServiceFilterTabText
                ]}>
                  {serviceName === 'all' ? 'All Services' :
                    serviceName.charAt(0).toUpperCase() + serviceName.slice(1).toLowerCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Product Filter - styled like range filter tabs - only show for Products tab */}
      {selectedTab === 'Products' && uniqueProducts.length > 1 && (
        <View style={styles.serviceFilterContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.serviceFilterTabContainer}
          >
            {uniqueProducts.map((productName) => (
              <TouchableOpacity
                key={productName}
                style={[
                  styles.serviceFilterTab,
                  selectedProductFilter === productName && styles.activeServiceFilterTab
                ]}
                onPress={() => {
                  setSelectedProductFilter(productName);
                  applyProductFilter(productList, productName);
                }}
              >
                <Text style={[
                  styles.serviceFilterTabText,
                  selectedProductFilter === productName && styles.activeServiceFilterTabText
                ]}>
                  {productName === 'all' ? 'All Products' :
                    productName.charAt(0).toUpperCase() + productName.slice(1).toLowerCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

       {/* List */}
            {/* {isLoading ? (
              <View style={styles.loaderContainer}>
                <ActivityIndicator size="large" color="#7D3C98" />
                <Text style={styles.loadingText}>
                  Loading {selectedTab === 'Services' ? 'services' : selectedTab === 'Products' ? 'products' : 'expenses'}...
                </Text>
              </View>
            ) : (
              <FlatList
                data={selectedTab === 'Services' ? filteredServiceList : selectedTab === 'Products' ? filteredServiceList : filteredProductList}
                keyExtractor={(item, index) => `${selectedTab}-${item.id || item.serviceId || item.expenseId || index}`}
                renderItem={selectedTab === 'Services' ? renderInvoiceItem : selectedTab === 'Products' ? renderServiceItem : selectedTab === 'Expenses' ? renderProductItem : null}
                ListEmptyComponent={() => (
                  <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>
                      {selectedTab === 'Services'
                        ? 'No services given by this employee'
                        : selectedTab === 'Products'
                          ? 'No products sold by this employee'
                          : 'No expenses found for this employee'}
                    </Text>
                  </View>
                )}
                style={styles.list}
              />
            )} */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F8',
  },
  // headerGradient: {
  //   paddingTop: Platform.OS === 'ios' ? responsiveHeight(5) : responsiveHeight(2),
  //   paddingBottom: responsiveHeight(2),
  //   borderBottomLeftRadius: 20,
  //   borderBottomRightRadius: 20,
  // },
  headerGradient: {
    paddingTop: responsiveHeight(2),
    paddingBottom: responsiveHeight(3),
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

  // Cards styling
  cardContainer: {
    paddingTop: responsiveWidth(3),
    marginHorizontal: responsiveWidth(0),
    marginTop: responsiveHeight(1),
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: responsiveHeight(2),
    marginHorizontal: responsiveWidth(4.3),
    gap: responsiveWidth(5)
  },
  card: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: responsiveWidth(4),
    marginHorizontal: responsiveWidth(0),
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardContent: {
    alignItems: 'center',
  },
  cardLabel: {
    fontSize: responsiveFontSize(1.4),
    color: '#666',
    marginBottom: 4,
  },
  cardValue: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: 'bold',
    color: '#2D2D2D',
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

  // Tab stylings
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: responsiveWidth(4),
    borderRadius: 12,
    padding: 4,
    marginBottom: responsiveHeight(2),
  },
  tab: {
    flex: 1,
    paddingVertical: responsiveHeight(1.5),
    alignItems: 'center',
    borderRadius: 10,
  },
  activeTab: {
    backgroundColor: '#E194D3',
  },
  tabText: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#fff',
    fontWeight: '600',
  },
});

export default SingleEmployeeScreen;
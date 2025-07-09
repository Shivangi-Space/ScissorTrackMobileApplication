import React, { useCallback, useContext, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { View, Text, TouchableOpacity, Image, StyleSheet, Platform, ScrollView, FlatList, ToastAndroid, Alert } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import { getSingleEmployee, getSingleExpense, getSingleServiceData } from '../../Store/Api';
import { RootStackParamList } from '../../Navigation/AuthStack'; // Adjust import path if needed
import { ActivityIndicator } from 'react-native-paper';
import { AuthContext } from '../Context/authContext';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import { showToast } from '../../utils/toast';
import { object } from 'yup';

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
  // Services sub-tab state
  const [selectedServiceSubTab, setSelectedServiceSubTab] = useState<string>('Specialized');

  // Product states for Products Sold tab
  const [productList, setProductList] = useState<any[]>([]);
  const [uniqueProducts, setUniqueProducts] = useState<string[]>([]);
  const [filteredProductList, setFilteredProductList] = useState<any[]>([]);
  const [selectedProductFilter, setSelectedProductFilter] = useState('all');

  // Expense states for Expenses tab
  const [uniqueExpenses, setUniqueExpenses] = useState<string[]>(['all', 'paid', 'due']);
  const [expenseList, setExpenseList] = useState<any[]>([]);
  const [filteredExpenseList, setfilteredExpenseList] = useState<any[]>([]);
  const [selectedExpenseFilter, setSelectedExpenseFilter] = useState('all');

  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [selectedServiceNames, setSelectedServiceNames] = useState<string[]>([]);

  // useEffect(() => {
  //   const fetchEmployeeDetails = async () => {
  //     if (!employeeId || !org?.customerId || !org?.salonId) return;

  //     try {
  //       setLoading(true);
  //       const response = await getSingleEmployee(
  //         org.customerId,
  //         org.salonId,
  //         employeeId,
  //       );

  //       console.log('Raw API Response:', JSON.stringify(response, null, 2));

  //       if (isMounted && response?.data) {
  //         setEmployee(response.data);

  //         // **YE NAYA CODE ADD KARNA HAI**
  //         // Services data set karna
  //         const servicesData = response.data.servicesProvided || [];
  //         setServiceList(servicesData);
  //         setFilteredServiceList(servicesData);

  //         // Services given data (ye abhi empty hai, but future me API se milega)
  //         const servicesGivenData = response.data.servicesFromInvoice || [];
  //         setServiceGivenList(servicesGivenData);

  //         // Unique service categories extract karna
  //         const serviceCategories = ['all', ...new Set(servicesData.map(service => service.serviceCategoryName))];
  //         setUniqueServices(serviceCategories);

  //         // Products data set karna
  //         const productsData = response.data.productsSold || [];
  //         setProductList(productsData);
  //         setFilteredProductList(productsData);

  //         // Unique product categories extract karna (assuming products have category field)
  //         const productCategories = ['all', ...new Set(productsData.map(product => product.productCategory || 'General'))];
  //         setUniqueProducts(productCategories);

  //         // Expenses data set karna (paid + due expenses combine)
  //         const paidExpenses = response.data.expenseDetails?.paidExpenses || [];
  //         const dueExpenses = response.data.expenseDetails?.dueExpenses || [];
  //         const allExpenses = [
  //           ...paidExpenses.map(expense => ({ ...expense, status: 'paid' })),
  //           ...dueExpenses.map(expense => ({ ...expense, status: 'due' }))
  //         ];
  //         setExpenseList(allExpenses);
  //         setfilteredExpenseList(allExpenses);
  //       }
  //     } catch (error) {
  //       console.error('Error:', error);
  //     } finally {
  //       if (isMounted) {
  //         setLoading(false);
  //       }
  //     }
  //   };

  //   fetchEmployeeDetails();
  //   return () => setIsMounted(false);
  // }, [employeeId, org?.customerId, org?.salonId]);

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;

      const fetchEmployeeDetails = async () => {
        if (!employeeId || !org?.customerId || !org?.salonId) return;

        try {
          setLoading(true);
          const response = await getSingleEmployee(
            org.customerId,
            org.salonId,
            employeeId
          );

          console.log('Raw API Response:', JSON.stringify(response, null, 2));

          if (isMounted && response?.data) {
            setEmployee(response.data);

            const servicesData = response.data.servicesProvided || [];
            setServiceList(servicesData);
            setFilteredServiceList(servicesData);

            const servicesGivenData = response.data.servicesFromInvoice || [];
            setServiceGivenList(servicesGivenData);

            const serviceCategories = ['all', ...new Set(servicesData.map(service => service.serviceCategoryName))];
            setUniqueServices(serviceCategories);

            const productsData = response.data.productsSold || [];
            setProductList(productsData);
            setFilteredProductList(productsData);

            const productCategories = ['all', ...new Set(productsData.map(product => product.productCategory || 'General'))];
            setUniqueProducts(productCategories);

            const paidExpenses = response.data.expenseDetails?.paidExpenses || [];
            const dueExpenses = response.data.expenseDetails?.dueExpenses || [];
            const allExpenses = [
              ...paidExpenses.map(expense => ({ ...expense, status: 'paid' })),
              ...dueExpenses.map(expense => ({ ...expense, status: 'due' }))
            ];
            setExpenseList(allExpenses);
            setfilteredExpenseList(allExpenses);
          }
        } catch (error) {
          console.error('Error fetching employee details:', error);
        } finally {
          if (isMounted) setLoading(false);
        }
      };

      fetchEmployeeDetails();

      return () => {
        isMounted = false;
      };
    }, [employeeId, org?.customerId, org?.salonId])
  );

  useEffect(() => {
    if (selectedTab === 'Expenses' && selectedExpenseFilter === 'all') {
      setfilteredExpenseList([...expenseList]);
    }
  }, [selectedTab, selectedExpenseFilter, expenseList]);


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


  const capitalizeFirstLetter = (str: string) => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  const StringReduce = ({ text, maxLength = 20 }: { text: string; maxLength?: number }) => {
    if (!text) return null;

    const reducedText = text.length > maxLength
      ? `${text.substring(0, maxLength)}...`
      : text;

    return reducedText;
  };

  const formatIndianNumber = (amount: number | string) => {
    if (!amount || isNaN(Number(amount))) return '0';

    const [integerPart, decimalPart] = amount.toString().split('.');

    // Format only the integer part using Intl
    const formattedInteger = Number(integerPart).toLocaleString('en-IN');

    // Attach decimal part (limit to 2 digits if present)
    return decimalPart ? `${formattedInteger}.${decimalPart.slice(0, 2)}` : formattedInteger;
  };

  const stringReduceNumber = (num: string | number, maxDigits: number = 7): string => {
    const str = String(num);
    if (str.length <= maxDigits) return str;
    return str.slice(0, maxDigits) + '...';
  };

  // Helper function to show toast messages (works on both Android and iOS)
  const showToast = (message: string) => {
    if (Platform.OS === 'android') {
      ToastAndroid.show(message, ToastAndroid.SHORT);
    } else {
      // For iOS, you can use Alert or any other iOS-compatible toast library
      Alert.alert('', message);
    }
  };

  // Service filter function - modified
  const applyServiceFilter = (services: any[], filterValue: string, subTab: string) => {
    let baseServices = [];

    if (subTab === 'Specialized') {
      baseServices = services; // servicesProvided data
    } else if (subTab === 'Given') {
      baseServices = serviceGivenList; // services actually given to customers
    }

    if (filterValue === 'all') {
      setFilteredServiceList(baseServices);
    } else {
      const filtered = baseServices.filter(service => service.serviceCategoryName === filterValue);
      setFilteredServiceList(filtered);
    }
  };
  // Product filter function
  const applyProductFilter = (products: any[], filterValue: string) => {
    if (filterValue === 'all') {
      setFilteredProductList(products);
    } else {
      const filtered = products.filter(product => (product.productCategory || 'General') === filterValue);
      setFilteredProductList(filtered);
    }
  };

  // Expense filter function (if needed)
  const applyExpenseFilter = (expenses: any[], filterValue: string) => {
    if (filterValue === 'all') {
      setfilteredExpenseList(expenses);
    } else {
      const filtered = expenses.filter(expense => expense.status === filterValue);
      setfilteredExpenseList(filtered); // ✅ Correct

    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'No date';

    const parts = dateString.split('/'); // [YYYY, MM, DD]
    if (parts.length !== 3) return dateString;

    const [year, month, day] = parts;
    return `${day}/${month}/${year}`;
  };


  // Services tab content
  const renderServicesContent = () => {
    const isAllServicesEmpty =
      serviceList.length === 0 && serviceGivenList.length === 0;

    return (
      <ScrollView>
        {filteredServiceList.length > 0 ? (
          filteredServiceList.map((service) => (
            <TouchableOpacity
              key={service.serviceId}
              style={styles.serviceCard}
              onPress={async () => {
                try {
                  if (!service?.serviceId) {
                    showToast("This service doesn't exist");
                    return;
                  }

                  if (
                    service?.serviceStatus?.toLowerCase() === 'inactive' ||
                    service?.serviceStatus?.toLowerCase() === 'deleted'
                  ) {
                    showToast('This service doesn\'t exist');
                    return;
                  }

                  const serviceResponse = await getSingleServiceData(
                    org.customerId,
                    org.salonId,
                    service.serviceId
                  );

                  if (
                    serviceResponse?.statuscode === 404 ||
                    !serviceResponse?.data ||
                    Object.keys(serviceResponse.data).length === 0 ||
                    ['deleted', 'inactive'].includes(serviceResponse.data.serviceStatus?.toLowerCase())
                  ) {
                    showToast("This service doesn't exist");
                    return;
                  }

                  const completeServiceData = {
                    ...serviceResponse.data,
                    serviceId: serviceResponse.data.serviceId || service.id,
                    serviceName: serviceResponse.data.serviceName || 'Unknown Service',
                    serviceAmount: serviceResponse.data.serviceAmount || 0,
                    serviceDiscount: serviceResponse.data.serviceDiscount || 0,
                    avgProcessingTime: serviceResponse.data.avgProcessingTime || 0,
                    serviceCategoryId: serviceResponse.data.serviceCategoryId || '',
                    serviceCategoryName: serviceResponse.data.serviceCategoryName || '',
                    serviceStatus: serviceResponse.data.serviceStatus || 'active',
                    employee: serviceResponse.data.employee || [],
                    customerId: employee.customerId,
                    salonId: employee.salonId,
                    employeeId: employee.employeeId,
                    employeeName: employee.employeeName,
                    serviceDate:
                      serviceResponse.data.serviceDate ||
                      serviceResponse.data.createdAt ||
                      serviceResponse.data.dateCreated ||
                      new Date().toISOString(),
                    createdAt: serviceResponse.data.createdAt || new Date().toISOString(),
                    updatedAt: serviceResponse.data.updatedAt || new Date().toISOString(),
                  };

                  navigation.navigate('SingleService' as never, {
                    service: completeServiceData,
                  } as never);
                } catch (error) {
                  console.error('Error fetching service data:', error);
                  showToast('This service doesn\'t exist');
                }
              }}
            >
              <View style={styles.cardListContent}>
                <View style={styles.avatarSection}>
                  <View style={styles.avatarContainer}>
                    <Image
                      source={require('../../assets/Images/Vector.png')}
                      style={styles.avatarImage}
                    />
                  </View>

                  <View>
                    <Text style={styles.serviceName}>
                      {StringReduce({ text: capitalizeFirstLetter(service.serviceName) })}
                    </Text>
                    <Text style={styles.serviceCategory}>
                      {selectedServiceSubTab === 'Specialized'
                        ? StringReduce({ text: capitalizeFirstLetter(service.serviceCategoryName) })
                        : formatDate(service.serviceDate)}
                    </Text>

                  </View>
                </View>
                <View style={styles.amountContainer}>
                  <Text style={styles.amountText}>
                    ₹
                    {stringReduceNumber(
                      formatIndianNumber(
                        selectedServiceSubTab === 'Specialized'
                          ? service.currentServiceAmount
                          : service.serviceAmount
                      )
                    )}
                  </Text>
                  <Image
                    source={require('../../assets/Icons/arrowleft.png')}
                    style={styles.chevronIcon}
                  />
                </View>
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {isAllServicesEmpty
                ? 'No services found'
                : selectedServiceSubTab === 'Specialized'
                  ? 'No specialized services found'
                  : 'No services given yet'}
            </Text>
          </View>
        )}
      </ScrollView>
    );
  };


  // Products tab content

  const renderProductsContent = () => {
    const hasProducts = filteredProductList.length > 0 && productList.length > 0;

    return (
      <View>
        {hasProducts && (
          <View style={styles.subTabContainer}>
            {uniqueProducts
              .filter(productName => productName.toLowerCase() !== 'all')
              .map(productName => (
                <TouchableOpacity
                  key={productName}
                  style={[
                    styles.subTab,
                    selectedProductFilter === productName && styles.activeTab
                  ]}
                  onPress={() => {
                    setSelectedProductFilter(productName);
                    applyProductFilter(productList, productName);
                  }}
                >
                  <Text
                    style={[
                      styles.subTabText,
                      selectedProductFilter === productName && styles.activeSubTabText
                    ]}
                  >
                    {productName.charAt(0).toUpperCase() + productName.slice(1).toLowerCase()}
                  </Text>
                </TouchableOpacity>
              ))}
          </View>
        )}

        <ScrollView>
          {filteredProductList.length > 0 ? (
            filteredProductList.map((product, index) => (
              <TouchableOpacity
                key={index}
                style={styles.serviceCard}
                onPress={async () => {
                  try {
                    if (!product?.productId) {
                      showToast("This product doesn't exist");
                      return;
                    }

                    const response = await getSingleProductData(
                      org.customerId,
                      org.salonId,
                      product.productId
                    );

                    if (
                      response?.statuscode === 404 ||
                      !response?.data ||
                      Object.keys(response.data).length === 0 ||
                      ['deleted', 'inactive'].includes(response.data.status?.toLowerCase())
                    ) {
                      showToast("This product doesn't exist");
                      return;
                    }

                    navigation.navigate('SingleProduct' as never, {
                      product: {
                        ...response.data,
                        productId: response.data.productId || product.productId,
                      },
                    } as never);
                  } catch (err) {
                    console.error('Error fetching product:', err);
                    showToast("This product doesn't exist");
                  }
                }}
              >
                <View style={styles.cardListContent}>
                  <View style={styles.avatarSection}>
                    <View style={styles.avatarContainer}>
                      <MaterialCommunityIcons
                        name="cart-outline"
                        size={24}
                        color="#555"
                      />
                    </View>
                    <View>
                      <Text style={styles.serviceName}>
                        {capitalizeFirstLetter(product.productName || 'Unnamed Product')}
                      </Text>
                      <Text style={styles.serviceCategory}>
                        ₹{product.productAmount || 0}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.amountContainer}>
                    <Text style={styles.amountText}>
                      {formatDate(product.productCreatedDate || product.createdAt)}
                    </Text>
                    <Image
                      source={require('../../assets/Icons/arrowleft.png')}
                      style={styles.chevronIcon}
                    />
                  </View>
                </View>
              </TouchableOpacity>
            ))
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No products found</Text>
            </View>
          )}
        </ScrollView>
      </View>
    );
  };

  // Expenses tab content
  const renderExpensesContent = () => {
    return (
      <ScrollView>
        {filteredExpenseList.length > 0 ? (
          filteredExpenseList.map((expense, index) => (
            <TouchableOpacity
              key={index}
              style={styles.serviceCard}
              onPress={async () => {
                try {
                  if (!expense?.expenseId) {
                    showToast("This expense doesn't exist");
                    return;
                  }

                  const response = await getSingleExpense(
                    org.customerId,
                    org.salonId,
                    expense.expenseId,
                    expense.expenseCreatedDate
                  );

                  const expenseData = response?.data;

                  if (
                    !expenseData ||
                    !expenseData.expenseId ||
                    ['deleted', 'inactive'].includes((expenseData.status || '').toLowerCase())
                  ) {
                    showToast("This expense doesn't exist");
                    return;
                  }

                  const completeExpenseData = {
                    ...expenseData,
                    expenseId: expenseData.expenseId || expense.expenseId,
                    expenseName: expenseData.expenseName || 'Unknown Expense',
                    expenseAmount: expenseData.expenseAmount || 0,
                    status: expenseData.status || 'pending',
                    expenseCreatedDate:
                      expenseData.expenseCreatedDate ||
                      expenseData.createdAt ||
                      new Date().toISOString(),
                    createdAt: expenseData.createdAt || new Date().toISOString(),
                    updatedAt: expenseData.updatedAt || new Date().toISOString(),
                    customerId: employee.customerId,
                    salonId: employee.salonId,
                    employeeId: employee.employeeId,
                    employeeName: employee.employeeName,
                  };

                  navigation.navigate('SingleExpense' as never, {
                    expense: completeExpenseData,
                  } as never);
                } catch (error) {
                  console.error('Error fetching expense data:', error);
                  showToast("This expense doesn't exist");
                }
              }}

            >
              <View style={styles.cardListContent}>
                <View style={styles.avatarSection}>
                  <View style={styles.avatarContainer}>
                    <Image
                      source={require('../../assets/Icons/Expence.png')}
                      style={styles.avatarImage}
                    />
                  </View>

                  <View>
                    <Text style={styles.serviceName}>
                      {capitalizeFirstLetter(expense.expenseName)}
                    </Text>
                    <Text style={styles.serviceCategory}>
                      {/* {capitalizeFirstLetter(expense.status)} • ₹{expense.expenseAmount} */}
                      {expense.expenseCreatedDate}
                    </Text>
                  </View>
                </View>

                <View style={styles.amountContainer}>
                  <Text style={styles.amountText}>
                    ₹{expense.expenseAmount}
                  </Text>
                  <Image
                    source={require('../../assets/Icons/arrowleft.png')}
                    style={styles.chevronIcon}
                  />
                </View>
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No expenses found</Text>
          </View>
        )}
      </ScrollView>
    );
  };
  if (loading || !employee?.employeeId) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size={30} color="#884EA0" />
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
              style={{
                height: 28,
                width: 28,
              }}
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
          {/* {employee?.employeeSalaryDetails?.type === 'Fixed' || employee?.employeeSalaryDetails?.type === 'FixedAndCommission' ? (
            <View style={styles.card}>
              <View style={styles.cardContent}>
                <Text style={styles.cardLabel}>Salary Amount</Text>
                <Text style={styles.cardValue}>
                  ₹{employee?.employeeSalaryDetails?.salaryType?.fixedSalary?.fixedSalaryValue || 0}
                </Text>
              </View>
            </View>
          ) : employee?.employeeSalaryDetails?.type === 'Commission' ? (
            <View style={styles.card}>
              <View style={styles.cardContent}>
                <Text style={styles.cardLabel}>Salary Commission</Text>
                <Text style={styles.cardValue}>
                  {employee?.employeeSalaryDetails?.salaryType?.commissionSalary?.commissionValue || '0%'}
                </Text>
              </View>
            </View>
          ) : null} */}
          {(employee?.employeeSalaryDetails?.type === 'Fixed' ||
            employee?.employeeSalaryDetails?.type === 'Fixed + Commission' ||
            employee?.employeeSalaryDetails?.type === 'FixedAndCommission') && (
              <View style={styles.card}>
                <View style={styles.cardContent}>
                  <Text style={styles.cardLabel}>Salary Amount</Text>
                  <Text style={styles.cardValue}>
                    ₹ {employee?.employeeSalaryDetails?.salaryType?.fixedSalary?.fixedSalaryValue || '0'}
                  </Text>
                </View>
              </View>
            )}

          {employee?.employeeSalaryDetails?.type === 'Commission' && (
            <View style={styles.card}>
              <View style={styles.cardContent}>
                <Text style={styles.cardLabel}>Salary Commission</Text>
                <Text style={styles.cardValue}>
                  {employee?.employeeSalaryDetails?.salaryType?.commissionSalary?.commissionValue || '0'}%
                </Text>
              </View>
            </View>
          )}


          {/* Employee overall commission */}
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>
                Employee overall commission
              </Text>
              <Text style={styles.cardValue}>
                {/* Employee overall commission */}
                {employee?.totalCommissionPercentage || 0}
              </Text>
            </View>
          </View>
        </View>

        {/* Second row */}
        <View style={styles.cardRow}>
          {selectedTab === 'Services' && (
            <>
              <View style={styles.card}>
                <View style={styles.cardContent}>
                  <Text style={styles.cardLabel}>Service given count</Text>
                  <Text style={styles.cardValue}>
                    {employee?.servicesFromInvoice?.length || 0}
                  </Text>
                </View>
              </View>

              <View style={styles.card}>
                <View style={styles.cardContent}>
                  <Text style={styles.cardLabel}>Customers served</Text>
                  <Text style={styles.cardValue}>
                    {
                      new Set(employee?.servicesFromInvoice?.map(s => s.invoiceId)).size || 0
                    }
                  </Text>
                </View>
              </View>
            </>
          )}

          {selectedTab === 'Products' && (
            <>
              <View style={styles.card}>
                <View style={styles.cardContent}>
                  <Text style={styles.cardLabel}>Product sold count</Text>
                  <Text style={styles.cardValue}>
                    {employee?.totalProductCount || 0}
                  </Text>
                </View>
              </View>

              <View style={styles.card}>
                <View style={styles.cardContent}>
                  <Text style={styles.cardLabel}>Product income</Text>
                  <Text style={styles.cardValue}>
                    ₹{employee?.totalProductIncome || 0}
                  </Text>
                </View>
              </View>
            </>
          )}

          {selectedTab === 'Expenses' && (
            <>
              <View style={styles.card}>
                <View style={styles.cardContent}>
                  <Text style={styles.cardLabel}>Expense paid amount</Text>
                  <Text style={styles.cardValue}>
                    ₹{employee?.expenseDetails?.totalPaidAmount || 0}
                  </Text>
                </View>
              </View>

              <View style={styles.card}>
                <View style={styles.cardContent}>
                  <Text style={styles.cardLabel}>Expense due amount</Text>
                  <Text style={styles.cardValue}>
                    ₹{employee?.expenseDetails?.totalDueAmount || 0}
                  </Text>
                </View>
              </View>
            </>
          )}
        </View>

      </View>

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
      {/* Tab Content */}

      {/* {selectedTab === 'Services' && filteredServiceList.length > 0 && (
        <View style={styles.subTabContainer}>
          <TouchableOpacity
            style={[
              styles.tab,
              selectedServiceSubTab === 'Specialized' && styles.activeTab
            ]}
            onPress={() => {
              setSelectedServiceSubTab('Specialized');
              setSelectedServiceFilter('all');
              applyServiceFilter(serviceList, 'all', 'Specialized');
            }}
          >
            <Text style={[
              styles.subTabText,
              selectedServiceSubTab === 'Specialized' && styles.activeSubTabText
            ]}>
              Specialized Services
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.subTab,
              selectedServiceSubTab === 'Given' && styles.activeTab
            ]}
            onPress={() => {
              setSelectedServiceSubTab('Given');
              setSelectedServiceFilter('all');
              applyServiceFilter(serviceGivenList, 'all', 'Given');
            }}
          >
            <Text style={[
              styles.subTabText,
              selectedServiceSubTab === 'Given' && styles.activeSubTabText
            ]}>
              Services Given
            </Text>
          </TouchableOpacity>
        </View>
      )} */}
      {selectedTab === 'Services' &&
        (serviceList.length > 0 || serviceGivenList.length > 0) && (
          <View style={styles.subTabContainer}>
            <TouchableOpacity
              style={[
                styles.tab,
                selectedServiceSubTab === 'Specialized' && styles.activeTab,
              ]}
              onPress={() => {
                setSelectedServiceSubTab('Specialized');
                setSelectedServiceFilter('all');
                applyServiceFilter(serviceList, 'all', 'Specialized');
              }}
            >
              <Text
                style={[
                  styles.subTabText,
                  selectedServiceSubTab === 'Specialized' && styles.activeSubTabText,
                ]}
              >
                Specialized Services
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.subTab,
                selectedServiceSubTab === 'Given' && styles.activeTab,
              ]}
              onPress={() => {
                setSelectedServiceSubTab('Given');
                setSelectedServiceFilter('all');
                applyServiceFilter(serviceGivenList, 'all', 'Given');
              }}
            >
              <Text
                style={[
                  styles.subTabText,
                  selectedServiceSubTab === 'Given' && styles.activeSubTabText,
                ]}
              >
                Services Given
              </Text>
            </TouchableOpacity>
          </View>
        )}


      {selectedTab === 'Products' && filteredProductList.length > 0 && (
        <View style={styles.subTabContainer}>
          {uniqueProducts
            .filter(productName => productName.toLowerCase() !== 'all')
            .map(productName => (
              <TouchableOpacity
                key={productName}
                style={[
                  styles.subTab,
                  selectedProductFilter === productName && styles.activeTab
                ]}
                onPress={() => {
                  setSelectedProductFilter(productName);
                  applyProductFilter(productList, productName);
                }}
              >
                <Text
                  style={[
                    styles.subTabText,
                    selectedProductFilter === productName && styles.activeSubTabText
                  ]}
                >
                  {productName.charAt(0).toUpperCase() + productName.slice(1).toLowerCase()}
                </Text>
              </TouchableOpacity>
            ))}
        </View>
      )}

      {selectedTab === 'Expenses' && expenseList.length > 0 && (
        <View style={styles.subTabContainer}>
          {uniqueExpenses.map((status) => (
            <TouchableOpacity
              key={status}
              style={[
                styles.subTab, // same style used for service tabs
                selectedExpenseFilter === status && styles.activeTab
              ]}
              onPress={() => {
                setSelectedExpenseFilter(status);
                if (status === 'all') {
                  setfilteredExpenseList([...expenseList]);
                } else {
                  const filtered = expenseList.filter(exp => exp.status === status);
                  setfilteredExpenseList(filtered);
                }
              }}
            >
              <Text
                style={[
                  styles.subTabText,
                  selectedExpenseFilter === status && styles.activeSubTabText
                ]}
              >
                {status === 'all'
                  ? 'All Expenses'
                  : status.charAt(0).toUpperCase() + status.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}


      <View style={styles.tabContent}>
        {selectedTab === 'Services' && renderServicesContent()}
        {selectedTab === 'Products' && renderProductsContent()}
        {selectedTab === 'Expenses' && renderExpensesContent()}
      </View>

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
    alignItems: 'flex-start',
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

  tabContent: {
    flex: 1,
    paddingVertical: 16,
    backgroundColor: '#fff',
    marginTop: responsiveHeight(2),
  },

  serviceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: responsiveWidth(2),
    marginBottom: responsiveHeight(2),
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginHorizontal: responsiveWidth(5),
    marginTop: responsiveHeight(1),
  },
  cardListContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: responsiveHeight(0.5),
  },
  avatarSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    marginRight: responsiveWidth(3),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F4F6F8',
    borderRadius: 60,
    width: responsiveWidth(10),
    height: responsiveWidth(10),
  },
  avatarImage: {
    height: responsiveWidth(8),
    width: responsiveWidth(8),
    borderRadius: 50,
  },
  avatarImagee: {
    height: responsiveWidth(8),
    width: responsiveWidth(8),
    borderRadius: 50,
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chevronIcon: {
    width: responsiveWidth(5),
    height: responsiveWidth(5),
    transform: [{ rotate: '180deg' }],
  },

  serviceName: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 2,
  },

  serviceCategory: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
  },

  amountText: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
    color: '#1A1A1A',
    marginRight: responsiveWidth(2),
  },

  serviceStatus: {
    fontSize: 12,
    color: '#6c757d',
  },

  productCard: {
    backgroundColor: '#fff3cd',
    padding: 16,
    marginBottom: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ffeaa7',
  },

  productName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },

  productPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: '#e67e22',
    marginBottom: 4,
  },

  productQuantity: {
    fontSize: 14,
    color: '#6c757d',
  },

  expenseCard: {
    backgroundColor: '#f8d7da',
    padding: 16,
    marginBottom: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#f5c6cb',
  },

  expenseName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },

  expenseAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#dc3545',
    marginBottom: 4,
  },

  expenseStatus: {
    fontSize: 12,
    color: '#6c757d',
  },

  subTabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    // marginTop: 8,
    borderRadius: 8,
    padding: 4,
  },

  subTab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center'
  },

  activeSubTab: {
    backgroundColor: '#884EA0',
  },

  subTabText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#6c757d',
  },

  activeSubTabText: {
    color: '#fff',
  },

  serviceCount: {
    fontSize: 12,
    color: '#6c757d',
    marginTop: 4,
  },

  emptyContainer: {
    padding: 32,
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    height: responsiveHeight(40), // or use Dimensions.get('window').height * 0.6 for dynamic height
  },

  emptyText: {
    fontSize: responsiveFontSize(1.8),
    color: '#6c757d',
    textAlign: 'center',
  },
  serviceFilterTabContainer: {
    paddingVertical: 8,
    paddingHorizontal: 4,
    marginBottom: 16,
  },
  serviceFilterTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    backgroundColor: '#ffffff',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },

  // Active Filter Tab
  activeServiceFilterTab: {
    backgroundColor: '#007bff',
    borderColor: '#007bff',
  },

  // Filter Tab Text
  serviceFilterTabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333333',
    textAlign: 'center',
  },

  // Active Filter Tab Text
  activeServiceFilterTabText: {
    color: '#ffffff',
    fontWeight: '600',
  },
});

export default SingleEmployeeScreen;
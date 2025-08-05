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
import { getProductCategoryList, getSingleEmployee, getSingleExpense, getSingleProduct, getSingleServiceData } from '../../Store/Api';
import { RootStackParamList } from '../../Navigation/AuthStack'; // Adjust import path if needed
import { ActivityIndicator } from 'react-native-paper';
import { AuthContext } from '../Context/authContext';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import { showToast } from '../../utils/toast';
import { object } from 'yup';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AppProfileScreenHeader from '../../@ui/app-header/AppProfileScreenHeader';
import DateTimePicker from '@react-native-community/datetimepicker';
import moment from 'moment';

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
  const [servicesProvided, setServicesProvided] = useState<any[]>([]);
  const [servicesFromInvoice, setServicesFromInvoice] = useState<any[]>([]);
  const [servicesWithoutCommission, setServicesWithoutCommission] = useState<any[]>([]);
  const [filteredServiceList, setFilteredServiceList] = useState<any[]>([]);
  // Services sub-tab state
  // const [selectedServiceSubTab, setSelectedServiceSubTab] = useState<string>('Specialized');
  const [selectedServiceSubTab, setSelectedServiceSubTab] = useState<'Specialized' | 'Given'>('Specialized');


  // Product states for Products Sold tab
  const [productList, setProductList] = useState<any[]>([]);
  const [uniqueProducts, setUniqueProducts] = useState<string[]>([]);
  const [filteredProductList, setFilteredProductList] = useState<any[]>([]);
  const [selectedProductFilter, setSelectedProductFilter] = useState('all');
  const [productCategories, setProductCategories] = useState<string[]>(['all']);

  // Expense states for Expenses tab
  const [uniqueExpenses, setUniqueExpenses] = useState<string[]>(['all', 'paid', 'due']);
  const [expenseList, setExpenseList] = useState<any[]>([]);
  const [filteredExpenseList, setfilteredExpenseList] = useState<any[]>([]);
  const [selectedExpenseFilter, setSelectedExpenseFilter] = useState('all');

  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [selectedServiceNames, setSelectedServiceNames] = useState<string[]>([]);
  const [categoryMap, setCategoryMap] = useState<Record<string, string>>({});
  const [groupedProducts, setGroupedProducts] = useState<{ [category: string]: any[] }>({});
  const [selectedTimeRange, setSelectedTimeRange] = useState('Today');

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true); // For tracking initial load
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);


  const getFilterDateValue = (timeRange: string): string => {
    if (timeRange === 'Custom' && startDate && endDate) {
      // Format dates as DD/MM/YYYY and join with comma
      const formatDate = (date: Date) => {
        const day = date.getDate().toString().padStart(2, '0');
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
      };

      return `${formatDate(startDate)},${formatDate(endDate)}`;
    }

    switch (timeRange) {
      case 'Today':
        return 'today';
      case '1 Week':
        return 'currentweek';
      case '1 Month':
        return 'currentmonth';
      case 'Custom':
        return 'custom';
      default:
        return 'today';
    }
  };

  // useFocusEffect(
  //   useCallback(() => {
  //     let isMounted = true;

  //     const fetchEmployeeDetails = async () => {
  //       if (!employeeId || !org?.customerId || !org?.salonId) return;

  //       try {
  //         if (isInitialLoad) {
  //           setLoading(true);
  //         } else {
  //           setIsLoading(true); // Use a less intrusive loading state
  //         }
  //         const filterDate = getFilterDateValue(selectedTimeRange);
  //         const response = await getSingleEmployee(
  //           org.customerId,
  //           org.salonId,
  //           employeeId,
  //           filterDate
  //         );

  //         console.log('Raw API Response:', JSON.stringify(response, null, 2));

  //         if (isMounted && response?.data) {
  //           setEmployee(response.data);

  //           const servicesData = response.data.servicesProvided || [];
  //           const servicesGivenData = response.data.servicesFromInvoice || [];

  //           setServicesProvided(servicesData);
  //           setServicesFromInvoice(servicesGivenData);

  //           const initialServices =
  //             servicesFromInvoice

  //           const serviceCategories = ['all', ...new Set(servicesData.map(service => service.serviceCategoryName))];
  //           setUniqueServices(serviceCategories);

  //           const productsData = response?.data?.productsSold || [];

  //           const enrichedProducts = productsData.map(product => ({
  //             productId: product.productId,
  //             inventoryId: product.inventoryId,
  //             productName: product.productName || 'Unknown Product',
  //             price: product.price || 0,
  //             sku: product.sku || '',
  //             brand: product.brand ? {
  //               brandId: product.brand.brandId,
  //               brandName: product.brand.brandName
  //             } : null,
  //             category: {
  //               productCategoryId: product.productCategoryId,
  //               productCategoryName: product.productCategoryName ||
  //                 (categoryMap[product.productCategoryId] || 'Uncategorized')
  //             },
  //             stockDetails: {
  //               stockQuantity: product.stockQuantity || 0,
  //               currentStock: product.currentStock || 0,
  //               minimumStock: product.minimumStock || 5
  //             },
  //             createdAt: product.createdAt,
  //             updatedAt: product.updatedAt
  //           }));

  //           setProductList(productsData);
  //           setFilteredProductList(productsData);

  //           const paidExpenses = response.data.expenseDetails?.paidExpenses || [];
  //           const dueExpenses = response.data.expenseDetails?.dueExpenses || [];
  //           const allExpenses = [
  //             ...paidExpenses.map(expense => ({ ...expense, status: 'paid' })),
  //             ...dueExpenses.map(expense => ({ ...expense, status: 'due' }))
  //           ];
  //           setExpenseList(allExpenses);
  //           setfilteredExpenseList(allExpenses);
  //         }
  //       } catch (error) {
  //         console.error('Error fetching employee details:', error);
  //       } finally {
  //         if (isMounted) {
  //           setLoading(false);
  //           setIsLoading(false);
  //           setIsInitialLoad(false);
  //         }
  //       }
  //     };

  //     fetchEmployeeDetails();

  //     return () => {
  //       isMounted = false;
  //     };
  //   }, [employeeId, org?.customerId, org?.salonId, selectedTimeRange, startDate, endDate, isInitialLoad]) // ✅ Add filterDate here
  // );
  useFocusEffect(
    useCallback(() => {
      let isMounted = true;
  
      const fetchEmployeeDetails = async () => {
        if (!employeeId || !org?.customerId || !org?.salonId) return;
  
        try {
          if (isInitialLoad) {
            setLoading(true);
          } else {
            setIsLoading(true);
          }
          const filterDate = getFilterDateValue(selectedTimeRange);
          const response = await getSingleEmployee(
            org.customerId,
            org.salonId,
            employeeId,
            filterDate
          );
  
          console.log('Raw API Response:', JSON.stringify(response, null, 2));
  
          if (isMounted && response?.data) {
            setEmployee(response.data);
  
            const servicesData = response.data.servicesProvided || [];
            const servicesGivenData = response.data.servicesFromInvoice || [];
  
            setServicesProvided(servicesData);
            setServicesFromInvoice(servicesGivenData);
  
            const serviceCategories = ['all', ...new Set(servicesData.map(service => service.serviceCategoryName))];
            setUniqueServices(serviceCategories);
  
            const productsData = response?.data?.productsSold || [];
  
            const enrichedProducts = productsData.map(product => ({
              productId: product.productId,
              inventoryId: product.inventoryId,
              productName: product.productName || 'Unknown Product',
              price: product.price || 0,
              sku: product.sku || '',
              brand: product.brand ? {
                brandId: product.brand.brandId,
                brandName: product.brand.brandName
              } : null,
              category: {
                productCategoryId: product.productCategoryId,
                productCategoryName: product.productCategoryName ||
                  (categoryMap[product.productCategoryId] || 'Uncategorized')
              },
              stockDetails: {
                stockQuantity: product.stockQuantity || 0,
                currentStock: product.currentStock || 0,
                minimumStock: product.minimumStock || 5
              },
              createdAt: product.createdAt,
              updatedAt: product.updatedAt
            }));
  
            setProductList(productsData);
            setFilteredProductList(productsData);
  
            // ✅ FIXED: Properly handle expenses based on time range
            const paidExpenses = response.data.expenseDetails?.paidExpenses || [];
            const dueExpenses = response.data.expenseDetails?.dueExpenses || [];
            const allExpenses = [
              ...paidExpenses.map(expense => ({ ...expense, status: 'paid' })),
              ...dueExpenses.map(expense => ({ ...expense, status: 'due' }))
            ];
            
            // Set the full expense list
            setExpenseList(allExpenses);
            
            // Apply current filter to the new expense data
            applyExpenseFilter(allExpenses, selectedExpenseFilter);
          }
        } catch (error) {
          console.error('Error fetching employee details:', error);
        } finally {
          if (isMounted) {
            setLoading(false);
            setIsLoading(false);
            setIsInitialLoad(false);
          }
        }
      };
  
      fetchEmployeeDetails();
  
      return () => {
        isMounted = false;
      };
    }, [employeeId, org?.customerId, org?.salonId, selectedTimeRange, startDate, endDate, isInitialLoad])
  );

  const handleTimeRangeChange = (range: string) => {
    setSelectedTimeRange(range);
  };

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;

      const fetchProductCategories = async () => {
        if (!org?.customerId || !org?.salonId) return;

        try {
          const response = await getProductCategoryList(org.customerId, org.salonId);
          if (response?.data) {
            const categoryMap = {};
            const categories: string[] = [];

            response.data.forEach(cat => {
              const id = cat?.productCategoryId;
              const name = cat?.productCategoryName?.trim()?.toLowerCase();
              if (id && name) {
                categoryMap[id] = name;
                categories.push(name);
              }
            });

            console.log('Category Map:', categoryMap);

            setCategoryMap(categoryMap);
            setProductCategories(['all', ...new Set(categories)]);
          }
        } catch (error) {
          console.error('Error fetching product categories:', error);
        }
      };

      fetchProductCategories();

      return () => {
        isMounted = false;
      };
    }, [org?.customerId, org?.salonId])
  );
  useEffect(() => {
    if (!employee?.products || Object.keys(categoryMap).length === 0) return;

    const enriched = employee.products.map(p => {
      const matchedCategory = categoryMap[p.productCategoryId];
      return {
        ...p,
        productCategoryName: matchedCategory || 'uncategorized',
      };
    });

    console.log('Enriched inventory:', enriched);

    setProductList(enriched);
    applyProductFilter(enriched, selectedProductFilter || 'all');
  }, [employee?.products, categoryMap]);


  useEffect(() => {
    if (selectedTab === 'Expenses' && selectedExpenseFilter === 'all') {
      setfilteredExpenseList([...expenseList]);
    }
  }, [selectedTab, selectedExpenseFilter, expenseList]);


  const getSingleEmployeeDataFunc = async (customerId: string) => {
    try {
      const response = await getSingleEmployee(customerId, idSalon, employeeId, 'today');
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

  const applyServiceFilter = (filterValue: string) => {
    const currentList =
      selectedServiceSubTab === 'Specialized'
        ? servicesProvided
        : servicesFromInvoice;

    if (filterValue === 'all') {
      setFilteredServiceList([...currentList]);
    } else {
      const filtered = currentList.filter(
        service => service.serviceCategoryName === filterValue
      );
      setFilteredServiceList(filtered);
    }
  };

  // Update tab switching function
  // const handleSubTabChange = (tab: 'Specialized' | 'Given') => {
  //   setSelectedServiceSubTab(tab);
  //   setSelectedServiceFilter('all');

  //   // Directly set the correct list based on tab
  //   const newList = tab === 'Specialized'
  //     ? servicesProvided
  //     : servicesFromInvoice;

  //   setFilteredServiceList(newList);
  // };

  const applyProductFilter = (list: any[], category: string | undefined) => {
    const normalizedCategory = category?.trim()?.toLowerCase();

    if (!normalizedCategory || normalizedCategory === 'all') {
      // Group by category
      const grouped: { [key: string]: any[] } = {};

      list.forEach(product => {
        const catName = product?.category?.categoryName?.trim() || 'Uncategorized';
        if (!grouped[catName]) grouped[catName] = [];
        grouped[catName].push(product);
      });

      setGroupedProducts(grouped);
      setFilteredProductList([]); // clear flat list
    } else {
      // Flat filter
      const filtered = list.filter(product => {
        const prodCat = product?.category?.categoryName?.trim()?.toLowerCase();
        return prodCat === normalizedCategory;
      });

      setGroupedProducts({}); // clear grouped list
      setFilteredProductList(filtered);
    }
  };

  // Expense filter function (if needed)
  const applyExpenseFilter = (expenses: any[], filterValue: string) => {
    if (filterValue === 'all') {
      setfilteredExpenseList(expenses);
    } else {
      const filtered = expenses.filter(expense => expense.status === filterValue);
      setfilteredExpenseList(filtered);
    }
  };
  useEffect(() => {
    if (expenseList.length > 0) {
      applyExpenseFilter(expenseList, selectedExpenseFilter);
    }
  }, [expenseList, selectedExpenseFilter]);
  
  const formatDate = (dateString) => {
    if (!dateString) return 'No date';

    const parts = dateString.split('/'); // [YYYY, MM, DD]
    if (parts.length !== 3) return dateString;

    const [year, month, day] = parts;
    return `${day}/${month}/${year}`;
  };

  const currentServiceList =
    selectedServiceSubTab === 'Specialized'
      ? servicesProvided
      : servicesFromInvoice;

  useEffect(() => {
    if (employee) {
      setServicesProvided(employee.servicesProvided || []);
      setServicesFromInvoice(employee.servicesFromInvoice || []);
    }
  }, [employee]);

  const renderServicesContent = () => {
    const isAllServicesEmpty =
      servicesProvided.length === 0 && servicesFromInvoice.length === 0;

    return (
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          servicesFromInvoice.length === 0 && styles.emptyScrollContent
        ]}
        scrollEnabled={servicesFromInvoice.length > 0} // Sirf tab scroll kare jab content ho
      >
        {servicesFromInvoice.length > 0 ? (
          servicesFromInvoice.map((service) => (
            <TouchableOpacity
              // key={service.serviceId}
              key={`service-${service.serviceId}-${service.invoiceId || ''}`}
              style={styles.serviceCard}
              onPress={async () => {
                try {
                  if (!service?.serviceId) {
                    showToast("This service doesn't exist");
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
                    serviceId: serviceResponse.data.serviceId || service.serviceId,
                    serviceName: serviceResponse.data.serviceName || service.serviceName || 'Unknown Service',
                    serviceAmount: serviceResponse.data.serviceAmount || service.serviceAmount || 0,
                    serviceDiscount: serviceResponse.data.serviceDiscount || service.serviceDiscount || 0,
                    avgProcessingTime: serviceResponse.data.avgProcessingTime || 0,
                    serviceCategoryId: serviceResponse.data.serviceCategoryId || '',
                    serviceCategoryName: serviceResponse.data.serviceCategoryName || service.serviceCategoryName || '',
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
                      service.serviceDate ||
                      new Date().toISOString(),
                    createdAt: serviceResponse.data.createdAt || new Date().toISOString(),
                    updatedAt: serviceResponse.data.updatedAt || new Date().toISOString(),
                  };

                  navigation.navigate('SingleService' as never, {
                    service: completeServiceData,
                  } as never);
                } catch (error) {
                  console.error('Error fetching service data:', error);
                  showToast("This service doesn't exist");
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
                      {service.commission ? `Commission: ${service.commission}` : 'Commission: N/A'}
                    </Text>
                  </View>
                </View>

                <View style={styles.amountContainer}>
                  <Text style={styles.amountText}>
                    ₹ {service.commissionEarnAmount ? formatIndianNumber(service.commissionEarnAmount) : '0'}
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

  const renderProductsContent = () => {
    const productsToDisplay = employee?.productsSold || [];
    const hasProducts = productsToDisplay.length > 0;

    return (
      <View style={{ flex: 1 }}>
        {hasProducts ? (
          <ScrollView>
            {productsToDisplay.map((product, index) => (
              <TouchableOpacity
                // key={index}
                key={`product-${product.productId || product.inventoryId}-${index}`}
                style={styles.serviceCard}
                onPress={async () => {
                  try {
                    if (!product?.productId) {
                      showToast("This product doesn't exist");
                      return;
                    }

                    const productToNavigate = {
                      ...product,
                      productName: product.productName || 'Unknown Product',
                      category: product.category || {
                        productCategoryId: product.productCategoryId,
                        categoryName: product.category?.categoryName || 'Uncategorized'
                      },
                      commission: product.commission || "0%",
                      commissionEarnAmount: product.commissionEarnAmount || 0
                    };

                    navigation.navigate('SingleProduct' as never, {
                      product: productToNavigate,
                      onDelete: () => {
                        fetchEmployeeDetails();
                      }
                    } as never);
                  } catch (err) {
                    console.error('Error navigating to product:', err);
                    showToast("Failed to open product details");
                  }
                }}
              >
                <View style={styles.cardListContent}>
                  <View style={styles.avatarSection}>
                    <View style={styles.avatarContainer}>
                      <MaterialCommunityIcons
                        name="cube-outline"
                        size={responsiveFontSize(3)}
                        color="#6643B5"
                      />
                    </View>
                    <View>
                      <Text style={styles.serviceName}>
                        {capitalizeFirstLetter(product.productName || 'Unnamed Product')}
                      </Text>
                      <Text style={styles.serviceCategory}>
                        {product.commission ? `Commission: ${product.commission}` : 'Commission: 0%'}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.amountContainer}>
                    <Text style={styles.amountText}>
                      ₹{product.commissionEarnAmount ? formatIndianNumber(product.commissionEarnAmount) : '0'}
                    </Text>
                    <Image
                      source={require('../../assets/Icons/arrowleft.png')}
                      style={styles.chevronIcon}
                    />
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        ) : (
          <View style={[styles.emptyContainer, { flex: 1, justifyContent: 'center' }]}>
            <Text style={styles.emptyText}>No products found</Text>
          </View>
        )}
      </View>
    );
  };

  const renderExpensesContent = () => {
    const hasExpenses = filteredExpenseList.length > 0;

    return (
      <View style={{ flex: 1 }}>
        {hasExpenses ? (
          <ScrollView>
            {filteredExpenseList.map((expense, index) => (
              <TouchableOpacity
                // key={index}
                key={`expense-${expense.expenseId}-${expense.expenseCreatedDate}`}
                style={styles.serviceCard}
                onPress={() => {
                  if (!expense?.expenseId) {
                    showToast("This expense doesn't exist");
                    return;
                  }

                  const completeExpenseData = {
                    ...expense,
                    expenseId: expense.expenseId,
                    expenseName: expense.expenseName || 'Unknown Expense',
                    expenseAmount: expense.expenseAmount || 0,
                    status: expense.expenseStatus || 'pending',
                    expenseCreatedDate: expense.expenseCreatedDate,
                    customerId: employee.customerId,
                    salonId: employee.salonId,
                    employeeId: employee.employeeId,
                    employeeName: employee.employeeName,
                    SettlementStatus: expense.SettlementStatus,
                    SettlementDate: expense.SettlementDate,
                    paymentMode: expense.paymentMode,
                    category: expense.category,
                    paidBy: expense.paidBy
                  };

                  navigation.navigate('SingleExpense', {
                    expense: completeExpenseData
                  });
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
                        {expense.expenseCreatedDate}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.amountContainer}>
                    <Text style={styles.amountText}>
                    ₹{formatIndianNumber(expense.expenseAmount)}
                    </Text>
                    <Image
                      source={require('../../assets/Icons/arrowleft.png')}
                      style={styles.chevronIcon}
                    />
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        ) : (
          <View style={[styles.emptyContainer, { flex: 1, justifyContent: 'center' }]}>
            <Text style={styles.emptyText}>No expenses found</Text>
          </View>
        )}
      </View>
    );
  };


  if (loading && isInitialLoad) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size={30} color="#8A2BE2" />
        <Text style={{
          color: '#8A2BE2',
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

  {
    isLoading && !isInitialLoad && (
      <View style={{}}>
        <ActivityIndicator size="small" color="#8A2BE2" />
      </View>
    )
  }
  

  return (
    <View style={styles.container}>
      <AppProfileScreenHeader
        title={employee?.employeeName}
        subtitle={employee?.employeeJobRole}
        renderRight={
          <TouchableOpacity
            style={[styles.viewProfileButton,]}
            onPress={() => {
              navigation.navigate('EmployeeProfile', {
                employeeId: employeeId
              });
            }}
          >
            <Text style={styles.viewProfileText}>View Profile</Text>
          </TouchableOpacity>
        }
      />

      {/* Time Range Tabs */}
      <View>
        <View style={styles.timeRangeTabs}>
          {['Today', '1 Week', '1 Month', 'Custom'].map((label) => (
            <TouchableOpacity
              key={label}
              style={[
                styles.timeTab,
                selectedTimeRange === label && styles.activeTimeTab,
              ]}
              onPress={() => {
                handleTimeRangeChange(label);
                setShowDatePicker(label === 'Custom');
              }}
            >
              <Text
                style={[
                  styles.timeTabText,
                  selectedTimeRange === label && styles.activeTimeTabText,
                ]}
              >
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {showDatePicker && (
          <View style={styles.customDateContainer}>
            {/* Start Date Picker */}
            <TouchableOpacity
              style={styles.datePickerButton}
              onPress={() => setShowStartDatePicker(true)}
            >
              <Text style={styles.datePickerText}>
                {startDate ? moment(startDate).format('DD/MM/YYYY') : 'Start Date'}
              </Text>
              <View style={styles.dateButtonIcons}>
                {startDate && (
                  <TouchableOpacity
                    onPress={(e) => {
                      e.stopPropagation();
                      setStartDate(null);
                    }}
                    style={styles.clearDateButton}
                  >
                    <Text style={styles.clearDateText}>×</Text>
                  </TouchableOpacity>
                )}
                <Image
                  source={require('../../assets/Icons/inputfieldCalendar.png')}
                  style={styles.calendarIcon}
                />
              </View>
            </TouchableOpacity>

            {/* End Date Picker */}
            <TouchableOpacity
              style={styles.datePickerButton}
              onPress={() => setShowEndDatePicker(true)}
            >
              <Text style={styles.datePickerText}>
                {endDate ? moment(endDate).format('DD/MM/YYYY') : 'End Date'}
              </Text>
              <View style={styles.dateButtonIcons}>
                {endDate && (
                  <TouchableOpacity
                    onPress={(e) => {
                      e.stopPropagation();
                      setEndDate(null);
                    }}
                    style={styles.clearDateButton}
                  >
                    <Text style={styles.clearDateText}>×</Text>
                  </TouchableOpacity>
                )}
                <Image
                  source={require('../../assets/Icons/inputfieldCalendar.png')}
                  style={styles.calendarIcon}
                />
              </View>
            </TouchableOpacity>

            {/* Date Pickers */}
            {showStartDatePicker && (
              <DateTimePicker
                value={startDate || new Date()}
                mode="date"
                display="default"
                onChange={(event, selectedDate) => {
                  setShowStartDatePicker(false);
                  if (selectedDate) {
                    setStartDate(selectedDate);
                    if (endDate) {
                      fetchEmployeeDetails();
                    }
                  }
                }}
              />
            )}

            {showEndDatePicker && (
              <DateTimePicker
                value={endDate || new Date()}
                mode="date"
                display="default"
                onChange={(event, selectedDate) => {
                  setShowEndDatePicker(false);
                  if (selectedDate) {
                    setEndDate(selectedDate);
                    if (startDate) {
                      fetchEmployeeDetails();
                    }
                  }
                }}
                minimumDate={startDate || new Date()}
              />
            )}
          </View>
        )}
      </View>

      {/* Cards container */}
      <View style={styles.cardContainer}>
        {/* First row */}
        <View style={styles.cardRow}>

          {(employee?.employeeSalaryDetails?.type === 'Fixed' ||
            employee?.employeeSalaryDetails?.type === 'Commission' ||
            employee?.employeeSalaryDetails?.type === 'Fixed + Commission' ||
            employee?.employeeSalaryDetails?.type === 'FixedAndCommission') && (
              <View style={styles.card}>
                <View style={styles.cardContent}>
                  <Text style={styles.cardLabel}>Total Income</Text>
                  <Text style={styles.cardValue}>
                    {/* ₹ {employee?.employeeSalaryDetails?.salaryType?.fixedSalary?.fixedSalaryValue || '0'} */}
                    ₹ {formatIndianNumber(employee?.totalCommissionAmount)}
                  </Text>
                </View>
              </View>
            )}


          {/* Employee overall commission */}
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>
                {selectedTab === 'Products' ? 'Product-based Income' : 'Service-based Income'}
              </Text>
              <Text style={styles.cardValue}>
                ₹{formatIndianNumber(
                  selectedTab === 'Products'
                  ? employee?.totalProductCommissionAmount || 0
                  : employee?.totalServiceCommissionAmount || 0
                )}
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
                    ₹{formatIndianNumber(
                      employee?.totalProductIncome || 0
                    )}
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
                    ₹{formatIndianNumber(
                      employee?.expenseDetails?.totalPaidAmount || 0
                    )}
                  </Text>
                </View>
              </View>

              <View style={styles.card}>
                <View style={styles.cardContent}>
                  <Text style={styles.cardLabel}>Expense due amount</Text>
                  <Text style={styles.cardValue}>
                    ₹{formatIndianNumber(
                      employee?.expenseDetails?.totalDueAmount || 0
                    )}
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
            {/* Inventory */}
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

      {/* {selectedTab === 'Services' && (
        <View style={styles.subTabContainer}>
          <TouchableOpacity
            style={[
              styles.tab,
              selectedServiceSubTab === 'Specialized' && styles.activeTab
            ]}
            onPress={() => handleSubTabChange('Specialized')}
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
            onPress={() => handleSubTabChange('Given')}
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


      {selectedTab === 'Expenses' && expenseList.length > 0 && (
        <View style={styles.subTabContainer}>
          {uniqueExpenses.map((status) => (
            <TouchableOpacity
              key={status}
              style={[
                styles.subTab, // same style used for service tabs
                selectedExpenseFilter === status && styles.activeTab
              ]}
              // onPress={() => {
              //   setSelectedExpenseFilter(status);
              //   if (status === 'all') {
              //     setfilteredExpenseList([...expenseList]);
              //   } else {
              //     const filtered = expenseList.filter(exp => exp.status === status);
              //     setfilteredExpenseList(filtered);
              //   }
              // }}
              onPress={() => {
                setSelectedExpenseFilter(status);
                // ✅ FIXED: Apply filter to current expense list
                applyExpenseFilter(expenseList, status);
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
    borderRadius: responsiveWidth(8),
    overflow: 'hidden',
    // backgroundColor: 'red',
    borderWidth: 1,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: responsiveHeight(0.8), // added
    paddingHorizontal: responsiveWidth(4), // for spacing
    height: responsiveHeight(4.8), // optional: ensures enough vertical space
  },
  viewProfileGradient: {
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(1),
  },
  viewProfileText: {
    color: '#fff',
    fontSize: responsiveFontSize(1.5),
    fontWeight: '700',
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

  emptyScrollContent: {
    flex: 1,
    justifyContent: 'center',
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
    height: responsiveWidth(5),
    width: responsiveWidth(5),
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

  // Date range
  timeRangeTabs: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 4,
    backgroundColor: '#FFFFFF',
    marginHorizontal: responsiveWidth(4),
    borderRadius: 10,
    marginTop: responsiveHeight(2),
  },

  timeTab: {
    paddingVertical: responsiveHeight(1.5),
    paddingHorizontal: responsiveWidth(4),
    borderRadius: 10,
  },

  activeTimeTab: {
    backgroundColor: '#E194D3',
  },

  timeTabText: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
    fontWeight: '500',
  },

  activeTimeTabText: {
    color: '#fff',
    fontWeight: '600',
  },

  customDateContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    marginTop: 10,
  },
  datePickerButton: {
    flex: 1,
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#e5e5e5',
    borderRadius: 12,
    backgroundColor: '#ffffff',
    paddingHorizontal: 15,
    marginHorizontal: 5,
  },
  datePickerText: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
  },
  dateButtonIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  clearDateButton: {
    marginRight: 10,
  },
  clearDateText: {
    fontSize: 18,
    color: '#666',
  },
  calendarIcon: {
    width: 15,
    height: 15,
  },
});

export default SingleEmployeeScreen;
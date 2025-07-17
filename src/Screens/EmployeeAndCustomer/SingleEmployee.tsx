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

            // Set services directly to consolidated states
            const servicesData = response.data.servicesProvided || [];
            const servicesGivenData = response.data.servicesFromInvoice || [];

            setServicesProvided(servicesData);
            setServicesFromInvoice(servicesGivenData);

            // Set initial filtered list based on active sub-tab
            const initialServices =
              selectedServiceSubTab === 'Specialized'
                ? servicesData
                : servicesGivenData;

            setFilteredServiceList(initialServices);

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
              // Include any other fields that SingleProductScreen expects
              createdAt: product.createdAt,
              updatedAt: product.updatedAt
            }));
            setProductList(productsData);
            setFilteredProductList(productsData);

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
  // Fetch product categories in a separate effect
  // Fetch product categories
  useFocusEffect(
    useCallback(() => {
      let isMounted = true;

      // const fetchProductCategories = async () => {
      //   if (!org?.customerId || !org?.salonId) return;

      //   try {
      //     const response = await getProductCategoryList(
      //       org.customerId,
      //       org.salonId
      //     );

      //     if (isMounted && response?.data) {
      //       // Add 'all' as first tab, then actual categories
      //       // In your fetchProductCategories function
      //       const categories = ['all', ...response.data
      //         .map(cat => cat?.productCategoryName) // Note: using productCategoryName
      //         .filter(name => typeof name === 'string' && name.trim())]; // Filter valid strings
      //       setProductCategories(categories);
      //     }
      //   } catch (error) {
      //     console.error('Error fetching product categories:', error);
      //   }
      // };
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
  
    console.log('Enriched products:', enriched);
  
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
  // const applyServiceFilter = (services: any[], filterValue: string, subTab: string) => {
  //   let baseServices = [];

  //   if (subTab === 'Specialized') {
  //     baseServices = services; // servicesProvided data
  //   } else if (subTab === 'Given') {
  //     baseServices = serviceGivenList; // services actually given to customers
  //   }

  //   if (filterValue === 'all') {
  //     setFilteredServiceList(baseServices);
  //   } else {
  //     const filtered = baseServices.filter(service => service.serviceCategoryName === filterValue);
  //     setFilteredServiceList(filtered);
  //   }
  // };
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
  const handleSubTabChange = (tab: 'Specialized' | 'Given') => {
    setSelectedServiceSubTab(tab);
    setSelectedServiceFilter('all');

    // Directly set the correct list based on tab
    const newList = tab === 'Specialized'
      ? servicesProvided
      : servicesFromInvoice;

    setFilteredServiceList(newList);
  };

  // Product filter function
  // const applyProductFilter = (list: any[], category: string | undefined) => {
  //   console.log('--- FILTER DEBUG ---');
  //   console.log('Received category:', category);
  //   console.log('Product list length:', list?.length);
  
  //   if (!category || !list || list.length === 0) {
  //     setFilteredProductList(list);
  //     return;
  //   }
  
  //   const normalizedCategory = category.trim().toLowerCase();
  
  //   if (normalizedCategory === 'all') {
  //     setFilteredProductList(list);
  //   } else {
  //     const filtered = list.filter(product => {
  //       const productCat = product.productCategory?.trim().toLowerCase() || '';
  //       return productCat === normalizedCategory;
  //     });
  
  //     setFilteredProductList(filtered);
  //   }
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



  // Services tab content
  // const renderServicesContent = () => {
  //   const isAllServicesEmpty =
  //     serviceList.length === 0 && serviceGivenList.length === 0;

  //   return (
  //     <ScrollView>
  //       {filteredServiceList.length > 0 ? (
  //         filteredServiceList.map((service) => (
  //           <TouchableOpacity
  //             key={service.serviceId}
  //             style={styles.serviceCard}
  //             onPress={async () => {
  //               try {
  //                 if (!service?.serviceId) {
  //                   showToast("This service doesn't exist");
  //                   return;
  //                 }

  //                 if (
  //                   service?.serviceStatus?.toLowerCase() === 'inactive' ||
  //                   service?.serviceStatus?.toLowerCase() === 'deleted'
  //                 ) {
  //                   showToast('This service doesn\'t exist');
  //                   return;
  //                 }

  //                 const serviceResponse = await getSingleServiceData(
  //                   org.customerId,
  //                   org.salonId,
  //                   service.serviceId
  //                 );

  //                 if (
  //                   serviceResponse?.statuscode === 404 ||
  //                   !serviceResponse?.data ||
  //                   Object.keys(serviceResponse.data).length === 0 ||
  //                   ['deleted', 'inactive'].includes(serviceResponse.data.serviceStatus?.toLowerCase())
  //                 ) {
  //                   showToast("This service doesn't exist");
  //                   return;
  //                 }

  //                 const completeServiceData = {
  //                   ...serviceResponse.data,
  //                   serviceId: serviceResponse.data.serviceId || service.id,
  //                   serviceName: serviceResponse.data.serviceName || 'Unknown Service',
  //                   serviceAmount: serviceResponse.data.serviceAmount || 0,
  //                   serviceDiscount: serviceResponse.data.serviceDiscount || 0,
  //                   avgProcessingTime: serviceResponse.data.avgProcessingTime || 0,
  //                   serviceCategoryId: serviceResponse.data.serviceCategoryId || '',
  //                   serviceCategoryName: serviceResponse.data.serviceCategoryName || '',
  //                   serviceStatus: serviceResponse.data.serviceStatus || 'active',
  //                   employee: serviceResponse.data.employee || [],
  //                   customerId: employee.customerId,
  //                   salonId: employee.salonId,
  //                   employeeId: employee.employeeId,
  //                   employeeName: employee.employeeName,
  //                   serviceDate:
  //                     serviceResponse.data.serviceDate ||
  //                     serviceResponse.data.createdAt ||
  //                     serviceResponse.data.dateCreated ||
  //                     new Date().toISOString(),
  //                   createdAt: serviceResponse.data.createdAt || new Date().toISOString(),
  //                   updatedAt: serviceResponse.data.updatedAt || new Date().toISOString(),
  //                 };

  //                 navigation.navigate('SingleService' as never, {
  //                   service: completeServiceData,
  //                 } as never);
  //               } catch (error) {
  //                 console.error('Error fetching service data:', error);
  //                 showToast('This service doesn\'t exist');
  //               }
  //             }}
  //           >
  //             <View style={styles.cardListContent}>
  //               <View style={styles.avatarSection}>
  //                 <View style={styles.avatarContainer}>
  //                   <Image
  //                     source={require('../../assets/Images/Vector.png')}
  //                     style={styles.avatarImage}
  //                   />
  //                 </View>

  //                 <View>
  //                   <Text style={styles.serviceName}>
  //                     {StringReduce({ text: capitalizeFirstLetter(service.serviceName) })}
  //                   </Text>
  //                   <Text style={styles.serviceCategory}>
  //                     {selectedServiceSubTab === 'Specialized'
  //                       ? StringReduce({ text: capitalizeFirstLetter(service.serviceCategoryName) })
  //                       : formatDate(service.serviceDate)}
  //                   </Text>

  //                 </View>
  //               </View>
  //               <View style={styles.amountContainer}>
  //                 <Text style={styles.amountText}>
  //                   ₹
  //                   {stringReduceNumber(
  //                     formatIndianNumber(
  //                       selectedServiceSubTab === 'Specialized'
  //                         ? service.currentServiceAmount
  //                         : service.serviceAmount
  //                     )
  //                   )}
  //                 </Text>
  //                 <Image
  //                   source={require('../../assets/Icons/arrowleft.png')}
  //                   style={styles.chevronIcon}
  //                 />
  //               </View>
  //             </View>
  //           </TouchableOpacity>
  //         ))
  //       ) : (
  //         <View style={styles.emptyContainer}>
  //           <Text style={styles.emptyText}>
  //             {isAllServicesEmpty
  //               ? 'No services found'
  //               : selectedServiceSubTab === 'Specialized'
  //                 ? 'No specialized services found'
  //                 : 'No services given yet'}
  //           </Text>
  //         </View>
  //       )}
  //     </ScrollView>
  //   );
  // };
  const renderServicesContent = () => {
    const isAllServicesEmpty =
      servicesProvided.length === 0 && servicesFromInvoice.length === 0;

    const currentServiceList =
      selectedServiceSubTab === 'Specialized'
        ? servicesProvided
        : servicesFromInvoice;

    return (
      <ScrollView>
        {currentServiceList.length > 0 ? (
          currentServiceList.map((service) => (
            <TouchableOpacity
              key={service.serviceId}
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

//   const renderProductsContent = () => {
//     const shouldShowTabs = productList.length > 0 || productCategories.length > 1;
  
//     return (
//       <View>
//         {shouldShowTabs && (
//           <ScrollView
//             horizontal
//             showsHorizontalScrollIndicator={false}
//             style={styles.subTabContainer}
//             contentContainerStyle={styles.subTabContentContainer}
//           >
//             {productCategories.map(category => {
//               if (typeof category !== 'string' || !category.trim()) return null;
  
//               return (
//                 <TouchableOpacity
//                   key={category}
//                   style={[
//                     styles.subTab,
//                     selectedProductFilter === category && styles.activeTab
//                   ]}
//                   onPress={() => {
//                     setSelectedProductFilter(category.toLowerCase());
//                     applyProductFilter(productList, category.toLowerCase());
//                   }}
//                 >
//                   <Text
//                     style={[
//                       styles.subTabText,
//                       selectedProductFilter === category && styles.activeSubTabText
//                     ]}
//                   >
//                     {capitalizeFirstLetter(category)}
//                   </Text>
//                 </TouchableOpacity>
//               );
//             })}
//           </ScrollView>
//         )}
  
//         <ScrollView>
//           {filteredProductList.length > 0 ? (
//             filteredProductList.map((product, index) => (
              
//               <TouchableOpacity
//                 key={index}
//                 style={styles.serviceCard}
//                 onPress={async () => {
//                   try {
//                     if (!product?.productId) {
//                       showToast("This product doesn't exist");
//                       return;
//                     }
  
//                     const response = await getSingleProduct(
//                       org.customerId,
//                       org.salonId,
//                       product.productId
//                     );
  
//                     if (
//                       response?.statuscode === 404 ||
//                       !response?.data ||
//                       Object.keys(response.data).length === 0 ||
//                       ['deleted', 'inactive'].includes(response.data.status?.toLowerCase())
//                     ) {
//                       showToast("This product doesn't exist");
//                       return;
//                     }
  
//                     navigation.navigate('SingleProduct' as never, {
//                       product: {
//                         ...response.data,
//                         productId: response.data.productId || product.productId,
//                       },
//                     } as never);
//                   } catch (err) {
//                     console.error('Error fetching product:', err);
//                     showToast("This product doesn't exist");
//                   }
//                 }}
//               >
//                 <View style={styles.cardListContent}>
//                   <View style={styles.avatarSection}>
//                     <View style={styles.avatarContainer}>
//                       <MaterialCommunityIcons
//                         name="cube-outline"
//                         size={responsiveFontSize(3)}
//                         color="#6643B5"
//                       />
//                     </View>
//                     <View>
//                       <Text style={styles.serviceName}>
//                         {capitalizeFirstLetter(product.productName || 'Unnamed Product')}
//                       </Text>
//                       <Text style={styles.serviceCategory}>
//   {capitalizeFirstLetter(
//     product?.category?.categoryName?.trim() || 'Uncategorized'
//   )}
// </Text>

//                     </View>
//                   </View>
//                   <View style={styles.amountContainer}>
//                     <Text style={styles.amountText}>
//                       {/* {formatDate(product.productCreatedDate || product.createdAt)} */}
//                       ₹{product.productAmount || 0}
//                     </Text>
//                     <Image
//                       source={require('../../assets/Icons/arrowleft.png')}
//                       style={styles.chevronIcon}
//                     />
//                   </View>
//                 </View>
//               </TouchableOpacity>
//             ))
//           ) : (
//             <View style={styles.emptyContainer}>
//               <Text style={styles.emptyText}>No products found</Text>
//             </View>
//           )}
//         </ScrollView>
//       </View>
//     );
//   };
const renderProductsContent = () => {
  const shouldShowTabs = productList.length > 0 || productCategories.length > 1;
  
  // Determine which products to display
  const productsToDisplay = 
    !selectedProductFilter || selectedProductFilter === 'all' 
      ? productList 
      : filteredProductList;

  return (
    <View>
      {shouldShowTabs && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.subTabContainer}
          contentContainerStyle={styles.subTabContentContainer}
        >
          {productCategories.map(category => {
            if (typeof category !== 'string' || !category.trim()) return null;

            return (
              <TouchableOpacity
                key={category}
                style={[
                  styles.subTab,
                  selectedProductFilter === category && styles.activeTab
                ]}
                onPress={() => {
                  setSelectedProductFilter(category.toLowerCase());
                  applyProductFilter(productList, category.toLowerCase());
                }}
              >
                <Text
                  style={[
                    styles.subTabText,
                    selectedProductFilter === category && styles.activeSubTabText
                  ]}
                >
                  {capitalizeFirstLetter(category)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}

      <ScrollView>
        {productsToDisplay.length > 0 ? (
          productsToDisplay.map((product, index) => (
            <TouchableOpacity
              key={index}
              style={styles.serviceCard}
//              onPress={async () => {
//   try {
//     if (!product?.productId) {
//       showToast("This product doesn't exist");
//       return;
//     }

//     const response = await getSingleProduct(
//       org.customerId,
//       org.salonId,
//       product.productId
//     );

//     if (
//       response?.statuscode === 404 ||
//       !response?.data ||
//       Object.keys(response.data).length === 0 ||
//       ['deleted', 'inactive'].includes(response.data.status?.toLowerCase())
//     ) {
//       showToast("This product doesn't exist");
//       return;
//     }

//     // Create a properly formatted product object
//     const enrichedProduct = {
//       ...response.data,
//       productId: response.data.productId || product.productId,
//       productName: response.data.productName || product.productName || 'Unknown Product',
//       category: response.data.category || {
//         productCategoryId: product.productCategoryId,
//         productCategoryName: product.productCategoryName || 'Uncategorized'
//       },
//       brand: response.data.brand || product.brand || null,
//       price: response.data.price || product.price || 0,
//       stockDetails: response.data.stockDetails || {
//         stockQuantity: product.stockQuantity || 0,
//         currentStock: product.currentStock || 0,
//         minimumStock: product.minimumStock || 0
//       }
//     };

//     console.log('Navigating to SingleProduct with:', enrichedProduct);
    
//     navigation.navigate('SingleProduct' as never, {
//       product: enrichedProduct,
//       onDelete: () => {
//         // Optional: Add refresh logic if needed
//       }
//     } as never);
//   } catch (err) {
//     console.error('Error fetching product:', err);
//     showToast("This product doesn't exist");
//   }
// }}
onPress={async () => {
  try {
    if (!product?.productId) {
      showToast("This product doesn't exist");
      return;
    }

    // Create the properly structured product object
    const productToNavigate = {
      ...product,
      // Ensure all required fields are present
      productName: product.productName || 'Unknown Product',
      category: product.category || {
        productCategoryId: product.productCategoryId,
        productCategoryName: product.productCategoryName || 'Uncategorized'
      },
      brand: product.brand || null,
      stockDetails: product.stockDetails || {
        stockQuantity: 0,
        currentStock: 0,
        minimumStock: 5
      }
    };

    console.log('Navigating with product:', productToNavigate);
    
    navigation.navigate('SingleProduct' as never, {
      product: productToNavigate,
      onDelete: () => {
        // Optional refresh logic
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
                      {capitalizeFirstLetter(
                        product?.category?.categoryName?.trim() || 'Uncategorized'
                      )}
                    </Text>
                  </View>
                </View>
                <View style={styles.amountContainer}>
                  <Text style={styles.amountText}>
                    ₹{product.productAmount || 0}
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
  // const renderExpensesContent = () => {
  //   return (
  //     <ScrollView>
  //       {filteredExpenseList.length > 0 ? (
  //         filteredExpenseList.map((expense, index) => (
  //           <TouchableOpacity
  //             key={index}
  //             style={styles.serviceCard}
  //             onPress={async () => {
  //               try {
  //                 if (!expense?.expenseId) {
  //                   showToast("This expense doesn't exist");
  //                   return;
  //                 }

  //                 const response = await getSingleExpense(
  //                   org.customerId,
  //                   org.salonId,
  //                   expense.expenseId,
  //                   expense.expenseCreatedDate
  //                 );

  //                 const expenseData = response?.data;

  //                 if (
  //                   !expenseData ||
  //                   !expenseData.expenseId ||
  //                   ['deleted', 'inactive'].includes((expenseData.status || '').toLowerCase())
  //                 ) {
  //                   showToast("This expense doesn't exist");
  //                   return;
  //                 }

  //                 const completeExpenseData = {
  //                   ...expenseData,
  //                   expenseId: expenseData.expenseId || expense.expenseId,
  //                   expenseName: expenseData.expenseName || 'Unknown Expense',
  //                   expenseAmount: expenseData.expenseAmount || 0,
  //                   status: expenseData.status || 'pending',
  //                   expenseCreatedDate:
  //                     expenseData.expenseCreatedDate ||
  //                     expenseData.createdAt ||
  //                     new Date().toISOString(),
  //                   createdAt: expenseData.createdAt || new Date().toISOString(),
  //                   updatedAt: expenseData.updatedAt || new Date().toISOString(),
  //                   customerId: employee.customerId,
  //                   salonId: employee.salonId,
  //                   employeeId: employee.employeeId,
  //                   employeeName: employee.employeeName,
  //                 };

  //                 navigation.navigate('SingleExpense' as never, {
  //                   expense: completeExpenseData,
  //                 } as never);
  //               } catch (error) {
  //                 console.error('Error fetching expense data:', error);
  //                 showToast("This expense doesn't exist");
  //               }
  //             }}

  //           >
  //             <View style={styles.cardListContent}>
  //               <View style={styles.avatarSection}>
  //                 <View style={styles.avatarContainer}>
  //                   <Image
  //                     source={require('../../assets/Icons/Expence.png')}
  //                     style={styles.avatarImage}
  //                   />
  //                 </View>

  //                 <View>
  //                   <Text style={styles.serviceName}>
  //                     {capitalizeFirstLetter(expense.expenseName)}
  //                   </Text>
  //                   <Text style={styles.serviceCategory}>
  //                     {/* {capitalizeFirstLetter(expense.status)} • ₹{expense.expenseAmount} */}
  //                     {expense.expenseCreatedDate}
  //                   </Text>
  //                 </View>
  //               </View>

  //               <View style={styles.amountContainer}>
  //                 <Text style={styles.amountText}>
  //                   ₹{expense.expenseAmount}
  //                 </Text>
  //                 <Image
  //                   source={require('../../assets/Icons/arrowleft.png')}
  //                   style={styles.chevronIcon}
  //                 />
  //               </View>
  //             </View>
  //           </TouchableOpacity>
  //         ))
  //       ) : (
  //         <View style={styles.emptyContainer}>
  //           <Text style={styles.emptyText}>No expenses found</Text>
  //         </View>
  //       )}
  //     </ScrollView>
  //   );
  // };
  const renderExpensesContent = () => {
    return (
      <ScrollView>
        {filteredExpenseList.length > 0 ? (
          filteredExpenseList.map((expense, index) => (
            <TouchableOpacity
              key={index}
              style={styles.serviceCard}
              onPress={() => {
                // Directly use the expense data from the list
                if (!expense?.expenseId) {
                  showToast("This expense doesn't exist");
                  return;
                }
  
                // Prepare the expense data for navigation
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
                  // Add other necessary fields from your response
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

  return (
    <View style={styles.container}>
      {/* Gradient Header */}
      {/* <LinearGradient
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
      </LinearGradient> */}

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

      {selectedTab === 'Services' && (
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
});

export default SingleEmployeeScreen;
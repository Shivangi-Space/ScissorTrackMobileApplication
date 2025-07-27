/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
  Pressable,
  Dimensions,
  Animated,
  Easing,
} from 'react-native';
import moment from 'moment';
import Modal from 'react-native-modal';
import React, { useCallback, useContext, useEffect, useState, useRef } from 'react';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import { Dropdown } from 'react-native-element-dropdown';
import { useFocusEffect } from '@react-navigation/native';
import { BackHandler } from 'react-native';
import { Alert } from 'react-native';
import { AuthContext } from './Context/authContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getAllInvoice,
  getClosingBalances,
  getOpeningBalances,
  getAllEmployeeList,
  getNetProfit,
  getTotalService,
  getTotalEarning,
  getTotalExpense,
  getSingleSalon,
} from '../Store/Api';
import LinearGradient from 'react-native-linear-gradient';
import { DrawerActions } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Toast from 'react-native-toast-message';
import DateTimePicker from 'react-native-modal-datetime-picker';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

const Dashboard = ({ navigation, route }: any) => {
  const [isLoading, setIsLoading] = useState(true);
  const [org, setOrg]: any = useContext(AuthContext);
  const [salonId, setSalonId] = useState<string | null>('');
  const [customerId, setcustomerId] = useState<string | null>('');
  const [idSalon, setIdSalon] = useState<any>();
  const [balance, setBalance] = useState<any>(0);
  const [openingbalance, setOpeningBalance] = useState<any>(0);
  const [selectedMainServices, setSelectedMainServices] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [savedSelections, setSavedSelections] = useState<any>({});
  const [salonData, setSalonData] = useState<any>(null);
  const [isSalonDataInitialized, setIsSalonDataInitialized] = useState(false);
  let customerIdw: any;
  let salonIds: any;
  const [allInvoice, setAllInvoice] = useState<any>([]);
  const [guidMessage, setGuidMessage] = useState<any>(false);
  const [employeeData, setEmployeeData] = useState<any[]>([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [isExitModalVisible, setIsExitModalVisible] = useState(false);
  //  console.log(customerId);
  useEffect(() => {
    setGuidMessage(false);
  }, []);

  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [isStartDatePickerVisible, setIsStartDatePickerVisible] = useState(false);
  const [isEndDatePickerVisible, setIsEndDatePickerVisible] = useState(false);

  const [cardData, setCardData] = useState({
    expense: '0',
    earnings: '0',
    serviceIncome: '0',
    netProfit: '0'
  });


  // const [weeklyServiceIncome, setWeeklyServiceIncome] = useState(0);

  // Move selectedRange declaration before usage
  const [selectedRange, setSelectedRange] = useState('Today');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [isCustomDatePickerVisible, setIsCustomDatePickerVisible] = useState(false);

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const topCardTransY = useRef(new Animated.Value(-responsiveHeight(50))).current;
  const card1TransX = useRef(new Animated.Value(-responsiveWidth(100))).current;
  const card2TransX = useRef(new Animated.Value(responsiveWidth(100))).current;
  const card3TransX = useRef(new Animated.Value(-responsiveWidth(100))).current;
  const card4TransX = useRef(new Animated.Value(responsiveWidth(100))).current;
  const invoiceTransX = useRef(new Animated.Value(-responsiveWidth(100))).current;
  const performanceTransX = useRef(new Animated.Value(responsiveWidth(100))).current;

  // Consolidated salon data initialization - moved before usage
  // const initializeSalonData = useCallback((data: any) => {
  //   if (!data || isSalonDataInitialized) return;

  //   // Verify the data has required fields
  // if (!data.salonId || !data.customerId) {
  //   console.log('Invalid salon data - missing required fields');
  //   return;
  // }

  // // Only proceed if the data matches our current context
  // if (org?.salonId && data.salonId !== org.salonId) {
  //   console.log('Salon data mismatch - ignoring initialization');
  //   return;
  // }

  // console.log('Initializing salon data:', data.salonId);

  //   const salonInfo = {
  //     salonName: data.salonName || data.salonName,
  //     salonId: data.salonId,
  //     phoneNumber: data.phoneNumber || data.salonPhoneNumber,
  //     email: data.email || data.salonEmail,
  //     address: data.address || data.salonAddress,
  //     shopNumber: data.shopNumber,
  //     landmark: data.landmark,
  //     pincode: data.pincode,
  //     city: data.city,
  //     state: data.state,
  //     country: data.country,
  //     currency: 'INR',
  //     salonLogo: data.salonLogo,
  //     customerId: data.customerId,
  //   };

  //   setSalonData(salonInfo);
  //   setSalonId(data.salonId);
  //   setcustomerId(data.customerId);
  //   setIdSalon(data.salonId);
  //   setIsSalonDataInitialized(true);
  // }, [isSalonDataInitialized]);

  const initializeSalonData = useCallback((data: any) => {
    if (!data || isSalonDataInitialized || !data.salonId || !data.customerId) return;
    if (org?.salonId && data.salonId !== org.salonId) return;

    const salonInfo = {
      salonName: data.salonName || data.salonName,
      salonId: data.salonId,
      phoneNumber: data.phoneNumber || data.salonPhoneNumber,
      email: data.email || data.salonEmail,
      address: data.address || data.salonAddress,
      shopNumber: data.shopNumber,
      landmark: data.landmark,
      pincode: data.pincode,
      city: data.city,
      state: data.state,
      country: data.country,
      currency: 'INR',
      salonLogo: data.salonLogo,
      customerId: data.customerId,
    };

    setSalonData(salonInfo);
    setSalonId(data.salonId);
    setcustomerId(data.customerId);
    setIdSalon(data.salonId);
    setIsSalonDataInitialized(true);
  }, [isSalonDataInitialized, org]);

  // Clear salon data when switching - moved before usage
  const clearSalonData = useCallback(() => {
    // console.log('🧹 Clearing salon data');
    setSalonData(null);
    setSalonId(null);
    setcustomerId(null);
    setIdSalon(null);
    setIsSalonDataInitialized(false);
  }, []);

  // const fetchWeeklyServiceIncome = async () => {
  //   if (!customerId || !salonId) {
  //     // console.log('❌ Missing customerId or salonId');
  //     return;
  //   }

  //   setIsLoading(true);
  //   try {
  //     // console.log('📊 Fetching weekly service income for:', { customerId, salonId });
  //     const response = await getTotalService(customerId, salonId, 'current_week', '');
  //     // console.log('📥 Weekly Service Income Response:', response?.data);

  //     if (response?.data?.serviceIncome !== undefined) {
  //       setWeeklyServiceIncome(response.data.serviceIncome);
  //     } else {
  //       // console.log('⚠️ No serviceIncome in response');
  //       setWeeklyServiceIncome(0);
  //     }
  //   } catch (error: any) {
  //     console.error('❌ Error fetching weekly service income:', error?.response || error);
  //     setWeeklyServiceIncome(0);
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

   // Add this effect to clear state when salonId changes
  //  useEffect(() => {
  //   return () => {
  //     // Clear all relevant state when component unmounts or salon changes
  //     setSalonData(null);
  //     setCardData({
  //       expense: '0',
  //       earnings: '0',
  //       serviceIncome: '0',
  //       netProfit: '0'
  //     });
  //     setAllInvoice([]);
  //     setFilteredInvoiceData([]);
  //     setTodayData({
  //       expense: 0,
  //       earnings: 0,
  //       serviceIncome: 0,
  //       netProfit: 0
  //     });
  //   };
  // }, [salonId]); // Cleanup when salonId changes

  // useEffect(() => {
  //   if (customerId && salonId) {
  //     fetchWeeklyServiceIncome();
  //   }
  // }, [customerId, salonId]);

  // Add this function to fetch today's data
  // const fetchTodayData = async () => {
  //   if (!customerId || !salonId) {
  //     console.log('❌ Missing customerId or salonId');
  //     return;
  //   }

  //   setIsLoading(true);
  //   try {
  //     // Get today's date in YYYY/MM/DD format
  //     const today = new Date();
  //     const formattedDate = `${today.getFullYear()}/${String(today.getMonth() + 1).padStart(2, '0')}/${String(today.getDate()).padStart(2, '0')}`;

  //     const [expenseRes, serviceRes, earningRes, profitRes] = await Promise.all([
  //       getTotalExpense(customerId, salonId, formattedDate, ''),
  //       getTotalService(customerId, salonId, formattedDate, ''),
  //       getTotalEarning(customerId, salonId, formattedDate),
  //       getNetProfit(customerId, salonId, formattedDate, '')
  //     ]);

  //     setTodayData({
  //       expense: Number(profitRes?.data?.totalExpense ?? 0),
  //       serviceIncome: Number(serviceRes?.data?.serviceIncome ?? 0),
  //       earnings: Number(earningRes?.data?.data ?? earningRes?.data?.totalIncome ?? 0),
  //       netProfit: Number(profitRes?.data?.data ?? profitRes?.data?.netProfit ?? 0)
  //     });

  //   } catch (error) {
  //     console.error('❌ Error fetching today\'s data:', error);
  //     setTodayData({
  //       expense: 0,
  //       earnings: 0,
  //       serviceIncome: 0,
  //       netProfit: 0
  //     });
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  const fetchSalonData = async () => {
    if (!customerId || !salonId) {
      console.log('❌ Missing customerId or salonId');
      return;
    }

    try {
      const response = await getSingleSalon(customerId, salonId);

      if (response?.data) {
        const salon = response.data;

        // Convert the plain base64 logo to a data URI
        if (salon?.salonLogo) {
          if (!salon.salonLogo.startsWith('data:image')) {
            // Assuming it's a PNG if not already prefixed
            salon.salonLogo = `data:image/png;base64,${salon.salonLogo}`;
          }
        }

        setSalonData(salon);
      }
    } catch (error) {
      console.error('❌ Error fetching salon data:', error);
    }
  };


  useEffect(() => {
    if (customerId && salonId) {
      fetchSalonData();
    } else if (org && !salonId) {
      setIdSalon(org.salonId);
      setSalonId(org.salonId);
      setcustomerId(org.customerId);
    }
  }, [org, salonId, customerId]);

  // Add useEffect to fetch today's data
  // useEffect(() => {
  //   if (customerId && salonId) {
  //     fetchTodayData();
  //   }
  // }, [customerId, salonId]);

  // const fetchCardData = async () => {
  //   if (!customerId || !salonId) {
  //     console.log('❌ Missing customerId or salonId');
  //     return;
  //   }

  //   setIsLoading(true);
  //   try {
  //     // console.log('📊 Fetching card data:', { customerId, salonId });
  //     const [expenseRes, serviceRes, earningRes, profitRes] = await Promise.all([
  //       getTotalExpense(customerId, salonId, 'current_week', ''),
  //       getTotalService(customerId, salonId, 'current_week', ''),
  //       getTotalEarning(customerId, salonId, 'current_week'),
  //       getNetProfit(customerId, salonId, 'current_week', '')
  //     ]);

  //     const newCardData = {
  //       // Always use totalExpense from profitRes (getNetProfit API) for correct range expense
  //       expense: String(profitRes?.data?.totalExpense ?? 0),
  //       serviceIncome: String(serviceRes?.data?.serviceIncome ?? 0),
  //       earnings: String(earningRes?.data?.totalIncome ?? earningRes?.data?.data ?? 0),
  //       netProfit: String(profitRes?.data?.netProfit ?? profitRes?.data?.data ?? 0)
  //     };
  //     setCardData(newCardData);
  //   } catch (error) {
  //     console.error('❌ Error fetching card data:', error);
  //     setCardData({
  //       expense: '0',
  //       earnings: '0',
  //       serviceIncome: '0',
  //       netProfit: '0'
  //     });
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  // Add useEffect to fetch card data
  // useEffect(() => {
  //   if (customerId && salonId) {
  //     fetchCardData();
  //   }
  // }, [customerId, salonId]);


  const getSalonIdFromLocalStorage = async () => {
    try {
      const customerIdw = await AsyncStorage.getItem('customerId');
      const salonIds = await AsyncStorage.getItem('salonId');
      const storedSalonData = await AsyncStorage.getItem(`salon_${salonIds}`);

      if (storedSalonData && !isSalonDataInitialized) {
        const parsedData = JSON.parse(storedSalonData);
        // console.log('💾 Initializing from AsyncStorage:', parsedData);
        initializeSalonData(parsedData);
      }
    } catch (err) {
      console.error('❌ Error reading from AsyncStorage:', err);
    }
  };

  // Log route params when they change
  useEffect(() => {
    // console.log('🔄 Route Params:', route?.params);
    if (route?.params) {
      const {
        selectedMainServices,
        salonId,
        customerId,
        salonName,
        salonData: routeSalonData,
        categories,
        savedSelections,
      } = route.params;

      if (selectedMainServices) setSelectedMainServices(selectedMainServices);
      if (salonId) {
        setSalonId(salonId);
        setIdSalon(salonId);
      }
      if (customerId) setcustomerId(customerId);
      if (categories) setCategories(categories);
      if (savedSelections) setSavedSelections(savedSelections);
      if (routeSalonData) {
        // console.log('Setting salon data:', routeSalonData);
        initializeSalonData(routeSalonData);
      }
    } else {
      // If no route params, try to get data from AsyncStorage
      getSalonIdFromLocalStorage();
    }
  }, [route?.params, initializeSalonData]);

  // Log context data
  useEffect(() => {
    // console.log('👤 Auth Context Data:', org);
    if (org && org.salonId && !isSalonDataInitialized) {
      // console.log('👤 Initializing from context:', org);
      initializeSalonData(org);
    } else if (!org || Object.keys(org).length === 0) {
      clearSalonData();
    }
  }, [org, isSalonDataInitialized, initializeSalonData, clearSalonData]);

  // Log state changes
  useEffect(() => {

    // const getDateRange = () => {
    //   const today = new Date();
    //   const year = today.getFullYear();
    //   const month = String(today.getMonth() + 1).padStart(2, '0');
    //   const day = String(today.getDate()).padStart(2, '0');

    //   switch (selectedRange) {
    //     case 'Today':
    //       // Format: DD/MM/YYYY
    //       return `${day}/${month}/${year}`;

    //     case '1 Week':
    //       return 'current_week';

    //     case '1 Month':
    //       // Format: YYYY/MM
    //       return `${year}/${month}`;

    //     case 'Custom':
    //       if (customStartDate && customEndDate) {
    //         // Format: YYYYMMDD,YYYYMMDD
    //         const start = customStartDate.split('/').join('');
    //         const end = customEndDate.split('/').join('');
    //         return `${start},${end}`;
    //       }
    //       // Fallback to today's date if no custom dates
    //       return `${day}/${month}/${year}`;

    //     default:
    //       return `${day}/${month}/${year}`;
    //   }
    // };

    // If we have salon data, fetch the balances
    if (salonId && customerId) {
      // console.log('💰 Fetching balances for:', { salonId, customerId });
      closingBalance(customerId, salonId, invoicDate);
      openingBalance(customerId, salonId);
      invoiceAllLists(customerId, salonId);
    }
  }, [
    salonId,
    customerId,
    idSalon,
    selectedMainServices,
    categories,
    savedSelections,
    salonData,
    balance,
    openingbalance,
  ]);

  // const getFormattedDateRange = () => {
  //   const today = new Date();
  //   const year = today.getFullYear();
  //   const month = String(today.getMonth() + 1).padStart(2, '0');
  //   const day = String(today.getDate()).padStart(2, '0');

  //   switch (selectedRange) {
  //     case 'Today':
  //       return `${year}/${month}/${day}`;
  //     case '1 Week':
  //       return 'current_week';
  //     case '1 Month':
  //       return `${year}/${month}`;
  //     case 'Custom':
  //       if (customStartDate && customEndDate) {
  //         // Format: YYYY/MM/DD,YYYY/MM/DD for custom date range
  //         const [startDay, startMonth, startYear] = customStartDate.split('/');
  //         const [endDay, endMonth, endYear] = customEndDate.split('/');
  //         return `${startYear}/${startMonth}/${startDay},${endYear}/${endMonth}/${endDay}`;
  //       }
  //       // Fallback to today if no custom dates
  //       return `${year}/${month}/${day}`;
  //     default:
  //       return `${year}/${month}/${day}`;
  //   }
  // };

  // Helper for API date formatting
  // const getFormattedDateForAPI = (date: Date, format: 'today' | 'week' | 'month' | 'custom') => {
  //   const year = date.getFullYear();
  //   const month = String(date.getMonth() + 1).padStart(2, '0');
  //   const day = String(date.getDate()).padStart(2, '0');

  //   switch (format) {
  //     case 'today':
  //       return `${year}/${month}/${day}`; // YYYY/MM/DD
  //     case 'week':
  //       return 'current_week';
  //     case 'month':
  //       return `${year}/${month}`; // YYYY/MM
  //     case 'custom':
  //       // This function should not be used for custom range (CSV) directly
  //       // Use getFormattedDateRange for custom range
  //       return `${year}/${month}/${day}`;
  //   }
  // };
   // Format date for API based on selected range
   const getFormattedDateForAPI = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    switch (selectedRange) {
      case 'Today':
        return `${year}/${month}/${day}`;
      case 'Week':
        return 'current_week';
      case 'Month':
        return `${year}/${month}`;
      case 'Custom':
        if (customStartDate && customEndDate) {
          const [startDay, startMonth, startYear] = customStartDate.split('/');
          const [endDay, endMonth, endYear] = customEndDate.split('/');
          return `${startYear}/${startMonth}/${startDay},${endYear}/${endMonth}/${endDay}`;
        }
        return `${year}/${month}/${day}`;
      default:
        return `${year}/${month}/${day}`;
    }
  };

  // const fetchDashboardData = async (range: string) => {
  //   if (!customerId || !salonId) {
  //     console.log('❌ Missing customerId or salonId');

  //     // Clear data if no valid IDs
  //   setCardData({ expense: '0', earnings: '0', serviceIncome: '0', netProfit: '0' });
  //   setAllInvoice([]);
  //   setFilteredInvoiceData([]);
  //     return;
  //   }
  //   setIsLoading(true);
  //   // setCardData({ expense: '0', earnings: '0', serviceIncome: '0', netProfit: '0' });
  //   try {

  //     // Verify the salonId matches what we expect
  //   const currentSalonId = await AsyncStorage.getItem('salonId');
  //   if (currentSalonId !== salonId) {
  //     console.log('Salon ID mismatch - aborting fetch');
  //     return;
  //   }

  //     let invoiceDate = '';
  //     let expenseRes, serviceRes, earningRes, profitRes, invoiceRes;
  //     if (range === 'Today') {
  //       const today = new Date();
  //       invoiceDate = getFormattedDateForAPI(today, 'today');
  //     } else if (range === '1 Week') {
  //       invoiceDate = 'current_week';
  //     } else if (range === '1 Month') {
  //       const today = new Date();
  //       invoiceDate = getFormattedDateForAPI(today, 'month');
  //     } else if (range === 'Custom' && customStartDate && customEndDate) {
  //       const [startDay, startMonth, startYear] = customStartDate.split('/');
  //       const [endDay, endMonth, endYear] = customEndDate.split('/');
  //       invoiceDate = `${startYear}/${startMonth}/${startDay},${endYear}/${endMonth}/${endDay}`;
  //     }
  //     // console.log('📅 Fetching dashboard data with date:', invoiceDate);
  //     [expenseRes, serviceRes, earningRes, profitRes, invoiceRes] = await Promise.all([
  //       getTotalExpense(customerId, salonId, invoiceDate, ''),
  //       getTotalService(customerId, salonId, invoiceDate, ''),
  //       getTotalEarning(customerId, salonId, invoiceDate),
  //       getNetProfit(customerId, salonId, invoiceDate, ''),
  //       getAllInvoice(customerId, salonId, invoiceDate)
  //     ]);
      
  //     let expenseValue = '0';
  //     // For Today, use the correct nested field
  //     if (range === 'Today') {
  //       const val = profitRes?.data?.totalExpense;
  //       expenseValue = val === undefined || val === null ? '0' : String(val);
  //     } else {
  //       // For other ranges, fallback to previous logic
  //       const val = expenseRes?.data?.totalExpense ?? expenseRes?.data?.data;
  //       expenseValue = val === undefined || val === null ? '0' : String(val);
  //     }
  //     const newCardData = {
  //       expense: expenseValue,
  //       serviceIncome: String(serviceRes?.data?.serviceIncome ?? 0),
  //       earnings: String(earningRes?.data?.totalIncome ?? earningRes?.data?.data ?? 0),
  //       netProfit: String(profitRes?.data?.netProfit ?? profitRes?.data?.data ?? 0)
  //     };
  //     setCardData(newCardData);
  //     setAllInvoice(invoiceRes?.data || []);
  //     setFilteredInvoiceData(invoiceRes?.data || []);
  //   } catch (error) {
  //     console.error('❌ Error fetching dashboard data:', error);
  //     setCardData({ expense: '0', earnings: '0', serviceIncome: '0', netProfit: '0' });
  //     setAllInvoice([]);
  //     setFilteredInvoiceData([]);
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  // Update handleDateConfirm to use consistent date format
  
   // Fetch all dashboard data
   const fetchDashboardData = async () => {
    if (!customerId || !salonId) {
      console.log('❌ Missing customerId or salonId');
      setCardData({ expense: '0', earnings: '0', serviceIncome: '0', netProfit: '0' });
      setAllInvoice([]);
      setFilteredInvoiceData([]);
      return;
    }

    setIsLoading(true);
    const invoiceDate = getFormattedDateForAPI();

    try {
      const [expenseRes, serviceRes, earningRes, profitRes, invoiceRes] = await Promise.all([
        getTotalExpense(customerId, salonId, invoiceDate, ''),
        getTotalService(customerId, salonId, invoiceDate, ''),
        getTotalEarning(customerId, salonId, invoiceDate),
        getNetProfit(customerId, salonId, invoiceDate, ''),
        getAllInvoice(customerId, salonId, invoiceDate)
      ]);

      // Handle expense data based on range
      let expenseValue = '0';
      if (selectedRange === 'Today') {
        expenseValue = String(profitRes?.data?.totalExpense ?? 0);
      } else {
        expenseValue = String(expenseRes?.data?.totalExpense ?? expenseRes?.data?.data ?? 0);
      }

      setCardData({
        expense: expenseValue,
        serviceIncome: String(serviceRes?.data?.serviceIncome ?? 0),
        earnings: String(earningRes?.data?.totalIncome ?? earningRes?.data?.data ?? 0),
        netProfit: String(profitRes?.data?.netProfit ?? profitRes?.data?.data ?? 0)
      });

      setAllInvoice(invoiceRes?.data || []);
      setFilteredInvoiceData(invoiceRes?.data || []);
    } catch (error) {
      console.error('❌ Error fetching dashboard data:', error);
      setCardData({ expense: '0', earnings: '0', serviceIncome: '0', netProfit: '0' });
      setAllInvoice([]);
      setFilteredInvoiceData([]);
    } finally {
      setIsLoading(false);
    }
  };
  
  // const handleDateConfirm = (date: Date, isStart: boolean) => {
  //   const formattedDate = moment(date).format('DD/MM/YYYY');
  //   if (isStart) {
  //     setStartDate(date);
  //     setCustomStartDate(formattedDate);
  //     setIsStartDatePickerVisible(false);
  //   } else {
  //     setEndDate(date);
  //     setCustomEndDate(formattedDate);
  //     setIsEndDatePickerVisible(false);
  //   }

  //   // Only fetch if we have both dates
  //   if (customStartDate && customEndDate) {
  //     fetchDashboardData('Custom');
  //   }
  // };

  const handleDateConfirm = (date: Date, isStart: boolean) => {
    const formattedDate = moment(date).format('DD/MM/YYYY');
    if (isStart) {
      setStartDate(date);
      setCustomStartDate(formattedDate);
      setShowStartDatePicker(false);
    } else {
      setEndDate(date);
      setCustomEndDate(formattedDate);
      setShowEndDatePicker(false);
    }

    // Fetch data if both dates are set
    if ((isStart && customEndDate) || (!isStart && customStartDate)) {
      fetchDashboardData();
    }
  };

  useEffect(() => {
    if (customerId && salonId) {
      fetchDashboardData();
    }
  }, [customerId, salonId, selectedRange, customStartDate, customEndDate]);

  useFocusEffect(
    React.useCallback(() => {
      if (customerId && salonId && selectedRange) {
        fetchDashboardData(selectedRange);
      }
    }, [customerId, salonId, selectedRange])
  );



  // Add this function to handle date changes
  const handleDateChange = (event: any, selectedDate: Date | undefined) => {
    if (event.type === 'set' && selectedDate) {
      const formattedDate = moment(selectedDate).format('YYYY/MM/DD');

      // Update the appropriate date state
      if (showStartDatePicker) {
        setStartDate(selectedDate);
        setCustomStartDate(formattedDate);
        setShowStartDatePicker(false);
      } else if (showEndDatePicker) {
        setEndDate(selectedDate);
        setCustomEndDate(formattedDate);
        setShowEndDatePicker(false);
      }

      // Fetch dashboard data with new date range (format will be handled in fetchDashboardData)
      fetchDashboardData(selectedRange);
    } else {
      setShowStartDatePicker(false);
      setShowEndDatePicker(false);
    }
  };

  // const handleRangeSelection = async (range: string) => {
  //   if (range === selectedRange && range !== 'Custom') {
  //     return; // 🛑 prevent redundant fetch
  //   }

  //   // console.log('🔄 Range Changed:', range);
  //   setSelectedRange(range);

  //   if (range === 'Custom') {
  //     setIsCustomDatePickerVisible(true);
  //   } else {
  //     await fetchDashboardData(range);
  //   }
  // };

  const handleRangeSelection = (range: string) => {
    if (range === selectedRange) return;
    setSelectedRange(range);
    
    // For custom range, don't fetch until dates are selected
    if (range !== 'Custom') {
      fetchDashboardData();
    }
  };


  const date = new Date();
  const invoicDate = `${date.getFullYear()}/${date.getMonth() + 1 > 9 ? date.getMonth() + 1 : `0${date.getMonth() + 1}`
    }`;

  let todayDate = new Date();

  let year = todayDate.getFullYear();
  let month = ('0' + (todayDate.getMonth() + 1)).slice(-2);
  let day = ('0' + todayDate.getDate()).slice(-2);

  let formattedDate = year + '/' + month + '/' + day;

  useFocusEffect(
    React.useCallback(() => {
      if (customerId && idSalon) {
        closingBalance(customerId, idSalon, invoicDate);
      }
    }, [customerId, idSalon]),
  );

  // useFocusEffect(
  //   useCallback(() => {
  //     if (customerId && salonId) {
  //       fetchTodayData();
  //       fetchCardData();
  //       fetchWeeklyServiceIncome();
  //     }
  //   }, [customerId, salonId])
  // );
  const closingBalance = async (
    customerId: any,
    idSalon: any,
    invoicDate: any,
  ) => {
    try {
      // console.log('💰 Fetching closing balance for:', { customerId, idSalon, invoicDate });
      const res = await getClosingBalances(customerId, idSalon, invoicDate);
      // console.log('📥 Closing Balance Response:', res?.data?.data);
      setBalance(res?.data?.data);
    } catch (error: any) {
      // console.error('❌ Error fetching closing balance:', error);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      if (customerId && idSalon) {
        openingBalance(customerId, idSalon);
      }
    }, [customerId, idSalon]),
  );

  const openingBalance = async (customerId: any, idSalon: any) => {
    try {
      // console.log('💰 Fetching opening balance for:', { customerId, idSalon });
      const res = await getOpeningBalances(customerId, idSalon);
      // console.log('📥 Opening Balance Response:', res?.data?.data);
      setOpeningBalance(res?.data?.data);
    } catch (error: any) {
      console.error('❌ Error fetching opening balance:', error);
    }
  };

  const listdata = [
    { label: 'Item 1', value: '1' },
    { label: 'Item 2', value: '2' },
    { label: 'Item 3', value: '3' },
    { label: 'Item 4', value: '4' },
    { label: 'Item 5', value: '5' },
    { label: 'Item 6', value: '6' },
    { label: 'Item 7', value: '7' },
    { label: 'Item 8', value: '8' },
  ];

  const [value, setValue] = useState(null);
  const [isFocus, setIsFocus] = useState(false);
  const [show, setShow] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        setIsExitModalVisible(true);
        return true; // Prevent default behavior
      };

      BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () =>
        BackHandler.removeEventListener('hardwareBackPress', onBackPress);
    }, []),
  );

  const handleExitApp = () => {
    setIsExitModalVisible(false);
    BackHandler.exitApp();
  }

  useFocusEffect(
    React.useCallback(() => {
      if (customerId && idSalon) {
        invoiceAllLists(customerId, idSalon);
      }
    }, [customerId, idSalon]),
  );
  const invoiceAllLists = async (customerId: any, idSalon: any) => {
    setIsLoading(true);
    try {
      const response = await getAllInvoice(customerId, idSalon, formattedDate);
      // console.log('📥 Invoice Response:', response?.data);

      if (response?.data) {
        setAllInvoice(response.data);
        setFilteredInvoiceData(response.data);
        // console.log('📝 Set Invoices:', response.data.length);
      } else {
        setAllInvoice([]);
        setFilteredInvoiceData([]);
      }
    } catch (error) {
      console.error('❌ Error fetching invoices:', error);
      setAllInvoice([]);
      setFilteredInvoiceData([]);
    } finally {
      setIsLoading(false);
    }
  };


  // const convertTimestampToDate = (timestamp: any) => {
  //   const date = new Date(timestamp);
  //   const year = date.getFullYear();
  //   const month = String(date.getMonth() + 1).padStart(2, '0');
  //   const day = String(date.getDate()).padStart(2, '0');

  //   return `${year}/${month}/${day}`;
  // };

  const timestamp = allInvoice[0]?.dateCreated;
  // const formattedDatessss = convertTimestampToDate(timestamp);
  const [searchText, setSearchText] = useState('');
  const [filteredInvoiceData, setFilteredInvoiceData] = useState([]);
  const [times, setTimes] = useState('');
  useEffect(() => {
    const extractedTimes: any = filteredInvoiceData.map((item: any) => {
      const date = new Date(item.dateCreated);
      const time = date.toLocaleTimeString('en-US');
      return time;
    });

    setTimes(extractedTimes.reverse());
  }, [filteredInvoiceData]);


  const handleSearch = (text: string) => {
    setSearchText(text);
    const filteredList = allInvoice.filter((item: any) => {
      for (const key in item) {
        if (
          typeof item[key] === 'string' &&
          item[key].toLowerCase().includes(text.toLowerCase())
        ) {
          return true;
        }
        if (typeof item[key] === 'object') {
          for (const subKey in item[key]) {
            if (
              typeof item[key][subKey] === 'string' &&
              item[key][subKey].toLowerCase().includes(text.toLowerCase())
            ) {
              return true;
            }
          }
        }
      }
      return false;
    });
    setFilteredInvoiceData(filteredList);
  };
  // const handleNavigateForInVoiceDetials = (invoiceId: any) => {
  //   navigation.navigate('InvoicePreview', {
  //     invoiceId: invoiceId,
  //   });
  // };

  const handleNavigateForInVoiceDetials = async (invoiceId: any) => {
    try {
      const invoice = filteredInvoiceData.find((inv: any) => inv.invoiceId === invoiceId);

      if (!invoice) {
        Toast.show({
          text1: 'Invoice not found',
          type: 'error',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
        return;
      }

      // Ensure all necessary arrays exist with default empty arrays
      const invoiceData: any = {
        ...invoice,
        customer: (invoice as any).customer || {
          gender: 'not specified',
          customerName: (invoice as any).clientName || 'Customer',
          phoneNumber: (invoice as any).phoneNumber || '',
        },
        services: (invoice as any).services || [],
        products: (invoice as any).products || [],
        payments: (invoice as any).payments || [],
        items: (invoice as any).items || [],
        // Add any other arrays that might be needed
      };

      navigation.navigate('InvoicePreview', {
        invoiceId: invoiceId,
        invoice: invoiceData,
        customerId: customerId,
        salonId: salonId,
        customer: invoiceData.customer
      });
    } catch (error) {
      console.error('Error navigating to invoice:', error);
      Toast.show({
        text1: 'Error loading invoice details',
        type: 'error',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    }
  };
  const getAdjustedFontSize = (text: any) => {
    const textLength = text ? text.length : 0;

    const baseFontSize = 16;
    const maxLengthBeforeResize = 10;

    if (textLength > maxLengthBeforeResize) {
      const fontSizeRatio = maxLengthBeforeResize / textLength;
      return baseFontSize * fontSizeRatio;
    } else {
      return baseFontSize;
    }
  };



  const ranges = ['Today', '1 Week', '1 Month', 'Custom'];

  const formatInvoiceDate = (dateStr: string | Date) => {
    if (!dateStr) return 'No Date';

    try {
      let date: Date;

      if (dateStr instanceof Date) {
        date = dateStr;
      } else if (typeof dateStr === 'string') {

        if (dateStr.match(/^\d{2}\/\d{2}\/\d{4}$/)) {
          return dateStr;
        }

        if (dateStr.includes('/')) {
          const [day, month, year] = dateStr.split('/');
          date = new Date(`${year}-${month}-${day}`);
        } else if (dateStr.includes('-')) {
          date = new Date(dateStr);
        } else {
          return dateStr;
        }
      } else {
        return String(dateStr);
      }

      if (isNaN(date.getTime())) {
        return typeof dateStr === 'string' ? dateStr : 'Invalid Date';
      }

      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();

      return `${day}/${month}/${year}`;
    } catch (error) {
      console.error('Error formatting date:', dateStr, error);
      return dateStr.toString();
    }
  };


  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      }),
      Animated.timing(topCardTransY, {
        toValue: 0,
        duration: 1000,
        useNativeDriver: true,
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      }),
      Animated.timing(card1TransX, {
        toValue: 0,
        duration: 1000,
        useNativeDriver: true,
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      }),
      Animated.timing(card2TransX, {
        toValue: 0,
        duration: 1000,
        useNativeDriver: true,
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      }),
      Animated.timing(card3TransX, {
        toValue: 0,
        duration: 1000,
        useNativeDriver: true,
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      }),
      Animated.timing(card4TransX, {
        toValue: 0,
        duration: 1000,
        useNativeDriver: true,
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      }),
      Animated.timing(invoiceTransX, {
        toValue: 0,
        duration: 1000,
        useNativeDriver: true,
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      }),
      Animated.timing(performanceTransX, {
        toValue: 0,
        duration: 1000,
        useNativeDriver: true,
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      }),
    ]).start();
  }, []);

  // Add focus effect to refresh salon data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      // Refresh salon data when screen comes into focus
      if (org && org.salonId) {
        // Only update if data is different to prevent flickering
        if (!salonData || salonData.salonId !== org.salonId) {
          // console.log('🔄 Refreshing salon data from context on focus');
          initializeSalonData(org);
        }
      } else if (!org || Object.keys(org).length === 0) {
        clearSalonData();
      }
    }, [org, salonData, initializeSalonData, clearSalonData])
  );

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
        style={{ overflow: 'hidden' }}
      >
        <Animated.View
          style={[
            styles.dashboardHeaderCard,
            {
              transform: [{ translateY: topCardTransY }],
              opacity: fadeAnim,
              overflow: 'hidden',
              marginTop: responsiveHeight(2)
            }
          ]}
        >
          <LinearGradient
            colors={['#9C51B6', '#5946B2']}
            start={{ x: 0.59, y: 0.99 }}
            end={{ x: 0.41, y: 0.01 }}
            locations={[0, 1]}
            style={{ padding: 20 }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', }}>
              <TouchableOpacity
                onPress={() => navigation.dispatch(DrawerActions.toggleDrawer())}
                style={styles.menuButton}
              >
                <Icon name="menu" size={28} color="#fff" />
              </TouchableOpacity>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={styles.dashboardTitle}>
                  {(route?.params?.salonName || salonData?.salonName || 'No Salon Selected')
                    .split(' ')
                    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
                    .join(' ')}
                </Text>

                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate('SalonProfile', {
                      salonData: {
                        salonName: route?.params?.salonName || salonData?.salonName || org?.salonName,
                        phoneNumber: salonData?.phoneNumber || org?.salonPhoneNumber,
                        email: salonData?.email || org?.salonEmail,
                        country: salonData?.country || org?.country,
                        state: salonData?.state || org?.state,
                        city: salonData?.city || org?.city,
                        landmark: salonData?.landmark || org?.landmark,
                        shopNumber: salonData?.shopNumber || org?.shopNumber,
                        pincode: salonData?.pincode || org?.pincode,
                        address: salonData?.address || org?.salonAddress,
                        salonLogo: salonData?.salonLogo || null, // This will have the prefixed base64 logo
                      }
                    })
                  }
                  style={styles.profileButton}
                >
                  {salonData?.salonLogo ? (
                    <Image
                      source={{ uri: salonData.salonLogo }}
                      style={{ width: 24, height: 24, borderRadius: 12 }}
                      resizeMode="cover"
                    />
                  ) : (
                    <Icon name="person" size={24} color="#fff" />
                  )}
                </TouchableOpacity>

              </View>

            </View>
            <View style={styles.rangeButtonRow}>
              {['Today', 'Week', 'Month', 'Custom'].map((range) => (
                <TouchableOpacity
                  key={range}
                  style={[styles.rangeButton, selectedRange === range && styles.rangeButtonSelected]}
                  onPress={() => handleRangeSelection(range)}
                >
                  <Text style={[styles.rangeButtonText, selectedRange === range && styles.rangeButtonTextSelected]}>{range}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Date filter */}

        {selectedRange === 'Custom' && (
          <View style={styles.customDateContainer}>
            <TouchableOpacity
              style={styles.datePickerButton}
              onPress={() => setIsStartDatePickerVisible(true)}
            >
              <Text style={styles.dateText}>
                {customStartDate || 'Start Date'}
              </Text>
              <View style={styles.dateButtonIcons}>
                {customStartDate && (
                  <TouchableOpacity
                    onPress={() => setCustomStartDate('')}
                    style={styles.clearDateButton}
                  >
                    <Text style={styles.clearDateText}>×</Text>
                  </TouchableOpacity>
                )}
                <Image
                  source={require('../assets/Icons/inputfieldCalendar.png')}
                  style={styles.calendarIcon}
                />
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.datePickerButton}
              onPress={() => setIsEndDatePickerVisible(true)}
            >
              <Text style={styles.dateText}>
                {customEndDate || 'End Date'}
              </Text>
              <View style={styles.dateButtonIcons}>
                {customEndDate && (
                  <TouchableOpacity
                    onPress={() => setCustomEndDate('')}
                    style={styles.clearDateButton}
                  >
                    <Text style={styles.clearDateText}>×</Text>
                  </TouchableOpacity>
                )}
                <Image
                  source={require('../assets/Icons/inputfieldCalendar.png')}
                  style={styles.calendarIcon}
                />
              </View>
            </TouchableOpacity>

            <DateTimePicker
              isVisible={isStartDatePickerVisible}
              mode="date"
              onConfirm={(date) => handleDateConfirm(date, true)}
              onCancel={() => setIsStartDatePickerVisible(false)}
              date={startDate}
            />

            <DateTimePicker
              isVisible={isEndDatePickerVisible}
              mode="date"
              onConfirm={(date) => handleDateConfirm(date, false)}
              onCancel={() => setIsEndDatePickerVisible(false)}
              date={endDate}
            />
          </View>
        )}

        {/* Cards Section - 2x2 grid with parallel animation */}
        <View style={styles.cardsGrid}>
          <View style={styles.cardRow}>
            <Animated.View style={{ transform: [{ translateX: card1TransX }] }}>
              <View style={styles.dashboardCard}>
                <Image source={require('../assets/Icons/Expence.png')} style={styles.cardIcon} />
                <Text style={styles.cardValue}>{cardData.expense || '0'}</Text>
                <Text style={styles.cardLabel}>Expense</Text>
              </View>
            </Animated.View>
            <Animated.View style={{ transform: [{ translateX: card2TransX }] }}>
              <View style={styles.dashboardCard}>
                <Image source={require('../assets/Icons/Earnings.png')} style={styles.cardIcon} />
                <Text style={styles.cardValue}>{cardData.earnings || '0'}</Text>
                <Text style={styles.cardLabel}>Today's Earnings</Text>
              </View>
            </Animated.View>
          </View>
          <View style={styles.cardRow}>
            <Animated.View style={{ transform: [{ translateX: card3TransX }] }}>
              <View style={styles.dashboardCard}>
                <Image source={require('../assets/Images/Wallet.png')} style={styles.cardIcon} />
                <Text style={styles.cardValue}>{cardData.serviceIncome || '0'}</Text>
                <Text style={styles.cardLabel}>Service Income</Text>
              </View>
            </Animated.View>
            <Animated.View style={{ transform: [{ translateX: card4TransX }] }}>
              <View style={styles.dashboardCard}>
                <Image source={require('../assets/Icons/netprofit.png')} style={styles.cardIcon} />
                <Text style={styles.cardValue}>{cardData.netProfit || '0'}</Text>
                <Text style={styles.cardLabel}>Net Profit</Text>
              </View>
            </Animated.View>
          </View>
        </View>

        {/* Recent Invoices Section with fixed animation */}
        <Animated.View
          style={[
            {
              transform: [{ translateX: invoiceTransX }],
              opacity: fadeAnim,
              width: '100%',
              overflow: 'hidden'
            }
          ]}
        >
          <View style={styles.recentInvoicesCard}>
            <View style={styles.headerRowww}>
              <Text style={styles.performanceTitle}>Recent Invoices</Text>
              <TouchableOpacity
                // onPress={() => navigation.navigate('InvoicesList')}
                onPress={() => navigation.navigate('InvoicesList')}
              >
                <Text style={styles.viewAllText}>View All</Text>
              </TouchableOpacity>
            </View>
            <ScrollView
              style={styles.invoiceScrollView}
              showsVerticalScrollIndicator={false}
              nestedScrollEnabled={true}
            >
              {isLoading ? (
                <View style={styles.emptyStateee}>
                  <ActivityIndicator size="large" color="#6643b5" />
                </View>
              ) : filteredInvoiceData && filteredInvoiceData.length > 0 ? (
                <View style={styles.invoiceListContainer}>
                  {filteredInvoiceData.map((invoice: any, index: number) => (
                    <TouchableOpacity
                      key={invoice.invoiceId || index}
                      style={styles.invoiceRow}
                      onPress={() => handleNavigateForInVoiceDetials(invoice.invoiceId)}
                    >
                      <View style={styles.invoiceMainContent}>
                        <Text style={styles.invoiceName}>
                          {invoice.clientName || 'Customer'}
                        </Text>
                        <Text style={styles.invoiceDate}>
                          {/* {formatInvoiceDate(invoice.dateCreated)} */}
                          {invoice?.invoiceDate ? invoice?.invoiceDate.split('/').reverse().join('/') : ''}
                        </Text>
                      </View>
                      <View style={styles.invoiceAmountSection}>
                        <Text style={styles.invoiceAmount}>
                          ₹{invoice.totalInvoiceAmount || '0'}
                        </Text>
                        {/* <View style={[
                          styles.statusBadge,
                          invoice.status === 'paid' ? styles.statusPaid :
                            invoice.status === 'pending' ? styles.statusPending :
                              styles.statusOverdue
                        ]}>
                          <Text style={[
                            styles.statusText,
                            invoice.status === 'paid' ? styles.statusTextPaid :
                              invoice.status === 'pending' ? styles.statusTextPending :
                                styles.statusTextOverdue
                          ]}>
                            {invoice.status || 'pending'}
                          </Text>
                        </View> */}
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              ) : (
                <View style={styles.emptyStateee}>
                  <Text style={styles.emptyTitleee}>No invoices added yet</Text>
                  <Text style={styles.emptyDescriptionnn}>
                    Looks like you haven't added any invoice yet.
                    {'\n'}Add invoice to view the list here!
                  </Text>
                </View>
              )}
            </ScrollView>
          </View>
        </Animated.View>
      </ScrollView>

      <Modal
        isVisible={isExitModalVisible}
        onBackdropPress={() => setIsExitModalVisible(false)}
        backdropOpacity={0.5}
        animationIn="fadeIn"
        animationOut="fadeOut"
        useNativeDriver={true}  // Add this line
        hideModalContentWhileAnimating={true}  // Add this line
        animationInTiming={300}  // Add this line
        animationOutTiming={300}>
        <View style={styles.modalExitOverlay}>
          <View style={styles.modalExitContainer}>
            <Text style={styles.modalExitText}>
              Are you sure you want to exit ScissorTrack?
            </Text>
            <View style={styles.modalExitButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelExitButton]}
                onPress={() => setIsExitModalVisible(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <LinearGradient colors={['#E194D3', '#273186']}
                start={{ x: 0.65, y: 0.95 }}
                end={{ x: 0.41, y: 0.01 }}
                locations={[0, 1]}
                style={{
                  borderRadius: 6,
                  alignItems: 'center',
                  justifyContent: 'center',
                  alignSelf: 'center',
                }}>
                <TouchableOpacity
                  style={[styles.modalButton,]}
                  onPress={handleExitApp}>
                  <Text style={[styles.buttonExitText, { color: 'white', textAlign: 'center' }]}>Exit</Text>
                </TouchableOpacity>
              </LinearGradient>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default Dashboard;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffff',
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: '10%',
    marginBottom: 10,
  },
  backButton: {
    paddingVertical: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    paddingHorizontal: 100,
    color: '#6C33A3',
  },
  logo: {
    height: responsiveHeight(14),
    width: responsiveWidth(20),
  },
  wapperlogo: {
    height: responsiveHeight(10),
    width: responsiveWidth(21),
    borderRadius: responsiveWidth(100),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(1),
    marginLeft: responsiveWidth(10),
    elevation: 3,
    backgroundColor: '#FFFFFF',
  },
  txt: {
    color: '#271447',
    marginTop: responsiveHeight(2.7),
    fontSize: responsiveFontSize(2.5),
    fontWeight: '600',
  },
  downaarow: {
    height: responsiveHeight(3),
    width: responsiveWidth(3),
    marginTop: responsiveHeight(3),
  },
  containBox: {
    backgroundColor: 'white',
    marginBottom: responsiveHeight(0.1),
    marginTop: responsiveHeight(0.1),
    flex: 1,
    overflow: 'hidden',
  },
  card: {
    backgroundColor: '#6C33A3',
    borderRadius: 15,
    padding: 20,
    justifyContent: 'center',
    alignSelf: 'center',
    marginVertical: 20,
  },
  contentContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  icon: {
    width: 60,
    height: 60,
    marginRight: 10,
    backgroundColor: 'white', // White background for the icon
    padding: 10,
    borderRadius: 8,
  },
  textContainer: {
    justifyContent: 'center',
  },
  cardTitle: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rupeeSymbol: {
    color: 'white',
    fontSize: 18,
    paddingTop: 3,
  },
  amountText: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
  },
  cards: {
    backgroundColor: '#EEEEEE',
    width: responsiveWidth(43),
    height: responsiveHeight(8),
    margin: responsiveWidth(2),

    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    marginBottom: responsiveHeight(1.3),
    borderRadius: responsiveWidth(3),
  },
  cardtxt: {
    color: '#ffffff',
    fontSize: responsiveFontSize(2.6),
    fontWeight: '700',
  },
  imgDashBoard: {
    height: responsiveHeight(6),
    width: responsiveWidth(10),
    marginTop: responsiveHeight(1),
    position: 'relative',
    zIndex: 1,
  },
  Iconarrow: {
    height: responsiveHeight(6),
    width: responsiveWidth(18),
  },
  amounttxt: {
    color: '#ffffff',
    fontSize: responsiveFontSize(2.2),
    fontWeight: '600',
    textAlign: 'right',
  },
  txtcards: {
    flexWrap: 'wrap',
    width: responsiveWidth(25),
    color: '#000',
    fontWeight: '600',
    fontSize: responsiveFontSize(1.2),
    marginBottom: responsiveWidth(1.2),
  },
  CardsAmount: {
    color: '#000',
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
    textAlign: 'right',
  },
  GrowArrow: {
    width: responsiveWidth(10),
    height: responsiveHeight(5),
    marginHorizontal: responsiveWidth(2),
    backgroundColor: 'white', // White background for the icon
    padding: responsiveHeight(1),
    borderRadius: 8,
  },
  Iconarrowss: {
    height: responsiveWidth(4.8),
    width: responsiveWidth(7.5),
  },
  shadowStyle: {
    position: 'absolute',
    marginTop: responsiveHeight(51),
    backgroundColor: '#EBE5F6',
    height: responsiveHeight(4),
    width: responsiveWidth(85),
    marginLeft: responsiveWidth(10),
    borderRadius: 100,
    borderTopLeftRadius: 700,
    borderBottomRightRadius: 900,
    elevation: 2,
    opacity: 0.5,
  },
  addDailyTxt: {
    color: '#271447',
    fontSize: responsiveFontSize(2.5),
    fontWeight: '700',
  },

  reportBox: {
    margin: responsiveWidth(5),
    justifyContent: 'center',
  },
  plush: {
    height: responsiveHeight(2.3),
    width: responsiveWidth(4.5),
    tintColor: '#271447',
  },
  wapperPlush: {
    height: responsiveHeight(5),
    width: responsiveWidth(11),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    elevation: 2,
    borderRadius: 6,
  },
  reportTxt: {
    fontSize: responsiveFontSize(2.6),
    fontWeight: '700',
    color: '#271447',
  },
  rupeestyleTop: {
    color: '#ffffff',
    fontSize: responsiveFontSize(2.4),
    fontWeight: '700',
  },
  rupeestyleBottom: {
    color: '#000',
    fontSize: responsiveFontSize(2.4),
    fontWeight: '700',
  },
  flexButtonInvoices: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 35,
    justifyContent: 'flex-end',
    paddingRight: 20,
  },
  NameButton: {
    height: responsiveHeight(4),
    width: responsiveWidth(27),
    borderWidth: 1,
    borderRadius: responsiveWidth(10),
    justifyContent: 'center',
    paddingLeft: responsiveWidth(2),
    borderColor: '#6E6E6E73',
  },
  nameButtonTxt: {
    color: '#000',
    height: responsiveHeight(5),
    fontSize: responsiveFontSize(1.9),
    fontWeight: '600',
    opacity: 0.5,
  },
  AddInvoiceButton: {
    height: responsiveHeight(5),
    width: responsiveWidth(32),
    borderRadius: responsiveWidth(3),
    justifyContent: 'center',
    backgroundColor: '#8D4BCD',
    paddingLeft: responsiveWidth(1),
    marginTop: responsiveHeight(2),
    marginBottom: 20,
  },
  dropdown: {
    height: responsiveHeight(4),
    borderWidth: 1,
    width: responsiveWidth(27),
    borderRadius: responsiveWidth(10),
    paddingLeft: responsiveWidth(2),
    paddingRight: responsiveWidth(1),
    borderColor: '#6E6E6E73',
  },
  placeholderStyle: {
    fontSize: responsiveFontSize(1.9),
    color: '#000',
    fontWeight: '600',
    opacity: 0.5,
  },
  selectedTextStyle: {
    fontSize: responsiveFontSize(2),
    color: '#000',
  },
  inputSearchStyle: {
    height: responsiveHeight(4.3),
    fontSize: responsiveFontSize(1.3),
    color: 'black',
  },
  arrow: {
    height: responsiveHeight(1),
    width: responsiveWidth(5),
  },
  buttonTxt: {
    fontSize: responsiveFontSize(1.9),
    fontWeight: '800',
    color: '#fff',
  },
  wapperarrowbutton: {
    backgroundColor: '#fff',
    height: responsiveHeight(2.3),
    width: responsiveWidth(8),
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: responsiveWidth(10),
  },
  headLineTxt: {
    color: '#000000',
    fontSize: responsiveFontSize(1.6),
    fontWeight: '700',
  },
  listLineTxt: {
    color: '#000',
    fontSize: responsiveFontSize(1.7),
    fontWeight: '700',
    opacity: 0.8,
  },
  headerListBox: {
    backgroundColor: '#E9CCFF',
    flexDirection: 'row',
    alignItems: 'center',
    height: responsiveHeight(7),
    gap: 33,
    paddingLeft: responsiveWidth(2),
  },
  listbox: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 5,
    borderBottomColor: '#000',
    borderBottomWidth: 0.2,
    height: responsiveHeight(5),
    justifyContent: 'space-around',
    opacity: 0.9,
  },
  wapperTexView: {
    height: responsiveHeight(2.8),
    width: responsiveWidth(15),
    borderRadius: 20,
    paddingTop: 4,
    paddingLeft: 10,
  },
  loadingContainer: {
    marginTop: responsiveHeight(10),
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchInput: {
    height: responsiveHeight(5),
    width: responsiveWidth(50),
    borderWidth: 1,
    borderColor: 'rgba(172, 165, 165, 1)',
    borderRadius: responsiveWidth(10),
    marginLeft: responsiveWidth(5),
    color: 'red',
    backgroundColor: 'white',
    elevation: 5,
    shadowOpacity: 0.3,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 2 },
    display: 'flex',
    flexDirection: 'row',
    marginTop: responsiveHeight(2),
  },
  searchImg: {
    alignSelf: 'center',
    marginLeft: responsiveWidth(5),
  },
  textInput: {
    height: responsiveHeight(5),
    width: responsiveWidth(80),
    color: 'black',
    paddingLeft: responsiveWidth(5),
  },
  containerInvoice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginLeft: 10,
    padding: 15,
  },
  headerText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'rgb(0, 0, 0)', // Subtle gray with transparency
  },
  button: {
    flexDirection: 'row', // Align items horizontally
    alignItems: 'center',
    justifyContent: 'space-between', // Push icon to the right
    backgroundColor: '#6C33A3',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 15,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
  },
  arrowIcon: {
    color: '#ffffff',
    marginLeft: 8, // Adjust spacing between text and icon if needed
  },
  containerr: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: responsiveHeight(3),
    marginHorizontal: responsiveWidth(5),
  },
  buttonn: {
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: responsiveHeight(6),
    backgroundColor: '#FFFFFF',
    paddingVertical: 8,
  },
  selectedButtonn: {
    borderColor: '#7D3AF2',
  },
  buttonTextt: {
    color: '#555555',
    fontSize: responsiveFontSize(1.8),
    paddingHorizontal: responsiveWidth(3),
  },
  selectedTextt: {
    color: '#7D3AF2',
    fontWeight: '600',
  },
  containerrr: {
    borderRadius: 16,
    borderWidth: 1,
    marginHorizontal: 16,
    height: responsiveHeight(40),
    borderColor: '#E0E0E0',
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  headerRowww: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    backgroundColor: '#F8F8F8',
    marginBottom: 16,
  },
  headerTexttt: {
    fontSize: 18,
    fontWeight: '600',
    color: '#222',
  },
  emptyStateee: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    height: 300,
  },
  emptyTitleee: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  emptyDescriptionnn: {
    textAlign: 'center',
    color: '#777',
    fontSize: 14,
    lineHeight: 20,
  },
  dataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(2),
    marginLeft: responsiveWidth(2),
  },
  nameCell: {

    height: responsiveHeight(5),
    width: responsiveWidth(50),



    flexDirection: 'row',
    alignItems: 'center',





  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  avatarText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
  },
  nameText: {
    fontSize: 14,
    color: '#000',
    fontWeight: '500',
    marginLeft: responsiveWidth(2),
  },
  salaryText: {

    fontSize: 14,
    color: '#000',
    fontWeight: '500',
    width: responsiveWidth(38),
    textAlign: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: responsiveHeight(1),


  },
  actionText: {
    color: '#6643b5',
    fontSize: 14,
    fontWeight: '500',
  },
  selectedServicesContainer: {
    padding: 15,
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginTop: 10,
    borderRadius: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
  },
  selectedServicesTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  selectedServicesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  selectedServiceItem: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  selectedServiceText: {
    color: '#7D3AF2',
    fontSize: 14,
    fontWeight: '500',
  },

  // exit
  modalExitOverlay: {
    // flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalExitContainer: {
    backgroundColor: 'white',
    padding: responsiveWidth(5),
    borderRadius: 10,
    width: responsiveWidth(80),
  },
  modalExitText: {
    fontSize: responsiveFontSize(1.9),
    color: '#666',
    marginBottom: responsiveHeight(3),
    textAlign: 'center',
  },
  modalExitButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: responsiveHeight(1),
  },
  modalButton: {
    paddingVertical: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(8),
    borderRadius: 5,
    minWidth: responsiveWidth(25),
  },
  cancelExitButton: {
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  cancelButtonText: {
    color: '#9D9D9D',
    textAlign: 'center',
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: '#8D4BCD',
  },
  dashboardHeaderCard: {
    borderRadius: 20,
    margin: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    overflow: 'hidden'
  },
  gradientContainer: {
    padding: 20,
    width: '100%',
    height: '100%',
  },
  dashboardTitle: {
    color: '#fff',
    fontSize: responsiveFontSize(2.5),
    fontWeight: 'bold',
    width: responsiveWidth(50),
    marginLeft: responsiveWidth(2),

  },
  dashboardSubtitle: {
    color: '#e0e0ff',
    fontSize: responsiveFontSize(1.8),
    marginTop: 4,
  },
  avatarCircle: {
    backgroundColor: '#A89BFF',
    width: responsiveWidth(11),
    height: responsiveWidth(11),
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: responsiveWidth(4),

  },
  avatarInitials: {
    color: '#fff',
    fontSize: responsiveFontSize(1.8),
    fontWeight: 'bold',
  },
  rangeButtonRow: {
    flexDirection: 'row',
    marginTop: 20,
    justifyContent: 'flex-start',
    gap: responsiveWidth(1),
  },
  rangeButton: {
    backgroundColor: '#8F85FF22',
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 20,
  },
  rangeButtonSelected: {
    backgroundColor: '#fff',
  },
  rangeButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: responsiveFontSize(1.5),
  },
  rangeButtonTextSelected: {
    color: '#6C33A3',
  },
  cardsGrid: {
    marginHorizontal: responsiveWidth(5),
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',


  },
  dashboardCard: {
    width: responsiveWidth(40),
    aspectRatio: 1.6,
    backgroundColor: '#fff',
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: responsiveHeight(1.2),
    paddingVertical: responsiveHeight(2),
  },
  cardIcon: {
    width: responsiveWidth(8),
    height: responsiveHeight(4),

  },
  cardValue: {
    fontSize: responsiveFontSize(2.5),
    fontWeight: 'bold',
    color: '#2D2D2D',
  },
  cardLabel: {
    fontSize: responsiveFontSize(1.3),
    color: '#888',
    marginTop: 4,
    fontWeight: '500',
  },
  performanceCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    marginHorizontal: 16,
    marginTop: responsiveHeight(1),
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: responsiveHeight(2),

  },
  performanceTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#222',
  },
  performanceMenu: {
    fontSize: 22,
    color: '#bbb',
    fontWeight: 'bold',
  },
  performanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 18,
  },
  performanceLabelInactive: {
    color: '#bbb',
    fontSize: responsiveFontSize(1.5),
    fontWeight: '600',
  },
  performanceLabel: {
    color: '#4F8CFF',
    fontSize: responsiveFontSize(1.5),
    fontWeight: '600',
  },
  performanceValueBlue: {
    color: '#7D6BFF',
    fontWeight: 'bold',
    fontSize: responsiveFontSize(1.5),
  },
  performanceBarBackground: {
    height: responsiveHeight(0.8),
    backgroundColor: '#F0F0F0',
    borderRadius: 8,
    marginTop: responsiveHeight(1.5),
    marginBottom: responsiveHeight(0.5),
    overflow: 'hidden',
  },
  performanceBar: {
    height: responsiveHeight(1),
    borderRadius: 8,
  },
  invoiceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  invoiceMainContent: {
    flex: 1,
  },
  invoiceName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#222',
    marginBottom: 4,
  },
  invoiceDate: {
    fontSize: 14,
    color: '#666',
  },
  invoiceAmountSection: {
    alignItems: 'flex-end',
  },
  invoiceAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#222',
    marginBottom: 4,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusPaid: {
    backgroundColor: '#E8F5E9',
  },
  statusPending: {
    backgroundColor: '#FFF3E0',
  },
  statusOverdue: {
    backgroundColor: '#FFEBEE',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  statusTextPaid: {
    color: '#2E7D32',
  },
  statusTextPending: {
    color: '#F57C00',
  },
  statusTextOverdue: {
    color: '#C62828',
  },
  invoiceScrollView: {
    flex: 1,
    overflow: 'hidden',
    maxHeight: responsiveHeight(33),
  },
  invoiceListContainer: {
    paddingBottom: 8,
  },
  viewAllText: {
    color: '#6643b5',
    fontSize: 14,
    fontWeight: '600',
  },
  recentInvoicesCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    marginHorizontal: 16,
    marginBottom: responsiveHeight(5),
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
    overflow: 'hidden',
    marginTop: responsiveHeight(1),
  },
  headerRowww: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  invoiceScrollView: {
    maxHeight: responsiveHeight(33),
  },
  invoiceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  invoiceName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#222',
    marginBottom: 4,
  },
  invoiceDate: {
    fontSize: 14,
    color: '#666',
  },
  invoiceAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#222',
    marginBottom: 4,
  },
  viewAllText: {
    color: '#6643b5',
    fontSize: 14,
    fontWeight: '600',
  },
  menuButton: {
    borderRadius: 8,
  },

  // Date filter
  customDateContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: '5%',
    marginTop: responsiveHeight(1),
    marginBottom: responsiveHeight(2),
    marginHorizontal: responsiveWidth(3),
  },
  datePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F5F5F5',
    width: '47%',
    height: responsiveHeight(5),
    borderRadius: responsiveWidth(2),
    paddingHorizontal: responsiveWidth(3),
  },
  dateText: {
    color: '#000',
    marginLeft: 8,
    fontSize: 12,
  },
  dateSeperator: {
    color: '#000',
    marginHorizontal: 8,
    fontSize: 14,
  },
  dateButtonIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  clearDateButton: {
    padding: 5,
    marginRight: 5,
  },
  clearDateText: {
    fontSize: 20,
    color: '#666',
    fontWeight: 'bold',
  },
  calendarIcon: {
    width: 15,
    height: 15,
    marginRight: responsiveWidth(1),
    alignSelf: 'center',
  },
  profileButton: {
    padding: 8,
    marginLeft: 10,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
});
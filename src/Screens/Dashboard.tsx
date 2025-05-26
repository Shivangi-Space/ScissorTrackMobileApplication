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

  const [todayData, setTodayData] = useState({
    expense: 0,
    earnings: 0,
    serviceIncome: 0,
    netProfit: 0
  });
  const [cardData, setCardData] = useState({
    expense: '',
    earnings: '',
    serviceIncome: '',
    netProfit: ''
  });


  const [weeklyServiceIncome, setWeeklyServiceIncome] = useState(0);

  const fetchWeeklyServiceIncome = async () => {
    if (!customerId || !salonId) {
      console.log('❌ Missing customerId or salonId');
      return;
    }

    setIsLoading(true);
    try {
      // console.log('📊 Fetching weekly service income for:', { customerId, salonId });
      const response = await getTotalService(customerId, salonId, 'current_week');
      // console.log('📥 Weekly Service Income Response:', response?.data);

      if (response?.data?.serviceIncome !== undefined) {
        setWeeklyServiceIncome(response.data.serviceIncome);
      } else {
        console.log('⚠️ No serviceIncome in response');
        setWeeklyServiceIncome(0);
      }
    } catch (error: any) {
      console.error('❌ Error fetching weekly service income:', error?.response || error);
      setWeeklyServiceIncome(0);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (customerId && salonId) {
      fetchWeeklyServiceIncome();
    }
  }, [customerId, salonId]);

  // Add this function to fetch today's data
  const fetchTodayData = async () => {
    if (!customerId || !salonId) {
      console.log('❌ Missing customerId or salonId');
      return;
    }

    setIsLoading(true);
    try {
      // Get today's date in YYYY/MM/DD format
      const today = new Date();
      const formattedDate = `${today.getFullYear()}/${String(today.getMonth() + 1).padStart(2, '0')}/${String(today.getDate()).padStart(2, '0')}`;

      const [expenseRes, serviceRes, earningRes, profitRes] = await Promise.all([
        getTotalExpense(customerId, salonId, formattedDate),
        getTotalService(customerId, salonId, formattedDate),
        getTotalEarning(customerId, salonId, formattedDate),
        getNetProfit(customerId, salonId, formattedDate)
      ]);

      setTodayData({
        expense: expenseRes?.data?.data || 0,
        serviceIncome: serviceRes?.data?.serviceIncome || 0,
        earnings: earningRes?.data?.data || 0,
        netProfit: profitRes?.data?.data || 0
      });

    } catch (error) {
      console.error('❌ Error fetching today\'s data:', error);
      setTodayData({
        expense: 0,
        earnings: 0,
        serviceIncome: 0,
        netProfit: 0
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Add useEffect to fetch today's data
  useEffect(() => {
    if (customerId && salonId) {
      fetchTodayData();
    }
  }, [customerId, salonId]);

  const fetchCardData = async () => {
    if (!customerId || !salonId) {
      console.log('❌ Missing customerId or salonId');
      return;
    }

    setIsLoading(true);
    try {
      // console.log('📊 Fetching card data:', { customerId, salonId });

      const [expenseRes, serviceRes, earningRes, profitRes] = await Promise.all([
        getTotalExpense(customerId, salonId, 'current_week'),
        getTotalService(customerId, salonId, 'current_week'),
        getTotalEarning(customerId, salonId, 'current_week'),
        getNetProfit(customerId, salonId, 'current_week')
      ]);

      console.log('📥 Response Data:', {
        expense: expenseRes?.data,
        service: serviceRes?.data,
        earning: earningRes?.data,
        profit: profitRes?.data
      });

      setCardData({
        expense: expenseRes?.data?.data || 0,
        serviceIncome: serviceRes?.data?.serviceIncome || 0,
        earnings: earningRes?.data?.data || 0,
        netProfit: profitRes?.data?.data || 0
      });

    } catch (error) {
      console.error('❌ Error fetching card data:', error);
      setCardData({
        expense: 0,
        earnings: 0,
        serviceIncome: 0,
        netProfit: 0
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Add useEffect to fetch card data
  useEffect(() => {
    if (customerId && salonId) {
      fetchCardData();
    }
  }, [customerId, salonId]);


  const getSalonIdFromLocalStorage = async () => {
    try {
      const customerIdw = await AsyncStorage.getItem('customerId');
      const salonIds = await AsyncStorage.getItem('salonId');
      const storedSalonData = await AsyncStorage.getItem(`salon_${salonIds}`);

      // console.log('💾 Local Storage Data:', {
      //   customerId: customerIdw,
      //   salonId: salonIds,
      //   storedSalonData: storedSalonData ? JSON.parse(storedSalonData) : null,
      // });

      if (storedSalonData) {
        const parsedData = JSON.parse(storedSalonData);
        setSalonData(parsedData);
        setSalonId(parsedData.salonId);
        setcustomerId(parsedData.customerId);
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
        salonData,
        categories,
        savedSelections,
      } = route.params;

      // console.log('📥 Received Data:', {
      //   selectedMainServices,
      //   salonId,
      //   customerId,
      //   salonName,
      //   salonData,
      //   categories,
      //   savedSelections,
      // });

      // Set all the data from route params
      if (selectedMainServices) setSelectedMainServices(selectedMainServices);
      if (salonId) {
        setSalonId(salonId);
        setIdSalon(salonId);
      }
      if (customerId) setcustomerId(customerId);
      if (categories) setCategories(categories);
      if (savedSelections) setSavedSelections(savedSelections);
      if (salonData) {
        // console.log('Setting salon data:', salonData);
        setSalonData(salonData);
      }
    } else {
      // If no route params, try to get data from AsyncStorage
      getSalonIdFromLocalStorage();
    }
  }, [route?.params]);

  // Log context data
  useEffect(() => {
    // console.log('👤 Auth Context Data:', org);
    if (org && !salonId) {
      setIdSalon(org.salonId);
      setSalonId(org.salonId);
      setcustomerId(org.customerId);
      setSalonData({
        salonName: org.salonName,
        salonId: org.salonId,
        phoneNumber: org.salonPhoneNumber,
        email: org.salonEmail,
        address: org.salonAddress,
        shopNumber: org.shopNumber,
        landmark: org.landmark,
        pincode: org.pincode,
        city: org.city,
        state: org.state,
        country: org.country,
        currency: 'INR',
        Logo: null,
        customerId: org.customerId,
      });
    }
  }, [org, salonId]);

  // Log state changes
  useEffect(() => {
    // console.log('📊 Current State:', {
    //   salonId,
    //   customerId,
    //   idSalon,
    //   selectedMainServices,
    //   categories,
    //   savedSelections,
    //   salonData,
    //   balance,
    //   openingbalance,
    // });

    const getDateRange = () => {
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, '0');
      const day = String(today.getDate()).padStart(2, '0');

      switch (selectedRange) {
        case 'Today':
          // Format: DD/MM/YYYY
          return `${day}/${month}/${year}`;

        case '1 Week':
          return 'current_week';

        case '1 Month':
          // Format: YYYY/MM
          return `${year}/${month}`;

        case 'Custom':
          if (customStartDate && customEndDate) {
            // Format: YYYYMMDD,YYYYMMDD
            const start = customStartDate.split('/').join('');
            const end = customEndDate.split('/').join('');
            return `${start},${end}`;
          }
          // Fallback to today's date if no custom dates
          return `${day}/${month}/${year}`;

        default:
          return `${day}/${month}/${year}`;
      }
    };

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

  const getFormattedDateRange = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    switch (selectedRange) {
      case 'Today':
        return `${year}/${month}/${day}`;

      case '1 Week':
        return 'current_week';

      case '1 Month':
        return `${year}/${month}`;

      case 'Custom':
        if (customStartDate && customEndDate) {
          // Remove slashes and format as YYYYMMDD
          const start = customStartDate.split('/').join('');
          const end = customEndDate.split('/').join('');
          return `${start},${end}`;
        }
        // Fallback to today if no custom dates
        return `${year}/${month}/${day}`;

      default:
        return `${year}/${month}/${day}`;
    }
  };

  // Update your fetchDashboardData function
  // const fetchDashboardData = async () => {
  //   if (!customerId || !salonId) {
  //     console.log('❌ Missing customerId or salonId');
  //     return;
  //   }

  //   setIsLoading(true);
  //   const dateRange = getFormattedDateRange();

  //   try {
  //     // Get today's date in YYYY/MM/DD format
  //     let invoiceDate;
  //     const today = new Date();
  //     const year = today.getFullYear();
  //     const month = String(today.getMonth() + 1).padStart(2, '0');
  //     const day = String(today.getDate()).padStart(2, '0');

  //     switch (selectedRange) {
  //       case 'Today':
  //         invoiceDate = `${year}/${month}/${day}`;
  //         break;
  //       case '1 Week':
  //         invoiceDate = 'current_week';
  //         console.log('--> Current week metric -->', {
  //           customerId,
  //           salonId,
  //           invoiceDate: 'current_week'
  //         });
  //         break;
  //       case '1 Month':
  //         invoiceDate = `${year}/${month}`;
  //         break;
  //       case 'Custom':
  //         if (customStartDate && customEndDate) {
  //           const start = customStartDate.split('/').join('');
  //           const end = customEndDate.split('/').join('');
  //           invoiceDate = `${start},${end}`;
  //         } else {
  //           invoiceDate = `${year}/${month}/${day}`;
  //         }
  //         break;
  //       default:
  //         invoiceDate = `${year}/${month}/${day}`;
  //     }

  //     console.log('📊 Fetching dashboard data for range:', selectedRange);
  //     console.log('📅 Date Range:', dateRange);

  //     // Fetch all card data in parallel with the formatted date range
  //     const [expenseRes, serviceRes, earningRes, profitRes, invoiceRes] = await Promise.all([
  //       getTotalExpense(customerId, salonId, invoiceDate),
  //       getTotalService(customerId, salonId, invoiceDate),
  //       getTotalEarning(customerId, salonId, invoiceDate),
  //       getNetProfit(customerId, salonId, invoiceDate),
  //       getAllInvoice(customerId, salonId, invoiceDate)
  //     ]);

  //     // Log today's metrics
  //     console.log('📊 Today\'s Metrics:', {
  //       date: invoiceDate,
  //       expense: expenseRes?.data?.data?.totalExpense || '0',
  //       earnings: earningRes?.data?.data || '0',
  //       serviceIncome: serviceRes?.data?.serviceIncome || '0',
  //       netProfit: profitRes?.data?.data || '0'
  //     });

  //     console.log('💰 Raw API Responses:', {
  //       expense: expenseRes?.data,
  //       service: serviceRes?.data,
  //       earning: earningRes?.data,
  //       profit: profitRes?.data
  //     });

  //     // Parse the expense value from the response
  //     const expenseValue = expenseRes?.data?.data?.totalExpense
  //       ? parseInt(expenseRes.data.data.totalExpense, 10).toString()
  //       : '0';

  //     // Update card data
  //     const newCardData = {
  //       expense: expenseRes?.data?.totalExpense
  //         ? parseInt(expenseRes.data.totalExpense, 10).toString()
  //         : '0',
  //       serviceIncome: serviceRes?.data?.serviceIncome?.toString() || '0',
  //       earnings: earningRes?.data?.totalIncome?.toString() || '0',
  //       netProfit: profitRes?.data?.netProfit?.toString() || '0'
  //     };

  //     console.log('📊 Updated Card Data:', newCardData);
  //     setCardData(newCardData);


  //     // Update card data
  //     setCardData({
  //       expense: expenseRes?.data?.data || '0',
  //       serviceIncome: serviceRes?.data?.serviceIncome || '0',
  //       earnings: earningRes?.data?.data || '0',
  //       netProfit: profitRes?.data?.data || '0'
  //     });
  //     console.log('📊 Updated Card Data:', newCardData);
  //     setCardData(newCardData);

  //     // Update invoice list
  //     if (invoiceRes?.data) {
  //       setAllInvoice(invoiceRes.data);
  //       setFilteredInvoiceData(invoiceRes.data);
  //     }

  //   } catch (error) {
  //     console.error('❌ Error fetching dashboard data:', error);
  //     setCardData({
  //       expense: '0',
  //       earnings: '0',
  //       serviceIncome: '0',
  //       netProfit: '0'
  //     });
  //     setAllInvoice([]);
  //     setFilteredInvoiceData([]);
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };
 
  const fetchDashboardData = async () => {
    if (!customerId || !salonId) {
      console.log('❌ Missing customerId or salonId');
      return;
    }
  
    setIsLoading(true);
    const dateRange = getFormattedDateRange();
  
    try {
      // Get today's date in YYYY/MM/DD format
      // let invoiceDate;
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, '0');
      const day = String(today.getDate()).padStart(2, '0');
      const currentDate = `${year}/${month}/${day}`;

    // Use currentDate for Today range
    // const invoiceDate = currentDate;
  
      //       switch (selectedRange) {
      //   case 'Today':
      //     invoiceDate = `${year}/${month}/${day}`;
      //     break;
      //   case '1 Week':
      //     invoiceDate = 'current_week';
      //     break;
      //   case '1 Month':
      //     invoiceDate = `${year}/${month}`;
      //     break;
      //   case 'Custom':
      //     if (customStartDate && customEndDate) {
      //       const start = customStartDate.split('/').join('');
      //       const end = customEndDate.split('/').join('');
      //       invoiceDate = `${start},${end}`;
      //     } else {
      //       invoiceDate = `${year}/${month}/${day}`;
      //     }
      //     break;
      //   default:
      //     invoiceDate = `${year}/${month}/${day}`;
      // }
      let invoiceDate;
    switch (selectedRange) {
      case 'Week':
        invoiceDate = 'current_week';
        console.log('📅 Fetching data for Week range');
        break;
        case 'Month':
          invoiceDate = `${year}/${month}`;
          console.log('📅 Fetching data for Month:', invoiceDate);
          break;
          case 'Custom':
            if (customStartDate && customEndDate) {
              // Convert dates from DD/MM/YYYY to YYYY/MM/DD format
              const [startDay, startMonth, startYear] = customStartDate.split('/');
              const [endDay, endMonth, endYear] = customEndDate.split('/');
              invoiceDate = `${startYear}/${startMonth}/${startDay},${endYear}/${endMonth}/${endDay}`;
              console.log('📅 Fetching data for Custom range:', invoiceDate);
            } else {
              invoiceDate = `${year}/${month}/${day}`;
            }
            break;
      case 'Today':
      default:
        invoiceDate = `${year}/${month}/${day}`;
        console.log('📅 Fetching data for Today:', invoiceDate);
    }

      console.log('📅 Fetching data for Today:', invoiceDate);
  
      // console.log('📊 Fetching dashboard data for range:', selectedRange);
      console.log('📅 Date Range:', dateRange);
      
      // Fetch all card data in parallel with the formatted date range
      const [expenseRes, serviceRes, earningRes, profitRes, invoiceRes] = await Promise.all([
        getTotalExpense(customerId, salonId, invoiceDate),
        getTotalService(customerId, salonId, invoiceDate),
        getTotalEarning(customerId, salonId, invoiceDate),
        getNetProfit(customerId, salonId, invoiceDate),
        getAllInvoice(customerId, salonId, invoiceDate)
      ]);
  
      // // Log today's metrics
      // console.log('📊 Today\'s Metrics:', {
      //   date: invoiceDate,
      //   expense: expenseRes?.data?.data?.totalExpense || '0',
      //   earnings: earningRes?.data?.data || '0',
      //   serviceIncome: serviceRes?.data?.serviceIncome || '0',
      //   netProfit: profitRes?.data?.data || '0'
      // });
  
      console.log('💰 Raw API Responses:', {
        expense: expenseRes?.data,
        service: serviceRes?.data,
        earning: earningRes?.data,
        profit: profitRes?.data
      });
  
      // Parse the expense value from the response
      const expenseValue = expenseRes?.data?.data?.totalExpense 
        ? parseInt(expenseRes.data.data.totalExpense, 10).toString()
        : '0';
  
      // Update card data
      const newCardData = {
        expense: expenseRes?.data?.totalExpense?.toString() || '0',
        serviceIncome: serviceRes?.data?.serviceIncome?.toString() || '0',
        earnings: earningRes?.data?.totalIncome?.toString() || '0',
        netProfit: profitRes?.data?.netProfit?.toString() || '0'
      };
  
      // Log data based on selected range
      switch (selectedRange) {
        case '1 Week':
          console.log('📊 Weekly cards data:', newCardData);
          break;
        case '1 Month':
          console.log('📊 Monthly cards data:', newCardData);
          break;
          case 'Custom':
            console.log('📊 Custom cards data:', newCardData);
            break;
        default:
          console.log('📊 Today\'s Card Data:', newCardData);
      }
      setCardData(newCardData);
  
  
      // Update card data
      setCardData({
        expense: expenseRes?.data?.data || '0',
        serviceIncome: serviceRes?.data?.serviceIncome || '0',
        earnings: earningRes?.data?.data || '0',
        netProfit: profitRes?.data?.data || '0'
      });
       console.log('📊 Updated Card Data:', newCardData);
      setCardData(newCardData);
  
      // Update invoice list
      if (invoiceRes?.data) {
        setAllInvoice(invoiceRes.data);
        setFilteredInvoiceData(invoiceRes.data);
      }
  
    } catch (error) {
      console.error('❌ Error fetching dashboard data:', error);
      setCardData({
        expense: '0',
        earnings: '0',
        serviceIncome: '0',
        netProfit: '0'
      });
      setAllInvoice([]);
      setFilteredInvoiceData([]);
    } finally {
      setIsLoading(false);
    }
  };
  // Update useEffect to include selectedRange in dependencies
  useEffect(() => {
    if (customerId && salonId) {
      fetchDashboardData();
    }
  }, [customerId, salonId, selectedRange, customStartDate, customEndDate]);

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
      
      // Fetch dashboard data with new date range
      fetchDashboardData();
    } else {
      setShowStartDatePicker(false);
      setShowEndDatePicker(false);
    }
  };

  // Update the handleDateConfirm function
const handleDateConfirm = (date: Date, isStart: boolean) => {
  const formattedDate = moment(date).format('DD/MM/YYYY');
  if (isStart) {
    setStartDate(date);
    setCustomStartDate(formattedDate);
    setIsStartDatePickerVisible(false);
  } else {
    setEndDate(date);
    setCustomEndDate(formattedDate);
    setIsEndDatePickerVisible(false);
  }
  fetchDashboardData();
};

  const handleRangeSelection = async (range: string) => {
    console.log('🔄 Range Changed:', range);
    setSelectedRange(range);
    setIsLoading(true);

    // Set the range first and wait for it to update
  await new Promise(resolve => {
    setSelectedRange(range);
    resolve(true);
  });

    if (range === 'Custom') {
      setIsCustomDatePickerVisible(true);
      setIsLoading(false);
    } else {
      try{
        setCardData({
          expense: '0',
          earnings: '0',
          serviceIncome: '0',
          netProfit: '0'
        });
        // Wait for the dashboard data to be fetched
      await fetchDashboardData();
      
        // Fetch data immediately for non-custom ranges
        console.log('🔄 Fetching data for new range:', range);
        // fetchDashboardData();
      } catch (error) {
        console.error('Error fetching data for range:', error);
        Toast.show({
          text1: 'Failed to fetch data',
          type: 'error',
          position: 'top',
        });
      } finally {
        setIsLoading(false);
      }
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


  const convertTimestampToDate = (timestamp: any) => {
    const date = new Date(timestamp);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}/${month}/${day}`;
  };

  const timestamp = allInvoice[0]?.dateCreated;
  const formattedDatessss = convertTimestampToDate(timestamp);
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
          position: 'top',
        });
        return;
      }
  
      // Ensure all necessary arrays exist with default empty arrays
      const invoiceData = {
        ...invoice,
        customer: invoice.customer || {
          gender: 'not specified',
          customerName: invoice.clientName || 'Customer',
          phoneNumber: invoice.phoneNumber || '',
        },
        services: invoice.services || [],
        products: invoice.products || [],
        payments: invoice.payments || [],
        items: invoice.items || [],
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
        position: 'top',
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



  const [selectedRange, setSelectedRange] = useState('Today');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [isCustomDatePickerVisible, setIsCustomDatePickerVisible] = useState(false);

  const ranges = ['Today', '1 Week', '1 Month', 'Custom'];

  const fetchEmployees = async () => {
    if (!customerId || !salonId) return;

    setLoadingEmployees(true);
    try {
      const response = await getAllEmployeeList(customerId, salonId);


      if (response?.data) {
        const formattedEmployees = response.data.map((emp: any) => ({
          name: emp.employeeName,
          salary: emp.salary || '0',
          avatarColor: '#6643b5',
          employeeId: emp.employeeId
        }));
        setEmployeeData(formattedEmployees);
      }
    } catch (error) {
      console.error('❌ Error fetching employees:', error);
    } finally {
      setLoadingEmployees(false);
    }
  };

  useEffect(() => {
    if (salonId && customerId) {
      fetchEmployees();
    }
  }, [salonId, customerId]);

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

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const topCardTransY = useRef(new Animated.Value(-responsiveHeight(50))).current;
  const card1TransX = useRef(new Animated.Value(-responsiveWidth(100))).current;
  const card2TransX = useRef(new Animated.Value(responsiveWidth(100))).current;
  const card3TransX = useRef(new Animated.Value(-responsiveWidth(100))).current;
  const card4TransX = useRef(new Animated.Value(responsiveWidth(100))).current;
  const invoiceTransX = useRef(new Animated.Value(-responsiveWidth(100))).current;
  const performanceTransX = useRef(new Animated.Value(responsiveWidth(100))).current;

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
                  {(route?.params?.salonName || salonData?.salonName || org?.salonName || 'No Salon Selected')
                    .split(' ')
                    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
                    .join(' ')}
                </Text>
                <TouchableOpacity
                  onPress={() => navigation.navigate('SalonProfile', {
                    salonData: {
                      salonName: salonData?.salonName || org?.salonName,
                      phoneNumber: salonData?.phoneNumber || org?.salonPhoneNumber,
                      email: salonData?.email || org?.salonEmail,
                      country: salonData?.country || org?.country,
                      state: salonData?.state || org?.state,
                      city: salonData?.city || org?.city,
                      landmark: salonData?.landmark || org?.landmark,
                      shopNumber: salonData?.shopNumber || org?.shopNumber,
                      pincode: salonData?.pincode || org?.pincode,
                      address: salonData?.address || org?.salonAddress,
                      Logo: salonData?.Logo || null,
                      currency: salonData?.currency || 'INR',
                      customerId: salonData?.customerId || org?.customerId,
                      salonType: salonData?.salonType || '',
                      salonId: salonData?.salonId || org?.salonId
                    }
                  })}
                  style={styles.profileButton}
                >
                 {salonData?.Logo ? (
  <Image 
    source={{ uri: salonData.Logo }} 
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

        {/* Display Selected Services */}
        {/* {selectedMainServices.length > 0 && (
          <View style={styles.selectedServicesContainer}>
            <Text style={styles.selectedServicesTitle}>Selected Services</Text>
            <View style={styles.selectedServicesList}>
              {selectedMainServices.map((serviceId: string) => {
                const category = categories.find(c => c.categoryId === serviceId);
                return (
                  <View key={serviceId} style={styles.selectedServiceItem}>
                    <Text style={styles.selectedServiceText}>
                      {category?.categoryName}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        )} */}



        {/* Performance Section with fixed animation */}
        <Animated.View
          style={[
            {
              transform: [{ translateX: performanceTransX }],
              opacity: fadeAnim,
              overflow: 'hidden'
            }
          ]}
        >
          <View style={styles.performanceCard}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={styles.performanceTitle}>Performance</Text>
              <Text style={styles.performanceMenu}>...</Text>
            </View>
            <View style={styles.performanceRow}>
              <Text style={styles.performanceLabelInactive}>Monthly Revenue</Text>
              <Text style={styles.performanceValueBlue}>$32000/$40000</Text>
            </View>
            <View style={styles.performanceBarBackground}>
              <View style={[styles.performanceBar, { width: '80%', backgroundColor: '#1abc9c' }]} />
            </View>
            <View style={styles.performanceRow}>
              <Text style={styles.performanceLabel}>Active Clients</Text>
              <Text style={styles.performanceValueBlue}>145/200</Text>
            </View>
            <View style={styles.performanceBarBackground}>
              <View style={[styles.performanceBar, { width: '72%', backgroundColor: '#4F8CFF' }]} />
            </View>
            <View style={styles.performanceRow}>
              <Text style={styles.performanceLabel}>Services Completed</Text>
              <Text style={styles.performanceValueBlue}>280/300</Text>
            </View>
            <View style={styles.performanceBarBackground}>
              <View style={[styles.performanceBar, { width: '93%', backgroundColor: '#7D6BFF' }]} />
            </View>
          </View>
        </Animated.View>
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
              <TouchableOpacity onPress={() => navigation.navigate('InvoicesList')}>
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
                          {formatInvoiceDate(invoice.dateCreated)}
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
                style={[styles.modalButton, ]}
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
    backgroundColor: '#F3F3F3',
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
    padding: 8,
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
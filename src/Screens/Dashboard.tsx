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
} from 'react-native';
import moment from 'moment';
import Modal from 'react-native-modal';
import React, { useCallback, useContext, useEffect, useState } from 'react';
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
      console.log('📊 Fetching card data:', { customerId, salonId });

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

      console.log('💾 Local Storage Data:', {
        customerId: customerIdw,
        salonId: salonIds,
        storedSalonData: storedSalonData ? JSON.parse(storedSalonData) : null,
      });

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
    console.log('🔄 Route Params:', route?.params);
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

      console.log('📥 Received Data:', {
        selectedMainServices,
        salonId,
        customerId,
        salonName,
        salonData,
        categories,
        savedSelections,
      });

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
        console.log('Setting salon data:', salonData);
        setSalonData(salonData);
      }
    } else {
      // If no route params, try to get data from AsyncStorage
      getSalonIdFromLocalStorage();
    }
  }, [route?.params]);

  // Log context data
  useEffect(() => {
    console.log('👤 Auth Context Data:', org);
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
    console.log('📊 Current State:', {
      salonId,
      customerId,
      idSalon,
      selectedMainServices,
      categories,
      savedSelections,
      salonData,
      balance,
      openingbalance,
    });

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
      console.log('💰 Fetching balances for:', { salonId, customerId });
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
const fetchDashboardData = async () => {
  if (!customerId || !salonId) {
    console.log('❌ Missing customerId or salonId');
    return;
  }

  setIsLoading(true);
  const dateRange = getFormattedDateRange();

  try {
    // Get today's date in YYYY/MM/DD format
    let invoiceDate;
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    switch (selectedRange) {
      case 'Today':
        invoiceDate = `${year}/${month}/${day}`;
        break;
      case '1 Week':
        invoiceDate = 'current_week';
        console.log('--> Current week metric -->', {
          customerId,
          salonId,
          invoiceDate: 'current_week'
        });
        break;
      case '1 Month':
        invoiceDate = `${year}/${month}`;
        break;
      case 'Custom':
        if (customStartDate && customEndDate) {
          const start = customStartDate.split('/').join('');
          const end = customEndDate.split('/').join('');
          invoiceDate = `${start},${end}`;
        } else {
          invoiceDate = `${year}/${month}/${day}`;
        }
        break;
      default:
        invoiceDate = `${year}/${month}/${day}`;
    }

    console.log('📊 Fetching dashboard data for range:', selectedRange);
    console.log('📅 Date Range:', dateRange);
    
    // Fetch all card data in parallel with the formatted date range
    const [expenseRes, serviceRes, earningRes, profitRes, invoiceRes] = await Promise.all([
      getTotalExpense(customerId, salonId, invoiceDate),
      getTotalService(customerId, salonId, invoiceDate),
      getTotalEarning(customerId, salonId, invoiceDate),
      getNetProfit(customerId, salonId, invoiceDate),
      getAllInvoice(customerId, salonId, invoiceDate)
    ]);

    // Log today's metrics
    console.log('📊 Today\'s Metrics:', {
      date: invoiceDate,
      expense: expenseRes?.data?.data?.totalExpense || '0',
      earnings: earningRes?.data?.data || '0',
      serviceIncome: serviceRes?.data?.serviceIncome || '0',
      netProfit: profitRes?.data?.data || '0'
    });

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
      expense: expenseRes?.data?.totalExpense 
        ? parseInt(expenseRes.data.totalExpense, 10).toString()
        : '0',
      serviceIncome: serviceRes?.data?.serviceIncome?.toString() || '0',
      earnings: earningRes?.data?.totalIncome?.toString() || '0',
      netProfit: profitRes?.data?.netProfit?.toString() || '0'
    };

    console.log('📊 Updated Card Data:', newCardData);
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

const handleRangeSelection = (range: string) => {
console.log('🔄 Range Changed:', range);
  setSelectedRange(range);
  if (range === 'Custom') {
    setIsCustomDatePickerVisible(true);
  } else {
    // Fetch data immediately for non-custom ranges
    console.log('🔄 Fetching data for new range:', range);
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
  const closingBalance = async (
    customerId: any,
    idSalon: any,
    invoicDate: any,
  ) => {
    try {
      console.log('💰 Fetching closing balance for:', { customerId, idSalon, invoicDate });
      const res = await getClosingBalances(customerId, idSalon, invoicDate);
      console.log('📥 Closing Balance Response:', res?.data?.data);
      setBalance(res?.data?.data);
    } catch (error: any) {
      console.error('❌ Error fetching closing balance:', error);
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
      console.log('💰 Fetching opening balance for:', { customerId, idSalon });
      const res = await getOpeningBalances(customerId, idSalon);
      console.log('📥 Opening Balance Response:', res?.data?.data);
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

  // useFocusEffect(
  //   React.useCallback(() => {
  //     const onBackPress = () => {
  //       Alert.alert('EXIT SCISSORTRACK', 'Are you sure want to exit', [
  //         {
  //           text: 'Cancel',
  //           onPress: () => null,
  //           style: 'cancel',
  //         },
  //         {
  //           text: 'Exit',
  //           onPress: () => BackHandler.exitApp(),
  //         },
  //       ]);
  //       return true;
  //     };

  //     BackHandler.addEventListener('hardwareBackPress', onBackPress);

  //     return () => {
  //       BackHandler.removeEventListener('hardwareBackPress', onBackPress);
  //     };
  //   }, []),
  // );

  // Handle back press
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
      console.log('📥 Invoice Response:', response?.data);
      
      if (response?.data) {
        setAllInvoice(response.data);
        setFilteredInvoiceData(response.data);
        console.log('📝 Set Invoices:', response.data.length);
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
  // console.log(filteredInvoiceData);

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
  const handleNavigateForInVoiceDetials = (invoiceId: any) => {
    navigation.navigate('InvoiceDetialsServiceAndProduct', {
      invoiceId: invoiceId,
    });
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


  // Add near your other state declarations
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
      // console.log('📥 Employees Response:', response);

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
        // If already in DD/MM/YYYY format, return as is
        if (dateStr.match(/^\d{2}\/\d{2}\/\d{4}$/)) {
          return dateStr;
        }
        // Handle other formats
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
      
      // Format as DD/MM/YYYY
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      
      return `${day}/${month}/${year}`;
    } catch (error) {
      console.error('Error formatting date:', dateStr, error);
      return dateStr.toString();
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
        <View style={styles.dashboardHeaderCard}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View>
              {/* <Text style={styles.dashboardTitle}>Dashboard</Text> */}
              <Text style={styles.dashboardTitle}>{(route?.params?.salonName || salonData?.salonName || org?.salonName || 'No Salon Selected')}</Text>
            </View>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarInitials}>
                {(route?.params?.salonName || salonData?.salonName || org?.salonName || 'S')
                  .split(' ')
                  .slice(0, 2)
                  .map((word) => word.charAt(0).toUpperCase())
                  .join('')}
              </Text>
            </View>
          </View>
          <View style={styles.rangeButtonRow}>
            {['Today', 'Week', 'Month'].map((range) => (
              <TouchableOpacity
                key={range}
                style={[styles.rangeButton, selectedRange === range && styles.rangeButtonSelected]}
                onPress={() => handleRangeSelection(range)}
              >
                <Text style={[styles.rangeButtonText, selectedRange === range && styles.rangeButtonTextSelected]}>{range}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Cards Section - 2x2 grid */}
        <View style={styles.cardsGrid}>
          <View style={styles.cardRow}>
            <View style={styles.dashboardCard}>
              <Image source={require('../assets/Icons/Expence.png')} style={styles.cardIcon} />
              <Text style={styles.cardValue}>{cardData.expense || '0'}</Text>
              <Text style={styles.cardLabel}>Expense</Text>
            </View>
            <View style={styles.dashboardCard}>
              <Image source={require('../assets/Icons/Earnings.png')} style={styles.cardIcon} />
              <Text style={styles.cardValue}>{cardData.earnings || '0'}</Text>
              <Text style={styles.cardLabel}>Today's Earnings</Text>
            </View>
          </View>
          <View style={styles.cardRow}>
            <View style={styles.dashboardCard}>
              <Image source={require('../assets/Images/Wallet.png')} style={styles.cardIcon} />
              <Text style={styles.cardValue}>{cardData.serviceIncome || '0'}</Text>
              <Text style={styles.cardLabel}>Service Income</Text>
            </View>
            <View style={styles.dashboardCard}>
              <Image source={require('../assets/Icons/netprofit.png')} style={styles.cardIcon} />
              <Text style={styles.cardValue}>{cardData.netProfit || '0'}</Text>
              <Text style={styles.cardLabel}>Net Profit</Text>
            </View>
          </View>
        </View>

        {/* Display Selected Services */}
        {selectedMainServices.length > 0 && (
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
        )}

        <View style={styles.containBox}>
          {/* <View style={{ marginTop: 20, alignItems: 'center' }}>
            <View style={{ flexDirection: 'row' }}>
              <View style={[styles.cards, { paddingVertical: responsiveHeight(1) }]}>
                <Image
                  source={require('../assets/Icons/Expence.png')}
                  style={styles.GrowArrow}
                />
                <View>
                  <Text
                    style={[
                      styles.txtcards,
                      { fontSize: responsiveFontSize(1.5) },
                    ]}>
                    Expense
                  </Text>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 3,
                      width: responsiveWidth(30),
                    }}>
                    <Text style={styles.rupeestyleBottom}>{'\u20B9'} </Text>
                    <Text
                      numberOfLines={1}
                      ellipsizeMode="tail"
                      style={[styles.CardsAmount, { fontSize: getAdjustedFontSize(cardData.expense) }]}>
                    
                      {cardData.expense || '0'}
                    </Text>
                  </View>
                </View>
              </View>
              <View style={[styles.cards, { paddingVertical: responsiveHeight(1) }]}>
                <Image
                  source={require('../assets/Icons/Earnings.png')}
                  style={styles.GrowArrow}
                />
                <View>
                  <View style={{ flexDirection: 'row' }}>
                  <Text style={[styles.txtcards, { fontSize: responsiveFontSize(1.4) }]}>
                {selectedRange === 'Today' && "Today's Earnings"}
                 {selectedRange === '1 Week' && "Week Earnings"}
                  {selectedRange === '1 Month' && "Month Earnings"}
                  {selectedRange === 'Custom' && "Earnings"}
                </Text>
                  </View>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 3,
                      width: responsiveWidth(30),
                    }}>
                    <Text style={styles.rupeestyleBottom}>{'\u20B9'} </Text>
                    <Text
                      style={[
                        styles.CardsAmount,
                        {
                          fontSize: getAdjustedFontSize(cardData.earnings)
                        },
                      ]}>
                      {cardData.earnings || '0'}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            <View style={{ flexDirection: 'row' }}>
              <View style={[styles.cards, { paddingVertical: responsiveHeight(1) }]}>
                <Image
                  source={require('../assets/Images/Wallet.png')}
                  style={[styles.GrowArrow]}
                />
                <View>
                  <View style={{ flexDirection: 'row', gap: 20 }}>
                    <Text
                      style={[
                        styles.txtcards,
                        { fontSize: responsiveFontSize(1.5) },
                      ]}>
                      Service Income
                    </Text>
                  </View>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 3,
                      width: responsiveWidth(30),
                    }}>
                    <Text style={styles.rupeestyleBottom}>{'\u20B9'} </Text>
                    <Text
                      style={[
                        styles.CardsAmount,
                        {
                          fontSize: getAdjustedFontSize(cardData.serviceIncome),
                        },
                      ]}>
                    
                      {cardData.serviceIncome || '0'}
                    </Text>
                  </View>
                </View>
              </View>
              <View style={[styles.cards, { paddingVertical: responsiveHeight(1) }]}>
                <Image
                  source={require('../assets/Icons/netprofit.png')}
                  style={[styles.GrowArrow]}
                />
                <View>
                  <View style={{ flexDirection: 'row', gap: 20 }}>
                    <Text
                      style={[
                        styles.txtcards,
                        { fontSize: responsiveFontSize(1.5) },
                      ]}>
                      Net Profit
                    </Text>
                  </View>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 3,
                      width: responsiveWidth(30),
                    }}>
                    <Text style={styles.rupeestyleBottom}>{'\u20B9'} </Text>
                    <Text
                      style={[
                        styles.CardsAmount,
                        {
                          fontSize: getAdjustedFontSize(
                            cardData.netProfit
                          ),
                        },
                      ]}>
                    
                      {cardData.netProfit || '0'}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View> */}

          <View style={styles.containerrr}>
            <View style={styles.headerRowww}>
              <Text style={styles.headerTexttt}>Recent Invoices</Text>
              <TouchableOpacity onPress={() => navigation.navigate('ViewAllInvoices')}>
                <Text style={styles.viewAllText}>View All</Text>
              </TouchableOpacity>
            </View>
            <ScrollView 
              style={styles.invoiceScrollView}
              showsVerticalScrollIndicator={true}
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
                        <View style={[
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
                        </View>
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
        </View>

        {/* Performance Section */}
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
      </ScrollView>
      {/* Modals remain outside the ScrollView */}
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
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalText}>
              Are you sure you want to exit ScissorTrack?
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setIsExitModalVisible(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.deleteButton]}
                onPress={handleExitApp}>
                <Text style={[styles.buttonText, { color: 'white' }]}>Exit</Text>
              </TouchableOpacity>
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
    marginTop: responsiveHeight(-3),
    flex: 1,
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
    marginTop: responsiveHeight(4),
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
  modalOverlay: {
    // flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: 'white',
    padding: responsiveWidth(5),
    borderRadius: 10,
    width: responsiveWidth(80),
  },
  modalText: {
    fontSize: responsiveFontSize(1.9),
    color: '#666',
    marginBottom: responsiveHeight(3),
    textAlign: 'center',
  },
  modalButtons: {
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
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  cancelButtonText: {
    color: '#9D9D9D',
  },
  deleteButton: {
    backgroundColor: '#8D4BCD',
  },
  dashboardHeaderCard: {
    backgroundColor: '#6C33A3',
    borderRadius: 20,
    margin: 16,
    padding: 20,
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  dashboardTitle: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
  },
  dashboardSubtitle: {
    color: '#e0e0ff',
    fontSize: 16,
    marginTop: 4,
  },
  avatarCircle: {
    backgroundColor: '#A89BFF',
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitials: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  rangeButtonRow: {
    flexDirection: 'row',
    marginTop: 20,
    justifyContent: 'flex-start',
    gap: 12,
  },
  rangeButton: {
    backgroundColor: '#8F85FF22',
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 20,
    marginRight: 10,
  },
  rangeButtonSelected: {
    backgroundColor: '#fff',
  },
  rangeButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  rangeButtonTextSelected: {
    color: '#6C33A3',
  },
  cardsGrid: {
    marginTop: 24,
    marginHorizontal: 16,
    height: responsiveHeight(40),
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  dashboardCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    flex: 1,
    alignItems: 'center',
    paddingVertical: responsiveHeight(2),
    marginHorizontal: responsiveWidth(4),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  cardIcon: {
    width: 32,
    height: 32,
    marginBottom: 10,
  },
  cardValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2D2D2D',
  },
  cardLabel: {
    fontSize: 15,
    color: '#888',
    marginTop: 4,
    fontWeight: '500',
  },
  performanceCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    marginHorizontal: 16,
    marginTop: responsiveHeight(4),
    marginBottom: 24,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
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
    fontSize: 15,
    fontWeight: '600',
  },
  performanceLabel: {
    color: '#4F8CFF',
    fontSize: 15,
    fontWeight: '600',
  },
  performanceValueBlue: {
    color: '#7D6BFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
  performanceBarBackground: {
    height: 8,
    backgroundColor: '#F0F0F0',
    borderRadius: 8,
    marginTop: 6,
    marginBottom: 2,
    overflow: 'hidden',
  },
  performanceBar: {
    height: 8,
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
  },
  invoiceListContainer: {
    paddingBottom: 8,
  },
  viewAllText: {
    color: '#6643b5',
    fontSize: 14,
    fontWeight: '500',
  },
});
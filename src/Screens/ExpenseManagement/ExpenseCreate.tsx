import { color } from '@rneui/base';
import React, { useContext, useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  Image,
  View,
  GestureResponderEvent,
  ActivityIndicator,
  KeyboardAvoidingView,
} from 'react-native';
import { ScrollView, TextInput } from 'react-native-gesture-handler';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import Toast from 'react-native-toast-message';
import { useInitialData } from '../useInitialData';

import Modal from 'react-native-modal';
import { AuthContext } from '../Context/authContext';
import {
  CreateExpenses,
  getAllExpensesList,
  createExpenseCategory,
  getExpenseCategories,
} from '../../Store/Api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import moment from 'moment';
import * as yup from 'yup';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../../Navigation/AuthStack';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Dropdown } from 'react-native-element-dropdown';
import { launchImageLibrary } from 'react-native-image-picker';
import { Calendar } from 'react-native-calendars';
import DateTimePicker from '@react-native-community/datetimepicker';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface Category {
  categoryId?: string; // cateoryId is optional since it might not be available when adding a new categry
  categoryName: string;
}

interface ExpenseData {
  customerId: string;
  salonId: string;
  expenseName: string;
  expenseCategoryName: string;
  expenseAmount: string;
  expenseReceipt: string;
  expenseDescription: string;
  expenseCreatedDate: string;
  paymentStatus: string;
  paymentMode: string;
  expensePaidBy: string;
  receiptFileName?: string; // Add this line
}

type SalonData = {
  salonName: string;
  phoneNumber: string;
  email: string;
  country: string;
  state: string;
  city: string;
  landmark: string;
  shopNumber: string;
  pincode: string;
  address: string;
  Logo?: string | null;
  currency?: string;
  locale?: string;
};

const ExpenseFormSchema = yup.object().shape({
  // expenseCategoryName: yup
  //   .string()
  //   .required('This field is required'),

  expenseCategoryName: yup
    .string()
    .matches(
      /^[A-Za-z]+(?:\s*[A-Za-z]*)*$/,
      'Only alphabet characters are allowed with spaces between names',
    )
    .required('This field is required')
    .max(25, 'Expense category name must be 25 characters'),

  expenseName: yup
    .string()
    .max(50, 'Expense name must be of 50 characters')
    .required('This field is required'),


  expenseAmount: yup
    .string()
    .max(20, 'Exoense amount must be at most 20 numbers')
    .matches(/^[0-9]+$/, 'No decimal values allowed')
    .required('This field is required'),

  expenseCreatedDate: yup
    .string()
    .required('This field is required'),

  paymentMode: yup
    .string()
    .when('paymentStatus', {
      is: (val: string) => val?.toLowerCase() === 'paid',
      then: () => yup.string().required('Payment mode is required when status is paid'),
      otherwise: () => yup.string().nullable()
    }),

  paymentStatus: yup
    .string()
    .nullable()
    .transform((value) => (!value ? null : value.toLowerCase())),

  expenseReceipt: yup.string().nullable(),
  expensePaidBy: yup.string().nullable(),
  expenseDescription: yup.string().nullable(),
});

const debounce = (func: Function, wait: number) => {
  let timeout: NodeJS.Timeout;
  return function executedFunction(...args: any[]) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

const formatIndianCurrency = (amount: string | number | undefined | null) => {
  if (amount === undefined || amount === null || amount === '') {
    return '₹0'; // Or return an empty string or placeholder as needed
  }
  try {
    const number = Number(amount);
    if (isNaN(number)) {
      return '₹ N/A'; // Handle cases where amount is not a valid number
    }
    // Use 'en-IN' locale for Indian numbering system and INR currency symbol
    return number.toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0, // Adjust if you need decimal places
      maximumFractionDigits: 2,
    });
  } catch (error) {
    console.error("Error formatting currency:", error);
    return '₹ Error'; // Fallback for unexpected errors
  }
};

const ExpenseCreate = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [isExpenseVisible, setExpenseVisible] = useState(true);
  const [salonData, setSalonData] = useState<SalonData | null>(null);
  const [categoryError, setCategoryError] = useState('');
  const [isLoading, setLoading] = useState(true);
  const [addModalVisible, setAddModalVisible] = useState(true);
  const [categoryName, setCategoryName] = useState<string | null>('');
  // const [salonId, setSalonId] = useState<string | null>('');
  const [isAdding, setIsAdding] = useState(false);
  const [customerId, setcustomerId] = useState<string | null>('');
  const [expenseList, setExpenseList] = useState<any[]>([]); // Expense list state
  const [isExpenseListVisible, setIsExpenseListVisible] = useState<any[]>([]);
  const [allList, setAllList] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [receiptBase64, setReceiptBase64] = useState<string | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  // Add state for expense categories
  const [expenseCategories, setExpenseCategories] = useState([]);
  const [selectedExpenseCategory, setSelectedExpenseCategory] = useState(null);
  //category
  const [categories, setCategories] = useState<
    { categoryId: string; categoryName: string }[]
  >([]);
  const [selectedCategory, setSelectedCategory] = useState<{
    categoryId: string;
    categoryName: string;
  } | null>(null);
  const [newCategory, setNewCategory] = useState('');
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  // Add this with other state declarations
  const [isLoadingCategories, setIsLoadingCategories] = useState(false);

  const clearStartDate = () => {
    setStartDate(new Date());
    setDatesSelected(false);
  };
  
  const clearEndDate = () => {
    setEndDate(new Date());
    setDatesSelected(false);
  };

  let customerIdw: any;
  let salonIds: any;

  const [org, setOrg]: any = useContext(AuthContext);
  const [idSalon, setIdSalon] = useState<any>();
  const [expenseCategoryName, setExpenseCategoryName] = useState('');
  const [expenseCreatedDate, setExpenseCreatedDate] = useState<string | null>(null); //Added
  const [showCalendar, setShowCalendar] = useState(false);


  const [searchText, setSearchText] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Date filter stages
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [datesSelected, setDatesSelected] = useState(false);
  const [filteredAllExpenseList, setFilteredAllExpenseList] = useState<any[]>([]);

  const { customerIds, salonId, isLoading: initialDataLoading } = useInitialData();

  useEffect(() => {
    const fetchExpenseCategories = async () => {
      try {
        if (customerIds && salonId) {
          const response = await getExpenseCategories(customerIds, salonId);
          if (response?.data) {
            const activeCategories = response.data.filter(
              category => category.expenseCategoryStatus === 'active'
            );
            setExpenseCategories(activeCategories);
          }
        }
      } catch (error) {
        console.error('Error fetching expense categories:', error);
      }
    };

    fetchExpenseCategories();
  }, [customerIds, salonId]);

  // Optimize expense data loading
  useEffect(() => {
    if (!customerIds || !salonId) return;

    // const fetchExpenseData = async () => {
    //   setLoading(true);
    //   try {
    //     // Parallel data fetching
    //     const [expenseList, categories] = await Promise.all([
    //       getAllExpensesList(customerIds, salonId),
    //       getExpenseCategories(customerIds, salonId)
    //     ]);

    //     if (expenseList?.data) {
    //       setExpenseList(expenseList.data);
    //     }
    //     if (categories?.data) {
    //       setExpenseCategoryName(categories.data);
    //     }
    //   } catch (error) {
    //     console.error('Error fetching expense data:', error);
    //   } finally {
    //     setLoading(false);
    //   }
    // };
    const fetchExpenseData = async () => {
      setLoading(true);
      try {
        const [expenseList, categories] = await Promise.all([
          getAllExpensesList(customerIds, salonId),
          getExpenseCategories(customerIds, salonId)
        ]);
    
        if (expenseList?.data) {
          // Filter to only active expenses
          const activeExpenses = expenseList.data.filter(
            (expense: any) => expense.expenseStatus === 'active'
          );
    
          // Sort by date descending
          const sortedExpenses = activeExpenses.sort((a: any, b: any) => {
            const [dayA, monthA, yearA] = a.expenseCreatedDate.split('/');
            const [dayB, monthB, yearB] = b.expenseCreatedDate.split('/');
            const dateA = new Date(`${yearA}-${monthA}-${dayA}`);
            const dateB = new Date(`${yearB}-${monthB}-${dayB}`);
            return dateB.getTime() - dateA.getTime();
          });
    
          setExpenseList(sortedExpenses);
        } else {
          setExpenseList([]); // fallback
        }
    
        if (categories?.data) {
          setExpenseCategoryName(categories.data);
        }
      } catch (error) {
        console.error('Error fetching expense data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    

    fetchExpenseData();
  }, [customerIds, salonId]);

  const isDateInRange = (dateStr: string) => {
    if (!dateStr || !datesSelected) return true;

    try {
      // Parse DD/MM/YYYY format
      const [day, month, year] = dateStr.split('/').map(num => parseInt(num));
      const expenseDate = new Date(year, month - 1, day);

      // Get start and end dates without time
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);

      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);

      return expenseDate >= start && expenseDate <= end;
    } catch (error) {
      console.error('Error parsing date:', dateStr, error);
      return true;
    }
  };

  // const filteredExpenseList = expenseList.filter((expense: any) => {
    
  //   const matchesSearch = expense.expenseName.toLowerCase().includes(searchText.toLowerCase());
  //   const matchesDateRange = isDateInRange(expense.expenseCreatedDate);
  //   return matchesSearch && matchesDateRange;
  // });

  const filteredExpenseList = expenseList.filter((expense: any) => {
    const searchLowerCase = searchText.toLowerCase();
    const expenseAmountStr = expense.expenseAmount.toString();
    const matchesSearch = 
        expense.expenseName?.toLowerCase().includes(searchLowerCase) ||
        expenseAmountStr.includes(searchLowerCase) ||
        expense.expenseCategoryName?.toLowerCase().includes(searchLowerCase);
    const matchesDateRange = isDateInRange(expense.expenseCreatedDate);
    return matchesSearch && matchesDateRange;
  });

  const fetchSalonDetails = async () => {
    try {
      const storedSalonData = await AsyncStorage.getItem('salonData');
      if (storedSalonData) {
        const parsedData = JSON.parse(storedSalonData);
        setSalonData(parsedData);
        console.log('Fetched Salon Details:', parsedData);

        // If currency and locale are available in salon data, use them
        if (parsedData.currency) {
          setSalonCurrency(parsedData.currency);
        }
        if (parsedData.locale) {
          setSalonLocale(parsedData.locale);
        }
      } else {
        console.log('No salon data found in AsyncStorage');
      }
    } catch (error) {
      console.error('Error fetching salon details:', error);
    }
  };

  useEffect(() => {
    fetchSalonDetails();
  }, []);

  useEffect(() => {
    if (org) {
      setIdSalon(org.salonId);
    }
  }, [org]);

  //Handle date select
  const handleDateSelect = (day: any) => {
    const formattedDate = `${day.day}/${day.month}/${day.year}`;
    setExpenseData({
      ...expenseData,
      expenseCreatedDate: formattedDate,
    });
    setShowCalendar(false);
  }

  const getSalonIdFromLocalStorage = async () => {
    try {
      customerIdw = await AsyncStorage.getItem('customerId');
      salonIds = await AsyncStorage.getItem('salonId');
      const category = await AsyncStorage.getItem('selectedCategory');
      if (category !== null) {
        setCategoryName(category);
      }

      setSalonId(idSalon);
      setcustomerId(customerIdw);
    } catch (err) {
      console.log(err);
    }
  };
  useEffect(() => {
    getSalonIdFromLocalStorage();
  }, []);


  const handleExpensePress = (expense: any) => {
    navigation.navigate('SingleExpense', {
      expense,
      refreshExpenseList: async () => {
        try {
          const customerId = await AsyncStorage.getItem('customerId');
          const salonId = await AsyncStorage.getItem('salonId');
          if (customerId && salonId) {
            await getList(customerId, salonId, '', '');
          }
        } catch (error) {
          console.error('Error refreshing expense list:', error);
        }
      },
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB'); // Formats to DD/MM/YYYY
  };

  const [expenseData, setExpenseData] = useState({
    customerId: customerId,
    salonId: idSalon,
    expenseName: '',
    expenseCategoryName: categoryName,
    expenseAmount: '',
    expenseReceipt: '',
    expenseDescription: '',
    // expenseCreatedDate: new Date().toISOString().split('T')[0],
    expenseCreatedDate: formatDate(new Date().toISOString().split('T')[0]),
    paymentStatus: '',
    paymentMode: '',
    expensePaidBy: 'Self', // Added missing field
  });

  const [validationErrors, setValidationErrors] = useState({
    customerId: '',
    salonId: '',
    expenseName: '',
    expenseCategoryName: '',
    expenseAmount: '',
    expenseReceipt: '',
    expenseDescription: '',
    expenseCreatedDate: '',
    paymentStatus: '',
    paymentMode: '',
    expensePaidBy: '',
  });

  const PaymentModeData = [
    { label: 'Cash', value: 'cash' },
    { label: 'Online', value: 'online' },
  ];

  const PaymentStatus = [
    { label: 'Paid', value: 'paid' },
    { label: 'Due', value: 'due' },
  ];

  // Add this function before the return statement
  const handleInputChange = (field: string, value: string) => {
    // Clear validation error for the field being changed
    setValidationErrors(prev => ({
      ...prev,
      [field]: '',
    }));

     // Handle special cases for different fields
     if (field === 'expenseName') {
      // Check length and show error if exceeds 50 characters
      if (value.length > 50) {
        setValidationErrors(prev => ({
          ...prev,
          expenseName: 'Maximum 50 characters allowed',
        }));
        return;
      }
    }

    // Handle special cases for different fields
    if (field === 'expenseAmount') {
      // Only allow numbers and decimal point
      const numericValue = value.replace(/[^0-9.]/g, '');
      // Prevent multiple decimal points
      const parts = numericValue.split('.');
      const formattedValue =
        parts.length > 2
          ? parts[0] + '.' + parts.slice(1).join('')
          : numericValue;

      // Check length and show error if exceeds 20 characters
      if (formattedValue.length > 20) {
        setValidationErrors(prev => ({
          ...prev,
          expenseAmount: 'Expense amount must be at most 20 numbers',
        }));
      }

      setExpenseData(prev => ({
        ...prev,
        [field]: formattedValue,
      }));
      return;
    }

    if (field === 'expenseCreatedDate') {
      // Format date as DD/MM/YYYY
      const formattedDate = value
        .replace(/\D/g, '')
        .replace(/(\d{2})(\d)/, '$1/$2')
        .replace(/(\d{2})(\d)/, '$1/$2')
        .slice(0, 10);

      setExpenseData(prev => ({
        ...prev,
        [field]: formattedDate,
      }));
      return;
    }

    // For all other fields, update directly
    setExpenseData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  // Load categories from local storage
  useEffect(() => {
    const loadCategories = async () => {
      try {
        setIsLoadingCategories(true);
        const storedCustomerId = await AsyncStorage.getItem('customerId');
        // const storedSalonId = await AsyncStorage.getItem('salonId');

        if (storedCustomerId && org?.salonId) {
          const response = await getExpenseCategories(
            storedCustomerId,
            org?.salonId,
          );
          console.log('Categories response:', response); // Debug log

          if (response && response.data) {
            const formattedCategories = response.data.map((category: any) => ({
              categoryId: category.expenseCategoryId || category.categoryId,
              categoryName:
                (category.expenseCategoryName || category.categoryName)
                  .charAt(0).toUpperCase() +
                (category.expenseCategoryName || category.categoryName).slice(1),
                createdAt: category.createdAt || new Date().toISOString(), // Add createdAt field
            }))
            .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()); // Sort by createdAt;
            console.log('Formatted categories:', formattedCategories); // Debug log
            setCategories(formattedCategories);
          }
        }
      } catch (error) {
        console.error('Error loading categories:', error);
      } finally {
        setIsLoadingCategories(false);
      }
    };

    loadCategories();
  }, []);

  // Handle category selection (only one can be selected)
  const handleCategorySelect = (item: {
    categoryId: string;
    categoryName: string;
  }) => {
    setSelectedCategory(item);
    setCategoryName(item.categoryName);
    setExpenseData(prev => ({
      ...prev,
      expenseCategoryName: item.categoryName,
    }));
  };

  // Handle adding a new category
  // const handleAddCategory = async () => {
  //   if (newCategory.trim() === '') {
  //     Toast.show({
  //       type: 'error',
  //       text1: 'Category name cannot be empty',
  //       position: 'top',
  //     });
  //     return;
  //   }

  //   try {
  //     setIsAdding(true);
  //     const storedCustomerId = await AsyncStorage.getItem('customerId');

  //     if (!storedCustomerId || !org?.salonId) {
  //       Toast.show({
  //         type: 'error',
  //         text1: 'Missing required data',
  //         text2: 'Please ensure you are properly logged in',
  //         position: 'top',
  //       });
  //       return;
  //     }

  //     const categoryData = {
  //       customerId: storedCustomerId,
  //       salonId: org.salonId, // Use salonId from context
  //       categoryName: newCategory.trim(),
  //       categoryStatus: 'active',
  //     };

  //     console.log('Creating category with data:', categoryData);

  //     const response = await createExpenseCategory(categoryData);

  //     if (response?.data) {
  //       // Add the new category to the local state
  //       const newCategoryObj = {
  //         categoryId: response.data.categoryId,
  //         categoryName: newCategory.trim(),
  //       };

  //       setCategories(prev => [...prev, newCategoryObj]);
  //       setNewCategory('');
  //       setShowAddCategoryModal(false);

  //       Toast.show({
  //         type: 'success',
  //         text1: 'Category added successfully',
  //         position: 'top',
  //       });
  //     }
  //   } catch (error: any) {
  //     console.error('Category creation error:', error);
  //     Toast.show({
  //       type: 'error',
  //       text1: 'Failed to create category',
  //       text2: error?.message || 'Please try again',
  //       position: 'top',
  //     });
  //   } finally {
  //     setIsAdding(false);
  //   }
  // };

  const resetCategoryModal = () => {
    setNewCategory('');
    setCategoryError('');
  };
  const handleAddCategory = async () => {
    if (newCategory.trim() === '') {
      setCategoryError('This field is required');
      return;
    }

    try {
      setCategoryError(''); // Clear error when attempting to add
      setIsAdding(true);
      const storedCustomerId = await AsyncStorage.getItem('customerId');

      if (!storedCustomerId || !org?.salonId) {
        // Toast.show({
        //   type: 'error',
        //   text1: 'Missing required data',
        //   text2: 'Please ensure you are properly logged in',
        //   position: 'top',
        // });
        return;
      }

      // Prepare category data
      const categoryData = {
        customerId: storedCustomerId,
        salonId: org.salonId,
        expenseCategoryName: newCategory.trim(), // Changed from categoryName to expenseCategoryName
        expenseCategoryStatus: 'active'  // Changed from categoryStatus to expenseCategoryStatus
      };

      console.log('Creating category with data:', categoryData);

      const response = await createExpenseCategory(categoryData);
      console.log('Category creation response:', response?.data); // Add this log


      if (response?.data) {
        // Add the new category to the local state
        const newCategoryObj = {
          categoryId: response.data.data.categoryId ,
          categoryName: newCategory.trim()
        };
        console.log('New category object:', newCategoryObj); // Add this log

        setCategories(prev => [...prev, newCategoryObj]);
        setSelectedCategory(newCategoryObj);

        // Important: Set this category as the selected category
        setSelectedCategory(newCategoryObj);

        // Select the newly created category
        handleCategorySelect(newCategoryObj);

        // Update expense data with the new category
        setExpenseData(prev => ({
          ...prev,
          expenseCategoryName: newCategoryObj.categoryName,
          categoryId: newCategoryObj.categoryId
        }));

        setNewCategory('');
        resetCategoryModal();
        setShowAddCategoryModal(false);

        Toast.show({
          type: 'success',
          text1: 'Category added successfully',
          position: 'top',
        });
      }
    } catch (error: any) {
      console.error('Category creation error:', error);
      // Toast.show({
      // //   type: 'error',
      // //   text1: 'Failed to create category',
      // //   text2: error?.response?.data?.message || 'Please try again',
      // //   position: 'top',
      // // });
    } finally {
      setIsAdding(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      console.log('Not fetching data:');

      if (customerId && idSalon) {
        console.log('fetching data:');
        setLoading(true); // Start loading before fetching

        getList(customerId, idSalon, expenseCreatedDate, expenseCategoryName)
          .catch(error => console.log('Error fetching expense list:', error))
          .finally(() => setLoading(false)); // Stop loading after fetching
      }
    }, [
      customerId,
      idSalon,
      expenseData.expenseCategoryName,
      expenseData.expenseCreatedDate,
    ]),
  );

  useFocusEffect(
    React.useCallback(() => {
      if (customerId && idSalon) {
        setLoading(true); // Start loading before fetching

        getList(customerId, idSalon, expenseCategoryName, expenseCreatedDate)
          .catch(error => console.log('Error fetching expense list:', error))
          .finally(() => setLoading(false)); // Stop loading after fetching
      }
    }, [customerId, idSalon, expenseCategoryName, expenseCreatedDate]),
  );

  // const getList = async (
  //   customerId: any,
  //   idSalon: any,
  //   expenseReceipt: string,
  //   expensePaidBy: string,
  // ) => {
  //   try {
  //     setLoading(true);

  //     const response = await getAllExpensesList(customerId, idSalon);

  //     if (response?.data?.length > 0) {
  //       // Filter and sort expenses similar to employee list
  //       const sortedExpenses = response.data
  //         .filter((expense: any) => expense.expenseStatus !== 'delete')
  //         // .sort((a: any, b: any) => {
  //         //   return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  //         // });
  //         .sort((a: any, b: any) => {
  //           // Convert DD/MM/YYYY to Date objects for proper sorting
  //           const [dayA, monthA, yearA] = a.expenseCreatedDate.split('/');
  //           const [dayB, monthB, yearB] = b.expenseCreatedDate.split('/');
  //           const dateA = new Date(yearA, monthA - 1, dayA);
  //           const dateB = new Date(yearB, monthB - 1, dayB);
  //           return dateB.getTime() - dateA.getTime();
  //         });
  //         console.log('Sorted expenses:', sortedExpenses); // Add this log

  //       setAllList(sortedExpenses);
  //       setExpenseList(sortedExpenses);
  //       setFilteredAllExpenseList(sortedExpenses);
  //     } else {
  //       setAllList([]);
  //       setExpenseList([]);
  //       setFilteredAllExpenseList([]);
  //     }
  //   } catch (error: any) {
  //     console.error('Error fetching expense list:', error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };
  
  // In the getList function, add a filter for active expenses
  const getList = async (customerId: string, salonId: string, expenseReceipt: string, expensePaidBy: string) => {
    try {
      const response = await getAllExpensesList(customerId, salonId);
      if (response?.data) {
        // Filter out deleted expenses (where expenseStatus is not 'deleted')
        const activeExpenses = response.data.filter((expense: any) => 
          // expense.expenseStatus !== 'deleted' && expense.expenseStatus !== 'inactive'
        expense.expenseStatus === 'active'
        );

        // Sort expenses by date
        const sortedExpenses = activeExpenses.sort((a: any, b: any) => {
          const [dayA, monthA, yearA] = a.expenseCreatedDate.split('/');
          const [dayB, monthB, yearB] = b.expenseCreatedDate.split('/');

          const dateA = new Date(`${yearA}-${monthA}-${dayA}`);
          const dateB = new Date(`${yearB}-${monthB}-${dayB}`);
          return dateB.getTime() - dateA.getTime();
        });

        setExpenseList(sortedExpenses);
        setAllList(sortedExpenses);
        setFilteredAllExpenseList(sortedExpenses);
      }
    } catch (error) {
      console.error('Error fetching expenses:', error);
    } finally {
      setLoading(false);
    }
  };  

  // Optimize the expense list rendering
  {
    expenseList.map((expense: any, index: any) => (
      <View key={expense.expenseId || index} style={styles.expenseItemStyle}>
        <TouchableOpacity
          onPress={() => navigation.navigate('SingleExpense', { expense })}
        >
          <View style={styles.list}>
            <View style={styles.underFlex}>
              <View style={{
                marginLeft: responsiveWidth(1),
                flexDirection: 'column',
              }}>
                <Text numberOfLines={1} style={styles.expenseNameStyle}>
                  {expense.expenseName}
                </Text>
                <Text style={styles.expenseDateStyle}>
                  {expense.expenseCreatedDate}
                </Text>
              </View>
            </View>

            <View style={styles.outerFlex}>
              <Text style={styles.expenseAmountStyle}>
                ₹{expense.expenseAmount}
              </Text>
              <Image
                source={require('../../assets/Icons/arrowright.png')}
                style={{
                  height: responsiveHeight(3),
                  width: responsiveWidth(6),
                  marginRight: 4,
                }}
              />
            </View>
          </View>
        </TouchableOpacity>
      </View>
    ))
  }

  // useFocusEffect(
  //   React.useCallback(() => {
  //     const loadExpenses = async () => {
  //       const customerId = await AsyncStorage.getItem('customerId');
  //       const salonId = await AsyncStorage.getItem('salonId');
  //       if (customerId && salonId) {
  //         setLoading(true);
  //         await getList(customerId, salonId, '', '');
  //         setLoading(false);
  //       }
  //     };

  //     loadExpenses();
  //   }, [customerId, idSalon]), // Ensure dependency list contains these values
  // );

  useFocusEffect(
    React.useCallback(() => {
      let isActive = true;

      const loadExpenses = async () => {
        const storedCustomerId = await AsyncStorage.getItem('customerId');
        const storedSalonId = await AsyncStorage.getItem('salonId');

        if (storedCustomerId && storedSalonId && isActive) {
          getList(storedCustomerId, storedSalonId, '', '');
        }
      };

      loadExpenses();

      return () => {
        isActive = false;
      };
    }, []), // Empty dependency array since we handle updates elsewhere
  );

  const toogle = () => {
    setAddModalVisible(!addModalVisible);
    setExpenseData({
      customerId: customerId,
      salonId: idSalon,
      expenseName: '',
      expenseCategoryName: categoryName,
      expenseAmount: '',
      expenseReceipt: '',
      expenseDescription: '',
      // expenseCreatedDate: new Date().toISOString().split('T')[0],
      expenseCreatedDate: formatDate(new Date().toISOString().split('T')[0]),
      paymentStatus: '',
      paymentMode: '',
      expensePaidBy: 'Self', // Added missing field
    });
    setValidationErrors({
      customerId: customerId,
      salonId: idSalon,
      expenseName: '',
      expenseCategoryName: categoryName,
      expenseAmount: '',
      expenseReceipt: '',
      expenseDescription: '',
      expenseCreatedDate: '',
      paymentStatus: '',
      paymentMode: '',
      expensePaidBy: '',
    });
  };

  // const handleSubmit = async () => {
  //   try {
  //     setIsAdding(true);
          
  //     setValidationErrors({}); // Reset errors before validation

  //     if (!selectedCategory) {
  //       setCategoryError('This field is required');
  //       return;
  //   }
    
  //     const storedCustomerId = await AsyncStorage.getItem('customerId');
  //     const storedSalonId = org?.salonId;

  //     console.log('Customer ID:', storedCustomerId);
  //     console.log('Salon ID:', storedSalonId);

  //     if (!storedCustomerId || !storedSalonId) {
  //       //   type: 'error',
  //       //   text1: 'Missing required data',
  //       //   text2: 'Please ensure you are logged in with a valid salon',
  //       //   position: 'top',
  //       // });
  //       return;
  //     }
  //     const createdExpenseData = {
  //       ...expenseData,
  //       customerId: storedCustomerId,
  //       salonId: storedSalonId,
  //       expenseReceipt: receiptBase64 || '',
  //       expensePaidBy: expenseData.expensePaidBy?.trim() || 'Self',
  //       expenseCategoryId: selectedCategory?.categoryId || '',
  //       expenseCategoryName: selectedCategory?.categoryName || 'Miscellaneous',
  //       categoryId: selectedCategory?.categoryId || '', // Include both formats
  //       categoryName: selectedCategory?.categoryName || '', // Include both formats
  //       expenseStatus: 'active', // Set the status to 'active'
  //       paymentStatus: expenseData.paymentStatus?.toLowerCase() || null,
  //       // Only include paymentMode if status is 'paid'
  //       paymentMode: expenseData.paymentStatus?.toLowerCase() === 'paid' ? expenseData.paymentMode : '',
  //     };

  //     console.log('Expense Data Before Validation:', createdExpenseData);

  //     if (!createdExpenseData.customerId || !createdExpenseData.salonId) {
  //       throw new Error('Customer ID or Salon ID is missing.');
  //     }

  //     // Validate form data
  //     // await ExpenseFormSchema.validate(expenseData, { abortEarly: false });
  //     await ExpenseFormSchema.validate(createdExpenseData, { abortEarly: false });

  //     // Create Expense
  //     const response = await CreateExpenses(createdExpenseData);
  //     console.log('Create Expense API Response:', response); // Log the response

  //     toggleModal();
  //     setExpenseData({
  //       customerId: createdExpenseData.customerId,
  //       salonId: createdExpenseData.salonId,
  //       expenseName: '',
  //       expenseCategoryName: '',
  //       expenseAmount: '',
  //       expenseReceipt: '',
  //       expenseDescription: '',
  //       expenseCreatedDate: formatDate(new Date().toISOString().split('T')[0]),
  //       paymentStatus: '',
  //       paymentMode: '',
  //       expensePaidBy: 'Self',
  //     });

  //     if (response?.data) {
  //       const newExpense = {
  //         ...response.data,
  //         expenseStatus: 'active',
  //         expenseCreatedDate: expenseData.expenseCreatedDate,
  //         expenseName: createdExpenseData.expenseName,
  //         expenseAmount: createdExpenseData.expenseAmount,
  //         expenseCategoryName: createdExpenseData.expenseCategoryName,
  //       };

  //       // Update lists optimistically
  //       setExpenseList(prevList => {
  //         const updatedList = [newExpense, ...prevList];
  //         // Sort the list to maintain consistency
  //         return updatedList.sort((a, b) => {
  //           const [dayA, monthA, yearA] = a.expenseCreatedDate.split('/');
  //           const [dayB, monthB, yearB] = b.expenseCreatedDate.split('/');

  //           const dateA = new Date(`${yearA}-${monthA}-${dayA}`);
  //           const dateB = new Date(`${yearB}-${monthB}-${dayB}`);
  //           return dateB.getTime() - dateA.getTime();
  //         });
  //       });
  //       setAllList(prevList => [newExpense, ...prevList]);

  //       toggleModal();

  //       Toast.show({
  //         text1: 'Expense created successfully',
  //         text1Style: { fontSize: 16 },
  //         type: 'success',
  //         position: 'top',
  //         visibilityTime: 5000,
  //       });

  //       // Refresh the list after a short delay to ensure server sync
  //       getList(storedCustomerId, storedSalonId, '', '').catch(error =>
  //         console.log('Background refresh error:', error)
  //       );
  //     }

  //     // Add the new expense to the expense list immediately
  //     setExpenseList(prevList => [...prevList, createdExpenseData]);

  //     if (!createdExpenseData.customerId || !createdExpenseData.salonId) {
  //       throw new Error('Customer ID or Salon ID is missing.');
  //     }


  //     // Fetch the updated expense list
  //     setLoading(true);
  //     await getList(
  //       createdExpenseData.customerId,
  //       createdExpenseData.salonId,
  //       createdExpenseData.expenseReceipt,
  //       createdExpenseData.expensePaidBy,
  //     );
  //   } catch (error) {
  //     if (error instanceof yup.ValidationError) {
  //       const errors: any = {};
  //       error.inner.forEach((e: any) => {
  //         console.log(
  //           `Validation error in field: ${e.path}, Message: ${e.message}`,
  //         );
  //         errors[e.path] = e.message;
  //       });
  //       setValidationErrors(errors);

  //       //Snackbar removed

  //       // Toast.show({
  //       //   text1: 'Form Validation Error',
  //       //   text2: 'Please correct the fields',
  //       //   text1Style: {fontSize: 18, color: 'red'},
  //       //   text2Style: {fontSize: 11, color: 'red'},
  //       //   type: 'error',
  //       //   position: 'top',
  //       //   visibilityTime: 5000,
  //       // });
  //     } else {
  //       console.error('Error:', error);
  //     }
  //   } finally {
  //     setIsAdding(false);
  //   }
  // };

  const handleSubmit = async () => {
    try {
      // if (!selectedCategory) {
      //   setValidationErrors(prev => ({
      //     ...prev,
      //     expenseCategoryName: 'This field is required'
      //   }));
      //   return; // Stop the submission
      // }
      
      setIsAdding(true);
      setValidationErrors({}); // Reset errors before validation
      const errors: any = {};

      if (!selectedCategory?.categoryId) {
        errors.expenseCategoryName = 'Please select a category';
      }


      const storedCustomerId = await AsyncStorage.getItem('customerId');
      const storedSalonId = org?.salonId;

      console.log('Customer ID:', storedCustomerId);
      console.log('Salon ID:', storedSalonId);

      if (!storedCustomerId || !storedSalonId) {
        // Toast.show({
        //   type: 'error',
        //   text1: 'Missing required data',
        //   text2: 'Please ensure you are logged in with a valid salon',
        //   position: 'top',
        // });
        return;
      }

      // const createdExpenseData = {
      //   ...expenseData,
      //   customerId: customerId || (await AsyncStorage.getItem('customerId')),
      //   salonId: idSalon || (await AsyncStorage.getItem('salonId')),
      //   expenseReceipt: receiptBase64 || '',
      //   expenseCategoryName: categoryName?.trim() || 'Miscellaneous',
      //   expensePaidBy: expenseData.expensePaidBy?.trim() || 'Self',
      // };

      // Include category information in the expense data
      const createdExpenseData = {
        ...expenseData,
        customerId: storedCustomerId,
        salonId: storedSalonId,
        expenseReceipt: receiptBase64 || '',
        expensePaidBy: expenseData.expensePaidBy?.trim() || 'Self',
        expenseCategoryId: selectedCategory?.categoryId || '',
        expenseCategoryName: selectedCategory?.categoryName || 'Miscellaneous',
        categoryId: selectedCategory?.categoryId || '', // Include both formats
        categoryName: selectedCategory?.categoryName || '', // Include both formats
        expenseStatus: 'active', // Set the status to 'active'
        paymentStatus: expenseData.paymentStatus?.toLowerCase() || null,
        // Only include paymentMode if status is 'paid'
        paymentMode: expenseData.paymentStatus?.toLowerCase() === 'paid' ? expenseData.paymentMode : '',
      };

      console.log('Expense Data Before Validation:', createdExpenseData);

      if (!createdExpenseData.customerId || !createdExpenseData.salonId) {
        throw new Error('Customer ID or Salon ID is missing.');
      }

      // Validate form data
      // await ExpenseFormSchema.validate(expenseData, { abortEarly: false });
      await ExpenseFormSchema.validate(createdExpenseData, { abortEarly: false });

      // Create Expense
      const response = await CreateExpenses(createdExpenseData);
      console.log('Create Expense API Response:', response); // Log the response

      toggleModal();
      setExpenseData({
        customerId: createdExpenseData.customerId,
        salonId: createdExpenseData.salonId,
        expenseName: '',
        expenseCategoryName: '',
        expenseAmount: '',
        expenseReceipt: '',
        expenseDescription: '',
        expenseCreatedDate: formatDate(new Date().toISOString().split('T')[0]),
        paymentStatus: '',
        paymentMode: '',
        expensePaidBy: 'Self',
      });

      if (response?.data) {
        const newExpense = {
          ...response.data,
          expenseStatus: 'active',
          expenseCreatedDate: expenseData.expenseCreatedDate,
          expenseName: createdExpenseData.expenseName,
          expenseAmount: createdExpenseData.expenseAmount,
          expenseCategoryName: createdExpenseData.expenseCategoryName,
        };

        // Update lists optimistically
        setExpenseList(prevList => {
          const updatedList = [newExpense, ...prevList];
          // Sort the list to maintain consistency
          return updatedList.sort((a, b) => {
            const [dayA, monthA, yearA] = a.expenseCreatedDate.split('/');
            const [dayB, monthB, yearB] = b.expenseCreatedDate.split('/');

            const dateA = new Date(`${yearA}-${monthA}-${dayA}`);
            const dateB = new Date(`${yearB}-${monthB}-${dayB}`);
            return dateB.getTime() - dateA.getTime();
          });
        });
        setAllList(prevList => [newExpense, ...prevList]);

        toggleModal();

        Toast.show({
          text1: 'Expense created successfully',
          text1Style: { fontSize: 16 },
          type: 'success',
          position: 'top',
          visibilityTime: 5000,
        });

        // Refresh the list after a short delay to ensure server sync
        getList(storedCustomerId, storedSalonId, '', '').catch(error =>
          console.log('Background refresh error:', error)
        );
      }

      // Add the new expense to the expense list immediately
      setExpenseList(prevList => [...prevList, createdExpenseData]);

      if (!createdExpenseData.customerId || !createdExpenseData.salonId) {
        throw new Error('Customer ID or Salon ID is missing.');
      }


      // Fetch the updated expense list
      setLoading(true);
      await getList(
        createdExpenseData.customerId,
        createdExpenseData.salonId,
        createdExpenseData.expenseReceipt,
        createdExpenseData.expensePaidBy,
      );
    } catch (error) {
      if (error instanceof yup.ValidationError) {
        const errors: any = {};
        error.inner.forEach((e: any) => {
          console.log(
            `Validation error in field: ${e.path}, Message: ${e.message}`,
          );
          errors[e.path] = e.message;
        });
        setValidationErrors(errors);

        //Snackbar removed

        // Toast.show({
        //   text1: 'Form Validation Error',
        //   text2: 'Please correct the fields',
        //   text1Style: {fontSize: 18, color: 'red'},
        //   text2Style: {fontSize: 11, color: 'red'},
        //   type: 'error',
        //   position: 'top',
        //   visibilityTime: 5000,
        // });
      } else {
        console.error('Error:', error);
      }
    } finally {
      setIsAdding(false);
    }
  };

  const handleSearch = (text: string) => {
    setSearchText(text);
    if (!text.trim()) {
      setExpenseList(allList);
      return;
    }

    const searchLower = text.toLowerCase();
    const searchNumber = text.replace(/[₹,\s]/g, ''); // Remove ₹, commas, spaces

    const filtered = allList.filter((expense: any) => {
      const expenseAmountStr = String(expense.expenseAmount).replace(/[₹,\s]/g, '');

      return (
        expense.expenseName?.toLowerCase().includes(searchLower) ||
        expenseAmountStr.includes(searchNumber) ||  // More flexible number search
        expense.expenseCategoryName?.toLowerCase().includes(searchLower) ||
        expense.expenseCategoryName?.toLowerCase().includes(searchLower)
      );
    });

    setExpenseList(filtered);
  };


  const debouncedHandleSubmit = debounce(handleSubmit, 1000);

  // const toggleModal = () => {
  //   setExpenseVisible(!isExpenseVisible);
  //   setExpenseData({
  //     customerId: customerId,
  //     salonId: idSalon,
  //     expenseName: '',
  //     expenseCategoryName: '',
  //     expenseAmount: '',
  //     expenseReceipt: '',
  //     expenseDescription: '',
  //     // expenseCreatedDate: new Date().toISOString().split('T')[0],
  //     expenseCreatedDate: formatDate(new Date().toISOString().split('T')[0]),
  //     paymentStatus: '',
  //     paymentMode: '',
  //     expensePaidBy: 'Self', // Reset default payer
  //   });
  // };
  const toggleModal = () => {
    setExpenseVisible(!isExpenseVisible);
    // Reset all form data
    setExpenseData({
      customerId: customerId,
      salonId: idSalon,
      expenseName: '',
      expenseCategoryName: '',
      expenseAmount: '',
      expenseReceipt: '',
      expenseDescription: '',
      expenseCreatedDate: '',
      paymentStatus: '',
      paymentMode: '',
      expensePaidBy: 'Self',
    });
    // Reset additional states
    setReceiptPreview(null);
    setReceiptBase64(null);
    // setExpenseCreatedDate(formatDate(new Date().toISOString().split('T')[0]));
    setExpenseCreatedDate('');
    setSelectedCategory(null);
    setValidationErrors({});
  };
  // Replace the existing handleImageUpload function with this implementation
  const handleImageUpload = async () => {
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        includeBase64: true,
        maxHeight: 1024,
        maxWidth: 1024,
        quality: 0.7,
      });

      if (result.didCancel) {
        return;
      }

      if (result.errorMessage) {
        // Toast.show({
        //   type: 'error',
        //   text1: 'Error selecting image',
        //   text2: result.errorMessage,
        //   position: 'top',
        // });
        return;
      }

      if (result.assets && result.assets[0]) {
        const selectedImage = result.assets[0];

        // Set preview image
        setReceiptPreview(selectedImage.uri || '');

        // Set base64 data for API
        setReceiptBase64(selectedImage.base64 || '');

        // Update expense data with both base64 and file name
        setExpenseData(prev => ({
          ...prev,
          expenseReceipt: selectedImage.base64 || '',
          receiptFileName: selectedImage.fileName || 'receipt_image'
        }));
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      Toast.show({
        type: 'error',
        text1: 'Error uploading image',
        position: 'top',
      });
    }
  };

  // Add this useFocusEffect
  useFocusEffect(
    React.useCallback(() => {
      // Reset search text when screen comes into focus
      setSearchText('');
      // Also reset expense list to show all expenses
      if (allList.length > 0) {
        setExpenseList(allList);
      }
    }, [allList])
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#E194D3', '#273186']}
        start={{x: 0.65, y: 0.95}}
        end={{x: 0.41, y: 0.01}}
        locations={[0, 1]}
        style={styles.headerGradient}
      >
        <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.menuButton}>
            <MaterialIcons name="menu" size={28} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Expense</Text>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.searchContainer}>
        <Image
          source={require('../../assets/Icons/search.png')}
          style={styles.searchIcon}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name or category"
          value={searchText}
          onChangeText={handleSearch}
          placeholderTextColor="#7A92A5"
        />
      </View>

      <View>
        {/* Search Input */}
        <View>
          {/* Date filter section */}
          <View style={styles.dateRangeContainer}>
            <TouchableOpacity
              style={styles.dateInput}
              onPress={() => setShowStartPicker(true)}
            >
              <Text style={[styles.dateInputLabel, !datesSelected && styles.placeholderText]}>
                {datesSelected ? moment(startDate).format('DD/MM/YYYY') : 'Start date'}
              </Text>
              {/* <Image
                source={require('../../assets/Icons/inputfieldCalendar.png')}
                style={styles.calendarIcon}
              /> */}
               <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      {startDate && datesSelected && (
        <TouchableOpacity
          onPress={(e) => {
            e.stopPropagation();
            clearStartDate();
          }}
          style={{ padding: 5, marginRight: 5 }}
        >
          <MaterialIcons name="close" size={18} color="#666" />
        </TouchableOpacity>
      )}
       <Image
                source={require('../../assets/Icons/inputfieldCalendar.png')}
                style={styles.calendarIcon}
              /> 
    </View>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.dateInput}
              onPress={() => setShowEndPicker(true)}
            >
              <Text style={[styles.dateInputLabel, !datesSelected && styles.placeholderText]}>
                {datesSelected ? moment(endDate).format('DD/MM/YYYY') : 'End date'}
              </Text>
              {/* <Image
                source={require('../../assets/Icons/inputfieldCalendar.png')}
                style={styles.calendarIcon}
              /> */}
               <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      {endDate && datesSelected && (
        <TouchableOpacity
          onPress={(e) => {
            e.stopPropagation();
            clearEndDate();
          }}
          style={{ padding: 5, marginRight: 5 }}
        >
          <MaterialIcons name="close" size={18} color="#666" />
        </TouchableOpacity>
      )}
      <Image
                source={require('../../assets/Icons/inputfieldCalendar.png')}
                style={styles.calendarIcon}
              /> 
    </View>
            </TouchableOpacity>
          </View>

          {showStartPicker && (
            <DateTimePicker
              value={startDate}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event, selectedDate) => {
                setShowStartPicker(false);
                if (selectedDate) {
                  setStartDate(selectedDate);
                  setDatesSelected(true);
                }
              }}
            />
          )}
          {showEndPicker && (
            <DateTimePicker
              value={endDate}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event, selectedDate) => {
                setShowEndPicker(false);
                if (selectedDate) {
                  setEndDate(selectedDate);
                  setDatesSelected(true);
                }
              }}
            />
          )}

          {/* Expense list */}
          {isExpenseListVisible && 
          (
            <View
              style={{
                // flex: 1,
                marginBottom: responsiveHeight(-15),
                height: responsiveHeight(70), // Adjust height to fit the screen
              }}>

              {isLoading ? (
                // ✅ Show loading spinner
                <View
                  style={{
                    marginBottom: 60,
                    justifyContent: 'center',
                    alignItems: 'center',
                    height: responsiveHeight(70),
                  }}>
                  <ActivityIndicator size="large" color="#8A2BE2" />
                  <Text
                    style={{
                      color: '#8A2BE2',
                      fontSize: 15,
                      fontWeight: '500',
                      marginTop: 5,
                    }}>
                    Loading Expenses...
                  </Text>
                </View>
              ) : expenseList.length === 0 ? (
                <View
                  style={{
                    justifyContent: 'center',
                    alignItems: 'center',
                    top: responsiveHeight(20),
                  }}>
                  <Image
                    source={require('../../assets/Images/MaskGroup.png')}
                    style={{
                      height: responsiveHeight(20),
                      width: responsiveWidth(43),
                    }}
                  />
                  <Text
                    style={{
                      color: '#000',
                      fontSize: 15,
                      fontWeight: '500',
                    }}>
                    {datesSelected ? 'No expenses found for selected dates' : 'No Expenses added yet'}
                  </Text>
                  <Text
                    style={{
                      color: 'grey',
                      top: 4,
                      textAlign: 'center',
                    }}>
                    {datesSelected
                      ? 'No expenses found between selected dates.\nTry a different date range!'
                      : "Looks like you haven't added any expenses yet.\nTap '+' to add an expense!"}
                  </Text>
                </View>
              ) : filteredExpenseList.length === 0 ? (
                <View style={styles.centerContainer}>
                  <Text style={{ color: '#000', fontSize: 15, fontWeight: '500', textAlign: 'center', alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: responsiveHeight(50)
                   }}>
                    No such expense found
                  </Text>
                </View>
              ) : (
                // ✅ Show the list of filtered expenses
                <ScrollView
                style={{flex: 1}}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ marginBottom: responsiveHeight(45), }}>
                  {filteredExpenseList.map((expense: any, index: number) => (
                    <TouchableOpacity
                      key={index}
                      style={styles.expenseCard}
                      onPress={() => navigation.navigate('SingleExpense', { expense: expense })}>
                      <View style={styles.expenseCardHeader}>
                        <View style={styles.expenseIconCircle}>
                          <Image
                            source={require('../../assets/Icons/Expence.png')}
                            style={styles.expenseIcon}
                          />
                        </View>
                        <View style={styles.expenseInfo}>
                          <Text style={styles.expenseName}>
                            {expense.expenseName.charAt(0).toUpperCase() + expense.expenseName.slice(1)}
                          </Text>
                          <Text style={styles.expenseDate}>
                            {expense.expenseCreatedDate}
                          </Text>
                        </View>
                        <View style={styles.expenseAmountContainer}>
                          <Text style={styles.expenseAmount}>
                            {formatIndianCurrency(expense.expenseAmount)}
                          </Text>
                          <MaterialIcons name="chevron-right" size={24} color="#666" />
                        </View>
                      </View>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}

            </View>
          )}


          {isExpenseVisible ? null : (
            <Modal isVisible={addModalVisible}
            animationIn="slideInUp"
        animationOut="slideOutDown"
              useNativeDriver={true}
              hideModalContentWhileAnimating={true}
              animationInTiming={300}
              animationOutTiming={300}
              style={{
                margin: 0,
                marginHorizontal: responsiveWidth(4),
                justifyContent: 'flex-end',
                height: responsiveHeight(80)
              }}>
              <KeyboardAvoidingView behavior="padding"
            keyboardVerticalOffset={0}
            style={{ maxHeight: '99%' }}>
              <View style={{ borderRadius: 24, overflow: 'hidden', marginHorizontal: 10 }}>
                {/* Gradient Header */}
                <LinearGradient
                  colors={['#273186', '#E194D3']}
                  start={{ x: 0.1, y: 0.1 }}
                  end={{ x: 1, y: 0.5 }}
                  style={{
                    borderTopLeftRadius: 24,
                    borderTopRightRadius: 24,
                    paddingVertical: 24,
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ color: '#fff', fontWeight: '700', fontSize: 22, textAlign: 'center' }}>Add Expense</Text>
                </LinearGradient>
                
                <View style={{
                backgroundColor: '#fff',
                borderBottomLeftRadius: responsiveWidth(5),
                borderBottomRightRadius: responsiveWidth(5),
                paddingTop: responsiveHeight(2),
                paddingBottom: 0,
                shadowColor: '#000',
                shadowOpacity: 0.08,
                shadowRadius: 8,
                elevation: 5,
                height: responsiveHeight(80),
              }}>
                <ScrollView
                contentContainerStyle={{
                  paddingHorizontal: responsiveWidth(5), // Restore modal padding
                  paddingBottom: responsiveHeight(15),
                  flexGrow: 1,
                }}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                    {/* Add Category */}
                    <View>
                      {/* Expense Category Dropdown */}
                      <View style={styles.rowContainer}>
                        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
                          <Dropdown
                            style={[
                              {
                                backgroundColor: '#F5F5F8',
                                borderRadius: 12,
                                paddingHorizontal: 16,
                                height: 48,
                                marginBottom: responsiveHeight(1),
                                fontSize: 16,
                                borderWidth: 0,
                                color: '#222',
                                borderColor: validationErrors.expenseCategoryName ? 'red' : 'transparent',
                                flex: 1,
                              }
                            ]}
                            itemTextStyle={{ color: '#222', fontSize: 16 }}
                            placeholderStyle={[
                              { fontSize: 16, marginLeft: 0 },
                              { color: '#888' }
                            ]}
                            selectedTextStyle={{ color: '#222', fontSize: 16, marginLeft: 0 }}
                            // data={categories}
                            data={categories.length > 0 
                              ? categories
                              : [{ categoryId: 'no-categories', categoryName: 'No categories found' }]
                            }
                            maxHeight={300}
                            labelField="categoryName"
                            valueField="categoryId"
                            // placeholder={
                            //   isLoadingCategories
                            //     ? 'Loading categories...'
                            //     : 'Select category'
                            // }
                            placeholder="Select category"
                            search
                            searchPlaceholder='Search category'
                            value={selectedCategory?.categoryId}
                            onFocus={() => setShowDropdown(true)}
                            onBlur={() => setShowDropdown(false)}
                            onChange={handleCategorySelect}
                            disable={isLoadingCategories}
                            iconStyle={{
                              tintColor: '#8A2BE2',
                              marginRight: responsiveWidth(5),
                            }}
                            containerStyle={{
                              borderRadius: 10,
                              backgroundColor: '#FFFFFF',
                              marginTop: 2
                            }}
                            activeColor="#F4F6F8"
                            dropdownPosition="bottom"
                            renderItem={(item, selected) => (
                              <View style={{
                                padding: responsiveHeight(1.5),
                                backgroundColor: selected ? '#F4F6F8' : '#FFFFFF'
                              }}>
                                <Text style={{
                                  color: selected ? '#8A2BE2' : 'black',
                                  fontSize: responsiveFontSize(1.5)
                                }}>
                                  {item.categoryName}
                                </Text>
                              </View>
                            )}
                          />

                          {/* Add Category Button */}
                          <TouchableOpacity
                            onPress={() => setShowAddCategoryModal(true)}
                            style={{
                              marginLeft: responsiveWidth(3),
                      height: responsiveHeight(5),
                      width: responsiveHeight(5),
                      borderRadius: responsiveHeight(2.5),
                      overflow: 'hidden',
                      zIndex: 1,
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: responsiveHeight(1),
                            }}>
                            <LinearGradient
                              colors={['#273186', '#E194D3']}
                              start={{ x: 0.1, y: 0.1 }}
                              end={{ x: 1, y: 0.5 }}
                              style={{
                                height: 40,
                                width: 40,
                                borderRadius: 150,
                                justifyContent: 'center',
                                alignItems: 'center',
                              }}>
                              <Text style={{ 
                                color: '#fff', 
                                fontSize: 24,
                                fontWeight: '600',
                                textAlign: 'center',
                              }}>
                                +
                              </Text>
                            </LinearGradient>
                          </TouchableOpacity>
                        </View>
                      </View>
                      {validationErrors.expenseCategoryName && (
                      <Text style={{
                        color: 'red',
                        marginLeft: responsiveWidth(7),
                        // marginTop: 4,
                        marginBottom: responsiveHeight(1),
                        fontSize: responsiveFontSize(1.3),
                      }}>
                        {validationErrors.expenseCategoryName}
                        </Text>
                      )}
                      {categoryError && <Text style={{ color: 'red', marginBottom: responsiveHeight(2), fontSize: 12, }}>{categoryError}</Text>}
                    </View>

                    <TextInput
                      style={[
                        {
                          backgroundColor: '#F5F5F8',
                          borderRadius: 12,
                          paddingHorizontal: 16,
                          height: 48,
                          marginBottom: validationErrors.expenseName ? 8 : 16,
                          fontSize: 16,
                          borderWidth: 0,
                          color: '#222',
                          borderColor: validationErrors.expenseName ? 'red' : 'transparent'
                        }
                      ]}
                      placeholder="Expense name *"
                      placeholderTextColor={'#888'}
                      onChangeText={text => handleInputChange('expenseName', text)}
                      value={expenseData.expenseName}
                      // maxLength={50}
                    />
                    {validationErrors.expenseName && (
                      <Text style={{
                        color: 'red',
                        fontSize: 12,
                        marginBottom: 16,
                        marginLeft: 4
                      }}>
                        {validationErrors.expenseName}
                      </Text>
                    )}

                    <TextInput
                      style={[
                        {
                          backgroundColor: '#F5F5F8',
                          borderRadius: 12,
                          paddingHorizontal: 16,
                          height: 48,
                          marginBottom: validationErrors.expenseAmount ? 8 : 16,
                          fontSize: 16,
                          borderWidth: 0,
                          color: '#222',
                          borderColor: validationErrors.expenseAmount ? 'red' : 'transparent'
                        }
                      ]}
                      placeholder="Expense amount *"
                      keyboardType="numeric"
                      placeholderTextColor={'#888'}
                      onChangeText={text => {
                        const regex = /^\d*\.?\d{0,2}$/;
                        if (regex.test(text) || text === '') {
                          handleInputChange('expenseAmount', text);
                        }
                      }}
                      value={expenseData.expenseAmount}
                    />
                    {validationErrors.expenseAmount && (
                      <Text style={{
                        color: 'red',
                        fontSize: 12,
                        marginBottom: 16,
                        marginLeft: 4
                      }}>
                        {validationErrors.expenseAmount}
                      </Text>
                    )}

                    <TouchableOpacity
                      style={[
                        {
                          backgroundColor: '#F5F5F8',
                          borderRadius: 12,
                          paddingHorizontal: 16,
                          height: 48,
                          marginBottom: validationErrors.expenseCreatedDate ? 8 : 16,
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          borderWidth: 0,
                          borderColor: validationErrors.expenseCreatedDate ? 'red' : 'transparent',
                        }
                      ]}
                      onPress={() => {
                      
                        setShowDatePicker(true);
                        setValidationErrors(prev => ({
                          ...prev,
                          expenseCreatedDate: ''
                        }));

                      }}>
                      <Text style={{ 
                        color: expenseData.expenseCreatedDate ? '#222' : '#888', 
                        fontSize: 16 
                      }}>
                        {expenseData.expenseCreatedDate || 'Expense created date *'}
                      </Text>
                      <Image
                        source={require('../../assets/Icons/inputfieldCalendar.png')}
                        style={{ width: 20, height: 20, opacity: 0.5 }}
                      />
                    </TouchableOpacity>
                    {validationErrors.expenseCreatedDate && (
                      <Text style={{
                        color: 'red',
                        fontSize: 12,
                        marginBottom: 16,
                        marginLeft: 4
                      }}>
                        {validationErrors.expenseCreatedDate}
                      </Text>
                    )}

                    <Dropdown
                      style={[
                        {
                          backgroundColor: '#F5F5F8',
                          borderRadius: 12,
                          paddingHorizontal: 16,
                          height: 48,
                          marginBottom: 16,
                          fontSize: 16,
                          borderWidth: 0,
                          color: '#222'
                        }
                      ]}
                      itemTextStyle={{ color: '#222', fontSize: 16 }}
                      placeholderStyle={{ color: '#888', fontSize: 16, marginLeft: 0 }}
                      selectedTextStyle={{ color: '#222', fontSize: 16, marginLeft: 0 }}
                      data={PaymentStatus}
                      labelField="label"
                      valueField="value"
                      placeholder="Payment status"
                      value={expenseData.paymentStatus}
                      onChange={item => {
                        handleInputChange('paymentStatus', item.value);
                      }}
                      iconStyle={{
                        tintColor: '#8A2BE2',
                        marginRight: responsiveWidth(5),
                      }}
                      containerStyle={{
                        borderRadius: 10,
                        backgroundColor: '#FFFFFF',
                        marginTop: 2
                      }}
                      activeColor="#F4F6F8"
                      dropdownPosition="bottom"
                      renderItem={(item, selected) => (
                        <View style={{
                          padding: responsiveHeight(1.5),
                          backgroundColor: selected ? '#F4F6F8' : '#FFFFFF'
                        }}>
                          <Text style={{
                            color: selected ? '#8A2BE2' : 'black',
                            fontSize: responsiveFontSize(1.5)
                          }}>
                            {item.label}
                          </Text>
                        </View>
                      )}
                    />

                    {expenseData.paymentStatus === 'paid' && (
                      <Dropdown
                        style={[
                          {
                            backgroundColor: '#F5F5F8',
                            borderRadius: 12,
                            paddingHorizontal: 16,
                            height: 48,
                            marginBottom: 16,
                            fontSize: 16,
                            borderWidth: 0,
                            color: '#222'
                          }
                        ]}
                        itemTextStyle={{ color: '#222', fontSize: 16 }}
                        placeholderStyle={{ color: '#888', fontSize: 16, marginLeft: 0 }}
                        selectedTextStyle={{ color: '#222', fontSize: 16, marginLeft: 0 }}
                        data={PaymentModeData}
                        labelField="label"
                        valueField="value"
                        placeholder="Payment mode"
                        value={expenseData.paymentMode}
                        onChange={item => {
                          handleInputChange('paymentMode', item.value);
                        }}
                        iconStyle={{
                          tintColor: '#8A2BE2',
                          marginRight: responsiveWidth(5),
                        }}
                        containerStyle={{
                          borderRadius: 10,
                          backgroundColor: '#FFFFFF',
                          marginTop: 2
                        }}
                        activeColor="#F4F6F8"
                        dropdownPosition="bottom"
                        renderItem={(item, selected) => (
                          <View style={{
                            padding: responsiveHeight(1.5),
                            backgroundColor: selected ? '#F4F6F8' : '#FFFFFF'
                          }}>
                            <Text style={{
                              color: selected ? '#8A2BE2' : 'black',
                              fontSize: responsiveFontSize(1.5)
                            }}>
                              {item.label}
                            </Text>
                          </View>
                        )}
                      />
                    )}

                    <TextInput
                      style={[
                        {
                          backgroundColor: '#F5F5F8',
                          borderRadius: 12,
                          paddingHorizontal: 16,
                          height: 48,
                          marginBottom: 16,
                          fontSize: 16,
                          borderWidth: 0,
                          color: '#222'
                        }
                      ]}
                      placeholder="Description"
                      placeholderTextColor={'#888'}
                      onChangeText={text => handleInputChange('expenseDescription', text)}
                      value={expenseData.expenseDescription}
                    />

                    <TouchableOpacity
                      onPress={handleImageUpload}
                      style={[
                        {
                          flexDirection: 'row',
                          backgroundColor: '#F5F5F8',
                          borderRadius: 12,
                          paddingHorizontal: 16,
                          height: 48,
                          marginBottom: 16,
                          fontSize: 16,
                          borderWidth: 0,
                          color: '#222'
                        }
                      ]}>
                        <Ionicons
                      // name="file-upload" 
                      name="cloud-upload-outline"
                      size={20}
                      color="grey"
                      style={{ marginRight: 10, marginTop: 12, }}
                    />
                      <Text style={{ color: receiptPreview ? '#222' : '#888', fontSize: 16, alignItems: 'center', marginTop: 10, }}>
                        {expenseData.receiptFileName || 'Upload receipt'}
                      </Text>
                    </TouchableOpacity>

                    {receiptPreview && (
                      <View style={{
                        marginBottom: responsiveHeight(2),
                        borderRadius: responsiveWidth(3),
                        overflow: 'hidden',
                      }}>
                         <Image
                      source={{ uri: receiptPreview }}
                      style={{
                        width: '100%',
                        height: responsiveHeight(20),
                        borderRadius: responsiveWidth(3),
                      }}
                      resizeMode="contain"
                    />
                        <TouchableOpacity
                          onPress={() => {
                            setReceiptPreview(null);
                            setReceiptBase64(null);
                            setExpenseData(prev => ({
                              ...prev,
                              expenseReceipt: '',
                              receiptFileName: ''
                            }));
                          }}
                          style={{
                            position: 'absolute',
                            top: responsiveHeight(1),
                            right: responsiveWidth(2),
                            backgroundColor: 'rgba(0,0,0,0.5)',
                            borderRadius: responsiveWidth(2),
                            padding: responsiveWidth(1),
                          }}>
                          <MaterialIcons name="close" size={20} color="#fff" />
                        </TouchableOpacity>
                      </View>
                    )}

                    
                  </ScrollView>
                  <View style={{ flexDirection: 'row', marginTop: 2, marginBottom: 15,
                    marginHorizontal: responsiveWidth(5)
                   }}>
                      <TouchableOpacity
                        style={{
                          flex: 1,
                          height: 48,
                          borderRadius: 12,
                          borderWidth: 1.5,
                          borderColor: '#E8E7E7',
                          justifyContent: 'center',
                          alignItems: 'center',
                          marginRight: 8
                        }}
                        onPress={toggleModal}
                      >
                        <Text style={{ color: '#888282', fontWeight: '700', fontSize: 18 }}>Cancel</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={{
                          flex: 1,
                          height: 48,
                          borderRadius: 12,
                          overflow: 'hidden'
                        }}
                        onPress={() => { debouncedHandleSubmit(); }}
                        disabled={isAdding}
                      >
                        <LinearGradient
                          colors={['#273186', '#E194D3']}
                          start={{ x: 0.1, y: 0.1 }}
                          end={{ x: 1, y: 0.5 }}
                          style={{
                            flex: 1,
                            justifyContent: 'center',
                            alignItems: 'center'
                          }}
                        >
                          <Text style={{ color: '#fff', fontWeight: '700', fontSize: 18 }}>
                            {isAdding ? 'Adding...' : 'Add'}
                          </Text>
                        </LinearGradient>
                      </TouchableOpacity>
                    </View>
                </View>
              </View>
              </KeyboardAvoidingView>
            </Modal>
          )}
        </View>
      </View>


      {/* Add button */}
      <TouchableOpacity onPress={toggleModal} style={styles.AddButton}>
        <LinearGradient
          colors={['#E194D3', '#273186']}
          start={{x: 0.65, y: 0.95}}
          end={{x: 0.41, y: 0.01}}
          locations={[0, 1]}
          style={styles.AddButtonGradient}>
          <View style={styles.AddButtonCircular}>
            <Text style={styles.AddText}>+</Text>
          </View>
        </LinearGradient>
      </TouchableOpacity>

      {/* Add Category Modal */}
      <Modal
        isVisible={showAddCategoryModal}
        useNativeDriver={true}
        hideModalContentWhileAnimating={true}
        animationInTiming={300}
        animationOutTiming={300}
        onBackdropPress={() => {
          setShowAddCategoryModal(false);
          resetCategoryModal();
        }}
      >
        <View style={{ borderRadius: 24, overflow: 'hidden', marginHorizontal: 10 }}>
          {/* Gradient Header */}
          <LinearGradient
            colors={['#273186', '#E194D3']}
            start={{ x: 0.1, y: 0.1 }}
            end={{ x: 1, y: 0.5 }}
            style={{
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              paddingVertical: 24,
              alignItems: 'center',
            }}
          >
            <Text style={{ color: '#fff', fontWeight: '700', fontSize: 22, textAlign: 'center' }}>
              Add Category
            </Text>
          </LinearGradient>

          <View style={{ 
            backgroundColor: '#fff', 
            borderBottomLeftRadius: 24, 
            borderBottomRightRadius: 24, 
            padding: 20,
            shadowColor: '#000',
            shadowOpacity: 0.08,
            shadowRadius: 8,
            elevation: 5 
          }}>
            <TextInput
              style={{
                backgroundColor: '#F5F5F8',
                borderRadius: 12,
                paddingHorizontal: 16,
                height: 48,
                marginBottom: categoryError ? 8 : 16,
                fontSize: 16,
                color: '#222',
                borderWidth: 0,
                borderColor: categoryError ? 'red' : 'transparent',
              }}
              placeholder="Enter category name *"
              placeholderTextColor="#888"
              value={newCategory}
              onChangeText={(text) => {
                setNewCategory(text);
                setCategoryError('');
              }}
            />
            {categoryError && (
              <Text style={{
                color: 'red',
                fontSize: 12,
                marginBottom: 16,
                marginLeft: 4
              }}>
                {categoryError}
              </Text>
            )}

            <View style={{ flexDirection: 'row', marginTop: 24, marginBottom: 8 }}>
              <TouchableOpacity
                style={{
                  flex: 1,
                  height: 48,
                  borderRadius: 12,
                  borderWidth: 1.5,
                  borderColor: '#E8E7E7',
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginRight: 8
                }}
                onPress={() => {
                  setShowAddCategoryModal(false);
                  resetCategoryModal();
                }}
              >
                <Text style={{ color: '#888282', fontWeight: '700', fontSize: 18 }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{
                  flex: 1,
                  height: 48,
                  borderRadius: 12,
                  overflow: 'hidden'
                }}
                onPress={handleAddCategory}
                disabled={isAdding}
              >
                <LinearGradient
                  colors={['#273186', '#E194D3']}
                  start={{ x: 0.1, y: 0.1 }}
                  end={{ x: 1, y: 0.5 }}
                  style={{
                    flex: 1,
                    justifyContent: 'center',
                    alignItems: 'center'
                  }}
                >
                  <Text style={{ color: '#fff', fontWeight: '700', fontSize: 18 }}>
                    {isAdding ? 'Adding...' : 'Add'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Calendar Modal */}
      <Modal
        isVisible={showCalendar}
        useNativeDriver={true}
        hideModalContentWhileAnimating={true}
        animationInTiming={300}
        animationOutTiming={300}
        onBackdropPress={() => setShowCalendar(false)}
      >
        <View style={{ 
          backgroundColor: '#fff', 
          borderRadius: 24, 
          padding: 20,
          marginHorizontal: 10 
        }}>
          <Calendar
            onDayPress={(day) => {
              const formattedDate = `${day.day}/${day.month}/${day.year}`;
              setExpenseData(prev => ({
                ...prev,
                expenseCreatedDate: formattedDate
              }));
              setShowCalendar(false);
            }}
            markedDates={{
              [expenseData.expenseCreatedDate ? 
                `${expenseData.expenseCreatedDate.split('/')[2]}-${expenseData.expenseCreatedDate.split('/')[1]}-${expenseData.expenseCreatedDate.split('/')[0]}` : 
                '']: { selected: true }
            }}
            theme={{
              backgroundColor: '#ffffff',
              calendarBackground: '#ffffff',
              textSectionTitleColor: '#b6c1cd',
              selectedDayBackgroundColor: '#273186',
              selectedDayTextColor: '#ffffff',
              todayTextColor: '#273186',
              dayTextColor: '#2d4150',
              textDisabledColor: '#d9e1e8',
              dotColor: '#273186',
              selectedDotColor: '#ffffff',
              arrowColor: '#273186',
              monthTextColor: '#273186',
              indicatorColor: '#273186',
              textDayFontWeight: '300',
              textMonthFontWeight: 'bold',
              textDayHeaderFontWeight: '300',
              textDayFontSize: 16,
              textMonthFontSize: 16,
              textDayHeaderFontSize: 16
            }}
          />
        </View>
      </Modal>

      {/* Keep the DateTimePicker for native date selection */}
      {showDatePicker && (
        <DateTimePicker
          value={expenseData.expenseCreatedDate ? 
            new Date(
              parseInt(expenseData.expenseCreatedDate.split('/')[2]),
              parseInt(expenseData.expenseCreatedDate.split('/')[1]) - 1,
              parseInt(expenseData.expenseCreatedDate.split('/')[0])
            ) : 
            new Date()
          }
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowDatePicker(false);
            if (selectedDate) {
              const formattedDate = `${selectedDate.getDate()}/${selectedDate.getMonth() + 1}/${selectedDate.getFullYear()}`;
              setExpenseData(prev => ({
                ...prev,
                expenseCreatedDate: formattedDate
              }));
            }
          }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  headerGradient: {
    paddingTop: responsiveHeight(2),
    paddingBottom: responsiveHeight(3),
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuButton: {
    marginLeft: responsiveWidth(4),
    position: 'absolute',
  },
  backButton: {
    marginLeft: responsiveWidth(4),
    position: 'absolute',
    zIndex: 1,
  },
  headerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: responsiveFontSize(2.4),
    fontWeight: 'bold',
    color: '#fff',
  },
  searchContainer: {
    height: responsiveHeight(5.5),
    backgroundColor: '#F5F5F8',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(4),
    marginTop: responsiveHeight(4),
    marginHorizontal: responsiveWidth(8),
    marginBottom: responsiveHeight(1),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  searchIcon: {
    width: 20,
    height: 20,
    tintColor: '#7A92A5',
    marginRight: 10,
    resizeMode: 'contain',
    opacity: 0.7
  },
  searchInput: {
    flex: 1,
    fontSize: responsiveFontSize(1.7),
    color: '#1A1A1A',
    fontWeight: '400',
    paddingVertical: 0,
  },
  AddButton: {
    position: 'absolute',
    bottom: responsiveHeight(4),
    right: responsiveWidth(8),
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  AddButtonGradient: {
    borderRadius: responsiveHeight(3.5),
    overflow: 'hidden',
  },
  AddButtonCircular: {
    height: responsiveHeight(6),
    width: responsiveHeight(6),
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: responsiveHeight(3.5),
  },
  AddText: {
    color: 'white',
    fontSize: responsiveFontSize(3.5),
    fontWeight: '600',
    textAlign: 'center',
    marginTop: -2, // Slight adjustment to center the + vertically
  },
  expenseItem: {
    backgroundColor: '#f9f9f9',
    padding: 15,
    marginVertical: 5,
    borderRadius: 5,
  },
  AddServiceBox: {
    height: responsiveHeight(82),
    width: responsiveWidth(90),
    borderStyle: 'dashed',
    alignSelf: 'center',
    marginTop: responsiveHeight(15),
    borderRadius: responsiveWidth(5),
    backgroundColor: 'white',
    marginVertical: responsiveHeight(-3),
    // marginBottom: responsiveHeight(4),
    // backgroundColor: 'green',
  },
  InputHeading2: {
    color: 'black',
    marginTop: responsiveHeight(3),
    fontWeight: '700',
    fontSize: responsiveFontSize(2.2),
    marginLeft: responsiveWidth(7),
    marginBottom: responsiveHeight(2),
  },
  input: {
    height: responsiveHeight(5), // Adjust as per your design
    width: responsiveWidth(80),
    // borderWidth: 1, // Keeps a subtle border
    borderColor: '#e5e5e5', // Light gray for border
    borderRadius: responsiveWidth(2), // Rounded corners
    backgroundColor: '#f5f5f5', // Light gray background
    color: 'black', // Text color
    marginVertical: responsiveHeight(1),
    marginLeft: responsiveHeight(2.5),
    paddingLeft: 25, // Adjust spacing for text
    fontSize: responsiveFontSize(1.5), // Adjust font size if required
    elevation: 0, // Remove shadow on Android
    shadowOpacity: 0, // No shadow opacity on iOS
    shadowRadius: 0, // No shadow radius on iOS
    shadowOffset: { width: 0, height: 0 }, // No shadow offset on iOS
  },
  inputss2: {
    height: responsiveHeight(5), // Adjust as per your design
    width: responsiveWidth(80),
    flexDirection: 'row',
    alignItems: 'center',
    // borderWidth: 1, // Keeps a subtle border
    borderColor: '#e5e5e5', // Light gray for border
    borderRadius: responsiveWidth(2), // Rounded corners
    backgroundColor: '#f5f5f5', // Light gray background
    color: 'black', // Text color
    marginVertical: responsiveHeight(1),
    marginLeft: responsiveHeight(2.5),
    paddingLeft: 25, // Adjust spacing for text
    fontSize: responsiveFontSize(1.5), // Adjust font size if required
    elevation: 0, // Remove shadow on Android
    shadowOpacity: 0, // No shadow opacity on iOS
    shadowRadius: 0, // No shadow radius on iOS
    shadowOffset: { width: 0, height: 0 }, // No shadow offset on iOS
    justifyContent: 'space-between',
  },
  calendarIcon: {
    width: 15,
    height: 15,
    marginRight: responsiveWidth(1),
    alignSelf: 'center',
  },
  placeholderStyle: {
    justifyContent: 'center',
    alignItems: 'center',
    fontSize: responsiveFontSize(1.5),
    color: 'grey', // Subtle gray placeholder text
    fontFamily: 'Roboto-Regular',
  },
  selectedTextStyle: {
    fontSize: responsiveFontSize(1.6),
    color: 'black',
    fontFamily: 'Roboto-Medium',
  },
  paymentModeOption: {
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginRight: 10,
    alignItems: 'center',
  },
  paymentStatusOption: {
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginRight: 10,
    alignItems: 'center',
  },
  rowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  AddButtonWithInputField: {
    // position: 'relative',
   
    // bottom: responsiveHeight(14),
    alignItems: 'flex-end',
    justifyContent: 'flex-end',

  },
  AddButtonWithInputFieldCircular: {
    height: responsiveHeight(4), // Adjust size for a circular shape
    width: responsiveHeight(4), // Match width to height for a perfect circle
    backgroundColor: '#7A41B2', // Button background color
    justifyContent: 'center', // Center the "+" sign vertically
    alignItems: 'center', // Center the "+" sign horizontally
    borderRadius: responsiveHeight(3.5), // Half of height for a perfect circle
  },
  AddBtnTextWithInputField: {
    color: 'white', // "+" sign color
    fontSize: responsiveFontSize(2.5), // Size of the "+" sign
    fontWeight: '400', // Bold text
    textAlign: 'center',
  },
  inputField: {
    height: responsiveHeight(5), // Adjust as per your design
    width: responsiveWidth(66),
    borderWidth: 0, // Keeps a subtle border
    borderColor: '#e5e5e5', // Light gray for border
    borderRadius: responsiveWidth(2), // Rounded corners
    backgroundColor: '#f5f5f5', // Light gray background
    color: 'black', // Text color
    marginTop: responsiveHeight(1),
    marginBottom: responsiveHeight(1),
    marginLeft: responsiveHeight(2.5),
    paddingLeft: 25, // Adjust spacing for text
    fontSize: responsiveFontSize(1.5), // Adjust font size if required
    elevation: 0, // Remove shadow on Android
    shadowOpacity: 0, // No shadow opacity on iOS
    shadowRadius: 0, // No shadow radius on iOS
    shadowOffset: { width: 0, height: 0 }, // No shadow offset on iOS
  },
  inputText: {
    fontSize: responsiveFontSize(1.6),
    color: '#999999', // Subtle gray placeholder text
    fontFamily: 'Roboto-Regular',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(1.5),
  },
  btnFlex: {
    // position: 'absolute', // or 'fixed' if you want it to stay even when scrolling
    bottom: 0, // Keeps it at the bottom of the screen
    left: 0,
    right: 0,
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 60,
    paddingBottom: responsiveHeight(5),
    height: responsiveHeight(10),
    // backgroundColor: 'red',
    marginTop: responsiveHeight(3),
  },
  CancelBtn: {
    height: responsiveHeight(6),
    width: responsiveWidth(30),
    backgroundColor: '#ffffff',
    marginTop: responsiveHeight(1),
    borderRadius: responsiveWidth(3),
    // borderWidth: 2,
    justifyContent: 'center',
    // borderColor: 'rgba(141, 75, 205, 1)',
    borderColor: '#E8E7E7',
    // shadowColor: '#000',
    // shadowOffset: {width: 0, height: 2},
    // shadowOpacity: 0.25,
    // shadowRadius: 3.84,
    elevation: 2, // For Android shadow
  },
  CancelText: {
    // color: 'rgba(141, 75, 205, 1)',
    color: '#888282',
    alignSelf: 'center',
    fontSize: responsiveFontSize(1.9),
    fontWeight: '800',
  },
  AddText2: {
    color: 'white',
    textAlign: 'center',
    fontWeight: '800',
    fontSize: responsiveFontSize(2),
    // marginTop: responsiveHeight(1.5),
    justifyContent: 'center',
    alignItems: 'center',
  },
  FormHeading: {
    color: '#000' /* Black color */,
    fontSize: responsiveFontSize(2.2),
    fontWeight: '700',
    marginLeft: responsiveWidth(7),
    marginTop: responsiveHeight(3),
    marginBottom: responsiveHeight(1),
  },
  addEmployeeView: {
    backgroundColor: '#fff',
    height: responsiveHeight(8),
    position: 'relative',
    borderRadius: responsiveWidth(5),
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    // backgroundColor: 'rgba(0,0,0,0.5)', // Dim background
    padding: responsiveWidth(5),
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0, // Ensure the overlay covers the entire screen
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Black semi-transparent background
  },

  modalText: {
    color: '#8D4CCD',
    fontSize: 16,
    marginBottom: 5,
    textAlign: 'left',
    fontWeight: '600',
  },
  popUpInputField: {
    height: responsiveHeight(5), // Adjust as per your design
    width: responsiveWidth(70),
    borderWidth: 0, // Keeps a subtle border
    borderColor: '#e5e5e5', // Light gray for border
    borderRadius: responsiveWidth(2), // Rounded corners
    backgroundColor: '#f5f5f5', // Light gray background
    color: 'black', // Text color
    marginTop: responsiveHeight(2),
    // marginLeft: responsiveHeight(2.5),
    paddingHorizontal: 15, // Adjust spacing for text
    fontSize: responsiveFontSize(1.5), // Adjust font size if required
    elevation: 0, // Remove shadow on Android
    shadowOpacity: 0, // No shadow opacity on iOS
    shadowRadius: 0, // No shadow radius on iOS
    shadowOffset: { width: 0, height: 0 }, // No shadow offset on iOS
  },
  modalContent: {
    height: responsiveHeight(28),
    width: responsiveWidth(80),
    borderRadius: responsiveWidth(3),
    backgroundColor: 'white',
    justifyContent: 'center',
    padding: responsiveWidth(5),
    // alignItems: 'center',
  },
  categoryBtnFlex: {
    width: responsiveWidth(70),
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 60,
    paddingBottom: responsiveHeight(4),
    height: responsiveHeight(10),
    // backgroundColor: 'red',
    marginTop: responsiveHeight(2),
  },
  popUpCancelBtn: {
    height: responsiveHeight(5),
    width: responsiveWidth(20),
    backgroundColor: '#ffffff',
    marginTop: responsiveHeight(2),
    borderRadius: responsiveWidth(3),
    // borderWidth: 2,
    justifyContent: 'center',
    // borderColor: 'rgba(141, 75, 205, 1)',
    borderColor: '#E8E7E7',
    elevation: 2, // For Android shadow
  },
  popUpCancelText: {
    // color: 'rgba(141, 75, 205, 1)',
    color: '#888282',
    alignSelf: 'center',
    fontSize: responsiveFontSize(1.6),
    fontWeight: '600',
  },
  popUpAddBtn: {
    height: responsiveHeight(5),
    width: responsiveWidth(20),
    backgroundColor: '#8D4CCD',
    marginTop: responsiveHeight(2),
    borderRadius: responsiveWidth(3),
    // borderWidth: 2,
    justifyContent: 'center',
    borderColor: '#E8E7E7',
    elevation: 2, // For Android shadow
  },
  popUpAddBtnText: {
    color: '#ffffff',
    textAlign: 'center',
    fontWeight: '800',
    fontSize: responsiveFontSize(2),
    // marginTop: responsiveHeight(1.5),
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedSkillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 10,
  },
  categoryTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e0e0e0',
    padding: 8,
    borderRadius: 8,
    marginRight: 5,
    marginBottom: 5,
  },
  expenseNameStyle: {
    fontSize: responsiveFontSize(1.9),
    fontWeight: '600',
    color: '#333', // Dark color for better contrast
    // flex: 1, // Allow the name to take up available space
  },
  expenseDateStyle: {
    fontSize: responsiveFontSize(1.5),
    fontWeight: '500',
    color: '#898282', // You can change this to a color that represents amount (e.g., green for positive, red for negative)
    // textAlign: 'right', // Align the amount to the right side
    minWidth: 80, // Ensures the amount has enough space to be displayed properly
  },
  expenseAmountStyle: {
    fontSize: responsiveFontSize(1.7),
    color: '#000',
    marginRight: 10,
  },
  expenseItemStyle: {
    marginHorizontal: '5%',
    flexDirection: 'row',
    // height: responsiveHeight(20),
    // justifyContent: 'space-between',
    alignItems: 'center',
    // paddingVertical: 10,
    padding: 5,
    // paddingBottom: responsiveHeight(5),
    // backgroundColor: 'yellow',
  },
  list: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: responsiveHeight(2),
    paddingHorizontal: responsiveWidth(3),
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    // backgroundColor: 'blue',
    width: responsiveWidth(87),
  },
  underFlex: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  outerFlex: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: responsiveWidth(-1),
  },

  // Date filter:
  dateRangeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: '5%',
    marginTop: responsiveHeight(1),
    marginBottom: responsiveHeight(2),
    marginHorizontal: responsiveWidth(3),
  },
  dateInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F5F5F5',
    width: '47%',
    height: responsiveHeight(5),
    borderRadius: responsiveWidth(2),
    paddingHorizontal: responsiveWidth(3),
  },
  dateInputLabel: {
    fontSize: responsiveFontSize(1.5),
    color: 'black',
  },
  placeholderText: {
    color: 'grey',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    top: responsiveHeight(20),
  },
  expenseCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: responsiveWidth(4),
    marginBottom: responsiveHeight(2),
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginHorizontal: responsiveWidth(8),
  },
  expenseCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  expenseIconCircle: {
    width: responsiveWidth(10),
    height: responsiveWidth(10),
    borderRadius: responsiveWidth(5),
    backgroundColor: '#F4F6F8',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  expenseIcon: {
    width: responsiveWidth(7),
    height: responsiveWidth(7),
    
  },
  expenseInfo: {
    flex: 1,
    marginLeft: responsiveWidth(3),
  },
  expenseName: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
    color: '#1A1A1A',
  },
  expenseDate: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
    marginTop: 2,
  },
  expenseAmountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  expenseAmount: {
    fontSize: responsiveFontSize(1.7),
    color: '#000',
    marginRight: 10,
    fontWeight: '500',
  },
});

export default ExpenseCreate;function toggleModal() {
  throw new Error('Function not implemented.');
}
function convertToBase64(image: any) {
  throw new Error('Function not implemented.');
}
function setSalonCurrency(currency: any) {
  throw new Error('Function not implemented.');
}

function setSalonLocale(locale: any) {
  throw new Error('Function not implemented.');
}

function setCategoryError(arg0: string) {
  throw new Error('Function not implemented.');
}

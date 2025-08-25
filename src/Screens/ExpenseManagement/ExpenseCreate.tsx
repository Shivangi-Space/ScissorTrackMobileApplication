import { color } from '@rneui/base';
import React, { useCallback, useContext, useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  Image,
  View,
  GestureResponderEvent,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from 'react-native';
import { ScrollView, TextInput } from 'react-native-gesture-handler';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import Toast from 'react-native-toast-message';
import { useInitialData } from '../useInitialData';
import AppMainHeader from '../../@ui/app-header/AppMainHeader';
import DropdownComponent from 'react-native-element-dropdown/lib/typescript/components/Dropdown';
import Modal from 'react-native-modal';
import { AuthContext } from '../Context/authContext';
import {
  CreateExpenses,
  getAllExpensesList,
  createExpenseCategory,
  getExpenseCategories,
  getAllEmployeeList,
} from '../../Store/Api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import moment from 'moment';
import * as yup from 'yup';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { RootStackParamList } from '../../Navigation/AuthStack';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Dropdown } from 'react-native-element-dropdown';
import { launchImageLibrary } from 'react-native-image-picker';
import { Calendar } from 'react-native-calendars';
import DateTimePicker from '@react-native-community/datetimepicker';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import Ionicons from 'react-native-vector-icons/Ionicons';
import DropdownComponentUI from '../../@ui/dropdownUI/DropdownComponent';
import AddButton from '../../@ui/AddButton/AddButton';
import { CustomToastModal, showToast } from '../../@ui/CustomToast/CustomToastModal';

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
  amountSettled: string; // Add new field for amount settled
  settlementMode: string; // Add new field for settlement mode
  settlementDate: string; // Add new field for settlement date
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

  // expenseCategoryName: yup
  //   .string()
  //   .matches(
  //     /^[A-Za-z]+(?:\s*[A-Za-z]*)*$/,
  //     'Only alphabet characters are allowed with spaces between names',
  //   )
  //   .required('This field is required')
  //   .max(25, 'Expense category name must be 25 characters'),

  expenseCategoryName: yup
    .string()
    .trim() // removes leading/trailing spaces
    .required('This field is required')
    .max(50, 'Category name cannot exceed 50 characters'),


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
  const route = useRoute();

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

  const [isKeyboardVisible, setKeyboardVisible] = useState(false);

  const clearStartDate = () => {
    setStartDate(null);  // Set to null instead of new Date()
    setDatesSelected(false);
  };

  const clearEndDate = () => {
    setEndDate(null);  // Set to null instead of new Date()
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
  const [showSettlementDatePicker, setShowSettlementDatePicker] = useState(false);

  // Date filter stages
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [datesSelected, setDatesSelected] = useState(false);
  const [filteredAllExpenseList, setFilteredAllExpenseList] = useState<any[]>([]);

  const { customerIds, salonId, isLoading: initialDataLoading } = useInitialData();

  // Add employee list state
  const [employeeList, setEmployeeList] = useState<any[]>([]);
  const [isLoadingEmployees, setIsLoadingEmployees] = useState(false);
  const [selectedPaidByEmployee, setSelectedPaidByEmployee] = useState<any>(null);

  // Add date range state variables
  const [dateRange, setDateRange] = useState('all');
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [customStartDate, setCustomStartDate] = useState<Date | null>(null);
  const [customEndDate, setCustomEndDate] = useState<Date | null>(null);
  const [showCustomDatePicker, setShowCustomDatePicker] = useState(false);
  const [customDatePickerType, setCustomDatePickerType] = useState<'start' | 'end' | null>(null);

  // Add card data state
  const [cardData, setCardData] = useState({
    totalExpenseAmount: 0,
    totalDueAmount: 0,
    inventoryExpense: 0,
    totalPaidAmount: 0,
  });
  const [isCardDataLoading, setIsCardDataLoading] = useState(false);

  useEffect(() => {
  const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
    setKeyboardVisible(true);
  });
  const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
    setKeyboardVisible(false);
  });

  return () => {
    keyboardDidShowListener.remove();
    keyboardDidHideListener.remove();
  };
}, []);


  // useEffect(() => {
  //   const fetchExpenseCategories = async () => {
  //     try {
  //       if (customerIds && salonId) {
  //         const response = await getExpenseCategories(customerIds, salonId);
  //         if (response?.data) {
  //           const activeCategories = response.data.filter(
  //             category => category.expenseCategoryStatus === 'active'
  //           );
  //           setExpenseCategories(activeCategories);
  //         }
  //       }
  //     } catch (error) {
  //       console.error('Error fetching expense categories:', error);
  //     }
  //   };

  //   fetchExpenseCategories();
  // }, [customerIds, salonId]);

  // Optimize expense data loading
  
  const fetchExpenseCategories = async () => {
      try {
        if (customerIds && salonId) {
          const response = await getExpenseCategories(customerIds, salonId);
          if (response?.data) {
            console.log('Respo', JSON.stringify(response, null, 2));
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

    useEffect(() => {
      fetchExpenseCategories();
    }, [customerIds, salonId]);
  
  useEffect(() => {
    if (!customerIds || !salonId) return;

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
    // Return true (show all) if either:
    // 1. No date string provided
    // 2. Both dates are not selected
    if (!dateStr || !startDate || !endDate) return false;

    try {
      // Parse DD/MM/YYYY format
      const [day, month, year] = dateStr.split('/').map(num => parseInt(num));
      const expenseDate = new Date(year, month - 1, day);
      expenseDate.setHours(0, 0, 0, 0);

      // Only check range if both dates are selected
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);

      return expenseDate >= start && expenseDate <= end;
    } catch (error) {
      console.error('Error parsing date:', dateStr, error);
      return false; // Return false on error to be safe
    }
  };

  // Update the filteredExpenseList to handle the date filter
  const filteredExpenseList = expenseList.filter((expense: any) => {
    const searchLowerCase = searchText.toLowerCase();
    const expenseAmountStr = expense.expenseAmount.toString();
    const matchesSearch =
      expense.expenseName?.toLowerCase().includes(searchLowerCase) ||
      expenseAmountStr.includes(searchLowerCase) ||
      expense.expenseCategoryName?.toLowerCase().includes(searchLowerCase);

    // Only apply date filter if both dates are selected
    const matchesDateRange = startDate && endDate ? isDateInRange(expense.expenseCreatedDate) : true;

    return matchesSearch && matchesDateRange;
  });

  const StringReduce = ({ text, maxLength = 20 }: { text: string; maxLength?: number }) => {
    if (!text) return null;

    const reducedText = text.length > maxLength
      ? `${text.substring(0, maxLength)}...`
      : text;
    return reducedText;
  };

  const fetchSalonDetails = async () => {
    try {
      const storedSalonData = await AsyncStorage.getItem('salonData');
      if (storedSalonData) {
        const parsedData = JSON.parse(storedSalonData);
        setSalonData(parsedData);
        // console.log('Fetched Salon Details:', parsedData);

        // If currency and locale are available in salon data, use them
        if (parsedData.currency) {
          setSalonCurrency(parsedData.currency);
        }
        if (parsedData.locale) {
          setSalonLocale(parsedData.locale);
        }
      } else {
        // console.log('No salon data found in AsyncStorage');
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
      // console.log(err);
    }
  };
  useEffect(() => {
    getSalonIdFromLocalStorage();
  }, []);


  const handleExpensePress = (expense: any) => {
    navigation.navigate('SingleExpense', {
      expense: {
        ...expense,
        // Ensure category object is passed with both id and name
        category: {
          expenseCategoryId: expense.category?.expenseCategoryId || expense.categoryId,
          expenseCategoryName: expense.category?.expenseCategoryName || expense.expenseCategoryName
        }
      },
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
    // expenseCreatedDate: formatDate(new Date().toISOString().split('T')[0]),
    expenseCreatedDate: moment().format('DD/MM/YYYY'),
    paymentStatus: '',
    paymentMode: '',
    expensePaidBy: '', // Changed from 'Self' to empty string
    amountSettled: '', // Add new field for amount settled
    settlementMode: '', // Add new field for settlement mode
    settlementDate: '', // Add new field for settlement date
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
    amountSettled: '', // Add validation for amount settled
    settlementMode: '', // Add validation for settlement mode
    settlementDate: '', // Add validation for settlement date
  });
  const isExpenseNameTooLong = expenseData.expenseName?.length > 100;
  const isDescriptionTooLong = expenseData.expenseDescription?.length > 100;

  const filterExpensesByDateRange = (expenses: any[], range: string) => {
    const now = moment();
    let startDate, endDate;

    switch (range) {
      case 'today':
        startDate = now.clone().startOf('day');
        endDate = now.clone().endOf('day');
        break;
      case 'week':
        startDate = now.clone().subtract(6, 'days').startOf('day');
        endDate = now.clone().endOf('day');
        break;
      case 'month':
        startDate = now.clone().startOf('month');
        endDate = now.clone().endOf('month');
        break;
      case 'custom':
        startDate = customStartDate ? moment(customStartDate).startOf('day') : null;
        endDate = customEndDate ? moment(customEndDate).endOf('day') : null;
        break;
      default:
        startDate = now.clone().startOf('day');
        endDate = now.clone().endOf('day');
    }

    if (!startDate || !endDate) return expenses;

    return expenses.filter((expense) => {
      if (!expense.expenseCreatedDate) return false;

      try {
        const expenseDate = moment(expense.expenseCreatedDate, 'DD/MM/YYYY');
        return expenseDate.isBetween(startDate, endDate, 'day', '[]');
      } catch (error) {
        console.error('Error parsing date:', expense.expenseCreatedDate, error);
        return false;
      }
    });
  };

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
      // Check length and show error if exceeds 100 characters
      if (value.length > 100) {
        setValidationErrors(prev => ({
          ...prev,
          expenseName: 'Expense name cannot exceed 100 characters',
        }));
      } else {
        // Clear error if within limit
        setValidationErrors(prev => ({
          ...prev,
          expenseName: '',
        }));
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
          // expenseAmount: 'Expense amount must be at most 20 numbers',
          expenseAmount: "Expense amount can't exceed 20 digits",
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

    if (field === 'expenseDescription') {
      // Show error if exceeds 100 characters but don't restrict typing
      if (value.length > 100) {
        setValidationErrors(prev => ({
          ...prev,
          expenseDescription: 'Description cannot exceed 100 characters',
        }));
      } else {
        // Clear error if within limit
        setValidationErrors(prev => ({
          ...prev,
          expenseDescription: '',
        }));
      }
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
          // console.log('Categories response:', response); // Debug log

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
            // console.log('Formatted categories:', formattedCategories); // Debug log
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
    if (item.categoryId === 'no-categories') {
      return; // Don't allow selection of "No categories found"
    }
    setSelectedCategory(item);
    setCategoryName(item.categoryName);
    setExpenseData(prev => ({
      ...prev,
      expenseCategoryName: item.categoryName,
    }));
    // console.log('Selected category:', item);
  };

  // Handle adding a new category
  const handleAddCategory = async () => {
    if (newCategory.trim() === '') {
      setCategoryError('This field is required');
      return;
    }

    try {
      // Validate category name length
      if (newCategory.trim().length > 50) {
        setCategoryError('Category name cannot exceed 50 characters');
        return;
      }

      await categoryFieldSchema.validate({ expenseCategoryName: newCategory.trim() });

      setCategoryError(''); // Clear error when attempting to add
      setIsAdding(true);
      const storedCustomerId = await AsyncStorage.getItem('customerId');

      if (!storedCustomerId || !org?.salonId) {
        return;
      }

      // Prepare category data
      const categoryData = {
        customerId: storedCustomerId,
        salonId: org.salonId,
        expenseCategoryName: newCategory.trim(),
        expenseCategoryStatus: 'active'
      };

      // console.log('Creating category with data:', categoryData);

      const response = await createExpenseCategory(categoryData);
      // console.log('Category creation response:', response?.data);

      if (response?.data) {
        // Add the new category to the local state
        const newCategoryObj = {
          categoryId: response.data.data.categoryId,
          categoryName: newCategory.trim()
        };
        // console.log('New category object:', newCategoryObj);

        setCategories(prev => [newCategoryObj, ...prev]);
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

        showToast(
          'Success',
          'Category created successfully',
          'success'
        );
      }
    } catch (error: any) {
      console.error('Category creation error:', error);
      if (error instanceof yup.ValidationError) {
        setCategoryError(error.message);
      } else {
        setCategoryError('Failed to create category');
      }
    } finally {
      setIsAdding(false);
    }
  };

  const resetCategoryModal = () => {
    setNewCategory('');
    setCategoryError('');
  };

  const categoryFieldSchema = yup.object({
    expenseCategoryName: yup
      .string()
      .max(50, 'Category name cannot exceed 50 characters')
      .required('This field is required'),
  });

  // useFocusEffect(
  //   React.useCallback(() => {
  //     // console.log('Not fetching data:');

  //     if (customerId && idSalon) {
  //       // console.log('fetching data:');
  //       setLoading(true); // Start loading before fetching

  //       getList(customerId, idSalon, expenseCreatedDate, expenseCategoryName)
  //         .catch(error => console.log('Error fetching expense list:', error))
  //         .finally(() => setLoading(false)); // Stop loading after fetching
  //     }
  //   }, [
  //     customerId,
  //     idSalon,
  //     expenseData.expenseCategoryName,
  //     expenseData.expenseCreatedDate,
  //   ]),
  // );

  // useFocusEffect(
  //   React.useCallback(() => {
  //     if (customerId && idSalon) {
  //       setLoading(true); // Start loading before fetching

  //       getList(customerId, idSalon, expenseCategoryName, expenseCreatedDate)
  //         .catch(error => console.log('Error fetching expense list:', error))
  //         .finally(() => setLoading(false)); // Stop loading after fetching
  //     }
  //   }, [customerId, idSalon, expenseCategoryName, expenseCreatedDate]),
  // );

  // const getList = async (customerId: string, salonId: string, expenseReceipt: string, expensePaidBy: string) => {
  //   try {
  //     setLoading(true);
  //     let filterDate = 'all'; // Default to 'all'

  //     // Determine the filterDate based on the current dateRange state
  //     switch (dateRange) {
  //       case 'today':
  //         filterDate = 'today';
  //         break;
  //       case 'week':
  //         filterDate = 'currentweek';
  //         break;
  //       case 'month':
  //         filterDate = 'currentmonth';
  //         break;
  //       case 'custom':
  //         if (customStartDate && customEndDate) {
  //           // Format dates as DD/MM/YYYY and join with comma
  //           const startDateStr = moment(customStartDate).format('DD/MM/YYYY');
  //           const endDateStr = moment(customEndDate).format('DD/MM/YYYY');
  //           filterDate = `${startDateStr},${endDateStr}`;
  //         }
  //         break;
  //       default:
  //         filterDate = 'all';
  //     }

  //     const { expenses, summary } = await getAllExpensesList(customerId, salonId, filterDate);

  //     // Filter out deleted expenses (where expenseStatus is not 'active')
  //     const activeExpenses = expenses.filter((expense: any) =>
  //       expense.expenseStatus === 'active'
  //     );

  //     // Sort expenses by date
  //     const sortedExpenses = activeExpenses.sort((a: any, b: any) => {
  //       try {
  //         const [dayA, monthA, yearA] = a.expenseCreatedDate.split('/');
  //         const [dayB, monthB, yearB] = b.expenseCreatedDate.split('/');

  //         const dateA = new Date(`${yearA}-${monthA}-${dayA}`);
  //         const dateB = new Date(`${yearB}-${monthB}-${dayB}`);
  //         return dateB.getTime() - dateA.getTime();
  //       } catch (error) {
  //         console.error('Error parsing dates for sorting:', error);
  //         return 0;
  //       }
  //     });

  //     setExpenseList(sortedExpenses);
  //     setAllList(sortedExpenses);
  //     setFilteredAllExpenseList(sortedExpenses);

  //     // Update card data with the summary from API
  //     setCardData({
  //       totalExpenseAmount: summary.totalExpenseAmount || 0,
  //       totalDueAmount: summary.totalDueAmount || 0,
  //       inventoryExpense: summary.totalInventoryExpense || 0,
  //       totalPaidAmount: summary.totalPaidAmount || 0,
  //     });
  //   } catch (error) {
  //     console.error('Error in getList:', error);
  //     // Set empty arrays on error
  //     setExpenseList([]);
  //     setAllList([]);
  //     setFilteredAllExpenseList([]);
  //     setCardData({
  //       totalExpenseAmount: 0,
  //       totalDueAmount: 0,
  //       inventoryExpense: 0,
  //       totalPaidAmount: 0,
  //     });
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // // Optimize the expense list rendering
  // {
  //   expenseList.map((expense: any, index: any) => (
  //     <View key={expense.expenseId || index} style={styles.expenseItemStyle}>
  //       <TouchableOpacity
  //         onPress={() => navigation.navigate('SingleExpense', { expense })}
  //       >
  //         <View style={styles.list}>
  //           <View style={styles.underFlex}>
  //             <View style={{
  //               marginLeft: responsiveWidth(1),
  //               flexDirection: 'column',
  //             }}>
  //               <Text numberOfLines={1} style={styles.expenseNameStyle}>
  //                 {expense.expenseName}
  //               </Text>
  //               <Text style={styles.expenseDateStyle}>
  //                 {expense.expenseCreatedDate}
  //               </Text>
  //             </View>
  //           </View>

  //           <View style={styles.outerFlex}>
  //             <Text style={styles.expenseAmountStyle}>
  //               ₹{expense.expenseAmount}
  //             </Text>
  //             <Image
  //               source={require('../../assets/Icons/arrowright.png')}
  //               style={{
  //                 height: responsiveHeight(3),
  //                 width: responsiveWidth(6),
  //                 marginRight: 4,
  //               }}
  //             />
  //           </View>
  //         </View>
  //       </TouchableOpacity>
  //     </View>
  //   ))
  // }

  // useFocusEffect(
  //   React.useCallback(() => {
  //     let isActive = true;

  //     const loadExpenses = async () => {
  //       const storedCustomerId = await AsyncStorage.getItem('customerId');
  //       const storedSalonId = await AsyncStorage.getItem('salonId');

  //       if (storedCustomerId && storedSalonId && isActive) {
  //         getList(storedCustomerId, storedSalonId, '', '');
  //       }
  //     };

  //     loadExpenses();

  //     return () => {
  //       isActive = false;
  //     };
  //   }, []), // Empty dependency array since we handle updates elsewhere
  // );


  useFocusEffect(
    React.useCallback(() => {
      let isActive = true;

      const loadExpenses = async () => {
        const storedCustomerId = await AsyncStorage.getItem('customerId');
        const storedSalonId = await AsyncStorage.getItem('salonId');

        if (storedCustomerId && storedSalonId && isActive) {
          // Add dateRange as dependency and pass it to getList
          await getList(storedCustomerId, storedSalonId, '', '');
        }
      };

      loadExpenses();

      return () => {
        isActive = false;
      };
    }, [dateRange, customStartDate, customEndDate]), // Add these dependencies
  );

  // Updated getList function (keep the same but ensure it uses current dateRange)
  const getList = async (customerId, salonId, expenseReceipt, expensePaidBy) => {
    try {
      setLoading(true);
      let filterDate = 'all';

      // Use current dateRange state
      switch (dateRange) {
        case 'today':
          filterDate = 'today';
          break;
        case 'week':
          filterDate = 'currentweek';
          break;
        case 'month':
          filterDate = 'currentmonth';
          break;
        case 'custom':
          if (customStartDate && customEndDate) {
            const startDateStr = moment(customStartDate).format('DD/MM/YYYY');
            const endDateStr = moment(customEndDate).format('DD/MM/YYYY');
            filterDate = `${startDateStr},${endDateStr}`;
          } else {
            // Agar dono dates nahi hain to empty result return karo
            setExpenseList([]);
            setAllList([]);
            setFilteredAllExpenseList([]);
            setCardData({
              totalExpenseAmount: 0,
              totalDueAmount: 0,
              inventoryExpense: 0,
              totalPaidAmount: 0,
            });
            setLoading(false);
            return; // Early return, API call nahi karo
          }
          break;
        default:
          filterDate = 'all';
      }

      console.log('Fetching with filterDate:', filterDate); // Debug log

      const { expenses, summary } = await getAllExpensesList(customerId, salonId, filterDate);

      const activeExpenses = expenses.filter((expense) =>
        expense.expenseStatus === 'active'
      );

      const sortedExpenses = activeExpenses.sort((a, b) => {
        try {
          const [dayA, monthA, yearA] = a.expenseCreatedDate.split('/');
          const [dayB, monthB, yearB] = b.expenseCreatedDate.split('/');

          const dateA = new Date(`${yearA}-${monthA}-${dayA}`);
          const dateB = new Date(`${yearB}-${monthB}-${dayB}`);
          return dateB.getTime() - dateA.getTime();
        } catch (error) {
          console.error('Error parsing dates for sorting:', error);
          return 0;
        }
      });

      setExpenseList(sortedExpenses);
      setAllList(sortedExpenses);
      setFilteredAllExpenseList(sortedExpenses);

      setCardData({
        totalExpenseAmount: summary.totalExpenseAmount || 0,
        totalDueAmount: summary.totalDueAmount || 0,
        inventoryExpense: summary.totalInventoryExpense || 0,
        totalPaidAmount: summary.totalPaidAmount || 0,
      });
    } catch (error) {
      console.error('Error in getList:', error);
      setExpenseList([]);
      setAllList([]);
      setFilteredAllExpenseList([]);
      setCardData({
        totalExpenseAmount: 0,
        totalDueAmount: 0,
        inventoryExpense: 0,
        totalPaidAmount: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  const toogle = () => {
    setAddModalVisible(!addModalVisible);
    setExpenseData({
      customerId: customerId,
      salonId: idSalon,
      expenseName: '',
      expenseCategoryName: '',
      expenseAmount: '',
      expenseReceipt: '',
      expenseDescription: '',
      // expenseCreatedDate: new Date().toISOString().split('T')[0],
      expenseCreatedDate: formatDate(new Date().toISOString().split('T')[0]),
      paymentStatus: '',
      paymentMode: '',
      expensePaidBy: '', // Changed from 'Self' to empty string
    });
    setValidationErrors({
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
  };

  const handleSubmit = async () => {
    try {
      setIsAdding(true);
      setValidationErrors({}); // Reset errors before validation
      const errors: any = {};

      if (!selectedCategory?.categoryId) {
        errors.expenseCategoryName = 'Please select a category';
      }

      if (!expenseData.expenseName?.trim()) {
        errors.expenseName = 'This field is required';
      } else if (expenseData.expenseName.trim().length > 100) {
        // errors.expenseName = 'Expense name cannot exceed 100 characters';
        setValidationErrors(prev => ({
          ...prev,
          expenseName: 'Expense name cannot exceed 100 characters',
        }));
        setIsAdding(false);
        return;
      }

      if (!expenseData.expenseAmount) {
        errors.expenseAmount = 'This field is required';
      }

      // Validate Amount Settled
      if (!expenseData.amountSettled) {
        errors.amountSettled = 'Please select whether amount is settled';
      }

      // Validate Settlement Mode if Amount Settled is YES
      if (expenseData.amountSettled === 'yes' && !expenseData.settlementMode) {
        errors.settlementMode = 'Please select settlement mode';
      }

      // Validate Settlement Date if Amount Settled is YES
      if (expenseData.amountSettled === 'yes' && !expenseData.settlementDate) {
        errors.settlementDate = 'Please select settlement date';
      }

      if (expenseData.expenseDescription?.length > 100) {
        errors.expenseDescription = 'Description cannot exceed 100 characters';
        setValidationErrors(errors);
        setIsAdding(false);
        return;
      }

      if (Object.keys(errors).length > 0) {
        setValidationErrors(errors);
        setIsAdding(false);
        return;
      }

      const storedCustomerId = await AsyncStorage.getItem('customerId');
      const storedSalonId = org?.salonId;

      if (!storedCustomerId || !storedSalonId) {
        Toast.show({
          type: 'error',
          text1: 'Missing required data',
          position: 'top',
        });
        return;
      }

      // Set current date as default if no date is provided
      let finalExpenseCreatedDate = expenseData.expenseCreatedDate;
      if (!finalExpenseCreatedDate || finalExpenseCreatedDate.trim() === '') {
        const today = new Date();
        finalExpenseCreatedDate = moment(today).format('DD/MM/YYYY');
      }

      // Prepare the API payload in the required format
      // const expensePayload = {
      //   customerId: storedCustomerId,
      //   salonId: storedSalonId,
      //   expenseName: expenseData.expenseName,
      //   categoryId: selectedCategory?.categoryId || '',
      //   expenseAmount: parseFloat(expenseData.expenseAmount) || 0,
      //   expenseDescription: expenseData.expenseDescription || '',
      //   expenseReceipt: receiptBase64 || '',
      //   expenseCreatedDate: finalExpenseCreatedDate,
      //   SettlementStatus: expenseData.amountSettled === 'yes' ? 'pay' : 'pending',
      //   SettlementDate: expenseData.amountSettled === 'yes' ? expenseData.settlementDate : '',
      //   // paymentMode: expenseData.paymentStatus?.toLowerCase() === 'paid' ? expenseData.settlementMode : '',
      //   paymentMode: expenseData.amountSettled === 'yes' ? expenseData.settlementMode : '',
      //   paidBy: expenseData.expensePaidBy || 'Self',
      // };

      const expensePayload = {
        customerId: storedCustomerId,
        salonId: storedSalonId,
        expenseName: expenseData.expenseName,
        categoryId: selectedCategory?.categoryId || '',
        expenseAmount: parseFloat(expenseData.expenseAmount) || 0,
        expenseDescription: expenseData.expenseDescription || '',
        expenseReceipt: receiptBase64 || '',
        expenseCreatedDate: finalExpenseCreatedDate,
        // Fix: Set SettlementStatus based on both amountSettled and paymentStatus
        SettlementStatus: expenseData.amountSettled === 'yes' ? 'paid' : 'due',
        SettlementDate: expenseData.amountSettled === 'yes' ? expenseData.settlementDate : '',
        paymentMode: expenseData.amountSettled === 'yes' ? expenseData.settlementMode : '',
        paidBy: expenseData.expensePaidBy || 'Self',
        // Add paymentStatus to the payload
        paymentStatus: expenseData.amountSettled === 'yes' ? 'paid' : 'due'
      };


      // console.log('Expense Payload:', expensePayload);

      // Create Expense
      const response = await CreateExpenses(expensePayload);
      console.log('Create Expense API Response:', JSON.stringify(response, null, 2));

      if (response?.data) {
        const newExpense = {
          ...response.data,
          expenseStatus: 'active',
          expenseCreatedDate: finalExpenseCreatedDate,
          expenseName: expenseData.expenseName,
          expenseAmount: expenseData.expenseAmount,
          expenseCategoryName: selectedCategory?.categoryName || '',
        };

        // Update lists optimistically
        setExpenseList(prevList => {
          const updatedList = [newExpense, ...prevList];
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

        // Toast.show({
        //   type: 'success',
        //   text1: 'Expense created successfully',
        //   position: 'top',
        // });
        showToast(
          'Success',
          'Expense created successfully',
          'success'
        );


        // Refresh the list
        getList(storedCustomerId, storedSalonId, '', '');
      }
    } catch (error) {
      if (error instanceof yup.ValidationError) {
        const errors: any = {};
        error.inner.forEach((e: any) => {
          errors[e.path] = e.message;
        });
        setValidationErrors(errors);
      } else {
        console.error('Error:', error);
        Toast.show({
          type: 'error',
          text1: 'Error creating expense',
          position: 'top',
        });
      }
    } finally {
      setIsAdding(false);
    }
  };

  const handleSearch = (text: string) => {
    setSearchText(text);
    if (!text.trim()) {
      // If no search text, show the date-filtered list
      updateCardData(expenseList, dateRange);
      return;
    }

    const searchLower = text.toLowerCase();
    const searchNumber = text.replace(/[₹,\s]/g, ''); // Remove ₹, commas, spaces

    // First apply date filtering, then search filtering
    const dateFilteredExpenses = updateCardData(expenseList, dateRange);

    const filtered = dateFilteredExpenses.filter((expense: any) => {
      const expenseAmountStr = String(expense.expenseAmount).replace(/[₹,\s]/g, '');

      return (
        expense.expenseName?.toLowerCase().includes(searchLower) ||
        expenseAmountStr.includes(searchNumber) ||  // More flexible number search
        expense.expenseCategoryName?.toLowerCase().includes(searchLower) ||
        expense.expenseCategoryName?.toLowerCase().includes(searchLower)
      );
    });

    setFilteredAllExpenseList(filtered);
  };


  const debouncedHandleSubmit = debounce(handleSubmit, 1000);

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
      // expenseCreatedDate: '',
      expenseCreatedDate: moment().format('DD/MM/YYYY'),
      paymentStatus: '',
      paymentMode: '',
      expensePaidBy: '',
      amountSettled: '',
      settlementMode: '',
      settlementDate: '',
    });
    // Reset additional states
    setReceiptPreview(null);
    setReceiptBase64(null);
    // setExpenseCreatedDate(formatDate(new Date().toISOString().split('T')[0]));
    setExpenseCreatedDate('');
    setSelectedCategory(null);
    setSelectedPaidByEmployee(null);
    setValidationErrors({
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
      amountSettled: '',
      settlementMode: '',
      settlementDate: '',
    });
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

  useFocusEffect(
    React.useCallback(() => {
      if (route.params?.showDeletedToast) {
        setTimeout(() => {
          showToast('Success', 'Expense deleted successfully', 'success');
        }, 1000); // 2 seconds delay if you want

        navigation.setParams({ showDeletedToast: undefined }); // reset param
      }
    }, [route.params])
  );


  useEffect(() => {
    // Set initial date when component mounts
    const today = new Date();
    setSelectedDate(today);
    const formattedDate = moment(today).format('DD/MM/YYYY');
    setExpenseData(prev => ({
      ...prev,
      expenseCreatedDate: formattedDate
    }));
  }, []);

  // Add this constant at the top of the component
  const today = new Date();
  today.setHours(23, 59, 59, 999); // Set to end of current day



  // Add this function to fetch employees
  const fetchEmployees = async () => {
    try {
      setIsLoadingEmployees(true);
      const response = await getAllEmployeeList(customerIds, salonId);
      if (response?.data) {
        const activeEmployees = response.data.filter(
          (employee: any) => employee.employeeStatus === 'active'
        );
        setEmployeeList(activeEmployees);
      }
    } catch (error) {
      console.error('Error fetching employees:', error);
    } finally {
      setIsLoadingEmployees(false);
    }
  };

  useEffect(() => {
    if (addModalVisible) {
      // Reload employees when modal opens
      fetchEmployees();
    }
  }, [addModalVisible]);

  // Add useEffect to fetch employees when component mounts
  useEffect(() => {
    if (customerIds && salonId) {
      fetchEmployees();
    }
  }, [customerIds, salonId]);

  // Add useEffect to update card data when expense list changes
  useEffect(() => {
    // console.log('🔄 useEffect triggered - expenseList length:', expenseList.length, 'dateRange:', dateRange);
    if (expenseList.length > 0) {
      // console.log('Updating card data with date range:', dateRange);
      updateCardData(expenseList, dateRange);
    } else {
      // console.log('No expenses found, resetting card data');
      setCardData({
        totalExpenseAmount: 0,
        totalDueAmount: 0,
        inventoryExpense: 0,
        totalPaidAmount: 0,
      });
    }
  }, [expenseList, dateRange, customStartDate, customEndDate]);

  // Initialize card data when component mounts
  useEffect(() => {
    // console.log('🚀 Component mounted, initializing card data');
    if (expenseList.length > 0) {
      updateCardData(expenseList, dateRange);
    }
  }, [dateRange, expenseList]); // Empty dependency array - runs only once on mount

  const updateExpenseDisplay = useCallback(() => {
    // Apply date range filter first
    let results = filterExpensesByDateRange(expenseList, dateRange);

    // Then apply search filter if needed
    if (searchText) {
      const searchLower = searchText.toLowerCase();
      results = results.filter((expense) => {
        return (
          expense.expenseName?.toLowerCase().includes(searchLower) ||
          String(expense.expenseAmount).includes(searchText) ||
          expense.expenseCategoryName?.toLowerCase().includes(searchLower)
        );
      });
    }

    setFilteredAllExpenseList(results);
    updateCardData(dateRange); // This updates your card stats
  }, [expenseList, dateRange, searchText]);

  // Add date range handling functions
  const handleCustomDateSelect = (type: 'start' | 'end') => {
    setCustomDatePickerType(type);
    setShowCustomDatePicker(true);
  };

  // const handleCustomDateChange = (event: any, selectedDate?: Date) => {
  //   setShowCustomDatePicker(false);

  //   if (event.type === 'set' && selectedDate) {
  //     if (customDatePickerType === 'start') {
  //       setCustomStartDate(selectedDate);
  //       if (customEndDate && selectedDate > customEndDate) {
  //         setCustomEndDate(null);
  //       }
  //     } else if (customDatePickerType === 'end') {
  //       setCustomEndDate(selectedDate);
  //     }
  //   }

  //   setCustomDatePickerType(null);
  // };

  // const updateCardData = (expenseList: any[], range: string) => {
  //   // console.log('🔄 updateCardData called with:', { range, expenseListLength: expenseList.length });

  //   setIsCardDataLoading(true);

  //   let startDate, endDate;
  //   const now = moment();

  //   switch (range) {
  //     case 'today':
  //       startDate = now.clone().startOf('day');
  //       endDate = now.clone().endOf('day');
  //       break;
  //     case 'week':
  //       startDate = now.clone().subtract(6, 'days').startOf('day');
  //       endDate = now.clone().endOf('day');
  //       break;
  //     case 'month':
  //       startDate = now.clone().startOf('month');
  //       endDate = now.clone().endOf('month');
  //       break;
  //     case 'custom':
  //       if (customStartDate && customEndDate) {
  //         startDate = moment(customStartDate).startOf('day');
  //         endDate = moment(customEndDate).endOf('day');
  //       } else if (customStartDate) {
  //         startDate = moment(customStartDate).startOf('day');
  //         endDate = now.clone().endOf('day');
  //       } else {
  //         startDate = now.clone().subtract(30, 'days');
  //         endDate = now.clone();
  //       }
  //       break;
  //     default:
  //       // Default to today if range is not recognized
  //       startDate = now.clone().startOf('day');
  //       endDate = now.clone().endOf('day');
  //   }

  //   // console.log('📅 Date range:', {
  //   //   range,
  //   //   startDate: startDate.format('DD/MM/YYYY'),
  //   //   endDate: endDate.format('DD/MM/YYYY')
  //   // });

  //   const filteredExpenses = expenseList.filter((expense: any) => {
  //     if (!expense.expenseCreatedDate) {
  //       // console.log('⚠️ Expense without date:', expense);
  //       return false;
  //     }

  //     const expenseDate = moment(expense.expenseCreatedDate, 'DD/MM/YYYY');
  //     const isInRange = expenseDate.isBetween(startDate, endDate, 'day', '[]');

  //     return isInRange;
  //   });

  //   // console.log('📊 Filtered expenses count:', filteredExpenses.length);

  //   // Always update the filtered expense list
  //   setFilteredAllExpenseList(filteredExpenses);

  //   // Calculate card data
  //   const totalExpenseAmount = filteredExpenses.reduce((sum: number, expense: any) => {
  //     return sum + (parseFloat(expense.expenseAmount) || 0);
  //   }, 0);

  //   const totalDueAmount = filteredExpenses
  //     .filter((expense: any) => expense.paymentStatus?.toLowerCase() === 'due')
  //     .reduce((sum: number, expense: any) => sum + (parseFloat(expense.expenseAmount) || 0), 0);

  //   const totalPaidAmount = filteredExpenses
  //     .filter((expense: any) => expense.paymentStatus?.toLowerCase() === 'paid')
  //     .reduce((sum: number, expense: any) => sum + (parseFloat(expense.expenseAmount) || 0), 0);

  //   const inventoryExpense = filteredExpenses
  //     .filter((expense: any) => expense.expenseCategoryName?.toLowerCase().includes('inventory'))
  //     .reduce((sum: number, expense: any) => sum + (parseFloat(expense.expenseAmount) || 0), 0);

  //   setCardData({
  //     totalExpenseAmount,
  //     totalDueAmount,
  //     inventoryExpense,
  //     totalPaidAmount,
  //   });

  //   setIsCardDataLoading(false);

  //   return filteredExpenses;
  // };


  const handleCustomDateChange = (event: any, selectedDate?: Date) => {
    setShowCustomDatePicker(false);

    if (event.type === 'set' && selectedDate) {
      if (customDatePickerType === 'start') {
        setCustomStartDate(selectedDate);
        if (customEndDate && selectedDate > customEndDate) {
          setCustomEndDate(null);
        }
      } else if (customDatePickerType === 'end') {
        setCustomEndDate(selectedDate);
      }

      // Refresh the list after date selection
      const fetchData = async () => {
        const storedCustomerId = await AsyncStorage.getItem('customerId');
        const storedSalonId = await AsyncStorage.getItem('salonId');
        if (storedCustomerId && storedSalonId) {
          getList(storedCustomerId, storedSalonId, '', '');
        }
      };
      fetchData();
    }

    setCustomDatePickerType(null);
  };

  const updateCardData = (expenseList: any[], range: string) => {
    setIsCardDataLoading(true);

    let filteredExpenses = expenseList;

    // Only apply date filtering if not 'all'
    if (range !== 'all') {
      let startDate, endDate;
      const now = moment();

      switch (range) {
        case 'today':
          startDate = now.clone().startOf('day');
          endDate = now.clone().endOf('day');
          break;
        case 'week':
          startDate = now.clone().subtract(6, 'days').startOf('day');
          endDate = now.clone().endOf('day');
          break;
        case 'month':
          startDate = now.clone().startOf('month');
          endDate = now.clone().endOf('month');
          break;
        case 'custom':
          if (customStartDate && customEndDate) {
            startDate = moment(customStartDate).startOf('day');
            endDate = moment(customEndDate).endOf('day');
          } else {
            // For custom range with no dates selected, show nothing
            filteredExpenses = [];
          }
          break;
        default:
          startDate = now.clone().startOf('day');
          endDate = now.clone().endOf('day');
      }

      if (range !== 'custom' || (customStartDate && customEndDate)) {
        filteredExpenses = expenseList.filter((expense: any) => {
          if (!expense.expenseCreatedDate) return false;

          try {
            const expenseDate = moment(expense.expenseCreatedDate, 'DD/MM/YYYY');
            return expenseDate.isBetween(startDate, endDate, 'day', '[]');
          } catch (error) {
            console.error('Error parsing date:', expense.expenseCreatedDate, error);
            return false;
          }
        });
      }
    }

    setFilteredAllExpenseList(filteredExpenses);

    // Calculate card data
    const totalExpenseAmount = filteredExpenses.reduce((sum: number, expense: any) => {
      return sum + (parseFloat(expense.expenseAmount) || 0);
    }, 0);

    const totalDueAmount = filteredExpenses
      .filter((expense: any) => expense.paymentStatus?.toLowerCase() === 'due')
      .reduce((sum: number, expense: any) => sum + (parseFloat(expense.expenseAmount) || 0), 0);

    const totalPaidAmount = filteredExpenses
      .filter((expense: any) => expense.paymentStatus?.toLowerCase() === 'paid')
      .reduce((sum: number, expense: any) => sum + (parseFloat(expense.expenseAmount) || 0), 0);

    const inventoryExpense = filteredExpenses
      .filter((expense: any) => expense.expenseCategoryName?.toLowerCase().includes('inventory'))
      .reduce((sum: number, expense: any) => sum + (parseFloat(expense.expenseAmount) || 0), 0);

    setCardData({
      totalExpenseAmount,
      totalDueAmount,
      inventoryExpense,
      totalPaidAmount,
    });

    setIsCardDataLoading(false);

    return filteredExpenses;
  };

  return (
    <View style={{
      flex: 1
    }}>
      <KeyboardAvoidingView
        style={{ flex: 1, paddingBottom: responsiveHeight(-5) }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.container}>
          <AppMainHeader
            title='Expense'
            leftButtonType='menu'
          />

          <View style={styles.searchContainer}>
            <Image
              source={require('../../assets/Icons/search.png')}
              style={styles.searchIcon}
            />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by name or amount"
              value={searchText}
              onChangeText={handleSearch}
              placeholderTextColor="#7A92A5"
            />
          </View>

          {/* Cards Container */}
          <View style={styles.cardContainer}>
            <View style={styles.cardRow}>
              <View style={styles.card}>
                <View style={styles.cardContent}>
                  <Text style={styles.cardLabel}>Total Expense Amount</Text>
                  {isCardDataLoading ? (
                    <ActivityIndicator size="small" color="#8A2BE2" />
                  ) : (
                    <Text style={styles.cardValue}>
                      {formatIndianCurrency(cardData.totalExpenseAmount)}
                    </Text>
                  )}
                </View>
              </View>
              <View style={styles.card}>
                <View style={styles.cardContent}>
                  <Text style={styles.cardLabel}>Total Due Amount</Text>
                  {isCardDataLoading ? (
                    <ActivityIndicator size="small" color="#8A2BE2" />
                  ) : (
                    <Text style={styles.cardValue}>
                      {formatIndianCurrency(cardData.totalDueAmount)}
                    </Text>
                  )}
                </View>
              </View>
            </View>
            <View style={styles.cardRow}>
              <View style={styles.card}>
                <View style={styles.cardContent}>
                  <Text style={styles.cardLabel}>Inventory Expense</Text>
                  {isCardDataLoading ? (
                    <ActivityIndicator size="small" color="#8A2BE2" />
                  ) : (
                    <Text style={styles.cardValue}>
                      {formatIndianCurrency(cardData.inventoryExpense)}
                    </Text>
                  )}
                </View>
              </View>
              <View style={styles.card}>
                <View style={styles.cardContent}>
                  <Text style={styles.cardLabel}>Total Paid Amount</Text>
                  {isCardDataLoading ? (
                    <ActivityIndicator size="small" color="#8A2BE2" />
                  ) : (
                    <Text style={styles.cardValue}>
                      {formatIndianCurrency(cardData.totalPaidAmount)}
                    </Text>
                  )}
                </View>
              </View>
            </View>
          </View>

          {/* Date Range Container */}
          <View style={[styles.dateRangeContainer,]}>
            <View style={styles.dateRangeTabContainer}>

              {['all', 'today', 'week', 'month', 'custom'].map((range) => (
                <TouchableOpacity
                  key={range}
                  style={[
                    styles.dateRangeTab,
                    dateRange === range && styles.activeDateRangeTab
                  ]}
                  // onPress={async () => {
                  //   setDateRange(range);
                  //   // Refresh the list when changing tabs
                  //   const storedCustomerId = await AsyncStorage.getItem('customerId');
                  //   const storedSalonId = await AsyncStorage.getItem('salonId');
                  //   if (storedCustomerId && storedSalonId) {
                  //     getList(storedCustomerId, storedSalonId, '', '');
                  //   }
                  // }}
                  onPress={async () => {
                    setDateRange(range);
                    // Don't call getList immediately, let useFocusEffect handle it
                    // Or use useEffect to watch dateRange changes
                  }}
                >
                  <Text style={[
                    styles.dateRangeTabText,
                    dateRange === range && styles.activeDateRangeTabText
                  ]}>
                    {range === 'all' ? 'All' : range.charAt(0).toUpperCase() + range.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Custom Date Picker UI */}
            {/* {dateRange === 'custom' && (
              <View style={styles.customDateContainer}>
                <TouchableOpacity
                  style={styles.datePickerButton}
                  onPress={() => handleCustomDateSelect('start')}
                >
                  <Text style={styles.datePickerText}>
                    {customStartDate ? moment(customStartDate).format('DD/MM/YYYY') : 'Start Date'}
                  </Text>
                  <View style={styles.dateButtonIcons}>
                    {customStartDate && (
                      <TouchableOpacity
                        onPress={() => setCustomStartDate(null)}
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

                <TouchableOpacity
                  style={styles.datePickerButton}
                  onPress={() => handleCustomDateSelect('end')}
                >
                  <Text style={styles.datePickerText}>
                    {customEndDate ? moment(customEndDate).format('DD/MM/YYYY') : 'End Date'}
                  </Text>
                  <View style={styles.dateButtonIcons}>
                    {customEndDate && (
                      <TouchableOpacity
                        onPress={() => setCustomEndDate(null)}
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
              </View>
            )} */}

            {dateRange === 'custom' && (
              <View style={styles.customDateContainer}>
                <TouchableOpacity
                  style={styles.datePickerButton}
                  onPress={() => handleCustomDateSelect('start')}
                >
                  <Text style={styles.datePickerText}>
                    {customStartDate ? moment(customStartDate).format('DD/MM/YYYY') : 'Start Date'}
                  </Text>
                  <View style={styles.dateButtonIcons}>
                    {customStartDate && (
                      <TouchableOpacity
                        onPress={() => {
                          setCustomStartDate(null);
                          // Start date clear karne ke baad list clear karo
                          setExpenseList([]);
                          setAllList([]);
                          setFilteredAllExpenseList([]);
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

                <TouchableOpacity
                  style={styles.datePickerButton}
                  onPress={() => handleCustomDateSelect('end')}
                >
                  <Text style={styles.datePickerText}>
                    {customEndDate ? moment(customEndDate).format('DD/MM/YYYY') : 'End Date'}
                  </Text>
                  <View style={styles.dateButtonIcons}>
                    {customEndDate && (
                      <TouchableOpacity
                        onPress={() => {
                          setCustomEndDate(null);
                          // End date clear karne ke baad list clear karo
                          setExpenseList([]);
                          setAllList([]);
                          setFilteredAllExpenseList([]);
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

              </View>
            )}
          </View>

          {/* Expense list */}
          {(isLoading || isAdding) ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#8A2BE2" />
              <Text style={styles.loadingText}>
                {isAdding ? 'Adding expense...' : 'Loading expenses...'}
              </Text>
            </View>
          ) : filteredAllExpenseList.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Image
                source={require('../../assets/Images/MaskGroup.png')}
                style={styles.emptyImage}
              />
              {searchText ? (
                <>
                  <Text style={styles.emptyTitle}>
                    No expenses found
                  </Text>
                  <Text style={styles.emptySubtitle}>
                    We couldn't find any expenses matching "{searchText}"{'\n'}
                    Try adjusting your search or add a new expense
                  </Text>
                </>
              ) : (
                <>
                  <Text style={styles.emptyTitle}>
                    {/* No Expenses found */}
                     {dateRange === 'all' ? 'No expenses added yet' : 'No expense found'}
                  </Text>
                  <Text style={styles.emptySubtitle}>
                    {dateRange === 'all'
                      ? "Looks like you haven't added any expenses yet"
                      : dateRange === 'today'
                        ? `No expenses found for today (${moment().format('DD/MM/YYYY')})`
                        : dateRange === 'week'
                          ? "No expenses found this week"
                          : dateRange === 'month'
                            ? `No expenses found this month (${moment().format('MMMM YYYY')})`
                            : "No expenses found for the selected date range"
                    }{'\n'}
                    {/* Tap '+' to add a new expense! */}
                    {dateRange !== 'custom' || (customStartDate && customEndDate) ? "Tap '+' to add a new expense!" : ''}
                  </Text>
                </>
              )}
            </View>
          ) : (
            <ScrollView
              style={styles.container}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: responsiveHeight(15), }}
            >
              {filteredAllExpenseList.map((expense: any, index: number) => (
                <TouchableOpacity
                  key={index}
                  style={styles.expenseCard}
                  // onPress={() => navigation.navigate('SingleExpense', { expense: expense })}
                  onPress={() => navigation.navigate('SingleExpense', {
                    expense: {
                      ...expense,
                      category: {
                        expenseCategoryId: expense.category?.expenseCategoryId || selectedCategory?.categoryId,
                        expenseCategoryName: expense.category?.expenseCategoryName || expense.expenseCategoryName
                      }
                    },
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
                    }
                  })}
                >
                  <View style={styles.expenseHeader}>
                    <Text style={styles.expenseName}>
                      <StringReduce
                        text={expense.expenseName.charAt(0).toUpperCase() + expense.expenseName.slice(1)}
                        maxLength={20}
                      />
                    </Text>

                    {/* <View style={[
                      styles.paymentStatusBadge,
                      expense.SettlementStatus === 'pay' ? styles.paidStatus : styles.pendingStatus
                    ]}>
                      <Text style={[styles.paymentStatusText, {
                        color: expense?.SettlementStatus?.toLowerCase() === 'pay' ? '#4CAF50' : '#f44336'
                      }]}>
                        {expense.SettlementStatus === 'pay' ? 'Paid' : 'Due'}
                      </Text>
                    </View> */}

                    <View style={[
                      styles.paymentStatusBadge,
                      expense.SettlementStatus?.toLowerCase() === 'paid' ? styles.paidStatus : styles.pendingStatus
                    ]}>
                      <Text style={[
                        styles.paymentStatusText,
                        {
                          color: expense.SettlementStatus?.toLowerCase() === 'paid' ? '#4CAF50' : '#f44336'
                        }
                      ]}>
                        {expense.SettlementStatus?.toLowerCase() === 'paid' ? 'Paid' : 'Due'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.categoryTag}>
                    {/* <Text style={styles.categoryTagText}>
                      {expense.category.expenseCategoryName ?
                        expense.category.expenseCategoryName.charAt(0).toUpperCase() + expense.category.expenseCategoryName.slice(1) :
                        'No Category'
                      }
                    </Text> */}

                    <Text style={styles.categoryTagText}>
                      {expense?.category?.expenseCategoryName ?
                        expense.category.expenseCategoryName.charAt(0).toUpperCase() + expense.category.expenseCategoryName.slice(1) :
                        'No Category'
                      }
                    </Text>
                  </View>

                  <View style={styles.expenseFooter}>
                    <View style={styles.dateContainer}>
                      {/* <Image
                        source={require('../../assets/Icons/clock.png')}
                        style={styles.dateIcon}
                      /> */}
                      <Ionicons
                        name="calendar-outline"
                        size={responsiveWidth(4)}
                        color="#6643B5"
                        style={styles.dateIcon}
                      />
                      <Text style={styles.dateText}>
                        {moment(expense.expenseCreatedDate, "DD/MM/YYYY").format("DD/MM/YYYY")}
                      </Text>
                    </View>

                    <View style={styles.priceContainer}>
                      <Text style={styles.priceText}>
                        {formatIndianCurrency(expense.expenseAmount)}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}

          <AddButton
            onPress={toggleModal}
            containerStyle={{ bottom: responsiveHeight(25), right: responsiveWidth(10), }}
          />
          {/* Add Expense Modal */}
          {!isExpenseVisible && (
            <Modal
              isVisible={addModalVisible}
              animationIn="slideInUp"
              animationOut="slideOutDown"
              useNativeDriver={true}
              hideModalContentWhileAnimating={true}
              animationInTiming={300}
              animationOutTiming={300}
              backdropOpacity={0.3}
              style={{
                margin: 0,
                marginHorizontal: responsiveWidth(4),
                justifyContent: 'flex-end',
                marginTop: responsiveHeight(10),
              }}
            >
              <View style={{
                height: '99%',
                backgroundColor: '#fff',
                borderRadius: responsiveWidth(5),
                overflow: 'hidden',
              }}>
                {/* Gradient Header */}
                <LinearGradient
                  colors={['#273186', '#E194D3']}
                  start={{ x: 0.1, y: 0.1 }}
                  end={{ x: 1, y: 0.5 }}
                  style={{
                    borderTopLeftRadius: responsiveWidth(5),
                    borderTopRightRadius: responsiveWidth(5),
                    paddingVertical: responsiveHeight(3),
                    alignItems: 'center',
                  }}
                >
                  <Text style={{
                    color: '#fff',
                    fontSize: responsiveFontSize(2.5),
                    fontWeight: '700',
                  }}>Add Expense</Text>
                </LinearGradient>

                {/* White Box */}
                <ScrollView
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                  style={{
                    backgroundColor: '#fff',
                    borderBottomLeftRadius: responsiveWidth(5),
                    borderBottomRightRadius: responsiveWidth(5),
                    paddingTop: responsiveHeight(2),
                    paddingBottom: 5,
                    shadowColor: '#000',
                    shadowOpacity: 0.08,
                    shadowRadius: 8,
                    elevation: 5,
                    height: responsiveHeight(80),
                  }}>
                  <ScrollView
                    contentContainerStyle={{
                      paddingHorizontal: responsiveWidth(3.5),
                      paddingBottom: responsiveHeight(12),
                      flexGrow: 1,
                    }}
                  >
                    {/* Expense Category */}
                    <View style={{}}>
                      <Text style={{
                        color: '#666',
                        fontSize: responsiveFontSize(1.6),
                        fontWeight: '500',
                        marginTop: responsiveHeight(1),
                        marginBottom: responsiveHeight(1),
                      }}>Expense category *</Text>
                      <View style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        marginBottom: validationErrors.expenseCategoryName ? responsiveHeight(0.5) : responsiveHeight(1)
                      }}>
                        {categories.length > 0 ? (
                          <DropdownComponentUI
                            data={categories
                              .map(category => ({
                                categoryId: category.categoryId,
                                categoryName: category.categoryName.charAt(0).toUpperCase() + category.categoryName.slice(1),
                                disabled: false
                              }))
                            }
                            showSearch={true}
                            value={selectedCategory?.categoryId}
                            onChange={item => {
                              if (!item.disabled) {
                                handleCategorySelect(item);
                                setValidationErrors(prevErrors => ({
                                  ...prevErrors,
                                  expenseCategoryName: '',
                                }));
                              }
                            }}
                            onFocus={() => {
                              fetchExpenseCategories();
                              fetchEmployees(),
                                setShowDropdown(true)
                            }}
                            onBlur={() => setShowDropdown(false)}
                            labelField="categoryName"
                            valueField="categoryId"
                            placeholder="Select category"
                            searchPlaceholder="Search category"
                            widthPercent={70}
                            isMultiSelect={false}
                          />
                        ) : (
                          <View style={{
                            backgroundColor: '#f5f5f5',
                            borderRadius: responsiveWidth(3),
                            paddingHorizontal: responsiveWidth(4),
                            height: responsiveHeight(6),
                            flex: 1,
                            borderWidth: 0,
                            justifyContent: 'center'
                          }}>
                            <Text style={{
                              color: '#888',
                              fontSize: responsiveFontSize(1.8)
                            }}>
                              No categories found
                            </Text>
                          </View>
                        )}


                        {/* Always visible ➕ Add Category Button */}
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
                          }}
                        >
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
                            }}
                          >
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

                      {validationErrors.expenseCategoryName && (
                        <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(1) }}>
                          {validationErrors.expenseCategoryName}
                        </Text>
                      )}
                      {categoryError && <Text style={{ color: 'red', marginBottom: responsiveHeight(2), fontSize: 12 }}>{categoryError}</Text>}
                    </View>

                    {/* Expense Name */}
                    <View style={{}}>
                      <Text style={{
                        color: '#666',
                        fontSize: responsiveFontSize(1.6),
                        fontWeight: '500',
                        marginTop: responsiveHeight(1),
                        marginBottom: responsiveHeight(1),
                      }}>Expense name *</Text>
                      <TextInput
                        style={{
                          backgroundColor: '#f5f5f5',
                          borderRadius: responsiveWidth(3),
                          paddingHorizontal: responsiveWidth(4),
                          height: responsiveHeight(6),
                          marginBottom: validationErrors.expenseName ? responsiveHeight(0.5) : responsiveHeight(1),
                          fontSize: responsiveFontSize(1.7),
                          borderWidth: 0,
                          color: '#000',
                          fontWeight: '400'
                        }}
                        placeholder="Enter expense name"
                        placeholderTextColor="#888"
                        onChangeText={text => handleInputChange('expenseName', text)}
                        value={expenseData.expenseName}
                      />
                      {validationErrors.expenseName && (
                        <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(0) }}>
                          {validationErrors.expenseName}
                        </Text>
                      )}
                    </View>

                    {/* Expense Amount */}
                    <View style={{}}>
                      <Text style={{
                        color: '#666',
                        fontSize: responsiveFontSize(1.6),
                        fontWeight: '500',
                        marginTop: responsiveHeight(1),
                        marginBottom: responsiveHeight(1),
                      }}>Expense amount *</Text>
                      <TextInput
                        style={{
                          backgroundColor: '#f5f5f5',
                          borderRadius: responsiveWidth(3),
                          paddingHorizontal: responsiveWidth(4),
                          height: responsiveHeight(6),
                          marginBottom: validationErrors.expenseAmount ? responsiveHeight(0.5) : responsiveHeight(1),
                          fontSize: responsiveFontSize(1.7),
                          borderWidth: 0,
                          color: '#000',
                          fontWeight: '400'
                        }}
                        placeholder="Enter expense amount"
                        keyboardType="numeric"
                        placeholderTextColor="#888"
                        onChangeText={text => {
                          const regex = /^\d*$/;
                          if (regex.test(text) || text === '') {
                            handleInputChange('expenseAmount', text);
                          }
                        }}
                        value={expenseData.expenseAmount}
                      />
                      {validationErrors.expenseAmount && (
                        <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(0) }}>
                          {validationErrors.expenseAmount}
                        </Text>
                      )}
                    </View>

                    {/* Expense Created Date */}
                    <View style={{}}>
                      <Text style={{
                        color: '#666',
                        fontSize: responsiveFontSize(1.6),
                        fontWeight: '500',
                        marginTop: responsiveHeight(1),
                        marginBottom: responsiveHeight(1),
                      }}>Expense created date *</Text>
                      <TouchableOpacity
                        style={{
                          backgroundColor: '#f5f5f5',
                          borderRadius: responsiveWidth(3),
                          paddingHorizontal: responsiveWidth(4),
                          height: responsiveHeight(6),
                          justifyContent: 'center',
                          marginBottom: validationErrors.expenseCreatedDate ? responsiveHeight(0.5) : responsiveHeight(1),
                        }}
                        onPress={() => {
                          // console.log('Date picker button pressed');
                          setShowDatePicker(true);
                          setValidationErrors(prev => ({
                            ...prev,
                            expenseCreatedDate: ''
                          }));
                        }}
                      >
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Text style={{
                            fontSize: responsiveFontSize(1.7),
                            color: expenseData.expenseCreatedDate ? '#000' : '#888',
                          }}>
                            {/* {moment(expenseData.expenseCreatedDate, "DD/MM/YYYY").isValid()
                              ? moment(expenseData.expenseCreatedDate, "DD/MM/YYYY").format("DD/MM/YYYY")
                              : 'Select date'
                            } */}
                            {expenseData.expenseCreatedDate || 'Select date'}
                          </Text>
                          <Image
                            source={require('../../assets/Icons/inputfieldCalendar.png')}
                            style={{ width: 20, height: 20, opacity: 0.5 }}
                          />
                        </View>
                      </TouchableOpacity>
                      {validationErrors.expenseCreatedDate && (
                        <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(0) }}>
                          {validationErrors.expenseCreatedDate}
                        </Text>
                      )}
                    </View>

                    {/* Paid by dropdown */}
                    <View style={{}}>
                      <Text style={{
                        color: '#666',
                        fontSize: responsiveFontSize(1.6),
                        fontWeight: '500',
                        marginTop: responsiveHeight(1),
                        marginBottom: responsiveHeight(1),
                      }}>Paid by</Text>
                      {/* <Dropdown
                      style={{
                        backgroundColor: '#f5f5f5',
                        borderRadius: responsiveWidth(3),
                        paddingHorizontal: responsiveWidth(4),
                        height: responsiveHeight(6),
                        marginBottom: responsiveHeight(1),
                        borderWidth: 0,
                      }}
                      itemTextStyle={{
                        color: '#000',
                        fontSize: responsiveFontSize(1.7),
                        paddingVertical: responsiveHeight(0.5)
                      }}
                      placeholderStyle={{
                        color: '#888',
                        fontSize: responsiveFontSize(1.7),
                        paddingVertical: responsiveHeight(0.5)
                      }}
                      selectedTextStyle={{
                        color: '#000',
                        fontSize: responsiveFontSize(1.7),
                        paddingVertical: responsiveHeight(0.5)
                      }}
                      containerStyle={{
                        borderRadius: responsiveWidth(2),
                        marginHorizontal: responsiveWidth(1),
                        marginVertical: responsiveHeight(0.2),
                        overflow: 'hidden'
                      }}
                      data={employeeList.length > 0
                        ? employeeList.map(employee => ({
                          label: employee.employeeName,
                          value: employee.employeeId,
                        }))
                        : [{
                          label: 'No employees found',
                          value: 'no-employees',
                          disabled: true
                        }]
                      }
                      maxHeight={responsiveHeight(40)}
                      labelField="label"
                      valueField="value"
                      search
                      searchPlaceholder="Search employee"
                      value={selectedPaidByEmployee?.value}
                      placeholder="Select employee"
                      onChange={item => {
                        if (!item.disabled) {
                          setSelectedPaidByEmployee(item);
                          handleInputChange('expensePaidBy', item.value);
                          setValidationErrors(prev => ({
                            ...prev,
                            expensePaidBy: '',
                          }));
                        }
                      }}
                      disable={isLoadingEmployees}
                      iconStyle={{ tintColor: '#6643b5' }}
                      renderItem={(item, selected) => (
                        <View style={{
                          paddingVertical: responsiveHeight(1),
                          paddingHorizontal: responsiveWidth(3),
                          borderRadius: responsiveWidth(2),
                          backgroundColor: selected ? '#E194D3' : 'transparent'
                        }}>
                          <Text style={{
                            color: selected ? '#000' : '#000',
                            fontSize: responsiveFontSize(1.7),
                            paddingVertical: responsiveHeight(0.5),
                            paddingLeft: responsiveWidth(2),
                          }}>
                            {item.label}
                          </Text>
                        </View>
                      )}
                    /> */}

                      <View style={{ marginBottom: responsiveHeight(1) }}>
                        {employeeList.length === 0 ? (
                          <View style={{
                            backgroundColor: '#f5f5f5',
                            borderRadius: responsiveWidth(3),
                            paddingHorizontal: responsiveWidth(4),
                            height: responsiveHeight(6),
                            justifyContent: 'center',
                            width: '100%',
                          }}>
                            <Text style={{
                              color: '#888',
                              fontSize: responsiveFontSize(1.7),
                            }}>
                              No employees found
                            </Text>
                          </View>
                        ) : (
                          <DropdownComponentUI
                            data={employeeList.map(employee => ({
                              label: employee.employeeName,
                              value: employee.employeeId,
                            }))}
                            value={selectedPaidByEmployee?.value}
                            placeholder="Select employee"
                            onChange={item => {
                              setSelectedPaidByEmployee(item);
                              handleInputChange('expensePaidBy', item.value);
                              setValidationErrors(prev => ({
                                ...prev,
                                expensePaidBy: '',
                              }));
                            }}

                            onFocus={() => {
                              // Trigger reload when dropdown is opened
                              fetchEmployees();
                            }}
                            showSearch={true}
                            labelField="label"
                            valueField="value"
                            maxHeight={300}
                            widthPercent={85}
                          />
                        )}
                      </View>
                      {validationErrors.expensePaidBy && (
                        <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(0) }}>
                          {validationErrors.expensePaidBy}
                        </Text>
                      )}
                    </View>

                    {/* Amount Settled */}
                    <View style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      <Text style={{
                        color: '#666',
                        fontSize: responsiveFontSize(1.6),
                        fontWeight: '500',
                        marginTop: responsiveHeight(1),
                        marginBottom: responsiveHeight(1),
                      }}>Amount Settled? *</Text>

                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: responsiveHeight(0), gap: responsiveWidth(5) }}>
                        <TouchableOpacity
                          onPress={() => {
                            handleInputChange('amountSettled', 'yes');
                            setValidationErrors(prev => ({
                              ...prev,
                              amountSettled: '',
                            }));
                          }}
                          style={{
                            flexDirection: 'row', alignItems: 'center',
                            // marginRight: responsiveWidth(8), 
                            gap: responsiveWidth(2)
                          }}
                        >
                          <View style={{
                            height: 15,
                            width: 15,
                            borderRadius: 8,
                            borderWidth: 1.5,
                            borderColor: '#8A2BE2',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}>
                            {expenseData.amountSettled === 'yes' && (
                              <View style={{
                                height: 8,
                                width: 8,
                                borderRadius: 4,
                                backgroundColor: '#8A2BE2',
                              }} />
                            )}
                          </View>
                          <Text style={{ fontSize: responsiveFontSize(1.6), color: '#000' }}>YES</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          onPress={() => {
                            handleInputChange('amountSettled', 'no');
                            handleInputChange('settlementMode', ''); // Clear settlement mode when No is selected
                            setValidationErrors(prev => ({
                              ...prev,
                              amountSettled: '',
                              settlementMode: '',
                            }));
                          }}
                          style={{ flexDirection: 'row', alignItems: 'center', gap: responsiveWidth(2) }}
                        >
                          <View style={{
                            height: 15,
                            width: 15,
                            borderRadius: 8,
                            borderWidth: 1.5,
                            borderColor: '#8A2BE2',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}>
                            {expenseData.amountSettled === 'no' && (
                              <View style={{
                                height: 8,
                                width: 8,
                                borderRadius: 4,
                                backgroundColor: '#8A2BE2',
                              }} />
                            )}
                          </View>
                          <Text style={{ fontSize: responsiveFontSize(1.6), color: '#000' }}>NO</Text>
                        </TouchableOpacity>
                      </View>
                    </View>

                    {validationErrors.amountSettled && (
                      <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(0) }}>
                        {validationErrors.amountSettled}
                      </Text>
                    )}


                    {/* Settlement Mode - Only show if Amount Settled is YES */}
                    {expenseData.amountSettled === 'yes' && (
                      <View style={{}}>
                        <Text style={{
                          color: '#666',
                          fontSize: responsiveFontSize(1.6),
                          fontWeight: '500',
                          marginTop: responsiveHeight(1),
                          marginBottom: responsiveHeight(1),
                        }}>Settlement mode *</Text>
                        {/* <Dropdown
                        style={{
                          backgroundColor: '#f5f5f5',
                          borderRadius: responsiveWidth(3),
                          paddingHorizontal: responsiveWidth(4),
                          height: responsiveHeight(6),
                          marginBottom: responsiveHeight(1),
                          borderWidth: 0,
                        }}
                        itemTextStyle={{
                          color: '#000',
                          fontSize: responsiveFontSize(1.7),
                          paddingVertical: responsiveHeight(0.5)
                        }}
                        placeholderStyle={{
                          color: '#888',
                          fontSize: responsiveFontSize(1.7),
                          paddingVertical: responsiveHeight(0.5)
                        }}
                        selectedTextStyle={{
                          color: '#000',
                          fontSize: responsiveFontSize(1.7),
                          paddingVertical: responsiveHeight(0.5)
                        }}
                        containerStyle={{
                          borderRadius: responsiveWidth(2),
                          marginHorizontal: responsiveWidth(1),
                          marginVertical: responsiveHeight(0.2),
                          overflow: 'hidden'
                        }}
                        data={[
                          { label: 'Cash', value: 'cash' },
                          { label: 'Online', value: 'online' }
                        ]}
                        labelField="label"
                        valueField="value"
                        placeholder="Select settlement mode"
                        value={expenseData.settlementMode}
                        onChange={item => {
                          handleInputChange('settlementMode', item.value);
                          setValidationErrors(prev => ({
                            ...prev,
                            settlementMode: '',
                          }));
                        }}
                        iconStyle={{ tintColor: '#6643b5' }}
                        renderItem={(item, selected) => (
                          <View style={{
                            paddingVertical: responsiveHeight(1),
                            paddingHorizontal: responsiveWidth(3),
                            borderRadius: responsiveWidth(2),
                            backgroundColor: selected ? '#E194D3' : 'transparent'
                          }}>
                            <Text style={{
                              color: selected ? '#000' : '#000',
                              fontSize: responsiveFontSize(1.7),
                              paddingVertical: responsiveHeight(0.5),
                              paddingLeft: responsiveWidth(2),
                            }}>
                              {item.label}
                            </Text>
                          </View>
                        )}
                      /> */}
                        <View style={{ marginBottom: responsiveHeight(1) }}>
                          <DropdownComponentUI
                            data={[
                              { label: 'Cash', value: 'cash' },
                              { label: 'Online', value: 'online' }
                            ]}
                            value={expenseData.settlementMode}
                            placeholder="Select settlement mode"
                            onChange={item => {
                              handleInputChange('settlementMode', item.value);
                              setValidationErrors(prev => ({
                                ...prev,
                                settlementMode: '',
                              }));
                            }}
                            showSearch={false}
                            labelField="label"
                            valueField="value"
                            maxHeight={300}
                            widthPercent={84.5}
                          />
                        </View>
                        {validationErrors.settlementMode && (
                          <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                            {validationErrors.settlementMode}
                          </Text>
                        )}
                      </View>
                    )}

                    {/* Settlement Date - Only show if Amount Settled is YES */}
                    {expenseData.amountSettled === 'yes' && (
                      <View style={{}}>
                        <Text style={{
                          color: '#666',
                          fontSize: responsiveFontSize(1.6),
                          fontWeight: '500',
                          marginTop: responsiveHeight(1),
                          marginBottom: responsiveHeight(1),
                        }}>Settlement date *</Text>
                        <TouchableOpacity
                          style={{
                            backgroundColor: '#f5f5f5',
                            borderRadius: responsiveWidth(3),
                            paddingHorizontal: responsiveWidth(4),
                            height: responsiveHeight(6),
                            justifyContent: 'center',
                            marginBottom: validationErrors.settlementDate ? responsiveHeight(0.5) : responsiveHeight(1),
                          }}
                          onPress={() => {
                            setShowSettlementDatePicker(true);
                            setValidationErrors(prev => ({
                              ...prev,
                              settlementDate: ''
                            }));
                          }}
                        >
                          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Text style={{
                              fontSize: responsiveFontSize(1.7),
                              color: expenseData.settlementDate ? '#000' : '#888',
                            }}>
                              {expenseData.settlementDate || 'Select settlement date'}
                            </Text>
                            <Image
                              source={require('../../assets/Icons/inputfieldCalendar.png')}
                              style={{ width: 20, height: 20, opacity: 0.5 }}
                            />
                          </View>
                        </TouchableOpacity>
                        {validationErrors.settlementDate && (
                          <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                            {validationErrors.settlementDate}
                          </Text>
                        )}
                      </View>
                    )}

                    {/* Description */}
                    <View style={{}}>
                      <Text style={{
                        color: '#666',
                        fontSize: responsiveFontSize(1.6),
                        fontWeight: '500',
                        marginTop: responsiveHeight(1),
                        marginBottom: responsiveHeight(1),
                      }}>Description</Text>
                      <TextInput
                        style={{
                          backgroundColor: '#f5f5f5',
                          borderRadius: responsiveWidth(3),
                          paddingHorizontal: responsiveWidth(4),
                          height: responsiveHeight(6),
                          marginBottom: responsiveHeight(1),
                          fontSize: responsiveFontSize(1.7),
                          borderWidth: 0,
                          color: '#000',
                          fontWeight: '400'
                        }}
                        placeholder="Enter description"
                        placeholderTextColor="#888"
                        onChangeText={text => handleInputChange('expenseDescription', text)}
                        value={expenseData.expenseDescription}
                      />
                      {validationErrors.expenseDescription && (
                        <Text style={{
                          color: 'red',
                          fontSize: responsiveFontSize(1.4),
                          marginBottom: responsiveHeight(1),
                          marginLeft: responsiveWidth(0)
                        }}>
                          {validationErrors.expenseDescription}
                        </Text>
                      )}
                    </View>

                    {/* Receipt Upload */}
                    <View style={{}}>
                      <Text style={{
                        color: '#666',
                        fontSize: responsiveFontSize(1.6),
                        fontWeight: '500',
                        marginTop: responsiveHeight(1),
                        marginBottom: responsiveHeight(1),
                      }}>Receipt</Text>
                      <TouchableOpacity
                        // onPress={handleImageUpload}
                        onPress={async () => {
                          handleImageUpload();
                          showToast(
                            'Success',
                            'Receipt uploaded successfully',
                            'success'
                          );
                        }}
                        style={{
                          flexDirection: 'row',
                          backgroundColor: '#f5f5f5',
                          borderRadius: responsiveWidth(3),
                          paddingHorizontal: responsiveWidth(4),
                          height: responsiveHeight(6),
                          marginBottom: responsiveHeight(1),
                          alignItems: 'center'
                        }}
                      >
                        <Ionicons
                          name="cloud-upload-outline"
                          size={20}
                          color="grey"
                          style={{ marginRight: 10 }}
                        />
                        <Text style={{ color: receiptPreview ? '#000' : '#888', fontSize: responsiveFontSize(1.7) }}>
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
                    </View>
                  </ScrollView>
                </ScrollView>
              </View>
              {/* Buttons Row */}
              <View style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                backgroundColor: '#fff',
                marginTop: responsiveHeight(-8),
                marginBottom: responsiveHeight(0),
                padding: 8,
                gap: 2,
              }}>
                <TouchableOpacity
                  style={{
                    backgroundColor: '#fff',
                    borderRadius: 10,
                    borderWidth: 1.5,
                    borderColor: '#E8E7E7',
                    flex: 1,
                    height: responsiveHeight(6),
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginHorizontal: responsiveWidth(2),
                    marginRight: 6,
                  }}
                  onPress={toggleModal}
                >
                  <Text style={{ color: '#888282', fontWeight: '700', fontSize: responsiveFontSize(2) }}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={{ flex: 1, height: responsiveHeight(6), borderRadius: 10, overflow: 'hidden', marginHorizontal: responsiveWidth(2), }}
                  onPress={() => { debouncedHandleSubmit(); }}
                  disabled={isAdding || isExpenseNameTooLong || isDescriptionTooLong}
                >
                  <LinearGradient
                    colors={['#273186', '#E194D3']}
                    start={{ x: 0.1, y: 0.1 }}
                    end={{ x: 1, y: 0.5 }}
                    style={{
                      borderRadius: responsiveWidth(2),
                      height: responsiveHeight(6),
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                  >
                    <Text style={{ color: '#fff', fontWeight: '700', fontSize: responsiveFontSize(2) }}>
                      {isAdding ? 'Adding...' : 'Add'}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </Modal>
          )}

          {/* Add Category Modal */}
          <Modal
            isVisible={showAddCategoryModal}
            useNativeDriver={true}
            hideModalContentWhileAnimating={true}
            animationIn="slideInUp"
            animationOut="slideOutDown"
            animationInTiming={300}
            animationOutTiming={300}
            // onBackdropPress={() => {
            //   setShowAddCategoryModal(false);
            //   resetCategoryModal();
            // }}
            style={{
              margin: 0,
              justifyContent: 'flex-end',
              marginHorizontal: responsiveWidth(4),
            }}
          >
            <View style={{
              backgroundColor: '#fff',
              borderTopLeftRadius: responsiveWidth(4),
              borderTopRightRadius: responsiveWidth(4),
              overflow: 'hidden',
              maxHeight: responsiveHeight(60),
              width: '100%',
            }}>
              {/* Gradient Header */}
              <LinearGradient
                colors={['#273186', '#E194D3']}
                start={{ x: 0.1, y: 0.1 }}
                end={{ x: 1, y: 0.5 }}
                style={{
                  paddingVertical: responsiveHeight(2),
                  borderTopLeftRadius: responsiveWidth(4),
                  borderTopRightRadius: responsiveWidth(4),
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ color: '#fff', fontSize: responsiveFontSize(2), fontWeight: '600' }}>
                  Add Category
                </Text>
              </LinearGradient>

              <View style={{ padding: responsiveWidth(5), backgroundColor: '#fff', paddingHorizontal: responsiveWidth(3), }}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  marginBottom: responsiveHeight(1),
                }}>Expense category *</Text>
                <TextInput
                  style={{
                    backgroundColor: '#F5F5F8',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    // marginBottom: categoryError ? 8 : 16,
                    marginBottom: responsiveHeight(1),
                    fontSize: responsiveFontSize(1.8),
                    color: '#000',
                    borderWidth: 0,
                    borderColor: categoryError ? 'red' : 'transparent',
                  }}
                  placeholder="Enter category name"
                  placeholderTextColor={'grey'}
                  value={newCategory}
                  onChangeText={(text) => {
                    setNewCategory(text);
                    // setCategoryError('');
                    if (text.trim().length > 50) {
                      setCategoryError("Category name cannot exceed 50 characters");
                    } else {
                      setCategoryError('');
                    }
                  }}
                />
                {categoryError && (
                  <Text style={{
                    color: 'red',
                    fontSize: responsiveFontSize(1.5), // Smaller font
                    marginTop: responsiveHeight(0), // Reduced margin
                    marginBottom: responsiveHeight(1), // Reduced margin
                    marginLeft: responsiveWidth(1),
                  }}>
                    {categoryError}
                  </Text>
                )}

                <View style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingHorizontal: responsiveWidth(0), // Reduced padding
                  borderTopColor: '#f0f0f0',
                  backgroundColor: '#fff',
                  marginTop: responsiveHeight(1),
                  gap: 4,
                }}>
                  <TouchableOpacity
                    disabled={isAdding}
                    style={[
                      {
                        backgroundColor: '#fff',
                        borderRadius: 10,
                        borderWidth: 1.5,
                        borderColor: '#E8E7E7',
                        flex: 1,
                        height: responsiveHeight(6),
                        justifyContent: 'center',
                        alignItems: 'center',
                        // marginHorizontal: responsiveWidth(2),
                        marginRight: 6,
                      },
                      isAdding && { opacity: 0.5 }
                    ]}
                    onPress={() => {
                      resetCategoryModal();
                      setShowAddCategoryModal(false);
                    }}
                  >
                    <Text style={{
                      color: '#888282',
                      fontSize: responsiveFontSize(1.9),
                      fontWeight: '800',
                      textAlign: 'center',
                    }}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={{ flex: 1, height: responsiveHeight(6), borderRadius: 10, overflow: 'hidden', }}
                    onPress={handleAddCategory}
                    disabled={isAdding}
                  >
                    <LinearGradient
                      colors={['#273186', '#E194D3']}
                      start={{ x: 0.1, y: 0.1 }}
                      end={{ x: 1, y: 0.5 }}
                      style={{
                        borderRadius: responsiveWidth(2),
                        height: responsiveHeight(6),
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}
                    >
                      <Text style={{
                        color: 'white',
                        fontSize: responsiveFontSize(1.9),
                        fontWeight: '800',
                        textAlign: 'center',
                      }}>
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
                  const selectedDate = new Date(day.year, day.month - 1, day.day);
                  if (selectedDate > today) {
                    Toast.show({
                      type: 'error',
                      text1: 'Cannot select future dates',
                      position: 'bottom'
                    });
                    return;
                  }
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
                maxDate={today.toISOString().split('T')[0]}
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

          {/* Keep the DateTimePicker for native date selection - moved outside modal */}
          {/* {showDatePicker && (
            <DateTimePicker
              value={selectedDate || new Date()}
              mode="date"
              display="default"
              maximumDate={today}
              onChange={(event, date) => {
                // console.log('DateTimePicker onChange triggered:', event.type, date);
                setShowDatePicker(false);
                if (event.type === 'set' && date) {
                  setSelectedDate(date);
                  const formattedDate = moment(date).format('DD/MM/YYYY');
                  setExpenseData(prev => ({
                    ...prev,
                    expenseCreatedDate: formattedDate
                  }));
                  if (validationErrors.expenseCreatedDate) {
                    setValidationErrors(prev => ({
                      ...prev,
                      expenseCreatedDate: ''
                    }));
                  }
                }
              }}
            />
          )} */}

          {showDatePicker && (
            <DateTimePicker
              value={expenseData.expenseCreatedDate
                ? new Date(
                  parseInt(expenseData.expenseCreatedDate.split('/')[2]), // year
                  parseInt(expenseData.expenseCreatedDate.split('/')[1]) - 1, // month (0-indexed)
                  parseInt(expenseData.expenseCreatedDate.split('/')[0]) // day
                )
                : new Date()}
              mode="date"
              display="default"
              onChange={(event, date) => {
                setShowDatePicker(false);
                if (event.type === 'set' && date) {
                  const formattedDate = moment(date).format('DD/MM/YYYY');
                  setExpenseData(prev => ({
                    ...prev,
                    expenseCreatedDate: formattedDate
                  }));
                  if (validationErrors.expenseCreatedDate) {
                    setValidationErrors(prev => ({
                      ...prev,
                      expenseCreatedDate: ''
                    }));
                  }
                }
              }}
            />
          )}
          {/* Settlement Date Picker */}
          {/* {showSettlementDatePicker && (
            <DateTimePicker
              value={selectedDate || new Date()}
              mode="date"
              display="default"
              maximumDate={today}
              onChange={(event, date) => {
                setShowSettlementDatePicker(false);
                if (event.type === 'set' && date) {
                  const formattedDate = moment(date).format('DD/MM/YYYY');
                  setExpenseData(prev => ({
                    ...prev,
                    settlementDate: formattedDate
                  }));
                  if (validationErrors.settlementDate) {
                    setValidationErrors(prev => ({
                      ...prev,
                      settlementDate: ''
                    }));
                  }
                }
              }}
            />
          )} */}

          {showSettlementDatePicker && (
            <DateTimePicker
              value={expenseData.settlementDate
                ? new Date(
                  parseInt(expenseData.settlementDate.split('/')[2]), // year
                  parseInt(expenseData.settlementDate.split('/')[1]) - 1, // month (0-indexed)
                  parseInt(expenseData.settlementDate.split('/')[0]) // day
                )
                : new Date()}
              mode="date"
              display="default"
              onChange={(event, date) => {
                setShowSettlementDatePicker(false);
                if (event.type === 'set' && date) {
                  const formattedDate = moment(date).format('DD/MM/YYYY');
                  setExpenseData(prev => ({
                    ...prev,
                    settlementDate: formattedDate
                  }));
                  if (validationErrors.settlementDate) {
                    setValidationErrors(prev => ({
                      ...prev,
                      settlementDate: ''
                    }));
                  }
                }
              }}
            />
          )}

          {/* Custom Date Picker Modal */}
          {showCustomDatePicker && (
            <DateTimePicker
              value={customDatePickerType === 'start' ? (customStartDate || new Date()) : (customEndDate || new Date())}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={handleCustomDateChange}
              // maximumDate={new Date()}
              minimumDate={customDatePickerType === 'end' && customStartDate ? customStartDate : undefined}
            />
          )}
        </View>
      </KeyboardAvoidingView>
      <CustomToastModal />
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
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuButton: {
    marginLeft: responsiveWidth(4),
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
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
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
  },
  searchContainer: {
    height: responsiveHeight(5.5),
    backgroundColor: '#F5F5F8',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(2),
    marginTop: responsiveHeight(2),
    marginHorizontal: responsiveWidth(5.2),
    marginBottom: responsiveHeight(1),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  searchIcon: {
    width: responsiveWidth(5),
    height: responsiveWidth(5),
    // color: '#7A92A5',
    marginHorizontal: responsiveWidth(2),
    resizeMode: 'contain',
    opacity: 0.7
  },
  searchInput: {
    flex: 1,
    fontSize: responsiveFontSize(1.7),
    color: '#1A1A1A',
    fontWeight: '400',
    paddingVertical: 0,
    paddingTop: 0,
    paddingBottom: 0,
    marginTop: 0,
    marginBottom: 0,
    height: responsiveHeight(5.5),
  },
  AddButtonContainer: {
    position: 'absolute',
    bottom: responsiveHeight(25),
    right: responsiveWidth(10),
    alignItems: 'center',
    justifyContent: 'center',
  },
  AddButtonCircular: {
    height: responsiveHeight(6),
    width: responsiveHeight(6),
    borderRadius: responsiveHeight(3),
    alignItems: 'center',
    justifyContent: 'center',
  },
  AddText: {
    color: '#fff',
    fontSize: responsiveFontSize(3.5),
    fontWeight: '400',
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
    backgroundColor: '#F3EEFF',
    paddingHorizontal: responsiveWidth(3),
    paddingVertical: responsiveHeight(0.5),
    borderRadius: 16,
    alignSelf: 'flex-start',
    marginBottom: responsiveHeight(1),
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
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(2),
  },
  dateRangeTabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 4,
    // marginBottom: responsiveHeight(2),
  },
  dateRangeTab: {
    flex: 1,
    paddingVertical: responsiveHeight(1.5),
    alignItems: 'center',
    borderRadius: 10,
  },
  activeDateRangeTab: {
    backgroundColor: '#E194D3',
  },
  dateRangeTabText: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
    fontWeight: '500',
  },
  activeDateRangeTabText: {
    color: '#fff',
    fontWeight: '600',
  },
  customDateContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    // paddingHorizontal: '5%',
    marginTop: responsiveHeight(1),
    marginBottom: responsiveHeight(0),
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
  datePickerText: {
    color: '#000',
    marginLeft: 8,
    fontSize: 12,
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
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    top: responsiveHeight(20),
  },
  expenseCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: responsiveWidth(2),
    paddingHorizontal: responsiveWidth(3.2),
    marginBottom: responsiveHeight(1),
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginHorizontal: responsiveWidth(7),
    marginTop: responsiveHeight(0.5),
  },
  expenseCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: responsiveHeight(1),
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
    fontSize: responsiveFontSize(2),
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    height: responsiveHeight(40),
    paddingTop: responsiveHeight(3),
    paddingBottom: responsiveHeight(2),
    // backgroundColor: 'red'
  },
  loadingText: {
    color: '#8A2BE2',
    fontSize: responsiveFontSize(1.6),
    fontWeight: '500',
    marginTop: 5,
  },
  emptyContainer: {
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(4),
    paddingTop: responsiveHeight(8),
    paddingBottom: responsiveHeight(15),
    // backgroundColor: 'red'
  },
  emptyImage: {
    height: responsiveHeight(12),
    width: responsiveWidth(25),
    marginBottom: responsiveHeight(1),
  },
  emptyTitle: {
    color: '#000',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: responsiveHeight(1),
  },
  emptySubtitle: {
    color: 'grey',
    textAlign: 'center',
    lineHeight: 18,
    fontSize: responsiveFontSize(1.5),
    paddingHorizontal: responsiveWidth(2),
  },
  expenseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: responsiveHeight(1),
  },
  paymentStatusBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: responsiveWidth(2),
    paddingVertical: responsiveHeight(0.5),
    borderRadius: 12,
  },
  paidStatus: {
    backgroundColor: '#E8F5E9', // Light green for paid
  },
  pendingStatus: {
    backgroundColor: '#FFEBEE', // Light red for pending
  },
  paymentStatusText: {
    fontSize: 12,
    color: '#4CAF50', // Green text for paid
  },
  // For pending status, you might want to add this:
  pendingText: {
    color: '#f44336', // Red text for pending
  },
  categoryTagText: {
    color: '#6643B5',
    fontSize: responsiveFontSize(1.4),
    fontWeight: '500',
  },
  expenseFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateIcon: {
    width: responsiveWidth(5),
    height: responsiveWidth(5),
    marginTop: responsiveHeight(0.5),
    color: '#6643B5',
    marginRight: responsiveWidth(1),
  },
  dateText: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
  },
  priceContainer: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  priceText: {
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
    color: '#1A1A1A',
    marginRight: responsiveWidth(2),
  },
  cardContainer: {
    padding: responsiveWidth(3),
    marginTop: responsiveHeight(0.5),
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: responsiveHeight(1.5),
  },
  card: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: responsiveWidth(4),
    marginHorizontal: responsiveWidth(2),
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
    textAlign: 'center',
  },
  cardValue: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: 'bold',
    color: '#2D2D2D',
    textAlign: 'center',
  },
});

export default ExpenseCreate;
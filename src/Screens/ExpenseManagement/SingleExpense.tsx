import React, { useContext, useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {
  getSingleExpense,
  UpdateExpense,
  DeleteExpense,
  getExpenseCategories,
  UpdateExpenseCategory,
  getSingleExpenseCategory,
  createExpenseCategory,
  getAllEmployeeList,
} from '../../Store/Api';
import { RootStackParamList } from '../../Navigation/AuthStack'; // Adjust import path if needed
import AppProfileScreenHeader from '../../@ui/app-header/AppProfileScreenHeader';
import { ActivityIndicator } from 'react-native-paper';
import { AuthContext } from '../Context/authContext';
import Share from 'react-native-share';
import RNFS from 'react-native-fs';
import { PermissionsAndroid, Platform, Alert } from 'react-native';
import RNFetchBlob from 'rn-fetch-blob';
import Modal from 'react-native-modal';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Dropdown } from 'react-native-element-dropdown';
import { launchImageLibrary } from 'react-native-image-picker';
import Toast from 'react-native-toast-message';
import { Category } from '..';
import * as yup from 'yup'
import moment from 'moment';
import DateTimePicker from '@react-native-community/datetimepicker';
import Ionicons from 'react-native-vector-icons/Ionicons';
import DropdownComponent from 'react-native-element-dropdown/lib/typescript/components/Dropdown';
import DropdownComponentUI from '../../@ui/dropdownUI/DropdownComponent';
import { CustomToastModal, showToast } from '../../@ui/CustomToast/CustomToastModal';

// interface ExpenseData {
//   expenseId: string;
//   customerId: string;
//   salonId: string;
//   expenseName: string;
//   expenseCategoryName: string;
//   expenseAmount: string;
//   expenseReceipt: string;
//   expenseDescription: string;
//   expenseCreatedDate: string;
//   paymentStatus: string;
//   paymentMode: string;
//   expensePaidBy: string;
//   categoryId?: string;
//   expenseCategoryId?: string;
//   category?: {
//     categoryId: string;
//     expenseCategoryName: string;
//   };
//   amountSettled?: string; // Add new field for amount settled
//   settlementMode?: string; // Add new field for settlement mode
//   settlementDate?: string; // Add new field for settlement date
// }
interface ExpenseData {
  expenseId: string;
  customerId: string;
  salonId: string;
  expenseName: string;
  expenseCategoryName: string;
  expenseAmount: string | number;
  expenseReceipt: string;
  expenseDescription: string;
  expenseCreatedDate: string;
  paymentStatus?: string;  // Not in response but used in your code
  paymentMode: string;
  expensePaidBy?: string;  // Not in response but used in your code
  categoryId?: string;
  expenseCategoryId?: string;
  category?: {
    categoryId: string;
    expenseCategoryName: string;
  };
  amountSettled?: string;
  settlementMode?: string;
  settlementDate?: string;
  paidBy?: {  // From response
    employeeId: string;
    employeeName: string;
  };
  SettlementStatus?: string;  // From response
  SettlementDate?: string;    // From response
  expenseStatus?: string;    // From response
  dateCreated?: string;      // From response
  lastModified?: string;     // From response
}

interface ErrorState {
  expenseCategoryName: string;
  expenseName: string;
  expenseAmount: string;
  expenseCreatedDate: string;
  amountSettled: string; // Add validation for amount settled
  settlementMode: string; // Add validation for settlement mode
  settlementDate: string; // Add validation for settlement date
  expenseDescription: string;
}

type ExpenseCreateStackParamList = {
  ExpenseCreate: undefined;
  SingleExpense: {
    expense: ExpenseData;
    refreshExpenseList: () => Promise<void>;
  };
};

const SingleExpenseScreen = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<ExpenseCreateStackParamList>>();
  const route =
    useRoute<RouteProp<ExpenseCreateStackParamList, 'SingleExpense'>>();
  const [org, setOrg]: any = useContext(AuthContext);

  // All useState hooks
  const [expenseCategoryName, setExpenseCategoryName] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showSettlementDatePicker, setShowSettlementDatePicker] = useState(false);

  const [settlementData, setSettlementData] = useState({
    amountSettled: 'no',
    settlementDate: '',
    paymentStatus: 'Due'
  });
  const [showCustomDatePicker, setShowCustomDatePicker] = useState(false);
  const [customStartDate, setCustomStartDate] = useState<Date | null>(null);
  const [customEndDate, setCustomEndDate] = useState<Date | null>(null);
  const [customDatePickerType, setCustomDatePickerType] = useState<'start' | 'end' | null>(null);
  const [editExpenseData, setEditExpenseData] = useState({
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
    amountSettled: '', // Add new field for amount settled
    settlementMode: '', // Add new field for settlement mode
    settlementDate: '', // Add new field for settlement date
  });
  const [formData, setFormData] = useState({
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
    amountSettled: '', // Add new field for amount settled
    settlementMode: '', // Add new field for settlement mode
    settlementDate: '', // Add new field for settlement date
  });
  const [showDropdown, setShowDropdown] = useState(false);
  const [receiptBase64, setReceiptBase64] = useState<string | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const [receiptFileName, setReceiptFileName] = useState<string | null>(null);
  const [errors, setErrors] = useState<ErrorState>({
    expenseCategoryName: '',
    expenseName: '',
    expenseAmount: '',
    expenseCreatedDate: '',
    amountSettled: '', // Add validation for amount settled
    settlementMode: '', // Add validation for settlement mode
    settlementDate: '', // Add validation for settlement date
    expenseDescription: '',
  });
  const [categoryError, setCategoryError] = useState('');

  //Categories
  const [categories, setCategories] = useState<
    { categoryId: string; categoryName: string }[]
  >([]);
  const [selectedCategory, setSelectedCategory] = useState<{
    categoryId: string;
    categoryName: string;
  } | null>(null);
  const [categoryDetails, setCategoryDetails] = useState<any>(null);
  const [newCategory, setNewCategory] = useState('');
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [isLoadingCategories, setIsLoadingCategories] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  // Employee list state
  const [employeeList, setEmployeeList] = useState<any[]>([]);
  const [isLoadingEmployees, setIsLoadingEmployees] = useState(false);
  const [selectedPaidByEmployee, setSelectedPaidByEmployee] = useState<any>(null);

  // Other state
  const [expenseDetails, setExpenseDetails] = useState<any>(null);
  const [receiptImage, setReceiptImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [salonId, setSalonId] = useState<string | null>('');
  const [customerId, setcustomerId] = useState<string | null>('');
  const [idSalon, setIdSalon] = useState<any>();

  // Route params
  const expense = route.params?.expense || {};
  const expenseId = expense?.expenseId; // Extracting expenseId properly
  const expenseCreatedDate = expense?.expenseCreatedDate;

  // Variables
  let customerIdw: any;
  let salonIds: any;

  // console.log('Route Params:', route.params);

  //use effect for edit form
  // useEffect(() => {
  //   if (route.params?.expense) {
  //     const expense = route.params.expense;
  //     // Parse the date string to Date object
  //     const [day, month, year] = expense.expenseCreatedDate.split('/');
  //     const parsedDate = new Date(
  //       parseInt(year), // year
  //       parseInt(month) - 1, // month (0-based)
  //       parseInt(day) // day
  //     );
  //     setSelectedDate(parsedDate);

  //     setEditExpenseData({
  //       customerId: expense.customerId,
  //       salonId: expense.salonId,
  //       expenseName: expense.expenseName,
  //       expenseCategoryName: expense.expenseCategoryName,
  //       expenseAmount: expense.expenseAmount.toString(),
  //       expenseReceipt: expense.expenseReceipt,
  //       expenseDescription: expense.expenseDescription || '',
  //       expenseCreatedDate: expense.expenseCreatedDate,
  //       paymentStatus: expense.paymentStatus,
  //       paymentMode: expense.paymentMode,
  //       expensePaidBy: expense.expensePaidBy || 'Self',
  //       amountSettled: expense.amountSettled || 'no', // Default to 'no' if not set
  //       settlementMode: expense.settlementMode || '', // Default to empty if not set
  //       settlementDate: expense.settlementDate || '', // Default to empty if not set
  //     });
  //   }
  // }, [route.params?.expense]);

  useEffect(() => {
    if (route.params?.expense) {
      const expense = route.params.expense;
      // Parse the date string to Date object
      const [day, month, year] = expense.expenseCreatedDate.split('/');
      const parsedDate = new Date(
        parseInt(year), // year
        parseInt(month) - 1, // month (0-based)
        parseInt(day) // day
      );
      setSelectedDate(parsedDate);

      // Determine if amount is settled based on SettlementStatus
      const isSettled = expense.SettlementStatus === 'pay';

      setEditExpenseData({
        customerId: expense.customerId,
        salonId: expense.salonId,
        expenseName: expense.expenseName,
        expenseCategoryName: expense.category?.expenseCategoryName || '',
        expenseAmount: expense.expenseAmount.toString(),
        expenseReceipt: expense.expenseReceipt,
        expenseDescription: expense.expenseDescription || '',
        expenseCreatedDate: expense.expenseCreatedDate,
        paymentStatus: isSettled ? 'Paid' : 'Due',
        paymentMode: expense.paymentMode,
        expensePaidBy: expense.paidBy?.employeeName || 'Self',
        amountSettled: isSettled ? 'yes' : 'no',
        settlementMode: isSettled ? expense.paymentMode : '',
        settlementDate: isSettled ? expense.SettlementDate : '',
      });

      // Set selected employee if paidBy exists
      if (expense.paidBy) {
        setSelectedPaidByEmployee({
          label: expense.paidBy.employeeName,
          value: expense.paidBy.employeeId
        });
      }

      // Update settlement data state
      setSettlementData({
        amountSettled: isSettled ? 'yes' : 'no',
        settlementDate: expense.SettlementDate || '',
        paymentStatus: isSettled ? 'Paid' : 'Due'
      });
    }
  }, [route.params?.expense]);

  useEffect(() => {
    // Sync payment status between expenseDetails and editExpenseData
    if (expenseDetails?.SettlementStatus && editExpenseData.paymentStatus) {
      const isPaid = expenseDetails.SettlementStatus.toLowerCase() === 'paid';
      if ((isPaid && editExpenseData.amountSettled !== 'yes') ||
        (!isPaid && editExpenseData.amountSettled !== 'no')) {
        setEditExpenseData(prev => ({
          ...prev,
          amountSettled: isPaid ? 'yes' : 'no',
          paymentStatus: isPaid ? 'Paid' : 'Due'
        }));
      }
    }
  }, [expenseDetails, editExpenseData.paymentStatus]);

  useEffect(() => {
    const fetchExpenseDetails = async () => {
      try {
        setLoading(true);

        if (!expenseId || !expenseCreatedDate) {
          console.error('Error: Expense ID or Date is missing.');
          return;
        }

        const storedCustomerId = await AsyncStorage.getItem('customerId');
        const currentSalonId = org?.salonId;

        if (!storedCustomerId || !currentSalonId || !expenseId) {
          console.error('Customer ID or Salon ID is missing');
          return;
        }

        setcustomerId(storedCustomerId);
        setSalonId(currentSalonId);

        const response = await getSingleExpense(
          storedCustomerId,
          currentSalonId,
          expenseId,
          expenseCreatedDate
        );
        console.log("Response: ", JSON.stringify(response, null, 2));

        if (response?.data?.expense) {
          const expense = response.data.expense;
          setExpenseDetails(expense);

          // ✅ Handle category array safely
          const categoryArray = expense.category;
          // if (Array.isArray(categoryArray) && categoryArray.length > 0) {
          //   const category = categoryArray[0];
          //   const { categoryId, expenseCategoryName } = category;

          //   const categoryObj = {
          //     categoryId,
          //     categoryName: expenseCategoryName,
          //   };

          //   setSelectedCategory(categoryObj);
          //   setCategoryDetails(categoryObj);
          //   setEditExpenseData(prev => ({
          //     ...prev,
          //     expenseCategoryName,
          //     categoryId,
          //   }));
          // }

          // ✅ Handle receipt image if exists
          if (expense.category && typeof expense.category === 'object') {
            const { categoryId, expenseCategoryName } = expense.category;

            const categoryObj = {
              categoryId,
              categoryName: expenseCategoryName,
            };

            setSelectedCategory(categoryObj);
            setCategoryDetails(categoryObj);
            setEditExpenseData(prev => ({
              ...prev,
              expenseCategoryName,
              categoryId,
            }));
          }


          const expenseReceipt = expense.expenseReceipt;
          if (expenseReceipt) {
            const imageBase64 = `data:image/jpeg;base64,${expenseReceipt}`;
            setReceiptImage(imageBase64);
          } else {
            console.warn('No receipt image found.');
            setReceiptImage(null);
          }
        }
      } catch (error) {
        console.error('Error fetching expense details: ', error);
      } finally {
        setLoading(false);
      }
    };

    fetchExpenseDetails();
  }, [expenseId, org?.salonId, expenseCreatedDate]);

  useEffect(() => {
    getSalonIdFromLocalStorage();
  }, []);

  useEffect(() => {
    const fetchCategoryDetails = async () => {
      try {
        // if (!expense?.expenseCategoryName) return;
        if (!expense?.expenseCategoryId) return;

        const storedCustomerId = await AsyncStorage.getItem('customerId');
        const storedSalonId = await AsyncStorage.getItem('salonId');

        if (!storedCustomerId || !storedSalonId) return;

        const response = await getSingleExpenseCategory(
          storedCustomerId,
          storedSalonId,
          // expense.categoryId,
          expense?.expenseCategoryId
        );

        if (response?.data) {
          setCategoryDetails(response.data);
          setSelectedCategory({
            categoryId: response.data.expenseCategoryId,
            categoryName: response.data.expenseCategoryName,
          });
          setEditExpenseData(prev => ({
            ...prev,
            expenseCategoryName: response.data.expenseCategoryName,
            categoryId: response.data.expenseCategoryId
          }));
        }
      } catch (error) {
        console.error('Error fetching category details:', error);
      }
    };

    fetchCategoryDetails();
  }, [expense?.expenseCategoryName]);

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

  // Add useEffect to fetch employees when component mounts
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        setIsLoadingEmployees(true);
        const storedCustomerId = await AsyncStorage.getItem('customerId');
        const storedSalonId = await getSalonId();

        if (storedCustomerId && storedSalonId) {
          const response = await getAllEmployeeList(storedCustomerId, storedSalonId);
          if (response?.data) {
            const activeEmployees = response.data.filter(
              (employee: any) => employee.employeeStatus === 'active'
            );
            setEmployeeList(activeEmployees);
          }
        }
      } catch (error) {
        console.error('Error fetching employees:', error);
      } finally {
        setIsLoadingEmployees(false);
      }
    };

    fetchEmployees();
  }, []);

  useEffect(() => {
    console.log('🎯 selectedCategory changed:', selectedCategory);
  }, [selectedCategory]);

  // Add useEffect to initialize settlement data when expense loads
  useEffect(() => {
    if (expense) {
      const isPaid = expense.paymentStatus?.toLowerCase() === 'paid';
      setSettlementData({
        amountSettled: isPaid ? 'yes' : 'no',
        settlementDate: expense.settlementDate || '',
        paymentStatus: isPaid ? 'Paid' : 'Due'
      });


    }
  }, [expense]);

  // Add getSalonIdFromLocalStorage function definition here
  const getSalonIdFromLocalStorage = async () => {
    try {
      customerIdw = await AsyncStorage.getItem('customerId');
      salonIds = await AsyncStorage.getItem('salonId');
      const category = await AsyncStorage.getItem('selectedCategory');
      if (category !== null) {
        setExpenseCategoryName(category); // Fix: use setExpenseCategoryName
      }

      setSalonId(idSalon);
      setcustomerId(customerIdw);
    } catch (err) {
      console.log(err);
    }
  };

  //Get salon Id to fetch salon id easily
  const getSalonId = async () => {
    try {
      // Try to get salonId from AsyncStorage first
      const storedSalonId = await AsyncStorage.getItem('salonId');
      if (storedSalonId) {
        return storedSalonId;
      }

      // If not in AsyncStorage, try to get from org context
      if (org?.salonId) {
        return org.salonId;
      }

      // If still not found, try to get from component state
      if (idSalon) {
        return idSalon;
      }

      throw new Error('Salon ID not found in any storage location');
    } catch (error) {
      console.error('Error fetching salon ID:', error);
      throw error;
    }
  };

  const formatIndianCurrency = (amount: number | string) => {
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }).format(numAmount);
  };

  const resetCategoryModal = () => {
    setNewCategory('');
    setCategoryError('');
  };

  // Image sharing
  const shareReceipt = async () => {
    if (!receiptImage) {
      alert('No receipt image available to share.');
      return;
    }
    try {
      await Share.open({
        url: receiptImage, // Base64 image or direct URL
        type: 'image/jpeg',
        failOnCancel: false,
      });
    } catch (error) {
      console.error('Error sharing receipt:', error);
    }
  };


  // const handleEditPress = async () => {
  //   try {
  //     setIsEditModalVisible(true);
  //     const expense = route.params?.expense;

  //     if (!expense) return;

  //     // Determine if amount is settled based on SettlementStatus
  //     const isSettled = expense.SettlementStatus?.toLowerCase() === 'paid';

  //     // Initialize form data with current expense data
  //     const initialFormData = {
  //       customerId: expense.customerId,
  //       salonId: expense.salonId,
  //       expenseName: expense.expenseName,
  //       expenseCategoryName: expense.category?.expenseCategoryName || '',
  //       expenseAmount: expense.expenseAmount.toString(),
  //       expenseReceipt: expense.expenseReceipt,
  //       expenseDescription: expense.expenseDescription || '',
  //       expenseCreatedDate: expense.expenseCreatedDate,
  //       paymentStatus: isSettled ? 'Paid' : 'Due',
  //       paymentMode: expense.paymentMode ? expense.paymentMode.toLowerCase() : 'cash',
  //       expensePaidBy: expense.paidBy?.employeeName || 'Self',
  //       amountSettled: isSettled ? 'yes' : 'no',
  //       settlementMode: isSettled ? (expense.paymentMode || 'cash') : '',
  //       settlementDate: isSettled ? expense.SettlementDate : '',
  //     };

  //     setEditExpenseData(initialFormData);

  //     // Also update the expenseDetails state to maintain consistency
  //     setExpenseDetails(prev => ({
  //       ...prev,
  //       SettlementStatus: isSettled ? 'paid' : 'due',
  //       paymentStatus: isSettled ? 'Paid' : 'Due'
  //     }));

  //     // Set selected employee if paidBy exists
  //     if (expense.paidBy) {
  //       setSelectedPaidByEmployee({
  //         label: expense.paidBy.employeeName,
  //         value: expense.paidBy.employeeId
  //       });
  //     }

  //     // Set receipt preview if exists
  //     if (expense.expenseReceipt) {
  //       setReceiptPreview(`data:image/jpeg;base64,${expense.expenseReceipt}`);
  //       setReceiptBase64(expense.expenseReceipt);
  //     }
  //   } catch (error) {
  //     console.error('Error in handleEditPress:', error);
  //   }
  // };

  const handleEditPress = async () => {
    try {
      setIsEditModalVisible(true);
      const expense = route.params?.expense;

      if (!expense) return;

      // Determine if amount is settled based on SettlementStatus
      const isSettled = expense.SettlementStatus?.toLowerCase() === 'paid' ||
        expense.SettlementStatus?.toLowerCase() === 'pay';

      setEditExpenseData(prev => ({
        ...prev,
        amountSettled: isSettled ? 'yes' : 'no',
        paymentStatus: isSettled ? 'Paid' : 'Due',
        settlementMode: isSettled ? (expense.paymentMode || 'cash') : '',
        settlementDate: isSettled ? expense.SettlementDate : '',
      }));

      // Initialize form data with current expense data
      const initialFormData = {
        customerId: expense.customerId,
        salonId: expense.salonId,
        expenseName: expense.expenseName,
        expenseCategoryName: expense.category?.expenseCategoryName || '',
        expenseAmount: expense.expenseAmount.toString(),
        expenseReceipt: expense.expenseReceipt,
        expenseDescription: expense.expenseDescription || '',
        expenseCreatedDate: expense.expenseCreatedDate,
        paymentStatus: isSettled ? 'Paid' : 'Due',
        paymentMode: expense.paymentMode ? expense.paymentMode.toLowerCase() : 'cash',
        expensePaidBy: expense.paidBy?.employeeName || 'Self',
        amountSettled: isSettled ? 'yes' : 'no',
        settlementMode: isSettled ? (expense.paymentMode || 'cash') : '',
        settlementDate: isSettled ? expense.SettlementDate : '',
      };

      setEditExpenseData(initialFormData);

      // Set selected employee if paidBy exists
      if (expense.paidBy) {
        setSelectedPaidByEmployee({
          label: expense.paidBy.employeeName,
          value: expense.paidBy.employeeId
        });
      } else {
        // Reset if no employee is selected
        setSelectedPaidByEmployee(null);
      }

      // Set receipt preview if exists
      if (expense.expenseReceipt) {
        setReceiptPreview(`data:image/jpeg;base64,${expense.expenseReceipt}`);
        setReceiptBase64(expense.expenseReceipt);
      }
    } catch (error) {
      console.error('Error in handleEditPress:', error);
    }
  };

  const handleUpdateExpenseAndRefresh = async () => {
    try {
      setIsUpdating(true);

      const storedCustomerId = await AsyncStorage.getItem('customerId');
      const storedSalonId = await getSalonId();

      if (!storedCustomerId || !storedSalonId) {
        throw new Error('Missing required customer ID or salon ID');
      }

      const updateData = {
        ...formData,
        customerId: storedCustomerId,
        salonId: storedSalonId,
        expenseId: expense.expenseId,
        categoryId: selectedCategory?.categoryId,
        expenseCategoryName: selectedCategory?.categoryName,
      };
      const response = await UpdateExpense(updateData);

      if (response?.status === 200) {
        // Update local category details
        setCategoryDetails({
          categoryId: selectedCategory?.categoryId,
          categoryName: selectedCategory?.categoryName,
        });

        // Refresh the expense details
        const refreshedExpense = await getSingleExpense(
          storedCustomerId,
          storedSalonId,
          expense.expenseId,
          expense.expenseCreatedDate
        );

        if (refreshedExpense?.data) {
          setExpenseDetails(refreshedExpense.data);
        }

        setIsEditModalVisible(false);
        Toast.show({
          type: 'success',
          text1: 'Expense updated successfully',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
      }
    } catch (error) {
      console.error('Error updating expense:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleInputChange = (field: keyof ExpenseData, value: string) => {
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

      setEditExpenseData(prev => ({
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

      setEditExpenseData(prev => ({
        ...prev,
        [field]: formattedDate,
      }));
      return;
    }

    // For all other fields, update directly
    setEditExpenseData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const capitalizeFirstLetter = (text: string) => {
    if (!text) return '';
    return text.charAt(0).toUpperCase() + text.slice(1);
  };

  // const handleUpdateExpense = async () => {
  //   try {
  //     console.log('🔍 Starting update process...');
  //     console.log('🔍 Current editExpenseData:', editExpenseData);
  //     console.log('🔍 Selected category:', selectedCategory);

  //     // Clear previous errors
  //     setErrors({
  //       expenseCategoryName: '',
  //       expenseName: '',
  //       expenseAmount: '',
  //       expenseCreatedDate: '',
  //       amountSettled: '',
  //       settlementMode: '',
  //       settlementDate: '',
  //     });

  //     // Validation
  //     let valid = true;
  //     let newErrors: any = {};

  //     if (!editExpenseData.expenseName || editExpenseData.expenseName.trim() === '') {
  //       newErrors.expenseName = 'Expense name is required';
  //       valid = false;
  //     } else if (editExpenseData.expenseName.length > 100) {
  //       newErrors.expenseName = 'Expense name cannot exceed 100 characters';
  //       valid = false;
  //     }

  //     if (!selectedCategory || !selectedCategory.categoryName) {
  //       newErrors.expenseCategoryName = 'Expense category is required';
  //       valid = false;
  //     }

  //     if (!editExpenseData.expenseAmount || editExpenseData.expenseAmount.trim() === '') {
  //       newErrors.expenseAmount = 'Expense amount is required';
  //       valid = false;
  //     }

  //     if (!editExpenseData.expenseCreatedDate || editExpenseData.expenseCreatedDate.trim() === '') {
  //       newErrors.expenseCreatedDate = 'Expense created date is required';
  //       valid = false;
  //     } else if (!moment(editExpenseData.expenseCreatedDate, "DD/MM/YYYY", true).isValid()) {
  //       newErrors.expenseCreatedDate = 'Invalid date format';
  //       valid = false;
  //     }

  //     if (editExpenseData.expenseDescription && editExpenseData.expenseDescription.length > 100) {
  //       newErrors.expenseDescription = 'Description cannot exceed 100 characters';
  //       valid = false;
  //     }

  //     if (!editExpenseData.amountSettled || editExpenseData.amountSettled.trim() === '') {
  //       newErrors.amountSettled = 'Amount settled is required';
  //       valid = false;
  //     }

  //     // Only require settlement mode if amount settled is 'yes'
  //     if (editExpenseData.amountSettled === 'yes' && (!editExpenseData.settlementMode || editExpenseData.settlementMode.trim() === '')) {
  //       newErrors.settlementMode = 'Settlement mode is required when amount is settled';
  //       valid = false;
  //     }

  //     // Only require settlement date if amount settled is 'yes'
  //     if (editExpenseData.amountSettled === 'yes' && (!editExpenseData.settlementDate || editExpenseData.settlementDate.trim() === '')) {
  //       newErrors.settlementDate = 'Settlement date is required when amount is settled';
  //       valid = false;
  //     }

  //     if (!valid) {
  //       console.log('❌ Validation failed:', newErrors);
  //       setErrors(newErrors);
  //       return;
  //     }

  //     console.log('✅ Validation passed, proceeding with update...');

  //     setIsUpdating(true);

  //     const storedCustomerId = await AsyncStorage.getItem('customerId');
  //     const storedSalonId = await getSalonId();

  //     if (!storedCustomerId || !storedSalonId) {
  //       throw new Error('Missing required customer ID or salon ID');
  //     }

  //     const isSettled = editExpenseData.amountSettled === 'yes';
  //     const settlementStatus = isSettled ? 'paid' : 'due'; // Always use 'paid'/'due'

  //     const updateData = {
  //       customerId: storedCustomerId,
  //       salonId: storedSalonId,
  //       expenseId: expense.expenseId,
  //       expenseName: editExpenseData.expenseName,
  //       expenseAmount: parseFloat(editExpenseData.expenseAmount),
  //       expenseDescription: editExpenseData.expenseDescription,
  //       expenseCreatedDate: editExpenseData.expenseCreatedDate,
  //       // paymentMode: editExpenseData.paymentMode,
  //       paymentMode: isSettled ? editExpenseData.settlementMode : (editExpenseData.paymentMode || expense.paymentMode || 'cash'),
  //       expenseReceipt: editExpenseData.expenseReceipt,
  //       categoryId: selectedCategory?.categoryId,
  //       paidBy: selectedPaidByEmployee ? {
  //         employeeId: selectedPaidByEmployee.value,
  //         employeeName: selectedPaidByEmployee.label
  //       } : null,
  //       SettlementStatus: settlementStatus,
  //       paymentStatus: settlementStatus,
  //       SettlementDate: isSettled ? editExpenseData.settlementDate : '',
  //     };

  //     console.log('📤 Sending update data to API:', JSON.stringify(updateData, null, 2));

  //     const response = await UpdateExpense(updateData);
  //     console.log("This is the response: ", JSON.stringify(response, null, 2));

  //     // if (response?.status === 200) {
  //     //   setExpenseDetails(prev => ({
  //     //     ...prev,
  //     //     SettlementStatus: isSettled ? 'paid' : 'due',
  //     //     SettlementDate: isSettled ? editExpenseData.settlementDate : '',
  //     //     paymentStatus: isSettled ? 'paid' : 'due'
  //     //   }));

  //     //   const updatedExpense = {
  //     //     ...expense,
  //     //     expenseName: editExpenseData.expenseName,
  //     //     expenseAmount: editExpenseData.expenseAmount,
  //     //     expenseDescription: editExpenseData.expenseDescription,
  //     //     expenseCreatedDate: editExpenseData.expenseCreatedDate,
  //     //     // paymentMode: editExpenseData.paymentMode,
  //     //     paymentMode: isSettled ? editExpenseData.settlementMode : (editExpenseData.paymentMode || expense.paymentMode || 'cash'),

  //     //     expenseReceipt: editExpenseData.expenseReceipt,
  //     //     category: {
  //     //       categoryId: selectedCategory?.categoryId || '',
  //     //       expenseCategoryName: selectedCategory?.categoryName || ''
  //     //     },
  //     //     paidBy: selectedPaidByEmployee ? {
  //     //       employeeId: selectedPaidByEmployee.value,
  //     //       employeeName: selectedPaidByEmployee.label
  //     //     } : null,
  //     //     SettlementStatus: isSettled ? 'pay' : 'due',
  //     //     SettlementDate: isSettled ? editExpenseData.settlementDate : ''
  //     //   };

  //     //   navigation.setParams({ expense: updatedExpense });

  //     //   const refreshedData = await getSingleExpense(
  //     //     updateData.customerId,
  //     //     updateData.salonId,
  //     //     updateData.expenseId,
  //     //     updateData.expenseCreatedDate
  //     //   );

  //     //   if (refreshedData?.data) {
  //     //     setExpenseDetails(refreshedData.data);
  //     //   }

  //     //   // Toast.show({
  //     //   //   type: 'success',
  //     //   //   text1: 'Expense updated successfully',
  //     //   //   position: 'bottom',
  //     //   //   visibilityTime: 3000,
  //     //   //   autoHide: true,
  //     //   // });
  //     //   showToast(
  //     //     'Succes',
  //     //     'Expense updated successfully',
  //     //     'success'
  //     //   )

  //     //   if (route.params?.refreshExpenseList) {
  //     //     await route.params.refreshExpenseList();
  //     //   }

  //     //   setIsEditModalVisible(false);
  //     //   // navigation.goBack();
  //     // }
  //     if (response?.status === 200) {
  //       // Update local state immediately
  //       const updatedExpense = {
  //         ...expense,
  //         expenseName: editExpenseData.expenseName,
  //         expenseAmount: editExpenseData.expenseAmount,
  //         expenseDescription: editExpenseData.expenseDescription,
  //         expenseCreatedDate: editExpenseData.expenseCreatedDate,
  //         paymentMode: isSettled ? editExpenseData.settlementMode : (editExpenseData.paymentMode || expense.paymentMode || 'cash'),
  //         expenseReceipt: editExpenseData.expenseReceipt,
  //         category: {
  //           categoryId: selectedCategory?.categoryId || '',
  //           expenseCategoryName: selectedCategory?.categoryName || ''
  //         },
  //         paidBy: selectedPaidByEmployee ? {
  //           employeeId: selectedPaidByEmployee.value,
  //           employeeName: selectedPaidByEmployee.label
  //         } : null,
  //         SettlementStatus: isSettled ? 'paid' : 'due',
  //         SettlementDate: isSettled ? editExpenseData.settlementDate : '',
  //         paymentStatus: isSettled ? 'Paid' : 'Due'
  //       };

  //       // Update both navigation params and local state
  //       navigation.setParams({ expense: updatedExpense });
  //       setExpenseDetails(updatedExpense);

  //       // Force refresh by fetching the latest data
  //       const refreshedData = await getSingleExpense(
  //         storedCustomerId,
  //         storedSalonId,
  //         expense.expenseId,
  //         editExpenseData.expenseCreatedDate
  //       );

  //       if (refreshedData?.data) {
  //         setExpenseDetails(refreshedData.data);
  //       }

  //       showToast('Success', 'Expense updated successfully', 'success');

  //       if (route.params?.refreshExpenseList) {
  //         await route.params.refreshExpenseList();
  //       }

  //       setIsEditModalVisible(false);
  //     }
  //   } catch (error: any) {
  //     console.error('Error updating expense:', error);
  //     Toast.show({
  //       type: 'error',
  //       text1: error?.response?.data?.message || 'Failed to update expense',
  //       position: 'bottom',
  //       visibilityTime: 3000,
  //       autoHide: true,
  //     });
  //   } finally {
  //     setIsUpdating(false);
  //   }
  // };

  const handleUpdateExpense = async () => {
    try {
      console.log('🔍 Starting update process...');
      console.log('🔍 Current editExpenseData:', editExpenseData);
      console.log('🔍 Selected category:', selectedCategory);

      // Clear previous errors
      setErrors({
        expenseCategoryName: '',
        expenseName: '',
        expenseAmount: '',
        expenseCreatedDate: '',
        amountSettled: '',
        settlementMode: '',
        settlementDate: '',
      });

      // Validation
      let valid = true;
      let newErrors: any = {};

      if (!editExpenseData.expenseName || editExpenseData.expenseName.trim() === '') {
        newErrors.expenseName = 'Expense name is required';
        valid = false;
      } else if (editExpenseData.expenseName.length > 100) {
        newErrors.expenseName = 'Expense name cannot exceed 100 characters';
        valid = false;
      }

      if (!selectedCategory || !selectedCategory.categoryName) {
        newErrors.expenseCategoryName = 'Expense category is required';
        valid = false;
      }

      if (!editExpenseData.expenseAmount || editExpenseData.expenseAmount.trim() === '') {
        newErrors.expenseAmount = 'Expense amount is required';
        valid = false;
      }

      if (!editExpenseData.expenseCreatedDate || editExpenseData.expenseCreatedDate.trim() === '') {
        newErrors.expenseCreatedDate = 'Expense created date is required';
        valid = false;
      } else if (!moment(editExpenseData.expenseCreatedDate, "DD/MM/YYYY", true).isValid()) {
        newErrors.expenseCreatedDate = 'Invalid date format';
        valid = false;
      }

      if (editExpenseData.expenseDescription && editExpenseData.expenseDescription.length > 100) {
        newErrors.expenseDescription = 'Description cannot exceed 100 characters';
        valid = false;
      }

      if (!editExpenseData.amountSettled || editExpenseData.amountSettled.trim() === '') {
        newErrors.amountSettled = 'Amount settled is required';
        valid = false;
      }

      // Only require settlement mode if amount settled is 'yes'
      if (editExpenseData.amountSettled === 'yes' && (!editExpenseData.settlementMode || editExpenseData.settlementMode.trim() === '')) {
        newErrors.settlementMode = 'Settlement mode is required when amount is settled';
        valid = false;
      }

      // Only require settlement date if amount settled is 'yes'
      if (editExpenseData.amountSettled === 'yes' && (!editExpenseData.settlementDate || editExpenseData.settlementDate.trim() === '')) {
        newErrors.settlementDate = 'Settlement date is required when amount is settled';
        valid = false;
      }

      if (!valid) {
        console.log('❌ Validation failed:', newErrors);
        setErrors(newErrors);
        return;
      }

      console.log('✅ Validation passed, proceeding with update...');

      setIsUpdating(true);

      const storedCustomerId = await AsyncStorage.getItem('customerId');
      const storedSalonId = await getSalonId();

      if (!storedCustomerId || !storedSalonId) {
        throw new Error('Missing required customer ID or salon ID');
      }

      const isSettled = editExpenseData.amountSettled === 'yes';
      const settlementStatus = isSettled ? 'paid' : 'due'; // Always use 'paid'/'due'

      const updateData = {
        customerId: storedCustomerId,
        salonId: storedSalonId,
        expenseId: expense.expenseId,
        expenseName: editExpenseData.expenseName,
        expenseAmount: parseFloat(editExpenseData.expenseAmount),
        expenseDescription: editExpenseData.expenseDescription,
        expenseCreatedDate: editExpenseData.expenseCreatedDate,
        paymentMode: isSettled ? editExpenseData.settlementMode : (editExpenseData.paymentMode || expense.paymentMode || 'cash'),
        expenseReceipt: editExpenseData.expenseReceipt,
        categoryId: selectedCategory?.categoryId,
        // paidBy: selectedPaidByEmployee ? {
        //   employeeId: selectedPaidByEmployee.value,
        //   employeeName: selectedPaidByEmployee.label
        // } : null,
        paidBy: selectedPaidByEmployee ? selectedPaidByEmployee.value : null,
        SettlementStatus: settlementStatus,
        paymentStatus: settlementStatus,
        SettlementDate: isSettled ? editExpenseData.settlementDate : '',
      };

      console.log('📤 Sending update data to API:', JSON.stringify(updateData, null, 2));

      const response = await UpdateExpense(updateData);
      console.log("This is the response: ", JSON.stringify(response, null, 2));



      if (response?.status === 200) {
        // Update local state immediately
        const updatedExpense = {
          ...expense,
          expenseName: editExpenseData.expenseName,
          expenseAmount: editExpenseData.expenseAmount,
          expenseDescription: editExpenseData.expenseDescription,
          expenseCreatedDate: editExpenseData.expenseCreatedDate,
          paymentMode: isSettled ? editExpenseData.settlementMode : (editExpenseData.paymentMode || expense.paymentMode || 'cash'),
          expenseReceipt: editExpenseData.expenseReceipt,
          category: {
            categoryId: selectedCategory?.categoryId || '',
            expenseCategoryName: selectedCategory?.categoryName || ''
          },
          // paidBy: selectedPaidByEmployee ? {
          //   employeeId: selectedPaidByEmployee.value,
          //   employeeName: selectedPaidByEmployee.label
          // } : null,
          paidBy: selectedPaidByEmployee ? selectedPaidByEmployee.value : null,
          SettlementStatus: isSettled ? 'paid' : 'due',
          SettlementDate: isSettled ? editExpenseData.settlementDate : '',
          paymentStatus: isSettled ? 'Paid' : 'Due'
        };

        // Update both navigation params and local state
        navigation.setParams({ expense: updatedExpense });
        setExpenseDetails(updatedExpense);
        setIsEditModalVisible(false);
        // navigation.goBack();
        showToast('Success', 'Expense updated successfully', 'success');

        // Force refresh by fetching the latest data
        const refreshedData = await getSingleExpense(
          storedCustomerId,
          storedSalonId,
          expense.expenseId,
          editExpenseData.expenseCreatedDate
        );

        if (refreshedData?.data) {
          setExpenseDetails(refreshedData.data.expense);
        }

        // showToast('Success', 'Expense updated successfully', 'success');

        if (route.params?.refreshExpenseList) {
          await route.params.refreshExpenseList();
        }

      }
    } catch (error: any) {
      console.error('Error updating expense:', error);
      Toast.show({
        type: 'error',
        text1: error?.response?.data?.message || 'Failed to update expense',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    } finally {
      setIsUpdating(false);
    }
  };

  useEffect(() => {
    if (route.params?.expense) {
      const updatedExpense = route.params.expense;
      setExpenseDetails(updatedExpense);
    }
  }, [route.params?.expense]);


  const handleCancelEdit = () => {
    if (!expense) return;

    setEditExpenseData({
      customerId: expense.customerId,
      salonId: expense.salonId,
      expenseName: expense.expenseName || '',
      expenseAmount: expense.expenseAmount || '',
      expenseDescription: expense.expenseDescription || '',
      expenseCreatedDate: expense.expenseCreatedDate || '',
      paymentStatus: expense.paymentStatus || '',
      paymentMode: expense.paymentMode || '',
      expenseReceipt: expense.expenseReceipt || '',
      expenseCategoryName: expense.expenseCategoryName || '',
      expensePaidBy: expense.expensePaidBy || '',
      amountSettled: '', // Reset to empty
      settlementMode: '', // Reset to empty
      settlementDate: '', // Reset to empty
    });

    // Reset receipt related states
    setReceiptPreview(expense.expenseReceipt ? `data:image/jpeg;base64,${expense.expenseReceipt}` : null);
    setReceiptImage(expense.expenseReceipt ? `data:image/jpeg;base64,${expense.expenseReceipt}` : null);
    setReceiptBase64(expense.expenseReceipt || null);

    // Reset category
    if (expense.category) {
      setSelectedCategory({
        categoryId: expense.category.categoryId,
        categoryName: expense.category.expenseCategoryName,
      });
    } else {
      setSelectedCategory(null);
    }

    // Reset validation errors
    setErrors({
      expenseCategoryName: '',
      expenseName: '',
      expenseAmount: '',
      expenseCreatedDate: '',
      amountSettled: '',
      settlementMode: '',
      settlementDate: '',
    });

    setIsEditModalVisible(false);
  };


  const handleDeleteExpense = async () => {
    try {
      setIsDeleting(true);

      // Get the required IDs
      const storedCustomerId = await AsyncStorage.getItem('customerId');
      const storedSalonId = await getSalonId();

      if (!expense?.expenseId || !storedCustomerId || !storedSalonId) {
        Toast.show({
          type: 'error',
          text1: 'Required information is missing',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
        return;
      }

      const deleteData = {
        customerId: storedCustomerId,
        salonId: storedSalonId,
        expenseId: expense.expenseId,
        expenseCreatedDate: expense.expenseCreatedDate,
        expenseName: expense.expenseName,
        expenseAmount: expense.expenseAmount,
        paymentMode: expense.paymentMode,
        paymentStatus: expense.paymentStatus,
        expenseDescription: expense.expenseDescription,
      };

      const response = await DeleteExpense(deleteData, salonId, expenseId, expenseCreatedDate);

      // Check if the response indicates success
      if (response && (response.status === 200 || response.status === 204 || response.data?.success)) {
        setIsDeleteModalVisible(false);
        // Toast.show({
        //   type: 'success',
        //   text1: 'Expense deleted successfully',
        //   position: 'bottom',
        //   visibilityTime: 3000,
        //   autoHide: true,
        // });
        showToast(
          'Succes',
          'Expense deleted successfully',
          'success'
        )

        if (route.params?.refreshExpenseList) {
          await route.params.refreshExpenseList();
        }
        navigation.goBack();
      } else {
        throw new Error(response?.data?.message || 'Delete operation failed');
      }
    } catch (error: any) {
      console.error('Error in delete operation:', error);
      Toast.show({
        type: 'error',
        text1: error.message || 'Failed to delete expense',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    } finally {
      setIsDeleting(false);
    }
  };


  const downloadReceipt = async () => {
    if (!receiptImage) {
      Alert.alert('Error', 'No receipt image available to download.');
      return;
    }

    try {
      const { fs, android } = RNFetchBlob;
      const fileName = `receipt_${new Date().getTime()}.jpg`;

      // Use Download directory for better visibility
      const directory =
        Platform.OS === 'android' ? fs.dirs.DownloadDir : fs.dirs.DocumentDir;
      const path = `${directory}/${fileName}`;

      // Check Android permissions for storage (needed for Android 12 and below)
      if (Platform.OS === 'android' && Platform.Version < 30) {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          Alert.alert('Permission Denied', 'Storage access is required.');
          return;
        }
      }

      // Convert Base64 to binary and save the image
      const base64Data = receiptImage.replace('data:image/jpeg;base64,', '');
      await fs.writeFile(path, base64Data, 'base64');

      // Verify if the file was saved
      const fileExists = await fs.exists(path);
      if (!fileExists) {
        Alert.alert('Download Failed', 'The file could not be saved.');
        return;
      }

      // For Android 10+, add file to Downloads
      if (Platform.OS === 'android' && Platform.Version >= 29) {
        await android.addCompleteDownload({
          title: 'Receipt Image',
          description: 'Receipt image downloaded successfully.',
          mime: 'image/jpeg',
          path: path,
          showNotification: true,
        });
      }

      Alert.alert('Success', `Receipt downloaded to:\n${path}`);
    } catch (error) {
      console.error('Error downloading receipt:', error);
      Alert.alert('Download Failed', 'Failed to save receipt.');
    }
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#8A2BE2" />
        <Text style={{
          color: '#8A2BE2',
          fontSize: 15,
          fontWeight: '500',
          marginTop: 10,
          textAlign: 'center'
        }}>
          Loading Expense Details...
        </Text>
      </View>
    );
  }

  const PaymentModeData = [
    { label: 'Cash', value: 'Cash' },
    { label: 'Online', value: 'Online' },
  ];

  const PaymentStatus = [
    { label: 'Paid', value: 'Paid' },
    { label: 'Due', value: 'Due' },
  ];

  // Handle adding a new category
  const handleAddCategory = async () => {
    if (newCategory.trim() === '') {
      setCategoryError('This field is required');
      return;
    }
    if (newCategory.trim().length > 50) {
      setCategoryError('Expense category name must be 50 characters');
      return;
    }

    try {
      setCategoryError('');
      setIsAdding(true);

      const storedCustomerId = await AsyncStorage.getItem('customerId');
      if (!storedCustomerId || !org?.salonId) {
        throw new Error('Customer ID or Salon ID is missing');
      }

      const categoryData = {
        customerId: storedCustomerId,
        salonId: org.salonId,
        expenseCategoryName: newCategory.trim(),
        expenseCategoryStatus: 'active',
      };

      const response = await createExpenseCategory(categoryData);

      if (response?.status === 200) {
        console.log('Created category response:', response.data);

        // Refresh categories list
        const updatedCategoriesResponse = await getExpenseCategories(
          storedCustomerId,
          org.salonId
        );
        if (updatedCategoriesResponse?.data) {
          const formattedCategories = updatedCategoriesResponse.data.map(
            (category: any) => ({
              categoryId: category.expenseCategoryId || category.categoryId,
              categoryName: category.expenseCategoryName || category.categoryName,
            })
          );
          setCategories(formattedCategories);

          // Find the newly created category in the updated list by name
          const newCategoryItem = formattedCategories.find(
            (cat: { categoryId: string; categoryName: string }) => cat.categoryName.toLowerCase() === newCategory.trim().toLowerCase()
          );

          if (newCategoryItem) {
            handleCategorySelect(newCategoryItem);
          } else {
            console.warn('New category not found in fetched categories');
          }
        }

        // Toast.show({
        //   type: 'success',
        //   text1: 'Category added successfully',
        //   position: 'bottom',
        //   visibilityTime: 3000,
        //   autoHide: true,
        // });
        showToast(
          'Succes',
          'Category created successfully',
          'success'
        )
        setNewCategory('');
        setShowAddCategoryModal(false);
      }
    } catch (error: any) {
      console.error('Category creation error:', error);
      Toast.show({
        type: 'error',
        text1: error.response?.data?.message || 'Failed to add category',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    } finally {
      setIsAdding(false);
    }
  };

  const handleCategorySelect = (item: { categoryId: string; categoryName: string }) => {
    if (!item) return;
    console.log('🚀 handleCategorySelect: item:', item);
    setSelectedCategory({
      categoryId: item.categoryId,
      categoryName: item.categoryName,
    });
    setEditExpenseData((prev) => ({
      ...prev,
      expenseCategoryName: item.categoryName,
      categoryId: item.categoryId,
      expenseCategoryId: item.categoryId,
    }));
    console.log('✅ selectedCategory set:', item.categoryId, item.categoryName);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB'); // Formats to DD/MM/YYYY
  };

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
        const imageUri = selectedImage.uri;
        const base64Data = selectedImage.base64;

        if (imageUri && base64Data) {
          // Only update preview and form data, don't set receiptImage yet
          setReceiptPreview(imageUri);
          setReceiptBase64(base64Data);
          setReceiptFileName(selectedImage.fileName || 'receipt_image');

          // Update form data with the new image
          setEditExpenseData(prev => ({
            ...prev,
            expenseReceipt: base64Data,
          }));

          // Toast.show({
          //   type: 'success',
          //   text1: 'Image selected successfully',
          //   position: 'top',
          // });
          showToast(
            'Succes',
            'Receipt uploaded successfully',
            'success'
          )
        }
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

  const handleSettlementChange = (value: string) => {
    // Toggle between 'yes' and 'no'
    const newValue = settlementData.amountSettled === 'yes' ? 'no' : 'yes';
    const newPaymentStatus = newValue === 'yes' ? 'Paid' : 'Due';

    setSettlementData(prev => ({
      ...prev,
      amountSettled: newValue,
      paymentStatus: newPaymentStatus
    }));

    // Open the edit modal when settlement option is selected
    handleEditPress();
  };

  const handleCustomDateSelect = (type: 'start' | 'end') => {
    setCustomDatePickerType(type);
    setShowCustomDatePicker(true);
  };

  const handleCustomDateChange = (event: any, selectedDate: Date) => {
    setShowCustomDatePicker(false);
    if (event.type === 'set' && selectedDate) {
      if (customDatePickerType === 'start') {
        setCustomStartDate(selectedDate);
        if (customEndDate && selectedDate > customEndDate) {
          setCustomEndDate(null);
        }
      }
      setCustomDatePickerType(null);
    }
  }

  return (
    <View style={styles.container}>

      <AppProfileScreenHeader
        title={expense?.expenseName || 'Expense Details'}
        subtitle={selectedCategory?.categoryName || '-'}
        renderRight={
          <>
            <TouchableOpacity onPress={handleEditPress} style={{ marginRight: responsiveWidth(4) }}>
              <Image
                source={require('../../assets/Icons/commonEdit.png')}
                style={{
                  height: 24,
                  width: 24,
                  tintColor: '#fff',
                }}
              />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setIsDeleteModalVisible(true)}>
              <Image
                source={require('../../assets/Icons/commonDelete.png')}
                style={{
                  height: 24,
                  width: 24,
                  tintColor: '#fff',
                }}
              />
            </TouchableOpacity>
          </>
        }
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Expense Details Cards */}
        <View style={styles.cardContainer}>
          <View style={styles.cardRow}>
            <View style={styles.card}>
              <View style={styles.cardContent}>
                <Text style={styles.cardLabel}>Expense Amount</Text>
                <Text style={styles.cardValue}>
                  {/* ₹ {expense?.expenseAmount || 0} */}
                  {formatIndianCurrency(expense?.expenseAmount || 0)}
                </Text>
              </View>
            </View>
            {/* <View style={styles.card}>
              <View style={styles.cardContent}>
                <Text style={styles.cardLabel}>Payment Status</Text>
                <Text
                  style={[
                    styles.cardValue,
                    {
                      color: expenseDetails?.SettlementStatus?.toLowerCase() === 'paid'
                        ? '#4CAF50'
                        : '#f44336'
                    },
                  ]}
                >
                  {expenseDetails?.SettlementStatus?.toLowerCase() === 'paid'
                    ? 'Paid'
                    : 'Due'}
                </Text>
              </View>
            </View> */}

            {/* <View style={styles.card}>
              <View style={styles.cardContent}>
                <Text style={styles.cardLabel}>Payment Status</Text>
                <Text
                  style={[
                    styles.cardValue,
                    { 
                      color: expenseDetails?.paymentStatus?.toLowerCase() === 'paid' 
                        ? '#4CAF50' 
                        : '#f44336' 
                    },
                  ]}
                >
                  {capitalizeFirstLetter(expenseDetails?.paymentStatus) || 'Due'}
                </Text>
              </View>
            </View> */}
            <View style={styles.card}>
              <View style={styles.cardContent}>
                <Text style={styles.cardLabel}>Payment Status</Text>
                <Text
                  style={[
                    styles.cardValue,
                    {
                      color: expenseDetails?.SettlementStatus?.toLowerCase() === 'paid'
                        ? '#4CAF50'
                        : '#f44336'
                    },
                  ]}
                >
                  {(() => {
                    console.log('🔍 Payment Status Debug:', {
                      expenseDetails: expenseDetails,
                      SettlementStatus: expenseDetails?.SettlementStatus,
                      toLowerCase: expenseDetails?.SettlementStatus?.toLowerCase(),
                      finalValue: expenseDetails?.SettlementStatus?.toLowerCase() === 'paid' ? 'Paid' : 'Due'
                    });
                    return expenseDetails?.SettlementStatus?.toLowerCase() === 'paid' ? 'Paid' : 'Due';
                  })()}
                </Text>
              </View>
            </View>
          </View>
          <View style={styles.cardRow}>
            <View style={styles.card}>
              <View style={styles.cardContent}>
                <Text style={styles.cardLabel}>Payment Mode</Text>
                <Text style={styles.cardValue}>
                  {/* {expense?.paymentMode || '-'} */}
                  {(() => {
                    console.log('🔍 Payment Mode Debug:', {
                      paymentMode: expense?.paymentMode,
                      paymentStatus: expense?.paymentStatus,
                      expense: expense
                    });
                    return expense?.paymentMode
                      ? expense.paymentMode.charAt(0).toUpperCase() + expense.paymentMode.slice(1).toLowerCase()
                      : expense?.paymentStatus === 'Paid' ? 'Cash' : '-';
                  })()}
                </Text>
              </View>
            </View>
            <View style={styles.card}>
              <View style={styles.cardContent}>
                <Text style={styles.cardLabel}>Date</Text>
                <Text style={styles.cardValue}>
                  {moment(expense?.expenseCreatedDate, "DD/MM/YYYY").format("DD/MM/YYYY")}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Description Section */}
        <View style={styles.descriptionContainer}>
          <Text style={styles.sectionTitle}>Description</Text>
          <View style={styles.descriptionCard}>
            <Text style={styles.descriptionText}>
              {expense?.expenseDescription || 'No description provided'}
            </Text>
          </View>
        </View>

        {/* Receipt Section */}
        {expense?.expenseReceipt && (
          <View style={styles.receiptContainer}>
            <Text style={styles.sectionTitle}>Receipt</Text>
            <View style={styles.receiptCard}>
              <Image
                source={{ uri: `data:image/jpeg;base64,${expense.expenseReceipt}` }}
                style={styles.receiptImage}
                resizeMode="contain"
              />
              <View style={styles.receiptActions}>
                <TouchableOpacity style={styles.receiptButton} onPress={shareReceipt}>
                  <MaterialIcons name="share" size={20} color="#fff" />
                  <Text style={styles.receiptButtonText}>Share</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.receiptButton} onPress={downloadReceipt}>
                  <MaterialIcons name="download" size={20} color="#fff" />
                  <Text style={styles.receiptButtonText}>Download</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}


        {/* Settlement Section */}
        {/* <View style={[styles.settlementContainer]}>
          <View style={styles.settlementCard}>
            <View style={styles.settlementRow}>
              <Text style={styles.sectionTitle}>Settle this amount?</Text>
              <TouchableOpacity
                onPress={() => handleSettlementChange('yes')}
                style={styles.radioOption}
              >
                <View style={styles.radioButton}>
                  {settlementData.amountSettled === 'yes' && (
                    <View style={styles.radioButtonInner} />
                  )}
                </View>
              </TouchableOpacity>
            </View>
          </View>
        </View> */}

        {expenseDetails?.SettlementStatus?.toLowerCase() === 'due' && (
          <View style={[styles.settlementContainer]}>
            <View style={styles.settlementCard}>
              <View style={styles.settlementRow}>
                <Text style={styles.sectionTitle}>Settle this amount?</Text>
                <TouchableOpacity
                  onPress={() => handleSettlementChange('yes')}
                  style={styles.radioOption}
                >
                  <View style={styles.radioButton}>
                    {settlementData.amountSettled === 'yes' && (
                      <View style={styles.radioButtonInner} />
                    )}
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      </ScrollView>


      {/* Edit Modal */}
      <Modal
        isVisible={isEditModalVisible}
        animationIn="slideInUp"
        animationOut="slideOutDown"
        // onBackdropPress={() => setIsEditModalVisible(false)}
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
            }}>Update Expense</Text>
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
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: errors.expenseCategoryName ? responsiveHeight(0.5) : responsiveHeight(1) }}>

                  {/* <DropdownComponentUI
                    data={categories.length > 0
                      ? categories.map(category => ({
                        categoryId: category.categoryId,
                        categoryName: category.categoryName.charAt(0).toUpperCase() + category.categoryName.slice(1),
                        disabled: false
                      }))
                      : [{
                        categoryId: 'no-categories',
                        categoryName: 'No categories found',
                        disabled: true
                      }]
                    }
                    showSearch={true}
                    value={selectedCategory?.categoryId}
                    onChange={item => {
                      if (!item.disabled) {
                        handleCategorySelect(item);
                        setErrors(prevErrors => ({
                          ...prevErrors,
                          expenseCategoryName: '',
                        }));
                      }
                    }}
                    onFocus={() => setShowDropdown(true)}
                    onBlur={() => setShowDropdown(false)}
                    labelField="categoryName"
                    valueField="categoryId"
                    placeholder={categories.length === 0 ? "No categories found" : "Select category"}
                    searchPlaceholder="Search category"
                    widthPercent={70}
                    isMultiSelect={false}
                  /> */}
                  <DropdownComponentUI
                    data={categories.length > 0
                      ? categories.map(category => ({
                        categoryId: category.categoryId,
                        categoryName: category.categoryName.charAt(0).toUpperCase() + category.categoryName.slice(1),
                        disabled: false
                      }))
                      : [{
                        categoryId: 'no-categories',
                        categoryName: 'No categories found',
                        disabled: true
                      }]
                    }
                    showSearch={true}
                    value={selectedCategory?.categoryId}
                    onChange={item => {
                      if (!item.disabled) {
                        handleCategorySelect(item);
                        setErrors(prevErrors => ({
                          ...prevErrors,
                          expenseCategoryName: '',
                        }));
                      }
                    }}
                    labelField="categoryName"
                    valueField="categoryId"
                    placeholder={selectedCategory?.categoryName || "Select category"}
                    searchPlaceholder="Search category"
                    widthPercent={70}
                    isMultiSelect={false}
                    // Add style props to ensure black text color
                    style={{
                      color: '#000', // Black color for the selected item
                      controlStyle: {
                        color: '#000' // Ensure the control (input) also shows black text
                      },
                      singleValueStyle: {
                        color: '#000' // Specifically target the selected value
                      }
                    }}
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
                {errors.expenseCategoryName && (
                  <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                    {errors.expenseCategoryName}
                  </Text>
                )}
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
                    marginBottom: errors.expenseName ? responsiveHeight(0.5) : responsiveHeight(1),
                    fontSize: responsiveFontSize(1.7),
                    borderWidth: 0,
                    color: '#000',
                    fontWeight: '400'
                  }}
                  placeholder="Enter expense name"
                  placeholderTextColor="#888"
                  onChangeText={text => {
                    if (errors.expenseName) {
                      setErrors((prevErrors) => ({
                        ...prevErrors,
                        expenseName: '',
                      }));
                    }
                    handleInputChange('expenseName', text);
                  }}
                  value={capitalizeFirstLetter(editExpenseData.expenseName)}
                  maxLength={50}
                />
                {errors.expenseName && (
                  <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                    {errors.expenseName}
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
                    marginBottom: errors.expenseAmount ? responsiveHeight(0.5) : responsiveHeight(1),
                    fontSize: responsiveFontSize(1.7),
                    borderWidth: 0,
                    color: '#000',
                    fontWeight: '400'
                  }}
                  placeholder="Enter expense amount"
                  keyboardType="numeric"
                  placeholderTextColor="#888"
                  onChangeText={text => {
                    if (errors.expenseAmount) {
                      setErrors((prevErrors) => ({
                        ...prevErrors,
                        expenseAmount: '',
                      }));
                    }
                    // const regex = /^\d*$/;
                    const regex = /^\d*\.?\d*$/; // Allows numbers and optional decimal point
                    if (regex.test(text) || text === '') {
                      if (text.length > 20) {
                        setErrors((prevErrors) => ({
                          ...prevErrors,
                          expenseAmount: "Expense amount can't exceed 20 digits",
                        }));
                      } else {
                        setErrors((prevErrors) => ({
                          ...prevErrors,
                          expenseAmount: '',
                        }));
                      }
                      handleInputChange('expenseAmount', text);
                    }
                  }}
                  value={editExpenseData.expenseAmount.toString()}
                />
                {errors.expenseAmount && (
                  <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                    {errors.expenseAmount}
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
                    marginBottom: errors.expenseCreatedDate ? responsiveHeight(0.5) : responsiveHeight(1),
                  }}
                  onPress={() => {
                    setShowDatePicker(true);
                    setErrors(prev => ({
                      ...prev,
                      expenseCreatedDate: ''
                    }));
                  }}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={{
                      fontSize: responsiveFontSize(1.7),
                      color: editExpenseData.expenseCreatedDate ? '#000' : '#888',
                    }}>
                      {editExpenseData.expenseCreatedDate || 'Select date'}
                    </Text>
                    <Image
                      source={require('../../assets/Icons/inputfieldCalendar.png')}
                      style={{ width: 20, height: 20, opacity: 0.5 }}
                    />
                  </View>
                </TouchableOpacity>
                {errors.expenseCreatedDate && (
                  <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                    {errors.expenseCreatedDate}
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
                  placeholder={selectedPaidByEmployee?.label || "Select employee"}
                  onChange={item => {
                    if (!item.disabled) {
                      setSelectedPaidByEmployee(item);
                      handleInputChange('expensePaidBy', item.label);
                      setErrors(prev => ({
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
                  <DropdownComponentUI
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
                    value={selectedPaidByEmployee?.value}
                    placeholder="Select employee"
                    onChange={item => {
                      if (!item.disabled) {
                        setSelectedPaidByEmployee(item);
                        handleInputChange('expensePaidBy', item.label);
                        setErrors(prev => ({
                          ...prev,
                          expensePaidBy: '',
                        }));
                      }
                    }}
                    showSearch={true}
                    labelField="label"
                    valueField="value"
                    maxHeight={300}
                    widthPercent={84.5}
                  />
                </View>
              </View>

              {/* Amount Settled */}
              <View style={{}}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1),
                }}>Amount Settled? *</Text>

                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: responsiveHeight(1) }}>
                  <TouchableOpacity
                    onPress={() => {
                      handleInputChange('amountSettled', 'yes');
                      setErrors(prev => ({
                        ...prev,
                        amountSettled: '',
                      }));
                    }}
                    style={{ flexDirection: 'row', alignItems: 'center', marginRight: responsiveWidth(8) }}
                  >
                    <View style={{
                      height: 16,
                      width: 16,
                      borderRadius: 8,
                      borderWidth: 1.5,
                      borderColor: '#8A2BE2',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: 8,
                    }}>
                      {editExpenseData.amountSettled === 'yes' && (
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
                      setErrors(prev => ({
                        ...prev,
                        amountSettled: '',
                        settlementMode: '',
                        settlementDate: '',
                      }));
                    }}
                    style={{ flexDirection: 'row', alignItems: 'center' }}
                  >
                    <View style={{
                      height: 16,
                      width: 16,
                      borderRadius: 8,
                      borderWidth: 1.5,
                      borderColor: '#8A2BE2',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: 8,
                    }}>
                      {editExpenseData.amountSettled === 'no' && (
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

                {errors.amountSettled && (
                  <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                    {errors.amountSettled}
                  </Text>
                )}
              </View>

              {/* Settlement Mode - Only show if Amount Settled is YES */}
              {editExpenseData.amountSettled === 'yes' && (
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
                      marginBottom: errors.settlementMode ? responsiveHeight(0.5) : responsiveHeight(1),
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
                    value={editExpenseData.settlementMode}
                    onChange={item => {
                      handleInputChange('settlementMode', item.value);
                      setErrors(prev => ({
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
                      placeholder="Select settlement mode"
                      value={editExpenseData.settlementMode}
                      onChange={item => {
                        handleInputChange('settlementMode', item.value);
                        setErrors(prev => ({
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
                  {errors.settlementMode && (
                    <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                      {errors.settlementMode}
                    </Text>
                  )}
                </View>
              )}

              {/* Settlement Date - Only show if Amount Settled is YES */}
              {editExpenseData.amountSettled === 'yes' && (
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
                      marginBottom: errors.settlementDate ? responsiveHeight(0.5) : responsiveHeight(1),
                    }}
                    onPress={() => {
                      setShowSettlementDatePicker(true);
                      setErrors(prev => ({
                        ...prev,
                        settlementDate: ''
                      }));
                    }}
                  >
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text style={{
                        fontSize: responsiveFontSize(1.7),
                        color: editExpenseData.settlementDate ? '#000' : '#888',
                      }}>
                        {editExpenseData.settlementDate || 'Select settlement date'}
                      </Text>
                      <Image
                        source={require('../../assets/Icons/inputfieldCalendar.png')}
                        style={{ width: 20, height: 20, opacity: 0.5 }}
                      />
                    </View>
                  </TouchableOpacity>
                  {errors.settlementDate && (
                    <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                      {errors.settlementDate}
                    </Text>
                  )}
                </View>
              )}

              {showDatePicker && (
                <DateTimePicker
                  value={selectedDate || new Date()}
                  mode="date"
                  display="default"
                  onChange={(event, date) => {
                    setShowDatePicker(false);
                    if (event.type === 'set' && date) {
                      const formattedDate = moment(date).format('DD/MM/YYYY');
                      setSelectedDate(date);
                      setEditExpenseData(prev => ({
                        ...prev,
                        expenseCreatedDate: formattedDate
                      }));
                      if (errors.expenseCreatedDate) {
                        setErrors(prev => ({
                          ...prev,
                          expenseCreatedDate: ''
                        }));
                      }
                    }
                  }}
                />
              )}

              {/* Add this DateTimePicker outside the modal */}
              {showSettlementDatePicker && (
                <DateTimePicker
                  value={new Date()}
                  mode="date"
                  display="default"
                  onChange={(event, date) => {
                    setShowSettlementDatePicker(false);
                    if (event.type === 'set' && date) {
                      const formattedDate = moment(date).format('DD/MM/YYYY');
                      setEditExpenseData(prev => ({
                        ...prev,
                        settlementDate: formattedDate
                      }));
                      if (errors.settlementDate) {
                        setErrors(prev => ({
                          ...prev,
                          settlementDate: ''
                        }));
                      }
                    }
                  }}
                />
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
                  value={editExpenseData.expenseDescription}
                />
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
                  onPress={handleImageUpload}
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
                    {receiptPreview ? 'Change receipt' : 'Upload receipt'}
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
                      style={{
                        position: 'absolute',
                        top: responsiveHeight(1),
                        right: responsiveWidth(2),
                        backgroundColor: 'rgba(0,0,0,0.5)',
                        borderRadius: responsiveWidth(2),
                        padding: responsiveWidth(1),
                      }}
                      onPress={() => {
                        setReceiptPreview(null);
                        setReceiptBase64(null);
                        setReceiptImage(null);
                        setReceiptFileName(null);
                        setEditExpenseData(prev => ({
                          ...prev,
                          expenseReceipt: '',
                        }));
                      }}
                    >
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
            disabled={isUpdating}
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
                marginHorizontal: responsiveWidth(2),
                marginRight: 6,
              },
              isUpdating && { opacity: 0.5 }
            ]}
            onPress={handleCancelEdit}
          >
            <Text style={{ color: '#888282', fontWeight: '700', fontSize: responsiveFontSize(2) }}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={{ flex: 1, height: responsiveHeight(6), borderRadius: 10, overflow: 'hidden', marginHorizontal: responsiveWidth(2), }}
            onPress={handleUpdateExpense}
            disabled={isUpdating}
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
                {isUpdating ? 'Updating...' : 'Update'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </Modal>

      {/* Delete Modal */}
      <Modal
        isVisible={isDeleteModalVisible}
        useNativeDriver={true}
        hideModalContentWhileAnimating={true}
        onBackdropPress={() => setIsDeleteModalVisible(false)}
      >
        <View style={styles.deleteModalContainer}>
          <Text style={styles.deleteModalText}>
            Are you sure you want to delete this expense?
          </Text>
          <View style={styles.deleteModalButtons}>
            <TouchableOpacity
              style={[styles.deleteModalButton, styles.cancelButton]}
              onPress={() => setIsDeleteModalVisible(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.deleteModalButton, styles.yesBtn]}
              onPress={handleDeleteExpense}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Text style={styles.deleteButtonText}>Yes</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Add Category Modal */}
      <Modal
        isVisible={showAddCategoryModal}
        animationIn="slideInUp"
        animationOut="slideOutDown"
        // onBackdropPress={() => setShowAddCategoryModal(false)}
        useNativeDriver={true}
        hideModalContentWhileAnimating={true}
        animationInTiming={300}
        animationOutTiming={300}
        backdropOpacity={0.3}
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
          <LinearGradient
            colors={['#E194D3', '#273186']}
            start={{ x: 0.65, y: 0.95 }}
            end={{ x: 0.41, y: 0.01 }}
            locations={[0, 1]}
            style={{
              paddingVertical: responsiveHeight(2),
              borderTopLeftRadius: responsiveWidth(4),
              borderTopRightRadius: responsiveWidth(4),
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ color: '#fff', fontSize: responsiveFontSize(2), fontWeight: '600' }}>Add Category</Text>
          </LinearGradient>
          <View style={{ padding: responsiveWidth(4), backgroundColor: '#fff' }}>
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
              placeholder="Enter category name *"
              placeholderTextColor={'grey'}
              value={newCategory}
              // onChangeText={setNewCategory}
              onChangeText={(text) => {
                // ✅ Clear the error when user types
                if (categoryError) {
                  setCategoryError('');
                }
                setNewCategory(text);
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
                  resetCategoryModal(); setShowAddCategoryModal(false)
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
                  <Text style={{ color: '#fff', fontWeight: '800', fontSize: responsiveFontSize(1.9) }}>
                    {isAdding ? 'Adding...' : 'Add'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <CustomToastModal />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FB',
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
    paddingHorizontal: responsiveWidth(4),
    marginTop: responsiveHeight(1),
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
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    padding: responsiveWidth(2),
  },
  scrollContent: {
    paddingBottom: 20, // Add some padding at the bottom
  },
  cardContainer: {
    padding: responsiveWidth(4),
    marginTop: responsiveHeight(1),
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: responsiveHeight(2),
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
  },
  cardValue: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: 'bold',
    color: '#2D2D2D',
  },
  descriptionContainer: {
    padding: responsiveWidth(6),
  },
  sectionTitle: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
    color: '#2D2D2D',
    marginBottom: responsiveHeight(1),
  },
  descriptionCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: responsiveWidth(4),
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  descriptionText: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
    lineHeight: responsiveHeight(2.5),
  },
  receiptContainer: {
    padding: responsiveWidth(4),
  },
  receiptCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: responsiveWidth(4),
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  receiptImage: {
    width: '100%',
    height: responsiveHeight(20),
    borderRadius: responsiveWidth(3),
    marginBottom: responsiveHeight(2),
  },
  receiptActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  receiptButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6643b5',
    paddingVertical: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(4),
    borderRadius: responsiveWidth(2),
  },
  receiptButtonText: {
    color: '#fff',
    fontSize: responsiveFontSize(1.6),
    fontWeight: '600',
    marginLeft: responsiveWidth(2),
  },
  deleteModalContainer: {
    backgroundColor: '#fff',
    borderRadius: responsiveWidth(4),
    padding: responsiveWidth(6),
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteModalText: {
    fontSize: responsiveFontSize(2),
    color: '#2D2D2D',
    textAlign: 'center',
    marginBottom: responsiveHeight(3),
    fontWeight: '600',
  },
  deleteModalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: responsiveHeight(2),
  },
  deleteModalButton: {
    flex: 1,
    height: responsiveHeight(5.5),
    borderRadius: responsiveWidth(2),
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: responsiveWidth(1.5),
  },
  cancelButton: {
    backgroundColor: '#F2F2F2',
  },
  yesBtn: {
    backgroundColor: '#E194D3',
  },
  cancelButtonText: {
    color: '#888282',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '700',
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '700',
  },
  backButton: {
    padding: responsiveWidth(2),
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  settlementContainer: {
    padding: responsiveWidth(4),
    marginTop: responsiveHeight(0),
  },
  settlementCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: responsiveWidth(4),
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  settlementRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  radioOption: {
    alignItems: 'center',
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#666',
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButtonInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#666',
  },
  radioLabel: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
  },

});

export default SingleExpenseScreen;
function alert(arg0: string) {
  throw new Error('Function not implemented.');
}
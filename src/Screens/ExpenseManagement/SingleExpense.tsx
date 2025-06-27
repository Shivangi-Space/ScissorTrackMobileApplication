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
} from '../../Store/Api';
import { RootStackParamList } from '../../Navigation/AuthStack'; // Adjust import path if needed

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

interface ExpenseData {
  expenseId: string;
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
  categoryId?: string;
  expenseCategoryId?: string;
  category?: {
    categoryId: string;
    expenseCategoryName: string;
  };
}

interface ErrorState {
  expenseCategoryName: string;
  expenseName: string;
  expenseAmount: string;
  expenseCreatedDate: string;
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
  // const {expenseId} = route.params;
  // const navigation = useNavigation();
  console.log('Route Params:', route.params);

  const expense = route.params?.expense || {};
  const expenseId = expense?.expenseId; // Extracting expenseId properly
  const [expenseCategoryName, setExpenseCategoryName] = useState('');
  const expenseCreatedDate = expense?.expenseCreatedDate;
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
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
  });

  const [org, setOrg]: any = useContext(AuthContext);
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
  // Add this with other state declarations
  const [isLoadingCategories, setIsLoadingCategories] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  // const [expense, setExpense] = useState<any>(null);
  const [expenseDetails, setExpenseDetails] = useState<any>(null);
  const [receiptImage, setReceiptImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [salonId, setSalonId] = useState<string | null>('');
  const [customerId, setcustomerId] = useState<string | null>('');
  const [idSalon, setIdSalon] = useState<any>();
  let customerIdw: any;
  let salonIds: any;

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

  //use effect for edit form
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

      setEditExpenseData({
        customerId: expense.customerId,
        salonId: expense.salonId,
        expenseName: expense.expenseName,
        expenseCategoryName: expense.expenseCategoryName,
        expenseAmount: expense.expenseAmount.toString(),
        expenseReceipt: expense.expenseReceipt,
        expenseDescription: expense.expenseDescription || '',
        expenseCreatedDate: expense.expenseCreatedDate,
        paymentStatus: expense.paymentStatus,
        paymentMode: expense.paymentMode,
        expensePaidBy: expense.expensePaidBy || 'Self',
      });
    }
  }, [route.params?.expense]);

  // const handleEditPress = () => {
  //   setIsEditModalVisible(true);
  // };

  // Update the handleEditPress function
  const handleEditPress = async () => {
    try {
      // Set the edit modal visible
      setIsEditModalVisible(true);

      // Set the current expense data
      // setEditExpenseData({
      //   customerId: expense.customerId,
      //   salonId: expense.salonId,
      //   expenseName: expense.expenseName,
      //   expenseCategoryName: expense.expenseCategoryName,
      //   expenseAmount: expense.expenseAmount.toString(),
      //   expenseReceipt: expense.expenseReceipt,
      //   expenseDescription: expense.expenseDescription || '',
      //   expenseCreatedDate: expense.expenseCreatedDate,
      //   paymentStatus: expense.paymentStatus,
      //   paymentMode: expense.paymentMode,
      //   expensePaidBy: expense.expensePaidBy,
      // });


      // Initialize form data with current expense data
      setFormData({
        customerId: expense.customerId,
        salonId: expense.salonId,
        expenseName: expense.expenseName,
        expenseCategoryName: expense.expenseCategoryName,
        expenseAmount: expense.expenseAmount.toString(),
        expenseReceipt: expense.expenseReceipt,
        expenseDescription: expense.expenseDescription || '',
        expenseCreatedDate: expense.expenseCreatedDate,
        paymentStatus: expense.paymentStatus,
        paymentMode: expense.paymentMode,
        expensePaidBy: expense.expensePaidBy,
      });

      // Set the current category
      if (expense.expenseCategoryId && expense.expenseCategoryName) {
        setSelectedCategory({
          categoryId: expense.expenseCategoryId,
          categoryName: expense.expenseCategoryName,
        });
        setCategoryDetails({
          categoryId: expense.expenseCategoryId,
          categoryName: expense.expenseCategoryName,
        });
      }

      // Set receipt preview if exists
      if (expense.expenseReceipt) {
        setReceiptPreview(`data:image/jpeg;base64,${expense.expenseReceipt}`);
        setReceiptBase64(expense.expenseReceipt);
      }
    } catch (error) {
      console.error('Error in handleEditPress:', error);
      // Toast.show({
      //   type: 'error',
      //   text1: 'Error loading expense details',
      //   position: 'top',
      // });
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

      // const updateData = {
      //   ...editExpenseData,
      //   customerId: storedCustomerId,
      //   salonId: storedSalonId,
      //   expenseId: expense.expenseId,
      //   categoryId: selectedCategory?.categoryId,
      //   expenseCategoryName: selectedCategory?.categoryName,
      // };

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
      // Toast.show({
      //   type: 'error',
      //   text1: 'Failed to update expense',
      //   position: 'top',
      // });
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
  //     setIsUpdating(true);

  //     const storedCustomerId = await AsyncStorage.getItem('customerId');
  //     const storedSalonId = await getSalonId();

  //     if (!storedCustomerId || !storedSalonId) {
  //       throw new Error('Missing required customer ID or salon ID');
  //     }

  //     // Validate date format
  //     if (!moment(editExpenseData.expenseCreatedDate, "DD/MM/YYYY", true).isValid()) {
  //       setErrors(prev => ({
  //         ...prev,
  //         expenseCreatedDate: 'Invalid date format'
  //       }));
  //       return;
  //     }

  //     const updateData = {
  //       ...editExpenseData,
  //       customerId: storedCustomerId,
  //       salonId: storedSalonId,
  //       expenseId: expense.expenseId,
  //       categoryId: selectedCategory?.categoryId,
  //       expenseCategoryName: selectedCategory?.categoryName,
  //     };

  //     const response = await UpdateExpense(updateData);

  //     if (response?.status === 200) {
  //       // Update local expense data with the new date
  //       const updatedExpense = {
  //         ...expense,
  //         expenseCreatedDate: editExpenseData.expenseCreatedDate,
  //         expenseName: editExpenseData.expenseName,
  //         expenseAmount: editExpenseData.expenseAmount,
  //         expenseDescription: editExpenseData.expenseDescription,
  //         paymentStatus: editExpenseData.paymentStatus,
  //         paymentMode: editExpenseData.paymentMode,
  //         expenseCategoryName: selectedCategory?.categoryName || expense.expenseCategoryName,
  //         expenseCategoryId: selectedCategory?.categoryId || expense.categoryId,
  //       };

  //       // Update route params with the new expense data
  //       navigation.setParams({ expense: updatedExpense });

  //       // Refresh expense details
  //       const refreshedData = await getSingleExpense(
  //         updateData.customerId,
  //         updateData.salonId,
  //         updateData.expenseId,
  //         updateData.expenseCreatedDate
  //       );

  //       if (refreshedData?.data) {
  //         setExpenseDetails(refreshedData.data);
  //       }

  //       Toast.show({
  //         type: 'success',
  //         text1: 'Expense updated successfully',
  //         position: 'bottom',
  //         visibilityTime: 3000,
  //         autoHide: true,
  //       });

  //       // Refresh the expense list if callback exists
  //       if (route.params?.refreshExpenseList) {
  //         await route.params.refreshExpenseList();
  //       }

  //       setIsEditModalVisible(false);
  //       navigation.goBack();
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


  // const handleCancelEdit = () => {
  //   // Reset all form data to original expense data
  //   setEditExpenseData({
  //     expenseName: expense?.expenseName || '',
  //     expenseAmount: expense?.expenseAmount || '',
  //     expenseDescription: expense?.expenseDescription || '',
  //     expenseCreatedDate: expense?.expenseCreatedDate || '',
  //     paymentStatus: expense?.paymentStatus || '',
  //     paymentMode: expense?.paymentMode || '',
  //     expenseReceipt: expense?.expenseReceipt || '',
  //   });

  //   // Reset receipt related states
  //   setReceiptPreview(expense?.expenseReceipt ? `data:image/jpeg;base64,${expense.expenseReceipt}` : null);
  //   setReceiptImage(expense?.expenseReceipt ? `data:image/jpeg;base64,${expense.expenseReceipt}` : null);
  //   setReceiptBase64(expense?.expenseReceipt || null);

  //   // ✅ Reset category correctly from array
  //   const category = Array.isArray(expense?.category) ? expense.category[0] : null;
  //   setSelectedCategory({
  //     categoryId: category?.categoryId || '',
  //     categoryName: category?.expenseCategoryName || '',
  //   });

  //   // Reset validation errors
  //   setErrors({});
  //   // Close modal
  //   setIsEditModalVisible(false);
  // };

  const handleUpdateExpense = async () => {
    try {
      // Clear previous errors
      setErrors({});
  
      // Validation
      let valid = true;
      let newErrors: any = {};
  
      if (!editExpenseData.expenseName || editExpenseData.expenseName.trim() === '') {
        newErrors.expenseName = 'Expense name is required';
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
  
      if (!valid) {
        setErrors(newErrors);
        return;
      }
  
      setIsUpdating(true);
  
      const storedCustomerId = await AsyncStorage.getItem('customerId');
      const storedSalonId = await getSalonId();
  
      if (!storedCustomerId || !storedSalonId) {
        throw new Error('Missing required customer ID or salon ID');
      }
  
      const updateData = {
        ...editExpenseData,
        customerId: storedCustomerId,
        salonId: storedSalonId,
        expenseId: expense.expenseId,
        categoryId: selectedCategory?.categoryId,
        expenseCategoryName: selectedCategory?.categoryName,
      };
  
      const response = await UpdateExpense(updateData);
  
      if (response?.status === 200) {
        // ... same as before, update UI and navigate
        const updatedExpense = {
          ...expense,
          expenseCreatedDate: editExpenseData.expenseCreatedDate,
          expenseName: editExpenseData.expenseName,
          expenseAmount: editExpenseData.expenseAmount,
          expenseDescription: editExpenseData.expenseDescription,
          paymentStatus: editExpenseData.paymentStatus,
          paymentMode: editExpenseData.paymentMode,
          expenseCategoryName: selectedCategory?.categoryName || expense.expenseCategoryName,
          expenseCategoryId: selectedCategory?.categoryId || expense.categoryId,
        };
  
        navigation.setParams({ expense: updatedExpense });
  
        const refreshedData = await getSingleExpense(
          updateData.customerId,
          updateData.salonId,
          updateData.expenseId,
          updateData.expenseCreatedDate
        );
  
        if (refreshedData?.data) {
          setExpenseDetails(refreshedData.data);
        }
  
        Toast.show({
          type: 'success',
          text1: 'Expense updated successfully',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
  
        if (route.params?.refreshExpenseList) {
          await route.params.refreshExpenseList();
        }
  
        setIsEditModalVisible(false);
        navigation.goBack();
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

      const response = await DeleteExpense(deleteData);

      // Check if the response indicates success
      if (response && (response.status === 200 || response.status === 204 || response.data?.success)) {
        setIsDeleteModalVisible(false);
        Toast.show({
          type: 'success',
          text1: 'Expense deleted successfully',
          position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
        });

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


  // useEffect(() => {
  //   const fetchExpenseDetails = async () => {
  //     try {
  //       setLoading(true);

  //       if (!expenseId || !expenseCreatedDate) {
  //         console.error('Error: Expense ID or Date is missing.');
  //         return;
  //       }

  //       // Retrieve customerId and salonId from AsyncStorage
  //       const storedCustomerId = await AsyncStorage.getItem('customerId');
  //       // const storedSalonId = await AsyncStorage.getItem('salonId');
  //       const currentSalonId = org?.salonId;
  //       console.log('Retrieved customerId:', storedCustomerId);
  //       console.log('Current salonId:', currentSalonId);
  //       console.log('ExpenseId: ', expenseId);

  //       if (!storedCustomerId || !currentSalonId || !expenseId) {
  //         console.error('Customer ID or Salon ID is missing');
  //         return;
  //       }

  //       setcustomerId(storedCustomerId);
  //       setSalonId(currentSalonId);

  //       console.log('Fetching expense details for:', {
  //         customerId: storedCustomerId,
  //         salonId: currentSalonId,
  //         expenseId,
  //         expenseCreatedDate,
  //       });

  //       // Fetch expense details
  //       const response = await getSingleExpense(
  //         storedCustomerId,
  //         currentSalonId,
  //         expenseId,
  //         expenseCreatedDate,
  //       );
  //       console.log(
  //         'Full API Response:',
  //         JSON.stringify(response.data, null, 2),
  //       );

  //       if (response?.data) {
  //         setExpenseDetails(response.data);

  //         const categoryId = response.data.expense?.categoryId;
  //         console.log('Category ID from response:', categoryId);
  //         if (categoryId) {
  //           const categoryResponse = await getSingleExpenseCategory(
  //             storedCustomerId,
  //             currentSalonId,
  //             categoryId
  //           );
  //           console.log('Category Response:', categoryResponse?.data);

  //           // if (categoryResponse?.data) {
  //           //   setSelectedCategory({
  //           //     categoryId: categoryResponse.data.expenseCategoryId,
  //           //     categoryName: categoryResponse.data.expenseCategoryName
  //           //   });
  //           //   setCategoryDetails({
  //           //     categoryId: categoryResponse.data.expenseCategoryId,
  //           //     categoryName: categoryResponse.data.expenseCategoryName
  //           //   });
  //           // }
  //           if (categoryResponse?.data?.data) {  // Note the nested data property
  //             setSelectedCategory({
  //               categoryId: categoryResponse.data.data.categoryId,
  //               categoryName: categoryResponse.data.data.expenseCategoryName
  //             });
  //             setCategoryDetails({
  //               categoryId: categoryResponse.data.data.categoryId,
  //               categoryName: categoryResponse.data.data.expenseCategoryName
  //             });

  //             // Update edit expense data with category info
  //             setEditExpenseData(prev => ({
  //               ...prev,
  //               expenseCategoryName: categoryResponse.data.data.expenseCategoryName,
  //               categoryId: categoryResponse.data.data.categoryId
  //             }));
  //           }
  //         }


  //         // Check if receipt data is available
  //         const expenseReceipt = response.data.expense?.expenseReceipt;

  //         if (response.data, expense?.expenseReceipt) {
  //           // Assuming the format is JPEG if not explicitly provided
  //           const imageBase64 = `data:image/jpeg;base64,${expenseReceipt}`;
  //           console.log('Setting receipt image:', imageBase64);
  //           setReceiptImage(imageBase64);
  //         } else {
  //           console.error('Receipt image data is missing or malformed');
  //           alert('No receipt image available or the data is malformed.');
  //           setReceiptImage(null);
  //         }
  //       }
  //     } catch (error) {
  //       console.error('Error fetching expense details: ', error);
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   fetchExpenseDetails();
  // }, [expenseId, org?.salonId, expenseCreatedDate]);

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


  if (!expenseId) {
    return (
      <View style={styles.container}>
        <Text style={{ color: 'red', fontSize: 16 }}>Expense ID is missing.</Text>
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

  // CATEGORIES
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

  // const handleCategorySelect = (item: Category) => {
  //   // Only update the edit form data
  //   setEditExpenseData(prev => ({
  //     ...prev,
  //     expenseCategoryName: item.categoryName,
  //     categoryId: item.categoryId,
  //   }));

  //    // Store selected category temporarily for the form
  // setSelectedCategory({
  //   categoryId: item.categoryId,
  //   categoryName: item.categoryName,
  // });
  // };

  const handleCategorySelect = (item: Category) => {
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

  useEffect(() => {
    const loadCategories = async () => {
      try {
        setIsLoadingCategories(true);
        const storedCustomerId = await AsyncStorage.getItem('customerId');
        const storedSalonId = await AsyncStorage.getItem('salonId');

        if (storedCustomerId && storedSalonId) {
          const response = await getExpenseCategories(
            storedCustomerId,
            // storedSalonId,
            org?.salonId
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
  }, [org?.salonId]);

  // Handle adding a new category
  const handleAddCategory = async () => {
    if (newCategory.trim() === '') {
      setCategoryError('This field is required');
      return;
    }
    if (newCategory.trim().length > 25) {
      setCategoryError('Expense category name must be 25 characters');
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
            (cat) => cat.categoryName.toLowerCase() === newCategory.trim().toLowerCase()
          );

          if (newCategoryItem) {
            handleCategorySelect(newCategoryItem);
          } else {
            console.warn('New category not found in fetched categories');
          }
        }

        Toast.show({
          type: 'success',
          text1: 'Category added successfully',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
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

  useEffect(() => {
    console.log('🎯 selectedCategory changed:', selectedCategory);
  }, [selectedCategory]);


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
          Loading Expense Details...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#E194D3', '#273186']}
        start={{ x: 0.65, y: 0.95 }}
        end={{ x: 0.41, y: 0.01 }}
        locations={[0, 1]}
        style={styles.headerGradient}
      >
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}>
            {/* <MaterialIcons name="arrow-back" size={24} color="#fff" /> */}
            <Image
              source={require('../../assets/Icons/arrowleft.png')}
              style={{
                height: responsiveHeight(4.2),
                width: responsiveWidth(9),

              }}
            />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>
              {/* {expense?.expenseName || 'Expense Details'} */}
              {capitalizeFirstLetter(expense?.expenseName) || 'Expense Details'}
            </Text>
            <Text style={styles.headerSubtitle}>
              {/* {selectedCategory?.categoryName || '-'} */}
              {capitalizeFirstLetter(selectedCategory?.categoryName) || '-'}
            </Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity onPress={handleEditPress} style={styles.headerButton}>
              {/* <MaterialIcons name="edit" size={24} color="#fff" /> */}
              <Image
                source={require('../../assets/Icons/commonEdit.png')}
                style={{
                  height: 24,
                  width: 24,
                  tintColor: '#fff'
                }}
              />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setIsDeleteModalVisible(true)} style={[styles.headerButton, { marginLeft: responsiveWidth(4) }]}>
              {/* <MaterialIcons name="delete" size={24} color="#fff" /> */}
              <Image
                source={require('../../assets/Icons/commonDelete.png')}
                style={{
                  height: 24,
                  width: 24,
                  tintColor: '#fff'
                }}
              />
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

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
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>Payment Status</Text>
              {/* <Text style={[styles.cardValue, { color: expense?.paymentStatus === 'Paid' ? '#4CAF50' : '#1A9D0F' }]}>
                {(expense?.paymentStatus ? expense.paymentStatus.charAt(0).toUpperCase() + expense.paymentStatus.slice(1).toLowerCase() : 'Due')}
              </Text> */}

              <Text
                style={[
                  styles.cardValue,
                  { color: expense?.paymentStatus?.toLowerCase() === 'paid' ? '#4CAF50' : '#f44336' }, // Use red if not paid
                ]}
              >
                {expense?.paymentStatus
                  ? expense.paymentStatus.charAt(0).toUpperCase() + expense.paymentStatus.slice(1).toLowerCase()
                  : 'Due'}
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
                {expense?.paymentMode
                  ? expense.paymentMode.charAt(0).toUpperCase() + expense.paymentMode.slice(1).toLowerCase()
                  : '-'}
              </Text>
            </View>
          </View>
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>Date</Text>
              <Text style={styles.cardValue}>
                {/* {expense?.expenseCreatedDate} */}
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

      {/* Edit Modal */}
      <Modal
        isVisible={isEditModalVisible}
        animationIn="slideInUp"
        animationOut="slideOutDown"
        onBackdropPress={() => setIsEditModalVisible(false)}
        useNativeDriver={true}
        hideModalContentWhileAnimating={true}
        animationInTiming={300}
        animationOutTiming={300}
        backdropOpacity={0.3}
        style={{
          margin: 0,
          marginHorizontal: responsiveWidth(4),
          justifyContent: 'flex-end',
        }}
      >
        <KeyboardAvoidingView behavior="padding"
          keyboardVerticalOffset={0}
          style={{ maxHeight: '90%' }}>
          <View style={{ borderRadius: responsiveWidth(5), overflow: 'hidden', backgroundColor: 'transparent', maxHeight: '100%' }}>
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
                  // flexGrow: 1,
                }}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                >
                {/* Category Dropdown + Add Button */}
                <View>
                  <View style={{ flexDirection: 'row',  }}>
                    <Dropdown
                      style={{
                        backgroundColor: '#f5f5f5',
                        borderRadius: responsiveWidth(3),
                        paddingHorizontal: responsiveWidth(4),
                        height: responsiveHeight(6),
                        marginBottom: responsiveHeight(2),
                        flex: 1,
                        borderWidth: 0,
                        color: '#000',
                      }}
                      itemTextStyle={{ color: '#000', fontSize: responsiveFontSize(1.8) }}
                      placeholderStyle={{ color: '#888', fontSize: responsiveFontSize(1.8) }}
                      selectedTextStyle={{ color: '#000', fontSize: responsiveFontSize(1.8) }}
                      containerStyle={{ borderRadius: responsiveWidth(3), backgroundColor: '#FFFFFF', marginTop: 2 }}
                      activeColor="#F4F6F8"
                      data={categories}
                      maxHeight={responsiveHeight(40)}
                      labelField="categoryName"
                      valueField="categoryId"
                      // placeholder={selectedCategory?.categoryName || 'Select category'}
                      placeholder={
                        capitalizeFirstLetter(selectedCategory?.categoryName) || 'Select category *'
                      }
                      search
                      searchPlaceholder="Search category"
                      // value={editExpenseData.expenseCategoryName}
                      value={capitalizeFirstLetter(editExpenseData.expenseCategoryName)}
                      onChange={handleCategorySelect}
                      iconStyle={{ tintColor: '#6643b5' }}
                    />

                    <TouchableOpacity
                      onPress={() => setShowAddCategoryModal(true)}
                      style={{
                        marginLeft: responsiveWidth(3),
                        height: responsiveHeight(5),
                        width: responsiveHeight(5),
                        borderRadius: responsiveHeight(2.5),
                        overflow: 'hidden',
                        zIndex: 1,
                        marginTop:responsiveHeight(0.5)
                     
                      }}>
                      <LinearGradient
                        colors={['#E194D3', '#273186']}
                        start={{ x: 0.65, y: 0.95 }}
                        end={{ x: 0.41, y: 0.01 }}
                        locations={[0, 1]}
                        style={{
                          flex: 1,
                          width: '100%',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <Text style={{
                          color: '#fff',
                          fontSize: responsiveFontSize(2.5),
                          fontWeight: '400',
                          textAlign: 'center',
                          lineHeight: responsiveHeight(4),
                          height: responsiveHeight(4)
                        }}>+</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                  {errors.expenseCategoryName && (
                    <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(2), marginTop: responsiveHeight(-1.5) }}>
                      {errors.expenseCategoryName}
                    </Text>
                  )}
                </View>

                {/* Expense Name */}
                <View style={{ marginBottom: responsiveHeight(1) }}>
                  <TextInput
                    style={{
                      backgroundColor: '#f5f5f5',
                      borderRadius: responsiveWidth(3),
                      paddingHorizontal: responsiveWidth(4),
                      height: responsiveHeight(6),
                      marginBottom: responsiveHeight(1),
                      fontSize: responsiveFontSize(1.8),
                      borderWidth: 0,
                      color: '#000',
                    }}
                    placeholder="Expense name *"
                    placeholderTextColor={'grey'}
                    // value={editExpenseData.expenseName}
                    value={capitalizeFirstLetter(editExpenseData.expenseName)}

                    // onChangeText={(text) => handleInputChange('expenseName', text)}
                    onChangeText={(text) => {
                      // ✅ Clear the error when user types
                      if (errors.expenseName) {
                        setErrors((prevErrors) => ({
                          ...prevErrors,
                          expenseName: '',
                        }));
                      }
                      handleInputChange('expenseName', text);
                    }}
                    maxLength={50}
                  />
                  {errors.expenseName && (
                    <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), }}>
                      {errors.expenseName}
                    </Text>
                  )}

                </View>

                {/* Amount */}
                <View style={{ marginBottom: responsiveHeight(1.5) }}>
                  <TextInput
                    style={{
                      backgroundColor: '#f5f5f5',
                      borderRadius: responsiveWidth(3),
                      paddingHorizontal: responsiveWidth(4),
                      height: responsiveHeight(6),
                      marginBottom: responsiveHeight(1),
                      fontSize: responsiveFontSize(1.8),
                      borderWidth: 0,
                      color: '#000',
                    }}
                    placeholder="Expense amount *"
                    keyboardType="numeric"
                    placeholderTextColor={'grey'}
                    value={editExpenseData.expenseAmount}
                    // onChangeText={text => {

                    //   const regex = /^\d*$/; // Only digits allowed
                    //   if (regex.test(text) || text === '') {
                    //     handleInputChange('expenseAmount', text);
                    //   }
                    // }}
                    onChangeText={(text) => {
                      // ✅ Clear the error when user types
                      if (errors.expenseAmount) {
                        setErrors((prevErrors) => ({
                          ...prevErrors,
                          expenseAmount: '',
                        }));
                      }

                      // const regex = /^\d*$/; // Only digits allowed
                      // if (regex.test(text) || text === '') {
                      //   handleInputChange('expenseAmount', text);
                      // }
                      const regex = /^\d*$/; // Only digits allowed
                      if (regex.test(text) || text === '') {
                        // ✅ Validate length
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
                  />
                  {errors.expenseAmount && (
                    <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), }}>
                      {errors.expenseAmount}
                    </Text>
                  )}
                </View>

                {/* Date */}
                <TouchableOpacity
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: responsiveHeight(2),
                    justifyContent: 'center',
                  }}
                  onPress={() => setShowDatePicker(true)}
                >
                  <Text style={{
                    fontSize: responsiveFontSize(1.8),
                    color: editExpenseData.expenseCreatedDate ? '#000' : 'grey',
                  }}>
                    {editExpenseData.expenseCreatedDate || 'Expense created date *'}
                  </Text>
                  <Image
                    source={require('../../assets/Icons/inputfieldCalendar.png')}
                    style={{
                      width: 15,
                      height: 15,
                      position: 'absolute',
                      right: 15,
                      top: 15,
                      alignSelf: 'center',
                      justifyContent: 'center',
                    }}
                  />
                </TouchableOpacity>
                {errors.expenseCreatedDate && (
                  <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1) }}>
                    {errors.expenseCreatedDate}
                  </Text>
                )}

                {showDatePicker && (
                  <DateTimePicker
                    value={selectedDate || new Date()}
                    mode="date"
                    display="default"
                     // Restrict future dates
    maximumDate={new Date()}
                    onChange={(event, date) => {
                      setShowDatePicker(false);
                      if (date) {
                        setSelectedDate(date);
                        const formattedDate = moment(date).format('DD/MM/YYYY');
                        setEditExpenseData(prev => ({
                          ...prev,
                          expenseCreatedDate: formattedDate
                        }));
                        // Update the expense object with new date
                        const updatedExpense = {
                          ...expense,
                          expenseCreatedDate: formattedDate
                        };
                        navigation.setParams({ expense: updatedExpense });
                        // Clear date error if it exists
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

                {/* Payment Status */}
                <Dropdown
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: responsiveHeight(2),
                    borderWidth: 0,
                  }}
                  itemTextStyle={{ color: '#000', fontSize: responsiveFontSize(1.8) }}
                  placeholderStyle={{ color: '#000', fontSize: responsiveFontSize(1.8) }}
                  selectedTextStyle={{ color: '#000', fontSize: responsiveFontSize(1.8) }}
                  // data={[
                  //   { label: 'Paid', value: 'Paid' },
                  //   { label: 'Due', value: 'Due' },
                  // ]}
                  data={PaymentStatus}
                  maxHeight={responsiveHeight(30)}
                  labelField="label"
                  valueField="value"
                  // placeholder="Payment status *"
                  placeholder={editExpenseData.paymentStatus ?
                    editExpenseData.paymentStatus.charAt(0).toUpperCase() +
                    editExpenseData.paymentStatus.slice(1) :
                    "Payment status"}
                  value={editExpenseData.paymentStatus}
                  onChange={(item) => handleInputChange('paymentStatus', item.value)}
                />

                {/* Payment Mode */}
                {editExpenseData.paymentStatus?.toLowerCase() === 'paid' && (
                  <View>
                    <Dropdown
                      style={{
                        backgroundColor: '#f5f5f5',
                        borderRadius: responsiveWidth(3),
                        paddingHorizontal: responsiveWidth(4),
                        height: responsiveHeight(6),
                        marginBottom: responsiveHeight(2),
                        borderWidth: 0,
                        // color: '#000',
                      }}
                      itemTextStyle={{ color: '#000', fontSize: responsiveFontSize(1.8) }}
                      placeholderStyle={{ color: '#000', fontSize: responsiveFontSize(1.8) }}
                      selectedTextStyle={{ color: '#000', fontSize: responsiveFontSize(1.8) }}
                      // data={[
                      //   { label: 'Cash', value: 'Cash' },
                      //   { label: 'Card', value: 'Card' },
                      //   { label: 'UPI', value: 'UPI' },
                      //   { label: 'Bank Transfer', value: 'Bank Transfer' },
                      // ]}
                      data={PaymentModeData}
                      maxHeight={responsiveHeight(30)}
                      labelField="label"
                      valueField="value"
                      // placeholder="Payment mode *"
                      placeholder={editExpenseData.paymentMode ?
                        editExpenseData.paymentMode.charAt(0).toUpperCase() +
                        editExpenseData.paymentMode.slice(1) :
                        "Payment mode"}
                      value={editExpenseData.paymentMode}
                      onChange={(item) => handleInputChange('paymentMode', item.value)}
                      placeholderTextColor= {'grey'}
                    />
                  </View>
                )}

                {/* Description */}
                <TextInput
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: responsiveHeight(2),
                    fontSize: responsiveFontSize(1.8),
                    borderWidth: 0,
                    textAlignVertical: 'top',
                    paddingTop: responsiveHeight(2),
                    color: '#000',
                  }}
                  placeholder="Description"
                  placeholderTextColor={'grey'}
                  multiline
                  value={editExpenseData.expenseDescription}
                  onChangeText={(text) => handleInputChange('expenseDescription', text)}
                />

                {/* Receipt Upload */}
                <TouchableOpacity
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: responsiveHeight(2),
                    flexDirection: 'row',
                    alignItems: 'center',
                    // justifyContent: 'center',
                  }}
                  onPress={handleImageUpload}
                >
                  <Ionicons
                    // name="file-upload" 
                    name="cloud-upload-outline"
                    size={20}
                    color="grey"
                    style={{ marginRight: 10, marginTop: 0, }}
                  />
                  {/* <MaterialIcons name="upload-file" size={20} color="#6643b5" /> */}
                  <Text style={{
                    marginLeft: responsiveWidth(2),
                    fontSize: responsiveFontSize(1.8),
                    color: '#888',
                    marginTop: -4,
                  }}>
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
                      // onPress={() => {
                      //   setReceiptPreview(null);
                      //   setReceiptImage(null);
                      //   handleInputChange('expenseReceipt', '');
                      // }}
                      onPress={() => {
                        setReceiptPreview(null);
                        setReceiptBase64(null);
                        setReceiptImage(null);
                        setReceiptFileName(null); // Add this line
                        setEditExpenseData(prev => ({
                          ...prev,
                          expenseReceipt: '',
                        }));
                      }}
                    >
                      <MaterialIcons name="close" size={20} color="#fff"/>
                    </TouchableOpacity>
                  </View>
                )}
              </ScrollView>
              {/* Buttons Row */}
              <View style={{
                flexDirection: 'row',
                backgroundColor: '#fff',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingHorizontal: responsiveWidth(5),
                paddingBottom: responsiveHeight(4),
                marginTop: responsiveHeight(-19),
                 }}>
                <TouchableOpacity
                  style={{
                    backgroundColor: '#fff',
                    borderRadius: responsiveWidth(2),
                    borderWidth: 1,
                    borderColor: '#E8E7E7',
                    flex: 1,
                    marginRight: responsiveWidth(2),
                    height: responsiveHeight(6),
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginTop: responsiveHeight(2)
                  }}
                  onPress={handleCancelEdit}
                >
                  <Text style={{ color: '#888282', fontWeight: '700', fontSize: responsiveFontSize(2) }}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={{ flex: 1, height: responsiveHeight(6), marginTop: responsiveHeight(2) }}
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
            </View>

          </View>
        </KeyboardAvoidingView>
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
        onBackdropPress={() => setShowAddCategoryModal(false)}
        useNativeDriver={true}
        hideModalContentWhileAnimating={true}
        animationInTiming={300}
        animationOutTiming={300}
        backdropOpacity={0.3}
        style={{
          margin: 0,
          justifyContent: 'flex-end',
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
          <View style={{ padding: responsiveWidth(5), backgroundColor: '#fff' }}>
            <TextInput
              style={{
                backgroundColor: '#f5f5f5',
                borderRadius: responsiveWidth(3),
                paddingHorizontal: responsiveWidth(4),
                height: responsiveHeight(6),
                marginBottom: responsiveHeight(1),
                fontSize: responsiveFontSize(1.8),
                borderWidth: 0,
                color: '#000',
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
              <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), }}>
                {categoryError}
              </Text>
            )}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: responsiveHeight(2) }}>
              <TouchableOpacity
                style={{
                  backgroundColor: '#fff',
                  borderRadius: responsiveWidth(2),
                  borderWidth: 1,
                  borderColor: '#E8E7E7',
                  flex: 1,
                  marginRight: responsiveWidth(2),
                  height: responsiveHeight(6),
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
                onPress={() => {
                  resetCategoryModal(); setShowAddCategoryModal(false)
                }}
              >
                <Text style={{ color: '#888282', fontWeight: '700', fontSize: responsiveFontSize(2) }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{ flex: 1, height: responsiveHeight(6) }}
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
                  <Text style={{ color: '#fff', fontWeight: '700', fontSize: responsiveFontSize(2) }}>
                    {isAdding ? 'Adding...' : 'Add'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
});

export default SingleExpenseScreen;
function alert(arg0: string) {
  throw new Error('Function not implemented.');
}
import React, { useContext, useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  TextInput,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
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

interface Category {
  categoryId?: string; // cateoryId is optional since it might not be available when adding a new categry
  categoryName: string;
}

type ExpenseCreateStackParamList = {
  ExpenseCreate: undefined;
  SingleExpense: {
    expenseId: string;
    refreshExpenseList: () => Promise<void>; // Define the param types for SingleExpense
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
  const [showDropdown, setShowDropdown] = useState(false);
  const [receiptBase64, setReceiptBase64] = useState<string | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const [receiptFileName, setReceiptFileName] = useState<string | null>(null);
  const [errors, setErrors] = useState({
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
        expensePaidBy: expense.expensePaidBy,
      });
    }
  }, [route.params?.expenseId]);

  // const handleEditPress = () => {
  //   setIsEditModalVisible(true);
  // };

  // Update the handleEditPress function
const handleEditPress = async () => {
  try {
    // Set the edit modal visible
    setIsEditModalVisible(true);

    // Set the current expense data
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
        position: 'top',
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

  const handleInputChange = (field: any, value: any) => {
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

      setEditExpenseData((prev: any) => ({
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

  // const handleUpdateExpense = async () => {
  //   try {
  //     setIsUpdating(true);

  //     const updateData = {
  //       ...editExpenseData,
  //       customerId: customerId || (await AsyncStorage.getItem('customerId')),
  //       salonId: idSalon || (await AsyncStorage.getItem('salonId')),
  //       expenseId: expense.expenseId,
  //       categoryId: selectedCategory?.categoryId,
  //       expenseCategoryName: selectedCategory?.categoryName,
  //     };

  //     const response = await UpdateExpense(updateData);
  //     if (response?.status === 200) {
  //       Alert.alert("Success", "Expense updated successfully!");
  //       setIsEditModalVisible(false); // Close the modal after success
  //   } else {
  //       console.error("Update failed:", response);
  //       Alert.alert("Error", response?.message || "Failed to update expense");
  //   }
  //   } catch (error) {
  //     console.error('Error updating expense:', error);
  //     Alert.alert('Error', 'Failed to update expense');
  //   } finally {
  //     setIsUpdating(false);
  //   }
  // };

  const handleUpdateExpense = async () => {
    // Reset errors
    setErrors({
      expenseCategoryName: '',
      expenseName: '',
      expenseAmount: '',
      expenseCreatedDate: '',
    });
    // Validate required fields
    let hasErrors = false;
    const newErrors = {
      expenseCategoryName: '',
      expenseName: '',
      expenseAmount: '',
      expenseCreatedDate: '',
    };

    if (!selectedCategory?.categoryName && !editExpenseData.expenseCategoryName) {
      newErrors.expenseCategoryName = 'This field is required';
      hasErrors = true;
    }

    if (!editExpenseData.expenseName.trim()) {
      newErrors.expenseName = 'This field is required';
      hasErrors = true;
    }

    if (!editExpenseData.expenseAmount.trim()) {
      newErrors.expenseAmount = 'This field is required';
      hasErrors = true;
    }

    if (!editExpenseData.expenseCreatedDate.trim()) {
      newErrors.expenseCreatedDate = 'This field is required';
      hasErrors = true;
    }

    setErrors(newErrors);

    if (hasErrors) {
      return;
    }

    try {
      setIsUpdating(true);

      const storedCustomerId = await AsyncStorage.getItem('customerId');
      const storedSalonId = await getSalonId();

      console.log('Update Data IDs:', {
        customerId: storedCustomerId,
        salonId: storedSalonId
      });

      if (!storedCustomerId || !storedSalonId) {
        throw new Error('Missing required customer ID or salon ID');
      }

      // const updateData = {
      //   ...editExpenseData,
      //   customerId: customerId || (await AsyncStorage.getItem('customerId')),
      //   salonId: idSalon || (await AsyncStorage.getItem('salonId')),
      //   expenseId: expense.expenseId,
      //   categoryId: selectedCategory?.categoryId,
      //   expenseCategoryName: selectedCategory?.categoryName,
      // };

      const updateData = {
        ...editExpenseData,
        customerId: storedCustomerId,
        salonId: storedSalonId,
        expenseId: expense.expenseId,
        categoryId: selectedCategory?.categoryId || expense.categoryId,
        expenseCategoryName: selectedCategory?.categoryName || expense.expenseCategoryName,
      };

      console.log('Full update data:', updateData);


      const response = await UpdateExpense(updateData);
      if (response?.status === 200) {
        // Update receipt image only after successful update
        if (receiptBase64) {
          setReceiptImage(`data:image/jpeg;base64,${receiptBase64}`);
        }

        const updatedExpense = {
          ...expense,
          expenseName: editExpenseData.expenseName,
          expenseAmount: editExpenseData.expenseAmount,
          expenseDescription: editExpenseData.expenseDescription,
          expenseCreatedDate: editExpenseData.expenseCreatedDate,
          paymentStatus: editExpenseData.paymentStatus,
          paymentMode: editExpenseData.paymentMode,
          expenseCategoryName: selectedCategory?.categoryName || expense.expenseCategoryName,
          expenseCategoryId: selectedCategory?.categoryId || expense.categoryId,
        };

        // Update route params
        navigation.setParams({ expense: updatedExpense });

        // Refresh expense details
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
          position: 'top',
        });
        setIsEditModalVisible(false);

        // If there's a refresh function in route params, call it
        if (route.params?.refreshExpenseList) {
          await route.params.refreshExpenseList();
        }
      } else {
        console.error("Update failed:", response);
        Alert.alert("Error", response?.message || "Failed to update expense");
      }
    } catch (error) {
      console.error('Error updating expense:', error);
      Alert.alert('Error', 'Failed to update expense');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCancelEdit = () => {
    // Reset all form data to original expense data
    setEditExpenseData({
      expenseName: expense?.expenseName || '',
      expenseAmount: expense?.expenseAmount || '',
      expenseDescription: expense?.expenseDescription || '',
      expenseCreatedDate: expense?.expenseCreatedDate || '',
      paymentStatus: expense?.paymentStatus || '',
      paymentMode: expense?.paymentMode || '',
      expenseReceipt: expense?.expenseReceipt || '', // Reset to original receipt
    });
    // Reset receipt related states
    setReceiptPreview(expense?.expenseReceipt ? `data:image/jpeg;base64,${expense.expenseReceipt}` : null);
    setReceiptImage(expense?.expenseReceipt ? `data:image/jpeg;base64,${expense.expenseReceipt}` : null);
    setReceiptBase64(expense?.expenseReceipt || null);

    // Reset category
    setSelectedCategory({
      categoryId: expense?.expenseCategoryId,
      categoryName: expense?.expenseCategoryName,
    });
    // Reset validation errors
    setErrors({});
    // Close modal
    setIsEditModalVisible(false);
  };

  // const handleDeleteExpense = async () => {
  //   try {
  //     Alert.alert(
  //       'Delete Expense',
  //       'Are you sure you want to delete this expense?',
  //       [
  //         {
  //           text: 'Cancel',
  //           style: 'cancel',
  //         },
  //         {
  //           text: 'Delete',
  //           style: 'destructive',
  //           onPress: async () => {
  //             try {
  //               setIsDeleting(true);

  //               // Get the required IDs
  //               const storedCustomerId = await AsyncStorage.getItem(
  //                 'customerId',
  //               );
  //               // const storedSalonId = await AsyncStorage.getItem('salonId');
  //               const storedSalonId = await getSalonId();

  //               if (
  //                 !expense?.expenseId ||
  //                 !storedCustomerId ||
  //                 !storedSalonId
  //               ) {
  //                 Alert.alert('Error', 'Required information is missing.');
  //                 return;
  //               }

  //               const deleteData = {
  //                 customerId: storedCustomerId,
  //                 salonId: storedSalonId,
  //                 expenseId: expense.expenseId,
  //                 expenseCreatedDate: expense.expenseCreatedDate,
  //                 expenseName: expense.expenseName,
  //                 expenseAmount: expense.expenseAmount,
  //                 paymentMode: expense.paymentMode,
  //                 paymentStatus: expense.paymentStatus,
  //                 expenseDescription: expense.expenseDescription,
  //               };

  //               const response = await DeleteExpense(
  //                 // deleteData.customerId,
  //                 // deleteData.salonId,
  //                 // deleteData.expenseId,
  //                 // deleteData.expenseCreatedDate,
  //                 deleteData,
  //               );

  //               // Check if the response indicates success
  //               if (
  //                 response &&
  //                 (response.status === 200 ||
  //                   response.status === 204 ||
  //                   response.data?.success)
  //               ) {
  //                 Alert.alert('Success', 'Expense deleted successfully!', [
  //                   {
  //                     text: 'OK',
  //                     onPress: async () => {
  //                       if (route.params?.refreshExpenseList) {
  //                         await route.params.refreshExpenseList(); // Refresh list before navigating
  //                       }
  //                       navigation.goBack();
  //                     },
  //                   },
  //                 ]);
  //               } else {
  //                 throw new Error(
  //                   response?.data?.message || 'Delete operation failed',
  //                 );
  //               }
  //             } catch (error: any) {
  //               console.error('Error in delete operation:', error);
  //               Alert.alert(
  //                 'Error',
  //                 error.message || 'Failed to delete expense',
  //               );
  //             } finally {
  //               setIsDeleting(false);
  //             }
  //           },
  //         },
  //       ],
  //     );
  //   } 
  //   catch (error) {
  //     console.error('Error in delete handler:', error);
  //     Alert.alert('Error', 'An unexpected error occurred');
  //   }
  // };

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
          position: 'top',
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
          position: 'top',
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
        position: 'top',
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

  useEffect(() => {
    const fetchExpenseDetails = async () => {
      try {
        setLoading(true);

        if (!expenseId || !expenseCreatedDate) {
          console.error('Error: Expense ID or Date is missing.');
          return;
        }

        // Retrieve customerId and salonId from AsyncStorage
        const storedCustomerId = await AsyncStorage.getItem('customerId');
        // const storedSalonId = await AsyncStorage.getItem('salonId');
        const currentSalonId = org?.salonId;
        console.log('Retrieved customerId:', storedCustomerId);
        console.log('Current salonId:', currentSalonId);
        console.log('ExpenseId: ', expenseId);

        if (!storedCustomerId || !currentSalonId || !expenseId) {
          console.error('Customer ID or Salon ID is missing');
          return;
        }

        setcustomerId(storedCustomerId);
        setSalonId(currentSalonId);

        console.log('Fetching expense details for:', {
          customerId: storedCustomerId,
          salonId: currentSalonId,
          expenseId,
          expenseCreatedDate,
        });

        // Fetch expense details
        const response = await getSingleExpense(
          storedCustomerId,
          currentSalonId,
          expenseId,
          expenseCreatedDate,
        );
        console.log(
          'Full API Response:',
          JSON.stringify(response.data, null, 2),
        );

        if (response?.data) {
          setExpenseDetails(response.data);

          // Set category data from the expense object
          // if (expense?.expenseCategoryName) {
          //   setSelectedCategory({
          //     categoryId: expense.expenseCategoryId || '',
          //     categoryName: expense.expenseCategoryName
          //   });
          //   setCategoryDetails({
          //     categoryName: expense.expenseCategoryName,
          //     categoryId: expense.expenseCategoryId || ''
          //   });
          // }

          const categoryId = response.data.expense?.categoryId;
          console.log('Category ID from response:', categoryId);
          if (categoryId) {
            const categoryResponse = await getSingleExpenseCategory(
              storedCustomerId,
              currentSalonId,
              categoryId
            );
            console.log('Category Response:', categoryResponse?.data);

            // if (categoryResponse?.data) {
            //   setSelectedCategory({
            //     categoryId: categoryResponse.data.expenseCategoryId,
            //     categoryName: categoryResponse.data.expenseCategoryName
            //   });
            //   setCategoryDetails({
            //     categoryId: categoryResponse.data.expenseCategoryId,
            //     categoryName: categoryResponse.data.expenseCategoryName
            //   });
            // }
            if (categoryResponse?.data?.data) {  // Note the nested data property
              setSelectedCategory({
                categoryId: categoryResponse.data.data.categoryId,
                categoryName: categoryResponse.data.data.expenseCategoryName
              });
              setCategoryDetails({
                categoryId: categoryResponse.data.data.categoryId,
                categoryName: categoryResponse.data.data.expenseCategoryName
              });

              // Update edit expense data with category info
              setEditExpenseData(prev => ({
                ...prev,
                expenseCategoryName: categoryResponse.data.data.expenseCategoryName,
                categoryId: categoryResponse.data.data.categoryId
              }));
            }
          }


          // Check if receipt data is available
          const expenseReceipt = response.data.expense?.expenseReceipt;

          if (response.data, expense?.expenseReceipt) {
            // Assuming the format is JPEG if not explicitly provided
            const imageBase64 = `data:image/jpeg;base64,${expenseReceipt}`;
            console.log('Setting receipt image:', imageBase64);
            setReceiptImage(imageBase64);
          } else {
            console.error('Receipt image data is missing or malformed');
            alert('No receipt image available or the data is malformed.');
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

  const handleCategorySelect = (item: Category) => {
    // Only update the edit form data
    setEditExpenseData(prev => ({
      ...prev,
      expenseCategoryName: item.categoryName,
      categoryId: item.categoryId,
    }));
  
     // Store selected category temporarily for the form
  setSelectedCategory({
    categoryId: item.categoryId,
    categoryName: item.categoryName,
  });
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
            }));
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
      // Toast.show({
      //   type: 'error',
      //   text1: 'Category name cannot be empty',
      //   position: 'top',
      // });
      setCategoryError('This field is required');
    return;
    }

    try {
      setCategoryError(''); // Clear error when attempting to add
      setIsAdding(true);
      const storedCustomerId = await AsyncStorage.getItem('customerId');
      // const storedSalonId = await AsyncStorage.getItem('salonId');

      if (!storedCustomerId || !org?.salonId) {
        throw new Error('Customer ID or Salon ID is missing');
      }

      const categoryData = {
        customerId: storedCustomerId,
        salonId: org.salonId,
        expenseCategoryName: newCategory.trim(),
        expenseCategoryStatus: 'active'  // Changed from categoryStatus to expenseCategoryStatus
      };

      const response = await createExpenseCategory(categoryData);

      if (response?.status === 200) {
        // Refresh categories list
        const updatedCategoriesResponse = await getExpenseCategories(
          storedCustomerId,
          org.salonId,
        );
        if (updatedCategoriesResponse?.data) {
          const formattedCategories = updatedCategoriesResponse.data.map(
            (category: any) => ({
              categoryId: category.expenseCategoryId || category.categoryId,
              categoryName:
                category.expenseCategoryName || category.categoryName,
            }),
          );
          setCategories(formattedCategories);
        }

        Toast.show({
          type: 'success',
          text1: 'Category added successfully',
          position: 'top',
        });

        // Select the newly created category
        const newCategoryItem = {
          categoryId: response.data.categoryId,
          categoryName: newCategory.trim(),
        };
        handleCategorySelect(newCategoryItem);

        setNewCategory('');
        setShowAddCategoryModal(false);
      }
    } catch (error: any) {
      console.error('Category creation error:', error);
      Toast.show({
        type: 'error',
        text1: error.response?.data?.message || 'Failed to add category',
        position: 'top',
      });
    } finally {
      setIsAdding(false);
    }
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

        // if (imageUri && base64Data) {
        //   setReceiptPreview(imageUri);
        //   setReceiptBase64(base64Data);
        //   setReceiptImage(imageUri);

        //   // Update form data with the new image
        //   setEditExpenseData(prev => ({
        //     ...prev,
        //     expenseReceipt: base64Data,
        //   }));

        //   Toast.show({
        //     type: 'success',
        //     text1: 'Image uploaded successfully',
        //     position: 'top',
        //   });
        // }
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
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={styles.backbutton}>
        <Image
          source={require('../../assets/Icons/arrowleft.png')}
          style={{
            height: responsiveHeight(4),
            width: responsiveWidth(8),
          }}
        />
      </TouchableOpacity>

      <View style={styles.ExpenseProfileSection}>
        {/* Data */}
        <View style={styles.leftSide}>
          <View>
            <Text style={styles.name}>{expense?.expenseName.charAt(0).toUpperCase() + expense?.expenseName.slice(1)}</Text>
          </View>
          <View>
            <Text style={styles.categoryName}>
             {selectedCategory?.categoryName 
                ? selectedCategory.categoryName.charAt(0).toUpperCase() + selectedCategory.categoryName.slice(1)
                : '-'}
            </Text>
          </View>
        </View>

        {/* Edit and delete options */}
        <View
          style={{
            display: 'flex',
            flexDirection: 'row',
          }}>
          <TouchableOpacity onPress={handleEditPress} style={styles.editBtn}>
            <Image
              source={require('../../assets/Icons/commonEdit.png')}
              style={{
                height: 24,
                width: 24,
              }}
            />
          </TouchableOpacity>
          {/* <TouchableOpacity
            onPress={handleDeleteExpense}
            disabled={isDeleting}
            style={styles.deleteBtn}>
            {isDeleting ? (
              <ActivityIndicator size="small" color="#FF0000" />
            ) : (
              <Image
                source={require('../../assets/Icons/commonDelete.png')}
                style={{
                  height: 24,
                  width: 24,
                }}
              />
            )}
          </TouchableOpacity> */}
          <TouchableOpacity
            onPress={() => setIsDeleteModalVisible(true)}
            style={styles.deleteBtn}>
            <Image
              source={require('../../assets/Icons/commonDelete.png')}
              style={{
                height: 24,
                width: 24,
              }}
            />
          </TouchableOpacity>

          {/* Add Delete Confirmation Modal */}
          <Modal
            isVisible={isDeleteModalVisible}
            onBackdropPress={() => setIsDeleteModalVisible(false)}
            backdropOpacity={0.5}
            animationIn="fadeIn"
            animationOut="fadeOut"
            useNativeDriver={true}
            hideModalContentWhileAnimating={true}  // Add this line
            animationInTiming={300}  // Add this line
            animationOutTiming={300}>
            <View style={styles.deleteModalOverlay}>
              <View style={styles.deleteModalContainer}>
                <Text style={styles.deleteModalText}>
                  Are you sure you want to delete this expense?
                </Text>
                <View style={styles.deleteModalButtons}>
                  <TouchableOpacity
                    style={[styles.deleteModalButton, styles.deleteCancelButton]}
                    onPress={() => setIsDeleteModalVisible(false)}>
                    <Text style={styles.deleteButtonText}>No</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.deleteModalButton, styles.deleteButton]}
                    onPress={handleDeleteExpense}>
                    <Text style={[styles.deleteButtonText, { color: 'white' }]}>
                      Yes
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
        </View>
      </View>

      <View style={styles.detailsSection}>
        <View style={styles.dateRow}>
          <Text style={[styles.param, {width: '50%',}]}>Date: </Text>
          <Text style={[styles.paramDate, { flexWrap: 'wrap', width: '50%' }]}>
            {expense?.expenseCreatedDate}
          </Text>
        </View>
        <View style={styles.descriptionRow}>
          <Text style={styles.param}>Description:</Text>
          <Text style={[styles.paramDesc, { flexWrap: 'wrap', width: '50%' }]}>
            {expense?.expenseDescription || '-'}
          </Text>
        </View>
        <View style={styles.paymentStatusRow}>
          <Text style={styles.param}>Payment status:</Text>
          <Text
    style={[
      styles.paramPayStatus, 
      { 
        flexWrap: 'wrap', 
        width: '50%', 
        color: expense?.paymentStatus 
          ? (expense.paymentStatus.toLowerCase() === 'paid' ? '#1A9D0F' : '#FF0000')
          : '#808080' // Grey color for missing payment status
      }
    ]}>
            {/* {expense?.paymentStatus.charAt(0).toUpperCase() + expense?.paymentStatus.slice(1)} */}
{expense?.paymentStatus ? (
  expense.paymentStatus.charAt(0).toUpperCase() + expense.paymentStatus.slice(1)
) : '-'}
          </Text>
        </View>
        {expense?.paymentStatus?.toLowerCase() === 'paid' && (
          <View style={styles.paymentModeRow}>
            <Text style={styles.param}>Payment mode:</Text>
            <Text style={[
    styles.paramPayMode, 
    { 
      flexWrap: 'wrap', 
      width: '50%',
      color: expense?.paymentMode ? '#808080' : 'black' 
    }
  ]}>
              {expense?.paymentMode.charAt(0).toUpperCase() + expense?.paymentMode.slice(1)}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.expenseAmountSection}>
        <View style={styles.amountRow}>
          <Text style={styles.paramAmtStyle}>Amount</Text>
          <Text style={[styles.paramAmount, { flexWrap: 'wrap', width: '50%' }]}>
            ₹{expense?.expenseAmount}
          </Text>
        </View>
      </View>

      {receiptImage && (
        <View>
          <View style={styles.receiptImageContainer}>
            <View style={styles.imageOuterPart}>
              <Image
                source={{ uri: receiptImage }}
                style={{
                  width: responsiveWidth(50),
                  height: responsiveHeight(30),
                }}
              />
            </View>
          </View>

          {/* Share and Download buttons */}
          <View style={styles.buttons}>
            <TouchableOpacity style={styles.shareBtn} onPress={shareReceipt}>
              <Image
                source={require('../../assets/Icons/shareBtn.png')}
                style={{
                  width: 18,
                  height: 18,
                }}
              />
              <Text style={{ color: '#8D4CCD', fontWeight: '600' }}>Share</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.downloadBtn}
              onPress={downloadReceipt}>
              <Image
                source={require('../../assets/Icons/downloadBtn.png')}
                style={{ width: 18, height: 18 }}
              />
              <Text style={{ color: '#8D4CCD', fontWeight: '600' }}>
                Download
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Modal */}
      <Modal isVisible={isEditModalVisible}
        useNativeDriver={true}
        hideModalContentWhileAnimating={true}  // Add this line
        animationInTiming={300}  // Add this line
        animationOutTiming={300}>
        <View style={styles.AddServiceBox}>
          <View style={styles.updateExpenseView}>
            <Text style={styles.FormHeading}>Update Expense</Text>
          </View>
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled">

            {/* Add Category */}
            <View style={styles.rowContainer}>
              <Dropdown
                style={[styles.inputField, errors.expenseCategoryName ? styles.inputError : null]}
                itemTextStyle={{ color: 'black' }}
                placeholderStyle={styles.placeholderStyle}
                selectedTextStyle={styles.selectedTextStyle}
                data={categories}
                maxHeight={300}
                labelField="categoryName"
                valueField="categoryId"
                placeholder={
                  isLoadingCategories
                    ? 'Loading categories...'
                    : selectedCategory?.categoryName || 'Select category'
                }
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

                //added
                containerStyle={{
                  borderRadius: 10,
                  backgroundColor: '#FFFFFF',
                  // shadowColor: '#000',
                  // shadowOffset: { width: 0, height: 2 },
                  // shadowOpacity: 0.1,
                  // shadowRadius: 4,
                  // elevation: 3,
                  marginTop: 2
                }}
                activeColor="#F4F6F8"
                dropdownPosition="bottom"
                renderItem={(item, selected) => (
                  <View style={{
                    padding: responsiveHeight(1.5),
                    backgroundColor: selected ? '#F4F6F8' : '#FFFFFF'  // Selected: F4F6F8, Others: White
                  }}>
                    <Text style={{
                      color: selected ? '#8A2BE2' : 'black',          // Selected: 8A2BE2, Others: Black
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
                style={styles.AddButtonWithInputField}>
                <View style={styles.AddButtonWithInputFieldCircular}>
                  <Text style={styles.AddBtnTextWithInputField}>+</Text>
                </View>
              </TouchableOpacity>
            </View>
            {errors.expenseCategoryName ? (
              <Text style={styles.errorText}>{errors.expenseCategoryName}</Text>
            ) : null}

            <Modal
              visible={showAddCategoryModal}
              transparent={true}
              animationType="none"
              backdropOpacity={0.5}
            animationIn="fadeIn"
            animationOut="fadeOut"
            useNativeDriver={true}
         hideModalContentWhileAnimating={true}  // Add this line
         animationInTiming={300}  // Add this line
         animationOutTiming={300}>
              <View style={styles.modalContainer}>
                <View style={styles.overlay} />
                <View style={styles.modalContent}>
                  <Text style={styles.modalText}>Add Expense Category</Text>

                  {/* Input field for new category */}
                  <TextInput
                    style={styles.popUpInputField}
                    placeholder="Enter category name"
                    value={newCategory}
                    onChangeText={(text) => {
                      setNewCategory(text);
                      if(text.length  > 50){
                        setCategoryError('Category name must have 50 characters'); 
                      }else{
                        setCategoryError('');
                      }
                    }}
                  />
                  {categoryError ? <Text style={{
    color: 'red',
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  }}>{categoryError}</Text> : null}

                  {/* Buttons */}
                  <View style={styles.categoryBtnFlex}>
                    <TouchableOpacity
                      onPress={() => setShowAddCategoryModal(false)}
                      style={styles.popUpCancelBtn}>
                      <Text style={styles.popUpCancelText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={handleAddCategory}
                      style={styles.popUpAddBtn}
                      disabled={isAdding}>
                      <Text style={styles.popUpAddBtnText}>
                        {' '}
                        {isAdding ? 'Adding...' : 'Add'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </Modal>

            <View style={styles.newRowContainer}>
  <TextInput
    style={[
      styles.newInput,
      errors.expenseName ? styles.inputError : null
    ]}
    placeholder="Expense name *"
    onChangeText={text => {
      setEditExpenseData({ ...editExpenseData, expenseName: text });

      setErrors(prev => ({
        ...prev,
        expenseName: text.length > 50
          ? 'Expense name must have 50 characters'
          : ''
      }));
    }}
    value={editExpenseData.expenseName}
    // ❌ Remove this line
    // maxLength={50}
  />
  {errors.expenseName ? (
    <Text style={styles.errorText}>{errors.expenseName}</Text>
  ) : null}
</View>


            <View style={styles.newRowContainer}>
              <TextInput
                style={[styles.newInput, errors.expenseAmount ? styles.inputError : null]}
                placeholder="Amount *"
                keyboardType="numeric"
                onChangeText={text => {
                  const regex = /^\d*\.?\d{0,2}$/;
                  if (regex.test(text) || text === '') { setEditExpenseData({ ...editExpenseData, expenseAmount: text }) }
                }
                }
                value={editExpenseData.expenseAmount}
              />
              {errors.expenseAmount ? (
                <Text style={styles.errorText}>{errors.expenseAmount}</Text>
              ) : null}
            </View>

            {/* <View style={styles.newRowContainer}>
              <TextInput
                style={[styles.newInput, errors.expenseCreatedDate ? styles.inputError : null]}
                placeholder="Expense created date"
                onChangeText={text =>
                  setEditExpenseData({
                    ...editExpenseData,
                    expenseCreatedDate: text,
                  })
                }
                value={editExpenseData.expenseCreatedDate}
              />
              {errors.expenseCreatedDate ? (
    <Text style={styles.errorText}>{errors.expenseCreatedDate}</Text>
  ) : null}
            </View> */}

            <View style={styles.rowContainer}>
              <TouchableOpacity
                style={[styles.inputss2, errors.expenseCreatedDate ? styles.inputError : null]}
                onPress={() => setShowDatePicker(true)}>
                <Text style={{
                  color: editExpenseData.expenseCreatedDate ? 'black' : 'grey',
                  fontSize: responsiveFontSize(1.5),
                  marginLeft: 6,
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
                    top: 10,
                  }}
                />
              </TouchableOpacity>
              {errors.expenseCreatedDate ? (
                <Text style={styles.errorText}>{errors.expenseCreatedDate}</Text>
              ) : null}
            </View>

            {showDatePicker && (
              <DateTimePicker
                value={new Date()}
                mode="date"
                display="default"
                onChange={(event, selectedDate) => {
                  setShowDatePicker(false);
                  if (selectedDate) {
                    const formattedDate = moment(selectedDate).format('DD/MM/YYYY');
                    handleInputChange('expenseCreatedDate', formattedDate);
                  }
                }}
              />
            )}

            {/* Payment status */}
            <View style={styles.rowContainer}>
              <Dropdown
                style={styles.input}
                itemTextStyle={{ color: 'black' }}
                placeholderStyle={[
                  styles.placeholderStyle,
                  { color: 'grey' }
                ]}
                selectedTextStyle={styles.selectedTextStyle}
                data={PaymentStatus}
                labelField="label"
                valueField="value"
                placeholder={editExpenseData.paymentStatus ?
                  editExpenseData.paymentStatus.charAt(0).toUpperCase() +
                  editExpenseData.paymentStatus.slice(1) :
                  "Payment status"}
                value={editExpenseData.paymentStatus}
                onChange={item => {
                  handleInputChange('paymentStatus', item.value);
                }}
                iconStyle={{
                  tintColor: '#8A2BE2',
                  marginRight: responsiveWidth(5),
                }} // Change the icon color here and applying right margin

                //added
                containerStyle={{
                  borderRadius: 10,
                  backgroundColor: '#FFFFFF',
                  // shadowColor: '#000',
                  // shadowOffset: { width: 0, height: 2 },
                  // shadowOpacity: 0.1,
                  // shadowRadius: 4,
                  // elevation: 3,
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
            </View>

            {/* Payment mode */}
            {editExpenseData.paymentStatus?.toLowerCase() === 'paid' && (
              <View>
                <Dropdown
                  style={styles.input}
                  itemTextStyle={{ color: 'black' }}
                  placeholderStyle={styles.placeholderStyle}
                  selectedTextStyle={styles.selectedTextStyle}
                  data={PaymentModeData}
                  labelField="label"
                  valueField="value"
                  placeholder={editExpenseData.paymentMode ?
                    editExpenseData.paymentMode.charAt(0).toUpperCase() +
                    editExpenseData.paymentMode.slice(1) :
                    "Payment mode"}
                  value={editExpenseData.paymentMode}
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
              </View>
            )}



            <View style={styles.rowContainer}>
              <TextInput
                style={styles.input}
                placeholder="Description"
                onChangeText={text =>
                  setEditExpenseData({
                    ...editExpenseData,
                    expenseDescription: text,
                  })
                }
                value={editExpenseData.expenseDescription}
              />
            </View>

            {/* Receipt/bill image */}
            <View style={styles.rowContainer}>
              <TouchableOpacity onPress={handleImageUpload}
              >
                <View style={styles.input}>
                  <Text style={[styles.inputText, { color: receiptFileName ? 'black' : 'grey' }]}>
                    {receiptFileName || 'Upload receipt'}
                  </Text>
                </View>
              </TouchableOpacity>
              {/* <TouchableOpacity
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
              style={{
                position: 'absolute',
                top: -5,
                right: 75,
                backgroundColor: '#F8F8F8',
                borderRadius: 12,
                width: 20,
                height: 20,
                justifyContent: 'center',
                alignItems: 'center',
              }}>
                <View style={styles.AddButtonWithInputFieldCircular}>
                  <Text style={{
    color: '#000',
    fontWeight: 'bold',
    fontSize: 10,
  }}>+</Text>
                </View>
              </TouchableOpacity> */}
            </View>

            {/* Image Preview */}
            {(receiptPreview || receiptImage) ? (
              <View
                style={{
                  alignItems: 'center',
                  marginTop: 10,
                  height: 120,
                  width: responsiveWidth(80),
                  justifyContent: 'center',
                  alignContent: 'center',
                  marginLeft: 20,
                }}>
                <Image
                  source={{ uri: receiptPreview || receiptImage }}
                  style={{
                    width: 120,
                    height: 120,
                    borderRadius: 5,
                  }}
                  resizeMode="contain"
                />
                <TouchableOpacity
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
                  style={{
                    position: 'absolute',
                    top: -5,
                    right: 75,
                    backgroundColor: '#F8F8F8',
                    borderRadius: 12,
                    width: 20,
                    height: 20,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}>
                  <Text style={{
                    color: '#000',
                    fontWeight: 'bold',
                    fontSize: 10,
                  }}>X</Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </ScrollView>
          <View style={styles.btnFlex}>
            <TouchableOpacity
              // onPress={() => setIsEditModalVisible(false)}
              onPress={handleCancelEdit}
              style={styles.CancelBtn}>
              <Text style={styles.CancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleUpdateExpense}
              disabled={isUpdating}
              style={[styles.CancelBtn, { backgroundColor: '#8D4BCD' }]}>
              <Text style={styles.AddText2}>
                {isUpdating ? 'Updating...' : 'Update'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: responsiveWidth(6),
    backgroundColor: '#fff',
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backbutton: {
    marginBottom: responsiveHeight(3),
  },
  ExpenseProfileSection: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: responsiveHeight(2),
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    marginRight: responsiveWidth(12),
    color: '#8D4CCD',
  },
  categoryName: {},
  editBtn: {
    marginRight: 10,
  },
  detailsSection: {
    marginTop: responsiveHeight(3),
    marginBottom: responsiveHeight(2),
    paddingBottom: responsiveHeight(2),
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  param: {
    color: '#000',
    fontWeight: '600',
  },
  paramAmtStyle: {
    fontSize: responsiveFontSize(2),
    color: '#8D4CCD',
    fontWeight: '700',
  },
  paramAmount: {
    fontSize: responsiveFontSize(2),
    color: '#8D4CCD',
    fontWeight: '700',
    textAlign: 'left',
  },
  dateRow: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    // backgroundColor: 'red',
    marginBottom: responsiveHeight(0.5),
  },
  amountRow: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    // backgroundColor: 'red',
    marginBottom: responsiveHeight(0.5),
  },
  descriptionRow: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: responsiveHeight(0.5),
  },
  paymentModeRow: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: responsiveHeight(0.5),
  },
  paymentStatusRow: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  paramDate: {
    color: '#9D9D9D',
    // fontWeight: '600',
  },
  paramDesc: {
    color: '#9D9D9D',
    // fontWeight: '600',
  },
  paramPayMode: {
    color: '#000',
    // fontWeight: '600',
  },
  paramPayStatus: {
    color: '#1A9D0F',
    // fontWeight: '600',
  },
  receiptImageContainer: {
    // marginTop: 2, // Adjust as needed
    height: responsiveHeight(40),
    // width: responsiveWidth(50),
    alignItems: 'center', // Center the image
    justifyContent: 'center',
  },
  imageOuterPart: {
    padding: 8,
    borderColor: '#DFDFDF',
    borderWidth: 1,
    borderRadius: 5,
  },
  receiptLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10, // Space between label and image
  },
  receiptImage: {
    width: responsiveWidth(90), // Adjust width to fit the screen
    height: responsiveHeight(20), // Adjust height as necessary
    borderRadius: 10, // Optional for rounded corners
    resizeMode: 'contain', // Make sure the image scales proportionally
  },
  buttons: {
    display: 'flex',
    flexDirection: 'row',
    gap: 20,
    alignSelf: 'center',
  },
  shareBtn: {
    display: 'flex',
    flexDirection: 'row',
    padding: 10,
    justifyContent: 'center',
    paddingHorizontal: responsiveHeight(2),
    borderColor: '#8D4CCD',
    borderWidth: 2,
    borderRadius: 5,
    // backgroundColor: 'red',
    gap: 10,
  },
  downloadBtn: {
    display: 'flex',
    flexDirection: 'row',
    padding: 10,
    justifyContent: 'center',
    paddingHorizontal: responsiveHeight(2),
    borderColor: '#8D4CCD',
    borderWidth: 2,
    borderRadius: 5,
    // backgroundColor: 'red',
    gap: 10,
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
  updateExpenseView: {
    backgroundColor: '#fff',
    height: responsiveHeight(8),
    position: 'relative',
    borderRadius: responsiveWidth(5),
  },
  FormHeading: {
    color: '#8A2BE2',
    fontSize: responsiveFontSize(2.2),
    fontWeight: '700',
    marginLeft: responsiveWidth(7),
    marginTop: responsiveHeight(3),
    marginBottom: responsiveHeight(1),
  },
  rowContainer: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 35, //Adjust spacing between elements if needed
  },
  newRowContainer: {
    flexDirection: 'column',
    marginBottom: responsiveHeight(1),
    width: '100%',
    position: 'relative',
  },
  newInput: {
    height: responsiveHeight(5),
    width: responsiveWidth(80),
    borderRadius: responsiveWidth(2),
    backgroundColor: '#f5f5f5',
    color: 'black',
    marginVertical: responsiveHeight(0.5),
    marginLeft: responsiveHeight(2.5),
    paddingLeft: 25,
    fontSize: responsiveFontSize(1.5),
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
    paddingLeft: 20, // Adjust spacing for text
    fontSize: responsiveFontSize(1.5), // Adjust font size if required
    elevation: 0, // Remove shadow on Android
    shadowOpacity: 0, // No shadow opacity on iOS
    shadowRadius: 0, // No shadow radius on iOS
    shadowOffset: { width: 0, height: 0 }, // No shadow offset on iOS
    justifyContent: 'space-between',
  },
  inputField: {
    height: responsiveHeight(5), // Adjust as per your design
    width: responsiveWidth(66),
    borderWidth: 0, // Keeps a subtle border
    borderColor: '#e5e5e5', // Light gray for border
    borderRadius: responsiveWidth(2), // Rounded corners
    backgroundColor: '#f5f5f5', // Light gray background
    color: 'black', // Text color
    marginTop: responsiveHeight(2),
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
  placeholderStyle: {
    justifyContent: 'center',
    alignItems: 'center',
    fontSize: responsiveFontSize(1.5),
    color: '#000', // Subtle gray placeholder text
    fontFamily: 'Roboto-Regular',
  },
  selectedTextStyle: {
    fontSize: responsiveFontSize(1.6),
    color: 'black',
    fontFamily: 'Roboto-Medium',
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
  AddButtonWithInputField: {
    // position: 'relative',
    right: responsiveWidth(5),
    // bottom: responsiveHeight(14),
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    marginTop: responsiveHeight(2),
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
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    // backgroundColor: 'rgba(0,0,0,0.5)', // Dim background
    padding: responsiveWidth(5),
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

  // Delete modal
  deleteModalOverlay: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteModalContainer: {
    backgroundColor: 'white',
    padding: responsiveWidth(5),
    borderRadius: 10,
    width: responsiveWidth(80),
  },
  deleteModalText: {
    fontSize: responsiveFontSize(1.9),
    color: '#666',
    marginBottom: responsiveHeight(3),
    textAlign: 'center',
  },
  deleteModalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: responsiveHeight(1),
  },
  deleteModalButton: {
    paddingVertical: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(8),
    borderRadius: 5,
    minWidth: responsiveWidth(25),
  },
  deleteCancelButton: {
    backgroundColor: '#f0f0f0',
  },
  deleteButton: {
    backgroundColor: '#8D4BCD',
  },
  deleteButtonText: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '500',
    textAlign: 'center',
  },
  inputError: {
    borderColor: '#FF0000',
    borderWidth: 1,
  },
  errorText: {
    color: '#FF0000',
    fontSize: responsiveFontSize(1.4),
    marginLeft: responsiveWidth(7),
    marginTop: responsiveHeight(0.5),
  },
});

export default SingleExpenseScreen;
function alert(arg0: string) {
  throw new Error('Function not implemented.');
}
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  TextInput,
  Alert,
  ActivityIndicator,
  Image,
  Platform,
} from 'react-native';
import Modal from 'react-native-modal';
import Ionicons from 'react-native-vector-icons/Ionicons'; // Import Ionicons
import { useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import type { RootStackParamList } from '../../navigation/types';
import Toast from 'react-native-toast-message';
import { createOrganization, getAllSalonList, createCategoryService } from '../../Store/Api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LinearGradient from 'react-native-linear-gradient';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import AppMainHeader from '../../@ui/app-header/AppMainHeader';

const { width } = Dimensions.get('window');

const PLACEHOLDER_COLOR = '#CCCCCC';

// Add type definitions
type SavedSelectionsType = {
  [key: string]: {
    subServices: string[];
    amounts: Record<string, string>;
  };
};

type ServicesScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'ServicesScreen'>;
  route: {
    params: {
      salonName: string;
      salonId: string;
      salonData: {
        businessHours: never[];
        salonId: string;
        salonName: string;
        salonType: string;
        phoneNumber: string;
        countryCode: string;
        email: string;
        address: string;
        shopNumber: string;
        landmark: string;
        pincode: string;
        city: string;
        state: string;
        country: string;
        currency: string;
        // Logo?: string;
        salonLogo: string; // 🔁 changed from "Logo" to "salonLogo"
        customerId: string;
      };
      categories: Array<{
        categoryId: string;
        categoryName: string;
        subServices?: Array<{
          serviceId: string;
          serviceName: string;
          price: number;
        }>;
      }>;
      closedDays: string[];
      businessHours: Array<{
        day: string;
        start: string;
        end: string;
      }>;
      
      customerId: string;
    };
  };
};

const ServicesScreen = ({ navigation, route }: ServicesScreenProps) => {
  const {
    salonName,
    salonId,
    categories,
    salonData,
    closedDays,
    // workingHours,
    businessHours,
    customerId,
  } = route.params;

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [serviceCategories, setServiceCategories] = useState(categories);
  const [loading, setLoading] = useState(false);
  const [savedSelections, setSavedSelections] = useState<Record<string, {
    subServices: string[];
    amounts: Record<string, string>;
  }>>({});
  const [selectedMainServices, setSelectedMainServices] = useState<string[]>([]);

  // Add Category Modal State
  const [isAddCategoryModalVisible, setIsAddCategoryModalVisible] = useState(false);
  const [categoryName, setCategoryName] = useState('');
  const [categoryNameError, setCategoryNameError] = useState('');
  const [isAddingCategory, setIsAddingCategory] = useState(false);

  // Error state management
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleMainServiceSelect = (categoryId: string) => {
    setSelectedMainServices(prevSelected => {
      const updated = prevSelected.includes(categoryId)
        ? prevSelected.filter(id => id !== categoryId)
        : [...prevSelected, categoryId];

      // Update savedSelections accordingly
      setSavedSelections(prev => {
        const newSelections = { ...prev };
        if (updated.includes(categoryId)) {
          // Add default entry if not present
          if (!newSelections[categoryId]) {
            newSelections[categoryId] = {
              subServices: [],
              amounts: {},
            };
          }
        } else {
          // Remove from selections
          delete newSelections[categoryId];
        }
        return newSelections;
      });

      return updated;
    });
  };
  useEffect(() => {
    console.log("🧾 Updated savedSelections:", savedSelections);
  }, [savedSelections]);


  useEffect(() => {
    console.log("📥 Received Params on SalonCategorySelection Screen:");
    console.log("✅ Full route.params:", route.params);
    console.log("➡️ salonData:", route.params?.salonData);
    console.log("📦 categories:", route.params?.categories);
    console.log("🧾 savedSelections:", route.params?.savedSelections);
  }, []);


  //Can also use this.........
  // const handleContinue = async () => {
  //   if (selectedMainServices.length === 0) {
  //     Toast.show({
  //       type: 'error',
  //       text1: 'Error',
  //       text2: 'Please select at least one service category',
  //       position: 'bottom',
  //       visibilityTime: 3000,
  //       autoHide: true,
  //     });
  //     return;
  //   }

  //   setLoading(true);
  //   setHasError(false);
  //   setErrorMessage('');

  //   try {
  //     console.log("🖼️ Logo before sending:", salonData.salonLogo);

  //     // const transformedCategories = selectedMainServices.map((cat: any) =>
  //     //   typeof cat === 'string' ? cat : cat?.categoryId
  //     // );

  //     // ✅ Transform selected category IDs to category names/objects
  //   const transformedCategories = selectedMainServices.map((categoryId: string) => {
  //     // Find the category object from serviceCategories
  //     const categoryObj = serviceCategories.find(cat => cat.categoryId === categoryId);
      
  //     if (categoryObj) {
  //       // Return the category name for the API
  //       return categoryObj.categoryName;
  //     }
      
  //     // Fallback: if categoryId is already a string name, return as is
  //     return categoryId;
  //   });


  //     console.log('🧩 selectedMainServices transformed:', transformedCategories);

  //     const payload = {
  //       customerId: salonData.customerId,
  //       salonName: salonData.salonName,
  //       salonType: salonData.salonType || '',
  //       phoneNumber: salonData.phoneNumber,
  //       email: salonData.email,
  //       address: salonData.address,
  //       shopNumber: salonData.shopNumber,
  //       landmark: salonData.landmark,
  //       pincode: salonData.pincode,
  //       city: salonData.city,
  //       state: salonData.state,
  //       country: salonData.country,
  //       salonLogo: salonData.salonLogo || '',
  //       closedDays: closedDays || [],
  //       serviceCategories: transformedCategories, // ✅ stays as array of strings
  //       // businessHours: {
  //       //   start: salonData.businessHours?.start || '',
  //       //   end: salonData.businessHours?.end || '',
  //       // },
  //       businessHours: salonData.businessHours || [], // ✅ use the full array directly

  //     };

  //     console.log('📤 Sending ordered payload to createOrganization:', JSON.stringify(payload));
  //     console.log("✅ Final serviceCategories array & types:");
  //     transformedCategories.forEach((id, index) =>
  //       console.log(`  [${index}]`, id, '-', typeof id)
  //     );


  //     const response = await createOrganization(payload);
  //     console.log('📥 Organization API Response:', response);

  //     let salonId;

  //     if (response?.statusCode === 204) {
  //       const existingSalonResponse = await getAllSalonList(customerId);
  //       console.log('📥 Existing Salon Response:', existingSalonResponse);

  //       if (existingSalonResponse?.data?.data) {
  //         const existingSalon = existingSalonResponse.data.data.find(
  //           (salon: any) =>
  //             salon.salonName.toLowerCase() === salonData.salonName.toLowerCase()
  //         );
  //         if (existingSalon) {
  //           salonId = existingSalon.salonId;
  //           console.log('✅ Found existing salon:', existingSalon);
  //         }
  //       }
  //     } else if (response?.success && response.data) {
  //       salonId = response.data.salonId || response.data?.data?.salonId;
  //       console.log('✅ Created new salon with ID:', salonId);
  //     }

  //     if (!salonId) {
  //       throw new Error('Could not determine salon ID');
  //     }

  //     await AsyncStorage.setItem('salonId', salonId.toString());
  //     await AsyncStorage.setItem(
  //       `salon_${salonId}`,
  //       JSON.stringify({
  //         ...salonData,
  //         salonId,
  //         serviceCategories: transformedCategories,
  //         closedDays: closedDays || [],
  //         businessHours: salonData.businessHours || [],
  //       })
  //     );


  //     const navigationData = {
  //       selectedMainServices,
  //       salonId,
  //       customerId: salonData.customerId,
  //       salonName: salonData.salonName,
  //       salonData: {
  //         salonId,
  //         salonName: salonData.salonName,
  //         phoneNumber: salonData.phoneNumber,
  //         email: salonData.email,
  //         address: salonData.address,
  //         shopNumber: salonData.shopNumber,
  //         landmark: salonData.landmark,
  //         pincode: salonData.pincode,
  //         city: salonData.city,
  //         state: salonData.state,
  //         country: salonData.country,
  //         currency: salonData.currency,
  //         salonLogo: salonData.salonLogo,
  //         customerId: salonData.customerId,
  //       },
  //       serviceCategories: selectedMainServices, // ✅ renamed key in navigationData too
  //       savedSelections,
  //       closedDays: closedDays || [],
  //       businessHours: salonData.businessHours || [],

  //     };

  //     console.log('🚀 Navigating to Dashboard with data:', navigationData);

  //     Toast.show({
  //       type: 'success',
  //       text1: 'Success',
  //       text2: 'Salon created successfully',
  //       position: 'bottom',
  //       visibilityTime: 3000,
  //       autoHide: true,
  //     });


  //     navigation.reset({
  //       index: 0,
  //       routes: [{ name: 'Dashboard', params: navigationData }],
  //     });
  //   } catch (error: any) {
  //     console.error('❌ Error:', {
  //       message: error.message,
  //       response: error.response?.data,
  //       status: error.response?.status,
  //     });

  //     setHasError(true);

  //     // Determine error message based on error type
  //     if (error.message?.includes('Network Error') || error.code === 'NETWORK_ERROR') {
  //       setErrorMessage('Network connection failed. Please check your internet connection.');
  //     } else if (error.response?.status === 404) {
  //       setErrorMessage('Service not found. Please try again.');
  //     } else if (error.response?.status >= 500) {
  //       setErrorMessage('Server error. Please try again later.');
  //     } else if (error.response?.status === 401) {
  //       setErrorMessage('Authentication failed. Please login again.');
  //     } else if (error.response?.status === 400) {
  //       setErrorMessage('Invalid data provided. Please check your information.');
  //     } else {
  //       setErrorMessage('Failed to create salon. Please try again.');
  //     }

  //     Toast.show({
  //       type: 'error',
  //       text1: 'Error',
  //       text2: error.response?.data?.message || error.message || 'Failed to create salon',
  //       position: 'bottom',
  //       visibilityTime: 4000,
  //       autoHide: true,
  //     });
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const handleContinue = async () => {
    if (selectedMainServices.length === 0) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Please select at least one service category',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
      return;
    }
  
    setLoading(true);
    setHasError(false);
    setErrorMessage('');
  
    try {
      console.log("🖼️ Logo before sending:", salonData.salonLogo);
  
      // ✅ Transform selected category IDs to proper API format
      const transformedCategories = selectedMainServices.map((categoryId: string) => {
        // Find the category object from serviceCategories
        const categoryObj = serviceCategories.find(cat => cat.categoryId === categoryId);
        
        if (categoryObj) {
          // Check if this is a newly created category (temporary ID)
          const isNewCategory = categoryId.length > 10 && /^\d+$/.test(categoryId); // Check if ID is numeric timestamp
          
          if (isNewCategory) {
            // For new categories, send categoryName
            return { categoryName: categoryObj.categoryName };
          } else {
            // For existing categories, send categoryId
            return { categoryId: categoryObj.categoryId };
          }
        }
        
        // Fallback: treat as new category name
        return { categoryName: categoryId };
      });
  
      console.log('🧩 selectedMainServices transformed to API format:', transformedCategories);
  
      const payload = {
        customerId: salonData.customerId,
        salonName: salonData.salonName,
        salonType: salonData.salonType || '',
        phoneNumber: salonData.phoneNumber,
        countryCode: salonData.countryCode,
        email: salonData.email,
        address: salonData.address,
        shopNumber: salonData.shopNumber,
        landmark: salonData.landmark,
        pincode: salonData.pincode,
        city: salonData.city,
        state: salonData.state,
        country: salonData.country,
        salonLogo: salonData.salonLogo || '',
        closedDays: closedDays || [],
        serviceCategories: transformedCategories, // ✅ Now sending category names
        businessHours: salonData.businessHours || [],
      };
  
      console.log('📤 Sending ordered payload to createOrganization:', JSON.stringify(payload));
      console.log("✅ Final serviceCategories array & format:");
      transformedCategories.forEach((category, index) =>
        console.log(`  [${index}]`, JSON.stringify(category))
      );
  
      const response = await createOrganization(payload);
      console.log('📥 Organization API Response:', response);
  
      let salonId;
  
      if (response?.statusCode === 204) {
        const existingSalonResponse = await getAllSalonList(customerId);
        console.log('📥 Existing Salon Response:', existingSalonResponse);
  
        if (existingSalonResponse?.data?.data) {
          const existingSalon = existingSalonResponse.data.data.find(
            (salon: any) =>
              salon.salonName.toLowerCase() === salonData.salonName.toLowerCase()
          );
          if (existingSalon) {
            salonId = existingSalon.salonId;
            console.log('✅ Found existing salon:', existingSalon);
          }
        }
      } else if (response?.success && response.data) {
        salonId = response.data.salonId || response.data?.data?.salonId;
        console.log('✅ Created new salon with ID:', salonId);
      }
  
      if (!salonId) {
        throw new Error('Could not determine salon ID');
      }
  
      await AsyncStorage.setItem('salonId', salonId.toString());
      await AsyncStorage.setItem(
        `salon_${salonId}`,
        JSON.stringify({
          ...salonData,
          salonId,
          serviceCategories: transformedCategories, // ✅ Store category objects
          closedDays: closedDays || [],
          businessHours: salonData.businessHours || [],
        })
      );
  
      const navigationData = {
        selectedMainServices,
        salonId,
        customerId: salonData.customerId,
        salonName: salonData.salonName,
        salonData: {
          salonId,
          salonName: salonData.salonName,
          phoneNumber: salonData.phoneNumber,
          email: salonData.email,
          address: salonData.address,
          shopNumber: salonData.shopNumber,
          landmark: salonData.landmark,
          pincode: salonData.pincode,
          city: salonData.city,
          state: salonData.state,
          country: salonData.country,
          currency: salonData.currency,
          salonLogo: salonData.salonLogo,
          customerId: salonData.customerId,
        },
        serviceCategories: selectedMainServices, // ✅ Keep IDs for navigation
        savedSelections,
        closedDays: closedDays || [],
        businessHours: salonData.businessHours || [],
      };
  
      console.log('🚀 Navigating to Dashboard with data:', navigationData);
  
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Salon created successfully',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
  
      navigation.reset({
        index: 0,
        routes: [{ name: 'Dashboard', params: navigationData }],
      });
    } catch (error: any) {
      console.error('❌ Error:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
  
      setHasError(true);
  
      // Determine error message based on error type
      if (error.message?.includes('Network Error') || error.code === 'NETWORK_ERROR') {
        setErrorMessage('Network connection failed. Please check your internet connection.');
      } else if (error.response?.status === 404) {
        setErrorMessage('Service not found. Please try again.');
      } else if (error.response?.status >= 500) {
        setErrorMessage('Server error. Please try again later.');
      } else if (error.response?.status === 401) {
        setErrorMessage('Authentication failed. Please login again.');
      } else if (error.response?.status === 400) {
        setErrorMessage('Invalid data provided. Please check your information.');
      } else {
        setErrorMessage('Failed to create salon. Please try again.');
      }
  
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.response?.data?.message || error.message || 'Failed to create salon',
        position: 'bottom',
        visibilityTime: 4000,
        autoHide: true,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (categories) {
      setServiceCategories(categories);
    }
  }, [categories]);

  // Add Category Functions
  const toggleAddCategory = () => {
    setIsAddCategoryModalVisible(!isAddCategoryModalVisible);
    setCategoryName('');
    setCategoryNameError('');
  };

  const handleAddCategory = async () => {
    const trimmedName = categoryName.trim();

    if (!trimmedName) {
      setCategoryNameError('This field is required');
      return;
    }

    if (trimmedName.length > 50) {
      setCategoryNameError("Category name can't exceed 50 characters");
      return;
    }

    // Check if category already exists (case-insensitive)
    const categoryExists = serviceCategories.some(
      category =>
        category.categoryName.toLowerCase() === trimmedName.toLowerCase()
    );

    if (categoryExists) {
      setCategoryNameError('This category already exists');
      return;
    }

    // Proceed to add
    setCategoryNameError('');
    setIsAddingCategory(true);

    try {
      await createCategoryService(customerId, salonId, {
        serviceCategoryName: trimmedName,
      });

      // Add the new category to the local state
      const newCategory = {
        categoryId: Date.now().toString(), // Temporary ID
        categoryName: trimmedName,
        subServices: []
      };

      setServiceCategories(prev => [...prev, newCategory]);

      // Automatically select the newly created category
      setSelectedMainServices(prev => [...prev, newCategory.categoryId]);

      setCategoryName('');
      setIsAddCategoryModalVisible(false);

      Toast.show({
        text1: 'Category added successfully',
        text1Style: { fontSize: 12 },
        type: 'success',  
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    } catch (error: any) {
      console.error('❌ Error adding category:', error);

      // Determine error message based on error type
      let errorMsg = 'Failed to add category';

      if (error.message?.includes('Network Error') || error.code === 'NETWORK_ERROR') {
        errorMsg = 'Network connection failed. Please check your internet connection.';
      } else if (error.response?.status === 404) {
        errorMsg = 'Service not found. Please try again.';
      } else if (error.response?.status >= 500) {
        errorMsg = 'Server error. Please try again later.';
      } else if (error.response?.status === 401) {
        errorMsg = 'Authentication failed. Please login again.';
      } else if (error.response?.status === 400) {
        errorMsg = 'Invalid category name. Please check your input.';
      } else if (error.response?.data?.message) {
        errorMsg = error.response.data.message;
      }

      Toast.show({
        text1: 'Error',
        text2: errorMsg,
        text1Style: { fontSize: 14, color: 'red' },
        type: 'error',
        position: 'bottom',
        visibilityTime: 4000,
        autoHide: true,
      });
    } finally {
      setIsAddingCategory(false);
    }
  };

  // Add Time Picker State
  const [isTimePickerVisible, setIsTimePickerVisible] = useState(false);
  const [selectedTime, setSelectedTime] = useState(new Date());

  const handleTimeConfirm = (time: Date) => {
    setSelectedTime(time);
    setIsTimePickerVisible(false);
  };

  return (
    <View style={styles.container}>
      <View>
        {/* <LinearGradient
          colors={['#E194D3', '#273186']}
          start={{ x: 0.65, y: 0.95 }}
          end={{ x: 0.41, y: 0.01 }}
          locations={[0, 1]}
          style={styles.headerGradient}
        >
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}>
              <Image
                source={require('../../assets/Icons/arrowleft.png')}
                style={{
                  height: 28,
                  width: 28,
                }}
              />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Select Category</Text>
          </View>
        </LinearGradient> */}

        <AppMainHeader 
          title='Select Category'
          leftButtonType='back'
        />
      </View>

      {/* Create Category Button - Above the list */}
      <TouchableOpacity
        style={styles.createCategoryButton}
        onPress={toggleAddCategory}
        activeOpacity={0.7}
      >
        <Text style={styles.createCategoryText}>+ Create Category</Text>
      </TouchableOpacity>

      <View style={styles.contentContainer}>
        {hasError ? (
          // Error State View
          <View style={styles.errorContainer}>
            <Ionicons name="cloud-offline-outline" size={80} color="#6C33A3" />
            <Text style={styles.errorTitle}>Connection Error</Text>
            <Text style={styles.errorMessage}>{errorMessage}</Text>
            <TouchableOpacity
              style={styles.reloadButton}
              onPress={() => {
                setHasError(false);
                setErrorMessage('');
                handleContinue();
              }}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={['#E194D3', '#273186']}
                start={{ x: 0.65, y: 0.95 }}
                end={{ x: 0.41, y: 0.01 }}
                locations={[0, 1]}
                style={styles.reloadButtonGradient}
              >
                <Ionicons name="reload" size={20} color="#fff" style={{ marginRight: 8 }} />
                <Text style={styles.reloadButtonText}>Retry</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <View style={styles.listContainer}>
              <FlatList
                data={serviceCategories}
                keyExtractor={item => item.categoryId.toString()}
                renderItem={({ item }) => (
                  <View style={styles.serviceContainer}>
                    <TouchableOpacity
                      style={styles.mainServiceItem}
                      onPress={() => handleMainServiceSelect(item.categoryId)}>
                      <View style={styles.rowLeft}>
                        <View style={styles.circularCheckbox}>
                          {selectedMainServices.includes(item.categoryId) && (
                            <View style={styles.circularCheckboxSelected} />
                          )}
                        </View>
                        <View>
                          <Text style={styles.mainServiceText}>
                            {item.categoryName}
                          </Text>
                          {savedSelections[item.categoryId]?.subServices?.length > 0 && (
                            <Text style={styles.selectedServicesText}>
                              {`${savedSelections[item.categoryId]?.subServices.length || 0} services selected`}
                            </Text>
                          )}
                        </View>
                      </View>
                    </TouchableOpacity>
                  </View>
                )}
              />
            </View>

            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[
                  styles.UpdateBtn,
                  (loading || selectedMainServices.length === 0) && styles.disabledButton,
                ]}
                onPress={handleContinue}
                disabled={loading || selectedMainServices.length === 0}>
                <LinearGradient
                  colors={['#273186', '#E194D3']}
                  start={{ x: 0.1, y: 0.1 }}
                  end={{ x: 1, y: 0.5 }}
                  style={[styles.UpdateBtn, { position: 'absolute', width: '100%', height: '100%' }]}
                />
                <Text style={styles.UpdateText}>
                  {loading ? 'Creating Salon' : 'Create Salon'}
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>

      <DateTimePickerModal
        isVisible={isTimePickerVisible}
        mode="time"
        onConfirm={handleTimeConfirm}
        onCancel={() => setIsTimePickerVisible(false)}
        is24Hour={false}
      />

      {/* Add Category Modal */}
      <Modal
        isVisible={isAddCategoryModalVisible}
        animationIn="slideInUp"
        animationOut="slideOutDown"
        onBackdropPress={toggleAddCategory}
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
        <View style={styles.modalContainer}>
          <LinearGradient
            colors={['#E194D3', '#273186']}
            start={{ x: 0.65, y: 0.95 }}
            end={{ x: 0.41, y: 0.01 }}
            locations={[0, 1]}
            style={styles.modalHeader}
          >
            <Text style={styles.modalHeaderText}>Add Category</Text>
          </LinearGradient>

          <View style={styles.modalContent}>
            <Text style={styles.modalInputLabel}>Service category *</Text>
            <TextInput
              style={styles.modalTextInput}
              placeholder="Enter category name"
              value={categoryName}
              placeholderTextColor={'grey'}
              onChangeText={text => {
                setCategoryName(text);
                if (text.trim().length > 50) {
                  setCategoryNameError("Category name can't exceed 50 characters");
                } else {
                  setCategoryNameError('');
                }
              }}
            />
            {categoryNameError ? (
              <Text style={styles.modalErrorText}>{categoryNameError}</Text>
            ) : null}

            <View style={styles.modalButtonContainer}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={toggleAddCategory}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalAddButton}
                onPress={handleAddCategory}
                disabled={isAddingCategory}>
                <LinearGradient
                  colors={['#E194D3', '#273186']}
                  start={{ x: 0.65, y: 0.95 }}
                  end={{ x: 0.41, y: 0.01 }}
                  locations={[0, 1]}
                  style={styles.modalAddButtonGradient}
                >
                  <Text style={styles.modalAddText}>
                    {isAddingCategory ? 'Adding...' : 'Add'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Toast Component */}
      <Toast />
    </View>
  );
};

const additionalStyles = StyleSheet.create({
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  scrollableContent: {
    flexGrow: 0,
    maxHeight: '70%',
    paddingRight: 2,
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  contentContainer: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
  },
  listContainer: {
    flex: 1,
    marginHorizontal: responsiveWidth(5),
  },
  buttonContainer: {
    paddingHorizontal: responsiveWidth(5),
    paddingBottom: responsiveHeight(2),
    alignItems: 'flex-end',
    backgroundColor: '#fff',
  },
  headerGradient: {
    paddingTop: responsiveHeight(2.5),
    paddingBottom: responsiveHeight(2.5),
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(6),
  },
  headerTitle: {
    fontSize: responsiveFontSize(2.4),
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
    textAlign: 'center',
    marginRight: responsiveWidth(8), // To offset the back button width
  },
  backButton: {
    paddingVertical: 10,
    marginRight: responsiveWidth(4)
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    paddingHorizontal: responsiveWidth(16),
    color: "#6C33A3",
    textAlign: 'center',
  },
  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  serviceContainer: {
    marginBottom: responsiveHeight(1.5),
    backgroundColor: '#ffffff',
    marginVertical: responsiveHeight(2),
    borderRadius: 8,
    backfaceVisibility: 'hidden',
  },
  mainServiceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  circularCheckbox: {
    height: 15,
    width: 15,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#7E57C2',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  circularCheckboxSelected: {
    height: 8,
    width: 8,
    borderRadius: 6,
    backgroundColor: '#7E57C2',
  },
  mainServiceText: {
    fontSize: responsiveFontSize(2.2),
    color: 'black',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: responsiveWidth(4),
    borderTopRightRadius: responsiveWidth(4),
    overflow: 'hidden',
    maxHeight: responsiveHeight(60),
    width: '100%',
  },
  modalContent: {
    backgroundColor: '#fff',
    padding: responsiveWidth(2),
    paddingHorizontal: responsiveWidth(3),
  },
  modalInputLabel: {
    color: '#666',
    fontSize: responsiveFontSize(1.6),
    fontWeight: '500',
    marginTop: responsiveHeight(2),
  },
  modalTextInput: {
    backgroundColor: '#f5f5f5',
    borderRadius: responsiveWidth(3),
    paddingHorizontal: responsiveWidth(4),
    height: responsiveHeight(6),
    marginBottom: responsiveHeight(1),
    marginHorizontal: responsiveWidth(0),
    fontSize: responsiveFontSize(1.8),
    borderWidth: 0,
    color: '#000',
    marginTop: responsiveHeight(1),
  },
  modalErrorText: {
    color: 'red',
    fontSize: responsiveFontSize(1.3),
    marginTop: responsiveHeight(-1),
    marginBottom: responsiveHeight(0.3),
    marginLeft: responsiveWidth(1),
  },
  modalButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: responsiveHeight(2),
  },
  modalCancelButton: {
    width: responsiveWidth(35),
    height: responsiveHeight(5),
    backgroundColor: '#fff',
    borderRadius: responsiveWidth(2),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    flex: 1,
    marginRight: responsiveWidth(2),
  },
  modalCancelText: {
    color: '#888282',
    fontSize: responsiveFontSize(1.9),
    fontWeight: '800',
    textAlign: 'center',
  },
  modalAddButton: {
    width: responsiveWidth(35),
    height: responsiveHeight(5),
    borderRadius: responsiveWidth(2),
    overflow: 'hidden',
    flex: 1,
  },
  modalAddButtonGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalAddText: {
    color: 'white',
    fontSize: responsiveFontSize(1.9),
    fontWeight: '800',
    textAlign: 'center',
  },
  modalHeader: {
    paddingVertical: responsiveHeight(2),
    borderTopLeftRadius: responsiveWidth(4),
    borderTopRightRadius: responsiveWidth(4),
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalHeaderText: {
    color: '#fff',
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
  },
  selectedServicesText: {
    fontSize: 12,
    color: '#7E57C2',
    marginTop: 4,
  },
  saveButton: {
    backgroundColor: '#7E57C2',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  disabledButton: {
    opacity: 0.5,
  },
  createCategoryButton: {
    alignSelf: 'flex-end',
    marginTop: responsiveHeight(1),
    marginBottom: responsiveHeight(1),
    marginRight: responsiveWidth(5),
    paddingHorizontal: responsiveWidth(3),
    paddingVertical: responsiveHeight(1),
  },
  createCategoryText: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
    color: '#7E57C2',
    textDecorationLine: 'underline',
  },
  UpdateBtn: {
    height: responsiveHeight(6),
    width: responsiveWidth(40),
    justifyContent: 'center',
    alignItems: 'center',
    textAlign: 'center',
    backgroundColor: 'rgba(141, 75, 205, 1)',
    borderRadius: responsiveWidth(3),
    color: 'white',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  },
  UpdateText: {
    color: 'white',
    alignSelf: 'center',
    fontSize: responsiveFontSize(1.9),
    fontWeight: '800',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: responsiveWidth(4),
  },
  errorTitle: {
    fontSize: responsiveFontSize(2.4),
    fontWeight: 'bold',
    color: '#333',
    marginBottom: responsiveHeight(2),
  },
  errorMessage: {
    fontSize: responsiveFontSize(1.8),
    color: '#666',
    textAlign: 'center',
    marginBottom: responsiveHeight(3),
  },
  reloadButton: {
    backgroundColor: '#7E57C2',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  reloadButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reloadButtonText: {
    color: 'white',
    fontSize: responsiveFontSize(1.9),
    fontWeight: '800',
  },
  ...additionalStyles,
});

export default ServicesScreen;
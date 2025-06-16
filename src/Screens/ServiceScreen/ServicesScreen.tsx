import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
  Image,
  Platform,
} from 'react-native';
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
import { createOrganization, getAllSalonList } from '../../Store/Api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LinearGradient from 'react-native-linear-gradient';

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
        salonId: string;
        salonName: string;
        salonType: string;
        phoneNumber: string;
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
      // workingHours: Record<string, {
      //   from: string;
      //   to: string;
      //   fromPeriod: 'AM' | 'PM';
      //   toPeriod: 'AM' | 'PM';
      //   start: string;
      //   end: string;
      // }>;
      // businessHours: {
      //   start: string;
      //   end: string;
      // };
      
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

  // const handleMainServiceSelect = (categoryId: string) => {
  //   setSelectedMainServices(prevSelected => {
  //     if (prevSelected.includes(categoryId)) {
  //       return prevSelected.filter(id => id !== categoryId);
  //     } else {
  //       return [...prevSelected, categoryId];
  //     }
  //   });
  // };
  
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
    try {
      console.log("🖼️ Logo before sending:", salonData.salonLogo);

      const transformedCategories = selectedMainServices.map((cat: any) =>
        typeof cat === 'string' ? cat : cat?.categoryId
      );
      

      console.log('🧩 selectedMainServices transformed:', transformedCategories);

      // const payload = {
      //   customerId: salonData.customerId,
      //   salonName: salonData.salonName,
      //   salonType: salonData.salonType || '',
      //   phoneNumber: salonData.phoneNumber,
      //   email: salonData.email,
      //   address: salonData.address,
      //   shopNumber: salonData.shopNumber,
      //   landmark: salonData.landmark,
      //   pincode: salonData.pincode,
      //   city: salonData.city,
      //   state: salonData.state,
      //   country: salonData.country,
      //   currency: salonData.currency,
      //   salonLogo: salonData.salonLogo || null,
      //   closedDays: closedDays || [],
      //   // serviceCategories: selectedMainServices, // ✅ only IDs
      //   serviceCategories: transformedCategories, // ✅ use the logged variable
      //   businessHours: {
      //     start: workingHours.start,
      //     end: workingHours.end,
      //   },
      // };
      const payload = {
        customerId: salonData.customerId,
        salonName: salonData.salonName,
        salonType: salonData.salonType || '',
        phoneNumber: salonData.phoneNumber,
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
        serviceCategories: transformedCategories, // ✅ stays as array of strings
        businessHours: {
          start: salonData.businessHours?.start || '',
          end: salonData.businessHours?.end || '',
        },
        
      };
      
      console.log('📤 Sending ordered payload to createOrganization:', JSON.stringify(payload));
      console.log("✅ Final serviceCategories array & types:");
transformedCategories.forEach((id, index) =>
  console.log(`  [${index}]`, id, '-', typeof id)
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
      // await AsyncStorage.setItem(`salon_${salonId}`, JSON.stringify({ ...salonData, salonId }));
      await AsyncStorage.setItem(
        `salon_${salonId}`,
        JSON.stringify({
          ...salonData,
          salonId,
          serviceCategories: transformedCategories,
          closedDays: closedDays || [],
          businessHours: {
            start: salonData.businessHours?.start || '',
            end: salonData.businessHours?.end || '',
          },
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
        serviceCategories: selectedMainServices, // ✅ renamed key in navigationData too
        savedSelections,
        closedDays: closedDays || [],
        businessHours: {
          start: salonData.businessHours?.start || '',
          end: salonData.businessHours?.end || '',
        },
        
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

      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.response?.data?.message || error.message || 'Failed to create salon',
        position: 'bottom',
        visibilityTime: 3000,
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

  return (
    <View style={styles.container}>
      <View>
        <LinearGradient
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
                  height: responsiveHeight(4),
                  width: responsiveWidth(8),
                }}
              />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Select Category</Text>
          </View>
        </LinearGradient>
      </View>

      <View style={styles.contentContainer}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#6C33A3" />
          </View>
        ) : (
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
        )}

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
              {loading ? 'Creating Salon' : 'Continue'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const additionalStyles = StyleSheet.create({
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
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
    marginTop: responsiveHeight(2),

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
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '90%',
    maxHeight: '80%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  subOptionsContainer: {
    paddingTop: 8,
    paddingBottom: 8,
    maxHeight: 300,
  },
  subOptionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  subOptionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  subOptionText: {
    fontSize: 16,
    color: '#333',
  },
  footerButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 20,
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
  footerBackButton: {
    backgroundColor: 'transparent', // Makes the background transparent
    padding: 10,
    borderRadius: 8,
    width: width / 2.5,
    alignItems: 'center',
    borderWidth: 1, // Optional: Adds a border to make the button shape visible
    borderColor: '#7E57C2', // Optional: Sets border color to match the text color
  },
  footerBackButtonText: {
    color: '#7E57C2', // Sets text color to #7E57C2
    fontSize: 16,
    fontWeight: 'bold',
  },
  footerButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  arrowIcon: {
    position: 'absolute', // Make the arrow icon position absolute
    right: 10, // Position it at the most right of the screen
  },
  customServiceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  customServiceInput: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginRight: 8,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#fff',
  },
  addCustomServiceButton: {
    backgroundColor: '#7E57C2',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addCustomServiceButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#ddd',
    marginVertical: 8,
  },
  removeButton: {
    padding: 8,
    marginLeft: 8,
  },
  elevatedContainer: {
    elevation: 2, // Android
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
  },
  scrollViewContent: {
    paddingBottom: 20,
  },
  amountContainer: {
    marginHorizontal: 8,
    flex: 1,
    maxWidth: 120,
  },
  amountInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#fff',
    paddingHorizontal: 12, // Increased padding
    height: 44, // Slightly taller for better touch targets
  },
  currencySymbol: {
    fontSize: 16,
    color: '#666', // Slightly lighter than the input text
    marginRight: 4,
    fontWeight: '500',
  },
  amountInput: {
    flex: 1,
    height: 40,
    fontSize: 13,
    color: '#333',
    padding: 0,
    fontWeight: '500', // Make the text slightly bolder
  },
  amountInputError: {
    borderColor: '#FF4444',
  },
  errorText: {
    color: '#FF4444',
    fontSize: 12,
    marginTop: 4,
  },
  placeholderText: {
    color: PLACEHOLDER_COLOR,
    fontSize: 16,
  },
  ...additionalStyles,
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
  },
  disabledButton: {
    opacity: 0.5,
  },
});

export default ServicesScreen;
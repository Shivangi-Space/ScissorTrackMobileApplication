import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Dimensions,
  ActivityIndicator,
  Platform,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import Ionicons from "react-native-vector-icons/Ionicons";
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from "react-native-responsive-dimensions";
import axios from "axios";
import { getSalonTypeAndServiceCategory } from "../../Store/Api";
import LinearGradient from "react-native-linear-gradient";
import AppMainHeader from "../../@ui/app-header/AppMainHeader";

const { width } = Dimensions.get("window");


const SalonCategoryList = ({ route, navigation }: { route: any; navigation: any }) => {
  // const { salonData, closedDays, workingHours, customerId } = route.params || {};
  const { salonData } = route.params || {};
  const { closedDays, businessHours, customerId } = salonData || {};


  interface Salon {
    id: string;
    name: string;
    icon: string;
    categories: any; // Define the type of categories if known
  }

  const [salons, setSalons] = useState<Salon[]>([]);
  const [selectedSalon, setSelectedSalon] = useState<Salon | null>(null);
  const [loading, setLoading] = useState(true);
  const [validationError, setValidationError] = useState<string>('');

  useEffect(() => {
    fetchSalonType();
  }, []);

  const fetchSalonType = async () => {
    try {
      setLoading(true);
      console.log('🔍 Fetching salon types for customerId:', customerId);

      const response = await getSalonTypeAndServiceCategory(customerId);
      // console.log('📦 Raw API Response:', response);

      if (response?.data?.data) {
        const fetchedSalons = response.data.data.map((item: any) => ({
          id: item.salonTypeId,
          name: item.salonTypeName,
          icon: `data:image/png;base64,${item.salonImage}`,
          categories: item.categories || [],
        }));
        console.log('✅ Processed Salons Data:', JSON.stringify(fetchedSalons, null, 2));
        setSalons(fetchedSalons);
      } else {
        console.warn('⚠️ No salon data in response:', response);
        setSalons([]);
      }
    } catch (error) {
      console.error('❌ Error fetching salons:', error);
      setSalons([]);
    } finally {
      setLoading(false);
    }
  };


  const handleSalonPress = (salon: Salon) => {
    setSelectedSalon(salon);
    // Clear validation error when a salon is selected
    setValidationError('');
  };

  // useEffect(() => {
  //   console.log("🏪 Received Salon Data:", salonData);
  //   console.log("📅 Closed Days:", closedDays);
  //   console.log("🕒 Business Hours:", businessHours);
  //   console.log("👤 Customer ID:", customerId);
  //   fetchSalonType();
  // }, []);
  useEffect(() => {
    console.log("🏪 Received Salon Data:", salonData);
    console.log("📅 Closed Days:", closedDays);
    console.log("🕒 Business Hours:", businessHours);
    console.log("👤 Customer ID:", customerId);
    // fetchSalonType(); // This will be called in the initial useEffect now
  }, [salonData, closedDays, businessHours, customerId]); // Add dependencies if these values can change after initial mount

  // const handleContinue = () => {
  //   if (selectedSalon) {
  //     console.log("🚀 Navigation Data for Salon Creation:", {
  //       salonData: {
  //         ...salonData,
  //         salonType: selectedSalon.name,
  //         salonTypeId: selectedSalon.id,
  //         businessHours, // ✅ already formatted as array with day/start/end
  //       },
  //       closedDays,
  //       // workingHours,
  //       customerId,
  //       selectedSalonCategories: selectedSalon.categories
  //     });
  //     console.log("Selected Salon:", JSON.stringify(selectedSalon, null, 2));
  //     console.log("Passing Categories to ServicesScreen:", JSON.stringify(selectedSalon.categories, null, 2));
  //     // navigation.navigate("ServicesScreen", {
  //     //   salonName: selectedSalon.name,
  //     //   salonId: selectedSalon.id,
  //     //   categories: selectedSalon.categories,
  //     //   salonData,
  //     //   closedDays,
  //     //   workingHours,
  //     //   customerId,
  //     // });
  //     console.log("🕒 Final businessHours before navigating:", businessHours);

  //     navigation.navigate("ServicesScreen", {
  //       salonName: selectedSalon.name,
  //       salonId: selectedSalon.id,
  //       categories: selectedSalon.categories,
  //       salonData: {
  //         ...salonData,
  //         salonType: selectedSalon.name,
  //         salonTypeId: selectedSalon.id,
  //         // businessHours: { ...businessHours }, // ✅ overwrite properly
  //       },
  //       closedDays,
  //       businessHours, // ✅ Now sending this
  //       customerId,
  //     });

  //   }
  // };

  const handleContinue = () => {
    if (!selectedSalon) {
      // Show validation error if no salon is selected
      setValidationError('Required*');
      return; // Stop the function here
    }

    // If a salon is selected, proceed with navigation
    console.log("🚀 Navigation Data for Salon Creation:", {
      salonData: {
        ...salonData,
        salonType: selectedSalon.name,
        salonTypeId: selectedSalon.id,
        businessHours,
      },
      closedDays,
      customerId,
      selectedSalonCategories: selectedSalon.categories
    });
    console.log("Selected Salon:", JSON.stringify(selectedSalon, null, 2));
    console.log("Passing Categories to ServicesScreen:", JSON.stringify(selectedSalon.categories, null, 2));
    console.log("🕒 Final businessHours before navigating:", businessHours);

    navigation.navigate("ServicesScreen", {
      salonName: selectedSalon.name,
      salonId: selectedSalon.id,
      categories: selectedSalon.categories,
      salonData: {
        ...salonData,
        salonType: selectedSalon.name,
        salonTypeId: selectedSalon.id,
      },
      closedDays,
      businessHours,
      customerId,
    });
  };

  return (
    <View style={styles.container}>
      <View>

        <AppMainHeader
          title="Salon Type"
          leftButtonType="back"
        />
      </View>

      <View style={styles.contentContainer}>
        {loading ? (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color="#6C33A3" />
            <Text style={styles.loadingText}>Loading salon types...</Text>
          </View>
        ) : (
          <View style={styles.listContainer}>

            <View style={{
              flexDirection: 'row',
              justifyContent: 'space-between'
            }}>
              <Text style={{
                fontSize: responsiveFontSize(1.8),
                fontWeight: 'bold',
                marginBottom: responsiveWidth(3),
                color: '#000',
              }}>Choose your salon type</Text>
              {validationError ? (
                <Text style={{
                  color: 'red',
                  fontSize: responsiveFontSize(1.8),
                  marginLeft: responsiveWidth(2),
                  fontWeight: '400'
                }}>{validationError}</Text>
              ) : null}
            </View>
            <FlatList
              data={salons}
              keyExtractor={(item) => item.id}
              numColumns={3}
              contentContainerStyle={styles.grid}
              renderItem={({ item }) => (
                <TouchableOpacity
                  // style={[styles.salonItem, selectedSalon?.id === item.id && styles.selectedSalon]}
                  style={[
                    styles.salonItem,
                    selectedSalon?.id === item.id && styles.selectedSalon,
                    !selectedSalon && validationError ? styles.errorSalon : null
                  ]}

                  onPress={() => handleSalonPress(item)}
                >
                  <View style={styles.radioButtonOuter}>
                    {selectedSalon?.id === item.id && <View style={styles.radioButtonInner} />}
                  </View>
                  <Image source={{ uri: item.icon }} style={styles.salonIcon} />
                  <Text style={styles.salonText}>{item.name}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        )}

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[
              styles.UpdateBtn,
              // !selectedSalon && styles.disabledButton,
            ]}
            onPress={handleContinue}
          // disabled={!selectedSalon}
          >
            <LinearGradient
              colors={['#273186', '#E194D3']}
              start={{ x: 0.1, y: 0.1 }}
              end={{ x: 1, y: 0.5 }}
              style={[styles.UpdateBtn, { position: 'absolute', width: '100%', height: '100%' }]}
            />
            <Text style={styles.UpdateText}>
              {selectedSalon ? 'Continue' : 'Continue'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  contentContainer: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',



  },
  listContainer: {
    flex: 1,
    marginTop: responsiveHeight(2),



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
  title: {
    fontSize: 20,
    fontWeight: "bold",
    paddingHorizontal: responsiveWidth(12),
    color: "#6C33A3",
    textAlign: 'center',
  },
  grid: {
    justifyContent: "center",
  },
  errorSalon: {
    // borderColor: 'red',
  },
  salonItem: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: responsiveWidth(2),
    marginRight: responsiveWidth(2),
    marginBottom: responsiveHeight(2),

    width: responsiveWidth(28.5),
    alignItems: "center",
  },
  selectedSalon: {
    borderColor: "#6C33A3",
    borderWidth: 2,
  },
  salonIcon: {
    width: 40,
    height: 40,
    marginBottom: 5,
  },
  salonText: {
    fontSize: 12,
    color: "#333",
    textAlign: "center",
  },
  radioButtonOuter: {
    width: responsiveWidth(4),
    height: responsiveHeight(2),
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#6C33A3",
    marginBottom: 5,
  },
  radioButtonInner: {
    width: responsiveWidth(2),
    height: responsiveHeight(1),
    borderRadius: 12,
    backgroundColor: "#6C33A3",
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
  disabledButton: {
    opacity: 0.5,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: responsiveHeight(2),
    fontSize: responsiveFontSize(2),
    color: '#6C33A3',
    fontWeight: '500',
  },
});

export default SalonCategoryList;
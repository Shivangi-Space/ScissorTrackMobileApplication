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

const { width } = Dimensions.get("window");


const SalonCategoryList = ({ route, navigation }: { route: any; navigation: any }) => {
  const { salonData, closedDays, workingHours, customerId } = route.params || {};
  interface Salon {
    id: string;
    name: string;
    icon: string;
    categories: any; // Define the type of categories if known
  }

  const [salons, setSalons] = useState<Salon[]>([]);
  const [selectedSalon, setSelectedSalon] = useState<Salon | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSalonType();
  }, []);

  const fetchSalonType = async () => {
    try {
      setLoading(true);
      console.log('🔍 Fetching salon types for customerId:', customerId);

      const response = await getSalonTypeAndServiceCategory(customerId);
      console.log('📦 Raw API Response:', response);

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
  };

  useEffect(() => {
    console.log("🏪 Received Salon Data:", {
      salonData,
      closedDays,
      workingHours,
      customerId
    });
    fetchSalonType();
  }, []);

  const handleContinue = () => {
    if (selectedSalon) {
      console.log("🚀 Navigation Data for Salon Creation:", {
        salonData: {
          ...salonData,
          salonType: selectedSalon.name,
          salonTypeId: selectedSalon.id
        },
        closedDays,
        workingHours,
        customerId,
        selectedSalonCategories: selectedSalon.categories
      });
      console.log("Selected Salon:", JSON.stringify(selectedSalon, null, 2));
      console.log("Passing Categories to ServicesScreen:", JSON.stringify(selectedSalon.categories, null, 2));
      navigation.navigate("ServicesScreen", {
        salonName: selectedSalon.name,
        salonId: selectedSalon.id,
        categories: selectedSalon.categories,
        salonData,
        closedDays,
        workingHours,
        customerId,
      });
    }
  };
  return (
    <View style={styles.container}>
      {loading ? (
        <ActivityIndicator size="large" color="#6C33A3" style={{ marginTop: responsiveHeight(40), }} />
      ) : (
        <>
          <LinearGradient colors={['#E194D3', '#273186']}
      start={{x: 0.65, y: 0.95}}
      end={{x: 0.41, y: 0.01}}
      locations={[0, 1]}
      style={styles.headerGradient}>
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backButton}>
              <Image
                source={require('../../assets/Icons/backIcon.png')}
                style={{ width: 28, height: 28 }}
              />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Choose Salon Type</Text>
          </View>
          </LinearGradient>
          
          <View style={{marginHorizontal: responsiveWidth(5), 
          marginTop: responsiveHeight(2),
      }}>
          <FlatList
            data={salons}
            keyExtractor={(item) => item.id}
            numColumns={3}
            contentContainerStyle={styles.grid}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.salonItem, selectedSalon?.id === item.id && styles.selectedSalon]}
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

          <TouchableOpacity
            style={[styles.UpdateBtn, !selectedSalon && styles.disabledButton]}
            onPress={handleContinue}
            disabled={!selectedSalon}
          >
            {/* <Text style={styles.UpdateText}>Continue</Text> */}
            <LinearGradient
          colors={['#E194D3', '#273186']}
          start={{x: 0.65, y: 0.95}}
          end={{x: 0.41, y: 0.01}}
          locations={[0, 1]}
          style={[styles.UpdateText, { position: 'absolute', width: '100%', height: '100%', borderRadius: responsiveWidth(3) }]}
        />
        <Text style={styles.UpdateText}>Continue</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(4),
    marginTop: responsiveHeight(1),
  },
  headerGradient: {
    paddingTop: responsiveHeight(2),
    paddingBottom: responsiveHeight(3),
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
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
  backButton: {
    paddingVertical: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(2),
    marginRight: responsiveWidth(4)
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
  salonItem: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: responsiveWidth(2),
    margin: 6,
    width: (width - 64) / 3,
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
    height: responsiveHeight(1.2),
    borderRadius: 12,
    backgroundColor: "#6C33A3",
  },
  UpdateBtn: {
    height: responsiveHeight(6),
    width: responsiveWidth(40),
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    textAlign: 'center',
    alignSelf: 'flex-end',
    backgroundColor: 'rgba(141, 75, 205, 1)',
    borderRadius: responsiveWidth(3),
    marginVertical: responsiveHeight(3),
    marginTop: responsiveHeight(13),
    marginRight: responsiveWidth(5), // Optional: add some right margin
    color: 'white',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}), // Apply cursor style only for web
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
  continueButtonText: {
    color: "#fff",
    fontSize: responsiveFontSize(2),
    fontWeight: "bold",
  },
});

export default SalonCategoryList;

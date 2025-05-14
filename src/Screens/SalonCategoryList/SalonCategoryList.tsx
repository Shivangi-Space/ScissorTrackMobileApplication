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
        <ActivityIndicator size="large" color="#6C33A3" style={{ marginTop: responsiveHeight(40),}} />
      ) : (
        <>
              <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}>
          <Image
            source={require('../../assets/Icons/backIcon.png')}
            style={{ width: 28, height: 28 }}
          />
        </TouchableOpacity>
        <Text style={styles.title}>Choose Salon Type</Text>
      </View>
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

          <TouchableOpacity
            style={[styles.continueButton, !selectedSalon && styles.disabledButton]}
            onPress={handleContinue}
            disabled={!selectedSalon}
          >
            <Text style={styles.continueButtonText}>Continue</Text>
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
    padding: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: responsiveHeight(3),
  },
  backButton: {
    paddingVertical: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(2),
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
  continueButton: {
    height: responsiveHeight(6),
    width: responsiveWidth(40),
    backgroundColor: "rgba(141, 75, 205, 1)",
    padding: responsiveWidth(3),
    borderRadius: responsiveWidth(3),
    marginRight: responsiveWidth(5),
    alignSelf: "flex-end",
    alignItems: "center",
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

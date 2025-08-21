import React, { useState, useEffect, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { useNavigation } from '@react-navigation/native';
import { TextInput } from 'react-native-gesture-handler';
import { getSingleSalon, updateSalon } from '../../Store/Api';
import Toast from 'react-native-toast-message';
import LinearGradient from 'react-native-linear-gradient';
import RNModal from 'react-native-modal';
import AppProfileScreenHeader from '../../@ui/app-header/AppProfileScreenHeader';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CustomToastModal, showToast } from '../../@ui/CustomToast/CustomToastModal';


type SalonData = {
  salonName: string;
  salonPhoneNumber: string;
  salonEmail: string;
  country: string;
  state: string;
  city: string;
  landmark?: string;
  shopNumber: string;
  pincode: string;
  salonAddress: string;
  salonLogo: string | null;
  currency?: string;
  countryCurrency?: string;
  customerId: string;
  salonType: string;
  salonId?: string;
  countryCode?: string;
};


type SalonProfileProps = {
  route: {
    params: {
      salonData: SalonData;
    };
  };
};

type ValidationErrors = {
  salonName?: string;
  email?: string;
  phoneNumber?: string;
  shopNumber?: string;
  country?: string;
  state?: string;
  city?: string;
  address?: string;
  landmark?: string;
  pincode?: string;
};

const SalonProfile = ({ route }: SalonProfileProps) => {
  const navigation = useNavigation();
  const [salonData, setSalonData] = useState<SalonData | null>(null);
  const [editableSalonData, setEditableSalonData] = useState<SalonData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  useFocusEffect(
    useCallback(() => {
      const fetchSalonData = async () => {
        try {
          setLoading(true);
          const [customerId, salonId] = await Promise.all([
            AsyncStorage.getItem('customerId'),
            AsyncStorage.getItem('salonId'),
          ]);
          if (!customerId || !salonId) throw new Error('Missing IDs');

          const response = await getSingleSalon(customerId, salonId);
          console.log('Salon Profile (on focus): ', JSON.stringify(response, null, 2));

          if (response.statusCode === 200 && response.data) {
            setSalonData(response.data);
            setEditableSalonData(response.data);
          }
          else {
            throw new Error(response.error?.message || 'Failed to fetch salon data');
          }
        } catch (error) {
          Toast.show({
            type: 'error',
            text1: 'Error',
            text2: 'Failed to load salon data',
            position: 'bottom',
          });
        } finally {
          setLoading(false);
        }
      };

      fetchSalonData();
    }, [refreshKey])
  );

  // useFocusEffect (
  //   React.useCallback(() => {
  //     if(route.params?.showUpdatedToast) {
  //       setTimeout(() => {
  //         showToast('Success', 'Salon details updated successfully', 'success');
  //       }, 1000);
  //       navigation.setParams({showUpdatedToast: undefined})
  //     }
  //   }, [route.params])
  // )
  useFocusEffect(
  React.useCallback(() => {
    if(route.params?.showUpdatedToast) {
      setTimeout(() => {
        showToast('Success', 'Salon details updated successfully', 'success');
      }, 1000);
      navigation.setParams({showUpdatedToast: undefined});
    }
  }, [route.params])
);


  const formatSalonData = (data: SalonData): SalonData => ({
    salonName: data.salonName || '',
    salonPhoneNumber: data.salonPhoneNumber || '',
    salonEmail: data.salonEmail || '',
    country: data.country || '',
    state: data.state || '',
    city: data.city || '',
    landmark: data.landmark || '',
    shopNumber: data.shopNumber || '',
    pincode: data.pincode || '',
    salonAddress: data.salonAddress || '',
    salonLogo: data.salonLogo || null,
    currency: data.currency || data.countryCurrency || 'INR',
    countryCurrency: data.countryCurrency || '',
    customerId: data.customerId || '',
    salonType: data.salonType || '',
    salonId: data.salonId,
    countryCode: data.countryCode,
  });


  useEffect(() => {
    if (salonData) {
      const formatted = formatSalonData(salonData);
      console.log('Formatted editableSalonData:', formatted);
      setEditableSalonData(formatted);
    }
  }, [salonData]);


  const ProfileItem = ({ icon, text }: { icon: JSX.Element; text: string }) => (
    <View style={styles.profileItem}>
      {icon}
      <Text style={[styles.profileText, !text && styles.profileTextEmpty]}>
        {text || 'Not specified'}
      </Text>
    </View>
  );

  const handleEditPress = async () => {
    try {
      const [storedCustomerId, storedSalonId] = await Promise.all([
        AsyncStorage.getItem('customerId'),
        AsyncStorage.getItem('salonId')
      ]);

      if (!storedCustomerId) {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Could not retrieve customer information',
          position: 'bottom'
        });
        return;
      }

      const dataToSend = {
        ...formatSalonData(salonData),
        customerId: storedCustomerId,
        salonId: storedSalonId || undefined,
        countryCurrency: salonData?.countryCurrency || 'INR'
      };

      navigation.navigate('UpdateSalon', {
        salonId: storedSalonId,
        onUpdateSuccess: (updatedData: SalonData) => {
          setSalonData(updatedData);
          setEditableSalonData(formatSalonData(updatedData));
          setRefreshKey(prev => prev + 1);

          Toast.show({
            type: 'success',
            text1: 'Profile updated successfully',
            position: 'bottom'
          });
        }
      });
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load profile data',
        position: 'bottom'
      });
    }
  };

  if (loading || !editableSalonData) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#8A2BE2" />
        <Text style={{ marginTop: 10, color: '#8A2BE2' }}>Loading salon data...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <AppProfileScreenHeader
        title={editableSalonData.salonName || 'Salon Details'}
        subtitle={editableSalonData.city || '-'}
        renderRight={
          <TouchableOpacity style={styles.headerButton} onPress={handleEditPress}>
            <Image
              source={require('../../assets/Icons/commonEdit.png')}
              style={{ height: 24, width: 24, tintColor: '#fff' }}
            />
          </TouchableOpacity>
        }
      />

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.profileDetailsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Contact Information</Text>
          </View>
          <View style={styles.detailsCard}>
            <ProfileItem
              icon={<FontAwesome name="phone" size={20} color="#273186" />}
              text={editableSalonData.salonPhoneNumber}
            />
            <ProfileItem
              icon={<MaterialCommunityIcons name="email-outline" size={20} color="#273186" />}
              text={editableSalonData.salonEmail}
            />
            <ProfileItem
              icon={<MaterialCommunityIcons name="currency-sign" size={20} color="#273186" />}
              text={editableSalonData.currency || 'INR - Indian Rupee'}
            />
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Location Details</Text>
          </View>
          <View style={styles.detailsCard}>
            <ProfileItem
              icon={<FontAwesome name="globe" size={20} color="#273186" />}
              text={editableSalonData.country}
            />
            <ProfileItem
              icon={<MaterialCommunityIcons name="map-marker-outline" size={20} color="#273186" />}
              text={editableSalonData.state}
            />
            <ProfileItem
              icon={<MaterialCommunityIcons name="city" size={20} color="#273186" />}
              text={editableSalonData.city}
            />
            <ProfileItem
              icon={<MaterialCommunityIcons name="police-badge-outline" size={20} color="#273186" />}
              text={editableSalonData.country}
            />
            <ProfileItem
              icon={<MaterialCommunityIcons name="store-outline" size={20} color="#273186" />}
              text={editableSalonData.shopNumber}
            />
            <ProfileItem
              icon={<MaterialCommunityIcons name="map-marker-radius" size={20} color="#273186" />}
              text={editableSalonData.pincode}
            />
            <ProfileItem
              icon={<MaterialCommunityIcons name="road-variant" size={20} color="#273186" />}
              text={editableSalonData.salonAddress}
            />
          </View>
        </View>
      </ScrollView>
      <CustomToastModal/>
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
  loaderContainer: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center'
  },
  backButton: {
    padding: responsiveWidth(2),
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: responsiveHeight(4),
  },
  profileSection: {
    alignItems: 'center',
    paddingVertical: responsiveHeight(4),
    backgroundColor: '#fff',
    paddingHorizontal: responsiveWidth(4),
  },
  profileImageContainer: {
    width: responsiveWidth(25),
    height: responsiveWidth(25),
    borderRadius: responsiveWidth(12.5),
    overflow: 'hidden',
    marginBottom: responsiveHeight(2),
    backgroundColor: '#F4F6F8',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  profileImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  initialContainer: {
    width: '100%',
    height: '100%',
    backgroundColor: '#6C33A3',
    justifyContent: 'center',
    alignItems: 'center',
  },
  initialText: {
    fontSize: responsiveFontSize(4),
    color: '#ffffff',
    fontWeight: 'bold',
  },
  profileInfoContainer: {
    alignItems: 'center',
  },
  salonName: {
    fontSize: responsiveFontSize(2.4),
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: responsiveHeight(0.5),
    textAlign: 'center',
  },
  salonEmail: {
    fontSize: responsiveFontSize(1.8),
    color: '#666',
    textAlign: 'center',
  },
  profileDetailsSection: {
    paddingHorizontal: responsiveWidth(4),
  },
  sectionHeader: {
    marginTop: responsiveHeight(2),
    marginBottom: responsiveHeight(1),
  },
  sectionTitle: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
    color: '#273186',
  },
  detailsCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: responsiveWidth(4),
    marginBottom: responsiveHeight(2),
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  profileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: responsiveHeight(1.5),
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  profileText: {
    marginLeft: responsiveWidth(4),
    fontSize: responsiveFontSize(1.8),
    color: '#333',
    flex: 1,
  },
  profileTextEmpty: {
    color: '#999',
    fontStyle: 'italic',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: responsiveWidth(90),
    maxHeight: responsiveHeight(80),
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: responsiveWidth(4),
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  modalTitle: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: '600',
    color: '#273186',
  },
  closeButton: {
    padding: responsiveWidth(2),
  },
  modalScrollView: {
    padding: responsiveWidth(4),
  },
  inputContainer: {
    marginBottom: responsiveHeight(2),
  },
  inputLabel: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
    marginBottom: responsiveHeight(0.5),
  },
  input: {
    height: responsiveHeight(5.5),
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    paddingHorizontal: responsiveWidth(4),
    fontSize: responsiveFontSize(1.6),
    color: '#333',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: responsiveHeight(3),
    paddingHorizontal: responsiveWidth(4),
    paddingBottom: responsiveHeight(2),
  },
  modalButton: {
    width: responsiveWidth(40),
    height: responsiveHeight(5.5),
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#F5F5F5',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
  },
  updateButton: {
    overflow: 'hidden',
  },
  updateButtonGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  updateButtonText: {
    color: '#fff',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
  },
});

export default SalonProfile; 
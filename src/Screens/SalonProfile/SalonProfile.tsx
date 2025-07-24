import React, { useState, useEffect } from 'react';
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
  Logo: string | null;
  currency: string;
  customerId: string;
  salonType: string;
  countryCurrency?: string;
  salonId?: string;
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
  // const { salonData } = route.params;
  const [salonData, setSalonData] = useState<SalonData | null>(null);
  const [loading, setLoading] = useState(true);


  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});

  // Fetch salon data when component mounts
  useEffect(() => {
    const fetchSalonData = async () => {
      try {
        setLoading(true);
        // Get IDs from AsyncStorage
        const [customerId, salonId] = await Promise.all([
          AsyncStorage.getItem('customerId'),
          AsyncStorage.getItem('salonId')
        ]);
        console.log('Fetched IDs:', { customerId, salonId }); // You already have this
        
        if (!customerId || !salonId) {
          console.error('Missing IDs - Customer:', customerId, 'Salon:', salonId);
          throw new Error('Customer ID or Salon ID not found');
        }
        // Call API to get fresh data
        const response = await getSingleSalon(customerId, salonId);
console.log("API Response:", JSON.stringify(response, null, 2));

if (response.success === 200 && response.data) {
  console.log("Setting salon data:", response.data);
  setSalonData(response.data);
} else {
  // console.error("API Error:", response.error);
  throw new Error(response.error?.message || 'Failed to fetch salon data');
}
      } catch (error) {
        // console.error('Error fetching salon data:', error);
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Failed to load salon data',
          position: 'bottom'
        });
        // Fallback to route params if available
        if (route.params?.salonData) {
          setSalonData(route.params.salonData);
        }
      } finally {
        setLoading(false);
      }
    };
    
    fetchSalonData();
  }, []);

  // Format salon data exactly as per form data
  const formatSalonData = (data: SalonData): SalonData => {
    return {
      salonName: data.salonName || '',
      phoneNumber: data.phoneNumber || '',
      email: data.email || '',
      country: data.country || '',
      state: data.state || '',
      city: data.city || '',
      landmark: data.landmark || '',
      shopNumber: data.shopNumber || '',
      pincode: data.pincode || '',
      address: data.address || '',
      Logo: data.Logo || null,
      currency: data.currency || data.countryCurrency || 'INR',
      customerId: data.customerId || '',
      salonType: data.salonType || '',
      countryCurrency: data.countryCurrency,
      ...(data.salonId && { salonId: data.salonId })
    };
  };

  const [editableSalonData, setEditableSalonData] = useState<SalonData | null>(null);


  // Add useEffect to log state changes
  useEffect(() => {
  }, [editableSalonData]);

  useEffect(() => {
    if (salonData) {
      setEditableSalonData(formatSalonData(salonData));
    }
  }, [salonData]);
  

  // Update validateSalonData to return ValidationErrors
  const validateSalonData = (data: SalonData): { isValid: boolean; errors: ValidationErrors } => {
    const errors: ValidationErrors = {};

    if (!data.salonName?.trim()) {
      errors.salonName = 'Salon name is required';
    }
    if (!data.phoneNumber?.trim()) {
      errors.phoneNumber = 'Phone number is required';
    }
    if (!data.email?.trim()) {
      errors.email = 'Email is required';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(data.email)) {
        errors.email = 'Invalid email format';
      }
    }
    if (!data.shopNumber?.trim()) {
      errors.shopNumber = 'Shop number is required';
    }
    if (!data.country?.trim()) {
      errors.country = 'Country is required';
    }
    if (!data.state?.trim()) {
      errors.state = 'State is required';
    }
    if (!data.city?.trim()) {
      errors.city = 'City is required';
    }
    if (!data.address?.trim()) {
      errors.address = 'Address is required';
    }
    if (!data.landmark?.trim()) {
      errors.landmark = 'Landmark is required';
    }
    if (!data.pincode?.trim()) {
      errors.pincode = 'Pincode is required';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  };

  // Update handleUpdate to use new validation
  const handleUpdate = async () => {
    try {
      const validation = validateSalonData(editableSalonData);
      if (!validation.isValid) {
        setValidationErrors(validation.errors);
        Toast.show({
          type: 'error',
          text1: 'Validation Error',
          text2: 'Please check your input',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
        return;
      }

      setIsUpdating(true);
      setValidationErrors({});

      const updateData = {
        salonName: editableSalonData.salonName.trim(),
        phoneNumber: editableSalonData.phoneNumber.trim(),
        salonEmail: editableSalonData.email.trim(),
        country: editableSalonData.country.trim(),
        state: editableSalonData.state.trim(),
        city: editableSalonData.city.trim(),
        landmark: editableSalonData.landmark.trim(),
        shopNumber: editableSalonData.shopNumber.trim(),
        pincode: editableSalonData.pincode.trim(),
        salonAddress: editableSalonData.address.trim(),
        Logo: editableSalonData.Logo,
        currency: editableSalonData.currency || editableSalonData.countryCurrency,
        customerId: editableSalonData.customerId,
        salonType: editableSalonData.salonType,
        ...(editableSalonData.salonId && { salonId: editableSalonData.salonId })
      };

      const response = await updateSalon(updateData);

      if (response.success) {
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Salon details updated successfully',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
        setIsModalVisible(false);
        // Update the main profile view with formatted data
        route.params.salonData = formatSalonData(editableSalonData);
      } else {
        throw new Error(response.error?.message || 'Failed to update salon details');
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Failed to update salon details',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setEditableSalonData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Update ProfileItem to log rendering
  const ProfileItem = ({ icon, text }: { icon: JSX.Element; text: string }) => {
    console.log('SalonProfile - Rendering ProfileItem with text:', text);
    return (
      <View style={styles.profileItem}>
        {icon}
        <Text style={[styles.profileText, !text && styles.profileTextEmpty]}>
          {text || 'Not specified'}
        </Text>
      </View>
    );
  };

  const handleEditPress = async () => {
    try {
      // First get the IDs from AsyncStorage
      const [storedCustomerId, storedSalonId] = await Promise.all([
        AsyncStorage.getItem('customerId'),
        AsyncStorage.getItem('salonId')
      ]);
  
      if (!storedCustomerId) {
        console.error('Customer ID not found in AsyncStorage');
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Could not retrieve customer information',
          position: 'bottom'
        });
        return;
      }
  
      // Prepare the data object with all required fields
      const dataToSend = {
        ...formatSalonData(salonData),
        customerId: storedCustomerId,
        salonId: storedSalonId || undefined, // Use undefined if salonId is null
        countryCurrency: salonData.countryCurrency || 'INR'
      };
  
  
      navigation.navigate('UpdateSalon', { 
        salonData: dataToSend,
        customerId: dataToSend.customerId,
        salonId: dataToSend.salonId,
        onUpdateSuccess: (updatedData: SalonData) => {
          // Update both route params and local state
          route.params.salonData = updatedData;
          setEditableSalonData(formatSalonData(updatedData));
          
          Toast.show({
            type: 'success',
            text1: 'Profile updated',
            position: 'bottom'
          });
        }
      });
  
    } catch (error) {
      console.error('Error getting IDs from storage:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load profile data',
        position: 'bottom'
      });
    }
  };

  if (loading || !salonData) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#273186" />
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <AppProfileScreenHeader
        title={salonData?.salonName || 'Salon Details'}
        subtitle={salonData?.city || '-'}
        renderRight={
          <>
            <TouchableOpacity
              style={styles.headerButton}
              // onPress={() => setIsModalVisible(true)}
            onPress={handleEditPress}
            >
              <Image
                source={require('../../assets/Icons/commonEdit.png')}
                style={{
                  height: 24,
                  width: 24,
                  tintColor: '#fff'
                }}
              />
            </TouchableOpacity>
          </>
        }
      />

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >

        {/* Profile Details */}
        <View style={styles.profileDetailsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Contact Information</Text>
          </View>
          <View style={styles.detailsCard}>
            <ProfileItem
              icon={<FontAwesome name="phone" size={20} color="#273186" />}
              text={salonData?.phoneNumber || '-'}
            />
            <ProfileItem
              icon={<MaterialCommunityIcons name="email-outline" size={20} color="#273186" />}
              text={salonData?.email || '-'}
            />
            <ProfileItem
              icon={<MaterialCommunityIcons name="currency-sign" size={20} color="#273186" />}
              text={salonData?.currency || 'INR - Indian Rupee'}
            />
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Location Details</Text>
          </View>
          <View style={styles.detailsCard}>
            <ProfileItem
              icon={<FontAwesome name="globe" size={20} color="#273186" />}
              text={salonData?.country || '-'}
            />
            <ProfileItem
              icon={<MaterialCommunityIcons name="map-marker-outline" size={20} color="#273186" />}
              text={salonData?.state || '-'}
            />
            <ProfileItem
              icon={<MaterialCommunityIcons name="city" size={20} color="#273186" />}
              text={salonData?.city || '-'}
            />
            <ProfileItem
              icon={<MaterialCommunityIcons name="police-badge-outline" size={20} color="#273186" />}
              text={salonData?.landmark || '-'}
            />
            <ProfileItem
              icon={<MaterialCommunityIcons name="store-outline" size={20} color="#273186" />}
              text={salonData?.shopNumber || '-'}
            />
            <ProfileItem
              icon={<MaterialCommunityIcons name="map-marker-radius" size={20} color="#273186" />}
              text={salonData?.pincode || '-'}
            />
            <ProfileItem
              icon={<MaterialCommunityIcons name="road-variant" size={20} color="#273186" />}
              text={salonData?.address || '-'}
            />
          </View>
        </View>
      </ScrollView>

      {/* Edit Modal */}
      <RNModal
        isVisible={isModalVisible}
        animationIn="slideInUp"
        animationOut="slideOutDown"
        onBackdropPress={() => {
          setIsModalVisible(false);
          setValidationErrors({});
        }}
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
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ maxHeight: '90%' }}
        >
          <View style={{ borderRadius: responsiveWidth(5), overflow: 'hidden', backgroundColor: 'transparent' }}>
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
              }}>Update Profile</Text>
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
              height: responsiveHeight(80)
            }}>
              <ScrollView
                contentContainerStyle={{
                  paddingHorizontal: responsiveWidth(5),
                  paddingBottom: responsiveHeight(15),
                  marginBottom: responsiveHeight(10),
                  flexGrow: 1,
                }}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                {/* Salon Name */}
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
                    placeholder="Salon name *"
                    placeholderTextColor={'grey'}
                    value={editableSalonData.salonName}
                    onChangeText={(text) => handleInputChange('salonName', text)}
                  />
                  {validationErrors.salonName && (
                    <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                      {validationErrors.salonName}
                    </Text>
                  )}
                </View>

                {/* Email */}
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
                    placeholder="Email *"
                    placeholderTextColor={'grey'}
                    value={editableSalonData.email}
                    onChangeText={(text) => handleInputChange('email', text)}
                  />
                  {validationErrors.email && (
                    <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                      {validationErrors.email}
                    </Text>
                  )}
                </View>

                {/* Phone Number */}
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
                    placeholder="Phone number *"
                    placeholderTextColor={'grey'}
                    value={editableSalonData.phoneNumber}
                    onChangeText={(text) => handleInputChange('phoneNumber', text)}
                  />
                  {validationErrors.phoneNumber && (
                    <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                      {validationErrors.phoneNumber}
                    </Text>
                  )}
                </View>

                {/* Shop Number */}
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
                    placeholder="Shop number *"
                    placeholderTextColor={'grey'}
                    value={editableSalonData.shopNumber}
                    onChangeText={(text) => handleInputChange('shopNumber', text)}
                  />
                  {validationErrors.shopNumber && (
                    <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                      {validationErrors.shopNumber}
                    </Text>
                  )}
                </View>

                {/* Country */}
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
                    placeholder="Country *"
                    placeholderTextColor={'grey'}
                    value={editableSalonData.country}
                    onChangeText={(text) => handleInputChange('country', text)}
                  />
                  {validationErrors.country && (
                    <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                      {validationErrors.country}
                    </Text>
                  )}
                </View>

                {/* State */}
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
                    placeholder="State *"
                    placeholderTextColor={'grey'}
                    value={editableSalonData.state}
                    onChangeText={(text) => handleInputChange('state', text)}
                  />
                  {validationErrors.state && (
                    <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                      {validationErrors.state}
                    </Text>
                  )}
                </View>

                {/* City */}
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
                    placeholder="City *"
                    placeholderTextColor={'grey'}
                    value={editableSalonData.city}
                    onChangeText={(text) => handleInputChange('city', text)}
                  />
                  {validationErrors.city && (
                    <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                      {validationErrors.city}
                    </Text>
                  )}
                </View>

                {/* Address */}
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
                    placeholder="Address *"
                    placeholderTextColor={'grey'}
                    value={editableSalonData.address}
                    onChangeText={(text) => handleInputChange('address', text)}
                  />
                  {validationErrors.address && (
                    <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                      {validationErrors.address}
                    </Text>
                  )}
                </View>

                {/* Landmark */}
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
                    placeholder="Landmark *"
                    placeholderTextColor={'grey'}
                    value={editableSalonData.landmark}
                    onChangeText={(text) => handleInputChange('landmark', text)}
                  />
                  {validationErrors.landmark && (
                    <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                      {validationErrors.landmark}
                    </Text>
                  )}
                </View>

                {/* Pincode */}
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
                    placeholder="Pincode *"
                    placeholderTextColor={'grey'}
                    value={editableSalonData.pincode}
                    onChangeText={(text) => handleInputChange('pincode', text)}
                  />
                  {validationErrors.pincode && (
                    <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                      {validationErrors.pincode}
                    </Text>
                  )}
                </View>
              </ScrollView>

              {/* Buttons Row */}
              <View style={{
                flexDirection: 'row',
                height: responsiveHeight(12),
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingHorizontal: responsiveWidth(5),
                paddingBottom: responsiveHeight(2),
                marginTop: responsiveHeight(1),
                backgroundColor: '#fff'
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
                  }}
                  onPress={() => {
                    setIsModalVisible(false);
                    setValidationErrors({});
                  }}
                >
                  <Text style={{ color: '#888282', fontWeight: '700', fontSize: responsiveFontSize(2) }}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={{ flex: 1, height: responsiveHeight(6) }}
                  onPress={handleUpdate}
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
      </RNModal>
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
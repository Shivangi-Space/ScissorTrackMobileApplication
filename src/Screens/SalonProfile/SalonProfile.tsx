import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Modal,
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
import { updateSalon } from '../../Store/Api';
import Toast from 'react-native-toast-message';
import LinearGradient from 'react-native-linear-gradient';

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

const SalonProfile = ({ route }: SalonProfileProps) => {
  const navigation = useNavigation();
  const { salonData } = route.params;
  
  console.log('SalonProfile - Received salonData:', salonData);
  
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // Format salon data exactly as per form data
  const formatSalonData = (data: SalonData): SalonData => {
    console.log('SalonProfile - Formatting salon data:', data);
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

  const [editableSalonData, setEditableSalonData] = useState<SalonData>(
    formatSalonData(salonData)
  );

  // Add useEffect to log state changes
  useEffect(() => {
    console.log('SalonProfile - Current editableSalonData:', editableSalonData);
  }, [editableSalonData]);

  // Add validation before update
  const validateSalonData = (data: SalonData): { isValid: boolean; message?: string } => {
    if (!data.salonName?.trim()) {
      return { isValid: false, message: 'Salon name is required' };
    }
    if (!data.phoneNumber?.trim()) {
      return { isValid: false, message: 'Phone number is required' };
    }
    if (!data.email?.trim()) {
      return { isValid: false, message: 'Email is required' };
    }
    // Add email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
      return { isValid: false, message: 'Invalid email format' };
    }
    return { isValid: true };
  };

  // Update handleUpdate function
  const handleUpdate = async () => {
    try {
      const validation = validateSalonData(editableSalonData);
      if (!validation.isValid) {
        Toast.show({
          type: 'error',
          text1: 'Validation Error',
          text2: validation.message || 'Please check your input',
        });
        return;
      }

      setIsUpdating(true);
      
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

  return (
    <View style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Ionicons name="chevron-back" size={24} color="#273186" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Salon Profile</Text>
          <TouchableOpacity 
            style={styles.editButton}
            onPress={() => setIsModalVisible(true)}
          >
            <LinearGradient
              colors={['#273186', '#E194D3']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.editButtonGradient}
            >
              <View style={styles.editButtonContent}>
                <Ionicons name="create-outline" size={18} color="#fff" />
                <Text style={styles.editButtonText}>Edit</Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Profile Section */}
        <View style={styles.profileSection}>
          <View style={styles.profileImageContainer}>
            {salonData?.Logo ? (
              <Image
                source={{ uri: salonData.Logo }}
                style={styles.profileImage}
                onError={(e) => console.log('Image loading error:', e.nativeEvent.error)}
              />
            ) : (
              <View style={styles.initialContainer}>
                <Text style={styles.initialText}>
                  {salonData?.salonName
                    ? salonData.salonName
                    .split(' ')
                        .slice(0, 2)
                    .map(word => word.charAt(0).toUpperCase())
                        .join('')
                    : 'S'}
                </Text>
              </View>
            )}
          </View>
          <View style={styles.profileInfoContainer}>
            <Text style={styles.salonName}>
              {salonData?.salonName || 'No Salon Name'}
            </Text>
            <Text style={styles.salonEmail}>{salonData?.email || 'No Email'}</Text>
          </View>
        </View>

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
      <Modal
        visible={isModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.modalContainer}
          >
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Update Profile</Text>
                <TouchableOpacity 
                  onPress={() => setIsModalVisible(false)}
                  style={styles.closeButton}
                >
                  <Ionicons name="close" size={24} color="#273186" />
                </TouchableOpacity>
            </View>

            <ScrollView
                style={styles.modalScrollView}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
              >
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Salon Name</Text>
                <TextInput 
                style={styles.input} 
                    placeholder="Enter salon name"
                    placeholderTextColor="#999"
                value={editableSalonData.salonName}
                onChangeText={(text) => handleInputChange('salonName', text)}
                />
              </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Email</Text>
                <TextInput 
                style={styles.input}
                    placeholder="Enter email"
                    placeholderTextColor="#999"
                value={editableSalonData.email}
                onChangeText={(text) => handleInputChange('email', text)}
                />
              </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Phone number</Text>
                <TextInput 
                style={styles.input} 
                    placeholder="Enter phone number"
                    placeholderTextColor="#999"
                value={editableSalonData.phoneNumber}
                    onChangeText={(text) => handleInputChange('phoneNumber', text)}
                  />
              </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Shop number</Text>
                <TextInput 
                style={styles.input} 
                    placeholder="Enter shop number"
                    placeholderTextColor="#999"
                value={editableSalonData.shopNumber}
                    onChangeText={(text) => handleInputChange('shopNumber', text)}
                  />
              </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Country</Text>
                <TextInput 
                style={styles.input} 
                    placeholder="Enter country"
                    placeholderTextColor="#999"
                value={editableSalonData.country}
                    onChangeText={(text) => handleInputChange('country', text)}
                  />
              </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Currency</Text>
                <TextInput 
                style={styles.input} 
                    placeholder="Enter currency"
                    placeholderTextColor="#999"
                value={editableSalonData.currency}
                    onChangeText={(text) => handleInputChange('currency', text)}
                  />
              </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>State</Text>
                <TextInput 
                style={styles.input} 
                    placeholder="Enter state"
                    placeholderTextColor="#999"
                value={editableSalonData.state}
                    onChangeText={(text) => handleInputChange('state', text)}
                  />
              </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>City</Text>
                <TextInput 
                style={styles.input} 
                    placeholder="Enter city"
                    placeholderTextColor="#999"
                value={editableSalonData.city}
                    onChangeText={(text) => handleInputChange('city', text)}
                  />
              </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Roadname/Area/Colony</Text>
                <TextInput 
                style={styles.input} 
                    placeholder="Enter roadname/area/colony"
                    placeholderTextColor="#999"
                value={editableSalonData.address}
                    onChangeText={(text) => handleInputChange('address', text)}
                  />
              </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Landmark</Text>
                <TextInput 
                style={styles.input} 
                    placeholder="Enter landmark"
                    placeholderTextColor="#999"
                value={editableSalonData.landmark}
                    onChangeText={(text) => handleInputChange('landmark', text)}
                  />
              </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Pincode</Text>
                <TextInput 
                style={styles.input} 
                    placeholder="Enter pincode"
                    placeholderTextColor="#999"
                value={editableSalonData.pincode}
                    onChangeText={(text) => handleInputChange('pincode', text)}
                  />
              </View>
            </ScrollView>

              <View style={styles.modalButtons}>
                  <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => setIsModalVisible(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                  style={[styles.modalButton, styles.updateButton]}
                    onPress={handleUpdate}
                  disabled={isUpdating}
                >
                  <LinearGradient
                    colors={['#273186', '#E194D3']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.updateButtonGradient}
                  >
                    {isUpdating ? (
                      <ActivityIndicator color="#fff" size="small" />
                    ) : (
                      <Text style={styles.updateButtonText}>Update</Text>
                    )}
                  </LinearGradient>
                  </TouchableOpacity>
              </View>
          </View>
         </KeyboardAvoidingView>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: responsiveHeight(4),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: responsiveWidth(5),
    paddingVertical: responsiveHeight(2),
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  backButton: {
    padding: responsiveWidth(2),
  },
  headerTitle: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: '600',
    color: '#273186',
  },
  editButton: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  editButtonGradient: {
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(1),
  },
  editButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  editButtonText: {
    color: '#fff',
    fontSize: responsiveFontSize(1.6),
    fontWeight: '600',
    marginLeft: responsiveWidth(1),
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
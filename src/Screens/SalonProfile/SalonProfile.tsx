import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Modal,
  KeyboardAvoidingView,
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

type SalonProfileProps = {
  route: {
    params: {
      salonData: {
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
        Logo?: string | null;
        currency?: string; // Add currency field
      };
    };
  };
};

const SalonProfile = ({ route }: SalonProfileProps) => {
  const navigation = useNavigation();
  const { salonData } = route.params;
  const [isModalVisible, setIsModalVisible] = useState(false);  // Add this
  const [isUpdating, setIsUpdating] = useState(false);

  const [editableSalonData, setEditableSalonData] = useState({
    salonName: salonData.salonName || '',
    phoneNumber: salonData.phoneNumber || '',
    email: salonData.email || '',
    country: salonData.country || '',
    state: salonData.state || '',
    city: salonData.city || '',
    landmark: salonData.landmark || '',
    shopNumber: salonData.shopNumber || '',
    pincode: salonData.pincode || '',
    address: salonData.address || '',
    Logo: salonData.Logo || null,
    currency: salonData.currency || 'INR',
  });

  // Add handleUpdate function
  const handleUpdate = async () => {
    try {
      setIsUpdating(true);
      
      // Prepare the data for API
      const updateData = {
        salonName: editableSalonData.salonName.toLowerCase(),
        phoneNumber: editableSalonData.phoneNumber,
        salonEmail: editableSalonData.email,
        country: editableSalonData.country,
        state: editableSalonData.state,
        city: editableSalonData.city,
        landmark: editableSalonData.landmark,
        shopNumber: editableSalonData.shopNumber,
        pincode: editableSalonData.pincode,
        salonAddress: editableSalonData.address,
        Logo: editableSalonData.Logo,
        currency: editableSalonData.currency,
      };

      const response = await updateSalon(updateData);

      if (response.success) {
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Salon details updated successfully',
        });
        setIsModalVisible(false);
        // Update the main profile view
        route.params.salonData = {
          ...route.params.salonData,
          ...editableSalonData,
        };
      } else {
        throw new Error(response.message || 'Failed to update salon details');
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

  const ProfileItem = ({ icon, text }: { icon: JSX.Element; text: string }) => (
    <View style={styles.profileItem}>
      {icon}
      <Text style={styles.profileText}>{text}</Text>
    </View>
  );

  return (
    <>
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Ionicons name="chevron-back" size={24} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Profile</Text>
          <TouchableOpacity style={styles.editButton}
            onPress={() => setIsModalVisible(true)}>
            <Image
              source={require('../../assets/Icons/commonEdit.png')}
              style={{
                height: 24,
                width: 24,
              }}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.profileHeader}>
          <View style={styles.profileImageContainer}>
            {/* <Image
            source={salonData.Logo ? { uri: salonData.Logo } : require('../../assets/Images/salon-image.png')}
            style={styles.profileImage}
          /> */}
            {salonData.Logo ? (
              <Image
                source={{ uri: salonData.Logo }}
                style={styles.profileImage}
              />
            ) : (
              <View style={styles.initialContainer}>
                <Text style={styles.initialText}>
                  {/* {salonData.salonName.charAt(0).toUpperCase()} */}
                  {salonData.salonName
                    .split(' ')
                    .slice(0, 2) // Take only first two words
                    .map(word => word.charAt(0).toUpperCase())
                    .join('')}
                </Text>
              </View>
            )}
          </View>
          <Text style={styles.salonName}>{salonData.salonName.split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ')}</Text>
        </View>

        <View style={styles.profileContent}>
          <ProfileItem
            icon={<FontAwesome name="phone" size={20} color="#6C33A3" />}
            text={salonData.phoneNumber || '-'}
          />
          <ProfileItem
            icon={<MaterialCommunityIcons name="email-outline" size={20} color="#6C33A3" />}
            text={salonData.email}
          />
          <ProfileItem
            icon={<FontAwesome name="globe" size={20} color="#6C33A3" />}
            text={salonData.country}
          />
          <ProfileItem
            icon={<MaterialCommunityIcons name="currency-sign" size={20} color="#6C33A3" />}
            text={salonData.currency}
          />
          <ProfileItem
            icon={<MaterialCommunityIcons name="map-marker-outline" size={20} color="#6C33A3" />}
            text={salonData.state}
          />
          <ProfileItem
            icon={<MaterialCommunityIcons name="city" size={20} color="#6C33A3" />}
            text={salonData.city}
          />
          <ProfileItem
            icon={<MaterialCommunityIcons name="police-badge-outline" size={20} color="#6C33A3" />}
            text={salonData.landmark}
          />
          <ProfileItem
            icon={<MaterialCommunityIcons name="store-outline" size={20} color="#6C33A3" />}
            text={salonData.shopNumber}
          />
          <ProfileItem
            icon={<MaterialCommunityIcons name="map-marker-radius" size={20} color="#6C33A3" />}
            text={salonData.pincode}
          />
          <ProfileItem
            icon={<MaterialCommunityIcons name="road-variant" size={20} color="#6C33A3" />}
            text={salonData.address}
          />
          {/* <ProfileItem
          icon={<MaterialCommunityIcons name="currency-inr" size={20} color="#6C33A3" />}
          text={salonData.currency || '-'} // Default to INR if not provided
        /> */}
        </View>
      </ScrollView>

      {/* Modal */}
      <Modal
        visible={isModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setIsModalVisible(false)}
        useNativeDriver={true}
        hideModalContentWhileAnimating={true}  // Add this line
        animationInTiming={300}  // Add this line
        animationOutTiming={300}>

        <View style={styles.modalOverlay}>
        <KeyboardAvoidingView>
         <View style={[styles.AddServiceBox,]}>
            <View style={styles.updateProfileView}>
                <Text style={styles.FormHeading}>Update Profile</Text>
            </View>
            <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{paddingBottom: responsiveHeight(5)}}>
              <View>
                <TextInput 
                style={styles.input} 
                placeholder='Salon Name'
                placeholderTextColor={'grey'}
                value={editableSalonData.salonName}
                onChangeText={(text) => handleInputChange('salonName', text)}
                />
              </View>

              <View>
                <TextInput 
                style={styles.input}
                placeholder='Email'
                placeholderTextColor={'grey'}
                value={editableSalonData.email}
                onChangeText={(text) => handleInputChange('email', text)}
                />
              </View>

              <View>
                <TextInput 
                style={styles.input} 
                placeholder='Phone number'
                placeholderTextColor={'grey'}
                value={editableSalonData.phoneNumber}
                onChangeText={(text) => handleInputChange('phoneNumber', text)}/>
              </View>

              <View>
                <TextInput 
                style={styles.input} 
                placeholder='Shop number'
                placeholderTextColor={'grey'}
                value={editableSalonData.shopNumber}
                onChangeText={(text) => handleInputChange('shopNumber', text)}/>
              </View>

              <View>
                <TextInput 
                style={styles.input} 
                placeholder='Country'
                placeholderTextColor={'grey'}
                value={editableSalonData.country}
                onChangeText={(text) => handleInputChange('country', text)}/>
              </View>

              <View>
                <TextInput 
                style={styles.input} 
                placeholder='Currency'
                placeholderTextColor={'grey'}
                value={editableSalonData.currency}
                onChangeText={(text) => handleInputChange('currency', text)}/>
              </View>

              <View>
                <TextInput 
                style={styles.input} 
                placeholder='State'
                placeholderTextColor={'grey'}
                value={editableSalonData.state}
                onChangeText={(text) => handleInputChange('state', text)}/>
              </View>

              <View>
                <TextInput 
                style={styles.input} 
                placeholder='City'
                placeholderTextColor={'grey'}
                value={editableSalonData.city}
                onChangeText={(text) => handleInputChange('city', text)}/>
              </View>

              <View>
                <TextInput 
                style={styles.input} 
                placeholder='Roadname/Area/Colony'
                placeholderTextColor={'grey'}
                value={editableSalonData.address}
                onChangeText={(text) => handleInputChange('address', text)}/>
              </View>

              <View>
                <TextInput 
                style={styles.input} 
                placeholder='Landmark'
                placeholderTextColor={'grey'}
                value={editableSalonData.landmark}
                onChangeText={(text) => handleInputChange('landmark', text)}/>
              </View>

              <View>
                <TextInput 
                style={styles.input} 
                placeholder='Pincode'
                placeholderTextColor={'grey'}
                value={editableSalonData.pincode}
                onChangeText={(text) => handleInputChange('pincode', text)}/>
              </View>
            </ScrollView>

            <View style={styles.btnFlex}>
                  <TouchableOpacity
                    style={styles.CancelBtn}
                    onPress={() => setIsModalVisible(false)}>
                    <Text style={styles.CancelText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleUpdate}
                    >
                    <View
                      style={[
                        styles.CancelBtn,
                        {backgroundColor: '#8D4BCD'}
                      ]}
                    >
                      <Text style={styles.AddText2}>
                      {' '}
                      {isUpdating ? 'Updating...' : 'Update'}
                      </Text>
                    </View>
                  </TouchableOpacity>
              </View>

          </View>
         </KeyboardAvoidingView>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: responsiveWidth(5),
    paddingVertical: responsiveHeight(2),
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: responsiveFontSize(2.5),
    fontWeight: '600',
    color: '#000',
  },
  editButton: {
    padding: 5,
  },
  profileHeader: {
    alignItems: 'center',
    marginVertical: responsiveHeight(2),
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileImageContainer: {
    width: responsiveWidth(25),
    height: responsiveWidth(25),
    borderRadius: responsiveWidth(12.5),
    overflow: 'hidden',
    marginBottom: responsiveHeight(1),
  },
  profileImage: {
    width: '100%',
    height: '100%',
  },
  salonName: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: '600',
    color: '#000',
    marginTop: responsiveHeight(1),
  },
  profileContent: {
    paddingHorizontal: responsiveWidth(5),
    paddingTop: responsiveHeight(2),
  },
  profileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: responsiveHeight(1.5),
    borderBottomWidth: 0.5,
    borderBottomColor: '#E0E0E0',
  },
  profileText: {
    marginLeft: responsiveWidth(5),
    fontSize: responsiveFontSize(1.8),
    color: '#000',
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

  AddServiceBox: {
    height: responsiveHeight(82),
    width: responsiveWidth(90),
    borderStyle: 'dashed',
    alignSelf: 'center',
    marginTop: responsiveHeight(18),
    borderRadius: responsiveWidth(5),
    backgroundColor: 'white',
    marginVertical: responsiveHeight(-3),
    // marginBottom: responsiveHeight(4),
    // backgroundColor: 'green',
  },
  updateProfileView: {
    backgroundColor: '#fff',
    height: responsiveHeight(8),
    position: 'relative',
    borderRadius: responsiveWidth(5),
  },
  FormHeading: {
    // color: '#000' /* Black color */,
    color: '#8A2BE2',
    fontSize: responsiveFontSize(2.2),
    fontWeight: '700',
    marginLeft: responsiveWidth(7),
    marginTop: responsiveHeight(3),
    marginBottom: responsiveHeight(1),
  },
  input: {
    height: responsiveHeight(5), // Adjust as per your design
    width: responsiveWidth(80),
    borderWidth: 0, // Keeps a subtle border
    borderColor: '#e5e5e5', // Light gray for border
    borderRadius: responsiveWidth(2), // Rounded corners
    backgroundColor: '#f5f5f5', // Light gray background
    color: 'black', // Text color
    marginTop: responsiveHeight(2),
    marginLeft: responsiveHeight(2.5),
    paddingLeft: 25, // Adjust spacing for text
    fontSize: responsiveFontSize(1.5), // Adjust font size if required
    elevation: 0, // Remove shadow on Android
    shadowOpacity: 0, // No shadow opacity on iOS
    shadowRadius: 0, // No shadow radius on iOS
    shadowOffset: {width: 0, height: 0}, // No shadow offset on iOS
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
    paddingBottom: responsiveHeight(10),
    height: responsiveHeight(6),
    // backgroundColor: 'red',
    marginTop: responsiveHeight(2),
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
});

export default SalonProfile; 
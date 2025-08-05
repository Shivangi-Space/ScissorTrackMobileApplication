import React, {useState, useContext, useEffect} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  Platform,
  ActivityIndicator,
  ImageErrorEventData,
  NativeSyntheticEvent,
  Animated,
} from 'react-native';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import Icon from 'react-native-vector-icons/Ionicons';
import FAQ from '../Faq/Faq';
import PrivacyPolicyScreen from '../PrivacyPolicy/PrivacyPolicy';
import DailySales from '../DailySales/DailySales';
import {NavigationProp} from '@react-navigation/native';
import Modal from 'react-native-modal';
import InvoicesList from '../DailySales/InvoicesList';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthContext } from '../Context/authContext';
import LinearGradient from 'react-native-linear-gradient';  
import { logoutSession } from '../../Store/Api';


const More = ({navigation}: {navigation: NavigationProp<any>}) => {
  const [searchText, setSearchText] = useState('');
  const [allList, setAllList] = useState([]);
  const [filteredCustomer, setFilteredCustomer] = useState([]);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isLogoutModalVisible, setIsLogoutModalVisible] = useState(false);
  const [salonData, setSalonData] = useState<any>(null);
  const context = useContext(AuthContext) as any[];
  const org = context[2] || {};
  const [imageLoading, setImageLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const fetchSalonData = async () => {
      if (org && org.salonName) {
        setSalonData({
          salonName: org.salonName,
          email: org.salonEmail,
          logo: org.Logo || org.logo || org.salonLogo || null,
        });
      } else {
        const salonId = await AsyncStorage.getItem('salonId');
        if (salonId) {
          const storedSalonData = await AsyncStorage.getItem(`salon_${salonId}`);
          if (storedSalonData) {
            const parsed = JSON.parse(storedSalonData);
            setSalonData({
              salonName: parsed.salonName,
              email: parsed.email,
              logo: parsed.Logo || parsed.logo || parsed.salonLogo || null,
            });
          }
        }
      }
    };
    fetchSalonData();
  }, [org]);

  const handleSearch = (text: any) => {
    setSearchText(text);
    const filteredList = allList.filter(
      (client: any) =>
        client.clientName &&
        client.clientName.toLowerCase().includes(text.toLowerCase()),
    );
    if (filteredCustomer.length !== null) {
      setFilteredCustomer(filteredList);
    }
  };

  const handleLogout = async () => {
    try {
      // Get customerId from context or AsyncStorage
      const customerId = org?.customerId || await AsyncStorage.getItem('customerId');
      const salonId = org?.salonId || await AsyncStorage.getItem('salonId');
      
      if (customerId && salonId) {
        // Call logout API to end session (without salonId for complete logout)
        try {
          await logoutSession(customerId, salonId);
          console.log('✅ Session logged out successfully');
        } catch (apiError) {
          console.error('❌ API logout failed, but continuing with local logout:', apiError);
          // Continue with local logout even if API fails
        }
      }

      // Get all keys from AsyncStorage
      const allKeys = await AsyncStorage.getAllKeys();
      
      // Filter keys that start with 'salon_' to remove all salon-specific data
      const salonKeys = allKeys.filter(key => key.startsWith('salon_'));
      
      // Combine all keys to remove
      const keysToRemove = [
        'userInfo',
        'customerId',
        'salonId',
        'salonData',
        'orgData',
        'workingHours',
        'closedDays',
        'servicesData',
        'salonCategories',
        'appointments',
        'clients',
        'staff',
        'inventory',
        'settings',
        'notifications',
        'reports',
        'analytics',
        'cache',
        ...salonKeys
      ];
      
      // Remove all the keys
      await AsyncStorage.multiRemove(keysToRemove);
      
      // Clear data from context properly
      const setState = context[1];
      const setOrg = context[3];
      if (setState) {
        setState({}); // Reset user data in context
      }
      if (setOrg) {
        setOrg({}); // Reset salon data in context
      }

      // Reset navigation stack and navigate to GoogleAuth
      navigation.reset({
        index: 0,
        routes: [{ name: 'GoogleSignIn' }],
      });
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  const handleViewProfile = () => {
    // Get data from both salonData and org context
    const profileData = {
      salonName: salonData?.salonName || org?.salonName || '',
      phoneNumber: org?.salonPhoneNumber || salonData?.phoneNumber || '',
      email: salonData?.email || org?.salonEmail || '',
      country: org?.country || salonData?.country || '',
      state: org?.state || salonData?.state || '',
      city: org?.city || salonData?.city || '',
      landmark: org?.landmark || salonData?.landmark || '',
      shopNumber: org?.shopNumber || salonData?.shopNumber || '',
      pincode: org?.pincode || salonData?.pincode || '',
      address: org?.salonAddress || salonData?.address || '',
      Logo: salonData?.logo || org?.Logo || null,
      currency: org?.currency || salonData?.currency || 'INR',
      customerId: org?.customerId || salonData?.customerId || '',
      salonType: org?.salonType || salonData?.salonType || '',
      salonId: org?.salonId || salonData?.salonId || ''
    };

    console.log('More.tsx - Navigating to SalonProfile with data:', profileData);
    
    navigation.navigate('SalonProfile', {
      salonData: profileData
    });
  };

  const handleImageError = (error: NativeSyntheticEvent<ImageErrorEventData>) => {
    console.log('Image loading error:', error.nativeEvent.error);
    setImageError(true);
    setImageLoading(false);
  };

  const handleImageLoad = () => {
    setImageLoading(false);
    setImageError(false);
  };

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  // const handleSwitchSalon = async () => {
  //   try {
  //     setShowLogoutModal(false); // Close modal if open
  //   setIsLogoutModalVisible(true); // Show loading state

  //     // Get customerId and salonId from context or AsyncStorage
  //     const customerId = org?.customerId || await AsyncStorage.getItem('customerId');
  //     const salonId = org?.salonId || await AsyncStorage.getItem('salonId');
      
  //     if (customerId && salonId) {
  //       // Call logout API to end salon session (with salonId for switch salon)
  //       try {
  //         await logoutSession(customerId, salonId);
  //         console.log('✅ Salon session logged out successfully');
  //       } catch (apiError) {
  //         console.error('❌ API salon logout failed, but continuing with local logout:', apiError);
  //         // Continue with local logout even if API fails
  //       }
  //     }

  //     // Get all keys from AsyncStorage
  //     const allKeys = await AsyncStorage.getAllKeys();
      
  //     // Filter keys that start with 'salon_' to remove all salon-specific data
  //     const salonKeys = allKeys.filter(key => key.startsWith('salon_'));
      
  //     // Combine all keys to remove
  //     const keysToRemove = [
  //       'salonId',
  //       'salonData',
  //       'orgData',
  //       'workingHours',
  //       'closedDays',
  //       'servicesData',
  //       'salonCategories',
  //       'appointments',
  //       'clients',
  //       'staff',
  //       'inventory',
  //       'settings',
  //       'notifications',
  //       'reports',
  //       'analytics',
  //       'cache',
  //       ...salonKeys
  //     ];
      
  //     // Remove all the keys
  //     await AsyncStorage.multiRemove(keysToRemove);
      
  //     // Also clear the specific salon data key that drawer uses
  //     if (salonId) {
  //       await AsyncStorage.removeItem(`salon_${salonId}`);
  //     }

  //     // Clear salon data from context properly
  //     const setOrg = context[3];
  //     if (setOrg) {
  //       setOrg({}); // Reset salon data in context
  //     }

  //     // Add a small delay to ensure all cleanup completes
  //   await new Promise(resolve => setTimeout(resolve, 500));

  //     // Reset navigation stack and navigate to SelectOrganization
  //     navigation.reset({
  //       index: 0,
  //       routes: [{ name: 'SelectOrganization' }],
  //     });
  //   } catch (error) {
  //     console.error('Error switching salon:', error);
  //   } finally {
  //   setIsLogoutModalVisible(false); // Hide loading state
  // }
  // };

  const handleSwitchSalon = async () => {
    try {
      setShowLogoutModal(false);
      setIsLogoutModalVisible(true);
  
      // Clear data
      const allKeys = await AsyncStorage.getAllKeys();
      const salonKeys = allKeys.filter(key => 
        key.startsWith('salon_') || 
        key === 'salonId' ||
        key === 'salonData' ||
        key === 'orgData'
      );
      await AsyncStorage.multiRemove(salonKeys);
  
      // Reset navigation more safely
      navigation.reset({
        index: 0,
        routes: [{
          name: 'SelectOrganization',
          params: { 
            clearAllData: true,
            fromSwitch: true 
          }
        }],
      });
      
    } catch (error) {
      console.error('Error switching salon:', error);
    } finally {
      setIsLogoutModalVisible(false);
    }
  };
  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Profile Section - dynamic */}
        <View style={styles.profileSection}>
          <Animated.View 
            style={[
              styles.profileImageContainer,
              { transform: [{ scale: scaleAnim }] }
            ]}
          >
            {salonData?.logo && !imageError ? (
              <>
          <Image
                  source={{ uri: salonData.logo }}
            style={styles.profileImage}
                  onLoad={handleImageLoad}
                  onError={handleImageError}
          />
                {imageLoading && (
                  <View style={styles.loadingContainer}>
                    <ActivityIndicator size="small" color="#6C33A3" />
                  </View>
                )}
              </>
            ) : (
              <View style={[styles.initialContainer, imageError && styles.errorContainer]}>
                <Text style={styles.initialText}>
                  {salonData?.salonName
                    ? salonData.salonName
                        .split(' ')
                        .slice(0, 2)
                        .map((word: string) => word.charAt(0).toUpperCase())
                        .join('')
                    : 'SN'}
                </Text>
              </View>
            )}
          </Animated.View>
          <View style={styles.profileInfoContainer}>
          <Text style={styles.profileName}>
            {salonData?.salonName 
                ? salonData.salonName.split(' ')
                    .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1))
                    .join(' ')
              : 'Salon Name'}
          </Text>
    
          </View>
    
        
        </View>

        {/* Menu Items with enhanced styling */}
    

        
    

        {/* Divider */}
        <View style={styles.divider} >
        {/* Business Settings */}
        {/* <Text style={styles.sectionTitle}>Business Settings</Text>
        <TouchableOpacity style={styles.menuItem} disabled>
          <Icon name="storefront-outline" size={20} color="#6643B5" style={styles.icon} />
          <Text style={styles.menuTextEnabled}>Salon Details</Text>
          <Icon name="chevron-forward" size={18} color="#6643B5" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} disabled>
          <Icon name="time-outline" size={20} color="#6643B5" style={styles.icon} />
          <Text style={styles.menuTextEnabled}>Business Hours</Text>
          <Icon name="chevron-forward" size={18} color="#6643B5" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} disabled>
          <Icon name="card-outline" size={20} color="#6643B5" style={styles.icon} />
          <Text style={styles.menuTextEnabled}>Payment Methods</Text>
          <Icon name="chevron-forward" size={18} color="#6643B5" />
        </TouchableOpacity> */}

        {/* Reports */}
        {/* <Text style={styles.sectionTitle}>Reports</Text>
        <TouchableOpacity style={styles.menuItem} disabled>
          <Icon name="bar-chart-outline" size={20} color="#6643B5" style={styles.icon} />
          <Text style={styles.menuTextEnabled}>Sales Reports</Text>
          <Icon name="chevron-forward" size={18} color="#6643B5" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} disabled>
          <Icon name="cash-outline" size={20} color="#6643B5" style={styles.icon} />
          <Text style={styles.menuTextEnabled}>Commission Reports</Text>
          <Icon name="chevron-forward" size={18} color="#6643B5" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} disabled>
          <Icon name="cube-outline" size={20} color="#6643B5" style={styles.icon} />
          <Text style={styles.menuTextEnabled}>Inventory Reports</Text>
          <Icon name="chevron-forward" size={18} color="#6643B5" />
        </TouchableOpacity> */}

        {/* System */}
        {/* <Text style={styles.sectionTitle}>System</Text> */}
        {/* <TouchableOpacity style={styles.menuItem} disabled>
          <Icon name="notifications-outline" size={20} color="#6643B5" style={styles.icon} />
          <Text style={styles.menuTextEnabled}>Notifications</Text>
          <Icon name="chevron-forward" size={18} color="#6643B5" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} disabled>
          <Icon name="cloud-outline" size={20} color="#6643B5" style={styles.icon} />
          <Text style={styles.menuTextEnabled}>Backup & Restore</Text>
          <Icon name="chevron-forward" size={18} color="#6643B5" />
        </TouchableOpacity> */}
     

        {/* Old Menu Items - navigation enabled, dark purple icons, black text */}
        <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Support')}>
          <Icon name="help-circle-outline" size={20} color="#6643B5" style={styles.icon} />
          <Text style={styles.menuTextEnabled}>Help & Support</Text>
          <Icon name="chevron-forward" size={18} color="#6643B5" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('FAQ')}>
          <Icon name="document-outline" size={20} color="#6643B5" style={styles.icon} />
          <Text style={styles.menuTextEnabled}>FAQ</Text>
          <Icon name="chevron-forward" size={18} color="#6643B5" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('PrivacyPolicy')}>
          <Icon name="document-outline" size={20} color="#6643B5" style={styles.icon} />
          <Text style={styles.menuTextEnabled}>Privacy Policy</Text>
          <Icon name="chevron-forward" size={18} color="#6643B5" />
        </TouchableOpacity>
        
        </View>
    
      {/* Bottom area for switch salon, logout and version */}
      <View style={styles.bottomArea}>
        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={[styles.switchSalonBtn]} 
            onPress={handleSwitchSalon}
          >
            <Text style={styles.switchSalonText}>Switch Salon</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.logoutBtn]} 
            onPress={() => setShowLogoutModal(true)}
          >
            <Text style={styles.logoutText}>Log Out</Text>
          </TouchableOpacity>
        </View>
        {/* <Text style={styles.versionText}>Version 1.0.0</Text> */}
      </View>
      </ScrollView>
      {/* Logout Confirmation Modal */}
      <Modal
        isVisible={showLogoutModal}
        backdropOpacity={0.5}
        animationIn="fadeIn"
        animationOut="fadeOut"
        useNativeDriver={true}
        hideModalContentWhileAnimating={true}
        animationInTiming={300}
        animationOutTiming={300}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalText}>
              Are you sure you want to log out?
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowLogoutModal(false)}>
                <Text style={styles.buttonText}>No</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.deleteButton]}
                onPress={() => {
                  setShowLogoutModal(false);
                  handleLogout();
                }}>
                <Text style={[styles.buttonText, {color: 'white'}]}>Yes</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 0,
  },
  scrollContent: {
    paddingBottom: responsiveHeight(20),
  },
  profileSection: {
    alignItems: 'center',
    marginTop: responsiveHeight(4),
    backgroundColor: '#fff',
    paddingHorizontal: responsiveWidth(4),
  },
  profileInfoContainer: {
    alignItems: 'center',
    marginBottom: responsiveHeight(3),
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
  loadingContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  initialContainer: {
    width: '100%',
    height: '100%',
    backgroundColor: '#6C33A3',
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    backgroundColor: '#FFE5E5',
  },
  initialText: {
    fontSize: responsiveFontSize(4),
    color: '#ffffff',
    fontWeight: 'bold',
  },
  profileName: {
    fontSize: responsiveFontSize(2.4),
    fontWeight: '600',
    color: '#1A1A1A',

    textAlign: 'center',
  },
  profileEmail: {
    fontSize: responsiveFontSize(1.8),
    color: '#666',
    marginBottom: responsiveHeight(2),
    textAlign: 'center',
  },
  editProfileBtn: {
    borderRadius: 25,
    overflow: 'hidden',
   
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  editProfileGradient: {
    paddingHorizontal: responsiveWidth(8),
    paddingVertical: responsiveHeight(1.5),
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonIcon: {
    marginRight: responsiveWidth(2),
  },
  editProfileText: {
    color: '#fff',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
  },
  divider:{
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    marginHorizontal: responsiveWidth(6),
  },
  sectionTitle: {
    color: '#b0aebf',
    fontSize: 13,
    marginTop: 18,
    marginBottom: 5,
    fontWeight: 'bold',
    marginLeft: 24,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: responsiveHeight(1.8),
    paddingHorizontal: responsiveWidth(4),
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  menuItemActive: {
    backgroundColor: '#fff',
  },
  menuItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  icon: {
    marginRight: responsiveWidth(4),
  },
  menuTextEnabled: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
    color: '#273186',
    marginRight: responsiveWidth(6),
  },
  logoutBtn: {
    backgroundColor: '#ff4d4f',
    borderRadius: 100,
    paddingVertical: 10,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    marginLeft: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  logoutText: {
    color: 'white',
    fontWeight: '500',
    fontSize: 14,
  },
  versionText: {
    textAlign: 'center',
    color: '#b0aebf',
    fontSize: 13,
    marginBottom: 10,
    marginTop: 2,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: 'white',
    padding: responsiveWidth(5),
    borderRadius: 10,
    width: responsiveWidth(80),
  },
  modalText: {
    fontSize: responsiveFontSize(1.8),
    color: '#666',
    marginBottom: responsiveHeight(3),
    textAlign: 'center',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: responsiveHeight(1),
  },
  modalButton: {
    paddingVertical: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(8),
    borderRadius: 5,
    minWidth: responsiveWidth(25),
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  deleteButton: {
    backgroundColor: '#8D4BCD',
  },
  buttonText: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '500',
    textAlign: 'center',
    color: 'grey',
  },
  menuCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    elevation: 2,
    marginHorizontal: responsiveWidth(5),
    marginTop: responsiveHeight(2),
    paddingVertical: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(2),
  },
  menuText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  bottomArea: {
   
    left: 0,
    right: 0,

    backgroundColor: '#FFFFFF',
    alignItems: 'center',

   marginTop: responsiveHeight(4),
  },
  menuSection: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginHorizontal: responsiveWidth(4),
    marginBottom: responsiveHeight(2),
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '95%',
    paddingHorizontal: 12,
    marginBottom: responsiveHeight(1),
  },
  switchSalonBtn: {
    backgroundColor: '#8D4BCD',
    borderRadius: 100,
    paddingVertical: 10,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    marginRight: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  switchSalonText: {
    color: '#fff',
    fontWeight: '500',
    fontSize: 14,
  },
});

export default More;
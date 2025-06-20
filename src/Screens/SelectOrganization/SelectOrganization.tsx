import {
  StyleSheet,
  Text,
  View,
  Image,
  Pressable,
  ActivityIndicator,
  Alert,
  BackHandler,
  FlatList,
  TouchableOpacity,
  Animated,
  Easing,
  Platform,
} from 'react-native';
import { Avatar } from '@rneui/themed';
import { useFocusEffect } from '@react-navigation/native';
import React, { useContext, useEffect, useMemo, useState, useRef } from 'react';
import { ScrollView } from 'react-native-gesture-handler';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../Navigation/AuthStack';
import { getAllSalonList, logoutSession } from '../../Store/Api';
import {
  responsiveWidth,
  responsiveHeight,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthContext } from '../Context/authContext';
import Modal from 'react-native-modal';
import LinearGradient from 'react-native-linear-gradient';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Toast from 'react-native-toast-message';

interface SelectOrganizationProps {
  navigation: NativeStackNavigationProp<
    RootStackParamList,
    'SelectOrganization'
  >;
}

const SelectOrganization = ({ navigation }: SelectOrganizationProps) => {
  const [org, setOrg]: any = useContext(AuthContext);
  const [allSalonList, setAllSalonList] = useState<any>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [customerIds, setCustomerIds] = useState('');
  const [salonData, setSalonData] = useState<any>(null);
  const [isExitModalVisible, setIsExitModalVisible] = useState(false);
  const [isAnimationReady, setIsAnimationReady] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  
  // Initialize animations ref to keep it stable across renders
  const slideAnimations = useRef<Animated.Value[]>([]);

  const backgroundColorArr = [
    '#D0EC5E',
    '#BFD69D',
    '#E88AA9',
    '#ebd534',
    '#DE9827',
  ];
  const avatarBackgroundColor = [
    '#7D6608',
    '#D98880',
    '#A569BD',
    '#2ECC71',
    '#515A5A',
  ];

  useEffect(() => {
    const fetchCustomerId = async () => {
      try {
        const customerId = await AsyncStorage.getItem('customerId');
        console.log('Retrieved customerId:', customerId);
        if (customerId !== null) {
          setCustomerIds(customerId);
          await getAllSalonListFunc(customerId);
        } else {
          console.warn('No customerId found in AsyncStorage');
          setIsLoading(false); // ✅ Stop loading if customerId is not found
        }
      } catch (error) {
        console.error('Error retrieving customerId:', error);
        setIsLoading(false); // ✅ Stop loading even if an error occurs
      }
    };

    fetchCustomerId();
  }, []);

  const getAllSalonListFunc = async (customerId: string) => {
    try {
      console.log('🔄 Fetching salons for customerId:', customerId);
      setHasError(false);
      setErrorMessage('');

      const response = await getAllSalonList(customerId);
      console.log('📥 Raw API Response:', response);

      if (response?.data?.data) {
        console.log('✅ Found salons:', response.data.data.length);
        // Store each salon's data in AsyncStorage
        response.data.data.forEach(async (salon: any) => {
          await AsyncStorage.setItem(`salon_${salon.salonId}`, JSON.stringify(salon));
        });
        setAllSalonList(response.data.data);
      } else {
        console.log('⚠️ No salon data in response');
        setAllSalonList([]);
      }
    } catch (err: any) {
      console.error('❌ Error fetching salons:', err);
      setAllSalonList([]);
      setHasError(true);
      
      // Determine error message based on error type
      if (err.message?.includes('Network Error') || err.code === 'NETWORK_ERROR') {
        setErrorMessage('Network connection failed. Please check your internet connection.');
      } else if (err.response?.status === 404) {
        setErrorMessage('No salons found for your account.');
      } else if (err.response?.status >= 500) {
        setErrorMessage('Server error. Please try again later.');
      } else if (err.response?.status === 401) {
        setErrorMessage('Authentication failed. Please login again.');
      } else {
        setErrorMessage('Failed to load salons. Please try again.');
      }

      // Show toast with error message
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: errorMessage,
        position: 'bottom',
        visibilityTime: 4000,
        autoHide: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelect = async (value: any) => {
    try {
      // Save salon data to context
      setOrg({
        ...value,
        customerId: customerIds // Include customerId from state
      });

      // Save salon ID to AsyncStorage
      const salonIdString = value.salonId?.toString() || '';
      await AsyncStorage.setItem('salonId', salonIdString);
      console.log('Selected salon:', value.salonName, 'with ID:', salonIdString);

      // Navigate to Dashboard instead of Home
      navigation.navigate('Dashboard');
    } catch (error) {
      console.error('Error saving salon selection:', error);
      Alert.alert('Error', 'Failed to select salon. Please try again.');
    }
  };

  const getColor = (index: number) =>
    backgroundColorArr[index % backgroundColorArr.length];
  const getAvatarColor = (index: number) =>
    avatarBackgroundColor[index % avatarBackgroundColor.length];
  const memoizedSalonList = useMemo(() => allSalonList, [allSalonList]);

  // Back handler functionality without refresh
  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        setIsExitModalVisible(true);
        return true;
      };

      BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => BackHandler.removeEventListener('hardwareBackPress', onBackPress);
    }, [])
  );

  // Update animations when data changes
  useEffect(() => {
    if (allSalonList.length === 0 || isLoading) {
      setIsAnimationReady(false);
      return;
    }

    // Add a small delay before starting animations
    const timer = setTimeout(() => {
      // Reset animations array with new values for current data length
      slideAnimations.current = Array(allSalonList.length)
        .fill(0)
        .map(() => new Animated.Value(0));
        
      // Start animations with slightly longer duration
      const animations = allSalonList.map((_: any, index: number) => {
        const startValue = index % 2 === 0 ? -responsiveWidth(100) : responsiveWidth(100);
        slideAnimations.current[index].setValue(startValue);
        
        return Animated.timing(slideAnimations.current[index], {
          toValue: 0,
          duration: 1200,
          useNativeDriver: true,
          easing: Easing.bezier(0.25, 0.1, 0.25, 1),
          delay: index * 100,
        });
      });

      const animationGroup = Animated.parallel(animations);
      
      // Set animation ready before starting the animation
      setIsAnimationReady(true);
      
      animationGroup.start(() => {
        // Optional: You can add any cleanup or post-animation logic here
      });

      // Cleanup function
      return () => {
        animationGroup.stop();
        slideAnimations.current.forEach(animation => {
          animation.setValue(0);
        });
      };
    }, 300);

    return () => {
      clearTimeout(timer);
      setIsAnimationReady(false);
    };
  }, [allSalonList, isLoading]);

  const handleExitApp = () => {
    setIsExitModalVisible(false);
    BackHandler.exitApp();
  }

  // Logout logic (copied and adapted from More.tsx)
  const handleLogout = async () => {
    try {
      // Get customerId from context or AsyncStorage
      const customerId = org?.customerId || await AsyncStorage.getItem('customerId');
      const salonId = org?.salonId || await AsyncStorage.getItem('salonId');
      
      if (customerId && salonId) {
        try {
          await logoutSession(customerId, salonId);
        } catch (apiError) {
          // Continue with local logout even if API fails
        }
      }
      const allKeys = await AsyncStorage.getAllKeys();
      const salonKeys = allKeys.filter(key => key.startsWith('salon_'));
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
      await AsyncStorage.multiRemove(keysToRemove);
      if (setOrg) setOrg({});
      navigation.reset({
        index: 0,
        routes: [{ name: 'GoogleSignIn' }],
      });
    } catch (error) {
      Alert.alert('Error', 'Logout failed. Please try again.');
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient colors={['#E194D3', '#273186']}
      start={{x: 0.65, y: 0.95}}
      end={{x: 0.41, y: 0.01}}
      locations={[0, 1]}
      style={styles.headerGradient}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}>
            <Image
              source={require('../../assets/Icons/arrowleft.png')}
              style={{ width: 28, height: 28 }}
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Let's Set Up Your Salon!</Text>
          <TouchableOpacity
            onPress={() => setShowLogoutModal(true)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="log-out-outline" size={26} color="#fff" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {isLoading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#6C33A3" />
        </View>
      ) : hasError ? (
        // Error State View
        <View style={styles.errorContainer}>
          <Ionicons name="cloud-offline-outline" size={80} color="#6C33A3" />
          <Text style={styles.errorTitle}>Connection Error</Text>
          <Text style={styles.errorMessage}>{errorMessage}</Text>
          <TouchableOpacity
            style={styles.reloadButton}
            onPress={() => {
              setIsLoading(true);
              getAllSalonListFunc(customerIds);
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
              <Text style={styles.reloadButtonText}>Reload</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      ) : allSalonList.length === 0 ? (
        // Empty State View
        <View style={styles.emptyContainer}>
          <Image
            source={require('../../assets/Images/Frame.png')} 
            style={styles.emptyImage}
            resizeMode="contain"
          />
          <Text style={styles.noSalonText}>No salon found!</Text>
          <Text style={styles.descriptionText}>
            Looks like you haven't added any salon yet.
          </Text>
          <Text style={styles.descriptionText}>
            Tap 'Create Salon' to get started!
          </Text>
        </View>
      ) : !isAnimationReady ? (
        // Show loader while animation is being prepared
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#6C33A3" />
        </View>
      ) : (
        // Modified Salon List View with animations
        <FlatList
          data={memoizedSalonList}
          contentContainerStyle={{ justifyContent: 'center', alignItems: 'center', }}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item, index }) => (
            <Animated.View
              style={[
                {
                  width: '100%',
                  transform: [{ 
                    translateX: slideAnimations.current[index] || new Animated.Value(0)
                  }],
                }
              ]}
            >
              <TouchableOpacity 
                onPress={() => handleSelect(item)}
                activeOpacity={0.8}
              >
                <View style={styles.salonCard}>
                <Text style={styles.salonCardTitle}>
                  {item.salonName?.split(' ')
                    .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
                    .join(' ')}
                </Text>
                  <View style={styles.salonDetailRow}>
                    <Image source={require('../../assets/Icons/location.png')} style={styles.salonDetailIcon} />
                    <Text style={styles.salonDetailText}>{item.salonAddress}</Text>
                  </View>
                  <View style={styles.salonDetailRow}>
                    <Image source={require('../../assets/Icons/BeautyParlor.png')} style={styles.salonDetailIcon} />
                    <Text style={styles.salonDetailText}>{item.city || 'Indore, Madhya Pradesh, India'}</Text>
                  </View>
                  <View style={styles.salonDetailRow}>
                    <Image source={require('../../assets/Icons/Phone.png')} style={styles.salonDetailIcon} />
                    <Text style={styles.salonDetailText}>{item.salonPhoneNumber || item.salonPhoneNumber || 'N/A'}</Text>
                  </View>
                  <View style={styles.salonDetailRow}>
                    <Image source={require('../../assets/Icons/email.png')} style={styles.salonDetailIcon} />
                    <Text style={styles.salonDetailText}>{item.email || item.salonEmail || 'N/A'}</Text>
                  </View>
                  <View style={styles.salonStatusRow}>
                    <View style={styles.activeBadge}>
                      <Text style={styles.activeBadgeText}>{item.salonStatus}</Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            </Animated.View>
          )}
        />
      )}


      {/* Fixed Create Salon Button */}
      <View style={{
         alignItems: 'center',
         paddingVertical: responsiveHeight(5),
     
      }}>
      <TouchableOpacity
        style={styles.fixedButton}
        onPress={() => navigation.navigate('CreateOrgnization')}
        >
          <LinearGradient
          colors={['#E194D3', '#273186']}
          start={{x: 0.65, y: 0.95}}
          end={{x: 0.41, y: 0.01}}
          locations={[0, 1]}
          style={[styles.UpdateText, { position: 'absolute', width: '100%', height: responsiveHeight(5.5), borderRadius: responsiveWidth(3) }]}
        />
        <Text style={styles.UpdateText}>Create Salon +</Text>
      </TouchableOpacity>
      </View>

      {/* Custom Exit Modal */}
      <Modal
        isVisible={isExitModalVisible}
        onBackdropPress={() => setIsExitModalVisible(false)}
        backdropOpacity={0.5}
        animationIn="fadeIn"
        animationOut="fadeOut"
        useNativeDriver={true}
        hideModalContentWhileAnimating={true}  // Add this line
        animationInTiming={300}  // Add this line
        animationOutTiming={300}> 
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalText}>
              Are you sure you want to exit ScissorTrack?
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setIsExitModalVisible(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.deleteButton]}
                onPress={handleExitApp}>
                <Text style={{color: 'white', fontWeight: 'bold', fontSize: 16}}>Exit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Logout Confirmation Modal */}
      <Modal
        isVisible={showLogoutModal}
        onBackdropPress={() => setShowLogoutModal(false)}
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
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.deleteButton]}
                onPress={() => {
                  setShowLogoutModal(false);
                  handleLogout();
                }}>
                <Text style={{color: 'white', fontWeight: 'bold', fontSize: 16}}>Logout</Text>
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

export default SelectOrganization;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  headerGradient: {
    paddingTop: responsiveHeight(2),
    paddingBottom: responsiveHeight(2.7),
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
  },
  headerContainer: {
    
    paddingVertical: responsiveHeight(4),
  },
  headerText: {
    color: '#6C33A3',
    fontSize: responsiveFontSize(2.5),
    fontWeight: 'bold',
  },
  contentContainer: {
    flexGrow: 1,

    paddingBottom: responsiveHeight(8),
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(5),

  },
  emptyImage: {
    width: responsiveWidth(60),
    height: responsiveHeight(20),
    marginBottom: responsiveHeight(2),
  },
  noSalonText: {
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
    color: '#1D133D',
    marginBottom: responsiveHeight(1),
  },
  descriptionText: {
    fontSize: responsiveFontSize(1.5),
    color: 'gray',
    textAlign: 'center',
  },
  salonMainContainer: {
    flexDirection: 'column',
    flexWrap: 'wrap',
    justifyContent: 'center',
    paddingHorizontal: 20,

  },
  salonContainer: {
    alignItems: 'center',
    backgroundColor: 'white',
    width: responsiveWidth(90),
    height: responsiveHeight(8),
    borderRadius: 10,
    flexDirection: 'row',
    borderBottomWidth: 0.3,
    borderBottomColor: 'grey',
    marginVertical: 6,
  },
  salonName: {
    color: '#1D133D',
    fontSize: responsiveFontSize(2),
    textAlign: 'left',
    fontWeight: 'bold',
  },
  salonAddress: {
    fontSize: responsiveFontSize(1.3),
    textAlign: 'left',
    color: 'grey',
  },
  fixedButton: {
    position: 'absolute',
    bottom: responsiveHeight(2),

    paddingVertical: responsiveHeight(1.5),
    borderRadius: 10,
    backgroundColor: '#6C33A3',
    alignItems: 'center',
    justifyContent: 'center',
    width: responsiveWidth(90),
    alignSelf: 'center',
  },
  addMoreText: {
    color: 'white',
    fontSize: responsiveFontSize(2.3),
    fontWeight: '600',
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

   // exit
   modalOverlay: {
    // flex: 1,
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
    fontSize: responsiveFontSize(1.9),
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
  cancelButtonText:{
    color: '#9D9D9D',
  },
  deleteButton: {
    backgroundColor: '#E194D3',
  },
  salonCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: responsiveHeight(2.5),
    marginVertical: responsiveHeight(1.2),
    width: responsiveWidth(90),
    alignSelf: 'center',
    // shadowColor: '#000',
    // shadowOffset: { width: 0, height: 2 },
    // shadowOpacity: 0.07,
    // shadowRadius: 6,
    // elevation: 2,
    borderWidth: 1,
    borderColor: '#F5F5F8',
  },
  salonCardTitle: {
    color: '#6C33A3',
    fontWeight: 'bold',
    fontSize: responsiveFontSize(2.2),
    marginBottom: responsiveHeight(1.2),
  },
  salonDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: responsiveHeight(1),
  },
  salonDetailIcon: {
    width: responsiveWidth(5),
    height: responsiveWidth(5),
    marginRight: 10,
    resizeMode: 'contain',
    tintColor: '#6C33A3',
  },
  salonDetailText: {
    color: '#555',
    fontSize: responsiveFontSize(1.7),
  },
  salonStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: responsiveHeight(1.5),
  },
  activeBadge: {
    backgroundColor: '#E8F9F1',
    borderRadius: 7,
    paddingHorizontal: 14,
    paddingVertical: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeBadgeText: {
    color: '#6CE3A6',
    fontWeight: 'bold',
    fontSize: responsiveFontSize(1.5),
    textTransform: 'capitalize',
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: responsiveWidth(5),
  },
  errorTitle: {
    fontSize: responsiveFontSize(2.5),
    fontWeight: 'bold',
    color: '#6C33A3',
    marginBottom: responsiveHeight(2),
  },
  errorMessage: {
    fontSize: responsiveFontSize(1.5),
    color: 'gray',
    textAlign: 'center',
    marginBottom: responsiveHeight(3),
  },
  reloadButton: {
    borderRadius: responsiveWidth(3),
    overflow: 'hidden',
  },
  reloadButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: responsiveHeight(1.5),
    paddingHorizontal: responsiveWidth(4),
  },
  reloadButtonText: {
    color: 'white',
    fontSize: responsiveFontSize(1.9),
    fontWeight: 'bold',
  },
});
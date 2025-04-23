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
} from 'react-native';
import { Avatar } from '@rneui/themed';
import { useFocusEffect } from '@react-navigation/native';
import React, { useContext, useEffect, useMemo, useState } from 'react';
import { ScrollView } from 'react-native-gesture-handler';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../Navigation/AuthStack';
import { getAllSalonList } from '../../Store/Api';
import {
  responsiveWidth,
  responsiveHeight,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthContext } from '../Context/authContext';
import Modal from 'react-native-modal';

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

  // const getAllSalonListFunc = async (customerId: string) => {
  //   try {
  //     const response = await getAllSalonList(customerId);
  //     if (response.data) {
  //       setAllSalonList(response.data);
  //     }
  //     console.log(response.data, 'salondataaaaaaaa');
  //   } catch (err) {
  //     console.error('Error fetching salons:', err);
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  const getAllSalonListFunc = async (customerId: string) => {
    try {
      setIsLoading(true);
      console.log('🔄 Fetching salons for customerId:', customerId);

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
    } catch (err) {
      console.error('❌ Error fetching salons:', err);
      setAllSalonList([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Add this useEffect to refresh the list when the screen is focused
  useFocusEffect(
    React.useCallback(() => {
      const refreshList = async () => {
        const customerId = await AsyncStorage.getItem('customerId');
        if (customerId) {
          await getAllSalonListFunc(customerId);
        }
      };
      refreshList();
    }, [])
  );

  // const handleSelect = async (value: any) => {
  //   setOrg(value);

  //   // Save the selected salonId to AsyncStorage
  //   try {
  //     await AsyncStorage.setItem('salonId', value.salonId);  // Assuming `value` contains `salonId`
  //     console.log('Salon ID saved to AsyncStorage:', value.salonId);
  //   } catch (error) {
  //     console.error('Error saving salonId to AsyncStorage:', error);
  //   }

  //   navigation.navigate('Home');  // Navigate after saving the salonId
  // };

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

  // const handleSelect = (value: any) => {
  //   setOrg(value);
  //   navigation.navigate('Home');
  // };

  const getColor = (index: number) =>
    backgroundColorArr[index % backgroundColorArr.length];
  const getAvatarColor = (index: number) =>
    avatarBackgroundColor[index % avatarBackgroundColor.length];
  const memoizedSalonList = useMemo(() => allSalonList, [allSalonList]);

  useFocusEffect(
    React.useCallback(() => {
      const refreshSalonList = async () => {
        const customerId = await AsyncStorage.getItem('customerId');
        if (customerId) {
          await getAllSalonListFunc(customerId);
        }
      };

      refreshSalonList();

      const onBackPress = () => {
        setIsExitModalVisible(true);
        return true;
      };

      BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => BackHandler.removeEventListener('hardwareBackPress', onBackPress);
    }, [])
  );

  const handleExitApp = () => {
    setIsExitModalVisible(false);
    BackHandler.exitApp();
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.headerContainer}>
        <Text style={styles.headerText}>Let's Set-up Your Salon!</Text>
      </View>

      {isLoading && allSalonList.length === 0 ? (
        <ActivityIndicator size="large" color="green" style={{ flex: 1, justifyContent: 'center' }} />
      ) : allSalonList.length === 0 ? (
        // Empty State View
        <View style={styles.emptyContainer}>
          <Image
            source={require('../../assets/Images/Frame.png')} // Ensure the path is correct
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
      ) : (
        // Salon List View
        <FlatList
          data={memoizedSalonList}
          contentContainerStyle={{ justifyContent: 'center', alignItems: 'center' }}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item, index }) => (
            <TouchableOpacity onPress={() => handleSelect(item)}>
              <View style={[styles.salonContainer, {}]}>
                <Avatar
                  size={50}
                  rounded
                  title={item.salonName
                    .split(' ')
                    .map((word: string) => word.charAt(0).toUpperCase())
                    .join('')}
                  containerStyle={{
                    backgroundColor: getAvatarColor(index),
                    margin: 25,
                    justifyContent: 'center',
                    alignItems: 'center',
                    display: 'flex',
                  }}
                  titleStyle={{ textTransform: 'uppercase', fontSize: 20 }}
                />
                <View style={{ flexDirection: 'column' }}>
                  <Text style={styles.salonName}>{item.salonName.split(' ')
            .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ')}</Text>
                  <Text style={styles.salonAddress}>{item.salonAddress}</Text>
                </View>
              </View>
            </TouchableOpacity>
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
        onPress={() => navigation.navigate('CreateOrgnization')}>
        <Text style={styles.addMoreText}>Create Salon +</Text>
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
                <Text style={[styles.buttonText, {color: 'white'}]}>Exit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default SelectOrganization;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  headerContainer: {
    alignItems: 'center',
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
    left: responsiveWidth(10),
    right: responsiveWidth(10),
    paddingVertical: responsiveHeight(1.5),
    borderRadius: 10,
    backgroundColor: '#6C33A3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addMoreText: {
    color: 'white',
    fontSize: responsiveFontSize(2.3),
    fontWeight: '600',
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
    backgroundColor: '#8D4BCD',
  },
});

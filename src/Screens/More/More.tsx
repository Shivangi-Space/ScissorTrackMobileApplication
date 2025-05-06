import React, {useState, useContext, useEffect} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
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

const More = ({navigation}: {navigation: NavigationProp<any>}) => {
  const [searchText, setSearchText] = useState('');
  const [allList, setAllList] = useState([]);
  const [filteredCustomer, setFilteredCustomer] = useState([]);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isLogoutModalVisible, setIsLogoutModalVisible] = useState(false);
  const [salonData, setSalonData] = useState<any>(null);
  const context = useContext(AuthContext) as any[];
  const org = context[2] || {};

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

  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: responsiveHeight(20) }}
      >
        {/* Profile Section - dynamic */}
        <View style={styles.profileSection}>
          <Image
            source={
              salonData?.logo
                ? { uri: salonData.logo }
                : require('../../assets/Images/salon-image.png')
            }
            style={styles.profileImage}
          />
          <Text style={styles.profileName}>{salonData?.salonName || 'Salon Name'}</Text>
    
          <TouchableOpacity style={styles.editProfileBtn}>
            <Text style={styles.editProfileText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Business Settings */}
        <Text style={styles.sectionTitle}>Business Settings</Text>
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
        </TouchableOpacity>

        {/* Reports */}
        <Text style={styles.sectionTitle}>Reports</Text>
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
        </TouchableOpacity>

        {/* System */}
        <Text style={styles.sectionTitle}>System</Text>
        <TouchableOpacity style={styles.menuItem} disabled>
          <Icon name="notifications-outline" size={20} color="#6643B5" style={styles.icon} />
          <Text style={styles.menuTextEnabled}>Notifications</Text>
          <Icon name="chevron-forward" size={18} color="#6643B5" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} disabled>
          <Icon name="cloud-outline" size={20} color="#6643B5" style={styles.icon} />
          <Text style={styles.menuTextEnabled}>Backup & Restore</Text>
          <Icon name="chevron-forward" size={18} color="#6643B5" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} disabled>
          <Icon name="help-circle-outline" size={20} color="#6643B5" style={styles.icon} />
          <Text style={styles.menuTextEnabled}>Help & Support</Text>
          <Icon name="chevron-forward" size={18} color="#6643B5" />
        </TouchableOpacity>

        {/* Old Menu Items - navigation enabled, dark purple icons, black text */}
        <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('InvoicesList')}>
          <Icon name="document-text-outline" size={20} color="#6643B5" style={styles.icon} />
          <Text style={styles.menuTextEnabled}>Invoices</Text>
          <Icon name="chevron-forward" size={18} color="#6643B5" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Customer')}>
          <Icon name="people-outline" size={20} color="#6643B5" style={styles.icon} />
          <Text style={styles.menuTextEnabled}>Customer</Text>
          <Icon name="chevron-forward" size={18} color="#6643B5" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('ExpenseCreate')}>
          <Icon name="cash-outline" size={20} color="#6643B5" style={styles.icon} />
          <Text style={styles.menuTextEnabled}>Expense</Text>
          <Icon name="chevron-forward" size={18} color="#6643B5" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Support')}>
          <Icon name="help-circle-outline" size={20} color="#6643B5" style={styles.icon} />
          <Text style={styles.menuTextEnabled}>Support</Text>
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
    
      {/* Bottom area for logout and version */}
      <View style={styles.bottomArea}>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
        <Text style={styles.versionText}>Version 1.0.0</Text>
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
                  navigation.navigate('SelectOrganization');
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
  profileSection: {
    alignItems: 'center',
    marginTop: responsiveHeight(4),
    marginBottom: responsiveHeight(1),
  },
  profileImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
    marginBottom: 10,
  },
  profileName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#222',
  },
  profileEmail: {
    fontSize: 14,
    color: '#888',
    marginBottom: 10,
  },
  editProfileBtn: {
    borderWidth: 1,
    borderColor: '#6643B5',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 6,
    margin: 10,
  },
  editProfileText: {
    color: '#6643B5',
    fontWeight: 'bold',
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    marginVertical: 16,
    marginHorizontal: 0,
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
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  icon: {
    marginRight: 15,
  },
  menuTextEnabled: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#222',
    flex: 1,
  },
  logoutBtn: {
    backgroundColor: '#F44336',
    borderRadius: 100,
    marginTop: responsiveHeight(3),
    marginBottom: responsiveHeight(1),
    paddingVertical: 12,
    alignItems: 'center',
    marginHorizontal: 12,
    width: '95%',
    alignSelf: 'center',
  },
  logoutText: {
    color: '#fff',
    fontWeight: '500',
    fontSize: 16,
    textAlign: 'center',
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
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: responsiveHeight(10),
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    paddingBottom: 16,
    paddingTop: 8,
  },
});

export default More;

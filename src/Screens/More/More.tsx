import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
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

const More = ({navigation}: {navigation: NavigationProp<any>}) => {
  const [searchText, setSearchText] = useState('');
  const [allList, setAllList] = useState([]);
  const [filteredCustomer, setFilteredCustomer] = useState([]);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isLogoutModalVisible, setIsLogoutModalVisible] = useState(false);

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
      <View
        style={{
          top: responsiveHeight(3),
          height: responsiveHeight(9),
        }}>
        {/* Search bar */}
        <View style={styles.FirstFlex}>
                  <View style={styles.searchInput}>
                    <Image
                      source={require('../../assets/Icons/search-icon.png')}
                      style={styles.searchImg}
                    />
                    <TextInput
                      style={styles.searchTextInput}
                      placeholder="Search"
                      placeholderTextColor={'grey'}
                      onChangeText={handleSearch}
                      value={searchText}
                    />
                  </View>
                </View>
      </View>
      <View style={{padding: responsiveWidth(6)}}>
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('InvoicesList')}>
          <Icon
            name="document-text-outline"
            size={20}
            color="#7B61FF"
            style={styles.icon}
          />
          <Text style={styles.menuText}>Invoices</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('Customer')}>
          <Icon
            name="people-outline"
            size={20}
            color="#7B61FF"
            style={styles.icon}
          />
          <Text style={styles.menuText}>Customer</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('ExpenseCreate')}>
          <Icon
            name="cash-outline"
            size={20}
            color="#7B61FF"
            style={styles.icon}
          />
          <Text style={styles.menuText}>Expense</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('Support')}>
          <Icon
            name="help-circle-outline"
            size={20}
            color="#7B61FF"
            style={styles.icon}
          />
          <Text style={styles.menuText}>Support</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('FAQ')}>
          <Icon
            name="document-outline"
            size={20}
            color="#7B61FF"
            style={styles.icon}
          />
          <Text style={styles.menuText}>FAQ</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('PrivacyPolicy')}>
          <Icon
            name="document-outline"
            size={20}
            color="#7B61FF"
            style={styles.icon}
          />
          <Text style={styles.menuText}>Privacy Policy</Text>
        </TouchableOpacity>

        {/* Log out */}
        <TouchableOpacity
          style={styles.menuItem}
          // onPress={() => navigation.navigate('SelectOrganization')}
          onPress={handleLogout}>
          <Icon
            name="log-out-outline"
            size={20}
            color="#7B61FF"
            style={styles.icon}
          />
          <Text style={styles.menuText}>Log out</Text>
        </TouchableOpacity>

        {/* Logout Confirmation Modal */}
        <Modal
          isVisible={showLogoutModal}
          // transparent={true}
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
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: responsiveWidth(100),
    backgroundColor: '#FFFFFF',
  },

  textInput: {
    height: responsiveHeight(5),
    width: responsiveWidth(80),
    color: 'black',
    paddingLeft: responsiveWidth(5),
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EAEAEA',
  },
  icon: {
    marginRight: 15,
  },
  menuText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },

  // Log out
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
  modalTitle: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: 'bold',
    color: '#333',
    marginBottom: responsiveHeight(2),
    textAlign: 'center',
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
  FirstFlex: {
    marginTop: 10,
    display: 'flex',
    flexDirection: 'row',
    gap: 10,
  },
  searchInput: {
    height: responsiveHeight(5), // Keep the height as is
    width: '90%', // Adjust width to make it centered and occupy more space
    borderRadius: responsiveWidth(2), // Keep rounded corners
    marginHorizontal: '5%', // Center horizontally with margin on both sides
    color: 'black', // Change text color to black for better readability
    backgroundColor: '#F5F5F5', // Light gray background
    borderWidth: 1, // Add a subtle border
    borderColor: '#F5F5F5', // Light gray border for a minimal look
    paddingHorizontal: responsiveWidth(1), // Add horizontal padding for text
    marginTop: -10, // Remove the top margin to align with the header
    elevation: 0, // Remove elevation for no shadow
    shadowOpacity: 0, // Disable shadow opacity
    shadowRadius: 0, // Remove shadow radius
    shadowOffset: { width: 0, height: 0 }, // No shadow offset
    display: 'flex',
    flexDirection: 'row', // Keep row flex for potential icons/text
  },
  searchTextInput: {
    height: responsiveHeight(5),
    width: responsiveWidth(80),
    color: 'black',
    paddingLeft: responsiveWidth(5),
    fontSize: responsiveFontSize(1.5),
  },
  searchImg: {
    height: 18,
    width: 18,
    alignSelf: 'center',
    marginLeft: responsiveWidth(5),
  },
});

export default More;

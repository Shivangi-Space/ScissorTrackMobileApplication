import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  KeyboardAvoidingView,
  ActivityIndicator,
  StyleSheet,
  FlatList,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Modal from 'react-native-modal';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import LinearGradient from 'react-native-linear-gradient';
import Toast from 'react-native-toast-message';
import { Dropdown } from 'react-native-element-dropdown';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getAllClientList, getAllEmployeeList } from '../../Store/Api';

interface CustomerItem {
    clientId?: string;
    clientName?: string;
    name?: string;
    clientGender?: string;
  }

  interface EmployeeItem {
    employeeId?: string;
    employeeName?: string;
    name?: string;
    employeeGender?: string;
  }

type SingleProductRouteParams = {
  product: any;
  onDelete?: () => void;
  onUpdate?: () => void;
};

const SingleProduct = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const params = route.params as SingleProductRouteParams;
  const { product } = params;

  const [isDeleteModalVisible, setDeleteModalVisible] = useState(false);
  const [isUpdateModalVisible, setUpdateModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [customerId, setCustomerId] = useState('');
  const [salonId, setSalonId] = useState('');

  const [selectedTab, setSelectedTab] = useState<string>('Customer');
const [customerList, setCustomerList] = useState<CustomerItem[]>([]);
const [employeeList, setEmployeeList] = useState<EmployeeItem[]>([]);
const [isLoadingList, setIsLoadingList] = useState(true);

  useEffect(() => {
    getCustomerIdFromLocalStorage();
  }, []);

  const getCustomerIdFromLocalStorage = async () => {
    try {
      const customerId = await AsyncStorage.getItem('customerId');
      const salonId = await AsyncStorage.getItem('salonId');
      if (customerId && salonId) {
        setCustomerId(customerId);
        setSalonId(salonId);
      }
    } catch (error) {
      console.error('Error retrieving from AsyncStorage:', error);
    }
  };

  const getCustomerList = async (customerId: string, salonId: string) => {
    try {
      setCustomerList([]);
      const response = await getAllClientList(customerId, salonId, '');
      if (response && response.data && response.data.length > 0) {
        setCustomerList(response.data);
      }
    } catch (error) {
      console.error('Error fetching customer list:', error);
    }
  };
  
  const getEmployeeList = async (customerId: string, salonId: string) => {
    try {
      setEmployeeList([]);
      const response = await getAllEmployeeList(customerId, salonId);
      const employeeLists = response.data.filter(
        (d: any) => d.employeeStatus === 'active',
      );
      if (employeeLists.length > 0) {
        setEmployeeList(employeeLists);
      }
    } catch (error) {
      console.error('Error fetching employee list:', error);
    }
  };
  
  // Add this useEffect
  useEffect(() => {
    if (customerId && salonId) {
      if (selectedTab === 'Customer') {
        getCustomerList(customerId, salonId);
      } else {
        getEmployeeList(customerId, salonId);
      }
    }
  }, [selectedTab, customerId, salonId]);
  

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#E194D3', '#273186']}
        start={{x: 0.65, y: 0.95}}
        end={{x: 0.41, y: 0.01}}
        locations={[0, 1]}
        style={styles.headerGradient}
      >
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}>
            <Image
              source={require('../../assets/Icons/arrowleft.png')}
              style={{
                height: responsiveHeight(4.2),
                width: responsiveWidth(9),
              }}
            />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>{product?.name}</Text>
            <Text style={styles.headerSubtitle}>{product?.category}</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity 
              onPress={() => setUpdateModalVisible(true)} 
              style={styles.headerButton}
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
            <TouchableOpacity 
              onPress={() => setDeleteModalVisible(true)} 
              style={[styles.headerButton, { marginLeft: responsiveWidth(4) }]}
            >
              <Image
                source={require('../../assets/Icons/commonDelete.png')}
                style={{
                  height: 24,
                  width: 24,
                  tintColor: '#fff'
                }}
              />
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.cardContainer}>
        <View style={styles.cardRow}>
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>Current Stock</Text>
              <Text style={styles.cardValue}>{product?.stock || 0}</Text>
            </View>
          </View>
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>Price</Text>
              <Text style={styles.cardValue}>₹ {product?.price || 0}</Text>
            </View>
          </View>
        </View>
        <View style={styles.cardRow}>
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>Brand</Text>
              <Text style={styles.cardValue}>{product?.brand || 'N/A'}</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.tabContainer}>
  <TouchableOpacity
    style={[styles.tab, selectedTab === 'Customer' && styles.activeTab]}
    onPress={() => setSelectedTab('Customer')}>
    <Text style={[styles.tabText, selectedTab === 'Customer' && styles.activeTabText]}>
      Customer
    </Text>
  </TouchableOpacity>
  <TouchableOpacity
    style={[styles.tab, selectedTab === 'Employees' && styles.activeTab]}
    onPress={() => setSelectedTab('Employees')}>
    <Text style={[styles.tabText, selectedTab === 'Employees' && styles.activeTabText]}>
      Employees
    </Text>
  </TouchableOpacity>
</View>

<FlatList
  data={selectedTab === 'Customer' ? (customerList || []) : (employeeList || [])}
  keyExtractor={(item, index) => {
    if (!item) return `empty-${index}`;
    if (selectedTab === 'Customer' && (item as CustomerItem).clientId) {
      return `${(item as CustomerItem).clientId}-${index}`;
    }
    if (selectedTab === 'Employees' && (item as EmployeeItem).employeeId) {
      return `${(item as EmployeeItem).employeeId}-${index}`;
    }
    return `${index}`;
  }}
  renderItem={({ item }: { item: CustomerItem | EmployeeItem }) => {
    if (!item) return null;

    const getAvatarSource = () => {
      const gender = selectedTab === 'Customer' ? (item as CustomerItem)?.clientGender : (item as EmployeeItem)?.employeeGender;
      if (gender?.toLowerCase() === 'male') {
        return require('../../assets/Icons/maleAvatar.png');
      } else if (gender?.toLowerCase() === 'female') {
        return require('../../assets/Icons/femaleAvatar.png');
      }
      return require('../../assets/Icons/userAvatar.png');
    };

    return (
      <TouchableOpacity style={styles.listItem}>
        <View style={styles.avatarContainer}>
          <Image
            source={getAvatarSource()}
            style={styles.avatar}
          />
        </View>
        <View style={styles.listItemContent}>
          <Text style={styles.listItemName}>
            {selectedTab === 'Customer'
              ? (((item as CustomerItem)?.clientName || (item as CustomerItem)?.name || 'Unknown Customer').charAt(0).toUpperCase() + 
                 ((item as CustomerItem)?.clientName || (item as CustomerItem)?.name || 'Unknown Customer').slice(1))
              : (((item as EmployeeItem)?.employeeName || (item as EmployeeItem)?.name || 'Unknown Employee').charAt(0).toUpperCase() + 
                 ((item as EmployeeItem)?.employeeName || (item as EmployeeItem)?.name || 'Unknown Employee').slice(1))}
          </Text>
          <Text style={styles.listItemSubtext}>
            {selectedTab === 'Customer' ? 'Last visit: Today' : 'Active'}
          </Text>
        </View>
      </TouchableOpacity>
    );
  }}
  ListEmptyComponent={() => (
    <View style={styles.emptyContainer}>
      {isLoadingList ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#7D3C98" />
          <Text style={styles.loadingText}>
            Loading {selectedTab === 'Customer' ? 'customers' : 'employees'}...
          </Text>
        </View>
      ) : (
        <Text style={styles.emptyText}>
          No {selectedTab === 'Customer' ? 'customers' : 'employees'} found
        </Text>
      )}
    </View>
  )}
  style={styles.list}
/>

      {/* Delete Modal */}
      <Modal
        isVisible={isDeleteModalVisible}
        useNativeDriver={true}
        hideModalContentWhileAnimating={true}
        onBackdropPress={() => setDeleteModalVisible(false)}
      >
        <View style={styles.deleteModalContainer}>
          <Text style={styles.deleteModalText}>
            Are you sure you want to delete this product?
          </Text>
          <View style={styles.deleteModalButtons}>
            <TouchableOpacity
              style={[styles.deleteModalButton, styles.cancelButton]}
              onPress={() => setDeleteModalVisible(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.deleteModalButton, styles.yesBtn]}
              onPress={() => {
                // Handle delete
                setDeleteModalVisible(false);
              }}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Text style={styles.deleteButtonText}>Yes</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Update Modal */}
      {/* Add your update modal here similar to SingleService.tsx */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  headerGradient: {
    paddingTop: responsiveHeight(4),
    paddingBottom: responsiveHeight(2),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(4),
  },
  backButton: {
    padding: responsiveWidth(2),
  },
  headerContent: {
    flex: 1,
    marginLeft: responsiveWidth(2),
  },
  headerTitle: {
    color: '#fff',
    fontSize: responsiveFontSize(2.2),
    fontWeight: '700',
  },
  headerSubtitle: {
    color: '#fff',
    fontSize: responsiveFontSize(1.8),
    opacity: 0.8,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    padding: responsiveWidth(2),
  },
  cardContainer: {
    padding: responsiveWidth(4),
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: responsiveHeight(2),
  },
  card: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: responsiveWidth(3),
    marginHorizontal: responsiveWidth(1),
    padding: responsiveWidth(4),
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardContent: {
    alignItems: 'center',
  },
  cardLabel: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
    marginBottom: responsiveHeight(1),
  },
  cardValue: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: '700',
    color: '#273186',
  },
  deleteModalContainer: {
    backgroundColor: '#fff',
    borderRadius: responsiveWidth(4),
    padding: responsiveWidth(6),
  },
  deleteModalText: {
    fontSize: responsiveFontSize(2),
    textAlign: 'center',
    marginBottom: responsiveHeight(3),
  },
  deleteModalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  deleteModalButton: {
    flex: 1,
    paddingVertical: responsiveHeight(1.5),
    borderRadius: responsiveWidth(2),
    marginHorizontal: responsiveWidth(2),
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
  },
  yesBtn: {
    backgroundColor: '#ff4444',
  },
  cancelButtonText: {
    color: '#666',
    textAlign: 'center',
    fontSize: responsiveFontSize(1.8),
  },
  deleteButtonText: {
    color: '#fff',
    textAlign: 'center',
    fontSize: responsiveFontSize(1.8),
  },
  avatarContainer: {
    width: responsiveWidth(12),
    height: responsiveWidth(12),
    borderRadius: responsiveWidth(6),
    backgroundColor: '#F4F6F8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: responsiveWidth(8),
    height: responsiveWidth(8),
  },
  list: {
    flex: 1,
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: responsiveHeight(2),
   
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: responsiveWidth(4),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    marginBottom: responsiveHeight(1),
  },
  listItemContent: {
    flex: 1,
    marginLeft: responsiveWidth(3),
  },
  listItemName: {
    fontSize: responsiveFontSize(1.6),
    fontWeight: '500',
    color: '#2D2D2D',
  },
  listItemSubtext: {
    fontSize: responsiveFontSize(1.4),
    color: '#666',
    marginTop: 2,
  },
  loaderContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: responsiveHeight(4),
  },
  loadingText: {
    marginTop: responsiveHeight(2),
    fontSize: responsiveFontSize(1.8),
    color: '#666',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: responsiveWidth(4),
    borderRadius: 12,
    padding: 4,
    marginBottom: responsiveHeight(2),
  },
  tab: {
    flex: 1,
    paddingVertical: responsiveHeight(1.5),
    alignItems: 'center',
    borderRadius: 10,
  },
  activeTab: {
    backgroundColor: '#E194D3',
  },
  tabText: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#fff',
    fontWeight: '600',
  },
});

export default SingleProduct;
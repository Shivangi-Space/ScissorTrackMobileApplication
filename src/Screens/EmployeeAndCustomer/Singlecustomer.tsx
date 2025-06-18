import React, {useState} from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, ActivityIndicator, Linking, Platform } from 'react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import { getAllClientList, getSingleClient } from '../../Store/Api';
import Toast from 'react-native-toast-message';
import LinearGradient from 'react-native-linear-gradient';

const SingleCustomerScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const [isLoading, setIsLoading] = useState(false);
  const [client, setClient] = useState(route.params?.client ?? { 
    clientName: '-', 
    clientPhoneNumber: '-',
    clientEmail: '-',
    clientGender: '-',
    clientDOB: '-',
    clientStatus: 'Inactive',
    status: 'Inactive',
    dateCreated: '-',
    customerId: '',
    salonId: '',
    clientId: '',
    services: [],
    invoiceHistory: []
  });

  // const refreshData = async () => {
  //   try {
  //     setIsLoading(true);
  //     const response = await getAllClientList(client.customerId, client.salonId, client.clientId);
  //     if (response?.data) {
  //       const updatedClient = response.data.find((c: any) => c.clientId === client.clientId);
  //       if (updatedClient) {
  //         setClient(updatedClient);
  //       }
  //     }
  //   } catch (error) {
  //     console.error('Error refreshing data:', error);
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  const refreshData = async () => {
    try {
      setIsLoading(true);
      const response = await getSingleClient(
        client.customerId,
        client.salonId,
        client.clientId
      );
      
      // Log the raw API response
      console.log('Raw API Response:', JSON.stringify(response.data, null, 2));
      
      if (response?.data && response.statuscode === 200) {
        const updatedClient = {
          ...response.data,
          clientEmail: response.data.clientEmail || '-',
          clientGender: response.data.clientGender || '-',
          clientDOB: response.data.clientDOB || '-',
          services: response.data.services || [],
          invoiceHistory: response.data.invoiceHistory || []
        };
        
        console.log('Processed Customer Data:', JSON.stringify({
          customerId: updatedClient.customerId,
          salonId: updatedClient.salonId,
          clientId: updatedClient.clientId,
          clientName: updatedClient.clientName,
          clientEmail: updatedClient.clientEmail,
          clientPhoneNumber: updatedClient.clientPhoneNumber,
          clientGender: updatedClient.clientGender,
          clientDOB: updatedClient.clientDOB,
          clientStatus: updatedClient.clientStatus,
          services: updatedClient.services,
          dateCreated: updatedClient.dateCreated,
          status: updatedClient.status,
          invoiceHistory: updatedClient.invoiceHistory
        }, null, 2));
        
        setClient(updatedClient);
      }
    } catch (error) {
      console.error('Error refreshing data:', error);
      Toast.show({
        text1: 'Error fetching customer data',
        text1Style: {fontSize: 16},
        type: 'error',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      refreshData();
    }, [])
  );

  const handleCall = () => {
    const phoneNumber = client.clientPhoneNumber;
    if (phoneNumber) {
      Linking.openURL(`tel:${phoneNumber}`);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#884EA0" />
        <Text style={styles.loadingText}>Loading Customer Details...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Gradient Header */}
      <LinearGradient
        colors={['#E194D3', '#273186']}
        start={{ x: 0.65, y: 0.95 }}
        end={{ x: 0.41, y: 0.01 }}
        locations={[0, 1]}
        style={styles.headerGradient}
      >
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.menuButton}
          >
            <Image
              source={require('../../assets/Icons/arrowleft.png')}
              style={styles.backIcon}
            />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Customer Details</Text>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.contentContainer}>
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.profileInfo}>
            <View style={styles.avatarContainer}>
              <Image
                source={
                  client?.clientGender === 'Female'
                    ? require('../../assets/Icons/femaleAvatar.png')
                    : client?.clientGender === 'Male'
                    ? require('../../assets/Icons/maleAvatar.png')
                    : require('../../assets/Icons/userAvatar.png')
                }
                style={styles.avatarImage}
              />
            </View>
            <View style={styles.nameContainer}>
              <Text style={styles.nameText}>
                {client.clientName.charAt(0).toUpperCase() + client.clientName.slice(1)}
              </Text>
              <Text style={styles.phoneText}>{client.clientPhoneNumber}</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.viewProfileButton}
            onPress={() => navigation.navigate('CustomerProfile', { client })}
          >
            <LinearGradient
              colors={['#273186', '#E194D3']}
              start={{ x: 0.1, y: 0.1 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.viewProfileGradient}
            >
              <Text style={styles.viewProfileText}>View Profile</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtonsContainer}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={handleCall}
          >
            <View style={styles.actionButtonContent}>
            
              <Text style={styles.actionButtonText}>📞 Call</Text>
            
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[
              styles.actionButton,
              client.clientStatus?.toLowerCase() === 'active' ? styles.activeStatus : styles.inactiveStatus
            ]}
          >
            <View style={styles.actionButtonContent}>
        
              <Text style={[
                styles.actionButtonText,
                client.clientStatus?.toLowerCase() === 'active' ? styles.activeText : styles.inactiveText
              ]}>
               {client.clientStatus?.toLowerCase() === 'active' ? '✔ Active' : '✖ Not Active'}
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Navigation Options */}
        <View style={styles.optionsContainer}>
          <TouchableOpacity
            style={styles.optionCard}
            onPress={() => navigation.navigate('Invoices', {
              customerId: client.customerId,
              salonId: client.salonId,
              clientId: client.clientId
            })}
          >
            <View style={styles.optionContent}>
              <View style={styles.optionIconContainer}>
                <Image
                  source={require('../../assets/Icons/innerInvoiceIcon.png')}
                  style={styles.optionIcon}
                />
              </View>
              <Text style={styles.optionText}>Invoices</Text>
            </View>
            <Image
              source={require('../../assets/Icons/arrowright.png')}
              style={styles.arrowIcon}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.optionCard}
            onPress={() => navigation.navigate('ServicesTaken', {
              customerId: client.customerId,
              salonId: client.salonId,
              clientId: client.clientId
            })}
          >
            <View style={styles.optionContent}>
              <View style={styles.optionIconContainer}>
                <Image
                  source={require('../../assets/Images/Vector.png')}
                  style={styles.optionIcon}
                />
              </View>
              <Text style={styles.optionText}>Services taken</Text>
            </View>
            <Image
              source={require('../../assets/Icons/arrowright.png')}
              style={styles.arrowIcon}
            />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F8',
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
  },
  menuButton: {
    marginLeft: responsiveWidth(4),
    position: 'absolute',
    zIndex: 1,
  },
  backIcon: {
    height: responsiveHeight(4),
    width: responsiveHeight(4),
  },
  headerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: responsiveFontSize(2.4),
    fontWeight: 'bold',
    color: '#fff',
  },
  contentContainer: {
    flex: 1,
    padding: responsiveWidth(4),
  },
  profileCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: responsiveWidth(4),
    marginBottom: responsiveHeight(3),
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: responsiveHeight(2),
  },
  avatarContainer: {
    width: responsiveWidth(15),
    height: responsiveWidth(15),
    borderRadius: responsiveWidth(7.5),
    backgroundColor: '#F4F6F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarImage: {
    width: responsiveWidth(10),
    height: responsiveWidth(10),
    borderRadius: responsiveWidth(5),
  },
  nameContainer: {
    marginLeft: responsiveWidth(3),
  },
  nameText: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: responsiveHeight(0.5),
  },
  phoneText: {
    fontSize: responsiveFontSize(1.8),
    color: '#666',
  },
  viewProfileButton: {
    alignSelf: 'flex-start',
    borderRadius: 8,
    overflow: 'hidden',
  },
  viewProfileGradient: {
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(1),
  },
  viewProfileText: {
    color: '#fff',
    fontSize: responsiveFontSize(1.6),
    fontWeight: '600',
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: responsiveHeight(3),
    gap: responsiveWidth(2),
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: responsiveWidth(3),
  
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,

  },
  actionButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionIconContainer: {
    width: responsiveWidth(8),
    height: responsiveWidth(8),
    borderRadius: responsiveWidth(4),
    backgroundColor: '#F4F6F8',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: responsiveWidth(2),
  },
  actionIcon: {
    width: responsiveWidth(4),
    height: responsiveWidth(4),
  },
  actionButtonText: {
    fontSize: responsiveFontSize(1.6),
    color: '#1A1A1A',
    fontWeight: '500',
    marginTop: responsiveHeight(0.5),
  },
  optionsContainer: {
    marginTop: responsiveHeight(2),
  },
  optionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: responsiveWidth(4),
    marginBottom: responsiveHeight(2),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionIconContainer: {
    width: responsiveWidth(10),
    height: responsiveWidth(10),
    borderRadius: responsiveWidth(5),
    backgroundColor: '#F4F6F8',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: responsiveWidth(3),
  },
  optionIcon: {
    width: responsiveWidth(6),
    height: responsiveWidth(6),
  },
  optionText: {
    fontSize: responsiveFontSize(1.8),
    color: '#1A1A1A',
    fontWeight: '500',
  },
  arrowIcon: {
    width: responsiveWidth(6),
    height: responsiveWidth(6),
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#884EA0',
    fontWeight: '500',
  },
  activeStatus: {
    borderColor: '#4CAF50',
  },
  inactiveStatus: {
    borderColor: '#F44336',
  },
  activeText: {
    color: '#4CAF50',
  },
  inactiveText: {
    color: '#F44336',
  },
});

export default SingleCustomerScreen;

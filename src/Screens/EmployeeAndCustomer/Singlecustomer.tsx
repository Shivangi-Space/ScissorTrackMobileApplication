import React, {useState} from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, ActivityIndicator, Linking } from 'react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import { getAllClientList, getSingleClient } from '../../Store/Api';
import Toast from 'react-native-toast-message';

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
      // Toast.show({
      //   text1: 'Error fetching customer data',
      //   text1Style: {fontSize: 16},
      //   type: 'error',
      //   position: 'top',
      //   visibilityTime: 5000,
      // });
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
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6C33A3" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton} activeOpacity={0.7}>
          <Image source={require('../../assets/Icons/arrowleft.png')} style={styles.backIcon} />
        </TouchableOpacity>
      </View>

      {/* Profile Section */}
      <View style={styles.profileSection}>
        <View style={styles.profileInfo}>
          {/* <Image source={require('../../assets/Icons/profiletem.png')} style={styles.avatar}/> */}
          <View
            style={{
              marginRight: responsiveWidth(3),
              justifyContent: 'center',
              alignItems: 'center',
              backgroundColor: '#F4F6F8',
              borderRadius: 60,
              width: 40,
              height: 40,
            }}>
            <Image
              source={
                client?.clientGender === 'Female'
                  ? require('../../assets/Icons/femaleAvatar.png')
                  : client?.clientGender === 'Male'
                  ? require('../../assets/Icons/maleAvatar.png')
                  : require('../../assets/Icons/userAvatar.png')
              }
              style={{
                height: 30,
                width: 30,
                borderRadius: 50,
              }}
            />
          </View>
          <View style={styles.clientInfo}>
            <Text style={styles.name} numberOfLines={1}>{client.clientName}</Text>
            <Text style={styles.phone}>{client.clientPhoneNumber}</Text>
          </View>
        </View>
        <TouchableOpacity 
          onPress={() => navigation.navigate('CustomerProfile', { client })} 
          activeOpacity={0.7}
          style={styles.viewProfileButton}>
          <Text style={styles.viewProfile}>View Profile</Text>
        </TouchableOpacity>
      </View>
      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity 
          style={styles.callButton} 
          activeOpacity={0.7}
          onPress={handleCall}>
          <Text style={styles.buttonText}>📞 Call</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[
            styles.activeButton,
            client.clientStatus?.toLowerCase() === 'active' ? styles.activeStatus : styles.inactiveStatus
          ]} 
          activeOpacity={0.7}>
          <Text style={[
            styles.buttonText,
            client.clientStatus?.toLowerCase() === 'active' ? styles.activeText : styles.inactiveText
          ]}>
            {client.clientStatus?.toLowerCase() === 'active' ? '✔ Active' : '✖ Not Active'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Navigation Options */}
      <View style={styles.optionContainer}>
        <TouchableOpacity style={styles.option} onPress={() => navigation.navigate('Invoices', {
    customerId: client.customerId,
    salonId: client.salonId,
    clientId: client.clientId
  })}  activeOpacity={0.7}>
          <Image source={require('../../assets/Icons/innerInvoiceIcon.png')} style={styles.optionIcon} />
          <Text style={styles.optionText}>Invoices</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.optionContainer}>
        <TouchableOpacity style={styles.option} onPress={() => navigation.navigate('ServicesTaken', {
          customerId: client.customerId,
          salonId: client.salonId,
          clientId: client.clientId
        })} activeOpacity={0.7}>
          <Image source={require('../../assets/Images/Vector.png')} style={styles.optionIcon} />
          <Text style={styles.optionText}>Services taken</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: { flexDirection: 'row', marginVertical: responsiveHeight(3) },
  backButton: { marginHorizontal: responsiveWidth(4) },
  backIcon: { height: responsiveHeight(4), width: responsiveWidth(8) },
  profileSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: responsiveHeight(2),
    marginHorizontal: responsiveWidth(5),
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: responsiveWidth(13),
    height: responsiveHeight(6),
    borderRadius: 25,
    backgroundColor: '#ddd',
    marginRight: responsiveWidth(3),
  },
  clientInfo: {
    flex: 1,
  },
  name: {
    fontSize: responsiveFontSize(2),
    fontWeight: 'bold',
    color: 'black',
    marginBottom: 4,
  },
  phone: {
    color: 'gray',
    fontSize: responsiveFontSize(1.8),
  },
  viewProfileButton: {
    marginLeft: responsiveWidth(2),
  },
  viewProfile: {
    color: '#884EA0',
    fontWeight: 'bold',
    borderBottomWidth: 1,
    borderBottomColor: '#884EA0',
    fontSize: responsiveFontSize(1.8),
  },
  actionButtons: { flexDirection: 'row', justifyContent: 'space-around', marginVertical: responsiveHeight(2) },
  callButton: { padding: 8, backgroundColor: 'white', borderRadius: 8, borderWidth: 1, borderColor: '#868686', paddingHorizontal: responsiveWidth(9) },
  activeButton: { padding: 8, backgroundColor: 'white', borderRadius: 8, borderWidth: 1, borderColor: '#868686', paddingHorizontal: responsiveWidth(9) },
  buttonText: { color: 'grey', fontSize: responsiveFontSize(2) },
  optionContainer: { borderBottomWidth: 1, borderBottomColor: '#eee', paddingVertical: responsiveHeight(2),marginHorizontal:responsiveWidth(6) },
  option: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: responsiveWidth(5) },
  optionIcon: { width: responsiveWidth(6), height: responsiveHeight(3), borderRadius: 25 },
  optionText: { fontSize: responsiveFontSize(2), fontWeight: 'bold', color: 'black', marginLeft: responsiveWidth(4) },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#6C33A3',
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

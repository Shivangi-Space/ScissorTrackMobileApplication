import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, TextInput, ActivityIndicator, KeyboardAvoidingView } from 'react-native';
import Modal from 'react-native-modal';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Edit from 'react-native-vector-icons/Ionicons';
import Delete from 'react-native-vector-icons/MaterialCommunityIcons';
import { useRoute } from '@react-navigation/native';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import { deleteClient, updateClient, getAllClientList, getSingleClient } from '../../Store/Api';
import Toast from 'react-native-toast-message';
import { Dropdown } from 'react-native-element-dropdown';
import { ScrollView } from 'react-native-gesture-handler';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { getAllServiceList } from '../../Store/Api';
import DateTimePicker from '@react-native-community/datetimepicker';
import moment from 'moment';

// Add type for route params
type CustomerProfileRouteParams = {
  client: {
    clientName: string;
    clientEmail: string;
    clientPhoneNumber: string;
    dateCreated: string;
    clientDOB: string;
    clientGender: string;
    customerId: string;
    salonId: string;
    clientId: string;
    clientStatus: string;
    services: string[];
    status: string;
    invoiceHistory: any[];
  };
};

const CustomerProfileScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const params = route.params as CustomerProfileRouteParams;
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [updateModalVisible, setUpdateModalVisible] = useState(false);
  const [serviceList, setServiceList] = useState([]);
  const [selectedServices, setSelectedServices] = useState([]);
  const [isLoadingServices, setIsLoadingServices] = useState(true);
  const dropdownRef = useRef(null);

  const [date, setDate] = useState(new Date());
  const [open, setOpen] = useState(false);

  const [updateFormData, setUpdateFormData] = useState({
    clientName: '',
    clientEmail: '',
    clientPhoneNumber: '',
    clientGender: '',
    clientDOB: '',
  });

  const client = params?.client ?? {
    clientName: '-',
    clientEmail: '-',
    clientPhoneNumber: '-',
    dateCreated: '-',
    clientDOB: '-',
    clientGender: '-',
    customerId: '',
    salonId: '',
    clientId: '',
    services: [],
    clientStatus: 'Inactive',
    status: 'Inactive',
    invoiceHistory: []
  };

  const genderData = [
    { label: 'Male', value: 'Male' },
    { label: 'Female', value: 'Female' },
    { label: 'Other', value: 'Other' },
  ];

  // const refreshData = async () => {
  //   try {
  //     setIsLoading(true);
  //     const response = await getAllClientList(client.customerId, client.salonId, client.clientId);
  //     if (response?.data) {
  //       const updatedClient = response.data.find((c: any) => c.clientId === client.clientId);
  //       if (updatedClient) {
  //         // Update the local client data
  //         Object.assign(client, updatedClient);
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
      const response = await getSingleClient(client.customerId, client.salonId, client.clientId);
      if (response?.data && response.statuscode === 200) {
        // Format the date directly from YYYY-MM-DD to DD/MM/YYYY
        const formatDate = (dateStr) => {
          if (!dateStr || dateStr === '-') return '-';
          const date = new Date(dateStr);
          return date.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
          });
        };
  
        const updatedClient = {
          ...response.data,
          clientEmail: response.data.clientEmail || '-',
          clientGender: response.data.clientGender || '-',
          clientDOB: response.data.clientDOB || '-', // Keep the original format
          services: response.data.services || [],
          invoiceHistory: response.data.invoiceHistory || [],
          clientStatus: response.data.clientStatus || 'Inactive',
          status: response.data.status || 'Inactive'
        };
        Object.assign(client, updatedClient);
      }
    } catch (error) {
      console.error('Error refreshing data:', error);
      Toast.show({
        text1: 'Error fetching customer data',
        text1Style: { fontSize: 16 },
        type: 'error',
        position: 'top',
        visibilityTime: 5000,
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

  // Add this useEffect to fetch services
  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await getAllServiceList(route.params.client.customerId, route.params.client.salonId);
        const formattedServices = response.data.map(service => ({
          label: service.serviceName,
          value: service.serviceId,
          serviceAmount: service.serviceAmount,
          avgProcessingTime: service.avgProcessingTime
        }));
        setServiceList(formattedServices);

        // Pre-fill with existing services
        if (route.params.client.services) {
          setSelectedServices(route.params.client.services);
        }
      } catch (error) {
        console.error('Error fetching services:', error);
      } finally {
        setIsLoadingServices(false);
      }
    };
    fetchServices();
  }, []);

  const handleDelete = async () => {
    try {
      setIsLoading(true);
      const deleteData = {
        customerId: client.customerId,
        salonId: client.salonId,
        clientId: client.clientId,
        clientStatus: 'Inactive',
      };
      await deleteClient(deleteData);

      // Show success message
      Toast.show({
        text1: 'Customer deleted successfully',
        text1Style: { fontSize: 16 },
        type: 'success',
        position: 'top',
        visibilityTime: 5000,
      });

      // Reset navigation to Customer screen to force a fresh load
      navigation.reset({
        index: 0,
        routes: [{ name: 'Customer' }],
      });

    } catch (error) {
      console.error('Error deleting customer:', error);
      Toast.show({
        text1: 'Failed to delete customer',
        text1Style: { fontSize: 16 },
        type: 'error',
        position: 'top',
        visibilityTime: 5000,
      });
    } finally {
      setIsLoading(false);
      setDeleteModalVisible(false);
    }
  };

  const handleUpdate = async () => {
    try {
      setIsUpdating(true);

      const removedServices = client.services
      .filter(clientService => 
        !selectedServices.some(selectedService => selectedService.serviceId === clientService.serviceId)
      )
      .map(service => service.serviceId);

      // Find services to remove (compare existing with selected)
      const serviceIdsToRemove = removedServices.length > 0 ? removedServices.join(',') : '';

    // Extract just the serviceIds from selected services
    const selectedServiceIds = selectedServices.map(service => service.serviceId);

    const formattedDOB = updateFormData.clientDOB && updateFormData.clientDOB instanceof Date
        ? moment(updateFormData.clientDOB).format('DD/MM/YYYY')
        : ''; // Send empty string if no valid date

      const updateData = {
        customerId: client.customerId,
        salonId: client.salonId,
        clientId: client.clientId,
        clientName: updateFormData.clientName,
        clientPhoneNumber: updateFormData.clientPhoneNumber,
        clientEmail: updateFormData.clientEmail,
        clientGender: updateFormData.clientGender,
        // clientDOB: updateFormData.clientDOB,
        // clientDOB: updateFormData.clientDOB ? moment(updateFormData.clientDOB).format('DD/MM/YYYY') : '',
        clientDOB: formattedDOB, // Use the formatted date
        serviceIdToRemove: removedServices.join(','), // Join the array directly
      services: selectedServiceIds,
        clientStatus: client.clientStatus,
        status: client.status,
      };

      const response = await updateClient(updateData);

      if (response?.data?.statuscode === 200) {
        setUpdateModalVisible(false);
        await refreshData(); // Refresh data after successful update
        Toast.show({
          text1: 'Customer updated successfully',
          text1Style: { fontSize: 16 },
          type: 'success',
          position: 'top',
          visibilityTime: 5000,
        });
      } else {
        throw new Error(response?.data?.message || 'Update failed');
      }
    } catch (error) {
      console.error('Update error:', error);
      Toast.show({
        text1: 'Error updating customer',
        text1Style: { fontSize: 16 },
        type: 'error',
        position: 'top',
        visibilityTime: 5000,
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const toggleUpdateModal = () => {

    // Parse the date string from client data correctly using moment
    let initialDate = new Date(); // Default to today
    if (client.clientDOB && client.clientDOB !== '-') {
      // Assuming API returns YYYY-MM-DD
      const parsedDate = moment(client.clientDOB, 'YYYY-MM-DD');
      if (parsedDate.isValid()) {
        initialDate = parsedDate.toDate();
      } else {
         // Handle potential DD/MM/YYYY format if already updated locally
         const parsedDateAlt = moment(client.clientDOB, 'DD/MM/YYYY');
         if (parsedDateAlt.isValid()) {
            initialDate = parsedDateAlt.toDate();
         }
      }
    }
    setUpdateFormData({
      clientName: client.clientName === '-' ? '' : client.clientName,
      clientEmail: client.clientEmail === '-' ? '' : client.clientEmail,
      clientPhoneNumber: client.clientPhoneNumber === '-' ? '' : client.clientPhoneNumber,
      clientGender: client.clientGender === '-' ? '' : client.clientGender,
      // clientDOB: client.clientDOB === '-' ? '' : client.clientDOB,
      clientDOB: initialDate, // Set the Date object
    });
    setDate(client.clientDOB && client.clientDOB !== '-' ? new Date(client.clientDOB) : new Date());
    setSelectedServices(client.services || []);
    setUpdateModalVisible(true);;
  };

  const deleteServicePopUp = () => {
    setDeleteModalVisible(true);
  };

  // Handler for the DateTimePicker
  const onChangeDate = (event: DateTimePickerEvent, selectedDate?: Date) => {
    setOpen(false); // Close the picker
    if (event.type === 'set' && selectedDate) {
      const currentDate = selectedDate || date;
      setDate(currentDate);
      setUpdateFormData({ ...updateFormData, clientDOB: currentDate }); // Store the Date object
    }
  };

  return (
    <View style={styles.container}>
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6C33A3" />
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      ) : (
        <>
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backButton}>
              <Image
                source={require('../../assets/Icons/arrowleft.png')}
                style={{
                  height: responsiveHeight(4),
                  width: responsiveWidth(8),
                }}
              />
            </TouchableOpacity>
          </View>
          <View style={styles.profileHeader}>
            <View style={styles.profileInfo}>
              {/* <Image
                source={require('../../assets/Icons/profiletem.png')}
                style={styles.avatar}
              /> */}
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
              <Text style={[styles.name]} numberOfLines={2}>
                {client.clientName}
              </Text>
            </View>
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={styles.editBtn}
                onPress={toggleUpdateModal}
                disabled={isUpdating}>
                <Image
                  source={require('../../assets/Icons/commonEdit.png')}
                  style={{
                    height: 24,
                    width: 24,
                  }}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={deleteServicePopUp}
                disabled={isDeleting}>
                <Image
                  source={require('../../assets/Icons/commonDelete.png')}
                  style={{
                    height: 24,
                    width: 24,
                  }}
                />
              </TouchableOpacity>
            </View>
          </View>
          <View style={{
            paddingLeft: responsiveWidth(7),
            paddingRight: responsiveWidth(7),
            marginTop: responsiveHeight(4),
            marginBottom: responsiveHeight(3),
            paddingBottom: responsiveHeight(2),
          }}>
            <View style={{ flexDirection: 'row', marginBottom: responsiveHeight(2), alignItems: 'center' }}>
              <Text style={styles.detail}>Phone number:                 </Text>
              <Text style={styles.detaill}>{client.clientPhoneNumber}</Text>
            </View>
            <View style={{ flexDirection: 'row', marginBottom: responsiveHeight(2), alignItems: 'center' }}>
              <Text style={styles.detail}>Email:                   </Text>
              <Text style={styles.detaill}>{client.clientEmail}</Text>
            </View>
            <View style={{ flexDirection: 'row', marginBottom: responsiveHeight(2), alignItems: 'center' }}>
              <Text style={styles.detail}>Date of birth:      </Text>
              {/* <Text style={styles.detaill}>{client.clientDOB ? moment(client.clientDOB).format('DD/MM/YYYY') : '-'} */}
              <Text style={styles.detaill}>
              {client.clientDOB && client.clientDOB !== '-' 
      ? moment(client.clientDOB).isValid() 
        ? moment(client.clientDOB).format('DD/MM/YYYY')
        : client.clientDOB
      : '-'}
                
              </Text>
            </View>
            <View style={{ flexDirection: 'row', marginBottom: responsiveHeight(2), alignItems: 'center' }}>
              <Text style={styles.detail}>Gender:                </Text>
              <Text style={styles.detaill}>{client.clientGender}</Text>
            </View>
          </View>

          {/* Delete Confirmation Modal */}
          <Modal isVisible={deleteModalVisible}
            onBackdropPress={() => setDeleteModalVisible(false)}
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
                  Are you sure you want to delete this customer?
                </Text>
                <View style={styles.modalButtons}>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.cancelButton]}
                    onPress={() => setDeleteModalVisible(false)}>
                    <Text style={styles.buttonText}>No</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.deleteButton]}
                    onPress={handleDelete}
                    disabled={isDeleting}>
                    <Text style={[styles.buttonText, { color: 'white' }]}>
                      {isDeleting ? 'Deleting...' : 'Yes'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>

          {/* Update Modal */}
          <Modal isVisible={updateModalVisible}
            // transparent={true}
            animationType="slide"
            useNativeDriver={true}
            hideModalContentWhileAnimating={true}  // Add this line
            animationInTiming={300}  // Add this line
            animationOutTiming={300}
          >
            <View>
              <View style={styles.AddServiceBox}>
                <View style={styles.updateModalContainer}>
                  <Text style={styles.FormHeading}>Update Customer</Text>
                </View>
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                // contentContainerStyle={{paddingBottom: responsiveHeight(5)}}
                >
                  <View>
                    <TextInput
                      style={[styles.input,]}
                      placeholder="Customer name *"
                      placeholderTextColor={'grey'}
                      value={updateFormData.clientName}
                      onChangeText={(text) => setUpdateFormData({ ...updateFormData, clientName: text })}
                    />
                  </View>

                  <View>
                    <TextInput
                      style={[styles.input,]}
                      placeholder="Email"
                      placeholderTextColor={'grey'}
                      value={updateFormData.clientEmail}
                      onChangeText={(text) => setUpdateFormData({ ...updateFormData, clientEmail: text })}
                      keyboardType="email-address"
                    />
                  </View>

                  <View>
                    <TextInput
                      style={[styles.input,]}
                      placeholder="Phone number *"
                      placeholderTextColor={'grey'}
                      value={updateFormData.clientPhoneNumber}
                      onChangeText={(text) => setUpdateFormData({ ...updateFormData, clientPhoneNumber: text })}
                      keyboardType="numeric"
                    />
                  </View>

                  {/* <View>
                    <TextInput
                      style={[styles.input]}
                      placeholder="Date of birth"
                      placeholderTextColor={'grey'}
                      value={updateFormData.clientDOB}
                      onChangeText={(text) => setUpdateFormData({ ...updateFormData, clientDOB: text })}
                    />
                  </View> */}

                  <View>
                    <TouchableOpacity
                      onPress={() => setOpen(true)}
                      style={[
                        styles.input,
                        {
                          borderColor: 'white',
                          justifyContent: 'space-between',
                          flexDirection: 'row',
                          alignItems: 'center',
                        },
                      ]}>
                      <Text style={{ color: updateFormData.clientDOB ? 'black' : 'grey', fontSize: responsiveFontSize(1.5) }}>
                        {updateFormData.clientDOB ? moment(updateFormData.clientDOB).format('DD/MM/YYYY') : 'Date of birth'}
                      </Text>
                      <Image
                        source={require('../../assets/Icons/inputfieldCalendar.png')}
                        style={{
                          width: 15,
                          height: 15,
                          marginRight: 15,
                        }}
                      />
                    </TouchableOpacity>
                    {open && (
                      <DateTimePicker
                        value={date}
                        mode="date"
                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                        onChange={(event, selectedDate) => {
                          setOpen(false);
                          if (selectedDate) {
                            setDate(selectedDate);
                            const formattedDate = selectedDate.toISOString().split('T')[0];
                            setUpdateFormData({ ...updateFormData, clientDOB: formattedDate });
                          }
                        }}
                        maximumDate={new Date()}
                      />
                    )}
                  </View>

                  <View>
                    <Dropdown
                      style={[styles.input, { color: 'black' }]}
                      placeholderStyle={[styles.placeholderStyle, { color: 'grey' }]}
                      selectedTextStyle={[styles.selectedTextStyle, { color: 'black' }]}
                      data={genderData}
                      maxHeight={300}
                      labelField="label"
                      valueField="value"
                      placeholder="Gender"
                      value={updateFormData.clientGender}
                      onChange={item => {
                        setUpdateFormData({ ...updateFormData, clientGender: item.value });
                      }}
                      itemTextStyle={{ color: 'black', }}
                      iconStyle={{
                        tintColor: '#8A2BE2',
                        marginRight: responsiveWidth(5),
                      }}

                      //added
                      containerStyle={{
                        borderRadius: 10,
                        backgroundColor: '#FFFFFF',
                        marginTop: 2
                      }}
                      activeColor="#F4F6F8"
                      dropdownPosition="bottom"
                      renderItem={(item, selected) => (
                        <View style={{
                          padding: responsiveHeight(1.5),
                          backgroundColor: selected ? '#F4F6F8' : '#FFFFFF'
                        }}>
                          <Text style={{
                            color: selected ? '#8A2BE2' : 'black',
                            fontSize: responsiveFontSize(1.5)
                          }}>
                            {item.label}
                          </Text>
                        </View>
                      )}
                    />
                  </View>

                  <View style={styles.section}>

                    {/* <Dropdown
                      ref={dropdownRef}
                      style={[styles.inputDropdown, { marginBottom: 10 }]}
                      placeholderStyle={[styles.placeholderStyle, { color: 'black' }]}
                      selectedTextStyle={[styles.selectedTextStyle, { color: 'black' }]}
                      data={serviceList}
                      labelField="label"
                      valueField="value"
                      placeholder={selectedServices.length > 0
                        ? selectedServices.map(service => service.serviceName.charAt(0).toUpperCase() + service.serviceName.slice(1)).join(', ')
                        : "Select services"}
                      // value={selectedServices.length > 0 ? selectedServices[0].serviceId : ''}
                      value=""
                      onChange={item => {
                        if (!selectedServices.find(service => service.serviceId === item.value)) {
                          setSelectedServices([...selectedServices, {
                            serviceId: item.value,
                            serviceName: item.label,
                            serviceAmount: item.serviceAmount,
                            avgProcessingTime: item.avgProcessingTime
                          }]);
                        }
                      }}
                      search
                      searchPlaceholder="Search for a service..."
                      iconStyle={{
                        tintColor: '#8A2BE2',
                        marginRight: responsiveWidth(5),
                      }}
                    /> */}

<Dropdown
  ref={dropdownRef}
  style={[styles.inputDropdown, { marginBottom: 10 }]}
  placeholderStyle={[styles.placeholderStyle, { color: 'black' }]}
  selectedTextStyle={[styles.selectedTextStyle, { color: 'black' }]}
  data={serviceList.filter(service => 
    !selectedServices.some(selected => selected.serviceId === service.value)
  )}
  labelField="label"
  valueField="value"
  placeholder={selectedServices.length > 0
    ? selectedServices.map(service => service.serviceName.charAt(0).toUpperCase() + service.serviceName.slice(1)).join(', ')
    : "Select services"}
  value=""
  onChange={item => {
    const serviceExists = selectedServices.some(service => service.serviceId === item.value);
    if (!serviceExists) {
      setSelectedServices([...selectedServices, {
        serviceId: item.value,
        serviceName: item.label,
        serviceAmount: item.serviceAmount,
        avgProcessingTime: item.avgProcessingTime
      }]);
    }
  }}
  search
  searchPlaceholder="Search for a service..."
  iconStyle={{
    tintColor: '#8A2BE2',
    marginRight: responsiveWidth(5),
  }}
/>

                    {/* Display selected services */}
                    {selectedServices.map((service, index) => (
                      <View key={index} style={styles.serviceItem}>
                        <View style={styles.serviceDetails}>
                          <Text style={styles.serviceName}>{service.serviceName.charAt(0).toUpperCase() + service.serviceName.slice(1)}</Text>
                          <Text style={styles.serviceInfo}>₹ {service.serviceAmount} | {service.avgProcessingTime}</Text>
                        </View>
                        <TouchableOpacity
                          onPress={() => {
                            const updatedServices = selectedServices.filter((_, idx) => idx !== index);
                            setSelectedServices(updatedServices);
                          }}
                          style={styles.removeButton}>
                          <Text style={styles.removeButtonText}>✕</Text>
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>

                  <View>

                  </View>
                </ScrollView>

                {/* Action Buttons */}
                <View style={styles.btnFlex}>
                  <TouchableOpacity
                    style={[styles.CancelBtn]}
                    onPress={() => {
                      setUpdateModalVisible(false);
                      // Reset form data to original client data
                      setUpdateFormData({
                        clientName: client.clientName === '-' ? '' : client.clientName,
                        clientEmail: client.clientEmail === '-' ? '' : client.clientEmail,
                        clientPhoneNumber: client.clientPhoneNumber === '-' ? '' : client.clientPhoneNumber,
                        clientGender: client.clientGender === '-' ? '' : client.clientGender,
                        clientDOB: client.clientDOB === '-' ? '' : client.clientDOB,
                      });
                      // Reset selected services if needed
                      if (route.params.client.services) {
                        setSelectedServices(route.params.client.services);
                      }
                    }}>
                    <Text style={styles.CancelText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.CancelBtn, { backgroundColor: '#8D4BCD' }]}
                    onPress={handleUpdate}
                    disabled={isUpdating}>
                    <Text style={[styles.AddText2]}>
                      {isUpdating ? 'Updating...' : 'Update'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: responsiveWidth(100),
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    marginVertical: responsiveHeight(3),
    width: responsiveWidth(100),
  },
  backButton: {
    marginHorizontal: responsiveWidth(4)
  },
  profileHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(1),
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginLeft: responsiveWidth(5),
    marginRight: responsiveWidth(15),
  },
  avatar: {
    width: responsiveWidth(11),
    height: responsiveHeight(5),
    borderRadius: 25,
    backgroundColor: '#ddd',
    marginRight: responsiveWidth(3),
  },
  name: {
    flexWrap: 'wrap',
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    flex: 1,
    marginRight: responsiveWidth(2),
  },
  detail: {
    // fontSize: 14,
    // fontSize: responsiveFontSize(1.6),
    marginTop: 5,
    fontWeight: '500',
    color: '#000',
    flexWrap: 'wrap',
    width: '40%',
    textAlign: 'left',
    marginLeft: 'auto',
  },
  detaill: {
    // fontSize: responsiveFontSize(1.6),
    color: '#868686',
    // fontWeight: '500',
    flexWrap: 'wrap',
    width: '60%',
    textAlign: 'left',
  },
  AddServiceBox: {
    height: responsiveHeight(100),
    width: responsiveWidth(90),
    borderStyle: 'dashed',
    alignSelf: 'center',
    marginTop: responsiveHeight(35),
    borderRadius: responsiveWidth(5),
    // backgroundColor: 'yellow',
    marginVertical: responsiveHeight(-3),
    // marginBottom: responsiveHeight(4),
    backgroundColor: 'white',
    // elevation: 5,
    //           shadowColor: '#000',
  },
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
  updateModalContainer: {
    backgroundColor: '#fff',
    height: responsiveHeight(8),
    position: 'relative',
    borderRadius: responsiveWidth(5),
  },
  modalText: {
    fontSize: responsiveFontSize(1.9),
    marginBottom: 20,
    textAlign: 'center',
    color: '#000',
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
  },
  FormHeading: {
    // color: '#000' /* Black color */,
    color: '#8A2BE2',
    fontSize: responsiveFontSize(2.2),
    fontWeight: '700',
    marginLeft: responsiveWidth(7),
    marginTop: responsiveHeight(3),
    marginBottom: responsiveHeight(2),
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
    shadowOffset: { width: 0, height: 0 }, // No shadow offset on iOS
  },
  inputDropdown: {
    height: responsiveHeight(5), // Adjust as per your design
    width: responsiveWidth(80),
    borderWidth: 0, // Keeps a subtle border
    borderColor: '#e5e5e5', // Light gray for border
    borderRadius: responsiveWidth(2), // Rounded corners
    backgroundColor: '#f5f5f5', // Light gray background
    color: 'black', // Text color
    // marginTop: responsiveHeight(2),
    // marginLeft: responsiveHeight(2.5),
    paddingLeft: 25, // Adjust spacing for text
    fontSize: responsiveFontSize(1.5), // Adjust font size if required
    elevation: 0, // Remove shadow on Android
    shadowOpacity: 0, // No shadow opacity on iOS
    shadowRadius: 0, // No shadow radius on iOS
    shadowOffset: { width: 0, height: 0 }, // No shadow offset on iOS
  },
  btnFlex: {
    bottom: 0, // Keeps it at the bottom of the screen
    left: 0,
    right: 0,
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 60,
    paddingBottom: responsiveHeight(28),
    height: responsiveHeight(10),
    // backgroundColor: 'red',
    marginTop: responsiveHeight(1),
  },
  popUpButtons: {
    flex: 1,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 5,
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
  AddText2: {
    color: 'white',
    textAlign: 'center',
    fontWeight: '800',
    fontSize: responsiveFontSize(2),
    // marginTop: responsiveHeight(1.5),
    justifyContent: 'center',
    alignItems: 'center',
  },
  CancelText: {
    // color: 'rgba(141, 75, 205, 1)',
    color: '#888282',
    alignSelf: 'center',
    fontSize: responsiveFontSize(1.9),
    fontWeight: '800',
  },
  // deleteButton: {
  //   backgroundColor: '#8D4BCD',
  // },
  updateButton: {
    backgroundColor: '#6C33A3',
  },
  // buttonText: {
  //   fontSize: 16,
  //   color: '#000',
  // },
  buttonTextt: {
    fontSize: 16,
    color: '#fff',
  },
  deleteButtonText: {
    fontWeight: 'bold',
  },
  updateButtonText: {
    fontWeight: 'bold',
  },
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
  actionButtons: {
    display: 'flex',
    flexDirection: 'row',
    // backgroundColor: 'red',
    marginLeft: responsiveWidth(-20),
    gap: -5,
  },
  editBtn: {
    padding: responsiveWidth(2),
    marginRight: responsiveWidth(2),
  },
  deleteBtn: {
    padding: responsiveWidth(2),
  },
  placeholderStyle: {
    justifyContent: 'center',
    alignItems: 'center',
    fontSize: responsiveFontSize(1.5),
    color: '#999999', // Subtle gray placeholder text
  },
  selectedTextStyle: {
    fontSize: responsiveFontSize(1.6),
    color: 'black',
  },

  // New styles for the dropdown
  section: {
    marginVertical: responsiveHeight(2),
    paddingHorizontal: responsiveWidth(5),
  },
  sectionTitle: {
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
    color: '#000',
    marginBottom: responsiveHeight(1),
  },
  dropdownButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: responsiveHeight(1.5),
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    marginBottom: responsiveHeight(1),
  },
  dropdownButtonText: {
    color: 'grey',
    fontSize: responsiveFontSize(1.8),
  },
  dropdown: {
    position: 'absolute',
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    maxHeight: responsiveHeight(20),
  },
  serviceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    marginTop: responsiveHeight(0.5),
    // backgroundColor: '#F8F8F8',
    // padding: responsiveHeight(1.5),
    // borderRadius: 8,
    // marginBottom: responsiveHeight(1),
  },
  serviceDetails: {
    backgroundColor: '#f5f5f5',
    padding: responsiveHeight(1.5),
    borderRadius: 8,
    marginBottom: responsiveHeight(1),
    flex: 1,
  },
  serviceName: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '500',
    color: '#000',
  },
  serviceInfo: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
    marginTop: 4,
  },
  removeButton: {
    width: responsiveWidth(6),
    height: responsiveWidth(6),
    borderRadius: responsiveWidth(4),
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeButtonText: {
    color: '#666',
    fontSize: responsiveFontSize(1.2),
    fontWeight: '500',
  },
  dropdownFieldText: {
    color: 'grey',
    fontSize: responsiveFontSize(1.8),
    flex: 1,  // Add this
    marginRight: 8,  // Add this
    numberOfLines: 1,  // Add this
    ellipsizeMode: 'tail',  // Add this
  },
});

export default CustomerProfileScreen;

import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, TextInput, ActivityIndicator, KeyboardAvoidingView, Platform, TextStyle, ViewStyle, ImageStyle } from 'react-native';
import Modal from 'react-native-modal';
import { useNavigation, useFocusEffect, useRoute, DrawerActions, NavigationProp } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { responsiveHeight, responsiveWidth, responsiveFontSize } from 'react-native-responsive-dimensions';
import { deleteClient, updateClient, getAllClientList, getSingleClient } from '../../Store/Api';
import { showToast } from '../../utils/toast';
import { Dropdown } from 'react-native-element-dropdown';
import { ScrollView } from 'react-native-gesture-handler';
import DateTimePicker from '@react-native-community/datetimepicker';
import moment from 'moment';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Edit from 'react-native-vector-icons/Ionicons';
import Delete from 'react-native-vector-icons/MaterialCommunityIcons';
import { RouteProp } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { getAllServiceList } from '../../Store/Api';
import { RootStackParamList, DrawerParamList, Client, Service, ServiceListItem, Certificate } from '../../navigation/types';
import { DrawerNavigationProp } from '@react-navigation/drawer';

// Update the validation function
const validateCustomerName = (name: string): string => {
  if (!name.trim()) {
    return 'This field is required';
  }
  if (!/^[A-Za-z\s]*$/.test(name)) {
    return 'Customer name should only contain letters and spaces';
  }
  if (name.trim().length < 2) {
    return 'Customer name must be at least 2 characters';
  }
  if (name.trim().length > 30) {
    return 'Customer name must be 30 characters or less';
  }
  return '';
};

// Add email validation function at the top with other validation functions
const validateEmail = (email: string): string => {
  if (!email) return ''; // Empty email is allowed
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(email)) {
    return 'Please enter a valid email address';
  }
  return '';
};

// Add phone validation function at the top with other validation functions
const validatePhoneNumber = (phone: string): string => {
  if (!phone.trim()) {
    return 'This field is required';
  }
  // Remove any spaces or special characters
  const cleanPhone = phone.replace(/\D/g, '');
  // Check if it's a 10-digit number
  if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
    return 'Please enter a valid 10-digit mobile number';
  }
  return '';
};

// Update the navigation type to include drawer capabilities
type DrawerNavigationProps = DrawerNavigationProp<DrawerParamList>;

type Styles = {
  container: ViewStyle;
  headerGradient: ViewStyle;
  header: ViewStyle;
  headerTitle: TextStyle;
  backButton: ViewStyle;
  contentContainer: ViewStyle;
  profileCard: ViewStyle;
  avatarContainer: ViewStyle;
  avatar: ImageStyle;
  profileInfo: ViewStyle;
  nameContainer: ViewStyle;
  name: TextStyle;
  status: TextStyle;
  actionButtons: ViewStyle;
  actionButton: ViewStyle;
  editButton: ViewStyle;
  deleteButton: ViewStyle;
  detailsCard: ViewStyle;
  detailRow: ViewStyle;
  detailLabel: TextStyle;
  detailValue: TextStyle;
  servicesCard: ViewStyle;
  sectionTitle: TextStyle;
  serviceItem: ViewStyle;
  serviceName: TextStyle;
  serviceDetails: ViewStyle;
  servicePrice: TextStyle;
  serviceTime: TextStyle;
  serviceInfo: TextStyle;
  loadingContainer: ViewStyle;
  loadingText: TextStyle;
  modalOverlay: ViewStyle;
  modalContainer: ViewStyle;
  modalText: TextStyle;
  modalButtons: ViewStyle;
  modalButton: ViewStyle;
  buttonText: TextStyle;
  input: ViewStyle;
  inputDropdown: ViewStyle;
  placeholderStyle: TextStyle;
  selectedTextStyle: TextStyle;
  dropdownFieldText: TextStyle;
  cancelButton: ViewStyle;
  AddServiceBox: ViewStyle;
  updateModalContainer: ViewStyle;
  FormHeading: TextStyle;
  section: ViewStyle;
  removeButton: ViewStyle;
  removeButtonText: TextStyle;
  btnFlex: ViewStyle;
  CancelBtn: ViewStyle;
  CancelText: TextStyle;
  AddText2: TextStyle;
  noDataText: TextStyle;
  deleteModalContainer: ViewStyle;
  deleteModalText: TextStyle;
  deleteModalButtons: ViewStyle;
  deleteModalButton: ViewStyle;
  cancelButtonText: TextStyle;
  deleteButtonText: TextStyle;
  yesBtn: ViewStyle;
};

const CustomerProfileScreen = () => {
  const navigation = useNavigation<DrawerNavigationProps>();
  const route = useRoute<RouteProp<DrawerParamList, 'CustomerProfile'>>();
  const { client: routeClient } = route.params;
  const [client, setClient] = useState<Client>(routeClient);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [updateModalVisible, setUpdateModalVisible] = useState(false);
  const [serviceList, setServiceList] = useState<ServiceListItem[]>([]);
  const [selectedServices, setSelectedServices] = useState<Service[]>([]);
  const [isLoadingServices, setIsLoadingServices] = useState(true);
  const dropdownRef = useRef(null);

  const [date, setDate] = useState(new Date());
  const [open, setOpen] = useState(false);
  const [validationErrors, setValidationErrors] = useState({
    clientName: '',
    clientPhoneNumber: '',
    clientEmail: '',
  });

  const [updateFormData, setUpdateFormData] = useState<{
    clientName: string;
    clientEmail: string;
    clientPhoneNumber: string;
    clientGender: string;
    clientDOB: Date | null;
    services: Service[];
  }>({
    clientName: '',
    clientEmail: '',
    clientPhoneNumber: '',
    clientGender: '',
    clientDOB: null,
    services: [],
  });

  const genderData = [
    { label: 'Male', value: 'Male' },
    { label: 'Female', value: 'Female' },
    { label: 'Other', value: 'Other' },
  ];

  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [selectedServiceNames, setSelectedServiceNames] = useState<string[]>([]);

  const refreshData = async () => {
    try {
      setIsLoading(true);
      const response = await getSingleClient(client.customerId, client.salonId, client.clientId);
      if (response?.data && response.statuscode === 200) {
        // Format the date directly from YYYY-MM-DD to DD/MM/YYYY
        const formatDate = (dateStr: string): string => {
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
          status: response.data.status || 'Inactive',
          clientAddress: response.data.clientAddress || '',
          certificates: response.data.certificates || [],
        };
        Object.assign(client, updatedClient);
      }
    } catch (error) {
      console.error('Error refreshing data:', error);
      showToast({
        text1: 'Error fetching customer data',
        type: 'error',
        text1Style: { fontSize: 16 },
        position: 'bottom',
        visibilityTime: 3000,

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
        const response = await getAllServiceList(routeClient.customerId, routeClient.salonId);
        const formattedServices = response.data.map((service: any) => ({
          label: service.serviceName,
          value: service.serviceId,
          serviceAmount: service.serviceAmount,
          avgProcessingTime: service.avgProcessingTime
        }));
        setServiceList(formattedServices);

        // Pre-fill with existing services
        if (routeClient.services) {
          setSelectedServices(routeClient.services);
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
      showToast({
        text1: 'Customer deleted successfully',
        type: 'success',
        text1Style: { fontSize: 16 },
        position: 'bottom',
        visibilityTime: 3000,
      });

      // Navigate back to Dashboard which has the drawer
      navigation.reset({
        index: 0,
        routes: [
          {
            name: 'Dashboard',
            params: {
              screen: 'Customer'
            }
          }
        ]
      });

    } catch (error) {
      console.error('Error deleting customer:', error);
      showToast({
        text1: 'Failed to delete customer',
        type: 'error',
        text1Style: { fontSize: 16 },
        position: 'bottom',
        visibilityTime: 3000,
      });
    } finally {
      setIsLoading(false);
      setDeleteModalVisible(false);
    }
  };

  const handleUpdate = async () => {
    // Add name validation before proceeding
    const nameValidation = validateCustomerName(updateFormData.clientName);
    const phoneValidation = validatePhoneNumber(updateFormData.clientPhoneNumber);
    const emailValidation = validateEmail(updateFormData.clientEmail);

    const errors = {
      clientName: nameValidation,
      clientPhoneNumber: phoneValidation,
      clientEmail: emailValidation
    };

    setValidationErrors(errors);

    if (nameValidation || phoneValidation || emailValidation) {
      return;
    }

    try {
      setIsUpdating(true);

      // Get the list of services that were removed
      const removedServices = client.services
        .filter(clientService =>
          !updateFormData.services.some(selectedService => selectedService.serviceId === clientService.serviceId)
        )
        .map(service => service.serviceId);

      // Get the list of services that were added
      const addedServices = updateFormData.services
        .filter(selectedService =>
          !client.services.some(clientService => clientService.serviceId === selectedService.serviceId)
        )
        .map(service => service.serviceId);

      // Format the date properly for the API
      const formattedDOB = updateFormData.clientDOB instanceof Date
        ? moment(updateFormData.clientDOB).format('YYYY-MM-DD')
        : '';

      const updateData = {
        customerId: client.customerId,
        salonId: client.salonId,
        clientId: client.clientId,
        clientName: updateFormData.clientName.trim(),
        clientPhoneNumber: updateFormData.clientPhoneNumber.replace(/\D/g, ''), // Clean phone number before sending
        clientEmail: updateFormData.clientEmail,
        clientGender: updateFormData.clientGender,
        clientDOB: formattedDOB,
        serviceIdToRemove: removedServices.join(','),
        services: addedServices, // Send only the newly added services
        clientStatus: client.clientStatus,
        status: client.status,
      };

      console.log('Update Data:', updateData); // For debugging

      const response = await updateClient(updateData);

      if (response?.data?.statuscode === 200) {
        setUpdateModalVisible(false);
        await refreshData();
        showToast({
          text1: 'Customer updated successfully',
          type: 'success',
          text1Style: { fontSize: 16 },
          position: 'bottom',
          visibilityTime: 3000,

        });
      } else {
        throw new Error(response?.data?.message || 'Update failed');
      }
    } catch (error) {
      console.error('Update error:', error);
      showToast({
        text1: 'Error updating customer',
        type: 'error',
        text1Style: { fontSize: 16 },
        position: 'bottom',
        visibilityTime: 3000,

      });
    } finally {
      setIsUpdating(false);
    }
  };

  // Update the service selection handler
  const handleServiceSelection = (item: any) => {
    if (item.value === "no-services") return;

    const isSelected = selectedServices.some(s => s.serviceId === item.value);

    if (isSelected) {
      // Remove service
      const newServices = selectedServices.filter(s => s.serviceId !== item.value);
      setSelectedServices(newServices);
      setUpdateFormData(prev => ({
        ...prev,
        services: newServices
      }));
    } else {
      // Add service
      const newService = {
        serviceId: item.value,
        serviceName: item.label,
        serviceAmount: item.serviceAmount,
        avgProcessingTime: item.avgProcessingTime
      };
      const newServices = [...selectedServices, newService];
      setSelectedServices(newServices);
      setUpdateFormData(prev => ({
        ...prev,
        services: newServices
      }));
    }
  };

  const toggleUpdateModal = () => {
    let initialDate: Date | null = null;
    if (client.clientDOB && client.clientDOB !== '-') {
      // Try parsing the date in different formats
      const parsedDate = moment(client.clientDOB, ['YYYY-MM-DD', 'DD/MM/YYYY']);
      if (parsedDate.isValid()) {
        initialDate = parsedDate.toDate();
      }
    }

    // Initialize services with single state
    const initialServices = client.services || [];
    const uniqueServices = Array.from(new Map(initialServices.map(s => [s.serviceId, s])).values());
    setSelectedServices(uniqueServices);

    setUpdateFormData({
      clientName: client.clientName === '-' ? '' : client.clientName,
      clientEmail: client.clientEmail === '-' ? '' : client.clientEmail,
      clientPhoneNumber: client.clientPhoneNumber === '-' ? '' : client.clientPhoneNumber,
      clientGender: client.clientGender === '-' ? '' : client.clientGender,
      clientDOB: initialDate || null,
      services: uniqueServices,
    });
    setDate(initialDate || new Date()); // Keep a default date for the picker but don't show it
    setUpdateModalVisible(true);
  };

  const deleteServicePopUp = () => {
    setDeleteModalVisible(true);
  };

  // Handler for the DateTimePicker
  const onChangeDate = (event: any, selectedDate?: Date) => {
    setOpen(false);
    if (event.type === 'set' && selectedDate) {
      setDate(selectedDate);
      setUpdateFormData(prev => ({
        ...prev,
        clientDOB: selectedDate
      }));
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
          <LinearGradient
            colors={['#273186', '#E194D3']}
            start={{ x: 0.1, y: 0.1 }}
            end={{ x: 1, y: 0.5 }}
            style={{
              borderBottomLeftRadius: 24,
              borderBottomRightRadius: 24,
              paddingTop: Platform.OS === 'ios' ? 48 : 28,
              paddingBottom: 24,
              paddingHorizontal: 0,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18 }}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={{
                padding: responsiveWidth(2),
              }}>
                <Image
                  source={require('../../assets/Icons/arrowleft.png')}
                  // style={{
                  //   height: responsiveHeight(4.2),
                  //   width: responsiveWidth(9),

                  // }}
                  style={{ width: 28, height: 28 }}
                />
              </TouchableOpacity>
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 21, marginLeft: 18 }}>Customer Profile</Text>
            </View>
          </LinearGradient>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ padding: 16 }}
          >
            <View style={{
              backgroundColor: '#fff',
              borderRadius: 18,
              marginHorizontal: 12,
              marginTop: 38,
              padding: 22,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.08,
              shadowRadius: 8,
              elevation: 5,
            }}>
              {/* Avatar, Name, Subtitle */}
              <View style={{ alignItems: 'center', marginBottom: 12 }}>
                <View style={{ width: 90, height: 90, borderRadius: 45, backgroundColor: '#F5F5F5', justifyContent: 'center', alignItems: 'center', marginBottom: 8 }}>
                  {/* <Image source={require('../../assets/Icons/user.png')} style={{ width: 70, height: 70, resizeMode: 'contain' }} /> */}
                  <Image
                    source={
                      client.clientGender === 'Male'
                        ? require('../../assets/Icons/maleAvatar.png')
                        : client.clientGender === 'Female'
                          ? require('../../assets/Icons/femaleAvatar.png')
                          : require('../../assets/Icons/userAvatar.png')
                    }
                    style={{ width: 70, height: 70, resizeMode: 'contain' }}
                  />
                </View>

                <Text style={{ fontSize: 20, fontWeight: '700', color: '#222', marginBottom: 2 }}>
                  {/* {client.clientName.charAt(0).toUpperCase() + client.clientName.slice(1) || 'N/A'} */}
                  {client.clientName}
                </Text>
                <Text style={{ fontSize: 15, color: '#888', marginBottom: 8 }}>
                  {/* {client.clientStatus.charAt(0)
                  .toUpperCase() + client.clientStatus.slice(1) || '-'} */}
                  {client.clientStatus}
                </Text>
              </View>

              {/* Personal Information */}
              <Text style={{ fontWeight: '700', fontSize: 16, marginBottom: 10, color: '#222' }}>Personal Information</Text>
              <View style={{ marginBottom: 12 }}>
                <View style={{ flexDirection: 'row', marginBottom: 6 }}>
                  <Text style={{ flex: 1, color: '#888', fontSize: 15 }}>Email</Text>
                  <Text style={{ flex: 1, color: '#222', fontSize: 15, textAlign: 'right' }}>{client.clientEmail || 'N/A'}</Text>
                </View>
                <View style={{ flexDirection: 'row', marginBottom: 6 }}>
                  <Text style={{ flex: 1, color: '#888', fontSize: 15 }}>Phone</Text>
                  <Text style={{ flex: 1, color: '#222', fontSize: 15, textAlign: 'right' }}>{client.clientPhoneNumber || 'N/A'}</Text>
                </View>
                <View style={{ flexDirection: 'row', marginBottom: 6 }}>
                  <Text style={{ flex: 1, color: '#888', fontSize: 15 }}>Gender</Text>
                  <Text style={{ flex: 1, color: '#222', fontSize: 15, textAlign: 'right' }}>{client.clientGender || 'N/A'}</Text>
                </View>
                <View style={{ flexDirection: 'row', marginBottom: 6 }}>
                  <Text style={{ flex: 1, color: '#888', fontSize: 15 }}>Date of Birth</Text>
                  <Text style={{ flex: 1, color: '#222', fontSize: 15, textAlign: 'right' }}>
                    {client.clientDOB && client.clientDOB !== '-'
                      ? moment(client.clientDOB, 'YYYY-MM-DD').format('DD/MM/YYYY')
                      : '-'}
                  </Text>
                </View>
                {/* <View style={{ flexDirection: 'row', marginBottom: 6 }}>
                  <Text style={{ flex: 1, color: '#888', fontSize: 15 }}>Joining Date</Text>
                  <Text style={{ flex: 1, color: '#222', fontSize: 15, textAlign: 'right' }}>{client.dateCreated || 'N/A'}</Text>
                </View> */}
              </View>

              {/* Skills */}

              <View style={{ minHeight: 20, marginBottom: 12 }} />

              {/* Certificates */}

              <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 18 }}>
                {client.certificates && client.certificates.length > 0 ? (
                  client.certificates.map((cert: Certificate) => (
                    <View
                      key={`cert-${cert.certificateId || cert.certificateName}`}
                      style={{
                        backgroundColor: '#F8F8F8',
                        borderRadius: 10,
                        padding: 10,
                        flexDirection: 'row',
                        alignItems: 'center',
                        minWidth: 120,
                        marginLeft: 8
                      }}
                    >
                      <Image
                        source={require('../../assets/Icons/certificate.png')}
                        style={{ width: 24, height: 24, marginRight: 8 }}
                      />
                      <Text style={{ color: '#333', fontSize: 13 }}>{cert.certificateName}</Text>
                    </View>
                  ))
                ) : null}
              </View>

              {/* Action Buttons */}
              <TouchableOpacity style={{ borderRadius: 10, overflow: 'hidden', marginBottom: 14 }} onPress={toggleUpdateModal}>
                <LinearGradient colors={['#273186', '#E194D3']} start={{ x: 0.1, y: 0.1 }} end={{ x: 1, y: 0.5 }} style={{ paddingVertical: 14, alignItems: 'center' }}>
                  <Text style={{ color: '#fff', fontWeight: '700', fontSize: 17 }}>Edit Profile</Text>
                </LinearGradient>
              </TouchableOpacity>
              <TouchableOpacity style={{ borderRadius: 10, borderWidth: 1.5, borderColor: '#FF4444', paddingVertical: 14, alignItems: 'center' }} onPress={deleteServicePopUp}>
                <Text style={{ color: '#FF4444', fontWeight: '700', fontSize: 17 }}>Delete Customer</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>

          {/* Update Modal */}
          <Modal
            isVisible={updateModalVisible}
            animationIn="slideInUp"
            animationOut="slideOutDown"
            onBackdropPress={() => setUpdateModalVisible(false)}
            useNativeDriver={true}
            hideModalContentWhileAnimating={true}
            animationInTiming={300}
            animationOutTiming={300}
            backdropOpacity={0.3}
            style={{
              margin: 0,
              marginHorizontal: responsiveWidth(2),
              justifyContent: 'flex-end',
              // marginBottom: Platform.OS === 'ios' ? 0 : 20
            }}
            avoidKeyboard={true}
            propagateSwipe={true}
          >
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              style={{ flex: 1, justifyContent: 'flex-end' }}
              keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}
            >
              <View style={{
                maxHeight: '80%',
                backgroundColor: 'transparent',
                borderTopLeftRadius: responsiveWidth(5),
                borderTopRightRadius: responsiveWidth(5),
                width: '100%',
              }}>
                {/* Gradient Header */}
                <LinearGradient
                  colors={['#273186', '#E194D3']}
                  start={{ x: 0.1, y: 0.1 }}
                  end={{ x: 1, y: 0.5 }}
                  style={{
                    borderTopLeftRadius: responsiveWidth(5),
                    borderTopRightRadius: responsiveWidth(5),
                    paddingVertical: responsiveHeight(2),
                    alignItems: 'center',
                  }}
                >
                  <Text style={{
                    color: '#fff',
                    fontSize: responsiveFontSize(2.5),
                    fontWeight: '700',
                  }}>Update Customer</Text>
                </LinearGradient>

                {/* White Box */}
                <View style={{
                  backgroundColor: '#fff',
                  borderBottomLeftRadius: responsiveWidth(5),
                  borderBottomRightRadius: responsiveWidth(5),
                  shadowColor: '#000',
                  shadowOpacity: 0.08,
                  shadowRadius: 8,
                  elevation: 5,
                }}>
                  <ScrollView
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={{
                      paddingHorizontal: responsiveWidth(5),
                      paddingBottom: responsiveHeight(4),
                      paddingTop: responsiveHeight(2),
                    }}
                  >
                    <TextInput
                      style={[
                        {
                          backgroundColor: '#f5f5f5',
                          borderRadius: responsiveWidth(3),
                          paddingHorizontal: responsiveWidth(4),
                          height: responsiveHeight(6),
                          marginBottom: responsiveHeight(1),
                          fontSize: responsiveFontSize(1.8),
                          borderWidth: 1,
                          color: '#222',
                        },
                        validationErrors.clientName ? { borderColor: 'red' } : { borderColor: '#f5f5f5' }
                      ]}
                      placeholder="Customer name *"
                      placeholderTextColor={'#888'}
                      value={updateFormData.clientName}
                      onChangeText={(text) => {
                        // Remove any non-alphabetic characters immediately
                        const filteredText = text.replace(/[^A-Za-z\s]/g, '');

                        // If the filtered text is different from input, show feedback
                        if (filteredText !== text) {
                          showToast({
                            text1: 'Only letters and spaces allowed',
                            type: 'info',
                            position: 'bottom',
                            visibilityTime: 3000,

                          });
                        }

                        // Process the text: capitalize first letter and limit length
                        const processedText = filteredText.length > 0
                          ? filteredText.charAt(0).toUpperCase() + filteredText.slice(1).slice(0, 29)
                          : filteredText;

                        // Update form data
                        setUpdateFormData(prev => ({
                          ...prev,
                          clientName: processedText
                        }));

                        // Validate
                        const error = validateCustomerName(processedText);
                        setValidationErrors(prev => ({
                          ...prev,
                          clientName: error
                        }));
                      }}
                      maxLength={30}
                    />
                    {validationErrors.clientName && (
                      <Text style={{
                        color: 'red',
                        fontSize: responsiveFontSize(1.4),
                        marginBottom: responsiveHeight(2),
                        marginLeft: responsiveWidth(2)
                      }}>
                        {validationErrors.clientName}
                      </Text>
                    )}

                    <TextInput
                      style={{
                        backgroundColor: '#f5f5f5',
                        borderRadius: responsiveWidth(3),
                        paddingHorizontal: responsiveWidth(4),
                        height: responsiveHeight(6),
                        marginBottom: validationErrors.clientEmail ? responsiveHeight(1) : responsiveHeight(2),
                        fontSize: responsiveFontSize(1.8),
                        borderWidth: 0,
                        color: '#222',
                        borderColor: validationErrors.clientEmail ? 'red' : '#f5f5f5',
                      }}
                      placeholder="Email"
                      placeholderTextColor={'#888'}
                      value={updateFormData.clientEmail}
                      onChangeText={(text) => {
                        setUpdateFormData(prev => ({ ...prev, clientEmail: text }));
                        const error = validateEmail(text);
                        setValidationErrors(prev => ({
                          ...prev,
                          clientEmail: error
                        }));
                      }}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                    {validationErrors.clientEmail ? (
                      <Text style={{
                        color: 'red',
                        fontSize: responsiveFontSize(1.4),
                        marginBottom: responsiveHeight(2),
                        marginLeft: responsiveWidth(2)
                      }}>
                        {validationErrors.clientEmail}
                      </Text>
                    ) : null}

                    <TextInput
                      style={{
                        backgroundColor: '#f5f5f5',
                        borderRadius: responsiveWidth(3),
                        paddingHorizontal: responsiveWidth(4),
                        height: responsiveHeight(6),
                        marginBottom: validationErrors.clientPhoneNumber ? responsiveHeight(1) : responsiveHeight(2),
                        fontSize: responsiveFontSize(1.8),
                        borderWidth: 0,
                        color: '#222',
                        borderColor: validationErrors.clientPhoneNumber ? 'red' : '#f5f5f5',
                      }}
                      placeholder="Phone number *"
                      placeholderTextColor={'#888'}
                      value={updateFormData.clientPhoneNumber}
                      onChangeText={(text) => {
                        // Only allow numbers and limit to 10 digits
                        const numericValue = text.replace(/\D/g, '').slice(0, 10);
                        setUpdateFormData(prev => ({ ...prev, clientPhoneNumber: numericValue }));
                        const error = validatePhoneNumber(numericValue);
                        setValidationErrors(prev => ({
                          ...prev,
                          clientPhoneNumber: error
                        }));
                      }}
                      keyboardType="numeric"
                      maxLength={10}
                    />
                    {validationErrors.clientPhoneNumber ? (
                      <Text style={{
                        color: 'red',
                        fontSize: responsiveFontSize(1.4),
                        marginBottom: responsiveHeight(2),
                        marginLeft: responsiveWidth(2)
                      }}>
                        {validationErrors.clientPhoneNumber}
                      </Text>
                    ) : null}

                    <TouchableOpacity
                      onPress={() => setOpen(true)}
                      style={{
                        backgroundColor: '#f5f5f5',
                        borderRadius: responsiveWidth(3),
                        paddingHorizontal: responsiveWidth(4),
                        height: responsiveHeight(6),
                        marginBottom: responsiveHeight(2),
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                      }}>
                      <Text style={{
                        color: updateFormData.clientDOB ? '#222' : '#888',
                        fontSize: responsiveFontSize(1.8)
                      }}>
                        {updateFormData.clientDOB instanceof Date
                          ? moment(updateFormData.clientDOB).format('DD/MM/YYYY')
                          : 'Date of birth'}
                      </Text>
                      <Image
                        source={require('../../assets/Icons/inputfieldCalendar.png')}
                        style={{ width: 20, height: 20, opacity: 0.5 }}
                      />
                    </TouchableOpacity>

                    {open && (
                      <DateTimePicker
                        value={date}
                        mode="date"
                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                        onChange={onChangeDate}
                        maximumDate={new Date()}
                      />
                    )}

                    <View style={{ marginBottom: responsiveHeight(2) }}>

                      <Dropdown
                        style={{
                          backgroundColor: '#f5f5f5',
                          borderRadius: responsiveWidth(3),
                          paddingHorizontal: responsiveWidth(4),
                          height: responsiveHeight(6),
                          marginBottom: responsiveHeight(2),
                          borderWidth: 0,
                        }}
                        itemTextStyle={{ color: '#222', fontSize: responsiveFontSize(1.8) }}
                        placeholderStyle={[
                          { fontSize: responsiveFontSize(1.8), marginLeft: 0 },
                          { color: selectedServices.length > 0 ? '#222' : '#888' }
                        ]}
                        selectedTextStyle={{ color: '#222', fontSize: responsiveFontSize(1.8), marginLeft: 0 }}
                        data={serviceList.length > 0 ? serviceList.map((item, index) => ({
                          ...item,
                          key: `service-${item.value}-${index}` // Add unique key to each item
                        })) : [{ label: "No services found", value: "no-services", disabled: true, key: 'no-services' }]}
                        maxHeight={200}
                        labelField="label"
                        valueField="value"
                        placeholder={selectedServices.length > 0
                          ? selectedServices.map(s => s.serviceName).join(', ')
                          : "Select services"}
                        value={selectedServices.map(s => s.serviceId)}
                        onChange={handleServiceSelection}
                        renderItem={(item: any, selected?: boolean) => {
                          const isSelected = selectedServices.some(s => s.serviceId === item.value);
                          return (
                            <View
                              key={`dropdown-item-${item.value}`}
                              style={{
                                padding: 16,
                                backgroundColor: isSelected ? '#F4F6F8' : '#FFFFFF',
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'space-between'
                              }}
                            >
                              <Text style={{
                                color: isSelected ? '#8A2BE2' : '#222',
                                fontSize: responsiveFontSize(1.8),
                              }}>
                                {item.label}
                              </Text>
                              {isSelected && (
                                <Icon name="check" size={20} color="#8A2BE2" />
                              )}
                            </View>
                          );
                        }}
                      />
                      {selectedServices.length > 0 && (
                        <View style={{
                          flexDirection: 'row',
                          flexWrap: 'wrap',
                          marginTop: responsiveHeight(1),
                          gap: responsiveWidth(2)
                        }}>
                          {selectedServices.map((service) => (
                            <View
                              key={`selected-service-${service.serviceId}`}
                              style={{
                                backgroundColor: '#F4F6F8',
                                paddingHorizontal: responsiveWidth(3),
                                paddingVertical: responsiveHeight(0.5),
                                borderRadius: responsiveWidth(2),
                                flexDirection: 'row',
                                alignItems: 'center',
                                gap: responsiveWidth(1)
                              }}
                            >
                              <Text style={{
                                color: '#8A2BE2',
                                fontSize: responsiveFontSize(1.6)
                              }}>
                                {service.serviceName}
                              </Text>
                              <TouchableOpacity
                                onPress={() => {
                                  const newServices = selectedServices.filter(s => s.serviceId !== service.serviceId);
                                  setSelectedServices(newServices);
                                  setUpdateFormData(prev => ({
                                    ...prev,
                                    services: newServices
                                  }));
                                }}
                              >
                                <Icon name="close" size={16} color="#8A2BE2" />
                              </TouchableOpacity>
                            </View>
                          ))}
                        </View>
                      )}
                    </View>

                    <Dropdown
                      style={{
                        backgroundColor: '#f5f5f5',
                        borderRadius: responsiveWidth(3),
                        paddingHorizontal: responsiveWidth(4),
                        height: responsiveHeight(6),
                        marginBottom: responsiveHeight(2),
                        borderWidth: 0,
                      }}
                      itemTextStyle={{ color: '#222', fontSize: responsiveFontSize(1.8) }}
                      placeholderStyle={{ color: '#888', fontSize: responsiveFontSize(1.8) }}
                      selectedTextStyle={{ color: '#222', fontSize: responsiveFontSize(1.8) }}
                      data={genderData.map((item, index) => ({
                        ...item,
                        key: `gender-${item.value}-${index}` // Add unique key to each item
                      }))}
                      maxHeight={300}
                      labelField="label"
                      valueField="value"
                      placeholder="Select gender"
                      value={updateFormData.clientGender}
                      onChange={item => {
                        setUpdateFormData({ ...updateFormData, clientGender: item.value });
                      }}
                      iconStyle={{ tintColor: '#6643b5' }}
                      containerStyle={{
                        borderRadius: responsiveWidth(3),
                        backgroundColor: '#FFFFFF',
                        marginTop: 2
                      }}
                      activeColor="#F4F6F8"
                      dropdownPosition="bottom"
                      renderItem={(item: any, selected?: boolean) => (
                        <View
                          key={`gender-item-${item.value}`}
                          style={{
                            padding: 16,
                            backgroundColor: selected ? '#F4F6F8' : '#FFFFFF',
                          }}
                        >
                          <Text style={{
                            color: selected ? '#8A2BE2' : '#222',
                            fontSize: responsiveFontSize(1.8),
                          }}>
                            {item.label}
                          </Text>
                        </View>
                      )}
                    />
                  </ScrollView>

                  {/* Buttons Row */}
                  <View style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingHorizontal: responsiveWidth(5),
                    paddingBottom: responsiveHeight(2),
                    marginTop: 0,
                  }}>
                    <TouchableOpacity
                      style={{
                        backgroundColor: '#fff',
                        borderRadius: responsiveWidth(2),
                        borderWidth: 1,
                        borderColor: '#E8E7E7',
                        flex: 1,
                        marginRight: responsiveWidth(2),
                        height: responsiveHeight(6),
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}
                      onPress={() => setUpdateModalVisible(false)}
                    >
                      <Text style={{ color: '#888282', fontWeight: '700', fontSize: responsiveFontSize(2) }}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={{ flex: 1, height: responsiveHeight(6) }}
                      onPress={handleUpdate}
                      disabled={isUpdating}
                    >
                      <LinearGradient
                        colors={['#273186', '#E194D3']}
                        start={{ x: 0.1, y: 0.1 }}
                        end={{ x: 1, y: 0.5 }}
                        style={{
                          borderRadius: responsiveWidth(2),
                          height: responsiveHeight(6),
                          justifyContent: 'center',
                          alignItems: 'center',
                        }}
                      >
                        <Text style={{ color: '#fff', fontWeight: '700', fontSize: responsiveFontSize(2) }}>
                          {isUpdating ? 'Updating...' : 'Update'}
                        </Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </KeyboardAvoidingView>
          </Modal>

          {/* Delete Confirmation Modal */}
          <Modal
            isVisible={deleteModalVisible}
            useNativeDriver={true}
            hideModalContentWhileAnimating={true}
            onBackdropPress={() => setDeleteModalVisible(false)}
          >
            <View style={styles.deleteModalContainer}>
              <Text style={styles.deleteModalText}>
                Are you sure you want to delete this customer?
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
                    setDeleteModalVisible(false);
                    setIsLoading(true);
                    handleDelete();
                  }}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <ActivityIndicator size="small" color="white" />
                  ) : (
                    <Text style={styles.deleteButtonText}>Delete</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create<Styles>({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  headerGradient: {
    paddingTop: Platform.OS === 'ios' ? responsiveHeight(5) : responsiveHeight(2),
    paddingBottom: responsiveHeight(2),
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(5),
  },
  headerTitle: {
    color: '#fff',
    fontSize: responsiveFontSize(2.5),
    fontWeight: '600',
    marginLeft: responsiveWidth(5),
  },
  backButton: {
    padding: 5,
  },
  contentContainer: {
    paddingHorizontal: responsiveWidth(4),
    paddingBottom: responsiveHeight(4),
  },
  profileCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    marginTop: responsiveHeight(2),
    padding: responsiveWidth(4),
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
    alignItems: 'center',
    marginBottom: responsiveHeight(3),
  },
  avatarContainer: {
    width: responsiveWidth(25),
    height: responsiveWidth(25),
    borderRadius: responsiveWidth(12.5),
    backgroundColor: '#F4F6F8',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: responsiveHeight(1),
  },
  avatar: {
    width: responsiveWidth(15),
    height: responsiveWidth(15),
  },
  nameContainer: {
    alignItems: 'center',
  },
  name: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: '600',
    color: '#333',
  },
  status: {
    fontSize: responsiveFontSize(1.8),
    color: '#666',
    marginTop: 5,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: responsiveWidth(4),
    marginTop: responsiveHeight(2),
  },
  actionButton: {
    width: responsiveWidth(10),
    height: responsiveWidth(10),
    borderRadius: responsiveWidth(5),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F4F6F8',
  },
  editButton: {
    backgroundColor: '#F4F6F8',
  },
  deleteButton: {
    backgroundColor: '#F4F6F8',
  },
  detailsCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: responsiveWidth(4),
    marginTop: responsiveHeight(2),
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: responsiveHeight(1.5),
    borderBottomWidth: 1,
    borderBottomColor: '#F4F6F8',
  },
  detailLabel: {
    flex: 1,
    fontSize: responsiveFontSize(1.8),
    color: '#666',
    marginLeft: responsiveWidth(3),
  },
  detailValue: {
    flex: 2,
    fontSize: responsiveFontSize(1.8),
    color: '#333',
    textAlign: 'right',
  },
  servicesCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: responsiveWidth(4),
    marginTop: responsiveHeight(2),
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
    color: '#333',
    marginBottom: responsiveHeight(2),
  },
  serviceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: responsiveHeight(1.5),
    borderBottomWidth: 1,
    borderBottomColor: '#F4F6F8',
  },
  serviceName: {
    flex: 1,
    fontSize: responsiveFontSize(1.8),
    color: '#333',
  },
  serviceDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: responsiveWidth(4),
  },
  servicePrice: {
    fontSize: responsiveFontSize(1.8),
    color: '#8D4BCD',
    fontWeight: '600',
  },
  serviceTime: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  loadingText: {
    marginTop: responsiveHeight(1),
    fontSize: responsiveFontSize(1.8),
    color: '#6C33A3',
  },
  modalOverlay: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: 'white',
    padding: responsiveWidth(5),
    borderRadius: 15,
    width: responsiveWidth(80),
  },
  modalText: {
    fontSize: responsiveFontSize(1.9),
    marginBottom: responsiveHeight(2),
    textAlign: 'center',
    color: '#333',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: responsiveHeight(2),
  },
  modalButton: {
    paddingVertical: responsiveHeight(1.5),
    paddingHorizontal: responsiveWidth(8),
    borderRadius: 8,
    minWidth: responsiveWidth(25),
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  buttonText: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '500',
    textAlign: 'center',
  },
  AddServiceBox: {
    height: responsiveHeight(100),
    width: responsiveWidth(90),
    borderStyle: 'dashed',
    alignSelf: 'center',
    marginTop: responsiveHeight(35),
    borderRadius: responsiveWidth(5),
    marginVertical: responsiveHeight(-3),
    backgroundColor: 'white',
  },
  updateModalContainer: {
    backgroundColor: '#fff',
    height: responsiveHeight(8),
    position: 'relative',
    borderRadius: responsiveWidth(5),
  },
  FormHeading: {
    color: '#8A2BE2',
    fontSize: responsiveFontSize(2.2),
    fontWeight: '700',
    marginLeft: responsiveWidth(7),
    marginTop: responsiveHeight(3),
    marginBottom: responsiveHeight(2),
  },
  input: {
    height: responsiveHeight(5),
    width: responsiveWidth(80),
    borderWidth: 0,
    borderColor: '#e5e5e5',
    borderRadius: responsiveWidth(2),
    backgroundColor: '#f5f5f5',
    marginTop: responsiveHeight(2),
    marginLeft: responsiveHeight(2.5),
    paddingLeft: 25,
    elevation: 0,
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
  },
  inputDropdown: {
    height: responsiveHeight(5),
    width: responsiveWidth(80),
    borderWidth: 0,
    borderColor: '#e5e5e5',
    borderRadius: responsiveWidth(2),
    backgroundColor: '#f5f5f5',
    paddingLeft: 25,
    elevation: 0,
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
  },
  btnFlex: {
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 60,
    paddingBottom: responsiveHeight(28),
    height: responsiveHeight(10),
    marginTop: responsiveHeight(1),
  },
  CancelBtn: {
    height: responsiveHeight(6),
    width: responsiveWidth(30),
    backgroundColor: '#ffffff',
    marginTop: responsiveHeight(1),
    borderRadius: responsiveWidth(3),
    justifyContent: 'center',
    borderColor: '#E8E7E7',
    elevation: 2,
  },
  deleteModalContainer: {
    backgroundColor: '#fff',
    borderRadius: responsiveWidth(4),
    padding: responsiveWidth(6),
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteModalText: {
    fontSize: responsiveFontSize(2),
    color: '#2D2D2D',
    textAlign: 'center',
    marginBottom: responsiveHeight(3),
    fontWeight: '600',
  },
  deleteModalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: responsiveHeight(2),
  },
  deleteModalButton: {
    flex: 1,
    height: responsiveHeight(5.5),
    borderRadius: responsiveWidth(2),
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: responsiveWidth(1.5),
  },
  cancelButtonText: {
    color: '#888282',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '700',
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '700',
  },
  yesBtn: {
    backgroundColor: '#E194D3',
  },
  CancelText: {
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
    justifyContent: 'center',
    alignItems: 'center',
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
  placeholderStyle: {
    justifyContent: 'center',
    alignItems: 'center',
    fontSize: responsiveFontSize(1.5),
    color: '#999999',
  },
  selectedTextStyle: {
    fontSize: responsiveFontSize(1.6),
    color: '#000000',
  },
  section: {
    marginVertical: responsiveHeight(2),
    paddingHorizontal: responsiveWidth(5),
  },
  serviceInfo: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
    marginTop: 4,
  },
  noDataText: {
    fontSize: responsiveFontSize(1.8),
    color: '#666',
    textAlign: 'center',
    marginTop: responsiveHeight(2),
  },
  dropdownFieldText: {
    color: '#000',
    fontSize: responsiveFontSize(1.5),
  },
});

export default CustomerProfileScreen;
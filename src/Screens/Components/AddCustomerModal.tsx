import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Image,
  Platform,
  Modal,
} from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import DateTimePicker from '@react-native-community/datetimepicker';
import LinearGradient from 'react-native-linear-gradient';
import * as yup from 'yup';
import moment from 'moment';
import { responsiveHeight, responsiveWidth, responsiveFontSize } from 'react-native-responsive-dimensions';

const data = [
  { label: 'Male', value: 'Male' },
  { label: 'Female', value: 'Female' },
  { label: 'Other', value: 'Other' },
];

const clientFormSchema = yup.object().shape({
  clientName: yup
    .string()
    .matches(
      /^[A-Za-z]+(\s*[A-Za-z]*)*$/,
      'Only alphabet characters are allowed with space between names',
    )
    .max(100, 'Customer name must be 100 characters')
    .nullable()
    .transform((curr, orig) => (orig === '' ? null : curr)),
  clientEmail: yup
    .string()
    .matches(
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      'Please enter a valid email address'
    )
    .nullable()
    .transform((curr, orig) => (orig === '' ? null : curr)),
  clientPhoneNumber: yup
    .string()
    .matches(
      /^[0-9]{10}$/,
      'Contact number must be 10 digits',
    )
    .required('Phone number is required'),
});

interface AddCustomerModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (formData: any) => Promise<void>;
  customerId: string | null;
  salonId: string | null;
  prefilledData?: {
    clientName?: string;
    clientPhoneNumber?: string;
  }; // Added prefilled data prop
}

const AddCustomerModal: React.FC<AddCustomerModalProps> = ({
  visible,
  onClose,
  onSubmit,
  customerId,
  salonId,
  prefilledData, // New prop
}) => {
  const [client, setClient] = useState({
    customerId: customerId ?? '',
    salonId: salonId ?? '',
    clientName: '',
    clientPhoneNumber: '',
    clientDateofBirth: '',
    clientEmail: '',
    clientGender: '',
  });

  const [validationErrors, setValidationErrors] = useState({
    customerId: '',
    salonId: '',
    clientName: '',
    clientPhoneNumber: '',
    clientDateofBirth: '',
    clientEmail: '',
    clientGender: '',
  });

  const [date, setDate] = useState(new Date());
  const [open, setOpen] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  // Effect to handle prefilled data when modal opens
  useEffect(() => {
    if (visible) {
      setClient(prev => ({
        ...prev,
        customerId: customerId ?? '',
        salonId: salonId ?? '',
        clientName: prefilledData?.clientName || '',
        clientPhoneNumber: prefilledData?.clientPhoneNumber || '',
        clientDateofBirth: '',
        clientEmail: '',
        clientGender: '',
      }));
      
      // Clear validation errors when modal opens
      setValidationErrors({
        customerId: '',
        salonId: '',
        clientName: '',
        clientPhoneNumber: '',
        clientDateofBirth: '',
        clientEmail: '',
        clientGender: '',
      });
      
      setDate(new Date());
    }
  }, [visible, prefilledData, customerId, salonId]);

  const resetForm = () => {
    setClient({
      customerId: customerId ?? '',
      salonId: salonId ?? '',
      clientName: '',
      clientEmail: '',
      clientPhoneNumber: '',
      clientDateofBirth: '',
      clientGender: '',
    });
    setValidationErrors({
      customerId: '',
      salonId: '',
      clientName: '',
      clientPhoneNumber: '',
      clientDateofBirth: '',
      clientEmail: '',
      clientGender: '',
    });
    setDate(new Date());
  };

  const handleInputChange = (key: string, value: string) => {
    if (key === 'clientEmail') {
      value = value.toLowerCase();
      if (value && value.trim()) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
          setValidationErrors(prev => ({
            ...prev,
            clientEmail: 'Please enter a valid email address'
          }));
        } else {
          setValidationErrors(prev => ({
            ...prev,
            clientEmail: ''
          }));
        }
      } else {
        setValidationErrors(prev => ({
          ...prev,
          clientEmail: ''
        }));
      }
    }
    
    if (key === 'clientGender') {
      setClient({ ...client, [key]: value });
    } else {
      setClient({ ...client, [key]: value });
      if (key !== 'clientName') {
        setValidationErrors(prev => ({
          ...prev,
          [key]: ''
        }));
      }
    }
  };

  // const handleSubmit = async () => {
  //   try {
  //     if (client.clientName && client.clientName.trim().length > 100) {
  //       setValidationErrors(prev => ({
  //         ...prev,
  //         clientName: 'Customer name can\'t exceed 100 characters',
  //       }));
  //       return;
  //     }

  //     await clientFormSchema.validate(client, { abortEarly: false });

  //     setIsAdding(true);
      
  //     // Format DOB from YYYY-MM-DD to DD/MM/YYYY
  //     let formattedDOB = '';
  //     if (client.clientDateofBirth) {
  //       const [yyyy, mm, dd] = client.clientDateofBirth.split('-');
  //       formattedDOB = `${dd}/${mm}/${yyyy}`;
  //     }

  //     const submitData = {
  //       ...client,
  //       clientDOB: formattedDOB || '',
  //     };

  //     await onSubmit(submitData);
  //     resetForm();
  //     onClose();
  //   } catch (error) {
  //     if (error instanceof yup.ValidationError) {
  //       const errors: any = {};
  //       error.inner.forEach((e: any) => {
  //         errors[e.path] = e.message;
  //       });
  //       setValidationErrors(errors);
  //     } else {
  //       console.error('validation error:', error);
  //     }
  //   } finally {
  //     setIsAdding(false);
  //   }
  // };

  const handleSubmit = async () => {
    try {
      if (client.clientName && client.clientName.trim().length > 100) {
        setValidationErrors(prev => ({
          ...prev,
          clientName: 'Customer name can\'t exceed 100 characters',
        }));
        return;
      }
  
      await clientFormSchema.validate(client, { abortEarly: false });
  
      setIsAdding(true);
      
      let formattedDOB = '';
      if (client.clientDateofBirth) {
        const [yyyy, mm, dd] = client.clientDateofBirth.split('-');
        formattedDOB = `${dd}/${mm}/${yyyy}`;
      }
  
      const submitData = {
        ...client,
        clientDOB: formattedDOB || '',
      };
  
      // Call onSubmit and wait for it to complete
      await onSubmit(submitData);
      
      // Reset form only after successful submission
      resetForm();
      
      // Don't call onClose here - let the parent handle it
    } catch (error) {
      if (error instanceof yup.ValidationError) {
        const errors: any = {};
        error.inner.forEach((e: any) => {
          errors[e.path] = e.message;
        });
        setValidationErrors(errors);
      } else {
        console.error('validation error:', error);
      }
    } finally {
      setIsAdding(false);
    }
  };

  if (!visible) return null;

  return (
    <Modal
    transparent
    animationType="slide"
    visible={true}
    onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
      <View style={styles.modalContainer}>
      {/* Gradient Header */}
      <LinearGradient
        colors={['#273186', '#E194D3']}
        start={{ x: 0.1, y: 0.1 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.gradientHeader}
      >
        <Text style={styles.headerTitle}>Add Customer</Text>
      </LinearGradient>

      {/* Form Content */}
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, {paddingBottom: responsiveHeight(2)}]}
      >
        {/* Customer Name */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Customer name</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter customer name"
            placeholderTextColor="#888"
            onChangeText={text => {
              const filteredText = text
                .replace(/[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/gu, '')
                .replace(/[^A-Za-z\s]/g, '');
              const cleanedText = filteredText.replace(/\s+/g, ' ');
              
              handleInputChange('clientName', cleanedText);

              if (cleanedText.trim().length > 100) {
                setValidationErrors(prev => ({
                  ...prev,
                  clientName: 'Customer name can\'t exceed 100 characters',
                }));
              } else if (cleanedText.trim() && !/^[A-Za-z]+(\s*[A-Za-z]*)*$/.test(cleanedText)) {
                setValidationErrors(prev => ({
                  ...prev,
                  clientName: 'Only alphabet characters are allowed with space between names',
                }));
              } else {
                setValidationErrors(prev => ({
                  ...prev,
                  clientName: '',
                }));
              }
            }}
            value={client.clientName}
          />
          {validationErrors.clientName && (
            <Text style={styles.errorText}>
              {validationErrors.clientName}
            </Text>
          )}
        </View>

        {/* Email */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter email address"
            placeholderTextColor="#888"
            keyboardType="email-address"
            onChangeText={text => handleInputChange('clientEmail', text)}
            value={client.clientEmail}
          />
          {validationErrors.clientEmail && (
            <Text style={styles.errorText}>
              {validationErrors.clientEmail}
            </Text>
          )}
        </View>

        {/* Mobile Number */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Phone number *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter phone number"
            placeholderTextColor="#888"
            keyboardType="numeric"
            onChangeText={text => handleInputChange('clientPhoneNumber', text)}
            value={client.clientPhoneNumber}
          />
          {validationErrors.clientPhoneNumber && (
            <Text style={styles.errorText}>
              {validationErrors.clientPhoneNumber}
            </Text>
          )}
        </View>

        {/* Date of Birth */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Date of birth</Text>
          <TouchableOpacity
            onPress={() => setOpen(true)}
            style={styles.dateInput}
          >
            <View style={styles.dateInputContent}>
              <Text style={[
                styles.dateText,
                { color: client.clientDateofBirth ? '#000' : '#888' }
              ]}>
                {client.clientDateofBirth
                  ? moment(client.clientDateofBirth, 'YYYY-MM-DD').format('DD/MM/YYYY')
                  : 'Select date of birth'}
              </Text>
              <Image
                source={require('../../assets/Icons/inputfieldCalendar.png')}
                style={styles.calendarIcon}
              />
            </View>
          </TouchableOpacity>
        </View>

        {open && (
          <DateTimePicker
            value={date || new Date()}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={(event, selectedDate) => {
              setOpen(false);
              if (event.type === 'set' && selectedDate) {
                setDate(selectedDate);
                const year = selectedDate.getFullYear();
                const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
                const day = String(selectedDate.getDate()).padStart(2, '0');
                const formattedDate = `${year}-${month}-${day}`;
                handleInputChange('clientDateofBirth', formattedDate);
              }
            }}
            maximumDate={new Date()}
          />
        )}

        {/* Gender */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Gender</Text>
          <Dropdown
            style={styles.dropdown}
            itemTextStyle={styles.dropdownItemText}
            placeholderStyle={styles.dropdownPlaceholder}
            selectedTextStyle={styles.dropdownSelectedText}
            containerStyle={styles.dropdownContainer}
            data={data}
            maxHeight={responsiveHeight(40)}
            labelField="label"
            valueField="value"
            placeholder="Select gender"
            value={client.clientGender}
            onChange={item => {
              handleInputChange('clientGender', item.value);
            }}
            iconStyle={{ tintColor: '#6643b5' }}
            renderItem={(item, selected) => (
              <View style={[
                styles.dropdownItem,
                selected && styles.dropdownItemSelected
              ]}>
                <Text style={[
                  styles.dropdownItemText,
                  selected && { color: '#000' }
                ]}>
                  {item.label}
                </Text>
              </View>
            )}
          />
        </View>
      </ScrollView>

      {/* Buttons Row */}
      <View style={styles.buttonsContainer}>
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => {
            resetForm();
            onClose();
          }}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.submitButton}
          onPress={handleSubmit}
          disabled={isAdding}
        >
          <LinearGradient
            colors={['#273186', '#E194D3']}
            start={{ x: 0.1, y: 0.1 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.submitGradient}
          >
            <Text style={styles.submitButtonText}>
              {isAdding ? 'Adding...' : 'Add'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Loading Overlay */}
      {isAdding && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#6C33A3" />
          <Text style={styles.loadingText}>
            Adding customer...
          </Text>
        </View>
      )}
    </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  modalContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '90%',
    backgroundColor: '#fff',
    borderTopLeftRadius: responsiveWidth(5),
    borderTopRightRadius: responsiveWidth(5),
    overflow: 'hidden',
    zIndex: 1000, // Added zIndex to ensure it appears above other elements
    marginHorizontal: responsiveWidth(4)
  },
  gradientHeader: {
    borderTopLeftRadius: responsiveWidth(5),
    borderTopRightRadius: responsiveWidth(5),
    paddingVertical: responsiveHeight(3),
    alignItems: 'center',
  },
  headerTitle: {
    color: '#fff',
    fontSize: responsiveFontSize(2.5),
    fontWeight: '700',
  },
  scrollView: {
    backgroundColor: '#fff',
    borderBottomLeftRadius: responsiveWidth(5),
    borderBottomRightRadius: responsiveWidth(5),
    paddingTop: responsiveHeight(2),
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 5,
    height: responsiveHeight(60),
  },
  scrollContent: {
    paddingHorizontal: responsiveWidth(3.5),
    paddingBottom: responsiveHeight(12),
    flexGrow: 1,
  },
  inputContainer: {
    marginBottom: responsiveHeight(1),
  },
  label: {
    color: '#666',
    fontSize: responsiveFontSize(1.6),
    fontWeight: '500',
    marginTop: responsiveHeight(1),
    marginBottom: responsiveHeight(1),
  },
  input: {
    backgroundColor: '#f5f5f5',
    borderRadius: responsiveWidth(3),
    paddingHorizontal: responsiveWidth(4),
    height: responsiveHeight(6),
    marginBottom: responsiveHeight(0.5),
    fontSize: responsiveFontSize(1.7),
    borderWidth: 0,
    color: '#000',
    fontWeight: '400'
  },
  errorText: {
    color: 'red',
    fontSize: responsiveFontSize(1.4),
    marginBottom: responsiveHeight(1),
    marginLeft: responsiveWidth(2),
  },
  dateInput: {
    backgroundColor: '#f5f5f5',
    borderRadius: responsiveWidth(3),
    paddingHorizontal: responsiveWidth(4),
    height: responsiveHeight(6),
    justifyContent: 'center',
    marginBottom: responsiveHeight(1),
  },
  dateInputContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateText: {
    fontSize: responsiveFontSize(1.7),
  },
  calendarIcon: {
    width: 20,
    height: 20,
    opacity: 0.5,
  },
  dropdown: {
    backgroundColor: '#f5f5f5',
    borderRadius: responsiveWidth(3),
    paddingHorizontal: responsiveWidth(4),
    height: responsiveHeight(6),
    marginBottom: responsiveHeight(1),
    borderWidth: 0,
  },
  dropdownItemText: {
    color: '#000',
    fontSize: responsiveFontSize(1.7),
    paddingVertical: responsiveHeight(0.5),
  },
  dropdownPlaceholder: {
    color: '#888',
    fontSize: responsiveFontSize(1.7),
    paddingVertical: responsiveHeight(0.5),
  },
  dropdownSelectedText: {
    color: '#000',
    fontSize: responsiveFontSize(1.7),
    paddingVertical: responsiveHeight(0.5),
  },
  dropdownContainer: {
    borderRadius: responsiveWidth(2),
    marginHorizontal: responsiveWidth(1),
    marginVertical: responsiveHeight(0.2),
    overflow: 'hidden',
  },
  dropdownItem: {
    paddingVertical: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(3),
    borderRadius: responsiveWidth(2),
    backgroundColor: 'transparent',
  },
  dropdownItemSelected: {
    backgroundColor: '#E194D3',
  },
  buttonsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 8,
    gap: 2,
  },
  cancelButton: {
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#E8E7E7',
    flex: 1,
    height: responsiveHeight(6),
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: responsiveWidth(2),
    marginRight: 6,
  },
  cancelButtonText: {
    color: '#888282',
    fontWeight: '700',
    fontSize: responsiveFontSize(2),
  },
  submitButton: {
    flex: 1,
    height: responsiveHeight(6),
    borderRadius: 10,
    overflow: 'hidden',
    marginHorizontal: responsiveWidth(2),
  },
  submitGradient: {
    borderRadius: responsiveWidth(2),
    height: responsiveHeight(6),
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: responsiveFontSize(2),
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  loadingText: {
    marginTop: responsiveHeight(1),
    fontSize: responsiveFontSize(1.8),
    color: '#6C33A3',
  },
});

export default AddCustomerModal;
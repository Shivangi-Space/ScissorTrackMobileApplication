import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import Icon from 'react-native-vector-icons/MaterialIcons';

interface Props {
  status?: boolean;
  setStatus?: (status: boolean) => void;
}

interface Service {
  id: string;
  name: string;
  price: number;
}

const AddServices: React.FC<Props> = ({ status, setStatus }) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);

  // Example services - replace with your actual services data
  const services: Service[] = [
    { id: '1', name: 'Haircut', price: 300 },
    { id: '2', name: 'Hair Color', price: 1200 },
    { id: '3', name: 'Facial', price: 800 },
    { id: '4', name: 'Manicure', price: 500 },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Select Service</Text>
      
      <TouchableOpacity 
        style={styles.dropdownHeader}
        onPress={() => setIsDropdownOpen(!isDropdownOpen)}
      >
        <Text style={styles.dropdownHeaderText}>
          {selectedService ? selectedService.name : 'Choose a service'}
        </Text>
        <Icon 
          name={isDropdownOpen ? 'keyboard-arrow-up' : 'keyboard-arrow-down'} 
          size={24} 
          color="#666"
        />
      </TouchableOpacity>

      {isDropdownOpen && (
        <View style={styles.dropdownList}>
          <ScrollView style={styles.scrollView}>
            {services.map((service) => (
              <TouchableOpacity
                key={service.id}
                style={styles.dropdownItem}
                onPress={() => {
                  setSelectedService(service);
                  setIsDropdownOpen(false);
                }}
              >
                <Text style={styles.dropdownItemText}>{service.name}</Text>
                <Text style={styles.dropdownItemPrice}>₹{service.price}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#FFFFFF',
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  dropdownHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    marginBottom: 8,
  },
  dropdownHeaderText: {
    fontSize: 14,
    color: '#666',
  },
  dropdownList: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    maxHeight: responsiveHeight(30),
  },
  scrollView: {
    maxHeight: responsiveHeight(30),
  },
  dropdownItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  dropdownItemText: {
    fontSize: 14,
    color: '#666', // Grey color for all items
  },
  dropdownItemPrice: {
    fontSize: 14,
    color: '#666', // Grey color for price
    fontWeight: '500',
  },
});

export default AddServices;

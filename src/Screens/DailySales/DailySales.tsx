import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
} from 'react-native';
import React, { useState } from 'react';
import {
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import AddInvoiceSeriveAndProducts from '../../Navigation/AddInvoiceSeriveAndProducts';

const DailySales = ({ navigation }: any) => {
  const [activeTab, setActiveTab] = useState('service');

  const handleAddService = () => {
    navigation.navigate('AddingService');
  };

  return (
    <View style={styles.container}>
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
        <Text style={styles.title}>Daily Sales</Text>
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'service' && styles.activeTab,
          ]}
          onPress={() => setActiveTab('service')}>
          <Text
            style={[
              styles.tabText,
              activeTab === 'service' && styles.activeTabText,
            ]}>
            Service
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'product' && styles.activeTab,
          ]}
          onPress={() => setActiveTab('product')}>
          <Text
            style={[
              styles.tabText,
              activeTab === 'product' && styles.activeTabText,
            ]}>
            Product
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {activeTab === 'service' ? (
          <TouchableOpacity style={styles.addButton} onPress={handleAddService}>
            <Text style={styles.addButtonText}>Add Service</Text>
          </TouchableOpacity>
        ) : (
          <AddInvoiceSeriveAndProducts />
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: responsiveHeight(3),
    width: responsiveWidth(100),
  },
  backButton: {
    marginHorizontal: responsiveWidth(4),
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    paddingHorizontal: responsiveWidth(20),
    color: '#6C33A3',
  },
  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: responsiveWidth(4),
    marginBottom: responsiveHeight(2),
  },
  tab: {
    paddingVertical: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(4),
    borderRadius: responsiveHeight(2),
  },
  activeTab: {
    backgroundColor: '#6C33A3',
  },
  tabText: {
    fontSize: 16,
    color: '#666',
  },
  activeTabText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  addButton: {
    backgroundColor: '#6C33A3',
    padding: 16,
    margin: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default DailySales;

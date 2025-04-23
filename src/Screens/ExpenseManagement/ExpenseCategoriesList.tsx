import AsyncStorage from '@react-native-async-storage/async-storage';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import React from 'react';
import {Pressable, StyleSheet} from 'react-native';
import {View, Text} from 'react-native';
import {
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import {RootStackParamList} from '../../Navigation/AuthStack';

interface AddVendorProps {
  navigation: NativeStackNavigationProp<
    RootStackParamList,
    'ExpenseManagement'
  >;
}
const ExpenseCategoriesList = ({navigation}: AddVendorProps) => {


  const handlePress = async (category: string) => {
    try {
      await AsyncStorage.setItem('selectedCategory', category);
      navigation.navigate('ExpenseDetails'); 
    } catch (e) {
      console.error('Failed to save the category to AsyncStorage', e);
    }
  };


  return (
    <View style={styles.container}>
      <View style={{padding: 20}}>
        <Text style={styles.TopName}>Expense Categories</Text>
      </View>

      <View style={{gap: 18}}>
        <Pressable onPress={() => handlePress('Rent')}>
          <View style={styles.ParticularFeild}>
            <Text style={styles.ListName}>Rent</Text>
          </View>
        </Pressable>

        <Pressable onPress={() => handlePress('Utilities')}>
          <View style={styles.ParticularFeild}>
            <Text style={styles.ListName}>Utilities
            <Text style={{alignContent:"flex-end"}}>
              {'>'}
              </Text> 
            </Text>
          </View>
        </Pressable>

        <Pressable onPress={() => handlePress('Salaries')}>
          <View style={styles.ParticularFeild}>
            <Text style={styles.ListName}>Salaries</Text>
          </View>
        </Pressable>

        <Pressable onPress={() => handlePress('Inventory Supplies')}>
          <View style={styles.ParticularFeild}>
            <Text style={styles.ListName}>Inventory Supplies</Text>
          </View>
        </Pressable>

        <Pressable onPress={() => handlePress('Maintenance')}>
          <View style={styles.ParticularFeild}>
            <Text style={styles.ListName}>Maintenance</Text>
          </View>
        </Pressable>

        <Pressable onPress={() => handlePress('Other')}>
          <View style={styles.ParticularFeild}>
            <Text style={styles.ListName}>Other {'>'}</Text>
          </View>
        </Pressable>
      </View>
    </View>
  );
};

export default ExpenseCategoriesList;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  TopName: {
    color: 'black',
    fontSize: 20,
    fontWeight: '600',
  },
  ListName: {
    color: 'black',
    fontWeight: '600',
    fontSize: 16,
    marginLeft: 20,
  },
  ParticularFeild: {
    height: responsiveHeight(8),
    width: responsiveWidth(90),
    borderRadius: 8,
    backgroundColor: 'white',
    justifyContent: 'center',
    elevation: 3,
    marginHorizontal: 16,
  },
});

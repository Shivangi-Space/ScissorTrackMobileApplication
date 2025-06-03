import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import {createMaterialTopTabNavigator} from '@react-navigation/material-top-tabs';
const Tab = createMaterialTopTabNavigator();
import AllService from './AllService';
import AllProduct from './AllProduct';
const NavigationAddServiceAndAddProduct = ({serviceList, productList,isLoading}: any) => {
  return (
    
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: 'rgba(141, 75, 205, 1)',
        tabBarLabelStyle: {fontWeight: '800'},
        tabBarIndicatorStyle: {backgroundColor: 'rgba(141, 75, 205, 1)'},
      }}>
      <Tab.Screen name="All Services">
        {props => <AllService {...props} serviceList={serviceList} isLoading={isLoading} />}
      </Tab.Screen>
      <Tab.Screen name="All Products">
        {props => <AllProduct {...props} productList={productList} isLoading={isLoading}  />}
      </Tab.Screen>
    </Tab.Navigator>
  );
};

export default NavigationAddServiceAndAddProduct;

const styles = StyleSheet.create({});

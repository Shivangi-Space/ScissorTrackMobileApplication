import React from 'react';
import {createMaterialTopTabNavigator} from '@react-navigation/material-top-tabs';
import {Employee, Customer} from '../Screens';

const Tab = createMaterialTopTabNavigator();

export default function TopNavigation() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: 'rgba(141, 75, 205, 1)',
        tabBarInactiveTintColor: 'black',
        tabBarLabelStyle: {fontWeight: '800'},
        tabBarIndicatorStyle: {backgroundColor: 'rgba(141, 75, 205, 1)'},
      }}>
      <Tab.Screen name="Employee" component={Employee} />
      <Tab.Screen name="Customer" component={Customer} />
    </Tab.Navigator>
  );
}

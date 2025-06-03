import React from 'react';
import {createMaterialTopTabNavigator} from '@react-navigation/material-top-tabs';
import {Category, Services} from '../Screens';
const Tab = createMaterialTopTabNavigator();

export default function DashboardSerViceTopNavigationssss() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: 'rgba(141, 75, 205, 1)',
        tabBarLabelStyle: {fontWeight: '800'},
        tabBarIndicatorStyle: {backgroundColor: 'rgba(141, 75, 205, 1)'},
      }}>
      <Tab.Screen name="Category" component={Category} />
      <Tab.Screen name="Services" component={Services} />
    </Tab.Navigator>
  );
}

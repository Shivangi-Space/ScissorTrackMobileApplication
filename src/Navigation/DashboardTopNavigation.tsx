import React from 'react';
import {createMaterialTopTabNavigator} from '@react-navigation/material-top-tabs';

// import DashboardCategory from '../Screens/DashBoardService/DashboardCategory';
import DashboardServices from '../Screens/DashBoardService/DashboardService';

const Tab = createMaterialTopTabNavigator();

export default function DashboardSerViceTopNavigation() {
  return (
    <Tab.Navigator 
      screenOptions={{
        tabBarActiveTintColor: '#FFFFFF', // Active tab color
        tabBarLabelStyle: {
          fontWeight: '500',  // Bold font weight
          fontSize: 18,       // Larger text size
          textTransform: 'none', // Prevents uppercase transformation
          marginTop: 0,       // Ensures no space from the top
          marginBottom: 0,    // Ensures no space at the bottom
        },
        tabBarIndicatorStyle: {
          height: 0, // Removes the indicator line
        },
        tabBarStyle: {
          height: 0, // Hide the tab bar completely
          elevation: 0, // Removes shadow for Android
          shadowOpacity: 0, // Removes shadow for iOS
          borderBottomWidth: 0, // Removes bottom border
          justifyContent: 'flex-start', // Aligns content to the left
          paddingLeft: 0, // Ensures no padding on the left side
          marginTop: 0, // Ensures no space above the tab
        },
      }}>
      {/* <Tab.Screen name="Category" component={DashboardCategory} /> */}
      <Tab.Screen 
        name="Service" 
        component={DashboardServices} 
        options={{tabBarLabel: () => null}} // Hides the "Service" text
        initialParams={{ selectedMainServices: [] }} 
      />
    </Tab.Navigator>
  );
}

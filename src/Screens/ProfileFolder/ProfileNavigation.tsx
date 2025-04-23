import React from 'react';
import {createMaterialTopTabNavigator} from '@react-navigation/material-top-tabs';
import {responsiveFontSize} from 'react-native-responsive-dimensions';
import Details from './Details';
import SalonList from './SalonList';
const Tab = createMaterialTopTabNavigator();
const ProfileNavigation = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#6C33A3',
        tabBarLabelStyle: {
          fontWeight: '700',
          fontSize: responsiveFontSize(1.9),
        },
        tabBarIndicatorStyle: {backgroundColor: '#6C33A3'},
      }}>
      <Tab.Screen name="Details" component={Details} />
      <Tab.Screen name="Salon List" component={SalonList} />
    </Tab.Navigator>
  );
};

export default ProfileNavigation;

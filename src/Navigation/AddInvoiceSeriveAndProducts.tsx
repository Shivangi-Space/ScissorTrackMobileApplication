import React from 'react';
import {createMaterialTopTabNavigator} from '@react-navigation/material-top-tabs';
import {responsiveFontSize} from 'react-native-responsive-dimensions';

const Tab = createMaterialTopTabNavigator();
import AddServices from '../Screens/DailySales/AddServices';
import AddProduct from '../Screens/DailySales/AddProduct';
const AddInvoiceSeriveAndProducts = ({status, setStatus}: any) => {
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
      <Tab.Screen name="Service">
        {props => (
          <AddServices {...props} status={status} setStatus={setStatus} />
        )}
      </Tab.Screen>
      <Tab.Screen name="Product">
        {props => (
          <AddProduct {...props} status={status} setStatus={setStatus} />
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
};

export default AddInvoiceSeriveAndProducts;

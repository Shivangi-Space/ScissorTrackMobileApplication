import React from 'react';

import {createMaterialTopTabNavigator} from '@react-navigation/material-top-tabs';

const Tab = createMaterialTopTabNavigator();
import ServiceInvoiceFile from './ServiceInvoiceFile';
import ProductInvoiceDetails from './ProductInvoiceDetails';
import {responsiveFontSize} from 'react-native-responsive-dimensions';

const TabInvoiceNavigation = ({singleInvoiceData}: any) => {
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
          <ServiceInvoiceFile
            {...props}
            singleInvoiceData={singleInvoiceData}
          />
        )}
      </Tab.Screen>
      <Tab.Screen name="Product">
        {props => (
          <ProductInvoiceDetails
            {...props}
            singleInvoiceData={singleInvoiceData}
          />
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
};

export default TabInvoiceNavigation;

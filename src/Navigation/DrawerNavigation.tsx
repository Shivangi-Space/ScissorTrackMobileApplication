import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import TabNavigation from '../Screens/TabNavigation/TabNavigation';
import CustomDrawerContent from './CustomDrawerContent';
import Icon from 'react-native-vector-icons/MaterialIcons';
import InvoicesList from '../Screens/DailySales/InvoicesList';
import Customer from '../Screens/EmployeeAndCustomer/Customer';
import ExpenseCreate from '../Screens/ExpenseManagement/ExpenseCreate';
import Inventory from '../Screens/Inventory/Inventory';

const Drawer = createDrawerNavigator();

const DrawerNavigation = () => {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerStyle: {
          backgroundColor: '#fff',
          width: '75%',
        },
        drawerType: 'front',
      }}
    >
      <Drawer.Screen 
        name="MainTabs" 
        component={TabNavigation}
        options={{
          drawerLabel: 'Dashboard',
          drawerIcon: ({color}) => (
            <Icon name="dashboard" size={24} color={color} />
          ),
        }}
      />
      <Drawer.Screen 
        name="InvoicesList" 
        component={InvoicesList}
        options={{
          drawerLabel: 'Invoices',
          drawerIcon: ({color}) => (
            <Icon name="receipt" size={24} color={color} />
          ),
        }}
      />
      <Drawer.Screen 
        name="Customer" 
        component={Customer}
        options={{
          drawerLabel: 'Customer',
          drawerIcon: ({color}) => (
            <Icon name="people" size={24} color={color} />
          ),
        }}
      />
      <Drawer.Screen 
        name="ExpenseCreate" 
        component={ExpenseCreate}
        options={{
          drawerLabel: 'Expense',
          drawerIcon: ({color}) => (
            <Icon name="payments" size={24} color={color} />
          ),
        }}
      />
      {/* <Drawer.Screen 
        name="Profile" 
        component={TabNavigation}
        options={{
          drawerLabel: 'Profile',
          drawerIcon: ({color}) => (
            <Icon name="person" size={24} color={color} />
          ),
        }}
      />
      <Drawer.Screen 
        name="Services" 
        component={TabNavigation}
        options={{
          drawerLabel: 'Services',
          drawerIcon: ({color}) => (
            <Icon name="miscellaneous-services" size={24} color={color} />
          ),
        }}
      /> */}
      <Drawer.Screen 
        name="Inventory" 
        component={Inventory}
        options={{
          drawerLabel: 'Inventory',
          drawerIcon: ({color}) => (
            <Icon name="inventory" size={24} color={color} />
          ),
        }}
      />
    </Drawer.Navigator>
  );
};

export default DrawerNavigation; 
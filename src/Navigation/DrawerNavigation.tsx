import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { NavigationProp } from '@react-navigation/native';
import TabNavigation from '../Screens/TabNavigation/TabNavigation';
import CustomDrawerContent from './CustomDrawerContent';
import Icon from 'react-native-vector-icons/MaterialIcons';
import InvoicesListTabNavigation from '../Screens/DailySales/InvoicesListTabNavigation';
import CustomerTabNavigation from '../Screens/EmployeeAndCustomer/CustomerTabNavigation';
import ExpenseCreateTabNavigation from '../Screens/ExpenseManagement/ExpenseCreateTabNavigation';
import InventoryTabNavigation from '../Screens/Inventory/InventoryTabNavigation';
import { Header, Customer } from '../Screens/index';
import DashboardServices from '../Screens/DashBoardService/MainServiceScreen';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StyleSheet, Platform, Keyboard, View, Image } from 'react-native';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import TabButton from '../Screens/TabButton';
import More from '../Screens/More/More';
import CreateInvoice from '../Screens/DailySales/CreateInvoice';
import Dashboard from '../Screens/Dashboard';
import InvoicesList from '../Screens/DailySales/InvoicesList';
import ExpenseCreate from '../Screens/ExpenseManagement/ExpenseCreate';
import Inventory from '../Screens/Inventory/Inventory';
import HomeIcon from '../assets/Icons/home.png';
import ServicesIcon from '../assets/Icons/hairdryer.png';
import PeopleIcon from '../assets/Icons/teamwork.png';
import ProductIcon from '../assets/Icons/application.png';
import InvoiceIcon from '../assets/Icons/plus.png';
import InvoicesListIcon from '../assets/Icons/invoice.png';
import CustomerIcon from '../assets/Icons/businessman.png';
import ExpenseIcon from '../assets/Icons/expenses.png';
import InventoryIcon from '../assets/Icons/ready-stock.png'

const Drawer = createDrawerNavigator();
const Tab = createBottomTabNavigator();

// Wrapper component that shows TabNavigation and handles navigation
const MainAppWrapper = ({ navigation }: { navigation: NavigationProp<any> }) => {
  return <TabNavigation />;
};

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
        swipeEnabled: false,
      }}
    >
      <Drawer.Screen 
        name="MainTabs" 
        component={MainAppWrapper}
        options={{
          drawerLabel: 'Dashboard',
          drawerIcon: ({color}) => (
            // <Icon name="dashboard" size={24} color={color} />
            <Image 
            source={HomeIcon} 
            style={{ width: 20, height: 20, tintColor: color }} 
          />
          ),
        }}
      />
      <Drawer.Screen 
        name="Services" 
        component={MainAppWrapper}
        options={{
          drawerLabel: 'Services',
          drawerIcon: ({color}) => (
            // <Icon name="miscellaneous-services" size={24} color={color} />
            <Image 
            source={ServicesIcon} 
            style={{ width: 20, height: 20, tintColor: color }} 
          />
          ),
        }}
      />
      <Drawer.Screen 
        name="Employees" 
        component={MainAppWrapper}
        options={{
          drawerLabel: 'Employees',
          drawerIcon: ({color}) => (
            // <Icon name="people" size={24} color={color} />
            <Image 
            source={PeopleIcon} 
            style={{ width: 20, height: 20, tintColor: color }} 
          />
          ),
        }}
      />
      <Drawer.Screen 
        name="Invoices" 
        component={MainAppWrapper}
        options={{
          drawerLabel: 'Invoices',
          drawerIcon: ({color}) => (
            // <Icon name="receipt" size={24} color={color} />
            <Image 
            source={InvoicesListIcon} 
            style={{ width: 20, height: 20, tintColor: color }} 
          />
          ),
        }}
      />
      <Drawer.Screen 
        name="Customers" 
        component={MainAppWrapper}
        options={{
          drawerLabel: 'Customer',
          drawerIcon: ({color}) => (
            // <Icon name="people" size={24} color={color} />
            <Image 
            source={CustomerIcon} 
            style={{ width: 20, height: 20, tintColor: color }} 
          />
          ),
        }}
      />
      <Drawer.Screen 
        name="Expenses" 
        component={MainAppWrapper}
        options={{
          drawerLabel: 'Expense',
          drawerIcon: ({color}) => (
            // <Icon name="payments" size={24} color={color} />
            <Image 
            source={ExpenseIcon} 
            style={{ width: 20, height: 20, tintColor: color }} 
          />
          ),
        }}
      />
      <Drawer.Screen 
        name="Inventory" 
        component={MainAppWrapper}
        options={{
          drawerLabel: 'Inventory',
          drawerIcon: ({color}) => (
            // <Icon name="inventory" size={24} color={color} />
            <Image 
            source={InventoryIcon} 
            style={{ width: 20, height: 20, tintColor: color }} 
          />
          ),
        }}
      />
      <Drawer.Screen 
        name="More" 
        component={MainAppWrapper}
        options={{
          drawerLabel: 'More',
          drawerIcon: ({color}) => (
            <Image 
            source={ProductIcon} 
            style={{ width: 20, height: 20, tintColor: color }} 
          />
          ),
        }}
      />
    </Drawer.Navigator>
  );
};

export default DrawerNavigation; 
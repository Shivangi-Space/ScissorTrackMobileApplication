import React, { useState, useEffect } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StyleSheet, Platform, Keyboard, View } from 'react-native';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import TabButton from '../Screens/TabButton';

// Import all main screens
import Dashboard from '../Screens/Dashboard';
import DashboardServices from '../Screens/DashBoardService/MainServiceScreen';
import { Header } from '../Screens/index';
import InvoicesList from '../Screens/DailySales/InvoicesList';
import Customer from '../Screens/EmployeeAndCustomer/Customer';
import ExpenseCreate from '../Screens/ExpenseManagement/ExpenseCreate';
import Inventory from '../Screens/Inventory/Inventory';
import More from '../Screens/More/More';
import CreateInvoice from '../Screens/DailySales/CreateInvoice';

// Import icons
import HomeIcon from '../assets/Icons/home.png';
import ServicesIcon from '../assets/Icons/hairdryer.png';
import PeopleIcon from '../assets/Icons/teamwork.png';
import InvoiceIcon from '../assets/Icons/invoice.png';
import CustomerIcon from '../assets/Icons/businessman.png';
import ExpenseIcon from '../assets/Icons/expenses.png';
import InventoryIcon from '../assets/Icons/ready-stock.png';
import ProductIcon from '../assets/Icons/application.png';
import PlusIcon from '../assets/Icons/plus.png';

const Tab = createBottomTabNavigator();

const UnifiedTabNavigation = () => {
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const keyboardShowListener = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      () => setKeyboardVisible(true)
    );
    const keyboardHideListener = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setKeyboardVisible(false)
    );

    return () => {
      keyboardShowListener.remove();
      keyboardHideListener.remove();
    };
  }, []);

  const tabs = [
    {
      id: 1,
      title: 'Home',
      screen: 'Home',
      icon: HomeIcon,
      Component: Dashboard,
    },
    {
      id: 2,
      title: 'Services',
      screen: 'Services',
      icon: ServicesIcon,
      Component: DashboardServices,
    },
    {
      id: 3,
      title: 'Employees',
      screen: 'Employees',
      icon: PeopleIcon,
      Component: Header,
    },
    {
      id: 4,
      title: 'Invoices',
      screen: 'Invoices',
      icon: InvoiceIcon,
      Component: InvoicesList,
    },
    {
      id: 5,
      title: 'Customers',
      screen: 'Customers',
      icon: CustomerIcon,
      Component: Customer,
    },
    {
      id: 6,
      title: 'Expenses',
      screen: 'Expenses',
      icon: ExpenseIcon,
      Component: ExpenseCreate,
    },
    {
      id: 7,
      title: 'Inventory',
      screen: 'Inventory',
      icon: InventoryIcon,
      Component: Inventory,
    },
    {
      id: 8,
      title: 'More',
      screen: 'More',
      icon: ProductIcon,
      Component: More,
    },
  ];

  return (
    <View style={{ backgroundColor: '#ffffff', flex: 1 }}>
      <Tab.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerShown: false,
          tabBarStyle: [{
            backgroundColor: '#ffffff',
            height: responsiveHeight(12), // Increased height for more tabs
            borderTopRightRadius: responsiveWidth(10),
            borderTopLeftRadius: responsiveWidth(10),
            paddingVertical: 8,
            elevation: 15,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -6 },
            shadowOpacity: 0.25,
            shadowRadius: 12,
            borderTopWidth: 0,
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
          },
          keyboardVisible && {
            display: 'none',
          }],
        }}>
        {tabs.map((item, index) => {
          return (
            <Tab.Screen
              key={index}
              name={item.screen}
              component={item.Component}
              options={{
                tabBarShowLabel: true,
                tabBarButton: props => <TabButton item={item} {...props} />,
                headerShown: false,
                tabBarHideOnKeyboard: true,
              }}
            />
          );
        })}
      </Tab.Navigator>
    </View>
  );
};

export default UnifiedTabNavigation; 
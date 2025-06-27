import React, { useState, useEffect } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { StyleSheet, Platform, Keyboard, View } from 'react-native';
import { responsiveHeight, responsiveWidth, responsiveFontSize } from 'react-native-responsive-dimensions';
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

const Tab = createBottomTabNavigator();
const TopTab = createMaterialTopTabNavigator();

// Group 1: Business Operations
const BusinessOperationsTabs = () => {
  return (
    <TopTab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#6643B5',
        tabBarInactiveTintColor: '#666',
        tabBarLabelStyle: { fontSize: responsiveFontSize(1.6), fontWeight: '600' },
        tabBarIndicatorStyle: { backgroundColor: '#6643B5' },
        tabBarStyle: { backgroundColor: '#fff' },
      }}>
      <TopTab.Screen name="Services" component={DashboardServices} />
      <TopTab.Screen name="Invoices" component={InvoicesList} />
      <TopTab.Screen name="Expenses" component={ExpenseCreate} />
    </TopTab.Navigator>
  );
};

// Group 2: People Management
const PeopleManagementTabs = () => {
  return (
    <TopTab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#6643B5',
        tabBarInactiveTintColor: '#666',
        tabBarLabelStyle: { fontSize: responsiveFontSize(1.6), fontWeight: '600' },
        tabBarIndicatorStyle: { backgroundColor: '#6643B5' },
        tabBarStyle: { backgroundColor: '#fff' },
      }}>
      <TopTab.Screen name="Employees" component={Header} />
      <TopTab.Screen name="Customers" component={Customer} />
    </TopTab.Navigator>
  );
};

// Group 3: Inventory Management
const InventoryManagementTabs = () => {
  return (
    <TopTab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#6643B5',
        tabBarInactiveTintColor: '#666',
        tabBarLabelStyle: { fontSize: responsiveFontSize(1.6), fontWeight: '600' },
        tabBarIndicatorStyle: { backgroundColor: '#6643B5' },
        tabBarStyle: { backgroundColor: '#fff' },
      }}>
      <TopTab.Screen name="Inventory" component={Inventory} />
      <TopTab.Screen name="Add Invoice" component={CreateInvoice} />
    </TopTab.Navigator>
  );
};

const GroupedTabNavigation = () => {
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
      icon: '🏠',
      Component: Dashboard,
    },
    {
      id: 2,
      title: 'Business',
      screen: 'BusinessOperations',
      icon: '💼',
      Component: BusinessOperationsTabs,
    },
    {
      id: 3,
      title: 'People',
      screen: 'PeopleManagement',
      icon: '👥',
      Component: PeopleManagementTabs,
    },
    {
      id: 4,
      title: 'Inventory',
      screen: 'InventoryManagement',
      icon: '📦',
      Component: InventoryManagementTabs,
    },
    {
      id: 5,
      title: 'More',
      screen: 'More',
      icon: '⚙️',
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
            height: responsiveHeight(10),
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

export default GroupedTabNavigation; 
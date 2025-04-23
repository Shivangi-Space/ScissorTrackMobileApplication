import {StyleSheet, Platform, Keyboard} from 'react-native';
import React, { useState, useEffect } from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import Dashboard from '../Dashboard';
import {responsiveHeight} from 'react-native-responsive-dimensions';
import TabButton from '../TabButton';
import {Header} from '../index';
import Drawer from '../Drawer';
import More from '../More/More';
import Setting from '../../Setting';
import DailySales from '../DailySales/DailySales';
import Invoice from '../DailySales/Invoice';
import DashboardCategoryAndServices from '../DashBoardService/DashboardAddService';
import MoreScreenModal from '../Modal/MoreScreenModal';
import HomeIcon from '../../assets/Icons/Vector.png';
import ServicesIcon from '../../assets/Icons/Group.png';
import PeopleIcon from '../../assets/Icons/userIcon.png';
import ProductIcon from '../../assets/Icons/Dots.png';
import InvoiceIcon from '../../assets/Icons/plus.png';
import CreateInvoice from '../DailySales/CreateInvoice';

const Tab = createBottomTabNavigator();
const TabNavigation = () => {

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
      screen: 'AddDashboardCategoryAndService',
      icon: ServicesIcon,
      Component: DashboardCategoryAndServices,
    },
    {
      id: 3,
      title: 'Add Invoice', // Change title for clarity
      screen: 'Invoice',
      icon: InvoiceIcon,
      Component: CreateInvoice,
      special: true, // Add this field to identify the special tab
    },
    {
      id: 4,
      title: 'Employee',
      screen: 'Employee',
      icon: PeopleIcon,
      Component: Header,
    },
    {
      id: 5,
      title: 'More',
      screen: 'Product',
      icon: ProductIcon,
      Component: More,
    },
  ];
  return (
    // <Tab.Navigator
    //   screenOptions={{
    //     headerShown: false,
    //     tabBarStyle: styles.tabBar,
    //     tabBarHideOnKeyboard: true,
    //   }}>
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          ...styles.tabBar,
          display: keyboardVisible ? 'none' : 'flex',
        },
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
      {/* <Tab.Screen
        name="MoreScreen"
        component={MoreScreenModal}
        options={{
          tabBarShowLabel: false,
        }}
      /> */}
    </Tab.Navigator>
  );
};

export default TabNavigation;
const styles = StyleSheet.create({
  tabBar: {
    height: responsiveHeight(9),
    elevation: 0,
    borderTopWidth: 1,
    borderTopColor: '#f1f1f1',
    backgroundColor: '#fff',
  },
});
 

import {StyleSheet, Platform, Keyboard, View} from 'react-native';
import React, { useState, useEffect } from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import Dashboard from '../Dashboard';
import {responsiveHeight, responsiveWidth} from 'react-native-responsive-dimensions';
import TabButton from '../TabButton';
import {Header} from '../index';
import Drawer from '../Drawer';
import More from '../More/More';
import Setting from '../../Setting';
import DailySales from '../DailySales/DailySales';
import Invoice from '../DailySales/Invoice';
// import DashboardCategoryAndServices from '../DashBoardService/DashboardAddService';
import DashboardServices from '../DashBoardService/MainServiceScreen';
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
      screen: 'MainServiceScreen',
      icon: ServicesIcon,
      Component: DashboardServices,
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
    <View style={{ backgroundColor: '#F3F3F3', flex: 1 }}>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: [{
            backgroundColor: '#f9f7fa',
            height: responsiveHeight(10),
            borderTopRightRadius: responsiveWidth(10),
            borderTopLeftRadius: responsiveWidth(10),
            paddingVertical: 8,
            elevation: 10,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.12,
            shadowRadius: 12,
            borderTopWidth: 0,
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
          },
          keyboardVisible && {
            display: 'none', // Hide completely when keyboard is visible
          }
        ],
          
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

export default TabNavigation;
const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    paddingVertical: 8,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    borderTopWidth: 0,
    position: 'absolute',
    left: 0,
    right: 0,
  },
});
 

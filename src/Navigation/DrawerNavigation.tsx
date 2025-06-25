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
import { Header } from '../Screens/index';
import DashboardServices from '../Screens/DashBoardService/MainServiceScreen';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StyleSheet, Platform, Keyboard, View } from 'react-native';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import TabButton from '../Screens/TabButton';
import More from '../Screens/More/More';
import CreateInvoice from '../Screens/DailySales/CreateInvoice';
import Dashboard from '../Screens/Dashboard';
import HomeIcon from '../assets/Icons/home.png';
import ServicesIcon from '../assets/Icons/hairdryer.png';
import PeopleIcon from '../assets/Icons/teamwork.png';
import ProductIcon from '../assets/Icons/application.png';
import InvoiceIcon from '../assets/Icons/plus.png';

const Drawer = createDrawerNavigator();
const Tab = createBottomTabNavigator();

// Services Tab Navigation
const ServicesTabNavigation = () => {
  const [keyboardVisible, setKeyboardVisible] = React.useState(false);

  React.useEffect(() => {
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
      title: 'Add Invoice',
      screen: 'Invoice',
      icon: InvoiceIcon,
      Component: CreateInvoice,
      special: true,
    },
    {
      id: 4,
      title: 'Employees',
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
        initialRouteName="MainServiceScreen"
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

// Employee Tab Navigation
const EmployeeTabNavigation = () => {
  const [keyboardVisible, setKeyboardVisible] = React.useState(false);

  React.useEffect(() => {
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
      title: 'Add Invoice',
      screen: 'Invoice',
      icon: InvoiceIcon,
      Component: CreateInvoice,
      special: true,
    },
    {
      id: 4,
      title: 'Employees',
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
        initialRouteName="Employee"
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

// Wrapper components to reset tab navigation
const DashboardWrapper = ({ navigation }: { navigation: NavigationProp<any> }) => {
  React.useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      // Reset to Home tab when Dashboard is focused
      navigation.navigate('MainTabs', { screen: 'Home' });
    });
    return unsubscribe;
  }, [navigation]);
  return <TabNavigation />;
};

const ServicesWrapper = ({ navigation }: { navigation: NavigationProp<any> }) => {
  React.useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      // Reset to MainServiceScreen tab when Services is focused
      navigation.navigate('Services', { screen: 'MainServiceScreen' });
    });
    return unsubscribe;
  }, [navigation]);
  return <ServicesTabNavigation />;
};

const EmployeeWrapper = ({ navigation }: { navigation: NavigationProp<any> }) => {
  React.useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      // Reset to Employee tab when Employee is focused
      navigation.navigate('Employee', { screen: 'Employee' });
    });
    return unsubscribe;
  }, [navigation]);
  return <EmployeeTabNavigation />;
};

const InvoicesWrapper = ({ navigation }: { navigation: NavigationProp<any> }) => {
  React.useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      // Reset to InvoicesList tab when Invoices is focused
      navigation.navigate('Invoices', { screen: 'InvoicesList' });
    });
    return unsubscribe;
  }, [navigation]);
  return <InvoicesListTabNavigation />;
};

const CustomerWrapper = ({ navigation }: { navigation: NavigationProp<any> }) => {
  React.useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      // Reset to Customer tab when Customer is focused
      navigation.navigate('Customer', { screen: 'Customer' });
    });
    return unsubscribe;
  }, [navigation]);
  return <CustomerTabNavigation />;
};

const ExpenseWrapper = ({ navigation }: { navigation: NavigationProp<any> }) => {
  React.useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      // Reset to ExpenseCreate tab when Expense is focused
      navigation.navigate('ExpenseCreate', { screen: 'ExpenseCreate' });
    });
    return unsubscribe;
  }, [navigation]);
  return <ExpenseCreateTabNavigation />;
};

const InventoryWrapper = ({ navigation }: { navigation: NavigationProp<any> }) => {
  React.useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      // Reset to Inventory tab when Inventory is focused
      navigation.navigate('Inventory', { screen: 'Inventory' });
    });
    return unsubscribe;
  }, [navigation]);
  return <InventoryTabNavigation />;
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
      }}
    >
      <Drawer.Screen 
        name="MainTabs" 
        component={DashboardWrapper}
        options={{
          drawerLabel: 'Dashboard',
          drawerIcon: ({color}) => (
            <Icon name="dashboard" size={24} color={color} />
          ),
        }}
      />
      <Drawer.Screen 
        name="Services" 
        component={ServicesWrapper}
        options={{
          drawerLabel: 'Services',
          drawerIcon: ({color}) => (
            <Icon name="miscellaneous-services" size={24} color={color} />
          ),
        }}
      />
      <Drawer.Screen 
        name="Employee" 
        component={EmployeeWrapper}
        options={{
          drawerLabel: 'Employees',
          drawerIcon: ({color}) => (
            <Icon name="people" size={24} color={color} />
          ),
        }}
      />
      <Drawer.Screen 
        name="Invoices" 
        component={InvoicesWrapper}
        options={{
          drawerLabel: 'Invoices',
          drawerIcon: ({color}) => (
            <Icon name="receipt" size={24} color={color} />
          ),
        }}
      />
      <Drawer.Screen 
        name="Customer" 
        component={CustomerWrapper}
        options={{
          drawerLabel: 'Customer',
          drawerIcon: ({color}) => (
            <Icon name="people" size={24} color={color} />
          ),
        }}
      />
      <Drawer.Screen 
        name="ExpenseCreate" 
        component={ExpenseWrapper}
        options={{
          drawerLabel: 'Expense',
          drawerIcon: ({color}) => (
            <Icon name="payments" size={24} color={color} />
          ),
        }}
      />
      <Drawer.Screen 
        name="Inventory" 
        component={InventoryWrapper}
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
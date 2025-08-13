// import {StyleSheet, Platform, Keyboard, View, ScrollView, TouchableOpacity, Text, Image, Animated} from 'react-native';
// import React, { useState, useEffect, useRef } from 'react';
// import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
// import Dashboard from '../Dashboard';
// import {responsiveHeight, responsiveWidth, responsiveFontSize} from 'react-native-responsive-dimensions';
// import TabButton from '../TabButton';
// import {Header, Customer} from '../index';
// import More from '../More/More';
// import CreateInvoice from '../DailySales/CreateInvoice';
// import DashboardServices from '../DashBoardService/MainServiceScreen';
// import ExpenseCreate from '../ExpenseManagement/ExpenseCreate';
// import Inventory from '../Inventory/Inventory';
// import InvoicesList from '../DailySales/InvoicesList';
// import HomeIcon from '../../assets/Icons/home.png';
// import ServicesIcon from '../../assets/Icons/hairdryer.png';
// import PeopleIcon from '../../assets/Icons/teamwork.png';
// import ProductIcon from '../../assets/Icons/application.png';
// import InvoiceIcon from '../../assets/Icons/plus.png';
// import CustomerIcon from '../../assets/Icons/businessman.png';
// import ExpenseIcon from '../../assets/Icons/expenses.png';
// import InventoryIcon from '../../assets/Icons/ready-stock.png';
// import InvoicesListIcon from '../../assets/Icons/invoice.png';
// import LinearGradient from 'react-native-linear-gradient';

// const Tab = createBottomTabNavigator();

// const TabNavigation = () => {
//   const [keyboardVisible, setKeyboardVisible] = useState(false);

//   useEffect(() => {
//     const keyboardShowListener = Keyboard.addListener(
//       Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
//       () => setKeyboardVisible(true)
//     );
//     const keyboardHideListener = Keyboard.addListener(
//       Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
//       () => setKeyboardVisible(false)
//     );

//     return () => {
//       keyboardShowListener.remove();
//       keyboardHideListener.remove();
//     };
//   }, []);

//   // All available modules from drawer navigation
//   const allTabs = [
//     {
//       id: 1,
//       title: 'Home',
//       screen: 'Home',
//       icon: HomeIcon,
//       Component: Dashboard,
//     },
//     {
//       id: 2,
//       title: 'Services',
//       screen: 'MainServiceScreen',
//       icon: ServicesIcon,
//       Component: DashboardServices,
//     },
//     {
//       id: 3,
//       title: 'Add Invoice',
//       screen: 'Invoice',
//       icon: InvoiceIcon,
//       Component: CreateInvoice,
//       special: true,
//     },
//     {
//       id: 4,
//       title: 'Employees',
//       screen: 'Employee',
//       icon: PeopleIcon,
//       Component: Header,
//     },
//     {
//       id: 5,
//       title: 'Customers',
//       screen: 'Customer',
//       icon: CustomerIcon,
//       Component: Customer,
//     },
//     {
//       id: 6,
//       title: 'Invoices',
//       screen: 'InvoicesList',
//       icon: InvoicesListIcon,
//       Component: InvoicesList,
//     },
//     {
//       id: 7,
//       title: 'Expense',
//       screen: 'Expense',
//       icon: ExpenseIcon,
//       Component: ExpenseCreate,
//     },
//     {
//       id: 8,
//       title: 'Inventory',
//       screen: 'Inventory',
//       icon: InventoryIcon,
//       Component: Inventory,
//     },
//     {
//       id: 9,
//       title: 'More',
//       screen: 'Product',
//       icon: ProductIcon,
//       Component: More,
//     },
//   ];

//   // Custom scrollable tab bar component with fixed center button
//   const CustomScrollableTabBar = ({ state, descriptors, navigation }: any) => {
//     const scrollViewRef = useRef<ScrollView>(null);

//     const scrollToTab = (index: number) => {
//       if (scrollViewRef.current) {
//         let scrollToX = 0;
        
//         if (index < 2) {
//           // First 2 tabs (Home, Services) - stay at beginning
//           scrollToX = 0;
//         } else if (index > 2) {
//           // Tabs after center button - calculate more precise positions
//           const adjustedIndex = index - 1; // Account for center button
          
//           // More precise calculation based on actual tab positions
//           if (index === 3) { // Employees
//             scrollToX = responsiveWidth(22) + responsiveWidth(3); // Home + Services width
//           } else if (index === 4) { // Customer
//             scrollToX = responsiveWidth(44) + responsiveWidth(6); // Home + Services + Employees width
//           } else if (index === 5) { // Invoices
//             scrollToX = responsiveWidth(66) + responsiveWidth(9); // Previous tabs width
//           } else if (index === 6) { // Expense
//             scrollToX = responsiveWidth(88) + responsiveWidth(12);
//           } else if (index === 7) { // Inventory
//             scrollToX = responsiveWidth(110) + responsiveWidth(15);
//           } else if (index === 8) { // More
//             scrollToX = responsiveWidth(132) + responsiveWidth(18);
//           }
//         }
        
//         scrollViewRef.current.scrollTo({ x: scrollToX, animated: true });
//       }
//     };

//     useEffect(() => {
//       scrollToTab(state.index);
//     }, [state.index]);

//     return (
//       <View style={[styles.customTabBar, keyboardVisible && { display: 'none' }]}>
//         <ScrollView
//           ref={scrollViewRef}
//           horizontal
//           showsHorizontalScrollIndicator={false}
//           contentContainerStyle={styles.scrollableTabContainer}
//         >
//           {state.routes.map((route: any, index: number) => {
//             const { options } = descriptors[route.key];
//             const isFocused = state.index === index;
//             const tabData = allTabs.find(tab => tab.screen === route.name);

//             if (!tabData) return null;
//             if (index === 2) return null;

//             const onPress = () => {
//               const event = navigation.emit({
//                 type: 'tabPress',
//                 target: route.key,
//                 canPreventDefault: true,
//               });
//               if (!isFocused && !event.defaultPrevented) {
//                 navigation.navigate(route.name);
//               }
//             };

//             return (
//               <View key={index} style={styles.tabContainer}>
//                 <TabButton
//                   item={tabData}
//                   accessibilityState={{ selected: isFocused }}
//                   onPress={onPress}
//                 />
//               </View>
//             );
//           })}
//         </ScrollView>

//         <View style={[styles.centerButtonContainer, keyboardVisible && { display: 'none' }]}>
//           {(() => {
//             const centerTab = state.routes[2];
//             const { options } = descriptors[centerTab.key];
//             const isFocused = state.index === 2;
//             const tabData = allTabs.find(tab => tab.screen === centerTab.name);

//             if (!tabData) return null;

//             const onPress = () => {
//               const event = navigation.emit({
//                 type: 'tabPress',
//                 target: centerTab.key,
//                 canPreventDefault: true,
//               });
//               if (!isFocused && !event.defaultPrevented) {
//                 navigation.navigate(centerTab.name);
//               }
//             };

//             return (
//               <TabButton
//                 item={tabData}
//                 accessibilityState={{ selected: isFocused }}
//                 onPress={onPress}
//               />
//             );
//           })()}
//         </View>
//       </View>
//     );
 
//   };

//   return (
//     <View style={{ backgroundColor: '#ffffff', flex: 1 }}>
//       <View style={styles.screenBackground} />
//       <Tab.Navigator
//         initialRouteName="Home"
//         tabBar={props => <CustomScrollableTabBar {...props} />}
//         screenOptions={{
//           headerShown: false,
//           tabBarHideOnKeyboard: true,
//         }}>
//         {allTabs.map((item, index) => (
//           <Tab.Screen
//             key={index}
//             name={item.screen}
//             component={item.Component}
//             options={{
//               tabBarShowLabel: true,
//               headerShown: false,
//             }}
//           />
//         ))}
//       </Tab.Navigator>
//     </View>
//   );
// };

// export default TabNavigation;

// const styles = StyleSheet.create({
//   customTabBar: {
//     backgroundColor: '#ffffff',
//     height: responsiveHeight(10),
//     borderTopRightRadius: responsiveWidth(10),
//     borderTopLeftRadius: responsiveWidth(10),
//     paddingVertical: 8,
//     elevation: 15,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: -6 },
//     shadowOpacity: 0.25,
//     shadowRadius: 12,
//     borderTopWidth: 0,
 
//     left: 0,
//     right: 0,
//     bottom: 0,
//     position: 'absolute',
//   },
//   screenBackground: {
//     position: 'absolute',
//     top: 0,
//     left: 0,
//     right: 0,
//     bottom: responsiveHeight(10),
//     backgroundColor: '#ffffff',
//   },
//   scrollView: {
//     flex: 1,
//     // backgroundColor: 'green',
//   },
//   scrollableTabContainer: {
 
//     alignItems: 'center',
//   },
//   centerButtonContainer: {
//     position: 'absolute',
//     left: '50%',
//     top: -responsiveHeight(2),
//     transform: [{ translateX: -responsiveWidth(8) }],
//     zIndex: 10,
//     elevation: 12,
//   },
//   tabContainer: {
//     width: responsiveWidth(22),
//     alignItems: 'center',
//     justifyContent: 'center',
 
//     marginHorizontal: responsiveWidth(1.5),
   
//   },
// });
 

import {StyleSheet, Platform, Keyboard, View, ScrollView, TouchableOpacity, Text, Image} from 'react-native';
import React, { useState, useEffect, useRef } from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import Dashboard from '../Dashboard';
import {responsiveHeight, responsiveWidth, responsiveFontSize} from 'react-native-responsive-dimensions';
import TabButton from '../TabButton';
import {Header, Customer} from '../index';
import More from '../More/More';
import CreateInvoice from '../DailySales/CreateInvoice';
import DashboardServices from '../DashBoardService/MainServiceScreen';
import ExpenseCreate from '../ExpenseManagement/ExpenseCreate';
import Inventory from '../Inventory/Inventory';
import InvoicesList from '../DailySales/InvoicesList';
import HomeIcon from '../../assets/Icons/home.png';
import ServicesIcon from '../../assets/Icons/hairdryer.png';
import PeopleIcon from '../../assets/Icons/teamwork.png';
import ProductIcon from '../../assets/Icons/application.png';
import InvoiceIcon from '../../assets/Icons/plus.png';
import CustomerIcon from '../../assets/Icons/businessman.png';
import ExpenseIcon from '../../assets/Icons/expenses.png';
import InventoryIcon from '../../assets/Icons/ready-stock.png';
import InvoicesListIcon from '../../assets/Icons/invoice.png';
import LinearGradient from 'react-native-linear-gradient';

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

  const allTabs = [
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
      title: 'Customers',
      screen: 'Customer',
      icon: CustomerIcon,
      Component: Customer,
    },
    {
      id: 6,
      title: 'Invoices',
      screen: 'InvoicesList',
      icon: InvoicesListIcon,
      Component: InvoicesList,
    },
    {
      id: 7,
      title: 'Expense',
      screen: 'Expense',
      icon: ExpenseIcon,
      Component: ExpenseCreate,
    },
    {
      id: 8,
      title: 'Inventory',
      screen: 'Inventory',
      icon: InventoryIcon,
      Component: Inventory,
    },
    {
      id: 9,
      title: 'More',
      screen: 'Product',
      icon: ProductIcon,
      Component: More,
    },
  ];

  const CustomScrollableTabBar = ({ state, descriptors, navigation }: any) => {
    const scrollViewRef = useRef<ScrollView>(null);

    const scrollToTab = (index: number) => {
      if (scrollViewRef.current) {
        let scrollToX = 0;
        
        if (index < 2) {
          scrollToX = 0;
        } else if (index > 2) {
          const adjustedIndex = index - 1;
          
          if (index === 3) {
            scrollToX = responsiveWidth(22) + responsiveWidth(3);
          } else if (index === 4) {
            scrollToX = responsiveWidth(44) + responsiveWidth(6);
          } else if (index === 5) {
            scrollToX = responsiveWidth(66) + responsiveWidth(9);
          } else if (index === 6) {
            scrollToX = responsiveWidth(88) + responsiveWidth(12);
          } else if (index === 7) {
            scrollToX = responsiveWidth(110) + responsiveWidth(15);
          } else if (index === 8) {
            scrollToX = responsiveWidth(132) + responsiveWidth(18);
          }
        }
        
        scrollViewRef.current.scrollTo({ x: scrollToX, animated: true });
      }
    };

    useEffect(() => {
      scrollToTab(state.index);
    }, [state.index]);

    return (
      <View style={[styles.customTabBar, keyboardVisible && { display: 'none' }]}>
        <ScrollView
          ref={scrollViewRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollableTabContainer}
        >
          {state.routes.map((route: any, index: number) => {
            const { options } = descriptors[route.key];
            const isFocused = state.index === index;
            const tabData = allTabs.find(tab => tab.screen === route.name);

            if (!tabData) return null;
            if (index === 2) return null;

            const onPress = () => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });

              if (!isFocused && !event.defaultPrevented) {
                // Reset CreateInvoice form when navigating away from it
                if (state.index === 2) {
                  navigation.navigate(route.name, { resetCreateInvoice: true });
                } else {
                  navigation.navigate(route.name);
                }
              }
            };

            return (
              <View key={index} style={styles.tabContainer}>
                <TabButton
                  item={tabData}
                  accessibilityState={{ selected: isFocused }}
                  onPress={onPress}
                />
              </View>
            );
          })}
        </ScrollView>

        <View style={[styles.centerButtonContainer, keyboardVisible && { display: 'none' }]}>
          {(() => {
            const centerTab = state.routes[2];
            const { options } = descriptors[centerTab.key];
            const isFocused = state.index === 2;
            const tabData = allTabs.find(tab => tab.screen === centerTab.name);

            if (!tabData) return null;

            const onPress = () => {
              const event = navigation.emit({
                type: 'tabPress',
                target: centerTab.key,
                canPreventDefault: true,
              });

              if (!isFocused && !event.defaultPrevented) {
                // Reset form when clicking the center tab if we're not already on it
                navigation.navigate(centerTab.name, { resetForm: true });
              } else if (isFocused) {
                // If already on CreateInvoice, reset the form
                navigation.navigate(centerTab.name, { resetForm: true });
              }
            };

            return (
              <TabButton
                item={tabData}
                accessibilityState={{ selected: isFocused }}
                onPress={onPress}
              />
            );
          })()}
        </View>
      </View>
    );
  };

  return (
    <View style={{ backgroundColor: '#ffffff', flex: 1 }}>
      <View style={styles.screenBackground} />
      <Tab.Navigator
        initialRouteName="Home"
        tabBar={props => <CustomScrollableTabBar {...props} />}
        screenOptions={{
          headerShown: false,
          tabBarHideOnKeyboard: true,
        }}>
        {allTabs.map((item, index) => (
          <Tab.Screen
            key={index}
            name={item.screen}
            component={item.Component}
            options={{
              tabBarShowLabel: true,
              headerShown: false,
            }}
          />
        ))}
      </Tab.Navigator>
    </View>
  );
};

export default TabNavigation;

const styles = StyleSheet.create({
  customTabBar: {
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
    left: 0,
    right: 0,
    bottom: 0,
    position: 'absolute',
  },
  screenBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: responsiveHeight(10),
    backgroundColor: '#ffffff',
  },
  scrollView: {
    flex: 1,
  },
  scrollableTabContainer: {
    alignItems: 'center',
  },
  centerButtonContainer: {
    position: 'absolute',
    left: '50%',
    top: -responsiveHeight(2),
    transform: [{ translateX: -responsiveWidth(8) }],
    zIndex: 10,
    elevation: 12,
  },
  tabContainer: {
    width: responsiveWidth(22),
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: responsiveWidth(1.5),
  },
});

import { StyleSheet, Platform, Keyboard, View, ScrollView, TouchableOpacity, Text, Image, Modal } from 'react-native';
import React, { useState, useEffect, useRef } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Dashboard from '../Dashboard';
import { responsiveHeight, responsiveWidth, responsiveFontSize } from 'react-native-responsive-dimensions';
import TabButton from '../TabButton';
import { Header, Customer } from '../index';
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
import { useNavigation } from '@react-navigation/native';

const Tab = createBottomTabNavigator();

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

//   const CustomScrollableTabBar = ({ state, descriptors, navigation }: any) => {
//     const scrollViewRef = useRef<ScrollView>(null);

//     const scrollToTab = (index: number) => {
//       if (scrollViewRef.current) {
//         let scrollToX = 0;

//         if (index < 2) {
//           scrollToX = 0;
//         } else if (index > 2) {
//           const adjustedIndex = index - 1;

//           if (index === 3) {
//             scrollToX = responsiveWidth(22) + responsiveWidth(3);
//           } else if (index === 4) {
//             scrollToX = responsiveWidth(44) + responsiveWidth(6);
//           } else if (index === 5) {
//             scrollToX = responsiveWidth(66) + responsiveWidth(9);
//           } else if (index === 6) {
//             scrollToX = responsiveWidth(88) + responsiveWidth(12);
//           } else if (index === 7) {
//             scrollToX = responsiveWidth(110) + responsiveWidth(15);
//           } else if (index === 8) {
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
//                 // Reset CreateInvoice form when navigating away from it
//                 if (state.index === 2) {
//                   navigation.navigate(route.name, { resetCreateInvoice: true });
//                 } else {
//                   navigation.navigate(route.name);
//                 }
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

//             // const onPress = () => {
//             //   const event = navigation.emit({
//             //     type: 'tabPress',
//             //     target: centerTab.key,
//             //     canPreventDefault: true,
//             //   });

//             //   if (!isFocused && !event.defaultPrevented) {
//             //     // Reset form when clicking the center tab if we're not already on it
//             //     navigation.navigate(centerTab.name, { resetForm: true });
//             //   } else if (isFocused) {
//             //     // If already on CreateInvoice, reset the form
//             //     navigation.navigate(centerTab.name, { resetForm: true });
//             //   }
//             // };

//             const onPress = () => {
//               const event = navigation.emit({
//                 type: 'tabPress',
//                 target: route.key,
//                 canPreventDefault: true,
//               });

//               if (route.name === 'Home') {
//                 // Always send a reload param — even if we are already on Home tab
//                 navigation.navigate('Home', { reload: Date.now() });
//                 return;
//               }

//               if (!isFocused && !event.defaultPrevented) {
//                 if (state.index === 2) {
//                   navigation.navigate(route.name, { resetCreateInvoice: true });
//                 } else {
//                   navigation.navigate(route.name);
//                 }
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

const TabNavigation = () => {
  const navigation = useNavigation();
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [pendingRoute, setPendingRoute] = useState<any>(null);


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

  // const allTabs = [
  //   {
  //     id: 1,
  //     title: 'Home',
  //     screen: 'Home',
  //     icon: HomeIcon,
  //     Component: Dashboard,
  //   },
  //   {
  //     id: 2,
  //     title: 'Services',
  //     screen: 'MainServiceScreen',
  //     icon: ServicesIcon,
  //     Component: DashboardServices,
  //   },
  //   {
  //     id: 3,
  //     title: 'Add Invoice',
  //     screen: 'Invoice',
  //     icon: InvoiceIcon,
  //     Component: CreateInvoice,
  //     special: true,
  //   },
  //   {
  //     id: 4,
  //     title: 'Employees',
  //     screen: 'Employee',
  //     icon: PeopleIcon,
  //     Component: Header,
  //   },
  //   {
  //     id: 5,
  //     title: 'Customers',
  //     screen: 'Customer',
  //     icon: CustomerIcon,
  //     Component: Customer,
  //   },
  //   {
  //     id: 6,
  //     title: 'Invoices',
  //     screen: 'InvoicesList',
  //     icon: InvoicesListIcon,
  //     Component: InvoicesList,
  //   },
  //   {
  //     id: 7,
  //     title: 'Expense',
  //     screen: 'Expense',
  //     icon: ExpenseIcon,
  //     Component: ExpenseCreate,
  //   },
  //   {
  //     id: 8,
  //     title: 'Inventory',
  //     screen: 'Inventory',
  //     icon: InventoryIcon,
  //     Component: Inventory,
  //   },
  //   {
  //     id: 9,
  //     title: 'More',
  //     screen: 'Product',
  //     icon: ProductIcon,
  //     Component: More,
  //   },
  // ];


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
      title: 'Customers',
      screen: 'Customer',
      icon: CustomerIcon,
      Component: Customer,
    },
    {
      id: 5,
      title: 'Invoices',
      screen: 'InvoicesList',
      icon: InvoicesListIcon,
      Component: InvoicesList,
    },
  ];


  // const CustomScrollableTabBar = ({ state, descriptors, navigation }: any) => {
  //   const scrollViewRef = useRef<ScrollView>(null);

  //   const scrollToTab = (index: number) => {
  //     if (scrollViewRef.current) {
  //       let scrollToX = 0;

  //       if (index < 2) {
  //         scrollToX = 0;
  //       } else if (index > 2) {
  //         const adjustedIndex = index - 1;

  //         if (index === 3) {
  //           scrollToX = responsiveWidth(22) + responsiveWidth(3);
  //         } else if (index === 4) {
  //           scrollToX = responsiveWidth(44) + responsiveWidth(6);
  //         } else if (index === 5) {
  //           scrollToX = responsiveWidth(66) + responsiveWidth(9);
  //         } else if (index === 6) {
  //           scrollToX = responsiveWidth(88) + responsiveWidth(12);
  //         } else if (index === 7) {
  //           scrollToX = responsiveWidth(110) + responsiveWidth(15);
  //         } else if (index === 8) {
  //           scrollToX = responsiveWidth(132) + responsiveWidth(18);
  //         }
  //       }

  //       scrollViewRef.current.scrollTo({ x: scrollToX, animated: true });
  //     }
  //   };

  //   useEffect(() => {
  //     scrollToTab(state.index);
  //   }, [state.index]);

  //   return (
  //     <View style={[styles.customTabBar, keyboardVisible && { display: 'none' }]}>
  //       <ScrollView
  //         ref={scrollViewRef}
  //         horizontal
  //         showsHorizontalScrollIndicator={false}
  //         contentContainerStyle={styles.scrollableTabContainer}
  //       >
  //         {state.routes.map((route: any, index: number) => {
  //           const { options } = descriptors[route.key];
  //           const isFocused = state.index === index;
  //           const tabData = allTabs.find(tab => tab.screen === route.name);

  //           if (!tabData) return null;
  //           if (index === 2) return null;

  //           // const onPress = () => {
  //           //   const event = navigation.emit({
  //           //     type: 'tabPress',
  //           //     target: route.key,
  //           //     canPreventDefault: true,
  //           //   });

  //           //   if (!isFocused && !event.defaultPrevented) {
  //           //     // Check if it's Home tab - always reload
  //           //     if (route.name === 'Home') {
  //           //       navigation.navigate('Home', { reload: Date.now() });
  //           //       return;
  //           //     }

  //           //     // Reset CreateInvoice form when navigating away from it
  //           //     if (state.index === 'Invoice') {
  //           //       navigation.navigate(route.name, { resetCreateInvoice: true });
  //           //     } else {
  //           //       navigation.navigate(route.name);
  //           //     }
  //           //   } else if (isFocused && route.name === 'Home') {
  //           //     // If already on Home tab and clicked again, reload
  //           //     navigation.navigate('Home', { reload: Date.now() });
  //           //   }
  //           // };

  //           const onPress = () => {
  //             const event = navigation.emit({
  //               type: 'tabPress',
  //               target: route.key,
  //               canPreventDefault: true,
  //             });

  //             if (!isFocused && !event.defaultPrevented) {
  //               // Agar abhi CreateInvoice me ho aur dusre tab pe jaana chahe
  //               if (state.routes[state.index].name === 'Invoice') {
  //                 setPendingRoute(route.name);   // pehle route save karo
  //                 setShowConfirmModal(true);     // confirm modal dikhao
  //                 return;
  //               }

  //               if (route.name === 'Home') {
  //                 navigation.navigate('Home', { reload: Date.now() });
  //                 return;
  //               }

  //               navigation.navigate(route.name);
  //             } else if (isFocused && route.name === 'Home') {
  //               navigation.navigate('Home', { reload: Date.now() });
  //             }
  //           };

  //           return (
  //             <View key={index} style={styles.tabContainer}>
  //               <TabButton
  //                 item={tabData}
  //                 accessibilityState={{ selected: isFocused }}
  //                 onPress={onPress}
  //               />
  //             </View>
  //           );
  //         })}
  //       </ScrollView>

  //       <View style={[styles.centerButtonContainer, keyboardVisible && { display: 'none' }]}>
  //         {(() => {
  //           const centerTab = state.routes[2];
  //           const { options } = descriptors[centerTab.key];
  //           const isFocused = state.index === 2;
  //           const tabData = allTabs.find(tab => tab.screen === centerTab.name);

  //           if (!tabData) return null;

  //           const onPress = () => {
  //             const event = navigation.emit({
  //               type: 'tabPress',
  //               target: centerTab.key,
  //               canPreventDefault: true,
  //             });

  //             // if (!isFocused && !event.defaultPrevented) {
  //             //   // Reset CreateInvoice form when navigating to it from other tabs
  //             //   if (state.index === 2) {
  //             //     navigation.navigate(centerTab.name, { resetCreateInvoice: true });
  //             //   } else {
  //             //     navigation.navigate(centerTab.name);
  //             //   }
  //             // } else if (isFocused) {
  //             //   // If already on CreateInvoice tab, reset the form
  //             //   navigation.navigate(centerTab.name, { resetForm: true });
  //             // }


  //             // if (!isFocused && !event.defaultPrevented) {
  //             //   navigation.navigate(centerTab.name, { resetCreateInvoice: true });
  //             // } else if (isFocused) {
  //             //   navigation.navigate(centerTab.name, { resetForm: true });
  //             // }

  //             if (!isFocused && !event.defaultPrevented) {
  //               // Agar abhi CreateInvoice me ho aur fir AddInvoice button dabaye → direct navigate
  //               if (state.routes[state.index].name === 'Invoice') {
  //                 navigation.navigate(centerTab.name, { resetCreateInvoice: true });
  //               } else {
  //                 navigation.navigate(centerTab.name, { resetCreateInvoice: true });
  //               }
  //             } else if (isFocused) {
  //               navigation.navigate(centerTab.name, { resetForm: true });
  //             }

  //           };

  //           return (
  //             <TabButton
  //               item={tabData}
  //               accessibilityState={{ selected: isFocused }}
  //               onPress={onPress}
  //             />
  //           );
  //         })()}
  //       </View>
  //     </View>
  //   );
  // };

  const CustomTabBar = ({ state, descriptors, navigation }: any) => {
    return (
      <View style={[styles.customTabBar, keyboardVisible && { display: 'none' }]}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-around', flex: 1 }}>
          {state.routes.map((route: any, index: number) => {
            const { options } = descriptors[route.key];
            const isFocused = state.index === index;
            const tabData = allTabs.find(tab => tab.screen === route.name);
            if (!tabData) return null;

            // Center Add Invoice button special handling
            if (index === 2) {
              return (
                <TabButton
                  key={index}
                  item={tabData}
                  accessibilityState={{ selected: isFocused }}
                  onPress={() => {
                    navigation.navigate(tabData.screen, { resetCreateInvoice: true });
                  }}
                />
              );
            }

            const onPress = () => {
              if (!isFocused) {
                if (state.routes[state.index].name === 'Invoice') {
                  setPendingRoute(route.name);
                  setShowConfirmModal(true);
                  return; // Stop immediate navigation till confirm
                }
                if (route.name === 'Home') {
                  navigation.navigate('Home', { reload: Date.now() });
                  return;
                }
                navigation.navigate(route.name);
              } else if (isFocused && route.name === 'Home') {
                navigation.navigate('Home', { reload: Date.now() });
              }
            };

            return (
              <TabButton
                key={index}
                item={tabData}
                accessibilityState={{ selected: isFocused }}
                onPress={onPress}
              />
            );
          })}
        </View>
      </View>
    );
  };


  return (
    <View style={{ backgroundColor: '#ffffff', flex: 1 }}>
      <View style={styles.screenBackground} />
      {/* <Tab.Navigator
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
      </Tab.Navigator> */}
      <Tab.Navigator
        initialRouteName="Home"
        tabBar={props => <CustomTabBar {...props} />}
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

        {/* Hidden drawer-only screens */}
        <Tab.Screen
          name="Employee"
          component={Header}
          options={{ tabBarButton: () => null }}
        />
        <Tab.Screen
          name="Expense"
          component={ExpenseCreate}
          options={{ tabBarButton: () => null }}
        />
        <Tab.Screen
          name="Inventory"
          component={Inventory}
          options={{ tabBarButton: () => null }}
        />
        <Tab.Screen
          name="More"
          component={More}
          options={{ tabBarButton: () => null }}
        />

      </Tab.Navigator>

      {showConfirmModal && (
        <View style={{
          position: 'absolute',
          top: 0, bottom: 0, left: 0, right: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <View style={{
            backgroundColor: '#fff',
            padding: responsiveWidth(6),
            borderRadius: responsiveWidth(4),
            marginHorizontal: responsiveWidth(5),
            width: '80%'
          }}>
            <Text style={{
              fontSize: responsiveFontSize(2),
              color: '#2D2D2D',
              textAlign: 'center',
              marginBottom: responsiveHeight(3),
              fontWeight: '600',
            }}>
              Are you sure you want to switch to another tab?
            </Text>
            <View style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              width: '100%',
              gap: responsiveWidth(3),
            }}>
              <TouchableOpacity
                onPress={() => {
                  setShowConfirmModal(false);
                  setPendingRoute(null);
                }}
                style={{
                  flex: 1,
                  height: responsiveHeight(5.5),
                  borderRadius: responsiveWidth(2),
                  justifyContent: 'center',
                  alignItems: 'center',
                  backgroundColor: '#f2f2f2',
                }}
              >
                <Text style={{
                  color: '#888282',
                  fontSize: responsiveFontSize(1.8),
                  fontWeight: '700',
                }}>No</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  if (pendingRoute) {
                    navigation.navigate('MainTabs', {
                      screen: pendingRoute,
                      // params: { showDeletedToast: true }
                      params: {}
                    });
                  }
                  setShowConfirmModal(false);
                  setPendingRoute(null);
                }}

                style={{
                  flex: 1,
                  height: responsiveHeight(5.5),
                  borderRadius: responsiveWidth(2),
                  justifyContent: 'center',
                  alignItems: 'center',
                  backgroundColor: '#E194D3',
                }}
              >
                <Text style={{
                  color: '#fff',
                  fontSize: responsiveFontSize(1.8),
                  fontWeight: '700',
                }}>Yes</Text>
              </TouchableOpacity>

            </View>
          </View>
        </View>
      )}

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
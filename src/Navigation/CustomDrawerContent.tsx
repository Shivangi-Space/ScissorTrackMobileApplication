import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Platform,
} from 'react-native';
import {
  DrawerContentScrollView,
  DrawerItemList,
  DrawerContentComponentProps,
} from '@react-navigation/drawer';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { AuthContext } from '../Screens/Context/authContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

const APP_VERSION = '1.0.0';

// const CustomDrawerContent = (props: DrawerContentComponentProps) => {
//   const navigation = useNavigation();
//   const [org, setOrg]: any = React.useContext(AuthContext);
//   const [currentSalonData, setCurrentSalonData] = useState<any>(null);
//   const [activeRoute, setActiveRoute] = useState<string>('');
//   const logoSource = currentSalonData?.Logo || currentSalonData?.logo || currentSalonData?.salonLogo ? 
//     { uri: currentSalonData?.Logo || currentSalonData?.logo || currentSalonData?.salonLogo } : null;

//   // Function to fetch current salon data
//   const fetchCurrentSalonData = async () => {
//     try {
//       const salonId = await AsyncStorage.getItem('salonId');
//       if (salonId) {
//         const salonData = await AsyncStorage.getItem(`salon_${salonId}`);
//         if (salonData) {
//           const parsedData = JSON.parse(salonData);
//           setCurrentSalonData(parsedData);
//           // Update context if needed
//           if (setOrg) {
//             setOrg(parsedData);
//           }
//         } else {
//           // If no salon data found, clear the current data
//           setCurrentSalonData(null);
//           if (setOrg) {
//             setOrg({});
//           }
//         }
//       } else {
//         // If no salonId, clear the current data
//         setCurrentSalonData(null);
//         if (setOrg) {
//           setOrg({});
//         }
//       }
//     } catch (error) {
//       console.error('Error fetching salon data:', error);
//       // On error, clear the current data
//       setCurrentSalonData(null);
//       if (setOrg) {
//         setOrg({});
//       }
//     }
//   };

//   // Use useFocusEffect to refresh data when drawer is opened
//   useFocusEffect(
//     React.useCallback(() => {
//       fetchCurrentSalonData();
      
//       // Update active route when drawer is opened
//       const state = props.state;
//       const focusedRoute = state.routeNames[state.index];
      
//       if (focusedRoute === 'MainTabs') {
//         const mainTabsState = state.routes.find(route => route.name === 'MainTabs')?.state;
//         if (mainTabsState && mainTabsState.routeNames && mainTabsState.index !== undefined) {
//           const activeTabName = mainTabsState.routeNames[mainTabsState.index];
          
//           // Map tab names to drawer route names
//           const tabToDrawerMap: { [key: string]: string } = {
//             'Home': 'MainTabs',
//             'MainServiceScreen': 'Services',
//             'Employee': 'Employees',
//             'InvoicesList': 'Invoices',
//             'Customer': 'Customers',
//             'Expense': 'Expenses',
//             'Inventory': 'Inventory',
//             'Product': 'MainTabs',
//             'Invoice': 'MainTabs',
//           };
          
//           setActiveRoute(tabToDrawerMap[activeTabName] || 'MainTabs');
//         } else {
//           setActiveRoute('MainTabs');
//         }
//       } else {
//         setActiveRoute(focusedRoute);
//       }
//     }, [props.state])
//   );

//   // Helper to check if route is focused/selected
//   const isRouteActive = (routeName: string) => {
//     return activeRoute === routeName;
//   };

//   const handleLogout = () => {
//     // Add your logout logic here
//     console.log('Logout pressed');
//   };

//   const capitalizeFirstLetter = (str: string) => {
//     if (!str) return '';
//     return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
//   };
  

//   return (
//     <View style={{ flex: 1, backgroundColor: '#fff' }}>
//       <View style={styles.drawerHeaderNew}>
//         {logoSource ? (
//           <Image source={logoSource} style={styles.logoCircle} resizeMode="cover" />
//         ) : (
//           <View style={styles.logoCircleFallback}>
//             <Text style={styles.logoInitials}>
//               {currentSalonData?.salonName?.split(' ').map((word: string) => word.charAt(0).toUpperCase()).join('') || 'ST'}
//             </Text>
//           </View>
//         )}
//         <Text style={styles.salonName}>
//           {capitalizeFirstLetter(currentSalonData?.salonName || '') || 'Salon Name'}
//         </Text>
//       </View>
//       <View style={styles.divider} />
//       <View style={styles.menuSection}>
//         {props.state.routes.map((route, idx) => {
//           const label = props.descriptors[route.key].options.drawerLabel || route.name;
//           const icon = props.descriptors[route.key].options.drawerIcon as ((props: { focused: boolean; color: string; size: number }) => React.ReactNode) | undefined;
//           const isActive = isRouteActive(route.name);
//           return (
//             <TouchableOpacity
//               key={route.key}
//               style={[styles.menuItem, isActive && styles.menuItemActive]}
//               onPress={() => {
//                 // Close drawer first
//                 props.navigation.closeDrawer();
//                 // Then navigate to the specific tab within MainTabs
//                 setTimeout(() => {
//                   if (route.name === 'MainTabs') {
//                     console.log('Navigating to Dashboard (Home tab)');
//                     props.navigation.navigate('MainTabs', { screen: 'Home' });
//                   } else if (route.name === 'Services') {
//                     props.navigation.navigate('MainTabs', { screen: 'MainServiceScreen' });
//                   } else if (route.name === 'Employees') {
//                     props.navigation.navigate('MainTabs', { screen: 'Employee' });
//                   } else if (route.name === 'Invoices') {
//                     props.navigation.navigate('MainTabs', { screen: 'InvoicesList' });
//                   } else if (route.name === 'Customers') {
//                     props.navigation.navigate('MainTabs', { screen: 'Customer' });
//                   } else if (route.name === 'Expenses') {
//                     props.navigation.navigate('MainTabs', { screen: 'Expense' });
//                   } else if (route.name === 'Inventory') {
//                     props.navigation.navigate('MainTabs', { screen: 'Inventory' });
//                   } else {
//                     props.navigation.navigate(route.name);
//                   }
//                   console.log(`Navigated to: ${route.name}`);
//                 }, 100);
//               }}
//               activeOpacity={0.7}
//             >
//               {icon && icon({ focused: isActive, color: isActive ? '#7B61FF' : '#888', size: 20 })}
//               <Text style={[styles.menuText, isActive && styles.menuTextActive]}>
//                 {typeof label === 'string' ? label : route.name}
//               </Text>
//             </TouchableOpacity>
//           );
//         })}
//       </View>
//       <View style={styles.divider} />
//       <View style={styles.bottomSectionNew}>
//         <Text style={styles.versionText}>Version {APP_VERSION}</Text>
//       </View>
//     </View>
//   );
// };

const CustomDrawerContent = (props: DrawerContentComponentProps) => {
  const navigation = useNavigation();
  const [org, setOrg]: any = React.useContext(AuthContext);
  const [currentSalonData, setCurrentSalonData] = useState<any>(null);
  const [activeRoute, setActiveRoute] = useState<string>('');
  const logoSource =
    currentSalonData?.Logo || currentSalonData?.logo || currentSalonData?.salonLogo
      ? { uri: currentSalonData?.Logo || currentSalonData?.logo || currentSalonData?.salonLogo }
      : null;

  const fetchCurrentSalonData = async () => {
    try {
      const salonId = await AsyncStorage.getItem('salonId');
      if (salonId) {
        const salonData = await AsyncStorage.getItem(`salon_${salonId}`);
        if (salonData) {
          const parsedData = JSON.parse(salonData);
          setCurrentSalonData(parsedData);
          if (setOrg) setOrg(parsedData);
        } else {
          setCurrentSalonData(null);
          if (setOrg) setOrg({});
        }
      } else {
        setCurrentSalonData(null);
        if (setOrg) setOrg({});
      }
    } catch (error) {
      console.error('Error fetching salon data:', error);
      setCurrentSalonData(null);
      if (setOrg) setOrg({});
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      fetchCurrentSalonData();

      const state = props.state;
      const focusedRoute = state.routeNames[state.index];

      if (focusedRoute === 'MainTabs') {
        const mainTabsState = state.routes.find(route => route.name === 'MainTabs')?.state;
        if (mainTabsState && mainTabsState.routeNames && mainTabsState.index !== undefined) {
          const activeTabName = mainTabsState.routeNames[mainTabsState.index];

          const tabToDrawerMap: { [key: string]: string } = {
            Home: 'MainTabs',
            MainServiceScreen: 'Services',
            Employee: 'Employees',
            InvoicesList: 'Invoices',
            Customer: 'Customers',
            Expense: 'Expenses',
            Inventory: 'Inventory',
            MoreScreen: 'More', // ✅ Added for More Screen
            Product: 'MainTabs',
            Invoice: 'MainTabs',
          };

          setActiveRoute(tabToDrawerMap[activeTabName] || 'MainTabs');
        } else {
          setActiveRoute('MainTabs');
        }
      } else {
        setActiveRoute(focusedRoute);
      }
    }, [props.state])
  );

  const isRouteActive = (routeName: string) => activeRoute === routeName;

  const capitalizeFirstLetter = (str: string) =>
    !str ? '' : str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();

  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <View style={styles.drawerHeaderNew}>
        {/* {logoSource ? (
          <Image source={logoSource} style={styles.logoCircle} resizeMode="cover" />
        ) : (
          <View style={styles.logoCircleFallback}>
            <Text style={styles.logoInitials}>
              {currentSalonData?.salonName
                ?.split(' ')
                .map((word: string) => word.charAt(0).toUpperCase())
                .join('') || 'ST'}
            </Text>
          </View>
        )} */}

<TouchableOpacity
          onPress={() =>
            navigation.navigate('SalonProfile', {
              salonData: {
                salonName: currentSalonData?.salonName || '',
                phoneNumber: currentSalonData?.phoneNumber || '',
                email: currentSalonData?.email || '',
                country: currentSalonData?.country || '',
                state: currentSalonData?.state || '',
                city: currentSalonData?.city || '',
                landmark: currentSalonData?.landmark || '',
                shopNumber: currentSalonData?.shopNumber || '',
                pincode: currentSalonData?.pincode || '',
                address: currentSalonData?.address || '',
                salonLogo: currentSalonData?.salonLogo || currentSalonData?.logo || currentSalonData?.Logo || null,
              }
            })
          }
        >
          {logoSource ? (
            <Image source={logoSource} style={styles.logoCircle} resizeMode="cover" />
          ) : (
            <View style={styles.logoCircleFallback}>
              <Text style={styles.logoInitials}>
                {currentSalonData?.salonName
                  ?.split(' ')
                  .map((word: string) => word.charAt(0).toUpperCase())
                  .join('') || 'ST'}
              </Text>
            </View>
          )}
        </TouchableOpacity>
        <Text style={styles.salonName}>
          {capitalizeFirstLetter(currentSalonData?.salonName || '') || 'Salon Name'}
        </Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.menuSection}>
        {props.state.routes.map((route, idx) => {
          const label =
            props.descriptors[route.key].options.drawerLabel || route.name;
          const icon = props.descriptors[route.key].options.drawerIcon as
            | ((props: { focused: boolean; color: string; size: number }) => React.ReactNode)
            | undefined;
          
          const isActive = isRouteActive(route.name);

          // ✅ Logic to insert "More" tab after Inventory tab
          if (route.name === 'Inventory') {
            return (
              <React.Fragment key={route.key}>
                {/* Original Inventory menu */}
                <TouchableOpacity
                  style={[styles.menuItem, isActive && styles.menuItemActive]}
                  onPress={() => {
                    props.navigation.closeDrawer();
                    setTimeout(() => {
                      props.navigation.navigate('MainTabs', { screen: 'Inventory' });
                    }, 100);
                  }}
                  activeOpacity={0.7}
                >
                  {icon && icon({ focused: isActive, color: isActive ? '#7B61FF' : '#888', size: 20 })}
                  <Text style={[styles.menuText, isActive && styles.menuTextActive]}>
                    {typeof label === 'string' ? label : route.name}
                  </Text>
                </TouchableOpacity>

                {/* ✅ Added More Screen menu item right after Inventory */}
                <TouchableOpacity
                  style={[
                    styles.menuItem,
                    isRouteActive('More') && styles.menuItemActive
                  ]}
                  onPress={() => {
                    props.navigation.closeDrawer();
                    setTimeout(() => {
                      props.navigation.navigate('MainTabs', { screen: 'MoreScreen' }); // Your "More" tab screen name
                    }, 100);
                  }}
                  activeOpacity={0.7}
                >
                  {props.descriptors[route.key].options.drawerIcon &&
                    props.descriptors[route.key].options.drawerIcon({
                      focused: isRouteActive('More'),
                      color: isRouteActive('More') ? '#7B61FF' : '#888',
                      size: 20,
                    })}
                  <Text
                    style={[
                      styles.menuText,
                      isRouteActive('More') && styles.menuTextActive,
                    ]}
                  >
                    More
                  </Text>
                </TouchableOpacity>
              </React.Fragment>
            );
          }

          // All other routes
          return (
            <TouchableOpacity
              key={route.key}
              style={[styles.menuItem, isActive && styles.menuItemActive]}
              onPress={() => {
                props.navigation.closeDrawer();
                setTimeout(() => {
                  if (route.name === 'MainTabs') {
                    props.navigation.navigate('MainTabs', { screen: 'Home' });
                  } else if (route.name === 'Services') {
                    props.navigation.navigate('MainTabs', { screen: 'MainServiceScreen' });
                  } else if (route.name === 'Employees') {
                    props.navigation.navigate('MainTabs', { screen: 'Employee' });
                  } else if (route.name === 'Invoices') {
                    props.navigation.navigate('MainTabs', { screen: 'InvoicesList' });
                  } else if (route.name === 'Customers') {
                    props.navigation.navigate('MainTabs', { screen: 'Customer' });
                  } else if (route.name === 'Expenses') {
                    props.navigation.navigate('MainTabs', { screen: 'Expense' });
                  } else {
                    props.navigation.navigate(route.name);
                  }
                }, 100);
              }}
              activeOpacity={0.7}
            >
              {icon && icon({ focused: isActive, color: isActive ? '#7B61FF' : '#888', size: 20 })}
              <Text style={[styles.menuText, isActive && styles.menuTextActive]}>
                {typeof label === 'string' ? label : route.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.divider} />
      <View style={styles.bottomSectionNew}>
        <Text style={styles.versionText}>Version {APP_VERSION}</Text>
      </View>
    </View>
  );
};


const styles = StyleSheet.create({
  drawerHeaderNew: {
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? responsiveHeight(6) : responsiveHeight(4),
    paddingBottom: responsiveHeight(2),
    backgroundColor: '#fff',
  },
  logoCircle: {
    width: responsiveWidth(22),
    height: responsiveWidth(22),
    borderRadius: responsiveWidth(11),
    backgroundColor: '#fff',
    marginBottom: responsiveHeight(1),
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  logoCircleFallback: {
    width: responsiveWidth(22),
    height: responsiveWidth(22),
    borderRadius: responsiveWidth(11),
    backgroundColor: '#E0E0E0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: responsiveHeight(1),
  },
  logoInitials: {
    fontSize: responsiveFontSize(3.5),
    fontWeight: 'bold',
    color: '#7B61FF',
  },
  salonName: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: '700',
    color: '#222',
    marginTop: responsiveHeight(1),
    marginBottom: responsiveHeight(0.5),
    textAlign: 'center',
  },
  statusText: {
    fontSize: responsiveFontSize(1.5),
    color: '#888',
    marginBottom: responsiveHeight(1),
    textAlign: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginHorizontal: responsiveWidth(6),
    marginVertical: responsiveHeight(1),
  },
  menuSection: {
    marginTop: responsiveHeight(1),
    flex: 1,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: responsiveHeight(1.5),
    paddingHorizontal: responsiveWidth(6),
    borderRadius: 24,
    marginVertical: responsiveHeight(0.5),
  },
  menuItemActive: {
    backgroundColor: '#F3F0FF',
    shadowColor: '#7B61FF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  menuText: {
    fontSize: responsiveFontSize(2),
    color: '#222',
    marginLeft: responsiveWidth(3),
    fontWeight: '500',
  },
  menuTextActive: {
    color: '#7B61FF',
    fontWeight: '700',
  },
  bottomSectionNew: {
    alignItems: 'center',
    paddingVertical: responsiveHeight(2),
  },
  versionText: {
    color: '#888',
    fontSize: responsiveFontSize(1.7),
    fontWeight: '500',
  },
});

export default CustomDrawerContent; 
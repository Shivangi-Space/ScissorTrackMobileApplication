import React from 'react';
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
import { useNavigation } from '@react-navigation/native';
import { AuthContext } from '../Screens/Context/authContext';

const APP_VERSION = '1.0.0';

const CustomDrawerContent = (props: DrawerContentComponentProps) => {
  const navigation = useNavigation();
  const [org, setOrg]: any = React.useContext(AuthContext);
  const logoSource = org?.Logo ? { uri: org.Logo } : null;

  // Helper to check if route is focused/selected
  const isRouteActive = (routeName: string) => {
    const state = props.state;
    const focusedRoute = state.routeNames[state.index];
    return focusedRoute === routeName;
  };

  const handleLogout = () => {
    // Add your logout logic here
    console.log('Logout pressed');
  };

<<<<<<< HEAD
=======
  const capitalizeFirstLetter = (str) => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
  };
  

>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <View style={styles.drawerHeaderNew}>
        {logoSource ? (
          <Image source={logoSource} style={styles.logoCircle} resizeMode="cover" />
        ) : (
          <View style={styles.logoCircleFallback}>
            <Text style={styles.logoInitials}>
              {org?.salonName?.split(' ').map((word: string) => word.charAt(0).toUpperCase()).join('') || 'ST'}
            </Text>
          </View>
        )}
<<<<<<< HEAD
        <Text style={styles.salonName}>{org?.salonName.charAt(0)
          .toUpperCase() + org.salonName.slice(1) || 'No  salon Added'}</Text>
=======
        <Text style={styles.salonName}>
          {/* {org?.salonName.charAt(0)
          .toUpperCase() + org.salonName.slice(0) || 'Kaya Salon'} */}
          {capitalizeFirstLetter(org?.salonName)}
          </Text>
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
        {/* <Text style={styles.statusText}>Loading...</Text> */}
      </View>
      <View style={styles.divider} />
      <View style={styles.menuSection}>
        {props.state.routes.map((route, idx) => {
          const label = props.descriptors[route.key].options.drawerLabel || route.name;
          const icon = props.descriptors[route.key].options.drawerIcon;
          const isActive = isRouteActive(route.name);
          return (
            <TouchableOpacity
              key={route.key}
              style={[styles.menuItem, isActive && styles.menuItemActive]}
              onPress={() => props.navigation.navigate(route.name)}
              activeOpacity={0.7}
            >
              {icon ? icon({ focused: isActive, color: isActive ? '#7B61FF' : '#888', size: 20 }) : null}
              <Text style={[styles.menuText, isActive && styles.menuTextActive]}>{label}</Text>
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
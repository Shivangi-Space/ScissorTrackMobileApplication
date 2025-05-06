import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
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

const CustomDrawerContent = (props: DrawerContentComponentProps) => {
  const navigation = useNavigation();
  const [org, setOrg]: any = React.useContext(AuthContext);

  const handleLogout = () => {
    // Add your logout logic here
    console.log('Logout pressed');
  };

  return (
    <DrawerContentScrollView {...props}>
      <View style={styles.drawerHeader}>
        <View style={styles.profileSection}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarText}>
              {org?.salonName?.split(' ').map((word: string) => word.charAt(0).toUpperCase()).join('') || 'ST'}
            </Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{org?.salonName || 'ScissorTrack'}</Text>
            <Text style={styles.profileEmail}>{org?.salonEmail || 'admin@scissortrack.com'}</Text>
          </View>
        </View>
      </View>

      <View style={styles.drawerSection}>
        <DrawerItemList {...props} />
      </View>

      <View style={styles.bottomSection}>
        <TouchableOpacity 
          style={styles.drawerItem}
          onPress={() => navigation.navigate('SalonProfile')}
        >
          <Icon name="settings" size={24} color="#666" />
          <Text style={styles.drawerItemText}>Settings</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.drawerItem}
          onPress={() => navigation.navigate('Support')}
        >
          <Icon name="help" size={24} color="#666" />
          <Text style={styles.drawerItemText}>Help & Support</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.drawerItem}
          onPress={handleLogout}
        >
          <Icon name="logout" size={24} color="#666" />
          <Text style={styles.drawerItemText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </DrawerContentScrollView>
  );
};

const styles = StyleSheet.create({
  drawerHeader: {
    padding: 20,
    backgroundColor: '#9C51B6',
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#9C51B6',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.8,
  },
  drawerSection: {
    marginTop: 15,
  },
  bottomSection: {
    marginTop: 'auto',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  drawerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  drawerItemText: {
    fontSize: 16,
    marginLeft: 15,
    color: '#666',
  },
});

export default CustomDrawerContent; 
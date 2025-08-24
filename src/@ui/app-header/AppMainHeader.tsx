import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

import { useNavigation } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { responsiveFontSize, responsiveWidth, responsiveHeight } from 'react-native-responsive-dimensions';

interface AppMainHeaderProps {
  title: string;
  leftButtonType?: 'menu' | 'back' | 'none'; //default menu
  showSalonInfo?: boolean;
  salonLogoUri?: string | null;
}

const AppMainHeader: React.FC<AppMainHeaderProps> = ({ title, leftButtonType = 'menu', showSalonInfo, salonLogoUri }) => {
  const navigation = useNavigation<any>();

  const renderLeftButton = () => {
    if (leftButtonType === 'back') {
      return (
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Image
            source={require('../../assets/Icons/arrowleft.png')}
            style={{ width: 28, height: 28 }}
          />
        </TouchableOpacity>
      );
    }

    if (leftButtonType === 'menu') {
      return (
        <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.menuButton}>
          <MaterialIcons name="menu" size={28} color="#fff" />
        </TouchableOpacity>
      );
    }

    return null;
  };

  // return (
  //   <LinearGradient
  //     colors={['#E194D3', '#273186']}
  //     start={{ x: 0.65, y: 0.95 }}
  //     end={{ x: 0.41, y: 0.01 }}
  //     locations={[0, 1]}
  //     style={styles.headerGradient}
  //   >
  //     <View style={styles.header}>
  //       {renderLeftButton()}
  //       <View style={styles.headerContent}>
  //         <Text style={styles.headerTitle}>{title}</Text>
  //       </View>
  //     </View>
  //   </LinearGradient>
  // );

  return (
    <LinearGradient
      colors={['#E194D3', '#273186']}
      start={{ x: 0.65, y: 0.95 }}
      end={{ x: 0.41, y: 0.01 }}
      locations={[0, 1]}
      style={styles.headerGradient}
    >
      <View style={styles.header}>
        {renderLeftButton()}
        
        {/* Center content */}
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>{title}</Text>
        </View>

        {/* Show profile icon only if showSalonInfo is true */}
        {showSalonInfo && (
          <TouchableOpacity
            onPress={() => navigation.navigate('SalonProfile')}
            style={styles.profileButton}
          >
            {salonLogoUri ? (
              <Image
                source={{ uri: salonLogoUri }}
                style={{ width: 20, height: 20, borderRadius: 12 }}
                resizeMode="cover"
              />
            ) : (
              <MaterialIcons name="person" size={18} color="#fff" />
            )}
          </TouchableOpacity>
        )}
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  headerGradient: {
    paddingTop: responsiveHeight(2),
    paddingBottom: responsiveHeight(3),
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuButton: {
    marginLeft: responsiveWidth(4),
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButton: {
    marginLeft: responsiveWidth(3.5),
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: responsiveFontSize(2.4),
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },

  // Newly added
  profileButton: {
    position: 'absolute',
    right: responsiveWidth(3.5),
    padding: 8,
    marginLeft: 10,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
});

export default AppMainHeader;
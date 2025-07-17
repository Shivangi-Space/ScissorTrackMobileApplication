import React from "react";
import {
    View, 
    Text,
    TouchableOpacity,
    StyleSheet,
    Image
} from 'react-native';
import LinearGradient from "react-native-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {
    responsiveFontSize,
    responsiveHeight,
    responsiveWidth
} from 'react-native-responsive-dimensions';

interface HeaderProps {
    title: string;
    subtitle?: string;
    onBackPress?: () => void;
    renderRight?: React.ReactNode;
  }
  
  export default function AppProfileScreenHeader({
    title,
    subtitle,
    onBackPress,
    renderRight,
  }: HeaderProps) {
    const navigation = useNavigation();
  
    const capitalizeFirstLetter = (str?: string) => {
      if (!str) return '';
      return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
    };
  
    return (
      <LinearGradient
        colors={['#E194D3', '#273186']}
        start={{ x: 0.65, y: 0.95 }}
        end={{ x: 0.41, y: 0.01 }}
        locations={[0, 1]}
        style={styles.headerGradient}
      >
        <View style={styles.header}>
          <TouchableOpacity
            onPress={onBackPress || (() => navigation.goBack())}
            style={styles.backButton}>
            <Image
              source={require('../../assets/Icons/arrowleft.png')}
              style={{ width: 28, height: 28 }}
            />
          </TouchableOpacity>
  
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>{capitalizeFirstLetter(title)}</Text>
            {subtitle ? (
              <Text style={styles.headerSubtitle}>
                {capitalizeFirstLetter(subtitle)}
              </Text>
            ) : null}
          </View>
  
          <View style={styles.headerActions}>
            {renderRight}
          </View>
        </View>
      </LinearGradient>
    );
  }
  
  const styles = StyleSheet.create({
    headerGradient: {
      paddingVertical: responsiveHeight(2),
      paddingHorizontal: responsiveWidth(5),
      borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    alignItems: 'center',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        // paddingHorizontal: responsiveWidth(3),
        marginTop: responsiveHeight(0),
    },
    backButton: {
      marginRight: responsiveWidth(2),
    //   marginLeft: responsiveWidth(3.3),
    },
    headerContent: {
      flex: 1,
      marginLeft: responsiveWidth(2),
    },
    headerTitle: {
      color: '#fff',
      fontSize: responsiveFontSize(2.2),
      fontWeight: '700',
    },
    headerSubtitle: {
      color: '#fff',
      fontSize: responsiveFontSize(1.8),
      fontWeight: '400',
    },
    headerActions: {
      flexDirection: 'row',
      alignItems: 'center',
    },
  });
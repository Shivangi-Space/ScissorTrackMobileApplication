import {StyleSheet, View,} from 'react-native';
import React, {useContext} from 'react';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import TopNavigation from '../../Navigation/TopNavigations';
import Customer from '../EmployeeAndCustomer/Customer';
import Employee from './Employee';
import {AuthContext} from '../Context/authContext';


const Header = () => {
  const [org, setOrg]: any = useContext(AuthContext);

  return (
    <View>
      <View style={styles.container}>
        <View style={{flex: 1, marginTop: responsiveHeight(2)}}>
          <Employee />
        </View>
      </View>
    </View>
  );
};

export default Header;

const styles = StyleSheet.create({
  container: {
    height: responsiveHeight(100),
    width: responsiveWidth(100),
    backgroundColor: '#FFFFFF',
  },
  headFlex: {
    display: 'flex',
    flexDirection: 'row',
    gap: 0,
  },
  headText: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: '900',
    color: 'rgba(39, 20, 71, 1)',
    alignSelf: 'center',
    marginRight: responsiveWidth(10),
  },
  logo: {
    width: responsiveWidth(20),
    height: responsiveHeight(12),
    marginLeft: responsiveWidth(6),
    borderRadius: responsiveWidth(20),
  },
});

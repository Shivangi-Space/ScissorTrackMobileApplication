import {Image, StyleSheet, Text, View, TouchableOpacity} from 'react-native';
import React, {useContext} from 'react';
import {createDrawerNavigator} from '@react-navigation/drawer';
import {NavigationContainer} from '@react-navigation/native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import {createMaterialTopTabNavigator} from '@react-navigation/material-top-tabs';
import Vendor from './Vendor';
import Brand from './Brand';
import ProductsDetails from './ProductsDetails';
import {AuthContext} from './Context/authContext';

const Tab = createMaterialTopTabNavigator();

const Drawer = createDrawerNavigator();
const DrawerComponent = () => {
  return (
    <Drawer.Navigator screenOptions={{drawerPosition: 'right'}}>
      <Drawer.Screen
        name="ProductAndVendor"
        component={ProductAndVendor}
        options={{headerShown: false}}
      />
    </Drawer.Navigator>
  );
};

export default DrawerComponent;

const ProductAndVendor = ({navigation}: any) => {
  const [org, setOrg]: any = useContext(AuthContext);
  // Pass the navigation prop here
  return (
    <View style={styles.container}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          marginTop: responsiveHeight(2),
          gap: 130,

          left: responsiveWidth(5),
          width: responsiveWidth(90),
        }}>
     
      
      </View>
      <View style={{flex: 1}}>
        <Tab.Navigator
          screenOptions={{
            tabBarActiveTintColor: 'rgba(39, 20, 71, 1)',
            tabBarLabelStyle: {fontWeight: '800'},
            tabBarIndicatorStyle: {backgroundColor: 'rgba(39, 20, 71, 1)'},
          }}>
          <Tab.Screen name="Vendor" component={Vendor} />
          {/* <Tab.Screen name="Brand " component={Brand} />
          <Tab.Screen name="Product" component={ProductsDetails} /> */}
        </Tab.Navigator>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  logo: {
    height: responsiveHeight(10),
    width: responsiveWidth(15),
  },
  headertxt: {
    color: '#271447',
    fontSize: responsiveFontSize(2.5),
    fontWeight: '700',
  },
  bar: {
    height: responsiveHeight(3),
    width: responsiveWidth(5),
  },
});

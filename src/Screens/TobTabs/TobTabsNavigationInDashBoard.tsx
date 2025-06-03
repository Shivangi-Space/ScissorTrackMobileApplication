import {StyleSheet, Text, View, TextInput} from 'react-native';
import React, {useState} from 'react';
import {createMaterialTopTabNavigator} from '@react-navigation/material-top-tabs';
const Tab = createMaterialTopTabNavigator();
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import {Dropdown} from 'react-native-element-dropdown';
import LinearGradient from 'react-native-linear-gradient';

const Services = () => {
  const data = [
    {label: 'Item 1', value: '1'},
    {label: 'Item 2', value: '2'},
    {label: 'Item 3', value: '3'},
    {label: 'Item 4', value: '4'},
    {label: 'Item 5', value: '5'},
    {label: 'Item 6', value: '6'},
    {label: 'Item 7', value: '7'},
    {label: 'Item 8', value: '8'},
  ];
  const [value, setValue] = useState(null);
  const [isFocus, setIsFocus] = useState(false);
  return (
    <View style={styles.formBox}>
      <LinearGradient
        colors={['#EAD7FE', '#C2BABA00']}
        start={{x: 0, y: 1}}
        end={{x: 1, y: 0}}
        style={{borderRadius: 10}}>
        <View style={styles.innerFormBox}>
          <Text style={styles.txtinput}>Employee Name</Text>
          <Dropdown
            style={[styles.dropdown, isFocus && {borderColor: 'blue'}]}
            placeholderStyle={styles.placeholderStyle}
            selectedTextStyle={styles.selectedTextStyle}
            inputSearchStyle={styles.inputSearchStyle}
            itemContainerStyle={{backgroundColor: '00ffff'}}
            itemTextStyle={{color: '#000'}}
            data={data}
            search
            maxHeight={responsiveHeight(30)}
            labelField="label"
            valueField="value"
            placeholder="Choose name"
            searchPlaceholder="Search..."
            value={value}
            onFocus={() => setIsFocus(true)}
            onBlur={() => setIsFocus(false)}
            onChange={item => {
              setValue(item.value);
              setIsFocus(false);
            }}
          />
          <Text style={styles.txtinput}>Service Name</Text>
          <Dropdown
            style={[styles.dropdown, isFocus && {borderColor: 'blue'}]}
            placeholderStyle={styles.placeholderStyle}
            selectedTextStyle={styles.selectedTextStyle}
            inputSearchStyle={styles.inputSearchStyle}
            itemContainerStyle={{backgroundColor: '00ffff'}}
            itemTextStyle={{color: '#000'}}
            data={data}
            search
            maxHeight={responsiveHeight(30)}
            labelField="label"
            valueField="value"
            placeholder="Choose name"
            searchPlaceholder="Search..."
            value={value}
            onFocus={() => setIsFocus(true)}
            onBlur={() => setIsFocus(false)}
            onChange={item => {
              setValue(item.value);
              setIsFocus(false);
            }}
          />
          <View style={styles.flexInputbox}>
            <View>
              <Text style={styles.txtinputflex}>Amount</Text>
              <View style={styles.wapperInputflex}>
                <TextInput
                  placeholder="type here..."
                  placeholderTextColor={'#000'}
                  style={{color: 'black'}}
                />
              </View>
            </View>
            <View>
              <Text style={styles.txtinputflex}>Timings</Text>
              <View style={styles.wapperInputflex}>
                <TextInput
                  placeholder="type here..."
                  placeholderTextColor={'#000'}
                  style={{color: 'black'}}
                />
              </View>
            </View>
          </View>
          <Text style={styles.txtinput}>Incentive</Text>
          <View style={styles.wapperInput}>
            <TextInput
              placeholder="Choose Here"
              placeholderTextColor={'#000'}
              style={{color: 'black'}}
            />
          </View>
        </View>
      </LinearGradient>
    </View>
  );
};

const Product = () => {
  return (
    <View>
      <Text>hieee</Text>
    </View>
  );
};
const Membership = () => {
  return (
    <View>
      <Text>hieee</Text>
    </View>
  );
};
const Package = () => {
  return (
    <View>
      <Text>hieee</Text>
    </View>
  );
};
const GiftCard = () => {
  return (
    <View>
      <Text>hieee</Text>
    </View>
  );
};

const TobTabsNavigationInDashBoard = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarStyle: {},
        tabBarLabelStyle: {
          fontSize: responsiveFontSize(1.4),
          width: responsiveWidth(20),
          fontWeight: '700',
        },
      }}>
      <Tab.Screen name="Services" component={Services} />
      <Tab.Screen name="Product" component={Product} />
      <Tab.Screen name="Membership" component={Membership} />
      <Tab.Screen name="Package" component={Package} />
      <Tab.Screen name="GiftCard" component={GiftCard} />
    </Tab.Navigator>
  );
};

export default TobTabsNavigationInDashBoard;

const styles = StyleSheet.create({
  formBox: {
    height: responsiveHeight(43),
    width: responsiveWidth(90),
    margin: responsiveWidth(5),
    marginBottom: responsiveHeight(5),
  },
  innerFormBox: {
    margin: responsiveWidth(5),
  },
  wapperInput: {
    borderWidth: 0.5,
    height: responsiveHeight(6),
    borderRadius: responsiveWidth(10),
    marginBottom: responsiveHeight(2),
    backgroundColor: '#fff',
    opacity: 0.6,
    borderColor: '#6E6E6E73',
    paddingLeft: 20,
  },
  innerarrow: {
    height: responsiveHeight(2),
    width: responsiveWidth(2),
  },
  txtinput: {
    color: 'black',
    marginLeft: responsiveWidth(4.9),
    marginBottom: responsiveHeight(0.5),
    fontSize: responsiveFontSize(2.2),
    fontWeight: '600',
  },
  flexInputbox: {
    flexDirection: 'row',
    gap: 10,
  },
  txtinputflex: {
    color: '#271447',
    marginLeft: responsiveWidth(4.9),
    marginBottom: responsiveHeight(0.4),
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
  },
  wapperInputflex: {
    borderWidth: 0.5,
    height: responsiveHeight(6),
    width: responsiveWidth(38.2),
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: responsiveWidth(10),
    marginBottom: responsiveHeight(1.5),
    backgroundColor: '#fff',
    opacity: 0.6,
    borderColor: '#6E6E6E73',
    paddingLeft: 20,
  },
  dropdown: {
    height: responsiveHeight(6),
    borderColor: 'gray',
    borderWidth: 0.5,
    borderRadius: 100,
    paddingHorizontal: responsiveWidth(5),
    marginBottom: responsiveHeight(2),
    backgroundColor: '#fff',
    opacity: 0.6,
  },
  placeholderStyle: {
    fontSize: responsiveFontSize(2),
    color: '#000',
  },
  selectedTextStyle: {
    fontSize: responsiveFontSize(2.3),
    color: '#000',
  },
  inputSearchStyle: {
    height: responsiveHeight(5),
    fontSize: responsiveFontSize(2),
    color: 'black',
  },
});

import {
  StyleSheet,
  Text,
  View,
  Image,
  ScrollView,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import React, {useContext} from 'react';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
// import {createService} from '../../Store/Api';
import TopNavigation from '../../Navigation/TopNavigation';
import {AuthContext} from '../Context/authContext';
// import DashboardCategory from '../DashBoardService/DashboardCategory';
export default function AddServices() {
  const [org, setOrg]: any = useContext(AuthContext);
 
  return (
    <View style={styles.container}>
      <ScrollView>
        <View style={{flex: 1, marginTop: responsiveHeight(2)}}>
          <TopNavigation />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: responsiveHeight(100),
    width: responsiveWidth(100),
    backgroundColor: '#FFFFFF',
  },
  headText: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: '900',
    color: 'rgba(39, 20, 71, 1)',
    alignSelf: 'center',
    marginRight: responsiveWidth(10),
  },
  headText2: {
    color: 'black',
    fontSize: responsiveFontSize(2),
    fontWeight: '500',
    alignSelf: 'center',
  },
  headText3: {
    color: 'black',
    fontSize: responsiveFontSize(2),
    fontWeight: '800',
    // marginLeft:responsiveWidth(13),
    marginTop: responsiveHeight(1.5),
  },
  headFlex: {
    display: 'flex',
    flexDirection: 'row',
    gap: 0,
  },
  box: {
    width: responsiveWidth(40),
    height: responsiveHeight(3.5),
    backgroundColor: 'white',
    borderBottomWidth: 1.5,
    borderBottomColor: 'rgba(172, 165, 165, 1)',
    marginLeft: responsiveWidth(9),
  },
  AddServiceBox: {
    height: responsiveHeight(50),
    width: responsiveWidth(90),
    borderWidth: 1,
    borderColor: 'rgba(172, 165, 165, 1)',
    borderStyle: 'dashed',
    alignSelf: 'center',
    marginTop: responsiveHeight(3.5),
    borderRadius: responsiveWidth(5),
    backgroundColor: 'rgba(146, 35, 233, 0.07)',
  },
  AddIconBox: {
    height: responsiveHeight(4),
    width: responsiveWidth(12),
    backgroundColor: 'white',
    // alignSelf:"center",
    marginTop: responsiveHeight(1),
    borderRadius: responsiveWidth(3),
    elevation: 5,
  },
  image: {
    height: responsiveHeight(2),
    width: responsiveWidth(4),
    alignSelf: 'center',
    marginTop: responsiveHeight(1),
  },
  input: {
    height: responsiveHeight(5),
    width: responsiveWidth(80),
    borderWidth: 1,
    borderColor: 'rgba(172, 165, 165, 1)',
    borderRadius: responsiveWidth(10),
    padding: 10,
    marginLeft: responsiveWidth(5),
    color: 'black',
    marginTop: responsiveHeight(0.5),
    paddingLeft: 25,
    backgroundColor: 'white',
    elevation: 5,
  },

  inputs: {
    height: responsiveHeight(12),
    width: responsiveWidth(80),
    borderWidth: 1,
    borderColor: 'rgba(172, 165, 165, 1)',
    borderRadius: responsiveWidth(6),
    padding: 10,
    marginLeft: responsiveWidth(5),
    color: 'black',
    marginTop: responsiveHeight(0.5),
    textAlignVertical: 'top',
    paddingLeft: 25,
    backgroundColor: 'white',
    elevation: 5,
  },
  InputHeading: {
    color: 'black',
    marginLeft: responsiveWidth(9),
    marginTop: responsiveHeight(3),
    fontWeight: '700',
  },

  InputFlex: {
    display: 'flex',
    flexDirection: 'row',
  },
  InputHeadings: {
    color: 'black',
    marginLeft: responsiveWidth(9),
    marginTop: responsiveHeight(2),
    fontWeight: '700',
  },
  button: {
    height: responsiveHeight(6),
    width: responsiveWidth(75),
    backgroundColor: 'rgba(23, 4, 42, 1)',
    alignSelf: 'center',
    borderRadius: responsiveWidth(10),
    marginTop: responsiveHeight(3),
    marginBottom: responsiveHeight(6),
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-evenly',
  },
  btnText: {
    color: 'white',
    marginTop: responsiveHeight(1.5),
  },
  ArrowBtn: {
    height: responsiveHeight(3.5),
    width: responsiveWidth(20),
    backgroundColor: 'white',
    borderRadius: responsiveWidth(20),
    marginTop: responsiveHeight(1.2),
  },
  ArrowIcon: {
    width: responsiveWidth(12),
    height: responsiveHeight(4),
    tintColor: '#271447',
    marginLeft: responsiveWidth(4),
  },
  logo: {
    width: responsiveWidth(20),
    height:responsiveHeight(12),
    marginLeft: responsiveWidth(6),
    borderRadius: responsiveWidth(20),
  },
  service: {
    width: responsiveWidth(90),
    height: responsiveHeight(7),
    borderWidth: 1,
    borderColor: 'rgba(172, 165, 165, 1)',
    backgroundColor: '#f4e8fc',
    display: 'flex',
    flexDirection: 'row',
    alignSelf: 'center',
    marginTop: responsiveHeight(4),
    borderRadius: responsiveWidth(3),
    justifyContent: 'space-around',
  },
});

import {
  Alert,
  Image,
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React from 'react';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import {useState} from 'react';
import Icon from 'react-native-vector-icons/Feather';
import auth from '@react-native-firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
const Signup = ({navigation}: any) => {
  const [showpassword, setShowpassword] = useState(false);
  const [showConfirmpassword, setShowConfirmpassword] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');

  const OnSignUp = async () => {
    if (password !== passwordConfirm) {
      Alert.alert("Passwords don't match");
      return;
    }

    if (!email || !password) {
      Alert.alert('Please fill in all details');
      return;
    }

    try {
      const response = await auth().createUserWithEmailAndPassword(
        email,
        password,
      );
      const customerId = response.user.uid;
      await AsyncStorage.setItem('customerId', customerId.toString());

      navigation.navigate('CreateOrgnization');
    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
      }

      if (error.code === 'auth/invalid-email') {
      }

      console.error(error);
    }
  };

  return (
    <View style={styles.container}>
      <ImageBackground
        source={require('../../assets/Images/loginBackgroundMan.jpg')}
        style={styles.backImg}
        blurRadius={1}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View
            // eslint-disable-next-line react-native/no-inline-styles
            style={{
              justifyContent: 'center',
              alignItems: 'center',
              marginTop: responsiveHeight(5),
            }}>
            <View style={styles.WapperLogoImg}>
              <Image
                source={require('../../assets/Images/signuplogo.png')}
                style={styles.signupLogo}
              />
            </View>

            <View style={styles.TextContainer}>
              <Text style={styles.TextStyle}>Welcome !</Text>
              <Text style={styles.TextStyleTwo}>
                Signup to Your Admin Account
              </Text>
              <Text style={styles.WapperInputtext}>Name</Text>
              <View style={styles.Inputtext}>
                <View style={styles.wapperIcon}>
                  <Image
                    source={require('../../assets/Icons/userIcon.png')}
                    style={styles.icon}
                  />
                </View>
                <TextInput
                  placeholder="Enter Your name"
                  placeholderTextColor={'#000'}
                  style={styles.InputBox}
                  onChangeText={txt => setName(txt)}
                  value={name}
                />
              </View>
              <Text style={styles.WapperInputtext}>Email</Text>
              <View style={styles.Inputtext}>
                <View style={styles.wapperIcon}>
                  <Image
                    source={require('../../assets/Icons/userIcon.png')}
                    style={styles.icon}
                  />
                </View>
                <TextInput
                  placeholder="Enter Your email"
                  placeholderTextColor={'#000'}
                  style={styles.InputBox}
                  onChangeText={txt => setEmail(txt)}
                  value={email}
                />
              </View>
        
              <Text style={styles.WapperInputtext}>Password</Text>
              <View style={styles.Inputtext}>
                <View style={styles.wapperIcon}>
                  <Image
                    source={require('../../assets/Icons/userIcon.png')}
                    style={styles.icon}
                  />
                </View>
                <View style={styles.InputFlex}>
                  <TextInput
                    placeholder="Enter Your password"
                    placeholderTextColor={'#000'}
                    style={styles.InputBox}
                    secureTextEntry={!showpassword}
                    onChangeText={txt => setPassword(txt)}
                    value={password}
                  />
                  <TouchableOpacity style={{alignSelf: 'center'}}>
                    <Icon
                      name={showpassword == false ? 'eye-off' : 'eye'}
                      size={20}
                      color={'black'}
                      onPress={() => setShowpassword(!showpassword)}
                    />
                  </TouchableOpacity>
                </View>
              </View>
              <Text style={styles.WapperInputtext}> Confirm Password</Text>
              <View style={styles.Inputtext}>
                <View style={styles.wapperIcon}>
                  <Image
                    source={require('../../assets/Icons/userIcon.png')}
                    style={styles.icon}
                  />
                </View>
                <View style={styles.InputFlex}>
                  <TextInput
                    placeholder="Enter Your password"
                    placeholderTextColor={'#000'}
                    style={styles.InputBox}
                    secureTextEntry={!showConfirmpassword}
                    onChangeText={txt => setPasswordConfirm(txt)}
                    value={passwordConfirm}
                  />
                  <TouchableOpacity style={{alignSelf: 'center'}}>
                    <Icon
                      name={showConfirmpassword == false ? 'eye-off' : 'eye'}
                      size={20}
                      color={'black'}
                      onPress={() =>
                        setShowConfirmpassword(!showConfirmpassword)
                      }
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <View
                // eslint-disable-next-line react-native/no-inline-styles
                style={{
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginBottom: 20,
                }}>
                <TouchableOpacity
                  style={styles.signButton}
                  onPress={() => OnSignUp()}>
                  <Text style={styles.textsignbutton}>Sign up</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      </ImageBackground>
    </View>
  );
};

export default Signup;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backImg: {
    height: responsiveHeight(100),
    width: responsiveWidth(100),
    alignItems: 'center',
  },
  signupLogo: {
    height: responsiveHeight(22),
    width: responsiveWidth(30),
  },
  WapperLogoImg: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: responsiveWidth(0.3),
    borderColor: '#fff',
    height: responsiveHeight(16),
    width: responsiveWidth(32),
    borderRadius: responsiveWidth(50),
    position: 'absolute',
    top: responsiveHeight(4),
    // backgroundColor: '#20b2aa',
    opacity: 0.9,
    zIndex: 1,
  },
  TextContainer: {
    height: responsiveHeight(120),
    width: responsiveWidth(90),
    borderRadius: responsiveWidth(10),
    borderWidth: 1,
    borderColor: '#fff',
    backgroundColor: '#FFFFFF',
    opacity: 0.6,
    position: 'relative',
    marginTop: responsiveHeight(15),
    marginBottom: responsiveHeight(5),
  },
  TextStyle: {
    color: '#000',
    marginTop: responsiveHeight(10),
    fontSize: responsiveFontSize(6),
    alignSelf: 'center',
  },
  TextStyleTwo: {
    color: '#000',
    fontSize: responsiveFontSize(1.8),
    alignSelf: 'center',
    marginBottom: responsiveHeight(5),
  },
  WapperInputtext: {
    color: '#000',
    fontSize: responsiveFontSize(2.3),
    marginLeft: responsiveWidth(12),
    marginTop: responsiveHeight(1),
  },
  Inputtext: {
    borderRadius: responsiveWidth(10),
    marginHorizontal: responsiveWidth(5),
    marginBottom: responsiveWidth(5),
    paddingLeft: responsiveWidth(3),
    color: '#000',
    flexDirection: 'row',
    gap: responsiveWidth(3),
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    elevation: 10,
  },

  signButton: {
    height: responsiveHeight(8),
    backgroundColor: '#17042A',
    width: responsiveWidth(80),
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: responsiveWidth(10),
    marginTop: responsiveHeight(4),
  },
  textsignbutton: {
    color: 'white',
    fontSize: responsiveFontSize(3),
    fontWeight: '600',
  },
  icon: {
    height: responsiveHeight(2.8),
    width: responsiveWidth(6),
    marginHorizontal: responsiveWidth(3),
    tintColor: '#01944954',
  },
  wapperIcon: {
    backgroundColor: '#fff',
    borderRadius: responsiveWidth(8.5),
    height: responsiveHeight(5.2),
    width: responsiveWidth(11),
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 9,
  },
  InputFlex: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
  },
  InputBox: {
    width: responsiveWidth(50),
    color: '#271447',
  },
});

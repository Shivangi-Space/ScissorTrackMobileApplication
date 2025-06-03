import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  ImageBackground,
  Image,
  TextInput,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import React, {useState} from 'react';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import LinearGradient from 'react-native-linear-gradient';
import {RootStackParamList} from '../../Navigation/AuthStack';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';

interface LoginScreenProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Login'>;
}
import auth from '@react-native-firebase/auth';

const Login = ({navigation}: LoginScreenProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });


  const handleSubmit = () => {
    if (email && password) {
      auth()
        .signInWithEmailAndPassword(email, password)
        .then(res => {
          navigation.navigate('SelectOrganization');
        })
        .catch(err => {
          Alert.alert(err);
        });
    }
  };
  return (
    <ScrollView>
      <ImageBackground
        source={require('../../assets/Images/loginBackgroundMan.jpg')}
        blurRadius={2}
        resizeMode="cover"
        style={styles.image}>
        <View style={styles.flexContainer}>
          <View style={styles.loginFormContainer}>
            {/* image container start */}
            <View style={styles.logoContainer}>
              <Image
                source={require('../../assets/Images/loginFormLogoImg.png')}
                style={styles.logoImage}
              />
            </View>
            {/* image container end */}
            {/* welcome text container  start*/}
            <View style={{alignItems: 'center'}}>
              <Text style={styles.welcomeWord}>Welcome !</Text>
              <Text style={styles.loginSentence}>
                Login to Your Admin Account
              </Text>
            </View>
            {/* welcome text container  end*/}
            {/* email and password field start */}
            <View>
              {/* email field start */}
              <View>
                <Text style={styles.emailAndPasswordWord}>E-mail</Text>
                <View style={styles.emailAndPasswordTextField}>
                  <Image
                    source={require('../../assets/Icons/user.png')}
                    style={styles.userIcon}
                  />
                  <TextInput
                    placeholder="test@gmail.com"
                    placeholderTextColor={'#A5A5A5'}
                    style={{color: '#271447', width: responsiveWidth(50)}}
                    onChangeText={text => setEmail(text)}
                    value={email}
                  />
                </View>
              </View>
              {/* email field end */}
              {/* password field start */}
              <View>
                <Text style={styles.emailAndPasswordWord}>Password</Text>
                <View style={styles.emailAndPasswordTextField}>
                  <Image
                    source={require('../../assets/Icons/user.png')}
                    style={styles.userIcon}
                  />
                  <TextInput
                    placeholder="*******"
                    placeholderTextColor={'#A5A5A5'}
                    style={{color: '#271447', width: responsiveWidth(50)}}
                    secureTextEntry={true}
                    onChangeText={text => setPassword(text)}
                    value={password}
                  />
                </View>
              </View>
              {/* password field end */}
              <Text style={styles.forgotPasswordWord}>Forget password?</Text>
              <Text
                style={{
                  textAlign: 'center',
                  color: '#271447',
                  fontWeight: 'bold',
                  fontSize: responsiveWidth(4),
                }}>
                Don't have an account?
                <Text
                  style={styles.signUpWord}
                  onPress={() => navigation.navigate('Signup')}>
                  Sign up create
                </Text>
              </Text>
            </View>
            {/* email and password field end */}
            {/* Buttons container start */}
            <View style={styles.buttonContainer}>
              {/* sign in button start */}
              <TouchableOpacity onPress={handleSubmit}>
                <View style={styles.buttons}>
                  <Text style={styles.buttonWords}>Sign in</Text>
                  <View style={styles.rightArrowContainer}>
                    <Image
                      source={require('../../assets/Icons/right-arrow.png')}
                      style={styles.rightArrowIcon}
                    />
                  </View>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => navigation.navigate('CreateOrgnization')}>
                <View style={[styles.buttons, {backgroundColor: '#17042A'}]}>
                  <Text style={styles.buttonWords}>Set Up Your Salon</Text>
                  <View style={styles.rightArrowContainer}>
                    <Image
                      source={require('../../assets/Icons/right-arrow.png')}
                      style={styles.rightArrowIcon}
                    />
                  </View>
                </View>
              </TouchableOpacity>
              {/* sign in button end*/}
            </View>
            {/* Buttons container start */}
          </View>
        </View>
      </ImageBackground>
    </ScrollView>
  );
};

export default Login;

const styles = StyleSheet.create({
  image: {
    width: responsiveWidth(100),
    height: responsiveHeight(100),
  },
  text: {
    fontSize: responsiveFontSize(10),
    color: 'black',
    fontWeight: '400',
  },
  loginFormContainer: {
    marginTop: responsiveHeight(6),
    width: responsiveWidth(80),
    // height: responsiveHeight(82),
    height: 'auto',
    backgroundColor: '#FFFFFF',
    opacity: 0.7,
    alignItems: 'center',
    borderRadius: responsiveWidth(10) / 2,
    // justifyContent:'space-evenly'
    gap: 25,
    paddingBottom: responsiveHeight(2),
  },
  flexContainer: {
    height: responsiveHeight(100),
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    opacity: 1,
    // marginTop:30,
    // marginLeft:30,
    width: responsiveWidth(30),
    height: responsiveHeight(15),
    borderWidth: 2,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: responsiveWidth(50) / 2,
    position: 'relative',
    zIndex: 1,
    bottom: responsiveHeight(7),
    paddingLeft: responsiveWidth(8),
  },
  logoImage: {
    width: responsiveWidth(35),
    height: responsiveHeight(30),
  },
  welcomeWord: {
    fontSize: responsiveFontSize(5),
    color: '#271447',
  },
  loginSentence: {
    color: '#271447',
    fontSize: responsiveFontSize(2),
  },
  userIcon: {
    width: responsiveWidth(6.8),
    height: responsiveHeight(3.2),
    tintColor: '#01944954',
    backgroundColor: '#F5F1FB',
    borderRadius: responsiveWidth(20) / 2,
    padding: 16,
    marginLeft: responsiveWidth(2),
    marginRight: responsiveWidth(4),
  },
  emailAndPasswordTextField: {
    width: responsiveWidth(70),
    backgroundColor: '#FFFFFF',
    borderColor: '#6E6E6E73',
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    borderRadius: responsiveWidth(30) / 2,
    elevation: 4,
  },
  emailAndPasswordWord: {
    color: '#271447',
    fontSize: responsiveFontSize(2),
    fontWeight: 'bold',
    letterSpacing: 1,
    lineHeight: 30,
  },
  buttons: {
    width: responsiveWidth(70),
    height: responsiveWidth(15),
    backgroundColor: '#3A1462',
    borderRadius: responsiveWidth(20) / 2,
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingLeft: responsiveWidth(8),
    paddingRight: responsiveWidth(2),
    elevation: 4,
  },
  rightArrowIcon: {
    width: responsiveWidth(14),
    height: responsiveHeight(4),
    tintColor: '#271447',
  },
  rightArrowContainer: {
    width: responsiveWidth(20),
    height: responsiveHeight(5),
    backgroundColor: '#FFFFFF',
    borderRadius: responsiveWidth(20) / 2,
    padding: 4,
  },
  buttonWords: {
    fontSize: responsiveFontSize(2.2),
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  buttonContainer: {
    gap: 12,
  },
  signUpWord: {
    fontSize: responsiveFontSize(2.3),
  },
  forgotPasswordWord: {
    textAlign: 'right',
    color: '#0F4706',
    fontWeight: 'bold',
    fontSize: responsiveWidth(4),
    // margin:responsiveHeight(.7),
    marginBottom: responsiveHeight(1),
    marginTop: responsiveHeight(0.5),
  },
});
const obj = {
  name: 'ravi',
  age: 21,
};
function student() {}

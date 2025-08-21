import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  ImageSourcePropType,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import LinearGradient from 'react-native-linear-gradient';
import AppMainHeader from '../../@ui/app-header/AppMainHeader';

// Define navigation type to avoid errors
type TProfileStackNavigator = any;

interface IHelpsupport {
  onClick?: () => void;
  Icon?: ImageSourcePropType;
}

const Support = (props: IHelpsupport) => {
  const { onClick } = props;
  const navigation = useNavigation<TProfileStackNavigator>();
  const [message, setMessage] = useState('');
  const [chat, setChat] = useState<string[]>([]);
  const scrollViewRef = useRef<ScrollView>(null);
   const [isKeyboardVisible, setKeyboardVisible] = useState(false);
  
      useEffect(() => {
          const showSubscription = Keyboard.addListener('keyboardDidShow', () => {
              setKeyboardVisible(true);
          });
          const hideSubscription = Keyboard.addListener('keyboardDidHide', () => {
              setKeyboardVisible(false);
          });
  
          return () => {
              showSubscription.remove();
              hideSubscription.remove();
          };
      }, []);

  const handleSendMessage = () => {
    if (message.trim() === '') return;
    setChat((prevChat) => [...prevChat, `You: ${message}`]);
    setTimeout(() => {
      setChat((prevChat) => [
        ...prevChat,
        `Bot: Thank you for reaching out! How can I assist you?`,
      ]);
    }, 1000);
    setMessage('');
    scrollViewRef.current?.scrollToEnd({ animated: true });
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      {/* <LinearGradient
        colors={['#E194D3', '#273186']}
        start={{x: 0.65, y: 0.95}}
        end={{x: 0.41, y: 0.01}}
        locations={[0, 1]}
        style={styles.headerGradient}
    >
      <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <MaterialIcons name="arrow-back" size={28} color="#fff" />
        </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Customer Support</Text>
          </View>
      </View>
      </LinearGradient> */}

      <AppMainHeader 
        title='Customer Support'
        leftButtonType='back'
      />

      <ScrollView 
        ref={scrollViewRef}
        style={styles.chatContainer} 
        contentContainerStyle={styles.chatContentContainer}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.greeting}>Hello, 👋 there!</Text>
        <Text style={styles.subHeading}>How Can We Help You?</Text>
        
        {chat.length === 0 ? (
          <View style={styles.centeredContainer}>
            <Image
              source={require('../../assets/Images/signuplogo.png')}
              style={styles.illustration}
              resizeMode="contain"
            />
          </View>
        ) : (
          <View style={styles.messagesContainer}>
            {chat.map((msg, index) => (
              <View key={index} style={[
                styles.messageBox,
                msg.startsWith('You:') ? styles.userMessage : styles.botMessage
              ]}>
                <Text style={[
                  styles.chatMessage,
                  msg.startsWith('You:') ? styles.userMessageText : styles.botMessageText
                ]}>
              {msg}
            </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <View style={[styles.inputContainer, {
        marginBottom: isKeyboardVisible ? responsiveHeight(4) : responsiveHeight(0)
      }]}>
        <TextInput
          style={styles.input}
          placeholder="Type a message..."
          placeholderTextColor={'#7A92A5'}
          value={message}
          onChangeText={setMessage}
          multiline
          maxLength={500}
        />
        <TouchableOpacity 
          style={[styles.sendButton, !message.trim() && styles.sendButtonDisabled]} 
          onPress={handleSendMessage}
          disabled={!message.trim()}
        >
          <LinearGradient
            colors={['#E194D3', '#273186']}
            start={{x: 0.65, y: 0.95}}
            end={{x: 0.41, y: 0.01}}
            locations={[0, 1]}
            style={styles.sendButtonGradient}
          >
            <MaterialIcons name="send" size={24} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  headerGradient: {
    paddingTop: responsiveHeight(2),
    paddingBottom: responsiveHeight(3),
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginLeft: responsiveWidth(4),
    position: 'absolute',
    zIndex: 1,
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
  },
  chatContainer: {
    flex: 1,
    paddingHorizontal: responsiveWidth(6),
  },
  chatContentContainer: {
    flexGrow: 1,
    paddingTop: responsiveHeight(2),
  },
  centeredContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(10),
  },
  greeting: {
    fontSize: responsiveFontSize(2.4),
    fontWeight: '600',
    color: '#1A1A1A',
    marginTop: responsiveHeight(2),
  },
  subHeading: {
    fontSize: responsiveFontSize(1.8),
    color: '#666',
    marginTop: responsiveHeight(1),
  },
  illustration: {
    width: responsiveWidth(60),
    height: responsiveHeight(20),
  },
  messagesContainer: {
    marginTop: responsiveHeight(2),
  },
  messageBox: {
    maxWidth: '80%',
    marginVertical: responsiveHeight(0.5),
    padding: responsiveWidth(4),
    borderRadius: 12,
  },
  userMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#6643B5',
  },
  botMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#F5F5F8',
  },
  chatMessage: {
    fontSize: responsiveFontSize(1.6),
    lineHeight: responsiveHeight(2.4),
  },
  userMessageText: {
    color: '#FFFFFF',
  },
  botMessageText: {
    color: '#1A1A1A',
  },
  inputContainer: {
    paddingHorizontal: responsiveWidth(6),
    paddingVertical: responsiveHeight(2),
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    backgroundColor: '#F5F5F8',
    borderRadius: 16,
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(1.5),
    marginRight: responsiveWidth(3),
    fontSize: responsiveFontSize(1.6),
    color: '#1A1A1A',
    maxHeight: responsiveHeight(15),
  },
  sendButton: {
    width: responsiveWidth(12),
    height: responsiveWidth(12),
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonGradient: {
    width: '100%',
    height: '100%',
    borderRadius: responsiveWidth(6),
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
});

export default Support;

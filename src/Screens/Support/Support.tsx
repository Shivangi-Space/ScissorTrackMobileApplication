import React, { useState, useRef } from 'react';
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
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';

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
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}>
          <Image
            source={require('../../assets/Icons/arrowleft.png')}
            style={{
              height: responsiveHeight(4),
              width: responsiveWidth(8),
            }}
          />
        </TouchableOpacity>
        <Text style={styles.title}>Customer Support</Text>
      </View>
      <ScrollView 
        ref={scrollViewRef}
        style={styles.chatContainer} 
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.greeting}>Hello, 👋 there!</Text>
        <Text style={styles.subHeading}>How Can We Help You?</Text>
        
        {/* Conditionally render the image */}
        {chat.length === 0 ? (
          <View style={styles.centeredContainer}>
            <Image
              source={require('../../assets/Images/signuplogo.png')}
              style={styles.illustration}
              resizeMode="contain"
            />
          </View>
        ) : (
          chat.map((msg, index) => (
            <Text key={index} style={styles.chatMessage}>
              {msg}
            </Text>
          ))
        )}
      </ScrollView>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Type a message..."
          placeholderTextColor={'#999'}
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
          <Image
            source={require('../../assets/Icons/arrowright.png')} 
            style={{}} 
            width={responsiveWidth(10)}
          />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: responsiveHeight(3),
    width: responsiveWidth(100),
  },
  backButton: {
    marginHorizontal: responsiveWidth(4),
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    paddingHorizontal: responsiveWidth(16),
    color: '#6C33A3',
  },
  chatContainer: {
    flex: 1,
    width: '100%',
    paddingHorizontal: 20,
    marginTop: 20,
  },
  centeredContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#8D4BCD',
    marginTop: 20,
  },
  subHeading: {
    fontSize: 16,
    color: 'black',
    marginVertical: 10,
  },
  illustration: {
    width: '100%',
    height: 150,
  },
  chatMessage: {
    fontSize: 14,
    color: '#333',
    marginVertical: 10,
  },
  inputContainer: {
    marginBottom: responsiveHeight(5),
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#fff',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 20,
    backgroundColor: '#f9f9f9',
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginRight: 10,
    minHeight: 40,
    maxHeight: 100,
    fontSize: 16,
    color: '#333',
  },
  sendButton: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
    width: responsiveWidth(15),
    height: responsiveHeight(6),
  },
  sendButtonDisabled: {
    backgroundColor: 'white',
  },
});

export default Support;

import { useNavigation } from '@react-navigation/native';
import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    SafeAreaView,
    StatusBar,
    TouchableOpacity,
    Image,
  } from 'react-native';
  import {
    responsiveFontSize,
    responsiveHeight,
    responsiveWidth,
  } from 'react-native-responsive-dimensions';
  import AppMainHeader from '../../@ui/app-header/AppMainHeader';

  const PrivacyPolicyScreen = () => {
    const navigation = useNavigation(); 
    return (
        <SafeAreaView style={styles.container}>
          <StatusBar backgroundColor="#fff" barStyle="dark-content" />
          {/* <View style={styles.header}>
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
           <Text style={styles.title}>Privacy Policy</Text>
         </View> */}

         <AppMainHeader 
          title='Privacy Policy'
          leftButtonType='back'
         />
          <ScrollView style={styles.scrollView}>
            <View style={styles.content}>
              {/* <Text style={styles.title}>Privacy Policy</Text> */}
              <Text style={styles.date}>March 28, 2025</Text>
      
              <Text style={styles.paragraph}>
                ScissorTrack values your privacy and is committed to protecting your personal data. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our mobile application ("App").
              </Text>
      
              <Text style={styles.paragraph}>
                By using ScissorTrack, you agree to the collection and use of information in accordance with this policy.
              </Text>
      
              <Text style={styles.sectionTitle}>1. Information We Collect</Text>
              <Text style={styles.paragraph}>
                We collect different types of information to provide and improve our services.
              </Text>
      
              <Text style={styles.subSectionTitle}>a) Personal Information</Text>
              <Text style={styles.paragraph}>
                When you register or use our services, we collect the your personal information
              </Text>
      
              <Text style={styles.subSectionTitle}>b) Employee and Customer Data</Text>
              <Text style={styles.paragraph}>
                To manage your salon operations, we collect data about your employees and customers.
              </Text>

              <Text style={styles.subSectionTitle}>c) Media and Files</Text>
              <Text style={styles.paragraph}>
                If you upload images, certificates, or receipts, we collect those files for record-keeping and processing.
              </Text>
      
              <Text style={styles.sectionTitle}>2. How We Use Your Information</Text>
              <Text style={styles.paragraph}>
                We use the collected data for the following purposes:
              </Text>
              <Text style={styles.bulletPoint}>• To provide, operate, and maintain our services</Text>
              <Text style={styles.bulletPoint}>• To manage salon operations effectively</Text>
              <Text style={styles.bulletPoint}>• To facilitate employee and customer management</Text>
              <Text style={styles.bulletPoint}>• To process payments and generate invoices</Text>

      
              <Text style={styles.sectionTitle}>3. Data Security</Text>
              <Text style={styles.paragraph}>
                We take the security of your information seriously and implement industry-standard measures to protect it from unauthorized access, alteration, or disclosure. 
              </Text>
      
              <Text style={styles.sectionTitle}>4. Data Retention</Text>
              <Text style={styles.paragraph}>
                We retain your personal information only for as long as necessary to fulfill the purposes outlined in this Privacy Policy or as required by law.
              </Text>
      
              <Text style={styles.sectionTitle}>5. Your Rights and Choices</Text>
              <Text style={styles.paragraph}>
                You have the following rights regarding your data:
              </Text>
              <Text style={styles.bulletPoint}>• Access and Correction: You may access and update your information at any time</Text>
      
      
              <Text style={styles.sectionTitle}>6. Changes to This Policy</Text>
              <Text style={styles.paragraph}>
                We reserve the right to modify this Privacy Policy at any time. Changes will be posted in the app, and the "Effective Date" at the top will be updated. Continued use of the app after any changes constitutes your acceptance of the revised policy.
              </Text>
      
              <Text style={styles.sectionTitle}>7. Contact Us</Text>
              <Text style={styles.paragraph}>
                If you have any questions or concerns about this Privacy Policy, please contact us at:
              </Text>
              <Text style={styles.contactInfo}> Email: Scissortrack@l.com</Text>
              {/* <Text style={styles.contactInfo}>📞 Phone: +1 (555) 123-4567</Text> */}
            </View>
          </ScrollView>
        </SafeAreaView>
      );
  }

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#fff',
    },
    scrollView: {
      flex: 1,
    },
    content: {
      padding: responsiveWidth(5),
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
        // paddingHorizontal: responsiveWidth(30),
        color: '#6C33A3',
        flex: 1,
        textAlign: 'center',
    marginRight: responsiveWidth(12),
    },
    date: {
      fontSize: responsiveFontSize(1.8),
      color: '#666',
      marginBottom: responsiveHeight(2),
      fontWeight: '800',
    },
    sectionTitle: {
      fontSize: responsiveFontSize(2.2),
      fontWeight: '700',
      color: '#000',
      marginTop: responsiveHeight(2),
      marginBottom: responsiveHeight(1),
    },
    subSectionTitle: {
      fontSize: responsiveFontSize(2),
      fontWeight: '600',
      color: '#000',
      marginTop: responsiveHeight(1),
      marginBottom: responsiveHeight(0.5),
    },
    paragraph: {
      fontSize: responsiveFontSize(1.8),
      color: '#333',
      lineHeight: 24,
      marginBottom: responsiveHeight(1),
    },
    bulletPoint: {
      fontSize: responsiveFontSize(1.8),
      color: '#333',
      marginLeft: responsiveWidth(5),
      marginBottom: responsiveHeight(0.5),
    },
    contactInfo: {
      fontSize: responsiveFontSize(1.8),
      color: '#333',
      marginTop: responsiveHeight(0.5),
      fontWeight: '800',
    },
  });
  
  export default PrivacyPolicyScreen;
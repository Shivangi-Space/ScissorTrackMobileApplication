import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Image,
} from "react-native";
// import AppHeader from "../../@ui/app-header/AppHeader";
import { useNavigation } from "@react-navigation/native";
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

const faqData: FAQItem[] = [
  {
    id: "1",
    question: "What is scissor track?",
    answer:
      " Salonist is a salon management software designed to help salon owners and admins efficiently manage their business operations, such as staff, customers, services, inventory, billing, and marketing.",
  },
  {
    id: "2",
    question: "Can I manage employee schedules?",
    answer:
      "Yes, scissor track allows admins or salon owners to assign staff members to services, set working hours, manage shifts, and track performance.",
  },
  {
    id: "3",
    question: "What features does scissor track offers?",
    answer:
      "Scissor track provides essential features including:   Employee and customer management ,Billing and invoicing, Inventory tracking, Service management, Expense management",
  },
  {
    id: "4",
    question: "Who can use scissor track?",
    answer:
      "Scissor track is designed for salon owners and administrators who need a streamlined solution to manage their salon business efficiently.",
  },
  {
    id: "5",
    question: "How can I get started with scissor track?",
    answer:
      "To get started with scissor track, simply sign in using your email address. Once logged in, create your salon profile by entering the required details. After completing the setup, you can begin managing your salon operations seamlessly.",
  },
];

const FAQ: React.FC = () => {
  const navigation = useNavigation(); // Move the useNavigation here
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const renderFAQItem = ({ item }: { item: FAQItem }) => {
    const isExpanded = item.id === expandedId;
    return (
      <View style={styles.faqItem}>
        <TouchableOpacity
          onPress={() => toggleExpand(item.id)}
          style={styles.questionContainer}
        >
          <Text style={styles.questionText}>{item.question}</Text>
          <Text style={styles.icon}>{isExpanded ? "▲" : "▼"}</Text>
        </TouchableOpacity>
        {isExpanded && <Text style={styles.answerText}>{item.answer}</Text>}
      </View>
    );
  };

  return (
    <View style={styles.containerr}>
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
           <Text style={styles.title}>FAQ</Text>
         </View>
      <View style={styles.container}>
      <FlatList
        data={faqData}
        renderItem={renderFAQItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
      />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {

    backgroundColor: "#fff",
    padding: 16,
    top: '2%',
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
  containerr: {
    flex: 1,
    width: responsiveWidth(100),
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    paddingHorizontal: responsiveWidth(30),
    color: '#6C33A3',
  },
  listContainer: {
    paddingBottom: 16,
  },
  faqItem: {
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
    paddingBottom: 8,
  },
  questionContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  questionText: {
    fontSize: 16,
    fontWeight: "bold",
    flex: 1,
    color: "black",
  },
  icon: {
    fontSize: 16,
    marginLeft: 8,
    color: "black",
  },
  answerText: {
    fontSize: 14,
    color: "#333",
    marginTop: 8,
  },
});

export default FAQ;

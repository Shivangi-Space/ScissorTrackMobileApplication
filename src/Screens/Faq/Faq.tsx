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
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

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
<<<<<<< HEAD
      " Salonist is a salon management software designed to help salon owners and admins efficiently manage their business operations, such as staff, customers, services, inventory, billing, and marketing.",
=======
      " Scissor track is a salon management software designed to help salon owners and admins efficiently manage their business operations, such as staff, customers, services, inventory, billing, and marketing.",
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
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
<<<<<<< HEAD
      "Scissor track provides essential features including:   Employee and customer management ,Billing and invoicing, Inventory tracking, Service management, Expense management",
=======
      "Scissor track provides essential features including:   Employee and customer management ,Billing and invoicing, Inventory tracking, Service management, and Expense management",
>>>>>>> 14c7aa5cf29729ee683b932195276378a3f5adc0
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
  const navigation = useNavigation();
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
    <View style={styles.container}>
      <LinearGradient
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
            <Text style={styles.headerTitle}>FAQ</Text>
          </View>
         </View>
      </LinearGradient>

      <View style={styles.content}>
      <FlatList
        data={faqData}
        renderItem={renderFAQItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
      />
      </View>
    </View>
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
  content: {
    flex: 1,
    paddingTop: responsiveHeight(2),
  },
  listContainer: {
    paddingHorizontal: responsiveWidth(6),
    paddingBottom: responsiveHeight(2),
  },
  faqItem: {
    marginBottom: responsiveHeight(2),
    backgroundColor: '#F5F5F8',
    borderRadius: 12,
    padding: responsiveWidth(4),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  questionContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  questionText: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: "600",
    flex: 1,
    color: "#1A1A1A",
  },
  icon: {
    fontSize: responsiveFontSize(1.6),
    color: "#6643B5",
    marginLeft: responsiveWidth(2),
  },
  answerText: {
    fontSize: responsiveFontSize(1.6),
    color: "#666",
    marginTop: responsiveHeight(1),
    lineHeight: responsiveHeight(2.4),
  },
});

export default FAQ;

import {
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableOpacity,
  Image,
} from 'react-native';
import React, {useContext} from 'react';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import {Avatar} from '@rneui/themed';
import Icon from 'react-native-vector-icons/AntDesign';
import {ScrollView} from 'react-native-gesture-handler';
import {
  getSingleEmployee,
  getAllServiceList,
  getParticularEmployeeService,
  getParticularEmployeeProduct,
} from '../Store/Api';
import {useState, useEffect} from 'react';
import {useRoute} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import { RootStackParamList } from '../Navigation/AuthStack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DatePicker from 'react-native-modern-datepicker';
import { AuthContext } from './Context/authContext';
import NavigationAddServiceAndAddProduct from './PaticularEmployeeFolder/NavigationAddServiceAndAddProduct';
import {useNavigation} from '@react-navigation/native'; // Import navigation hook
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

const ParticularEmployee = () => {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<any>(
    new Date().getMonth() + 1,
  );
  const [date, setDate] = useState('');
  const [selecteDate, setSelectDate] = useState<Date | null>(null);
  const [employeeData, setEmployeeData] = useState<any>('');
  const [allList, setAllList] = useState([]);
  const [salonId, setSalonId] = useState<string | null>('');
  const [customerId, setcustomerId] = useState<string | null>('');
  const [modalVisible, setModalVisible] = useState(false);
  let customerIdw: any;
  let salonIds: any;
  const [org, setOrg]: any = useContext(AuthContext);
  const [idSalon, setIdSalon] = useState<any>();
  const [serviceList, setServiceList] = useState([]);
  const [productList, setProductList] = useState([]);

  // console.log('serviceList', serviceList);
  // console.log("productList",productList);

  const [isLoading, setLoading] = useState(true);
  useEffect(() => {
    if (org) {
      setIdSalon(org.salonId);
    }
  }, [org]);
  const currentDate = new Date();
  const today = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    currentDate.getDate(),
  );

  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();

  const firstDayOfMonth = new Date(selectedYear, selectedMonth - 1, 1);
  const lastDayOfMonth = new Date(selectedYear, selectedMonth, 0);
  const allDatesOfMonth: any = [];

  for (
    let date = firstDayOfMonth;
    date <= lastDayOfMonth;
    date.setDate(date.getDate() + 1)
  ) {
    const dayOfWeek = date.toLocaleDateString('en-US', {weekday: 'short'});
    const dateOfMonth = date.getDate();
    const isToday = date.toDateString() === today.toDateString();

    allDatesOfMonth.push({dayOfWeek, dateOfMonth, isToday});
  }

  interface PerticularEmployeeDataProps {
    navigation: NativeStackNavigationProp<
      RootStackParamList,
      'ParticularEmployee'
    >;
  }
  const route: any = useRoute();
  const employeeID = route?.params?.employeeId;

  const getAllList = async () => {
    try {
      const response = await getAllServiceList(customerId, idSalon);
      setAllList(response?.data);
    } catch (error) {
    } finally {
    }
  };
  useEffect(() => {
    getAllList();
  }, []);

  const getServiceEmployeeData = async (
    customerId: any,
    idSalon: any,
    employeeID: any,
    date: any,
  ) => {
    try {
      const response = await getParticularEmployeeService(
        customerId,
        idSalon,
        employeeID,
        date,
      );

      setServiceList(response?.data?.services);
      setLoading(false);
    } catch (error: any) {}
  };
  useEffect(() => {
    if (customerId && idSalon) {
      const presentDate = new Date();
      const month = String(presentDate.getMonth() + 1).padStart(2, '0');
      const presentDay = String(presentDate.getDate()).padStart(2, '0');
      const dateNow = `${presentDate.getFullYear()}/${month}/${presentDay}`;
      getServiceEmployeeData(customerId, idSalon, employeeID, dateNow);
    }
  }, [customerId, idSalon, date, employeeID]);

  const getProductEmployeeData = async (
    customerId: any,
    idSalon: any,
    employeeID: any,
    date: any,
  ) => {
    try {
      const response = await getParticularEmployeeProduct(
        customerId,
        idSalon,
        employeeID,
        date,
      );
      setProductList(response?.data?.products);
    } catch (error: any) {}
  };
  useEffect(() => {
    if (customerId && idSalon) {
      const presentDate = new Date();
      const month = String(presentDate.getMonth() + 1).padStart(2, '0');
      const presentDay = String(presentDate.getDate()).padStart(2, '0');
      const dateNow = `${presentDate.getFullYear()}/${month}/${presentDay}`;
      getProductEmployeeData(customerId, idSalon, employeeID, dateNow);
    }
  }, [customerId, idSalon, date, employeeID]);

  const getSingleEmployeeData = async (customerId: any, idSalon: any) => {
    try {
      const response = await getSingleEmployee(customerId, idSalon, employeeID);

      setEmployeeData(response?.data);
      setLoading(false);
    } catch (error: any) {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (customerId && idSalon) {
      getSingleEmployeeData(customerId, idSalon);
    }
  }, [customerId, idSalon, employeeID]);

  const getSalonIdFromLocalStorage = async () => {
    try {
      customerIdw = await AsyncStorage.getItem('customerId');
      salonIds = await AsyncStorage.getItem('salonId');

      setSalonId(idSalon);
      setcustomerId(customerIdw);
    } catch (err) {}
  };
  useEffect(() => {
    getSalonIdFromLocalStorage();
  }, []);
  useEffect(() => {
    setEmployeeData({
      ...employeeData,
      customerId: customerId,
      salonId: idSalon,
    });
  }, [customerId, idSalon, employeeID]);

  useEffect(() => {
    const data = allDatesOfMonth.filter(res => res.isToday === true);
    data.map(date => {
      if (!selecteDate) {
        setSelectDate(date.dateOfMonth);
      }
    });
  }, [allDatesOfMonth]);

  const toggleModal = () => {
    setModalVisible(!modalVisible);
  };

  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  const handleDateClick = (
    customerId: any,
    idSalon: any,
    employeeId: any,
    date: any,
  ) => {
    getServiceEmployeeData(customerId, idSalon, employeeId, date);
    getProductEmployeeData(customerId, idSalon, employeeId, date);
  };

  // console.log(employeeData);
  const navigation = useNavigation(); // Access navigation object
  return (
    <View>
      <View style={styles.container}>
        <TouchableOpacity
          style={styles.AvatarFlex}
          onPress={() => navigation.navigate('Dashboard')} // Navigate to Dashboard
        >
          <Avatar
            size={30} // Adjust the size of the avatar circle
            rounded
            source={
              employeeData?.employeeGender === 'Male'
                ? require('../assets/Icons/Maleimg.png') // Path to the male icon
                : employeeData?.employeeGender === 'Female'
                ? require('../assets/Icons/Femaleimg.png') // Path to the female icon
                : null // Fallback if gender is not specified
            }
            title={
              !employeeData?.employeeGender && // Fallback to initials if gender is not specified
              employeeData?.employeeName &&
              employeeData?.employeeName
                .split(' ')
                .map(word => word.charAt(0))
                .join('')
            }
            containerStyle={{
              borderWidth: 0,
              borderColor: 'rgba(141, 75, 205, 1)',
              overflow: 'hidden',
              height: 35,
            }}
            imageProps={{
              resizeMode: 'cover',
              style: {
                width: '100%',
                height: '100%',
              },
            }}
          />

          <View style={{flex: 1, marginLeft: 10}}>
            <Text
              style={{
                color: 'black',
                fontSize: responsiveFontSize(2.3),
                fontWeight: '800',
              }}>
              {employeeData.employeeName}
            </Text>
            <Text style={{color: 'grey', fontSize: responsiveFontSize(1.7)}}>
              {employeeData.employeeDesignation || '- - - - - - - - -'}
            </Text>
          </View>

          <MaterialIcons
            name={'keyboard-arrow-right'}
            size={24}
            color="#ABAFB4"
          />
        </TouchableOpacity>
        <View style={styles.containerCalender}>
          <View style={styles.textContainer}>
            <Text style={styles.weekText}>This Week</Text>
            <Text style={styles.dateText}>2-8 Sep 2024</Text>
          </View>
          <Text style={styles.calendarText}>Calendar</Text>
        </View>

        <View style={styles.TabFlex}>
          <View style={styles.buttonTab}>
            <Image
              source={require('../assets/Icons/Inocme.png')}
              style={styles.GrowArrow}
            />
            <View>
              <Text
                style={{
                  flexWrap: 'wrap',
                  width: responsiveWidth(20),
                  color: '#000',
                  fontWeight: '600',
                  fontSize: responsiveFontSize(2),
                  marginBottom: responsiveWidth(1.2),
                }}>
                Income
              </Text>
              <Text
                style={{
                  flexWrap: 'wrap',
                  width: responsiveWidth(20),
                  color: '#000',
                  fontWeight: '600',
                  fontSize: responsiveFontSize(1.9),
                  marginBottom: responsiveWidth(1.2),
                }}>
                {'\u20B9'} 00.00
              </Text>
            </View>
          </View>
          <View style={styles.buttonTab}>
            <Image
              source={require('../assets/Icons/Incentive.png')}
              style={styles.GrowArrow}
            />
            <View>
              <Text
                style={{
                  flexWrap: 'wrap',
                  width: responsiveWidth(20),
                  color: '#000',
                  fontWeight: '600',
                  fontSize: responsiveFontSize(2),
                  marginBottom: responsiveWidth(1.2),
                }}>
                Incentive
              </Text>
              <Text
                style={{
                  flexWrap: 'wrap',
                  width: responsiveWidth(20),
                  color: '#000',
                  fontWeight: '600',
                  fontSize: responsiveFontSize(1.9),
                  marginBottom: responsiveWidth(1.2),
                }}>
                {'\u20B9'} 00.00
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.calenderDropdown}>
          <Text style={{color: 'gray'}}>
            {selectedYear !== null && selectedMonth !== null
              ? ` ${selectedYear} ${monthNames[selectedMonth - 1]}`
              : 'Select a year and month'}
          </Text>
          <Icon
            name="downcircleo"
            size={18}
            color={'gray'}
            onPress={toggleModal}
          />
        </View>
        <Modal
          animationType="fade"
          transparent={true}
          visible={modalVisible}
          onRequestClose={() => {
            setModalVisible(false);
          }}>
          <View>
            <DatePicker
              mode="monthYear"
              selectorStartingYear={2000}
              onMonthYearChange={(selectedDate: string) => {
                const arr: any = selectedDate.split(' ');
                setSelectedYear(arr[0]);
                setSelectedMonth(arr[1]);
              }}
            />
            <TouchableOpacity onPress={toggleModal} style={styles.closeButton}>
              <Text style={{color: 'black'}}>Close</Text>
            </TouchableOpacity>
          </View>
        </Modal>

        <View style={[styles.calenderView]}>
          <ScrollView horizontal>
            <View style={{flexDirection: 'row', gap: 10}}>
              {allDatesOfMonth.map(res => {
                return (
                  <TouchableOpacity
                    key={res.dateOfMonth}
                    style={[
                      styles.calenderBox,
                      selecteDate === res.dateOfMonth && styles.todayBox,
                    ]}
                    onPress={e => {
                      setSelectDate(res.dateOfMonth);
                      const month = String(selectedMonth).padStart(2, '0');
                      const date =
                        res.dateOfMonth < 10
                          ? `0${res.dateOfMonth}`
                          : `${res.dateOfMonth}`;
                      const formattedDate = `${selectedYear}/${month}/${date}`;
                      handleDateClick(
                        customerId,
                        idSalon,
                        employeeID,
                        formattedDate,
                      );
                    }}>
                    <Text
                      style={[
                        {color: 'grey', fontWeight: '600'},
                        selecteDate === res.dateOfMonth &&
                          styles.selectedDateText,
                      ]}>
                      {res.dayOfWeek}
                    </Text>
                    <Text
                      style={[
                        {color: 'grey', fontWeight: '600'},
                        selecteDate === res.dateOfMonth &&
                          styles.selectedDateText,
                      ]}>
                      {res.dateOfMonth}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
        </View>

        <View style={{height: responsiveHeight(30)}}>
          <NavigationAddServiceAndAddProduct
            serviceList={serviceList}
            productList={productList}
            isLoading={isLoading}
          />
        </View>
        {/* <View>
          <Text style={{color: 'black'}}>Work Summary</Text>
        </View> */}
      </View>
    </View>
  );
};

export default ParticularEmployee;

const styles = StyleSheet.create({
  container: {
    height: responsiveHeight(100),
    width: responsiveWidth(100),
    backgroundColor: 'white',
  },
  container2: {
    flex: 1,
    width: responsiveWidth(100),
    backgroundColor: 'white',
    marginTop: responsiveHeight(15),
    borderTopLeftRadius: responsiveWidth(20),
    borderTopRightRadius: responsiveWidth(20),
    zIndex: 1,
  },
  employeeBox: {
    height: responsiveHeight(26),
    width: responsiveWidth(86),
    backgroundColor: 'white',
    borderRadius: responsiveWidth(10),
    position: 'absolute',
    bottom: responsiveHeight(69),
    marginLeft: responsiveWidth(8),
    elevation: 10,
  },
  textFlex: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 3,
  },
  employeeName: {
    color: 'black',
    fontSize: responsiveFontSize(2.5),
    bottom: responsiveHeight(2),
    fontWeight: '600',
  },
  employeeDesignation: {
    color: 'gray',
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
    alignSelf: 'center',
    bottom: responsiveHeight(2),
  },
  button: {
    height: responsiveHeight(7),
    width: responsiveWidth(40),
    borderRadius: responsiveWidth(4),
  },
  buttonFlex: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  textFlex2: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  calenderDropdown: {
    marginTop: responsiveHeight(5),
    flexDirection: 'row',
    gap: 5,
    marginLeft: responsiveWidth(4),
    alignItems: 'center',
  },
  margin: {
    borderColor: 'rgba(210, 210, 210, 1)',
  },
  service: {
    color: 'rgba(2, 42, 114, 1)',
    fontSize: responsiveFontSize(2.2),
    marginTop: responsiveHeight(2),
    fontWeight: '600',
  },
  ListBox: {
    height: responsiveHeight(6),
    width: responsiveWidth(80),
    alignSelf: 'center',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(2),
    borderRadius: responsiveWidth(2),
  },
  listText: {
    color: 'rgba(2, 42, 114, 1)',
    fontSize: responsiveFontSize(2.3),
    fontWeight: '600',

    alignSelf: 'center',

    borderColor: 'white',
  },
  listText2: {
    color: 'rgba(2, 42, 114, 1)',
    fontSize: responsiveFontSize(2),
    fontWeight: '600',

    alignSelf: 'center',
  },
  mainFlex: {
    flexDirection: 'row',

    justifyContent: 'center',
    alignItems: 'center',
    textAlign: 'center',
    gap: 100,
  },
  Menu: {
    marginTop: responsiveHeight(3),
    marginLeft: responsiveWidth(7),
  },
  date: {
    height: responsiveHeight(14),
    width: responsiveWidth(15),
    backgroundColor: 'rgba(205, 124, 255,0.40)',
    marginTop: responsiveHeight(3),
    marginLeft: responsiveWidth(2),
    borderRadius: responsiveWidth(10),
  },
  LineFlex: {
    flexDirection: 'row',
  },
  calenderBox: {
    height: responsiveHeight(12),
    width: responsiveWidth(15),
    backgroundColor: 'rgba(238, 238, 238, 1)',
    borderRadius: responsiveWidth(10),
    marginTop: responsiveHeight(2),
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 25,
  },
  calenderView: {
    height: responsiveHeight(20),
    paddingRight: responsiveWidth(5),
    paddingLeft: responsiveWidth(5),
    alignItems: 'center',
  },
  todayBox: {
    height: responsiveHeight(12),
    width: responsiveWidth(15),
    backgroundColor: ' rgba(141, 75, 205, 1)',
  },
  selectedDateText: {
    color: 'white',
    fontWeight: '700',
  },

  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  service2: {
    color: 'rgba(2, 42, 114, 1)',
    fontSize: responsiveFontSize(2.2),
    marginTop: responsiveHeight(2),
    fontWeight: '600',
    marginLeft: responsiveWidth(5),
  },

  closeButton: {
    backgroundColor: 'white',
    padding: 10,
    alignItems: 'center',
    borderRadius: responsiveWidth(2),
  },
  closeButtonText: {
    color: 'blue',
  },
  NameFlex: {
    display: 'flex',
    flexDirection: 'row',

    justifyContent: 'space-around',
  },

  serviceText: {
    color: 'rgba(2, 42, 114, 1)',
    fontSize: responsiveFontSize(2.2),
    fontWeight: '600',
  },
  activeTab: {
    color: 'rgba(169, 169, 169, 1)',
  },
  AvatarFlex: {
    display: 'flex',
    flexDirection: 'row', // Keeps avatar and text in a horizontal line
    justifyContent: 'space-between', // Pushes arrow to the right-most corner
    alignItems: 'center', // Vertically centers the content
    padding: responsiveWidth(6),
    marginTop: responsiveHeight(1),
    borderBottomWidth: 1, // Adds a border line at the bottom
    borderBottomColor: 'rgba(0, 0, 0, 0.1)', // Light grey color for the line
  },
  buttonTab: {
    backgroundColor: '#F9F9F9',
    width: responsiveWidth(43),
    paddingVertical: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    marginBottom: responsiveHeight(1.3),
    // borderRadius: responsiveWidth(4.5),
    // elevation: 4,
  },
  TabFlex: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    marginTop: responsiveHeight(1),
    borderBottomWidth: 1, // Adds a border line at the bottom
    borderBottomColor: 'rgba(0, 0, 0, 0.1)', // Light grey color for the line
  },
  containerCalender: {
    padding: 5, // Add padding around the entire container
    // backgroundColor: '#f5f5f5', // Light background color
    borderRadius: 10, // Rounded corners
    margin: 10, // Space outside the container
    flexDirection: 'row', // Row layout to place the Calendar on the right
    justifyContent: 'space-between', // Distribute the space between the left and right elements
    alignItems: 'center', // Center items vertically
  },
  textContainer: {
    flexDirection: 'column', // Stack the text vertically
    justifyContent: 'flex-start', // Align text to the top
  },
  weekText: {
    fontSize: 18, // Larger font size for the title
    fontWeight: 'bold', // Bold font for emphasis
    color: '#333', // Dark color for the text
    marginBottom: 5, // Space between the title and date
  },
  dateText: {
    fontSize: 12, // Medium font size for the date
    color: '#666', // Lighter gray color for the date
    marginBottom: 10, // Space between the date and calendar
  },
  calendarText: {
    fontSize: 15, // Slightly larger font for the "Calendar" text
    fontWeight: '500', // Medium weight for the calendar label
    color: '#007bff', // Blue color for the calendar label
    textAlign: 'right', // Ensure Calendar text aligns to the right
  },
  GrowArrow: {
    width: 50,
    height: 50,
    marginRight: 5,
    backgroundColor: 'white', // White background for the icon
    padding: 10,
    borderRadius: 8,
  },
});

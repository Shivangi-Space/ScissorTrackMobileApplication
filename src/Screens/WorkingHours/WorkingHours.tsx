import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ScrollView,
  Platform,
  Image,
} from 'react-native';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { RootStackParamList } from '../../Navigation/AuthStack';
import { RouteProp } from '@react-navigation/native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import LinearGradient from 'react-native-linear-gradient';

interface OrganizationProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'workinghours'>;
  route: RouteProp<RootStackParamList, 'workinghours'>;
}

const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const WorkingHours = ({ navigation, route }: OrganizationProps) => {
  const { salonData } = route.params || {};
  const [closedDays, setClosedDays] = useState<number[]>([]);
  const [isTimePickerVisible, setIsTimePickerVisible] = useState(false);
  const [activeTimeField, setActiveTimeField] = useState({ day: '', field: '' });
  const [selectedTime, setSelectedTime] = useState('');

  const [isSubmitButtonDisabled, setIsSubmitButtonDisabled] = useState(true);
  console.log(salonData, 'salonDatax');
  interface WorkingHour {
    from: string;
    to: string;
    fromPeriod: 'AM' | 'PM';
    toPeriod: 'AM' | 'PM';
    start: string;
    end: string;
  }
  const [workingHours, setWorkingHours] = useState<Record<string, WorkingHour>>(
    weekDays.reduce((acc: Record<string, WorkingHour>, day) => {
      acc[day] = {
        from: '',
        to: '',
        fromPeriod: 'AM',
        toPeriod: 'PM',
        start: '',
        end: '',
      };
      return acc;
    }, {}),
  );
   // Log salon data only once when component mounts
   useEffect(() => {
    console.log('Initial Salon Data:', salonData);
  }, []); // Empty dependency array ensures this runs only once

  // 24 Hour clock
  // const handleTimeConfirm = (time: Date) => {
  //   const formattedTime = time.toLocaleTimeString([], {
  //     hour: '2-digit',
  //     minute: '2-digit',
  //     hour12: false
  //   });

  //   setWorkingHours(prev => ({
  //     ...prev,
  //     [activeTimeField.day]: {
  //       ...prev[activeTimeField.day],
  //       [activeTimeField.field]: formattedTime
  //     }
  //   }));

  //   setIsTimePickerVisible(false);
  // };

  // 12 hour clocl
  const handleTimeConfirm = (time: Date) => {
    // const formattedTime = time.toLocaleTimeString([], {
    //   hour: 'numeric',
    //   minute: '2-digit',
    //   hour12: true
    // })
    // .split(' ')[0]; // Only take the time part, removing AM/PM
    const hours = time.getHours();
    const minutes = time.getMinutes();
    const period = hours >= 12 ? 'PM' : 'AM';
    const formattedHours = hours % 12 || 12;
    const formattedTime = `${formattedHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;

    setWorkingHours(prev => ({
      ...prev,
      [activeTimeField.day]: {
        ...prev[activeTimeField.day],
        [activeTimeField.field]: formattedTime
      }
    }));

    setIsTimePickerVisible(false);
  };

  const handleSubmit = () => {
    // Process working hours data
    const processedWorkingHours = Object.entries(workingHours).map(([day, hours]) => ({
      day: day,
      openTime: `${hours.from} ${hours.fromPeriod}`,
      closeTime: `${hours.to} ${hours.toPeriod}`,
      isClosed: closedDays.includes(weekDays.indexOf(day))
    }));
  
    // Prepare salon data with working hours
    const salonDataWithHours = {
      ...salonData,
      workingHours: processedWorkingHours,
      closedDays: closedDays
    };
  
    console.log('Final Salon Data:', salonDataWithHours);
  
    // Navigate to next screen with complete data
    navigation.navigate('SalonCategoryList', {
      salonData: salonDataWithHours,
    });
  };


  const toggleClosedDay = (index: number) => {
    if (closedDays.includes(index)) {
      setClosedDays(closedDays.filter(day => day !== index));
    } else {
      setClosedDays([...closedDays, index]);
    }
  };

  const handleTimeChange = (day: string, field: string, value: string) => {
    setWorkingHours(prev => ({
      ...prev,
      [day]: { ...prev[day], [field]: value },
    }));
  };

  const togglePeriod = (day: string, field: keyof WorkingHour) => {
    setWorkingHours(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        [field]: prev[day][field] === 'AM' ? 'PM' : 'AM',
      },
    }));
  };

  // useEffect(() => {
  //   const isWorkingDayFilled = weekDays.some(
  //     (day, index) =>
  //       !closedDays.includes(index) &&
  //       workingHours[day].from.trim() !== '' &&
  //       workingHours[day].to.trim() !== '',
  //   );
  //   setIsSubmitButtonDisabled(!isWorkingDayFilled);
  // }, [closedDays, workingHours]);

  useEffect(() => {
    const hasClosedDays = closedDays.length > 0;
    const hasOneWorkingDayFilled = weekDays.some(
      (day, index) =>
        !closedDays.includes(index) &&
        workingHours[day].from.trim() !== '' &&
        workingHours[day].to.trim() !== ''
    );

    setIsSubmitButtonDisabled(!(hasClosedDays && hasOneWorkingDayFilled));
  }, [closedDays, workingHours]);

  return (
    <View style={styles.container}>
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
        <Text style={styles.title}>Working Hours</Text>
      </View> */}

<LinearGradient
      colors={['#E194D3', '#273186']}
      start={{x: 0.65, y: 0.95}}
      end={{x: 0.41, y: 0.01}}
      locations={[0, 1]}
      style={styles.headerGradient}
    >
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}>
          <Image
            source={require('../../assets/Icons/arrowleft.png')}
            style={{
              height: responsiveHeight(4.2),
              width: responsiveWidth(9),
            }}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Working Hours</Text>
      </View>
    </LinearGradient>


      <View style={{marginHorizontal: responsiveWidth(5), 
      // paddingHorizontal: responsiveWidth(5)
      }}>
      <View contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.subtitle}>Select your closed days</Text>
        <View style={styles.daysContainer}>
          {days.map((day, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.dayCircle,
                closedDays.includes(index) && styles.selectedDay,
              ]}
              onPress={() => toggleClosedDay(index)}>
              {/* <Text
                style={[
                  styles.dayText,
                  closedDays.includes(index) && styles.selectedDayText,
                ]}>
                {day}
              </Text> */}

{closedDays.includes(index) ? (
        <LinearGradient
          colors={['#E194D3', '#273186']}
          start={{x: 0.65, y: 0.95}}
          end={{x: 0.41, y: 0.01}}
          locations={[0, 1]}
          style={[styles.dayCircle, { position: 'absolute', width: '100%', height: '100%' }]}
        />
      ) : null}
      <Text
        style={[
          styles.dayText,
          closedDays.includes(index) && styles.selectedDayText,
        ]}>
        {day}
      </Text>
              
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.subtitle}>Select your working hours</Text>
        {/* {weekDays.map((day, index) => (
          <View key={index} style={styles.timeRow}>
            <Text style={styles.dayLabel}>{day}</Text>
            <View style={styles.timeInputContainer}>
              <TouchableOpacity
                style={[styles.timeInput, { justifyContent: 'center' }]}
                onPress={() => {
                  setActiveTimeField({ day, field: 'from' });
                  setIsTimePickerVisible(true);
                }}>
                <Text style={{ color: 'black', textAlign: 'center' }}>
                  {workingHours[day].from || '00:00'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.periodButton}
                onPress={() => togglePeriod(day, 'fromPeriod')}>
                <Text style={styles.periodText}>
                  {workingHours[day].fromPeriod}
                </Text>
              </TouchableOpacity>
              <Text style={styles.toText}>to</Text>
              <TouchableOpacity
                style={[styles.timeInput, { justifyContent: 'center' }]}
                onPress={() => {
                  setActiveTimeField({ day, field: 'to' });
                  setIsTimePickerVisible(true);
                }}>
                <Text style={{ color: 'black', textAlign: 'center' }}>
                  {workingHours[day].to || '00:00'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.periodButton}
                onPress={() => togglePeriod(day, 'toPeriod')}>
                <Text style={styles.periodText}>
                  {workingHours[day].toPeriod}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ))} */}

{weekDays.map((day, index) => {
  const isClosedDay = closedDays.includes(index);
  return (
    <View key={index} style={styles.timeRow}>
      <Text style={[styles.dayLabel, isClosedDay && styles.disabledText]}>{day}</Text>
      <View style={[
        styles.timeInputContainer,
        isClosedDay && styles.disabledContainer
      ]}>
        <TouchableOpacity
          disabled={isClosedDay}
          style={[
            styles.timeInput,
            { justifyContent: 'center' },
            isClosedDay && styles.disabledInput
          ]}
          onPress={() => {
            setActiveTimeField({ day, field: 'from' });
            setIsTimePickerVisible(true);
          }}>
          <Text style={{ 
            color: isClosedDay ? '#999' : 'black',
            textAlign: 'center' 
          }}>
            {workingHours[day].from || '00:00'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          disabled={isClosedDay}
          style={[
            styles.periodButton,
            isClosedDay && styles.disabledInput
          ]}
          onPress={() => togglePeriod(day, 'fromPeriod')}>
          <Text style={[
            styles.periodText,
            isClosedDay && styles.disabledText
          ]}>
            {workingHours[day].fromPeriod}
          </Text>
        </TouchableOpacity>
        <Text style={[styles.toText, isClosedDay && styles.disabledText]}>to</Text>
        <TouchableOpacity
          disabled={isClosedDay}
          style={[
            styles.timeInput,
            { justifyContent: 'center' },
            isClosedDay && styles.disabledInput
          ]}
          onPress={() => {
            setActiveTimeField({ day, field: 'to' });
            setIsTimePickerVisible(true);
          }}>
          <Text style={{ 
            color: isClosedDay ? '#999' : 'black',
            textAlign: 'center' 
          }}>
            {workingHours[day].to || '00:00'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          disabled={isClosedDay}
          style={[
            styles.periodButton,
            isClosedDay && styles.disabledInput
          ]}
          onPress={() => togglePeriod(day, 'toPeriod')}>
          <Text style={[
            styles.periodText,
            isClosedDay && styles.disabledText
          ]}>
            {workingHours[day].toPeriod}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
})}
      </View>
      <DateTimePickerModal
        isVisible={isTimePickerVisible}
        mode="time"
        onConfirm={handleTimeConfirm}
        onCancel={() => setIsTimePickerVisible(false)}
        is24Hour={false}
      />
      </View>

      {/* <TouchableOpacity
        style={[
          styles.continueButton,
          isSubmitButtonDisabled && styles.disabledButton,
        ]}
        disabled={isSubmitButtonDisabled}
        onPress={handleSubmit}
        >
        <Text style={styles.continueText}>Continue</Text>
      </TouchableOpacity> */}

<TouchableOpacity
        style={[
          styles.UpdateBtn,
          isSubmitButtonDisabled && styles.disabledButton,
        ]}
        disabled={isSubmitButtonDisabled}
        onPress={handleSubmit}
      >
        <LinearGradient
          colors={['#E194D3', '#273186']}
          start={{x: 0.65, y: 0.95}}
          end={{x: 0.41, y: 0.01}}
          locations={[0, 1]}
          style={[styles.UpdateText, { position: 'absolute', width: '100%', height: '100%', borderRadius: responsiveWidth(3) }]}
        />
        <Text style={styles.UpdateText}>Continue</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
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
    paddingHorizontal: responsiveWidth(4),
    marginTop: responsiveHeight(1),
  },
  headerContent: {
    flex: 1,
    marginLeft: responsiveWidth(4),
  },
  headerTitle: {
    fontSize: responsiveFontSize(2.4),
    fontWeight: 'bold',
    color: '#fff',
  },
  title: {
    fontSize: responsiveFontSize(2.5),
    fontWeight: 'bold',
    paddingHorizontal: responsiveWidth(23),
    color: '#6C33A3',
  },
  subtitle: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: 'bold',
    marginVertical: responsiveWidth(5),
    color: '#000',
  },
  daysContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: responsiveHeight(3),
  },
  dayCircle: {
    width: responsiveWidth(10),
    height: responsiveHeight(5),
    borderRadius: 18,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedDay: {
    backgroundColor: '#6C33A3',
  },
  dayText: {
    color: '#6C33A3',
  },
  selectedDayText: {
    color: '#fff',
  },
  scrollContainer: {
    paddingHorizontal: responsiveWidth(5),
    marginHorizontal: responsiveWidth(5),
  },
  backButton: {
    paddingVertical: 10,
    marginRight: responsiveWidth(4)
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: responsiveHeight(2),
    height: responsiveHeight(4),
    width: responsiveWidth(90),
  },
  dayLabel: {
    width: responsiveWidth(10),
    color: 'black',
    marginRight: 20,
  },
  timeInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    color: 'black',
  },
  timeInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    padding: responsiveWidth(1),
    height: responsiveHeight(4),
    width: responsiveWidth(15),
    textAlign: 'center',
    marginHorizontal: responsiveWidth(2),
    color: 'black',
  },
  periodButton: {
    borderWidth: 1,
    borderColor: '#ddd',
    marginHorizontal: responsiveWidth(2),
    // padding: responsiveWidth(1),
    borderRadius: 5,
  },
  periodText: {
    marginHorizontal: 4,
    padding: responsiveWidth(1),
    color: 'grey',
  },
  toText: {
    marginHorizontal: responsiveWidth(2),
    color: 'black',
  },
  // continueButton: {
  //   height: responsiveHeight(6),
  //   width: responsiveWidth(40),
  //   backgroundColor: 'rgba(141, 75, 205, 1)',
  //   padding: responsiveWidth(3),
  //   borderRadius: responsiveWidth(3),
  //   marginVertical: responsiveHeight(10),
  //   marginRight: responsiveWidth(5),
  //   alignSelf: 'flex-end',
  //   alignItems: 'center',
  //   justifyContent: 'center',
  //   overflow: 'hidden', // Add this to keep gradient within borders
  // },
  // continueText: {
  //   color: '#fff',
  //   fontSize: responsiveFontSize(2),
  //   zIndex: 1,
  // },
  
  UpdateBtn: {
    height: responsiveHeight(6),
    width: responsiveWidth(40),
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    textAlign: 'center',
    alignSelf: 'flex-end',
    backgroundColor: 'rgba(141, 75, 205, 1)',
    borderRadius: responsiveWidth(3),
    marginVertical: responsiveHeight(3),
    marginTop: responsiveHeight(13),
    marginRight: responsiveWidth(5), // Optional: add some right margin
    color: 'white',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}), // Apply cursor style only for web
  },

  UpdateText: {
    color: 'white',
    alignSelf: 'center',
    fontSize: responsiveFontSize(1.9),
    fontWeight: '800',
  },
  disabledButton: {
    opacity: 0.5,
  },

  disabledText: {
    color: '#999',
  },
  disabledInput: {
    backgroundColor: '#f5f5f5',
    borderColor: '#ddd',
  },
  disabledContainer: {
    opacity: 0.7,
  },
});

export default WorkingHours;

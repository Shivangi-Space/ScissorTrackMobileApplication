import React from'react';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useState, useEffect } from 'react';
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
import AppMainHeader from '../../@ui/app-header/AppMainHeader';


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
  const [canContinue, setCanContinue] = useState(false);
  const [setAllSame, setSetAllSame] = useState(false);
  const [syncPeriods, setSyncPeriods] = useState<{ fromPeriod: string; toPeriod: string } | null>(null);


  const [isSubmitButtonDisabled, setIsSubmitButtonDisabled] = useState(true);
  const [isAutoFillEnabled, setIsAutoFillEnabled] = useState(false);


  // console.log(salonData, 'salonDatax');
  console.log("Lets fetch data: ", salonData);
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


  // 12 hour clocl
  const handleTimeConfirm = (time: Date) => {
    const hours = time.getHours();
    const minutes = time.getMinutes();
    const period = hours >= 12 ? 'PM' : 'AM';
    const formattedHours = hours % 12 || 12;
    const formattedTime = `${formattedHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;

    // Update both time and period based on the selected time
    setWorkingHours(prev => ({
      ...prev,
      [activeTimeField.day]: {
        ...prev[activeTimeField.day],
        [activeTimeField.field]: formattedTime,
        // Update the corresponding period field based on which time field is being set
        [`${activeTimeField.field}Period`]: period
      }
    }));

    setIsTimePickerVisible(false);
  };


  useEffect(() => {
    // Check if any day has both start and end times set
    const hasValidWorkingHours = Object.values(workingHours).some(hours => {
      const hasFrom = hours.from && hours.from.trim() !== '';
      const hasTo = hours.to && hours.to.trim() !== '';
      return hasFrom && hasTo;
    });
  
    // Also, ensure salonLogo is present
    if (salonData?.salonLogo && hasValidWorkingHours) {
      setIsSubmitButtonDisabled(false);
    } else {
      setIsSubmitButtonDisabled(true);
    }
  }, [workingHours, salonData?.salonLogo]);
  
  // const handleSubmit = () => {
  //   if (!salonData?.salonLogo) {
  //     console.warn('⚠️ Cannot proceed: salonLogo is missing');
  //     // You can even alert the user or prevent navigation here
  //     return;
  //   }
  //   // Process working hours data
  //   const processedWorkingHours = Object.entries(workingHours).map(([day, hours]) => ({
  //     day: day,
  //     openTime: `${hours.from} ${hours.fromPeriod}`,
  //     closeTime: `${hours.to} ${hours.toPeriod}`,
  //     isClosed: closedDays.includes(weekDays.indexOf(day))
  //   }));

  //   // Prepare salon data with working hours and conditionally closedDays
  //   const salonDataWithHours = {
  //     ...salonData,
  //     workingHours: processedWorkingHours,
  //     ...(closedDays.length > 0 && { closedDays }) // only include if closedDays has entries
  //   };

  //   console.log('Final Salon Data:', salonDataWithHours);

  //   // Navigate to next screen with complete data
  //   navigation.navigate('SalonCategoryList', {
  //     salonData: salonDataWithHours,
  //   });
  // };

  // const handleSubmit = () => {
  //   if (!salonData?.salonLogo) {
  //     console.warn('⚠️ Cannot proceed: salonLogo is missing');
  //     return;
  //   }
  
  //   // Process working hours data
  //   const processedWorkingHours = Object.entries(workingHours).map(([day, hours]) => ({
  //     day: day,
  //     openTime: `${hours.from} ${hours.fromPeriod}`,
  //     closeTime: `${hours.to} ${hours.toPeriod}`,
  //     isClosed: closedDays.includes(weekDays.indexOf(day))
  //   }));
  
  //   // Prepare salon data with working hours and conditionally closedDays
  //   const salonDataWithHours = {
  //     ...salonData,
  //     workingHours: processedWorkingHours,
  //     ...(closedDays.length > 0 && { closedDays }) // only include if closedDays has entries
  //   };
  
  //   console.log('Final Salon Data:', salonDataWithHours);
  
  //   // Navigate to next screen with complete data
  //   navigation.navigate('SalonCategoryList', {
  //     salonData: salonDataWithHours,
  //   });
  // };

  const handleSubmit = () => {
    // Validate that if a day has one time set, it must have both
    const hasIncompleteTimes = Object.entries(workingHours).some(([day, hours], index) => {
      if (closedDays.includes(index)) return false; // Skip closed days
      const hasFrom = hours.from.trim() !== '';
      const hasTo = hours.to.trim() !== '';
      return (hasFrom && !hasTo) || (!hasFrom && hasTo); // Check if only one time is set
    });

    if (hasIncompleteTimes) {
      return; // Just return without setting validation error
    }

    const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const mappedClosedDays = closedDays.map(index => dayNames[index]);  
  
    // Process working hours data
    const processedWorkingHours = Object.entries(workingHours).map(([day, hours]) => ({
      day: day,
      openTime: `${hours.from} ${hours.fromPeriod}`,
      closeTime: `${hours.to} ${hours.toPeriod}`,
      isClosed: closedDays.includes(weekDays.indexOf(day)),
    }));
  
    // Prepare salon data with working hours and conditionally closedDays
    // const salonDataWithHours = {
    //   ...salonData,
    //   workingHours: processedWorkingHours,
    //   // ...(closedDays.length > 0 && { closedDays }) // only include if closedDays has entries
    //   closedDays: mappedClosedDays,
    // };
     // Extract businessHours from first open day
  const firstOpenDay = processedWorkingHours.find(day => !day.isClosed);
  // const businessHours = {
  //   start: firstOpenDay?.openTime || '10:00 AM',
  //   end: firstOpenDay?.closeTime || '08:00 PM',
  // };
  const businessHours = processedWorkingHours
  .filter(day => !day.isClosed) // ✅ Keep only days the salon is open
  .map(day => ({
    day: day.day.toLowerCase(), // ✅ Convert to lowercase like "monday", "tuesday"
    start: day.openTime,        // ✅ Use the opening time as "start"
    end: day.closeTime          // ✅ Use the closing time as "end"
  }));


  const salonDataWithHours = {
    ...salonData,
    closedDays: mappedClosedDays,
    businessHours, // ✅ Only this goes to backend now
  };

  
    console.log('📅 Closed Days (named):', mappedClosedDays);
    console.log('🕒 Business Hours:', businessHours);
    console.log('🧾 Final Salon Data:', salonDataWithHours);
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

  const autoFillWorkingHours = () => {
    // Example: 9:00 AM to 5:00 PM for all days
    const defaultFrom = '10:00';
    const defaultTo = '08:00';
    const defaultFromPeriod = 'AM';
    const defaultToPeriod = 'PM';

    const updatedHours = { ...workingHours };

    weekDays.forEach(day => {
      updatedHours[day] = {
        from: defaultFrom,
        to: defaultTo,
        fromPeriod: defaultFromPeriod,
        toPeriod: defaultToPeriod,
        start: '', // update these if needed!
        end: '',
      };
    });

    setWorkingHours(updatedHours);
  };
  const clearWorkingHours = () => {
    const clearedHours = { ...workingHours };
    weekDays.forEach(day => {
      clearedHours[day] = {
        from: '',
        to: '',
        fromPeriod: 'AM',
        toPeriod: 'PM',
        start: '',
        end: '',
      };
    });
    setWorkingHours(clearedHours);
  };


  // useEffect(() => {
  //   const isWorkingDayFilled = weekDays.some(
  //   
  // 
  // 
  //   (day, index) =>
  //       !closedDays.includes(index) &&
  //       workingHours[day].from.trim() !== '' &&
  //       workingHours[day].to.trim() !== '',
  //   );
  //   setIsSubmitButtonDisabled(!isWorkingDayFilled);
  // }, [closedDays, workingHours]);

  useEffect(() => {
    const hasOneWorkingDayFilled = weekDays.some(
      (day, index) =>
        !closedDays.includes(index) && 
        workingHours[day].from.trim() !== '' &&
        workingHours[day].to.trim() !== ''
    );

    // Check for incomplete time entries
    const hasIncompleteTimes = Object.entries(workingHours).some(([day, hours], index) => {
      if (closedDays.includes(index)) return false;
      const hasFrom = hours.from.trim() !== '';
      const hasTo = hours.to.trim() !== '';
      return (hasFrom && !hasTo) || (!hasFrom && hasTo);
    });

    setIsSubmitButtonDisabled(!hasOneWorkingDayFilled || hasIncompleteTimes);
  }, [closedDays, workingHours]);


  return (
    <View style={styles.container}>
      <View>
        {/* <LinearGradient
          colors={['#E194D3', '#273186']}
          start={{ x: 0.65, y: 0.95 }}
          end={{ x: 0.41, y: 0.01 }}
          locations={[0, 1]}
          style={styles.headerGradient}
        >
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}>
              <Image
                source={require('../../assets/Icons/arrowleft.png')}
                style={{
                  height: 28,
                  width: 28,
                }}
              />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Salon Timings</Text>
          </View>
        </LinearGradient> */}

        <AppMainHeader 
          title='Salon Timings'
          leftButtonType='back'
        />
      </View>

      <View style={styles.contentContainer}>
        <View style={styles.listContainer}>
          <Text style={styles.subtitle}>Set the days your salon is closed</Text>

          <View style={styles.daysContainer}>
            {days.map((day, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.dayCircle,
                  closedDays.includes(index) && styles.selectedDay,
                ]}
                onPress={() => toggleClosedDay(index)}>

                {closedDays.includes(index) ? (
                  <View
                    style={[styles.dayCircle, { backgroundColor: '#F0F0F0', position: 'absolute', width: '100%', height: '100%' }]}
                  />
                ) : (
                  <LinearGradient
                    colors={['#E194D3', '#273186']}
                    start={{ x: 0.65, y: 0.95 }}
                    end={{ x: 0.41, y: 0.01 }}
                    locations={[0, 1]}
                    style={[styles.dayCircle, { position: 'absolute', width: '100%', height: '100%' }]}
                  />
                )}
                <Text
                  style={[
                    styles.dayText,
                    closedDays.includes(index) ? styles.disabledText : styles.selectedDayText,
                  ]}>
                  {day}
                </Text>


              </TouchableOpacity>
            ))}
          </View>

          {/* Autofill button moved below weekdays */}
          <View style={styles.autofillContainer}>
            <View style={styles.defaultTimingsContainer}>
              <Text style={styles.defaultTimingsText}>Default timing: 10:00 AM - 8:00 PM</Text>
            </View>
            <TouchableOpacity
              onPress={() => {
                const newValue = !isAutoFillEnabled;
                setIsAutoFillEnabled(newValue);

                if (newValue) {
                  autoFillWorkingHours();
                } else {
                  clearWorkingHours();
                }
              }}
              style={styles.autofillButton}
            >
              {isAutoFillEnabled ? (
                <LinearGradient
                  colors={['#E194D3', '#273186']}
                  start={{ x: 0.65, y: 0.95 }}
                  end={{ x: 0.41, y: 0.01 }}
                  locations={[0, 1]}
                  style={styles.autofillGradient}
                />
              ) : (
                <View style={styles.autofillCheckbox} />
              )}
              <Text style={styles.autofillText}>Auto Fill</Text>
            </TouchableOpacity>
          </View>

          <View style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: responsiveHeight(2),
          }}>
            <Text style={styles.subtitle}>Salon opening and closing timings</Text>
          </View>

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
                    disabled={true}
                    style={[
                      styles.periodButton,
                      isClosedDay && styles.disabledInput
                    ]}>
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
                    disabled={true}
                    style={[
                      styles.periodButton,
                      isClosedDay && styles.disabledInput
                    ]}>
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

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[
              styles.UpdateBtn,
              isSubmitButtonDisabled && styles.disabledButton,
            ]}
            disabled={isSubmitButtonDisabled}
            onPress={handleSubmit}
          >
            <LinearGradient
              colors={['#273186', '#E194D3']}
              start={{ x: 0.1, y: 0.1 }}
              end={{ x: 1, y: 0.5 }}
              style={[styles.UpdateBtn, { position: 'absolute', width: '100%', height: '100%' }]}
            />
            <Text style={styles.UpdateText}>Continue</Text>
          </TouchableOpacity>
        </View>
      </View>

      <DateTimePickerModal
        isVisible={isTimePickerVisible}
        mode="time"
        onConfirm={handleTimeConfirm}
        onCancel={() => setIsTimePickerVisible(false)}
        is24Hour={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  headerGradient: {
    paddingTop: responsiveHeight(2.5),
    paddingBottom: responsiveHeight(2.5),
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    alignItems: 'center',
    
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(6),
  },
  headerTitle: {
    fontSize: responsiveFontSize(2.4),
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
    textAlign: 'center',
    marginRight: responsiveWidth(8), // To offset the back button width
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
  contentContainer: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
  },
  listContainer: {
    flex: 1,
    marginHorizontal: responsiveWidth(5),
    marginTop: responsiveHeight(2),
  },
  buttonContainer: {
    paddingHorizontal: responsiveWidth(5),
    paddingBottom: responsiveHeight(2),
    alignItems: 'flex-end',
    backgroundColor: '#fff',
  },
  UpdateBtn: {
    height: responsiveHeight(6),
    width: responsiveWidth(40),
    justifyContent: 'center',
    alignItems: 'center',
    textAlign: 'center',
    backgroundColor: 'rgba(141, 75, 205, 1)',
    borderRadius: responsiveWidth(3),
    color: 'white',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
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
  autofillContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: responsiveHeight(2),
  
  },
  defaultTimingsContainer: {
    flex: 1,
  },
  defaultTimingsText: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
    fontWeight: '500',
  },
  autofillButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    paddingHorizontal: responsiveWidth(3),
    paddingVertical: responsiveHeight(1),
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  autofillGradient: {
    width: 20,
    height: 20,
    borderRadius: 4,
    marginRight: 8,
  },
  autofillCheckbox: {
    width: 20,
    height: 20,
    borderWidth: 1,
    borderColor: '#000000',
    borderRadius: 4,
    backgroundColor: 'white',
    marginRight: 8,
  },
  autofillText: {
    fontSize: responsiveFontSize(1.6),
    color: '#333',
    fontWeight: '500',
  },
});

export default WorkingHours;
import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet, Image} from 'react-native';
import moment from 'moment';
import {
  responsiveFontSize,
  responsiveHeight,
} from 'react-native-responsive-dimensions';

interface CustomDatePickerProps {
  onDateSelect: (date: string) => void;
  selectedDate?: string;
  onClose: () => void;
}

const CustomDatePicker: React.FC<CustomDatePickerProps> = ({
  onDateSelect,
  selectedDate,
  onClose,
}) => {
  const [currentMonth, setCurrentMonth] = React.useState(moment());

  const weeks = React.useMemo(() => {
    const start = currentMonth.clone().startOf('month').startOf('week');
    const end = currentMonth.clone().endOf('month');
    const days = [];
    let day = start.clone();

    while (day.isBefore(end, 'day')) {
      days.push(
        Array(7)
          .fill(0)
          .map(() => day.add(1, 'day').clone()),
      );
    }
    return days;
  }, [currentMonth]);

  const handleDateSelect = (date: moment.Moment) => {
    onDateSelect(date.format('YYYY-MM-DD'));
    onClose();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() =>
            setCurrentMonth(prev => prev.clone().subtract(1, 'month'))
          }>
          {/* <Text style={styles.arrow}>←</Text> */}
          <Image
            source={require('../assets/Icons/arrowright.png')}
            style={[
              styles.arrow,
              {
                transform: [{rotate: '180deg'}],
              },
            ]}
          />
        </TouchableOpacity>
        <Text style={styles.monthText}>{currentMonth.format('MMMM YYYY')}</Text>
        <TouchableOpacity
          onPress={() => setCurrentMonth(prev => prev.clone().add(1, 'month'))}>
          {/* <Text style={styles.arrow}>→</Text> */}
          <Image
            source={require('../assets/Icons/arrowright.png')}
            style={styles.arrow}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.weekDays}>
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
          <Text key={day} style={styles.weekDay}>
            {day}
          </Text>
        ))}
      </View>

      {weeks.map((week, i) => (
  <View key={i} style={styles.week}>
    {week.map(day => {
      const isSelected = selectedDate === day.format('YYYY-MM-DD');
      const isToday = day.isSame(moment(), 'day');
      const isCurrentMonth = day.isSame(currentMonth, 'month');
      const isTodaySelected = isToday && isSelected;
      return (
        <TouchableOpacity
          key={day.format('YYYY-MM-DD')}
          onPress={() => handleDateSelect(day)}
          style={[
            styles.day,
            isSelected && styles.selectedDay,
            isToday && !isSelected && styles.today,
            isTodaySelected && styles.todaySelected,
          ]}>
          <Text
            style={[
              styles.dayText,
              !isCurrentMonth && styles.otherMonthText,
              isSelected && styles.selectedDayText,
              isToday && !isSelected && styles.todayText,
              isTodaySelected && styles.todaySelectedText,
            ]}>
            {day.format('D')}
          </Text>
        </TouchableOpacity>
      );
    })}
  </View>
))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 8,
    width: '100%',
    height: responsiveHeight(40),
    maxHeight: 250,
    elevation: 5,
    position: 'absolute',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  otherMonthText:{
    color: '#ccc',
  },
  monthText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#000',
  },
  arrow: {
    width: 20,
    height: 20,
    // tintColor: '#F4722B',
    margin: 5,
  },
  weekDays: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: responsiveHeight(2),
    marginTop: responsiveHeight(1.2),
  },
  weekDay: {
    fontSize: 11,
    color: '#666',
    width: 22,
    textAlign: 'center',
  },
  week: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 2,
  },
  day: {
    width: 22,
    height: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 11,
  },
  dayText: {
    fontSize: responsiveFontSize(1.3),
    color: '#000',
  },
  selectedDay: {
    backgroundColor: '#F4722B',
  },
  selectedDayText: {
    color: 'white',
  },
  today: {
    borderWidth: 1,
    borderColor: '#F4722B',
  },
  todayText: {
    color: '#F4722B',
  },
  todaySelected: {
    backgroundColor: '#F4722B',
    borderWidth: 0,
  },
  todaySelectedText: {
    color: '#ffffff',
  },
});

export default CustomDatePicker;

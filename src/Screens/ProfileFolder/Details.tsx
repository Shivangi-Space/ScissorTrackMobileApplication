import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Animated,
} from 'react-native';
import React, {useContext, useState, useEffect} from 'react';
import {
  responsiveFontSize,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import {AuthContext} from '../Context/authContext';

// Custom Skeleton component for React Native
const SkeletonLoader = ({width, height}: {width: number; height: number}) => {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const animatedValue = new Animated.Value(0);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, [animatedValue]);

  return (
    <Animated.View
      style={{
        width,
        height,
        backgroundColor: '#E1E9EE',
        opacity: animatedValue,
        borderRadius: 4,
      }}
    />
  );
};

const Details = () => {
  const [org, setOrg]: any = useContext(AuthContext);
  const [showFullEmail, setShowFullEmail] = useState(false);

  const hideEmail = (email: string) => {
    const atIndex = email.indexOf('@');
    const displayedPart = email.substring(0, atIndex + 1);
    return `${displayedPart}...`;
  };

  const InfoRow = ({
    label,
    value,
    isEmail = false,
    color = '#000000',
  }: {
    label: string;
    value: string | null;
    isEmail?: boolean;
    color?: string;
  }) => (
    <View
      style={{
        flexDirection: 'row',
        marginBottom: 15,
      }}>
      <Text
        style={{
          fontSize: responsiveFontSize(2.2),
          fontWeight: '600',
          color: 'black',
          textAlign: 'auto',
          width: responsiveWidth(35),
        }}>
        {label} :
      </Text>
      {isEmail ? (
        <TouchableOpacity onPress={() => setShowFullEmail(!showFullEmail)}>
          <Text
            style={{
              fontSize: responsiveFontSize(2),
              color,
              fontWeight: '500',
              width: responsiveWidth(50),
            }}>
            {value ? (showFullEmail ? value : hideEmail(value)) : null}
            {!value && <SkeletonLoader width={responsiveWidth(30)} height={20} />}
          </Text>
        </TouchableOpacity>
      ) : (
        <Text
          style={{
            fontSize: responsiveFontSize(2),
            color,
            fontWeight: '500',
            width: responsiveWidth(39),
          }}>
          {value ? value : null}
          {!value && <SkeletonLoader width={responsiveWidth(30)} height={20} />}
        </Text>
      )}
    </View>
  );

  const capitalizeFirst = (str: string) =>
    str.charAt(0).toUpperCase() + str.slice(1);

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <InfoRow
              label="Salon Name"
              value={org?.salonName ? capitalizeFirst(org.salonName) : null}
            />
            <InfoRow
              label="E-mail"
              value={org?.salonEmail}
              isEmail={true}
            />
            <InfoRow
              label="Phone Number"
              value={org?.salonPhoneNumber}
            />
            <InfoRow
              label="Address"
              value={org?.salonAddress}
            />
            <InfoRow
              label="Country"
              value={org?.country ? capitalizeFirst(org.country) : null}
            />
            <InfoRow
              label="State"
              value={org?.state ? capitalizeFirst(org.state) : null}
            />
            <InfoRow
              label="City"
              value={org?.city ? capitalizeFirst(org.city) : null}
            />
            <InfoRow
              label="Colony Name"
              value={org?.colonyName ? capitalizeFirst(org.colonyName) : null}
            />
            <InfoRow
              label="Pincode"
              value={org?.pincode}
            />
            <InfoRow
              label="Landmark"
              value={org?.landmark ? capitalizeFirst(org.landmark) : null}
            />
            <InfoRow
              label="Status"
              value={org?.salonStatus ? capitalizeFirst(org.salonStatus) : '---'}
              color="#33A929"
            />
          </View>
        </ScrollView>
      </View>
    </View>
  );
};

export default Details;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    margin: 30,
    elevation: 9,
    borderRadius: 10,
  },
  content: {
    paddingHorizontal: 20,
    paddingVertical: 30,
  },
});
/* eslint-disable react-hooks/exhaustive-deps */
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableOpacity,
} from 'react-native';
import React, {useContext, useEffect, useState} from 'react';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {getAllSalonList} from '../../Store/Api';
import {AuthContext} from '../Context/authContext';
import {useNavigation} from '@react-navigation/native';
import {ScrollView} from 'react-native-gesture-handler';
import {useFocusEffect} from '@react-navigation/native';

const SalonList = () => {
  const [customerIds, setCustomerIds] = useState<string | null>('');
  const [salonList, setSalonList] = useState([]);
  const [org, setOrg]: any = useContext(AuthContext);
  const [selectedSalon, setSelectedSalon] = useState(null);
  const navigation = useNavigation<any>();

  const getSalonList = async () => {
    try {
      const response = await getAllSalonList(customerIds);
      setSalonList(response.data);
    } catch (error: any) {
      console.log('error', error);
    }
  };
  useFocusEffect(
    React.useCallback(() => {
      if (customerIds) {
        getSalonList();
      }
    }, [customerIds]),
  );
  useEffect(() => {
    if (customerIds) {
      getSalonList();
    }
  }, [customerIds]);
  const getSalonIdFromLocalStorage = async () => {
    try {
      const customerId = await AsyncStorage.getItem('customerId');
      setCustomerIds(customerId);
    } catch (err) {
      console.log(err);
    }
  };
  useEffect(() => {
    getSalonIdFromLocalStorage();
  }, []);

  const handleSwitchConfirmation = (value: any) => {
    setSelectedSalon(value);
  };

  const handleSwitch = () => {
    if (selectedSalon) {
      setOrg(selectedSalon);
      navigation.navigate('Home');
    }
  };
  const salons = [...salonList];

  salons.sort((a: any, b: any) => {
    if (a.salonId === org.salonId) return -1;
    if (b.salonId === org.salonId) return 1;
    return 0;
  });
  return (
    <View style={{flex: 1, backgroundColor: '#FFFFFF'}}>
      <TouchableOpacity
        onPress={() => {
          navigation.navigate('InnerSalonCreateOrgnization');
        }}>
        <View
          style={{
            backgroundColor: '#8D4BCD',
            width: responsiveWidth(33),
            height: responsiveHeight(5),
            justifyContent: 'center',
            alignItems: 'center',
            borderRadius: 10,
            flexDirection: 'row',
            marginLeft: responsiveWidth(64),
            marginVertical: 10,
          }}>
          <Text
            style={{
              color: 'white',
              fontSize: responsiveFontSize(2.2),
              fontWeight: '600',
            }}>
            Add Salon
          </Text>
        </View>
      </TouchableOpacity>
      <ScrollView>
        <View style={{marginTop: 1}}>
          {salons.map((value: any, index: any) => {
            return (
              <View key={index}>
                {org?.salonId === value?.salonId ? (
                  <Pressable onPress={() => handleSwitchConfirmation(value)}>
                    <View
                      style={{
                        width: responsiveWidth(90),
                        backgroundColor: '#8D4BCD',
                        elevation: 7,
                        borderRadius: 10,
                        marginHorizontal: 20,
                        marginVertical: 10,
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        paddingHorizontal: 15,
                        alignItems: 'center',
                        paddingVertical: 10,
                      }}>
                      <Text
                        style={{
                          color: '#FFFFFF',
                          fontSize: responsiveFontSize(2.2),
                          fontWeight: '500',
                          textAlign: 'auto',
                        }}>
                        {value?.salonName
                          ? value.salonName.charAt(0).toUpperCase() +
                            value.salonName.slice(1)
                          : '---'}
                      </Text>
                    </View>
                  </Pressable>
                ) : (
                  <Pressable onPress={() => handleSwitchConfirmation(value)}>
                    <View
                      style={{
                        paddingVertical: 10,
                        width: responsiveWidth(90),
                        backgroundColor: '#FFFFFF',
                        elevation: 6,
                        borderRadius: 10,
                        marginHorizontal: 20,
                        marginVertical: 10,
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        paddingHorizontal: 15,
                        alignItems: 'center',
                      }}>
                      <Text
                        style={{
                          color: '#000000',
                          fontSize: responsiveFontSize(2.2),
                          fontWeight: '500',
                          textAlign: 'auto',
                        }}>
                        {value?.salonName
                          ? value.salonName.charAt(0).toUpperCase() +
                            value.salonName.slice(1)
                          : '---'}
                      </Text>
                    </View>
                  </Pressable>
                )}

                <Modal
                  visible={selectedSalon === value}
                  transparent={true}
                  animationType="fade"
                  onRequestClose={() => setSelectedSalon(null)}>
                  <View
                    style={{
                      flex: 1,
                      justifyContent: 'center',
                      alignItems: 'center',
                      backgroundColor: 'rgba(0, 0, 0, 0.5)',
                      paddingHorizontal: 30,
                    }}>
                    <View
                      style={{
                        backgroundColor: '#FFFFFF',

                        borderRadius: 10,
                        justifyContent: 'center',
                        alignItems: 'center',
                        paddingHorizontal: 20,
                        width: responsiveWidth(75),
                        paddingVertical: responsiveHeight(5),
                      }}>
                      <Text
                        style={{
                          marginBottom: 30,
                          color: '#000000',
                          textAlign: 'center',
                          fontSize: responsiveFontSize(2.3),
                          fontWeight: '600',
                        }}>
                        Are you sure you want to switch to {value?.salonName}?
                      </Text>
                      <View
                        style={{
                          flexDirection: 'row',
                          gap: 70,
                        }}>
                        <Pressable onPress={() => setSelectedSalon(null)}>
                          <View
                            style={{
                              backgroundColor: '#FE0000',
                              height: 35,
                              width: 80,
                              justifyContent: 'center',
                              alignItems: 'center',
                              borderRadius: 10,
                            }}>
                            <Text
                              style={{
                                color: '#FFFFFF',
                                fontSize: responsiveFontSize(2.3),
                                fontWeight: '600',
                              }}>
                              No
                            </Text>
                          </View>
                        </Pressable>
                        <Pressable
                          onPress={() => {
                            handleSwitch();
                            setSelectedSalon(null);
                          }}>
                          <View
                            style={{
                              backgroundColor: '#3598DB',
                              height: 35,
                              width: 80,
                              justifyContent: 'center',
                              alignItems: 'center',
                              borderRadius: 10,
                            }}>
                            <Text
                              style={{
                                color: '#FFFFFF',
                                fontSize: responsiveFontSize(2.3),
                                fontWeight: '600',
                              }}>
                              Yes
                            </Text>
                          </View>
                        </Pressable>
                      </View>
                    </View>
                  </View>
                </Modal>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
};

export default SalonList;

const styles = StyleSheet.create({
  checkboxContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderRadius: 5,
    borderColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmark: {
    color: '#000000',
    fontSize: 18,
  },
});

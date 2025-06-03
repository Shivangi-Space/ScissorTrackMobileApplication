import {
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  ScrollView,
  Animated,
  Alert,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import {
  responsiveHeight,
  responsiveFontSize,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import {
  getAllServiceCategory,
  getAllServiceList,
  deleteService,
} from '../Store/Api';
import LinearGradient from 'react-native-linear-gradient';
import {Avatar} from 'react-native-elements';
const color = [
  '#2C3E50',
  '#34495E',
  '#1F618D',
  '#512E5F',
  '#4A235A',
  '#5D6D7E',
  '#6C3483',
  '#273746',
  '#884EA0',
  '#1A237E',
];

const ListOfServices = () => {
  const [allList, setAllList] = useState([]);
  const [list, setList] = useState([]);
  const [hide, setShow] = useState(true);
  const [clickIndex, setCilckIndex] = useState(-1);
  const [loading, setLoading] = useState(true);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const slideInAnimation = new Animated.Value(responsiveWidth(100));
  useEffect(() => {
    // Slide-in animation when clicking on a service category
    Animated.timing(slideInAnimation, {
      toValue: 0,
      duration: 500,
      useNativeDriver: false,
    }).start();
  }, [clickIndex, slideInAnimation]);

  useEffect(() => {
    const getList = async () => {
      try {
        const response = await getAllServiceCategory(
          '099f9bf2-8ac2-4f84-8286-83bb46595fde',
          'dqXUs',
        );
        setAllList(response?.data);
      } catch (error: any) {}
    };
    getList();
  }, []);

  const serviceList = async () => {
    try {
      const response = await getAllServiceList(
        '099f9bf2-8ac2-4f84-8286-83bb46595fde',
        'dqXUs',
      );
      setList(response?.data);
      if (response.data.serviceStatus === 'active') {
      }
    } catch (error: any) {
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    serviceList();
  }, []);
  const getColor = (index: any) => {
    const colorIndex = index % color.length;
    return color[colorIndex];
  };

  const handleDelete = async (value: any) => {
    const serviceDelete = {
      customerId: value.customerId,
      salonId: value.salonId,
      serviceId: value.serviceId,
      serviceStatus: 'Inactive',
    };
    try {
      await deleteService(serviceDelete);
      await serviceList();
      Alert.alert('Delete Sucessfully');
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <View style={styles.container}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          marginTop: responsiveHeight(0.2),
          gap: 10,
          borderBottomColor: '#D2D2D2',
          borderBottomWidth: 0.4,
          left: responsiveWidth(5),
          width: responsiveWidth(90),
        }}>
        <Image
          source={require('../assets/Images/signuplogo.png')}
          style={styles.logo}
        />
        <Text style={styles.headertxt}>Beauty Salon Menu Card</Text>
      </View>

      <View style={styles.innderMiddleCart}>
        <ScrollView>
          {allList.map((Value: any, index) => {
            return (
              <View key={index}>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    borderWidth: 1,
                    marginBottom: 20,
                    borderColor: '#D2D2D2',
                    top: responsiveHeight(3),
                    height: responsiveHeight(7),
                    borderRadius: 10,
                    justifyContent: 'space-around',
                  }}>
                  <Avatar
                    size={35}
                    rounded
                    title={Value.serviceCategoryName
                      .split(' ')
                      .map((word: string) => word.charAt(0))
                      .join('')}
                    containerStyle={{
                      backgroundColor: getColor(index) || '#F5CBA7',
                    }}
                  />

                  {Value.serviceCategoryName ? (
                    <Text
                      style={{
                        color: '#271447',
                        fontSize: responsiveFontSize(3),
                        width: responsiveWidth(40),
                        right: responsiveWidth(10),
                      }}>
                      {Value.serviceCategoryName}
                    </Text>
                  ) : (
                    <Text
                      style={{
                        color: 'gray',
                        fontSize: responsiveFontSize(3),
                        width: responsiveWidth(40),
                        right: responsiveWidth(10),
                      }}>
                      Data not found
                    </Text>
                  )}

                  <TouchableOpacity
                    onPress={() => {
                      if (clickIndex == index) {
                        setShow(!hide);
                      } else {
                        setShow(true);
                      }
                      setCilckIndex(index);
                    }}>
                    <View style={{flexDirection: 'row', alignItems: 'center'}}>
                      <View
                        style={{
                          height: responsiveHeight(4),
                          width: responsiveWidth(8),
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: '#F3F3F3',
                          borderRadius: 10,
                          marginBottom: 2,
                          right: responsiveWidth(2),
                        }}>
                        <Text style={{color: '#A76CF2'}}>
                          {
                            Value.services.filter(
                              (obj: any) => obj.serviceStatus == 'active',
                            ).length
                          }
                          {/* {Value.services.length} */}
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                </View>
                {index == clickIndex && hide ? (
                  <Animated.View
                    style={[
                      styles.Cardtxt,
                      {
                        transform: [{translateX: slideInAnimation}],
                      },
                    ]}>
                    <ScrollView nestedScrollEnabled={true}>
                      {list.map((value: any, index: any) => {
                        if (
                          value?.serviceCategoryId.includes(
                            Value?.serviceCategoryId,
                          )
                        ) {
                          return (
                            <View style={styles.innercart} key={index}>
                              <LinearGradient
                                colors={['#EAD7FE', '#EAD7FE00']}
                                start={{x: 0, y: 0}}
                                end={{x: 1, y: 0}}
                                style={{borderRadius: 10}}>
                                <View style={styles.Cart}>
                                  <View>
                                    <View
                                      style={{flexDirection: 'row', gap: 10}}>
                                      <View
                                        style={{width: responsiveWidth(23)}}>
                                        <ScrollView horizontal={true}>
                                          {value.serviceName ? (
                                            <Text style={styles.haircutCardTxt}>
                                              {value.serviceName}
                                            </Text>
                                          ) : (
                                            <Text style={{color: 'red'}}>
                                              -----
                                            </Text>
                                          )}
                                        </ScrollView>
                                      </View>

                                      <Text style={styles.hourstxt}>
                                        {value.serviceTime}
                                      </Text>
                                    </View>
                                    <Text style={styles.stylistname}>
                                      Stylist -
                                      {value?.selectStaff[0]?.employeeId}
                                    </Text>
                                    <View
                                      style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        gap: 2,
                                      }}>
                                      <Text style={styles.rupeeIcon}>
                                        {' '}
                                        {'\u20B9'}
                                      </Text>
                                      <Text style={styles.amount}>
                                        {value?.currentServiceAmount}
                                      </Text>
                                      <Text style={styles.discount}>
                                        .Discount 25%
                                      </Text>
                                    </View>
                                  </View>
                                  <View>
                                    <TouchableOpacity
                                      onPress={() => handleDelete(value)}>
                                      <Image
                                        source={require('../assets/Images/delete.png')}
                                        style={styles.delete}
                                      />
                                    </TouchableOpacity>
                                    <View style={styles.wapperaddTxt}>
                                      <Text style={styles.secondamount}>
                                        {' '}
                                        {'\u20B9'}
                                        {value.amountHistory[0]?.serviceAmount}
                                      </Text>
                                    </View>
                                  </View>
                                </View>
                              </LinearGradient>
                            </View>
                          );
                        }
                      })}
                    </ScrollView>
                  </Animated.View>
                ) : null}
              </View>
            );
          })}
        </ScrollView>
      </View>

      <View>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-evenly',
            alignItems: 'center',
          }}>
          <View style={styles.wapperaddTxt}>
            <Text style={styles.addtxt}>Add</Text>
          </View>
          <View style={styles.AddInvoiceButton}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-around',
                alignItems: 'center',
              }}>
              <Text style={styles.buttonTxt}>Continue</Text>
              <TouchableOpacity style={styles.wapperarrowbutton}>
                <Image
                  source={require('../assets/Icons/arrow.png')}
                  style={styles.arrow}
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

export default ListOfServices;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  logo: {
    height: responsiveHeight(10),
    width: responsiveWidth(15),
  },
  headertxt: {
    color: '#271447',
    fontSize: responsiveFontSize(2.5),
    fontWeight: '700',
  },
  MiddleCart: {
    borderWidth: 1,
    backgroundColor: 'white',
    elevation: 9,
  },
  innderMiddleCart: {
    margin: 3,
    height: responsiveHeight(80),
    marginBottom: responsiveHeight(2),
  },
  AddInvoiceButton: {
    height: responsiveHeight(6),
    width: responsiveWidth(50),
    borderWidth: 1,
    borderRadius: responsiveWidth(10),
    justifyContent: 'center',
    backgroundColor: '#17042A',
    paddingLeft: responsiveWidth(1),
  },
  buttonTxt: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
    color: '#fff',
  },
  wapperarrowbutton: {
    backgroundColor: '#fff',
    height: responsiveHeight(2.3),
    width: responsiveWidth(8),
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: responsiveWidth(10),
  },
  arrow: {
    height: responsiveHeight(1),
    width: responsiveWidth(5),
  },
  addtxt: {
    color: '#595959',
    fontSize: responsiveFontSize(2.4),
  },
  wapperaddTxt: {
    height: responsiveHeight(5),
    width: responsiveWidth(25),
    justifyContent: 'center',
    borderRadius: 100,
    alignItems: 'center',
    borderColor: '#8E8E8E',
    borderWidth: 0.3,
  },
  ListTxtStyle: {
    color: '#000',
    fontSize: responsiveFontSize(2),
  },
  downarrow: {
    height: responsiveHeight(1),
    width: responsiveWidth(5),
  },
  innercart: {
    margin: 15,
    marginBottom: responsiveHeight(0.1),
  },
  haircutCardTxt: {
    fontSize: responsiveFontSize(3.4),
    color: '#271447',
    fontWeight: '700',
    width: responsiveWidth(100),
    height: responsiveHeight(5),
  },
  hourstxt: {
    color: '#271447',
    marginTop: responsiveHeight(1.5),
  },
  amount: {
    color: '#271447',
    fontSize: responsiveFontSize(2.7),
    fontWeight: '600',
  },
  secondamount: {
    color: '#271447',
    fontSize: responsiveFontSize(2.4),
    fontWeight: '600',
  },
  rupeeIcon: {
    color: '#271447',
  },
  discount: {
    color: '#271447',
    fontWeight: '500',
    fontSize: responsiveFontSize(1.7),
    marginTop: responsiveHeight(0.7),
  },
  delete: {
    height: responsiveHeight(2.2),
    width: responsiveWidth(3.4),
    marginBottom: responsiveHeight(2),
    left: responsiveWidth(10),
  },
  stylistname: {
    color: '#271447',
    marginBottom: responsiveHeight(0.2),
    fontSize: responsiveFontSize(1.7),
    fontWeight: '500',
  },

  Cardtxt: {
    borderWidth: 0.1,
    height: responsiveHeight(50),
    width: responsiveWidth(92),
    left: responsiveWidth(3),
    backgroundColor: '#FFFFFF',
    elevation: 9,
    top: responsiveHeight(2),
  },

  arrow2: {
    height: responsiveHeight(1),
    width: responsiveWidth(5),
  },

  Cart: {
    height: responsiveHeight(13),
    borderRadius: 5,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderWidth: 0.2,
  },
  dropdown: {
    height: responsiveHeight(4),
    borderWidth: 1,
    width: responsiveWidth(90),
    paddingLeft: responsiveWidth(2),
    paddingRight: responsiveWidth(1),
    borderColor: '#6E6E6E73',
  },
  placeholderStyle: {
    fontSize: responsiveFontSize(1.9),
    color: '#000',
    fontWeight: '600',
    opacity: 0.5,
  },
  selectedTextStyle: {
    fontSize: responsiveFontSize(2),
    color: '#000',
  },
  inputSearchStyle: {
    height: responsiveHeight(4.3),
    fontSize: responsiveFontSize(1.3),
    color: 'black',
  },
});

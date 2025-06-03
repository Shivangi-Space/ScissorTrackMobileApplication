import {ActivityIndicator, Text, View} from 'react-native';
import React, {useEffect, useState} from 'react';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import {ScrollView} from 'react-native-gesture-handler';
import {Image} from 'react-native-animatable';

const ServiceInvoiceFile = ({singleInvoiceData}: any) => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (singleInvoiceData) {
      setIsLoading(false);
    }
  }, [singleInvoiceData]);
  return (
    <View style={{backgroundColor: '#fff', flex: 1}}>
      <View
        style={{
          margin: 30,
          borderRadius: 20,
          marginBottom: responsiveHeight(10),
          backgroundColor: 'white',
          elevation: 9,
          height: responsiveHeight(45),
        }}>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-around',
            alignItems: 'center',
            backgroundColor: '#EAD8F6',
            height: responsiveHeight(6),
            borderTopEndRadius: 10,
            borderTopLeftRadius: 10,
          }}>
          <Text
            style={{
              fontSize: responsiveFontSize(2.3),
              color: '#000000',
              fontWeight: '600',
            }}>
            Service Name
          </Text>
          <Text
            style={{
              fontSize: responsiveFontSize(2.3),
              color: '#000000',
              fontWeight: '600',
            }}>
            Staff Name
          </Text>
        </View>
        {isLoading && singleInvoiceData.length === 0 ? (
          <ActivityIndicator
            style={{marginTop: 30}}
            size="large"
            color="#0000ff"
          />
        ) : (
          <>
            <ScrollView>
              {singleInvoiceData?.services &&
              singleInvoiceData?.services.length > 0 ? (
                singleInvoiceData?.services.map((item: any, index: any) => {
                  return (
                    <>
                      <View
                        key={index}
                        style={{
                          flexDirection: 'row',
                          paddingHorizontal: 30,
                          gap: 55,
                          paddingVertical: 10,
                          alignItems: 'center',
                        }}>
                        <Text
                          style={{
                            width: responsiveWidth(35),
                            color: '#888282',
                            fontSize: responsiveFontSize(2.3),
                            fontWeight: '600',
                          }}>
                          {item?.serviceName
                            ? item.serviceName.charAt(0).toUpperCase() +
                              item.serviceName.slice(1)
                            : '---'}
                        </Text>
                        {item?.serviceProviders.map((employ: any) => {
                          return (
                            <Text
                              key={index}
                              style={{
                                width: responsiveWidth(30),
                                color: '#888282',
                                fontSize: responsiveFontSize(2.3),
                                fontWeight: '600',
                              }}>
                              {employ?.employeeName
                                ? employ.employeeName.charAt(0).toUpperCase() +
                                  employ.employeeName.slice(1)
                                : '---'}
                            </Text>
                          );
                        })}
                      </View>
                    </>
                  );
                })
              ) : (
                <View
                  style={{
                    justifyContent: 'center',
                    alignItems: 'center',
                    paddingVertical: 50,
                  }}>
                  <Image
                    source={require('../../assets/Images/Datanotfound.png')}
                    style={{
                      height: responsiveHeight(12),
                      width: responsiveWidth(22),
                    }}
                  />
                </View>
              )}
            </ScrollView>
            <View
              style={{
                flexDirection: 'row',
                paddingHorizontal: 30,
                justifyContent: 'space-between',
                paddingVertical: 10,
                alignItems: 'center',
                borderTopColor: '#D2D2D2',
                borderTopWidth: 1,
              }}>
              <Text
                style={{
                  color: '#888282',
                  fontSize: responsiveFontSize(2.4),
                  fontWeight: '700',
                }}>
                Amount:
              </Text>
              <Text
                style={{
                  color: '#888282',
                  fontSize: responsiveFontSize(2.4),
                  fontWeight: '700',
                  textAlign: 'right',
                  width: responsiveWidth(40),
                }}>
                {'\u20B9'} {singleInvoiceData?.totalServiceIncome}
              </Text>
            </View>
          </>
        )}
      </View>
    </View>
  );
};

export default ServiceInvoiceFile;

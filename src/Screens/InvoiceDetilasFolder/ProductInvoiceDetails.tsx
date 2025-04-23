import {Image, ScrollView, Text, View} from 'react-native';
import React from 'react';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';

const ProductInvoiceDetails = ({singleInvoiceData}: any) => {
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
            Product Name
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

        <ScrollView>
          {singleInvoiceData?.products &&
          singleInvoiceData?.products.length > 0 ? (
            singleInvoiceData?.products.map((items: any, index: any) => {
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
                        width: responsiveWidth(34),
                        color: '#888282',
                        fontSize: responsiveFontSize(2.3),
                        fontWeight: '600',
                      }}>
                      {items?.productName
                        ? items.productName.charAt(0).toUpperCase() +
                          items.productName.slice(1)
                        : '---'}
                    </Text>
                    <Text
                      style={{
                        width: responsiveWidth(30),
                        color: '#888282',
                        fontSize: responsiveFontSize(2.3),
                        fontWeight: '600',
                      }}>
                      {items?.employeeName
                        ? items.employeeName.charAt(0).toUpperCase() +
                          items.employeeName.slice(1)
                        : '---'}
                    </Text>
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
            {'\u20B9'} {singleInvoiceData?.totalProductIncome}
          </Text>
        </View>
      </View>
    </View>
  );
};

export default ProductInvoiceDetails;

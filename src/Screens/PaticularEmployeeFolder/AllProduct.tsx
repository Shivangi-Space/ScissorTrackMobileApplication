import {StyleSheet, Text, View, Image} from 'react-native';
import React from 'react';
import {responsiveHeight} from 'react-native-responsive-dimensions';
import {responsiveWidth} from 'react-native-responsive-dimensions';
import {responsiveFontSize} from 'react-native-responsive-dimensions';
import {ActivityIndicator} from 'react-native';

import {ScrollView} from 'react-native-gesture-handler';

const AllProduct = ({productList, isLoading}: any) => {
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="rgba(141, 75, 205, 1)" />
      </View>
    );
  }

  if (!productList || productList.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <Image
          source={require('../../assets/Images/Datanotfound.png')}
          style={{
            height: responsiveHeight(11),
            width: responsiveWidth(20),
          }}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView>
        {Array.isArray(productList) &&
          productList.map((value: any) => (
            <>
              {value.dailyProduct.map((item: any, itemIndex: any) => (
                <View key={itemIndex} style={styles.serviceList}>
                  <Text style={styles.ServiceName}>
                    {value?.productName &&
                      value.productName.charAt(0).toUpperCase() +
                        value.productName.slice(1)}
                  </Text>
                  <Text style={styles.ServiceAmount}>
                    {' '}
                    {'\u20B9'}
                    {item.totalProductAmount}
                  </Text>
                </View>
              ))}
            </>
          ))}
      </ScrollView>
    </View>
  );
};

export default AllProduct;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  serviceList: {
    height: responsiveHeight(6),
    width: responsiveWidth(90),
    backgroundColor: 'white',
    borderRadius: responsiveWidth(3),
    marginVertical: responsiveWidth(0.5),
    elevation: 2,
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginTop: responsiveHeight(3),
    alignSelf: 'center',
    gap: 30,
    shadowColor: '#171717',
    shadowOffset: {width: -2, height: 4},
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  ServiceName: {
    color: 'black',
    fontSize: responsiveFontSize(2),
    fontWeight: '500',
    width: responsiveWidth(45),
  },
  ServiceAmount: {
    color: 'rgba(31, 165, 20, 1) ',
    fontSize: responsiveFontSize(1.9),
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
});

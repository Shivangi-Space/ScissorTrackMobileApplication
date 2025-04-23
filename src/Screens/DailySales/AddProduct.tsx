import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';

interface Props {
  status?: boolean;
  setStatus?: (status: boolean) => void;
}

const AddProduct: React.FC<Props> = ({ status, setStatus }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Products</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#FFFFFF',
  },
  text: {
    fontSize: 16,
    color: '#333',
  },
});

export default AddProduct;


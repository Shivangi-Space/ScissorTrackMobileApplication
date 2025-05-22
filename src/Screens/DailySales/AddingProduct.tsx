import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  TextInput,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../Navigation/AuthStack';
import { responsiveHeight, responsiveWidth, responsiveFontSize } from 'react-native-responsive-dimensions';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { getAllProducts } from '../../Store/Api';
import Toast from 'react-native-toast-message';
import { AuthContext } from '../Context/authContext';

type Props = NativeStackScreenProps<RootStackParamList, 'AddingProduct'>;

interface Product {
  id: string;
  name: string;
  amount: number;
  count: number;
  employeeId?: string;
  employeeName?: string;
  employeeCommission?: number;
}

interface AuthContextType {
  customerId: string;
  salonId: string;
  salonName: string;
  salonLogo?: string;
}

const AddingProduct: React.FC<Props> = ({ navigation, route }): JSX.Element => {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [count, setCount] = useState('1');
  const [isLoading, setIsLoading] = useState(false);
  const [org] = React.useContext(AuthContext) as [AuthContextType];

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setIsLoading(true);
      const response = await getAllProducts(org?.customerId, org?.salonId);
      if (response?.data) {
        const formattedProducts = response.data.map((product: any) => ({
          id: product.productId,
          name: product.productName,
          amount: parseFloat(product.productAmount) || 0,
          count: 1,
        }));
        setProducts(formattedProducts);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      Toast.show({
        type: 'error',
        text1: 'Failed to fetch products',
        position: 'bottom'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleProductSelect = (product: Product) => {
    setSelectedProduct(product);
    setCount('1');
  };

  const handleAddProduct = () => {
    if (!selectedProduct) {
      Toast.show({
        type: 'error',
        text1: 'Please select a product',
        position: 'bottom'
      });
      return;
    }

    const countNum = parseInt(count);
    if (isNaN(countNum) || countNum < 1) {
      Toast.show({
        type: 'error',
        text1: 'Please enter a valid quantity',
        position: 'bottom'
      });
      return;
    }

    const productToAdd: Product = {
      ...selectedProduct,
      count: countNum,
    };

    if (route.params?.onProductAdd) {
      route.params.onProductAdd(productToAdd);
      navigation.goBack();
    }
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#E194D3', '#273186']}
        start={{x: 0.65, y: 0.95}}
        end={{x: 0.41, y: 0.01}}
        locations={[0, 1]}
        style={styles.headerGradient}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <MaterialIcons name="arrow-back" size={28} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Add Product</Text>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.searchContainer}>
        <MaterialIcons name="search" size={24} color="#666" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search products..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#999"
        />
      </View>

      <ScrollView style={styles.content}>
        {filteredProducts.map((product) => (
          <TouchableOpacity
            key={product.id}
            style={[
              styles.productCard,
              selectedProduct?.id === product.id && styles.selectedProductCard
            ]}
            onPress={() => handleProductSelect(product)}
          >
            <View style={styles.productInfo}>
              <Text style={styles.productName}>{product.name}</Text>
              <Text style={styles.productPrice}>₹ {product.amount}</Text>
            </View>
            {selectedProduct?.id === product.id && (
              <View style={styles.quantityContainer}>
                <Text style={styles.quantityLabel}>Quantity:</Text>
                <TextInput
                  style={styles.quantityInput}
                  value={count}
                  onChangeText={setCount}
                  keyboardType="numeric"
                  maxLength={3}
                />
              </View>
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>

      <TouchableOpacity
        style={[styles.addButton, !selectedProduct && styles.disabledButton]}
        onPress={handleAddProduct}
        disabled={!selectedProduct}
      >
        <LinearGradient
          colors={['#E194D3', '#273186']}
          start={{x: 0.65, y: 0.95}}
          end={{x: 0.41, y: 0.01}}
          locations={[0, 1]}
          style={styles.addButtonGradient}
        >
          <Text style={styles.addButtonText}>Add Product</Text>
        </LinearGradient>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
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
  },
  backButton: {
    marginLeft: responsiveWidth(4),
    position: 'absolute',
    zIndex: 1,
  },
  headerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: responsiveFontSize(2.4),
    fontWeight: 'bold',
    color: '#fff',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: responsiveWidth(4),
    marginTop: responsiveHeight(2),
    marginBottom: responsiveHeight(1),
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    paddingHorizontal: responsiveWidth(3),
  },
  searchIcon: {
    marginRight: responsiveWidth(2),
  },
  searchInput: {
    flex: 1,
    height: responsiveHeight(6),
    fontSize: responsiveFontSize(1.8),
    color: '#333',
  },
  content: {
    flex: 1,
    padding: responsiveWidth(4),
  },
  productCard: {
    backgroundColor: '#F8F8F8',
    borderRadius: 10,
    padding: responsiveWidth(4),
    marginBottom: responsiveHeight(1.5),
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  selectedProductCard: {
    borderColor: '#6C33A3',
    borderWidth: 2,
  },
  productInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  productName: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '500',
    color: '#333',
    flex: 1,
  },
  productPrice: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
    color: '#6C33A3',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: responsiveHeight(1),
    paddingTop: responsiveHeight(1),
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  quantityLabel: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
    marginRight: responsiveWidth(2),
  },
  quantityInput: {
    width: responsiveWidth(15),
    height: responsiveHeight(4),
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 5,
    paddingHorizontal: responsiveWidth(2),
    fontSize: responsiveFontSize(1.6),
    color: '#333',
    textAlign: 'center',
  },
  addButton: {
    margin: responsiveWidth(4),
    borderRadius: responsiveHeight(2),
    overflow: 'hidden',
  },
  addButtonGradient: {
    padding: responsiveHeight(2),
    alignItems: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.7,
  },
});

export default AddingProduct; 
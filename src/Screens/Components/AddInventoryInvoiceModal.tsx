// components/AddProductModal.tsx
import React, { useState, useEffect, useContext, useMemo } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Modal,
    Platform,
    ScrollView,
    KeyboardAvoidingView,
    ActivityIndicator,
} from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { getAllProducts } from '../../Store/Api';
import { AuthContext } from '../Context/authContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AddInventoryModal from './AddInventoryModal';

interface Product {
    productId: string;
    productName: string;
    brand: string;
    price: number;
    category: {
        productCategoryId: string;
        categoryName: string;
    };
    sku: string;
    stockDetails: {
        stockQuantity: number;
        currentStock: number;
        minimumStock: number;
    };
    productStatus: string;
    dateCreated: string;
}

interface AddProductModalProps {
    visible: boolean;
    onClose: () => void;
    onProductAdd: (product: {
        id: string;
        name: string;
        amount: number;
        count: number;
        employeeName?: string;
        employeeCommission?: number;
    }) => void;
}

const AddProductModal: React.FC<AddProductModalProps> = ({ visible, onClose, onProductAdd }) => {
    const [formData, setFormData] = useState({
        productId: '',
        productName: '',
        brand: '',
        price: 0,
        categoryName: '',
        stockQuantity: 1
    });

    const [products, setProducts] = useState<Product[]>([]);
    const [org, setOrg]: any = useContext(AuthContext);
    const [customerId, setCustomerId] = useState<string | null>('');
    const [salonId, setSalonId] = useState<string | null>('');
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState({
        product: '',
        quantity: ''
    });
    const [searchProductQuery, setSearchProductQuery] = useState('');
    const [showAddProductForm, setShowAddProductForm] = useState(false);

    const filteredProducts = useMemo(() => {
        if (!searchProductQuery) return products;
        const query = searchProductQuery.toLowerCase();
        return products.filter(product =>
            product.productName.toLowerCase().includes(query)
        );
    }, [products, searchProductQuery]);


    useEffect(() => {
        if (org) {
            setSalonId(org.salonId);
        }
    }, [org]);
    useEffect(() => {
        console.log("showAddProductForm changed:", showAddProductForm);
    }, [showAddProductForm]);

    useEffect(() => {
        getCustomerIdFromLocalStorage();
    }, []);

    useEffect(() => {
        if (customerId && salonId) {
            fetchProducts();
        }
    }, [customerId, salonId]);

    const getCustomerIdFromLocalStorage = async () => {
        try {
            const customerIdFromStorage = await AsyncStorage.getItem('customerId');
            setCustomerId(customerIdFromStorage);
        } catch (err) {
            console.log(err);
        }
    };

    const fetchProducts = async () => {
        if (!customerId || !salonId) return;

        try {
            setIsLoading(true);
            const response = await getAllProducts(customerId, salonId, "all");

            if (response?.data) {
                setProducts(response.data);
            } else {
                Toast.show({
                    type: 'info',
                    text1: 'No products found',
                    position: 'bottom',
                });
            }
        } catch (error: any) {
            Toast.show({
                type: 'error',
                text1: 'Failed to fetch products',
                text2: error?.message || 'Please try again',
                position: 'bottom',
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleProductSelect = (item: any) => {
        setFormData({
            productId: item.productId,
            productName: item.productName,
            brand: item.brand,
            price: item.price,
            categoryName: item.category.categoryName,
            stockQuantity: 1
        });
        setErrors(prev => ({ ...prev, product: '' }));
    };

    const handleNewProductAdded = async (newProduct: any) => {
        try {
            // Close the add product form modal
            setShowAddProductForm(false);

            // Refresh the products list
            await fetchProducts();

            // Auto-select the newly added product
            setFormData({
                productId: newProduct.productId,
                productName: newProduct.productName,
                brand: newProduct.brand,
                price: newProduct.price,
                categoryName: newProduct.categoryName,
                stockQuantity: 1
            });

            // Show success message
            Toast.show({
                type: 'success',
                text1: 'Product added successfully',
                position: 'bottom',
            });
        } catch (error) {
            console.error('Error handling new product:', error);
        }
    };

    const validateForm = () => {
        let isValid = true;
        const newErrors = {
            product: '',
            quantity: ''
        };

        if (!formData.productId) {
            newErrors.product = 'Please select a product';
            isValid = false;
        }

        if (!formData.stockQuantity || formData.stockQuantity <= 0) {
            newErrors.quantity = 'Quantity must be at least 1';
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };

    const handleSubmit = () => {
        if (!validateForm()) return;

        const productData = {
            id: formData.productId,
            name: formData.productName,
            amount: formData.price,
            count: formData.stockQuantity,
            employeeName: '',
            employeeCommission: 0
        };

        onProductAdd(productData);
        onClose();
    };

    return (
        <>
            <Modal
                transparent
                animationType="slide"
                visible={visible}
                onRequestClose={onClose}  // This handles hardware back button on Android
            >
                <KeyboardAvoidingView
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                    style={styles.modalOverlay}
                >
                    <View style={styles.modalContent}>
                        <LinearGradient
                            colors={['#E194D3', '#273186']}
                            start={{ x: 0.65, y: 0.95 }}
                            end={{ x: 0.41, y: 0.01 }}
                            locations={[0, 1]}
                            style={styles.headerGradient}
                        >
                            <View style={styles.header}>
                                <TouchableOpacity onPress={onClose} style={styles.backButton}>
                                    <MaterialIcons name="arrow-back" size={28} color="#fff" />
                                </TouchableOpacity>
                                <View style={styles.headerContent}>
                                    <Text style={styles.headerTitle}>Add Product</Text>
                                </View>
                            </View>
                        </LinearGradient>
                        <ScrollView
                            showsVerticalScrollIndicator={false}
                            contentContainerStyle={styles.scrollContent}
                        >
                            {isLoading ? (
                                <View style={styles.loadingContainer}>
                                    <ActivityIndicator size="large" color="#8A2BE2" />
                                    <Text style={styles.loadingText}>Loading products...</Text>
                                </View>
                            ) : (
                                <>
                                    {/* <View style={styles.inputGroup}>
                  <Dropdown
                    style={[styles.dropdown, errors.product ? styles.inputError : null]}
                    placeholderStyle={styles.placeholderStyle}
                    selectedTextStyle={styles.selectedTextStyle}
                    itemTextStyle={styles.dropdownItemText}
                    data={products.map(product => ({
                      label: product.productName,
                      value: product.productId,
                      ...product
                    }))}
                    maxHeight={300}
                    labelField="label"
                    valueField="value"
                    placeholder="Select product *"
                    value={formData.productId}
                    onChange={handleProductSelect}
                    iconStyle={{
                      tintColor: '#8A2BE2',
                      marginRight: responsiveWidth(5),
                    }}
                    containerStyle={{
                      borderRadius: 10,
                      backgroundColor: '#FFFFFF',
                      marginTop: 2
                    }}
                    activeColor="#F4F6F8"
                    dropdownPosition="bottom"
                    renderItem={(item, selected) => (
                      <View style={{
                        padding: responsiveHeight(1.5),
                        backgroundColor: selected ? '#F4F6F8' : '#FFFFFF'
                      }}>
                        <Text style={{
                          color: selected ? '#8A2BE2' : 'black',
                          fontSize: responsiveFontSize(1.5)
                        }}>
                          {item.label}
                        </Text>
                      </View>
                    )}
                  />
                  {errors.product ? <Text style={styles.errorText}>{errors.product}</Text> : null}
                </View> */}
                                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                        {products.length === 0 ? (
                                            <View
                                                style={{
                                                    backgroundColor: '#f5f5f5',
                                                    borderRadius: responsiveWidth(3),
                                                    paddingHorizontal: responsiveWidth(4),
                                                    height: responsiveHeight(6),
                                                    width: '83%',
                                                    justifyContent: 'center',
                                                    marginBottom: responsiveHeight(1),
                                                }}
                                            >
                                                <Text
                                                    style={{
                                                        color: '#888',
                                                        fontSize: responsiveFontSize(1.7),
                                                    }}
                                                >
                                                    No products found
                                                </Text>
                                            </View>
                                        ) : (
                                            <View
                                                style={{
                                                    flexDirection: 'row',
                                                    alignItems: 'center',
                                                    width: '83%',
                                                }}
                                            >
                                                <View style={{ flex: 1 }}>
                                                    <Dropdown
                                                        style={{
                                                            backgroundColor: '#f5f5f5',
                                                            borderRadius: responsiveWidth(3),
                                                            paddingHorizontal: responsiveWidth(4),
                                                            height: responsiveHeight(6),
                                                            marginBottom: responsiveHeight(1),
                                                        }}
                                                        itemTextStyle={{
                                                            color: '#000',
                                                            fontSize: responsiveFontSize(1.7),
                                                            paddingVertical: responsiveHeight(0.5),
                                                        }}
                                                        placeholderStyle={{
                                                            color: '#888',
                                                            fontSize: responsiveFontSize(1.7),
                                                            paddingVertical: responsiveHeight(0.5),
                                                        }}
                                                        selectedTextStyle={{
                                                            color: '#000',
                                                            fontSize: responsiveFontSize(1.7),
                                                            paddingVertical: responsiveHeight(0.5),
                                                        }}
                                                        containerStyle={{
                                                            borderRadius: responsiveWidth(2),
                                                            marginHorizontal: responsiveWidth(0.5),
                                                            marginVertical: responsiveHeight(0.5),
                                                        }}
                                                        data={products.map(product => ({
                                                            label: product.productName,
                                                            value: product.productId,
                                                            ...product
                                                        }))}
                                                        maxHeight={180}
                                                        labelField="label"
                                                        valueField="value"
                                                        value={formData.productId}
                                                        placeholder="Select product"
                                                        search
                                                        searchPlaceholder="Search by name"
                                                        renderInputSearch={() => (
                                                            <TextInput
                                                                style={{
                                                                    height: responsiveHeight(5),
                                                                    fontSize: responsiveFontSize(1.7),
                                                                    paddingHorizontal: responsiveWidth(4),
                                                                    marginHorizontal: responsiveWidth(1),
                                                                    marginTop: responsiveHeight(0.5),
                                                                    color: '#000',
                                                                    backgroundColor: '#f5f5f5',
                                                                    borderRadius: responsiveWidth(2),
                                                                    marginBottom: responsiveHeight(1),
                                                                }}
                                                                placeholder="Search by name"
                                                                placeholderTextColor="#888"
                                                                value={searchProductQuery}
                                                                onChangeText={text => setSearchProductQuery(text)} // your search logic
                                                            />
                                                        )}
                                                        onChange={item => {
                                                            setFormData(prev => ({ ...prev, productId: item.value }));
                                                            setErrors(prev => ({ ...prev, product: '' }));
                                                        }}
                                                        renderItem={(item, selected) => (
                                                            <View
                                                                style={{
                                                                    paddingVertical: responsiveHeight(1),
                                                                    paddingHorizontal: responsiveWidth(3),
                                                                    borderRadius: responsiveWidth(2),
                                                                    backgroundColor: selected ? '#E194D3' : 'transparent',
                                                                }}
                                                            >
                                                                <Text
                                                                    style={{
                                                                        color: selected ? '#fff' : '#000',
                                                                        fontSize: responsiveFontSize(1.7),
                                                                        paddingVertical: responsiveHeight(0.5),
                                                                        paddingLeft: responsiveWidth(2),
                                                                    }}
                                                                >
                                                                    {item.label}
                                                                </Text>
                                                                {item.brand && (
                                                                    <Text
                                                                        style={{
                                                                            color: selected ? '#eee' : '#666',
                                                                            fontSize: responsiveFontSize(1.4),
                                                                            paddingLeft: responsiveWidth(2),
                                                                        }}
                                                                    >
                                                                        {item.brand}
                                                                    </Text>
                                                                )}
                                                            </View>
                                                        )}
                                                        activeColor="#E194D3"
                                                        dropdownPosition="bottom"
                                                    />
                                                    {errors.product && (
                                                        <Text style={styles.errorText}>{errors.product}</Text>
                                                    )}
                                                </View>
                                            </View>
                                        )}

                                        {/* ➕ Add product button - always visible */}
                                        <TouchableOpacity
                                            onPress={() => {
                                                console.log("Add button pressed"); // Add this for debugging
                                                setShowAddProductForm(true);
                                            }}
                                            style={{
                                                marginLeft: responsiveWidth(2),
                                                marginTop: responsiveHeight(-1),
                                                borderRadius: responsiveWidth(2),
                                                width: responsiveHeight(6),
                                                height: responsiveHeight(6),
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                backgroundColor: 'transparent', // Ensure background is transparent
                                                zIndex: 10, // Make sure it's above other elements
                                            }}
                                            activeOpacity={0.7} // Add visual feedback
                                        >
                                            <LinearGradient
                                                colors={['#E194D3', '#273186']}
                                                start={{ x: 0.65, y: 0.95 }}
                                                end={{ x: 0.41, y: 0.01 }}
                                                locations={[0, 1]}
                                                style={{
                                                    height: responsiveHeight(5),
                                                    width: responsiveHeight(5),
                                                    borderRadius: responsiveHeight(3),
                                                    justifyContent: 'center',
                                                    alignItems: 'center',
                                                }}
                                            >
                                                <Text
                                                    style={{
                                                        color: '#fff',
                                                        fontSize: responsiveFontSize(2.5),
                                                        fontWeight: 'bold',
                                                    }}
                                                >
                                                    +
                                                </Text>
                                            </LinearGradient>
                                        </TouchableOpacity>
                                    </View>


                                    <View style={styles.inputGroup}>
                                        <TextInput
                                            style={[styles.input]}
                                            placeholder="Brand"
                                            placeholderTextColor="grey"
                                            value={formData.brand}
                                            editable={false}
                                        />
                                    </View>

                                    <View style={styles.inputGroup}>
                                        <TextInput
                                            style={[styles.input]}
                                            placeholder="Price"
                                            placeholderTextColor="grey"
                                            keyboardType="numeric"
                                            value={formData.price ? formData.price.toString() : ''}
                                            editable={false}
                                        />
                                    </View>

                                    <View style={styles.inputGroup}>
                                        <TextInput
                                            style={[styles.input]}
                                            placeholder="Category"
                                            placeholderTextColor="grey"
                                            value={formData.categoryName}
                                            editable={false}
                                        />
                                    </View>

                                    <View style={styles.inputGroup}>
                                        <TextInput
                                            style={[styles.input, errors.quantity ? styles.inputError : null]}
                                            placeholder="Quantity *"
                                            placeholderTextColor="grey"
                                            keyboardType="numeric"
                                            value={formData.stockQuantity ? formData.stockQuantity.toString() : ''}
                                            onChangeText={(text) => {
                                                setFormData({ ...formData, stockQuantity: parseInt(text) || 0 });
                                                setErrors(prev => ({ ...prev, quantity: '' }));
                                            }}
                                        />
                                        {errors.quantity ? <Text style={styles.errorText}>{errors.quantity}</Text> : null}
                                    </View>

                                    <View style={styles.buttonContainer}>
                                        <TouchableOpacity
                                            style={[styles.button, styles.cancelButton]}
                                            onPress={onClose}
                                        >
                                            <Text style={styles.buttonText}>Cancel</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            style={[styles.button, styles.submitButtonGradient]}
                                            onPress={handleSubmit}>
                                            <LinearGradient
                                                colors={['#E194D3', '#273186']}
                                                start={{ x: 0.65, y: 0.95 }}
                                                end={{ x: 0.41, y: 0.01 }}
                                                locations={[0, 1]}
                                                style={styles.gradientButtonBg}
                                            >
                                                <Text style={styles.buttonTextt}>Add</Text>
                                            </LinearGradient>
                                        </TouchableOpacity>
                                    </View>
                                </>
                            )}
                        </ScrollView>
                    </View>
                </KeyboardAvoidingView>
            </Modal>

            <AddInventoryModal
  visible={showAddProductForm}
  onClose={() => setShowAddProductForm(false)}
  onProductAdded={handleNewProductAdded}
  customerIds={customerId}
  salonId={salonId}
/>
        </>
    );
};


const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 0,
        width: '90%',
        maxHeight: '90%',
        marginTop: Platform.OS === 'ios' ? responsiveHeight(5) : responsiveHeight(10),
        overflow: 'hidden',
    },
    headerGradient: {
        paddingTop: responsiveHeight(2),
        paddingBottom: responsiveHeight(3),
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    backButton: {
        marginLeft: 16,
        position: 'absolute',
        zIndex: 1,
    },
    headerContent: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: responsiveFontSize(2.2),
        fontWeight: 'bold',
        color: '#fff',
        paddingVertical: 8,
    },
    scrollContent: {
        flexGrow: 1,
        padding: 20,
        paddingBottom: 20,
    },
    modalTitle: {
        display: 'none',
    },
    inputGroup: {
        marginBottom: 20,
    },
    label: {
        fontSize: 16,
        marginBottom: 8,
        color: '#333',
        fontWeight: '500',
    },
    input: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        color: 'grey',
    },
    inputt: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        color: 'grey',
        width: '100%',
    },
    dropdown: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        padding: 12,
    },
    dropdownContainer: {
        borderRadius: 8,
    },
    placeholderStyle: {
        fontSize: 16,
        color: 'grey',
    },
    selectedTextStyle: {
        fontSize: 16,
        color: 'grey',
    },
    dropdownItemText: {
        color: 'grey',
        fontSize: 16,
    },
    commissionInput: {
        position: 'relative',
        width: '100%',
    },
    commissionInputField: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        padding: 12,
        paddingRight: 30, // Make space for the percentage sign
        fontSize: 16,
        color: 'grey',
        width: '100%',
    },
    percentageSign: {
        position: 'absolute',
        right: 12,
        top: '50%',
        transform: [{ translateY: -10 }],
        fontSize: 16,
        color: 'grey',
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 24,
    },
    button: {
        flex: 1,
        height: 48,
        borderRadius: 8,
        overflow: 'hidden',
        marginHorizontal: 0,
    },
    cancelButton: {
        backgroundColor: 'white',
        borderWidth: 1,
        borderColor: '#ddd',
        marginRight: 8, // small gap between buttons
        alignItems: 'center',
        justifyContent: 'center',
    },
    submitButtonGradient: {
        borderRadius: 8,
        overflow: 'hidden',
        marginLeft: 0,
        padding: 0,
        flex: 1,
    },
    gradientButtonBg: {
        flex: 1,
        height: 48,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 8,
        padding: 0,
    },
    buttonText: {
        color: 'grey',
        textAlign: 'center',
        fontSize: 16,
        fontWeight: '600',
        width: '100%',
    },
    buttonTextt: {
        color: 'white',
        textAlign: 'center',
        fontSize: 16,
        fontWeight: '600',
    },
    inputError: {
        borderColor: 'red',
        borderWidth: 1,
    },
    errorText: {
        color: 'red',
        fontSize: 12,
        marginTop: 5,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
        color: '#666',
    },
});

export default AddProductModal;
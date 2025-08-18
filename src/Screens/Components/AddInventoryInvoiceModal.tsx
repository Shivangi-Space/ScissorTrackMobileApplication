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
import { getAllEmployeeList, getAllProducts } from '../../Store/Api';
import { AuthContext } from '../Context/authContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AddInventoryModal from './AddInventoryModal';
import EmployeeFormModal from '../EmployeeFormModal';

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
    initialData?: {
        id: string;
        name: string;
        brand?: string;
        amount: number;
        employeeId?: string;
        employeeName?: string;
        employeeCommission?: number;
    };
}

const AddProductModal: React.FC<AddProductModalProps & {employees?: any[]}> = ({ visible, onClose, onProductAdd, initialData}) => {
    const [formData, setFormData] = useState({
        productId: initialData?.id || '',
        productName: initialData?.name || '',
        brand: initialData?.brand || '',
        price: initialData?.amount || 0,
        categoryName: '',
        stockQuantity: 1,
        employeeId: initialData?.employeeId || '',
        employeeName: initialData?.employeeName || '',
        employeeCommission: initialData?.employeeCommission || 0,
    });

    const [products, setProducts] = useState<Product[]>([]);
    const [employees, setEmployees] = useState<any[]>([]);
    const [org, setOrg]: any = useContext(AuthContext);
    const [customerId, setCustomerId] = useState<string | null>('');
    const [salonId, setSalonId] = useState<string | null>('');
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState({
        product: '',
        quantity: '',
        employee: '',
        commission: '',
        commissionSelection: '' // Add this new error field
    });
    const [searchProductQuery, setSearchProductQuery] = useState('');
    const [showAddProductForm, setShowAddProductForm] = useState(false);

    // Employee states
    const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
    const [commissionOption, setCommissionOption] = useState<string>('');
    const [customCommission, setCustomCommission] = useState<string>('');
    const [showEmployeeFormModal, setShowEmployeeFormModal] = useState(false);
     const [internalEmployees, setInternalEmployees] = useState<any[]>(employees);


    const capitalizeFirstLetter = (string: string) => {
        return string.charAt(0).toUpperCase() + string.slice(1);
    };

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
        // console.log("showAddProductForm changed:", showAddProductForm);
    }, [showAddProductForm]);

    useEffect(() => {
        getCustomerIdFromLocalStorage();
    }, []);

    useEffect(() => {
        if (customerId && salonId) {
            fetchProducts();
            fetchEmployees();
        }
    }, [customerId, salonId]);
      useEffect(() => {
    setInternalEmployees(employees);
  }, [employees]);

    useEffect(() => {
        if (initialData) {
            setFormData({
                productId: initialData.id,
                productName: initialData.name,
                brand: initialData.brand || '',
                price: initialData.amount,
                categoryName: '',
                stockQuantity: 1,
                employeeId: initialData.employeeId || '',
                employeeName: initialData.employeeName || '',
                employeeCommission: initialData.employeeCommission || 0,
            });
        }
    }, [initialData]);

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

    const fetchEmployees = async () => {
        try {
            setIsLoading(true);
            const response = await getAllEmployeeList(customerId, salonId);
            if (response?.data) {
                const formattedEmployees = response.data.map((employee: any) => ({
                    label: employee.employeeName,
                    value: employee.employeeId,
                    employeeType: employee.employeeType,
                    salaryDetails: employee.employeeSalaryDetails
                }));
                setEmployees(formattedEmployees);
                // console.log("Formatted employees:", formattedEmployees);
            }
        } catch (error) {
            console.error('Error fetching employees:', error);
            Toast.show({
                type: 'error',
                text1: 'Failed to fetch employees',
                position: 'bottom',
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleProductSelect = (item: any) => {
        setFormData({
            ...formData,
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
            setShowAddProductForm(false);
            await fetchProducts();
            setFormData({
                ...formData,
                productId: newProduct.productId,
                productName: newProduct.productName,
                brand: newProduct.brand,
                price: newProduct.price,
                categoryName: newProduct.categoryName,
                stockQuantity: 1
            });
            Toast.show({
                type: 'success',
                text1: 'Product added successfully',
                position: 'bottom',
            });
        } catch (error) {
            console.error('Error handling new product:', error);
        }
    };

    // const handleEmployeeSelect = (item: any) => {
    //     const selectedEmp = employees.find(emp => emp.value === item.value);
    //     if (selectedEmp) {
    //         setSelectedEmployee(selectedEmp);
    //         setFormData(prev => ({
    //             ...prev,
    //             employeeId: item.value,
    //             employeeName: item.label,
    //             employeeCommission: 0
    //         }));
    //         setErrors(prev => ({ ...prev, employee: '' }));
    //         setCommissionOption('');
    //         setCustomCommission('');
    //     }
    // };


    // const handleEmployeeSelect = (item: any) => {
    //     setSelectedEmployee(item);
    //     setFormData(prev => ({
    //         ...prev,
    //         employeeId: item.value,
    //         employeeName: item.label,
    //         employeeCommission: 0 // Reset commission when employee changes
    //     }));
    //     setErrors(prev => ({ ...prev, employee: '' }));
    //     setCommissionOption('');
    //     setCustomCommission('');
    // };

    const handleEmployeeSelect = (item: any) => {
        // First update selectedEmployee
        setSelectedEmployee(item);

        // Get the actual commission value from the selected employee
        const employeeCommissionValue = item.salaryDetails?.commission || item.commission || 0;

        // Update formData with proper commission value
        setFormData(prev => ({
            ...prev,
            employeeId: item.value,
            employeeName: item.label || '',
            employeeCommission: employeeCommissionValue
        }));

        setErrors(prev => ({ ...prev, employee: '' }));

        // Reset commission option and custom commission
        setCommissionOption('');
        setCustomCommission('');

        // Force re-render by using setTimeout if needed
        // setTimeout(() => {
        //     // This ensures state is updated before next render
        // }, 0);
    };

    const getCommissionOptions = () => {
        // console.log('Selected Employee in getCommissionOptions:', selectedEmployee);
        if (!selectedEmployee || !selectedEmployee.employeeType) return [];

        const employeeType = selectedEmployee.employeeType.toLowerCase();
        const salaryType = selectedEmployee.salaryDetails?.type?.toLowerCase() || '';

        // For full-time employees with fixed salary (no commission)
        if (employeeType.includes('full') && salaryType.includes('fixed') && !salaryType.includes('commission')) {
            return [
                { label: 'Custom Commission', value: 'custom' },
                { label: 'None', value: 'none' }
            ];
        }
        // For full-time employees with commission
        else if (employeeType.includes('full') && salaryType.includes('commission')) {
            return [
                { label: 'Employee Commission', value: 'employee' },
                { label: 'Custom Commission', value: 'custom' },
                { label: 'None', value: 'none' }
            ];
        }
        // For freelance employees
        else if (employeeType.includes('free')) {
            return [
                { label: 'Employee Commission', value: 'employee' },
                { label: 'Custom Commission', value: 'custom' },
                { label: 'None', value: 'none' }
            ];
        }

        return [];
    };

    // const handleCommissionOptionSelect = (option: string) => {
    //     setCommissionOption(option);
    // setErrors(prev => ({ ...prev, commissionSelection: '' })); // Clear the error


    //     let commissionValue = 0;
    //     if (option === 'employee' && selectedEmployee?.salaryDetails?.salaryType?.commissionSalary?.commissionValue) {
    //         commissionValue = typeof selectedEmployee.salaryDetails.salaryType.commissionSalary.commissionValue === 'string'
    //             ? parseFloat(selectedEmployee.salaryDetails.salaryType.commissionSalary.commissionValue) || 0
    //             : selectedEmployee.salaryDetails.salaryType.commissionSalary.commissionValue;
    //     } else if (option === 'custom') {
    //         commissionValue = parseFloat(customCommission) || 0;
    //     } else if (option === 'none') {
    //         commissionValue = 0; // Explicitly set to 0 for none option
    //     }

    //     setFormData(prev => ({
    //         ...prev,
    //         employeeCommission: commissionValue
    //     }));
    // };

    const handleCommissionOptionSelect = (option: string) => {
        setCommissionOption(option);
        setErrors(prev => ({ ...prev, commissionSelection: '', commission: '' }));

        let commissionValue = 0;

        if (option === 'employee') {
            commissionValue = selectedEmployee?.salaryDetails?.salaryType?.commissionSalary?.commissionValue || 0;
            if (typeof commissionValue === 'string') {
                commissionValue = parseFloat(commissionValue) || 0;
            }
        } else if (option === 'custom') {
            commissionValue = parseFloat(customCommission) || 0;
        } else if (option === 'none') {
            commissionValue = 0; // Explicitly set to 0 for 'none'
        }

        setFormData(prev => ({
            ...prev,
            employeeCommission: commissionValue
        }));
    };

    const handleCustomCommissionChange = (text: string) => {
        setCustomCommission(text);
        if (commissionOption === 'custom') {
            const commissionValue = parseFloat(text) || 0;
            setFormData(prev => ({
                ...prev,
                employeeCommission: commissionValue
            }));
        }
    };

    // const validateForm = () => {
    //     let isValid = true;
    //     const newErrors = {
    //         product: '',
    //         quantity: '',
    //         employee: '',
    //         commission: '',
    //         commissionSelection: ''
    //     };

    //     if (!formData.productId) {
    //         newErrors.product = 'Please select a product';
    //         isValid = false;
    //     }

    //     if (!formData.stockQuantity || formData.stockQuantity <= 0) {
    //         newErrors.quantity = 'Quantity must be at least 1';
    //         isValid = false;
    //     }

    //     if (!formData.employeeId) {
    //         newErrors.employee = 'Please select an employee';
    //         isValid = false;
    //     }

    //     // if (formData.employeeCommission === undefined || formData.employeeCommission < 0 || formData.employeeCommission > 100) {
    //     //     newErrors.commission = 'Please enter valid commission (0-100%)';
    //     //     isValid = false;
    //     // }

    //      // Check if employee is selected but no commission option is chosen
    // if (formData.employeeId && !commissionOption && getCommissionOptions().length > 0) {
    //     newErrors.commissionSelection = 'Please select a commission option';
    //     isValid = false;
    // }

    // // Validate commission value if custom commission is selected
    // if (commissionOption === 'custom' && (!customCommission || parseFloat(customCommission) < 0 || parseFloat(customCommission) > 100)) {
    //     newErrors.commission = 'Please enter valid commission (0-100%)';
    //     isValid = false;
    // }

    //     setErrors(newErrors);
    //     return isValid;
    // };

    const validateForm = () => {
        let isValid = true;
        const newErrors = {
            product: '',
            quantity: '',
            employee: '',
            commission: '',
            commissionSelection: ''
        };

        // Basic validations
        if (!formData.productId) {
            newErrors.product = 'Please select a product';
            isValid = false;
        }

        if (!formData.stockQuantity || formData.stockQuantity <= 0) {
            newErrors.quantity = 'Quantity must be at least 1';
            isValid = false;
        }

        if (!formData.employeeId) {
            newErrors.employee = 'Please select an employee';
            isValid = false;
        }

        // Commission validation only if employee is selected
        if (formData.employeeId) {
            const options = getCommissionOptions();

            // Only validate if there are commission options
            if (options.length > 0) {
                if (!commissionOption) {
                    newErrors.commissionSelection = 'Please select a commission option';
                    isValid = false;
                } else if (commissionOption === 'custom') {
                    const commissionValue = parseFloat(customCommission);
                    if (isNaN(commissionValue)) {
                        newErrors.commission = 'Please enter a valid commission';
                        isValid = false;
                    } else if (commissionValue < 0 || commissionValue > 100) {
                        newErrors.commission = 'Commission must be between 0-100%';
                        isValid = false;
                    }
                }
            }
        }

        setErrors(newErrors);
        return isValid;
    };

    // const handleSubmit = () => {
    //     console.log('Form Data before submit:', formData); // Add this line
    // console.log('Commission Option:', commissionOption); // Add this line
    //     if (!validateForm()) return;

    //     const productData = {
    //         id: formData.productId,
    //         name: formData.productName,
    //         brand: formData.brand, // Also add brand if needed
    //         amount: formData.price,
    //         count: formData.stockQuantity,
    //         employeeId: formData.employeeId, // Add this line
    //         employeeName: formData.employeeName,
    //         employeeCommission: formData.employeeCommission
    //     };

    //     onProductAdd(productData);
    //     console.log('Data Sent: ', JSON.stringify(productData, null, 2));
    //     onClose();
    // };

    // const handleSubmit = () => {
    //     console.log('Form Data before submit:', formData);
    //     console.log('Commission Option:', commissionOption);

    //     // Ensure commission is 0 when "None" is selected
    //     const finalFormData = {
    //         ...formData,
    //         employeeCommission: commissionOption === 'none' ? 0 : formData.employeeCommission
    //     };

    //     if (!validateForm()) return;

    //     const productData = {
    //         id: finalFormData.productId,
    //         name: finalFormData.productName,
    //         brand: finalFormData.brand,
    //         amount: finalFormData.price,
    //         count: finalFormData.stockQuantity,
    //         employeeId: finalFormData.employeeId,
    //         employeeName: finalFormData.employeeName,
    //         employeeCommission: finalFormData.employeeCommission // This will be 0 when "None" is selected
    //     };

    //     onProductAdd(productData);
    //     console.log('Data Sent: ', JSON.stringify(productData, null, 2));
    //     onClose();
    // };

    const handleSubmit = () => {
        // console.log('Form Data before submit:', formData);
        // console.log('Commission Option:', commissionOption);

        // Ensure commission is 0 when "None" is selected
        const finalFormData = {
            ...formData,
            employeeCommission: commissionOption === 'none' ? 0 : formData.employeeCommission
        };

        if (!validateForm()) return;

        const productData = {
            id: finalFormData.productId,
            name: finalFormData.productName,
            brand: finalFormData.brand,
            amount: finalFormData.price,
            count: finalFormData.stockQuantity,
            employeeId: finalFormData.employeeId,
            employeeName: finalFormData.employeeName,
            employeeCommission: finalFormData.employeeCommission
        };

        onProductAdd(productData);
        // console.log('Data Sent: ', JSON.stringify(productData, null, 2));
        onClose();
    };

    return (
        <>
            <Modal
                transparent
                animationType="slide"
                visible={visible}
                onRequestClose={onClose}
                style={{
                    margin: 0,
                    marginHorizontal: responsiveWidth(0),
                    justifyContent: 'flex-end',
                    marginTop: responsiveHeight(10),
                }}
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
                                <View style={styles.headerContent}>
                                    <Text style={styles.headerTitle}>Add Product Details</Text>
                                </View>
                            </View>
                        </LinearGradient>
                        <ScrollView
                            showsVerticalScrollIndicator={false}
                            contentContainerStyle={styles.scrollContent}
                        >
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Product name *</Text>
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
                                        brand: product.brand,
                                        price: product.price,
                                        categoryName: product.category.categoryName
                                    }))}
                                    maxHeight={180}
                                    labelField="label"
                                    valueField="value"
                                    value={formData?.productId}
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
                                            onChangeText={text => setSearchProductQuery(text)}
                                        />
                                    )}
                                    onChange={item => {
                                        if (item) {
                                            setFormData({
                                                ...formData,
                                                productId: item.value,
                                                productName: item.label,
                                                brand: item.brand || '',
                                                price: item.price,
                                                categoryName: item.categoryName
                                            });
                                            setErrors(prev => ({ ...prev, product: '' }));
                                        }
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
                                                    {item.brand} • ₹{item.price}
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
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Brand name *</Text>
                                <TextInput
                                    style={[styles.input]}
                                    placeholder="Brand"
                                    placeholderTextColor="grey"
                                    value={formData.brand}
                                    editable={false}
                                />
                            </View>
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Price *</Text>
                                <TextInput
                                    style={[styles.input]}
                                    placeholder="Price"
                                    placeholderTextColor="grey"
                                    keyboardType="numeric"
                                    value={formData.price.toString()}
                                    editable={false}
                                />
                            </View>
                            <View style={styles.inputGroup}>
                                <Text style={{
                                    color: '#666',
                                    fontSize: responsiveFontSize(1.6),
                                    fontWeight: '500',
                                    marginBottom: responsiveHeight(1),
                                }}>Product count *</Text>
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
                            {/* <View style={styles.inputGroup}>
                                <Text style={{
                                    color: '#666',
                                    fontSize: responsiveFontSize(1.6),
                                    fontWeight: '500',
                                    marginBottom: responsiveHeight(1),
                                }}>Select employee *</Text>
                                {employees.length === 0 ? (
                                    <View
                                        style={{
                                            backgroundColor: '#f5f5f5',
                                            borderRadius: responsiveWidth(3),
                                            paddingHorizontal: responsiveWidth(4),
                                            height: responsiveHeight(6),
                                            width: '100%',
                                            justifyContent: 'center',
                                            marginBottom: responsiveHeight(1)
                                        }}
                                    >
                                        <Text style={{
                                            color: '#888',
                                            fontSize: responsiveFontSize(1.7)
                                        }}>
                                            No employees found
                                        </Text>
                                    </View>
                                ) : (
                                    <Dropdown
                                        style={{
                                            backgroundColor: '#f5f5f5',
                                            borderRadius: responsiveWidth(3),
                                            paddingHorizontal: responsiveWidth(4),
                                            height: responsiveHeight(6),
                                            marginBottom: responsiveHeight(1),
                                            borderWidth: 0,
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
                                        itemTextStyle={{
                                            color: '#000',
                                            fontSize: responsiveFontSize(1.7),
                                            paddingVertical: responsiveHeight(0.5),
                                        }}
                                        inputSearchStyle={{ color: 'black', fontSize: responsiveFontSize(2), borderRadius: responsiveWidth(3) }}
                                        data={employees}
                                        maxHeight={180}
                                        labelField="label"
                                        valueField="value"
                                        placeholder="Select employee"
                                        searchPlaceholder="Search employee"
                                        value={formData.employeeId}
                                        // onChange={handleEmployeeSelect}
                                        onChange={(item) => {
                                            if (item) {
                                                handleEmployeeSelect(item);
                                            }
                                        }}
                                        iconStyle={{
                                            tintColor: '#6643b5',
                                            marginLeft: responsiveWidth(8),
                                            backgroundColor: '#f5f5f5',
                                        }}
                                        containerStyle={{
                                            borderRadius: responsiveWidth(3),
                                            backgroundColor: '#FFFFFF',
                                            marginTop: 2,
                                            elevation: 5,
                                            shadowColor: '#000',
                                            shadowOffset: { width: 0, height: 2 },
                                            shadowOpacity: 0.1,
                                            shadowRadius: 4,
                                        }}
                                        activeColor="#E194D3"
                                        dropdownPosition="bottom"
                                        renderItem={(item, selected) => (
                                            <View style={{
                                                paddingVertical: responsiveHeight(1),
                                                paddingHorizontal: responsiveWidth(3),
                                                borderRadius: responsiveWidth(2),
                                                backgroundColor: selected ? '#E194D3' : 'transparent',
                                            }}>
                                                <Text style={{
                                                    color: selected ? '#fff' : '#000',
                                                    fontSize: responsiveFontSize(1.7),
                                                    paddingLeft: responsiveWidth(2),
                                                }}>
                                                    {item.label}
                                                </Text>
                                                {item.employeeType && (
                                                    <Text style={{
                                                        color: selected ? '#eee' : '#666',
                                                        fontSize: responsiveFontSize(1.4),
                                                        paddingLeft: responsiveWidth(2),
                                                    }}>
                                                        {item.employeeType} • {item.salaryDetails?.type}
                                                    </Text>
                                                )}
                                            </View>
                                        )}
                                    />
                                )}
                                {errors.employee ? <Text style={styles.errorText}>{errors.employee}</Text> : null}
                            </View> */}

                            <View style={styles.inputGroup}>
                                <Text style={{
                                    color: '#666',
                                    fontSize: responsiveFontSize(1.6),
                                    fontWeight: '500',
                                    marginBottom: responsiveHeight(1),
                                }}>Select employee *</Text>
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <View style={{ flex: 1 }}>
                                    {employees.length === 0 ? (
                                        <View
                                            style={{
                                                backgroundColor: '#f5f5f5',
                                                borderRadius: responsiveWidth(3),
                                                paddingHorizontal: responsiveWidth(4),
                                                height: responsiveHeight(6),
                                                justifyContent: 'center',
                                                marginBottom: responsiveHeight(1),
                                            }}
                                        >
                                            <Text style={{
                                                color: '#888',
                                                fontSize: responsiveFontSize(1.7),
                                            }}>
                                                No employees found
                                            </Text>
                                        </View>
                                    ) : (
                                        <Dropdown
                                            style={{
                                                backgroundColor: '#f5f5f5',
                                                borderRadius: responsiveWidth(3),
                                                paddingHorizontal: responsiveWidth(4),
                                                height: responsiveHeight(6),
                                                marginBottom: responsiveHeight(1),
                                                borderWidth: 0,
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
                                            itemTextStyle={{
                                                color: '#000',
                                                fontSize: responsiveFontSize(1.7),
                                                paddingVertical: responsiveHeight(0.5),
                                            }}
                                            inputSearchStyle={{ color: 'black', fontSize: responsiveFontSize(2), borderRadius: responsiveWidth(3) }}
                                            data={employees}
                                            maxHeight={180}
                                            labelField="label"
                                            valueField="value"
                                            placeholder="Select employee"
                                            searchPlaceholder="Search employee"
                                            value={formData.employeeId}
                                            onChange={item => { if (item) handleEmployeeSelect(item); }}
                                            iconStyle={{
                                                tintColor: '#6643b5',
                                                marginLeft: responsiveWidth(8),
                                                backgroundColor: '#f5f5f5',
                                            }}
                                            containerStyle={{
                                                borderRadius: responsiveWidth(3),
                                                backgroundColor: '#FFFFFF',
                                                marginTop: 2,
                                                elevation: 5,
                                                shadowColor: '#000',
                                                shadowOffset: { width: 0, height: 2 },
                                                shadowOpacity: 0.1,
                                                shadowRadius: 4,
                                            }}
                                            activeColor="#E194D3"
                                            dropdownPosition="bottom"
                                            onFocus={fetchEmployees}      // <-- ADD THIS: reload employees when opened!
                                            disable={employees.length === 0}
                                            renderItem={(item, selected) => (
                                                <View style={{
                                                    paddingVertical: responsiveHeight(1),
                                                    paddingHorizontal: responsiveWidth(3),
                                                    borderRadius: responsiveWidth(2),
                                                    backgroundColor: selected ? '#E194D3' : 'transparent',
                                                }}>
                                                    <Text style={{
                                                        color: selected ? '#fff' : '#000',
                                                        fontSize: responsiveFontSize(1.7),
                                                        paddingLeft: responsiveWidth(2),
                                                    }}>
                                                        {item.label}
                                                    </Text>
                                                    {item.employeeType && (
                                                        <Text style={{
                                                            color: selected ? '#eee' : '#666',
                                                            fontSize: responsiveFontSize(1.4),
                                                            paddingLeft: responsiveWidth(2),
                                                        }}>
                                                            {item.employeeType} • {item.salaryDetails?.type}
                                                        </Text>
                                                    )}
                                                </View>
                                            )}
                                        />
                                    )}
                                </View>
                                <TouchableOpacity
                                    onPress={() => setShowEmployeeFormModal(true)}
                                    style={{
                                        marginLeft: responsiveWidth(2),
                                        borderRadius: responsiveWidth(2),
                                        width: responsiveHeight(5.5),
                                        height: responsiveHeight(5.5),
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                    }}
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
                                        <Text style={{ color: '#fff', fontSize: responsiveFontSize(2.5), fontWeight: 'bold' }}>+</Text>
                                    </LinearGradient>
                                </TouchableOpacity>
                            </View>
                            {errors.employee ? <Text style={styles.errorText}>{errors.employee}</Text> : null}

                            </View>


                            {selectedEmployee && (
                                <View style={styles.inputGroup}>
                                    <Text style={{
                                        color: '#666',
                                        fontSize: responsiveFontSize(1.6),
                                        fontWeight: '500',
                                        marginTop: responsiveHeight(1),
                                        marginBottom: responsiveHeight(1),
                                    }}>
                                        Please select the commission you want to give:
                                    </Text>

                                    {getCommissionOptions().length > 0 ? (
                                        <>
                                            {getCommissionOptions().map((option) => (
                                                <TouchableOpacity
                                                    key={option.value}
                                                    style={styles.radioOption}
                                                    onPress={() => handleCommissionOptionSelect(option.value)}
                                                >
                                                    <View style={styles.radioCircle}>
                                                        {commissionOption === option.value && <View style={styles.selectedRadio} />}
                                                    </View>
                                                    <Text style={styles.radioLabel}>{option.label}</Text>
                                                </TouchableOpacity>
                                            ))}

                                            {errors.commissionSelection && (
                                                <Text style={styles.errorText}>{errors.commissionSelection}</Text>
                                            )}

                                            {commissionOption === 'custom' && (
                                                <View style={{ marginBottom: responsiveHeight(1) }}>
                                                    <Text style={{
                                                        color: '#666',
                                                        fontSize: responsiveFontSize(1.6),
                                                        fontWeight: '500',
                                                        marginTop: responsiveHeight(1),
                                                        marginBottom: responsiveHeight(1),
                                                    }}>
                                                        Custom commission
                                                    </Text>
                                                    <View style={{
                                                        flexDirection: 'row',
                                                        alignItems: 'center',
                                                        backgroundColor: '#f5f5f5',
                                                        borderRadius: responsiveWidth(3),
                                                        paddingHorizontal: responsiveWidth(4),
                                                        height: responsiveHeight(6),
                                                        marginBottom: responsiveHeight(1),
                                                    }}>
                                                        <TextInput
                                                            style={{
                                                                flex: 1,
                                                                fontSize: responsiveFontSize(1.7),
                                                                borderWidth: 0,
                                                                color: '#000',
                                                                fontWeight: '400',
                                                            }}
                                                            placeholder="Enter custom commission %"
                                                            placeholderTextColor="grey"
                                                            keyboardType="numeric"
                                                            value={customCommission}
                                                            onChangeText={handleCustomCommissionChange}
                                                        />
                                                        <Text style={styles.percentageSign}>%</Text>
                                                    </View>
                                                    {errors.commission && (
                                                        <Text style={styles.errorText}>{errors.commission}</Text>
                                                    )}
                                                </View>
                                            )}

                                            {(commissionOption === 'employee' || commissionOption === 'none') && (
                                                <Text style={{
                                                    fontSize: responsiveFontSize(1.5),
                                                    color: '#666',
                                                    marginTop: responsiveHeight(1),
                                                    fontStyle: 'italic',
                                                }}>
                                                    {`${formData.employeeCommission ?? 0}% commission will be applied (Default)`}
                                                </Text>
                                            )}
                                        </>
                                    ) : (
                                        <Text style={{
                                            fontSize: responsiveFontSize(1.5),
                                            color: '#888',
                                            fontStyle: 'italic',
                                        }}>
                                            No commission options available for this employee
                                        </Text>
                                    )}
                                </View>
                            )}
                        </ScrollView>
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
                        <EmployeeFormModal
  visible={showEmployeeFormModal}
  setVisible={setShowEmployeeFormModal}
  onClose={() => setShowEmployeeFormModal(false)}
  onSubmit={async (newEmployee) => {
    try {
      setShowEmployeeFormModal(false); // Close modal after create
      setEmployees(prev => [...prev, newEmployee]); // Add new employee to the dropdown

      // Optionally, show a message
      Toast.show({
        type: 'success',
        text1: 'Employee created successfully',
        position: 'bottom',
      });
    } catch (error) {
      // Handle errors as needed
    }
  }}
/>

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
        justifyContent: 'flex-end',
        alignItems: 'center',
    },
    modalContent: {
        backgroundColor: 'white',
        // borderRadius: 20,
        borderTopLeftRadius: responsiveWidth(5),
        borderTopRightRadius: responsiveWidth(5),
        padding: 0,
        width: '90%',
        maxHeight: '90%',
        marginTop: Platform.OS === 'ios' ? responsiveHeight(5) : responsiveHeight(10),
        overflow: 'hidden',
    },
    headerGradient: {
        borderTopLeftRadius: responsiveWidth(5),
        borderTopRightRadius: responsiveWidth(5),
        paddingVertical: responsiveHeight(3),
        alignItems: 'center',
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
        color: '#fff',
        fontSize: responsiveFontSize(2.5),
        fontWeight: '700',
    },
    scrollContent: {
        flexGrow: 1,
        paddingTop: responsiveHeight(2),
        paddingHorizontal: responsiveWidth(3.5),
        paddingBottom: 20,
    },
    modalTitle: {
        display: 'none',
    },
    inputGroup: {
        marginBottom: responsiveHeight(1),
    },
    label: {
        color: '#666',
        fontSize: responsiveFontSize(1.6),
        fontWeight: '500',
        marginTop: responsiveHeight(1),
        marginBottom: responsiveHeight(1),
    },
    input: {
        backgroundColor: '#f5f5f5',
        borderRadius: responsiveWidth(3),
        paddingHorizontal: responsiveWidth(4),
        height: responsiveHeight(6),
        marginBottom: responsiveHeight(1),
        fontSize: responsiveFontSize(1.7),
        borderWidth: 0,
        color: '#000',
        fontWeight: '400'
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
        backgroundColor: '#fff',
        paddingHorizontal: responsiveWidth(3.5),
        paddingVertical: responsiveHeight(1.5)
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

    // Radio buttons
    radioOption: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: responsiveHeight(1),
    },
    radioCircle: {
        height: responsiveHeight(2),
        width: responsiveHeight(2),
        borderRadius: responsiveHeight(1.25),
        borderWidth: 1,
        borderColor: '#7E57C2',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: responsiveWidth(3),
    },
    selectedRadio: {
        height: responsiveHeight(1.2),
        width: responsiveHeight(1.2),
        borderRadius: responsiveHeight(0.75),
        backgroundColor: '#7E57C2',
    },
    radioLabel: {
        fontSize: responsiveFontSize(1.6),
        color: '#333',
    },
});

export default AddProductModal;
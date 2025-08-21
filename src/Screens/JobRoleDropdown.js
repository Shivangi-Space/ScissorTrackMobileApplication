import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, FlatList, TextInput, Modal } from 'react-native';
import { responsiveHeight, responsiveWidth, responsiveFontSize } from 'react-native-responsive-dimensions';
import { salonJobRoles } from './SalonJobRoles';
import { getSingleSalon } from '../Store/Api';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { Keyboard, KeyboardAvoidingView, Platform } from 'react-native';
import { TouchableWithoutFeedback } from 'react-native-gesture-handler';

const JobRoleDropdown = ({
    customerId,
    salonId,
    selectedJobRole,
    onJobRoleSelect,
    validationError
}) => {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [jobRoles, setJobRoles] = useState([]);
    const [filteredJobRoles, setFilteredJobRoles] = useState([]);
    const [searchText, setSearchText] = useState('');
    const [salonDetails, setSalonDetails] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [isAdding, setIsAdding] = useState(false);
    const [isKeyboardVisible, setKeyboardVisible] = useState(false);
    const [selectedJobRoleId, setSelectedJobRoleId] = useState(null);
    const [jobRoleValidationError, setJobRoleValidationError] = useState('');

    // Function to fetch salon details using the existing getSingleSalon function
    const fetchSalonDetails = async (customerId, salonId) => {
        try {
            setLoading(true);
            setError(null);

            const data = await getSingleSalon(customerId, salonId);
            console.log('🏪 Fetched Salon Details:', data);
            setSalonDetails(data);
            return data;
        } catch (error) {
            console.error('❌ Get Single Salon Error:', error);
            setError('Failed to fetch salon details');
            throw error;
        } finally {
            setLoading(false);
        }
    };

    // Function to get job roles based on salon type
    const getJobRolesBySalonType = (salonType) => {
        if (!salonType) {
            console.log('❌ No salon type provided');
            return [];
        }

        console.log('🔍 Looking for salon type:', salonType);
        console.log('📋 Available salon types:', salonJobRoles.map(s => s.salonTypeName));

        // Try exact match first
        let selectedSalon = salonJobRoles.find(
            salon => salon.salonTypeName === salonType ||
                salon.salonTypeId === salonType
        );

        // If no exact match, try case-insensitive match
        if (!selectedSalon) {
            selectedSalon = salonJobRoles.find(
                salon => salon.salonTypeName.toLowerCase() === salonType.toLowerCase() ||
                    salon.salonTypeId.toLowerCase() === salonType.toLowerCase()
            );
        }

        // If still no match, try partial match
        if (!selectedSalon) {
            selectedSalon = salonJobRoles.find(
                salon => salon.salonTypeName.toLowerCase().includes(salonType.toLowerCase()) ||
                    salonType.toLowerCase().includes(salon.salonTypeName.toLowerCase())
            );
        }

        if (selectedSalon) {
            console.log('✅ Found matching salon:', selectedSalon.salonTypeName);
            console.log('📝 Job roles:', selectedSalon.jobRole.map(r => r.jobRoleName));
            return selectedSalon.jobRole;
        } else {
            console.log('❌ No matching salon found for type:', salonType);
            console.log('Available types:', salonJobRoles.map(s => s.salonTypeName));
            return [];
        }
    };

    // Function to clear all states when modal is closed
    const clearModalStates = () => {
        setSearchText('');
        setJobRoleValidationError('');
        setIsAdding(false);
        // Reset filtered job roles to original job roles
        setFilteredJobRoles(jobRoles);
    };

    // Function to handle modal close
    const handleModalClose = () => {
        setIsDropdownOpen(false);
        clearModalStates();
        // Dismiss keyboard if visible
        if (isKeyboardVisible) {
            Keyboard.dismiss();
        }
    };

    // Function to handle cancel button
    const handleCancel = () => {
        handleModalClose();
        // Optional: Clear the selected job role as well if needed
        // onJobRoleSelect('');
        // setSelectedJobRoleId(null);
    };

    // Effect to fetch salon details when component mounts or IDs change
    useEffect(() => {
        if (customerId && salonId) {
            console.log('🚀 Fetching salon details for:', { customerId, salonId });
            fetchSalonDetails(customerId, salonId);
        }
    }, [customerId, salonId]);

    // Effect to set job roles when salon details are fetched
    useEffect(() => {
        if (salonDetails) {
            console.log('🏪 Processing Salon Details:', salonDetails);

            // Extract the actual salon data from the response
            const actualSalonData = salonDetails.data || salonDetails;
            console.log('📊 Actual Salon Data:', actualSalonData);

            // Check different possible property names for salon type
            const possibleSalonTypes = [
                actualSalonData.salonType,
                actualSalonData.salonTypeName,
                actualSalonData.salon_type,
                actualSalonData.type,
                actualSalonData.category,
                actualSalonData.salonCategory,
                actualSalonData.businessType,
                actualSalonData.serviceType
            ];

            console.log('🔍 Checking possible salon types:', possibleSalonTypes);

            let salonType = possibleSalonTypes.find(type => type && type.trim() !== '');

            if (salonType) {
                console.log('📍 Using salon type:', salonType);
                const roles = getJobRolesBySalonType(salonType);
                setJobRoles(roles);
                setFilteredJobRoles(roles);

                if (roles.length === 0) {
                    console.log('⚠️ No job roles found for salon type:', salonType);
                    setError(`No job roles found for salon type: ${salonType}`);
                }
            } else {
                console.log('❌ No valid salon type found in API response');
                console.log('Available properties in main object:', Object.keys(salonDetails));
                console.log('Available properties in data object:', Object.keys(actualSalonData));
                setError('Salon type not found in salon details');

                // Fallback: show all available salon types for debugging
                console.log('🔧 Available salon types in data:', salonJobRoles.map(s => s.salonTypeName));
            }
        }
    }, [salonDetails]);

    // Effect to filter job roles based on search text
    useEffect(() => {
        if (searchText) {
            const filtered = jobRoles.filter(role =>
                role.jobRoleName.toLowerCase().includes(searchText.toLowerCase())
            );
            setFilteredJobRoles(filtered);
        } else {
            setFilteredJobRoles(jobRoles);
        }
    }, [searchText, jobRoles]);

    useEffect(() => {
        const showSub = Keyboard.addListener('keyboardDidShow', () => setKeyboardVisible(true));
        const hideSub = Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false));
        return () => {
            showSub.remove();
            hideSub.remove();
        };
    }, []);

    const handleJobRoleSelect = (jobRole) => {
        setSelectedJobRoleId(jobRole.jobRoleId); // ⬅️ Save selected job role
        onJobRoleSelect(jobRole.jobRoleName);
        // setIsDropdownOpen(false);
        // setSearchText('');
        handleModalClose();
    };

    const handleCustomJobRole = () => {
        const trimmed = searchText.trim();
    
        if (trimmed.length === 0) return;
    
        // Max length check
        if (trimmed.length > 50) {
            setJobRoleValidationError('Job role cannot exceed 50 characters');
            return;
        }
    
        // Regex to allow only alphabets and spaces
        // const isValid = /^[A-Za-z]+(\s*[A-Za-z]*)*$/.test(trimmed);
        // if (!isValid) {
        //     setJobRoleValidationError('Only alphabet characters are allowed with space between names');
        //     return;
        // }
    
        // Allow only if not a duplicate
        const alreadyExists = jobRoles.some(
            role => role.jobRoleName.toLowerCase() === trimmed.toLowerCase()
        );
        // if (!alreadyExists) {
        //     onJobRoleSelect(trimmed);
        //     setIsDropdownOpen(false);
        //     setSearchText('');
        //     setJobRoleValidationError('');
        // }
        if (!alreadyExists) {
            setIsAdding(true);
            try {
                onJobRoleSelect(trimmed);
                handleModalClose(); // Use the new function to properly close modal
            } catch (error) {
                console.error('Error adding custom job role:', error);
                setJobRoleValidationError('Failed to add job role');
            } finally {
                setIsAdding(false);
            }
        } else {
            setJobRoleValidationError('This job role already exists');
        }

    };
    

    const renderJobRoleItem = ({ item }) => {
        const isSelected = item.jobRoleId === selectedJobRoleId; // ✅ define this

        return (
            <TouchableOpacity
                style={{
                    paddingVertical: responsiveHeight(1.5),
                    paddingHorizontal: responsiveWidth(4),
                    borderBottomWidth: 0.5,
                    borderBottomColor: '#e0e0e0',
                    backgroundColor: isSelected ? '#E194D3' : 'transparent', // ✅ highlight selected item
                }}
                onPress={() => handleJobRoleSelect(item)}
            >
                <Text
                    style={{
                        fontSize: responsiveFontSize(1.7),
                        color: isSelected ? '#fff' : '#333', // ✅ white text if selected
                        // fontWeight: '500',
                    }}
                >
                    {item.jobRoleName}
                </Text>
            </TouchableOpacity>
        );
    };

    // Show loading state
    if (loading) {
        return (
            <View style={{ marginBottom: responsiveHeight(0) }}>
                <Text style={{
                    color: '#666',
                    fontSize: responsiveFontSize(1.6),
                    fontWeight: '500',
                    marginLeft: responsiveWidth(3.5),
                    marginTop: responsiveHeight(1),
                    marginBottom: responsiveHeight(1)
                }}>
                    Job role *
                </Text>

                <View style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: responsiveHeight(1),
                    marginHorizontal: responsiveWidth(3.5),
                    justifyContent: 'center',
                    alignItems: 'center'
                }}>
                    <Text style={{
                        fontSize: responsiveFontSize(1.7),
                        color: 'grey',
                        fontWeight: '400'
                    }}>
                        Loading salon details...
                    </Text>
                </View>
            </View>
        );
    }

    // Show error state
    if (error) {
        return (
            <View style={{ marginBottom: responsiveHeight(0) }}>
                <Text style={{
                    color: '#666',
                    fontSize: responsiveFontSize(1.6),
                    fontWeight: '500',
                    marginLeft: responsiveWidth(3.5),
                    marginTop: responsiveHeight(1),
                    marginBottom: responsiveHeight(1)
                }}>
                    Job role *
                </Text>

                <View style={{
                    backgroundColor: '#ffe6e6',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    paddingVertical: responsiveHeight(1),
                    marginBottom: responsiveHeight(1),
                    marginHorizontal: responsiveWidth(3.5),
                }}>
                    <Text style={{
                        fontSize: responsiveFontSize(1.4),
                        color: '#d32f2f',
                        fontWeight: '400',
                        textAlign: 'center'
                    }}>
                        {error}
                    </Text>
                </View>

                <TouchableOpacity
                    style={{
                        backgroundColor: '#007bff',
                        borderRadius: responsiveWidth(2),
                        paddingVertical: responsiveHeight(1),
                        marginHorizontal: responsiveWidth(3.5),
                        alignItems: 'center',
                        marginBottom: responsiveHeight(1)
                    }}
                    onPress={() => fetchSalonDetails(customerId, salonId)}
                >
                    <Text style={{
                        color: 'white',
                        fontSize: responsiveFontSize(1.6),
                        fontWeight: '500'
                    }}>
                        Retry
                    </Text>
                </TouchableOpacity>

                {/* Debug information */}
                {/* {__DEV__ && salonDetails && (
                    <View style={{
                        backgroundColor: '#f0f0f0',
                        padding: responsiveWidth(2),
                        marginHorizontal: responsiveWidth(3.5),
                        borderRadius: responsiveWidth(1),
                        marginBottom: responsiveHeight(1)
                    }}>
                        <Text style={{
                            fontSize: responsiveFontSize(1.2),
                            color: '#666',
                            fontWeight: 'bold'
                        }}>
                            Debug Info:
                        </Text>
                        <Text style={{
                            fontSize: responsiveFontSize(1.1),
                            color: '#666'
                        }}>
                            Available properties: {Object.keys(salonDetails.data || salonDetails).join(', ')}
                        </Text>
                        <Text style={{
                            fontSize: responsiveFontSize(1.1),
                            color: '#666'
                        }}>
                            Expected salon types: {salonJobRoles.map(s => s.salonTypeName).join(', ')}
                        </Text>
                    </View>
                )} */}
            </View>
        );
    }

    return (
        <View style={{ marginBottom: responsiveHeight(0) }}>
            <Text style={{
                color: '#666',
                fontSize: responsiveFontSize(1.6),
                fontWeight: '500',
                marginLeft: responsiveWidth(3.5),
                marginTop: responsiveHeight(1),
                marginBottom: responsiveHeight(1)
            }}>
                Job role *
            </Text>

            <TouchableOpacity
                style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: responsiveHeight(1),
                    marginHorizontal: responsiveWidth(3.5),
                    borderWidth: 0,
                    justifyContent: 'center',
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                }}
                onPress={() => setIsDropdownOpen(true)}
                disabled={!salonDetails || jobRoles.length === 0}
            >
                <Text style={{
                    fontSize: responsiveFontSize(1.7),
                    color: selectedJobRole ? '#000' : 'grey',
                    fontWeight: '400',
                    flex: 1
                }}>
                    {selectedJobRole ||
                        (!salonDetails ? 'Loading...' :
                            jobRoles.length === 0 ? 'No job roles available' :
                                'Click to select or add job role')}
                </Text>
                <Ionicons
                    name="briefcase-outline"
                    size={responsiveFontSize(2.3)}
                    color="#999"
                    style={{ marginLeft: responsiveWidth(2) }}
                />
            </TouchableOpacity>

            {validationError ? (
                <Text style={{
                    color: 'red',
                    fontSize: 10,
                    marginLeft: responsiveWidth(3.5),
                    marginBottom: responsiveHeight(1),
                }}>
                    {validationError}
                </Text>
            ) : null}

            <Modal
                visible={isDropdownOpen}
                transparent={true}
                // animationType="fade"
                animationType="slide"
                // onRequestClose={() => setIsDropdownOpen(false)}
                onRequestClose={handleModalClose}
              
            >
                <View
                    style={{
                        flex: 1,
                        backgroundColor: 'rgba(0,0,0,0.5)',
                        justifyContent: 'flex-end',
                        alignItems: 'center',
                        paddingHorizontal: responsiveWidth(4),
                    }}
                // onPress={() => setIsDropdownOpen(false)}
                >
                    <KeyboardAvoidingView
                        behavior={Platform.OS === 'ios' ? padding : undefined}
                        style={{
                            height: isKeyboardVisible ? 'auto' : 'auto',
                            marginBottom: isKeyboardVisible ? responsiveHeight(0) : responsiveHeight(0),
                        }}
                    >
                        <View style={{
                            backgroundColor: 'white',
                            borderTopLeftRadius: responsiveWidth(5),
                            borderTopRightRadius: responsiveWidth(5),
                            width: '100%',
                            // maxHeight: '70%',
                            // padding: responsiveWidth(4),
                        }}
                            onStartShouldSetResponder={() => true}
                        >
                            <LinearGradient
                                colors={['#273186', '#E194D3']}
                                start={{ x: 0.1, y: 0.1 }}
                                end={{ x: 1, y: 0.5 }}
                                style={{
                                    borderTopLeftRadius: responsiveWidth(5),
                                    borderTopRightRadius: responsiveWidth(5),
                                    paddingVertical: responsiveHeight(3),
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <Text style={{
                                    color: '#fff',
                                    fontSize: responsiveFontSize(2.5),
                                    fontWeight: '700',
                                }}>
                                    Job Role
                                </Text>
                            </LinearGradient>

                            <View style={{
                                paddingHorizontal: responsiveWidth(3.5),
                            }}>
                                <TextInput
                                    style={{
                                        backgroundColor: '#f5f5f5',
                                        borderRadius: responsiveWidth(2),
                                        paddingHorizontal: responsiveWidth(3),
                                        height: responsiveHeight(6),
                                        marginTop: responsiveHeight(2),
                                        marginBottom: responsiveHeight(1),
                                        fontSize: responsiveFontSize(1.7),
                                        color: '#000'

                                    }}
                                    placeholder="Search or add custom job role"
                                    placeholderTextColor={'grey'}
                                    value={searchText}
                                    // onChangeText={setSearchText}
                                    onChangeText={(text) => {
                                        setSearchText(text);
                                        if (text.length <= 50) {
                                            setJobRoleValidationError('');
                                        }
                                    }}

                                />
                                {jobRoleValidationError !== '' && (
                                    <Text
                                        style={{
                                            color: 'red',
                                            fontSize: 10,
                                            marginLeft: responsiveWidth(1),
                                            marginBottom: responsiveHeight(1),
                                        }}
                                    >
                                        {jobRoleValidationError}
                                    </Text>
                                )}


                                {/* {searchText && !filteredJobRoles.some(role =>
                                role.jobRoleName.toLowerCase() === searchText.toLowerCase()
                            ) && (
                                    <TouchableOpacity
                                        style={{
                                            backgroundColor: '#007bff',
                                            paddingVertical: responsiveHeight(1.5),
                                            paddingHorizontal: responsiveWidth(4),
                                            borderRadius: responsiveWidth(2),
                                            marginBottom: responsiveHeight(1),
                                        }}
                                        onPress={handleCustomJobRole}
                                    >
                                        <Text style={{
                                            color: 'white',
                                            fontSize: responsiveFontSize(1.7),
                                            fontWeight: '500',
                                            textAlign: 'center'
                                        }}>
                                            Add "{searchText}" as custom job role
                                        </Text>
                                    </TouchableOpacity>
                                )} */}

                                {/* <FlatList
                                data={filteredJobRoles}
                                renderItem={renderJobRoleItem}
                                keyExtractor={(item) => item.jobRoleId}
                                style={{
                                    maxHeight: responsiveHeight(40),
                                    borderWidth: 1,
                                    borderColor: '#e0e0e0',
                                    borderRadius: responsiveWidth(2)
                                }}
                                showsVerticalScrollIndicator={false}
                                ListEmptyComponent={
                                    <Text style={{
                                        textAlign: 'center',
                                        color: '#666',
                                        fontSize: responsiveFontSize(1.6),
                                        paddingVertical: responsiveHeight(2)
                                    }}>
                                        {jobRoles.length === 0 ?
                                            'No job roles available for this salon type' :
                                            'No job roles found'
                                        }
                                    </Text>
                                }
                            /> */}

                                {filteredJobRoles.length > 0 ? (
                                    <View
                                        style={{
                                            height: Math.min(
                                                filteredJobRoles.length * responsiveHeight(6.8), // 🔁 Adjust per-item height
                                                responsiveHeight(35) // 🔒 Maximum height cap
                                            ),
                                            borderWidth: 1,
                                            borderColor: '#e0e0e0',
                                            borderRadius: responsiveWidth(2),
                                            overflow: 'hidden',
                                        }}
                                    >
                                        <FlatList
                                            data={filteredJobRoles}
                                            renderItem={renderJobRoleItem}
                                            keyExtractor={(item) => item.jobRoleId}
                                            showsVerticalScrollIndicator={false}
                                        />
                                    </View>
                                ) : (
                                    <Text
                                        style={{
                                            textAlign: 'center',
                                            color: '#666',
                                            fontSize: responsiveFontSize(1.6),
                                            paddingVertical: responsiveHeight(2),
                                        }}
                                    >
                                        {jobRoles.length === 0
                                            ? 'No job roles available for this salon type'
                                            : 'No job roles found'}
                                    </Text>
                                )}

                                <View
                                    style={{
                                        flexDirection: 'row',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        width: '100%', backgroundColor: '#fff',
                                        marginBottom: responsiveHeight(1.2),
                                        paddingTop: 14,
                                        marginHorizontal: responsiveWidth(0.5),
                                        gap: responsiveWidth(4),
                                    }}
                                >
                                    <TouchableOpacity
                                        style={{
                                            backgroundColor: '#fff',
                                            borderRadius: 10,
                                            borderWidth: 1.5,
                                            borderColor: '#E8E7E7',
                                            flex: 1,
                                            height: responsiveHeight(6),
                                            justifyContent: 'center',
                                            alignItems: 'center',
                                            // marginRight: 6,
                                        }}
                                        // onPress={() => setIsDropdownOpen(false)}
                                        onPress={handleCancel}
                                    >
                                        <Text style={{ color: '#888282', fontWeight: '700', fontSize: 18 }}>Cancel</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={{
                                            flex: 1,
                                            height: responsiveHeight(6),
                                            borderRadius: 10,
                                            overflow: 'hidden',
                                        }}
                                        onPress={handleCustomJobRole}
                                    >
                                        <LinearGradient
                                            colors={['#273186', '#E194D3']}
                                            start={{ x: 0.1, y: 0.1 }}
                                            end={{ x: 1, y: 0.5 }}
                                            style={{
                                                borderRadius: responsiveWidth(2),
                                                height: responsiveHeight(6),
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                            }}
                                        >
                                            <Text style={{ color: '#fff', fontWeight: '700', fontSize: responsiveFontSize(2) }}>
                                                {isAdding ? 'Adding...' : 'Add'}
                                            </Text>
                                        </LinearGradient>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    </KeyboardAvoidingView>
                </View>
            </Modal>
        </View>
    );
};

export default JobRoleDropdown;
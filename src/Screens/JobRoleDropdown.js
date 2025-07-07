import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, FlatList, TextInput, Modal } from 'react-native';
import { responsiveHeight, responsiveWidth, responsiveFontSize } from 'react-native-responsive-dimensions';
import { salonJobRoles } from './SalonJobRoles';
import { getSingleSalon } from '../Store/Api';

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

    const handleJobRoleSelect = (jobRole) => {
        onJobRoleSelect(jobRole.jobRoleName);
        setIsDropdownOpen(false);
        setSearchText('');
    };

    const handleCustomJobRole = () => {
        if (searchText.trim() && !jobRoles.some(role => 
            role.jobRoleName.toLowerCase() === searchText.toLowerCase()
        )) {
            onJobRoleSelect(searchText.trim());
            setIsDropdownOpen(false);
            setSearchText('');
        }
    };

    const renderJobRoleItem = ({ item }) => (
        <TouchableOpacity
            style={{
                paddingVertical: responsiveHeight(1.5),
                paddingHorizontal: responsiveWidth(4),
                borderBottomWidth: 0.5,
                borderBottomColor: '#e0e0e0',
            }}
            onPress={() => handleJobRoleSelect(item)}
        >
            <Text style={{
                fontSize: responsiveFontSize(1.7),
                color: '#333',
                fontWeight: '400'
            }}>
                {item.jobRoleName}
            </Text>
        </TouchableOpacity>
    );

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
                      'Select job role')}
                </Text>
                <Text style={{ color: '#666', fontSize: responsiveFontSize(2) }}>
                    ▼
                </Text>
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
                animationType="fade"
                onRequestClose={() => setIsDropdownOpen(false)}
            >
                <TouchableOpacity
                    style={{
                        flex: 1,
                        backgroundColor: 'rgba(0,0,0,0.5)',
                        justifyContent: 'center',
                        alignItems: 'center'
                    }}
                    onPress={() => setIsDropdownOpen(false)}
                >
                    <View style={{
                        backgroundColor: 'white',
                        borderRadius: responsiveWidth(3),
                        width: '90%',
                        maxHeight: '70%',
                        padding: responsiveWidth(4)
                    }}
                    onStartShouldSetResponder={() => true}
                    >
                        <Text style={{
                            fontSize: responsiveFontSize(2),
                            fontWeight: '600',
                            marginBottom: responsiveHeight(2),
                            textAlign: 'center',
                            color: '#333'
                        }}>
                            Select Job Role
                            {salonDetails && salonDetails.data && (
                                <Text style={{
                                    fontSize: responsiveFontSize(1.4),
                                    fontWeight: '400',
                                    color: '#666'
                                }}>
                                    {'\n'}for {salonDetails.data.salonType || salonDetails.data.salonTypeName || 'your salon'}
                                </Text>
                            )}
                        </Text>

                        <TextInput
                            style={{
                                backgroundColor: '#f0f0f0',
                                borderRadius: responsiveWidth(2),
                                paddingHorizontal: responsiveWidth(3),
                                height: responsiveHeight(5),
                                marginBottom: responsiveHeight(2),
                                fontSize: responsiveFontSize(1.6),
                                borderWidth: 1,
                                borderColor: '#e0e0e0'
                            }}
                            placeholder="Search or enter custom job role"
                            placeholderTextColor={'grey'}
                            value={searchText}
                            onChangeText={setSearchText}
                        />

                        {searchText && !filteredJobRoles.some(role => 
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
                        )}

                        <FlatList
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
                        />

                        <TouchableOpacity
                            style={{
                                marginTop: responsiveHeight(2),
                                paddingVertical: responsiveHeight(1),
                                alignItems: 'center'
                            }}
                            onPress={() => setIsDropdownOpen(false)}
                        >
                            <Text style={{
                                color: '#666',
                                fontSize: responsiveFontSize(1.6),
                                fontWeight: '500'
                            }}>
                                Close
                            </Text>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>
        </View>
    );
};

export default JobRoleDropdown;
import axios from 'axios';
import Config from 'react-native-config';
import headers from './Headers';
// import {
//   // SIGNUP_OR_SIGNIN,
//   CREATE_SALON,
//   GET_SINGLE_VENDOR_API,
//   GET_SINGLE_PRODUCT_API,
//   GET_ALL_SALON_LIST,
//   CREATE_SERVICE,
//   CREATE_EMPLOYEE,
//   CREATE_SERVICE_CATEGORY,
//   GET_ALL_SERVICE_CATEGORY,
//   GET_ALL_EMPLOYEE_LIST,
//   GET_ALL_SERVICE_LIST,
//   CREATE_PRODUCT,
//   GET_ALL_PRODUCT,
//   CREATE_VENDOR,
//   CREATE_BRAND,
//   UPDATE_PRODUCT,
//   ERROR_API,
//   CREATE_CLIENT,
//   DELETE_SERVICE,
//   UPDATE_SERVICE,
//   UPDATE_SERVICE_CATEGORY,
//   DELETE_SERVICE_CATEGORY,
//   GET_SIGNLE_SERVICE_DATA,
//   GET_ALL_CLIENT,
//   UPDATE_CLIENT,
//   DELETE_CLIENT,
//   GET_SINLE_CLIENT,
//   GET_SINLE_EMPLOYEE,
//   DELETE_EMPLOYEE,
//   UPDATE_EMPLOYEE,
//   DELETE_PRODUCT,
//   GET_ALL_VENDOR,
//   GET_ALL_BRAND,
//   UPDATE_VENDOR,
//   UPDATE_BRAND,
//   DELETE_VENDOR,
//   DELETE_BRAND,
//   GET_ALL_CUSTOMER_DETAILS,
//   GET_CLOSING_BALANCE,
//   GET_OPENING_BALANCE,
//   CREATE_INVOICE_API,
//   GET_SINGLE_INVOICE,
//   GET_ALL_INVOICE,
//   GET_PARTICULAR_EMPLOYEE_SERVICE,
//   GET_PARTICULAR_EMPLOYEE_PRODUCT,
//   CREATE_EXPENSE,
//   GET_ALL_EXPENSES_LIST,
//   GET_SINGLE_EXPENSE,
//   GET_EMPLOYEE_SKILLS_LIST,
//   UPDATE_EXPENSE,
//   DELETE_EXPENSE,
//   CREATE_EXPENSE_CATEGORY,
//   GET_EPENSE_CATEGORY_LIST,
//   GET_SINGLE_EXPENSE_CATEGORY,
//   UPDATE_SALON,
//   GET_TOTAL_SERVICE,
//   GET_NET_PROFIT,
//   GET_TOTAL_EARNING,
//   GET_TOTAL_EXPENSE,
//   GET_PRODUCT_CATEGORY_LIST,
//   CREATE_PRODUCT_CATEGORY,
//   GET_PRODUCT_INCOME,
//   CREATE_EMPLOYEE_SKILL,
// } from '@env';
// import { OCP_APIM_SUBSCRIPTION_KEY, CONTENT_TYPE } from '@env';

// Define the API headers with subscription key

import {
// USED
  REACT_APP_API_BASE_URL,
  REACT_APP_SUBSCRIPTION_HEADER,
  REACT_APP_SUBSCRIPTION_KEY,
  REACT_APP_CONTENT_TYPE,

  // SALON API VARIABLES
  REACT_APP_SIGNUP_OR_SIGNIN,
  REACT_APP_OTP_VERIFICATION,
  REACT_APP_CREATE_SALON,
  REACT_APP_GET_ALL_SALON_LIST,
  REACT_APP_GET_SINGLE_SALON,
  REACT_APP_UPDATE_SALON,
  REACT_APP_GETSALONTYPE_AND_SERVICECATEGORY,

  // SERVICE API VARIABLES
  REACT_APP_CREATE_SERVICE,
  REACT_APP_GET_ALL_SERVICE_LIST,
  REACT_APP_CREATE_SERVICE_CATEGORY,
  REACT_APP_GET_ALL_SERVICE_CATEGORY,
  REACT_APP_DELETE_SERVICE,
  REACT_APP_UPDATE_SERVICE,
  REACT_APP_GET_SIGNLE_SERVICE,

  // EMPLOYEE API VARIABLES
  REACT_APP_CREATE_EMPLOYEE,
  REACT_APP_CREATE_EMPLOYEE_SKILL,
  REACT_APP_GET_EMPLOYEE_SKILLS_LIST,
  REACT_APP_GET_ALL_EMPLOYEE_LIST,
  REACT_APP_GET_SINLE_EMPLOYEE,
  REACT_APP_DELETE_EMPLOYEE,
  REACT_APP_UPDATE_EMPLOYEE,

  // INVENTORY MODULE API VARIALES
  REACT_APP_CREATE_PRODUCT,
  REACT_APP_GET_ALL_PRODUCT_LIST,
  REACT_APP_GET_SINGLE_PRODUCT,
  REACT_APP_CREATE_PRODUCT_CATEGORY,
  REACT_APP_UPDATE_PRODUCT,
  REACT_APP_DELETE_PRODUCT,
  REACT_APP_GET_ALL_PRODUCT,
  REACT_APP_GET_PRODUCT_CATEGORY_LIST,
  REACT_APP_CREATE_BRAND,
  REACT_APP_GET_SINGLE_PRODUCT_CATEGORY,
  REACT_APP_GET_ALL_BRAND,
  REACT_APP_GET_BARCODE,

  // CLIENT MODULE API VARIALES
  REACT_APP_CREATE_CLIENT,
  REACT_APP_GET_ALL_CLIENT,
  REACT_APP_DELETE_CLIENT,
  REACT_APP_UPDATE_CLIENT,
  REACT_APP_GET_SINGLE_CLIENT,

  // INVOICE API VARIABLES
  REACT_APP_CREATE_INVOICE,
  REACT_APP_GET_SINGLE_INVOICE,
  REACT_APP_GET_ALL_INVOICE,

  // EXPENSE API VARIABLES
  REACT_APP_CREATE_EXPENSE,
  REACT_APP_GET_ALL_EXPENSES_LIST,
  REACT_APP_GET_SINGLE_EXPENSE,
  REACT_APP_UPDATE_EXPENSE,
  REACT_APP_DELETE_EXPENSE,
  REACT_APP_CREATE_EXPENSE_CATEGORY,
  REACT_APP_GET_EPENSE_CATEGORY_LIST,
  REACT_APP_GET_SINGLE_EXPENSE_CATEGORY,
  REACT_APP_UPDATE_EXPENSE_CATEGORY,

  // DASHBOARD API VARIALES
  REACT_APP_GET_TOTAL_SERVICE,
  REACT_APP_GET_NET_PROFIT,
  REACT_APP_GET_TOTAL_EARNING,
  REACT_APP_GET_TOTAL_EXPENSE,
  REACT_APP_GET_PRODUCT_INCOME,

  // LOG-OUT API VARIABLE
  REACT_APP_LOGOUT_SESSION,

  // NON-USED
  REACT_APP_GET_SINGLE_VENDOR_API,
  GET_SINGLE_PRODUCT_API,
  CREATE_SERVICE_CATEGORY,
  REACT_APP_CREATE_VENDOR,
  REACT_APP_ERROR_API,
  UPDATE_SERVICE_CATEGORY,
  DELETE_SERVICE_CATEGORY,
  UPDATE_EMPLOYEE,
  REACT_APP_GET_ALL_VENDOR,
  REACT_APP_UPDATE_VENDOR,
  REACT_APP_UPDATE_BRAND,
  REACT_APP_DELETE_VENDOR,
  REACT_APP_DELETE_BRAND,
  REACT_APP_GET_ALL_CUSTOMER_DETAILS,
  REACT_APP_GET_CLOSING_BALANCE,
  REACT_APP_GET_OPENING_BALANCE,
  REACT_APP_GET_PARTICULAR_EMPLOYEE_SERVICE,
  REACT_APP_GET_PARTICULAR_EMPLOYEE_PRODUCT,

} from '@env';
import { BASE_URL } from '../config';
// import { OCP_APIM_SUBSCRIPTION_KEY, CONTENT_TYPE } from '@env';
// import { BASE_URL } from '../config';

// Define the API headers with subscription key


// const apiHeaders = {
//   'Content-Type': 'application/json',
//   'Ocp-Apim-Subscription-Key': '617db5eebdb54e3fba3e664c90d94890'
// };

const apiHeaders = {
  'Content-Type': REACT_APP_CONTENT_TYPE,
  // 'Ocp-Apim-Subscription-Key': REACT_APP_SUBSCRIPTION_KEY
  'Ocp-Apim-Subscription-Key': '47b3eafae3b14ccc88c615b0fc4a74db'
};

export async function createCustomerAPI(payload: { id_token: string | null }) {
  try {
    // const url = `${REACT_APP_API_BASE_URL}${REACT_APP_SIGNUP_OR_SIGNIN}`;
    // const url = 'https://scissor-track-apim-dev.azure-api.net/customer-registration/signupOrSignin'
    const url = 'https://scissor-track-apim-prod.azure-api.net/customer-registration/signupOrSignin'
    console.log('📡 Calling CreateCustomer API:', url);

    const response = await axios.post(url, payload, { headers: apiHeaders });

    let customerId =
      response.data?.customerId ?? response.data?.data?.customerId;

    if (!customerId) {
      console.warn('⚠️ Customer ID not found in API response:', response.data);
    }

    return {
      success: true,
      data: response.data,
      customerId,
    };
  } catch (error: any) {
    console.error('❌ CreateCustomer API Error:', error.response?.data || error.message);

    // Agar already customer exist karta hai (Conflict 409)
    if (error.response?.status === 409) {
      const customerId =
        error.response?.data?.data?.customerId ?? error.response?.data?.customerId;
      return {
        success: true,
        data: error.response?.data,
        customerId,
      };
    }

    throw error;
  }
}


export async function createOrganization(formData: any) {
  try {
    const CREATE_SALON_URL =
      // 'https://scissor-track-apim-dev.azure-api.net/salon-registration/createSalon';
      `${REACT_APP_API_BASE_URL}${REACT_APP_CREATE_SALON}`

    const payload = {
      customerId: formData.customerId,
      salonName: formData.salonName,
      salonType: formData.salonType || '',
      phoneNumber: formData.phoneNumber,
      countryCode: formData.countryCode,
      email: formData.email,
      address: formData.address,
      shopNumber: formData.shopNumber,
      landmark: formData.landmark,
      pincode: formData.pincode,
      city: formData.city,
      state: formData.state,
      country: formData.country,
      salonLogo: formData.salonLogo || '',
      closedDays: formData.closedDays || [],
      serviceCategories: Array.isArray(formData.serviceCategories)
        ? formData.serviceCategories
        : [],
      // businessHours: [
      //   {
      //     start: formData.businessHours?.start || '',
      //     end: formData.businessHours?.end || '',
      //   },
      // ],
      businessHours: formData.businessHours || [], // ✅ Send full array here
    };

    console.log('🚀 Ordered Payload to API:', JSON.stringify(payload, null, 2));

    const response = await axios.post(CREATE_SALON_URL, payload, {
      headers: apiHeaders
    });

    console.log('✅ Create Salon API Response', JSON.stringify(response.data, null, 2));

    if (response.data?.serviceCategories) {
      console.log('📦 Returned serviceCategories:', JSON.stringify(response.data.serviceCategories, null, 2));
    }

    if (response.data && response.status === 200) {
      return {
        success: true,
        data: response.data,
        statusCode: 200,
      };
    }

    throw new Error(response.data?.message || 'Salon creation failed');
  } catch (error: any) {
    console.error('❌ API Error:', error.response?.data || error.message);
    throw error;
  }
}

export async function sendOtpVerification(phoneNumber: string, flag: string = "salon") {
  try {
    const OTP_VERIFICATION_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_OTP_VERIFICATION}`; 
    // Make sure to define REACT_APP_OTP_VERIFICATION in your .env

    const payload = { phoneNumber, flag };

    console.log("📤 Sending OTP Verification Request:", payload);

    const response = await axios.post(OTP_VERIFICATION_URL, payload, { headers: apiHeaders });

    console.log("✅ OTP API Response:", response.data);

    if (response.status === 200 && response.data?.verificationCode) {
      return {
        success: true,
        code: response.data.verificationCode,
        data: response.data
      };
    }

    return { success: false, message: response.data?.message || "OTP send failed" };

  } catch (error: any) {
    console.error("❌ OTP Verification API Error:", error.response?.data || error.message);
    return { success: false, message: error.message || "Something went wrong" };
  }
}


export async function getAllSalonList(customerId: any) {
  try {
    const getSalonListUrl =
      `${REACT_APP_API_BASE_URL}${REACT_APP_GET_ALL_SALON_LIST}`;

    // const getSalonUrl=`${REACT_APP_API_BASE_URL}${REACT_APP_GET_ALL_SALON_LIST}`
    console.log('Fetching salons for customerId:', customerId);

    const response = await axios.get(
      getSalonListUrl,{
        params:{
          customerId
        }, 
        headers: apiHeaders
      }
    );

    if (response.data.statusCode === 404) {
      return {
        data: {
          data: [],
          statusCode: 200,
          message: "No salons found"
        }
      };
    }

    return response;
  } catch (error: any) {
    console.error('API Error:', error.response?.data || error.message);
    throw error;
  }
}


export async function updateSalon(salonData: any) {
  try {
    // const UPDATE_SALON_URL = 'https://scissor-track-apim-dev.azure-api.net/salon-registration/updateSalon';
    const UPDATE_SALON_URL=`${REACT_APP_API_BASE_URL}${REACT_APP_UPDATE_SALON}`;
    // Prepare the payload
    const payload = {
      customerId: salonData.customerId,
      salonId: salonData.salonId,
      salonName: salonData.salonName.toLowerCase(),
      salonType: salonData.salonType || '',
      salonPhoneNumber: salonData.salonPhoneNumber,
      countryCode: salonData.countryCode,
      salonEmail: salonData.salonEmail,
      salonAddress: salonData.salonAddress,
      shopNumber: salonData.shopNumber,
      landmark: salonData.landmark,
      pincode: salonData.pincode,
      city: salonData.city,
      country: salonData.country,
      state: salonData.state,
      salonStatus: salonData.salonStatus || 'active',
      salonLogo: salonData.salonLogo || null
    };

    console.log('📤 Updating Salon with payload:', payload);

    const response = await axios.post(UPDATE_SALON_URL, payload, {
      headers: apiHeaders
    });

    console.log('✅ Update Salon Response:', response.data);

    if (response.data && response.status === 200) {
      return {
        success: true,
        data: response.data,
        statusCode: 200
      };
    }

    throw new Error(response.data?.message || 'Failed to update salon');
  } catch (error: any) {
    console.error('❌ Update Salon Error:', error.response?.data || error.message);
    return {
      success: false,
      error: error.response?.data || error.message,
      statusCode: error.response?.status || 500
    };
  }
}


export async function getSingleSalon(customerId: string, salonId: string) {
  try {
    const SINGLE_SALON_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_GET_SINGLE_SALON}`;

    const response = await axios.get(SINGLE_SALON_URL, {
      params: { 
        customerId, 
        salonId 
      },
      headers: apiHeaders
    });

    return response.data;
  } catch (error: any) {
    console.error(
      '❌ Get Single Salon Error:', 
      error.response?.data || error.message
    );
    throw error;
  }
}

export async function getSalonTypeAndServiceCategory(customerId: any) {
  try {
    // const getSalonTypeAndServiceCategoryUrl =
    //   'https://scissor-track-apim-dev.azure-api.net/services/getSalonTypeAndServiceCategory';

    const getSalonTypeAndServiceCategoryUrl=`${REACT_APP_API_BASE_URL}${REACT_APP_GETSALONTYPE_AND_SERVICECATEGORY}`

    console.log('🔍 Fetching salon types for customerId:', customerId);

    const response = await axios.get(getSalonTypeAndServiceCategoryUrl,{
      params:{
        customerId
      },
      headers: apiHeaders
    });

    // console.log('✅ API Response:', response.data);

    if (!response.data) {
      throw new Error('No data received from API');
    }

    return response;
  } catch (error: any) {
    console.error('❌ Error fetching salon types:', error?.response?.data || error.message);
    throw error;
  }
}

// EMPLOYEE API FUNCTIONS

export async function createEmployee(employeeData: any) {
  try {
    console.log('Sending Employee Data:', JSON.stringify(employeeData, null, 2));
    const CREATE_EMPLOYEE_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_CREATE_EMPLOYEE}`;

    const response = await axios.post(CREATE_EMPLOYEE_URL, employeeData, {
      headers: apiHeaders // Using the common headers from your config
    });
    console.log('Api response: ', response);
    return response;
  } catch (error: any) {
    console.log('Error in createEmployee api', error.response?.data || error);
  }
}

export async function createEmployeeSkill(customerId: string, salonId: any, skillName: string) {
  try {
    const CREATE_EMPLOYEE_SKILL_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_CREATE_EMPLOYEE_SKILL}`;

    const payload = { customerId, salonId, skillName };
    console.log('🚀 Employee Skill Payload:', JSON.stringify(payload, null, 2));

    const response = await axios.post(CREATE_EMPLOYEE_SKILL_URL, payload, {
      headers: apiHeaders
    });

    return {
      success: true,
      data: response.data.data,             // ✅ Unwrapped data
      statusCode: response.data.statuscode, // ✅ Use actual statuscode from API
      message: response.data.message
    };
  } catch (error: any) {
    console.error('❌ Employee Skill API Error:', error.response?.data || error.message);

    if (error.response) {
      return {
        success: false,
        statusCode: error.response.status,
        message: error.response.data?.message || 'Failed to create employee skill',
        error: error.response.data
      };
    } else if (error.request) {
      return {
        success: false,
        message: 'No response received from server'
      };
    } else {
      return {
        success: false,
        message: error.message || 'Failed to create employee skill'
      };
    }
  }
}


export async function getAllEmployeeSkillsList(customerId: string, salonId: string) {
  try {
    const GET_EMPLOYEE_SKILLS_LIST_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_GET_EMPLOYEE_SKILLS_LIST}`;
    
    const response = await axios.get(
      `${GET_EMPLOYEE_SKILLS_LIST_URL}?customerId=${customerId}&salonId=${salonId}`,
      {
        headers: apiHeaders
      }
    );
    
    return response.data;
  } catch (error: any) {
    console.error('❌ API Error:', error.response?.data || error.message);
    throw error;
  }
}

export async function getAllEmployeeList(customerId: string, salonId: string) {
  try {
    const GET_ALL_EMPLOYEE_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_GET_ALL_EMPLOYEE_LIST}`;
    
    const response = await axios.get(
      `${GET_ALL_EMPLOYEE_URL}?customerId=${customerId}&salonId=${salonId}`,
      {
        headers: apiHeaders
      }
    );

    return response.data;
  } catch (error: any) {
    console.error('❌ Get All Employee List Error:', error.response?.data || error.message);
    throw error;
  }
}

export async function UpdateEmployee(EmployeeData: any) {
  try {
    const UPDATE_EMPLOYEE_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_UPDATE_EMPLOYEE}`;
    const response = await axios.post(UPDATE_EMPLOYEE_URL, EmployeeData, {
      headers: apiHeaders
    }
    );
    console.log('Employee updated successfully:', response.data);
    return response;
  } catch (err: any) {
    if (err.response) {
      console.log('Server responded with:', err.response.data);
    } else if (err.request) {
      console.log('No response received:', err.request);
    } else {
      console.log('Error setting up request:', err.message);
    }
    throw err;
  }
}

export async function getSingleEmployee(
  customerId: string,
  salonId: string,
  employeeId: string,
  filterDate: string,
) {
  try {
    const GET_SINGLE_EMPLOYEE_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_GET_SINLE_EMPLOYEE}`;
    
    const params = new URLSearchParams({
      customerId,
      salonId,
      employeeId,
      filterDate
    }).toString();

    const response = await axios.get(
      `${GET_SINGLE_EMPLOYEE_URL}?${params}`,
      { headers: apiHeaders }
    );
    
    return response.data;
  } catch (error: any) {
    console.error('❌ API Error:', error.response?.data || error.message);
    throw error; // Instead of returning the error, throw it for proper error handling upstream
  }
}


export async function deleteEmployee(formData: any) {
  try {
    // Check for required fields
    if (!formData.customerId || !formData.salonId || !formData.employeeId) {
      throw new Error('Missing required fields for employee deletion');
    }

    const DELETE_EMPLOYEE_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_DELETE_EMPLOYEE}`;

    // Ensure the payload matches the required format
    const payload = {
      customerId: formData.customerId,
      salonId: formData.salonId,
      employeeId: formData.employeeId,
      user: {}, // Assuming this is required by the backend
      employeeStatus: 'delete' // Assuming this is the required status
    };

    console.log('🗑️ Deleting employee with payload:', JSON.stringify(payload, null, 2));

    const response = await axios.post(DELETE_EMPLOYEE_URL, payload, {
      headers: apiHeaders
    });

    console.log('✅ Employee deleted successfully:', response.data);
    return response.data;
    
  } catch (error: any) {
    console.error('❌ Delete Employee Error:', error.response?.data || error.message);
    throw error;
  }
}

// SERVICE API FUNCTIONS

export async function createService(serviceFormData: any) {
  try {
    const CREATE_SERVICE_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_CREATE_SERVICE}`;

    console.log(
      'createService Sending Data to API:',
      JSON.stringify(serviceFormData, null, 2),
    );

    const response = await axios.post(CREATE_SERVICE_URL, serviceFormData, {
      headers: apiHeaders
    });

    console.log('createService API Response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error(
      'createService API Error:',
      error.response?.data || error.message,
    );
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to create service',
    };
  }
}

export async function getAllServiceList(customerId: any, salonId: any) {
  try {
    const GET_ALL_SERVICE_LIST = `${REACT_APP_API_BASE_URL}${REACT_APP_GET_ALL_SERVICE_LIST}`;
    const response = await axios.get(
      `${GET_ALL_SERVICE_LIST}?customerId=${customerId}&salonId=${salonId}`,
      {
        headers: apiHeaders
      }
    );
    return response.data;
  } catch (error: any) {
    return error;
  }
}

export async function createCategoryService(
  customerId: string,
  salonId: any,
  data: { serviceCategoryName: string }
) {
  try {
    const CREATE_CATEGORY_SERVICE = `${REACT_APP_API_BASE_URL}${REACT_APP_CREATE_SERVICE_CATEGORY}`;

    const payload = {
      customerId,
      salonId,
      serviceCategoryName: data.serviceCategoryName,
    };

    console.log('🔵 Request Payload:', JSON.stringify(payload, null, 2));

    const response = await axios.post(CREATE_CATEGORY_SERVICE, payload, {
      headers: apiHeaders // Using the predefined headers from your Api.tsx
    });

    console.log('✅ createCategoryService Response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('❌ Error in createCategoryService:', error.response?.data || error.message);
    return error;
  }
}

export async function getAllServiceCategory(
  customerId: string,
  salonId: any
) {
  try {
    const GET_ALL_SERVICE_CATEGORY_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_GET_ALL_SERVICE_CATEGORY}`;

    const response = await axios.get(GET_ALL_SERVICE_CATEGORY_URL, {
      params: { 
        customerId, 
        salonId 
      },
      headers: apiHeaders
    });

    // console.log('✅ Service Categories Response:', JSON.stringify(response.data, null, 2));

    if (!response.data || response.data.length === 0) {
      console.warn('⚠️ No service categories found');
      return []; // Return empty array instead of undefined
    }

    return response.data;
  } catch (error: any) {
    console.error('❌ Failed to fetch service categories:', error.response?.data || error.message);
    throw new Error(error.response?.data?.message || 'Failed to fetch service categories');
  }
}

export async function deleteService(serviceData: any) {
  try {
    const DELETE_SERVICE_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_DELETE_SERVICE}`;
    
    const response = await axios.post(DELETE_SERVICE_URL, serviceData, {
      headers: apiHeaders
    });

    console.log('🚀 Service Deleted Successfully:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('❌ Delete Service Error:', error.response?.data || error.message);
    throw error; // Re-throw the error for handling in the calling component
  }
}

// export async function updateService(updateServiceData: any) {
//   try {
//     const UPDATE_SERVICE_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_UPDATE_SERVICE}`;

//     // Construct the payload properly
//     const payload = {
//       customerId: updateServiceData.customerId,
//       salonId: updateServiceData.salonId,
//       serviceId: updateServiceData.serviceId,
//       serviceName: updateServiceData.serviceName,
//       serviceCategoryId: updateServiceData.serviceCategoryId,
//       serviceProviderEmployees: updateServiceData.serviceProviderEmployees || [],
//       serviceAmount: updateServiceData.serviceAmount,
//       serviceProviderEmployeesToRemove: updateServiceData.serviceProviderEmployeesToRemove || [],
//       serviceAmountId: updateServiceData.serviceAmountId,
//       avgProcessingTime: updateServiceData.avgProcessingTime,
//       repetitionInterval: updateServiceData.repetitionInterval,
//       employeeCommission: updateServiceData.employeeCommission
//     };

//     console.log('🚀 Update Service Payload:', JSON.stringify(payload, null, 2));

//     const response = await axios.post(UPDATE_SERVICE_URL, payload, {
//       headers: apiHeaders
//     });

//     console.log('✅ Update Service Response:', {
//       status: response.status,
//       data: response.data
//     });

//     return {
//       success: true,
//       data: response.data,
//       status: response.status
//     };
    
//   } catch (error: any) {
//     console.error('❌ Update Service Error:', {
//       message: error.message,
//       response: error.response?.data,
//       status: error.response?.status
//     });

//     throw { // Throw the error instead of returning it
//       success: false,
//       error: error.response?.data || error.message,
//       status: error.response?.status || 500
//     };
//   }
// }

export async function updateService(updateServiceData: any) {
  try {
    const UPDATE_SERVICE_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_UPDATE_SERVICE}`;

    // Construct the payload properly
    // const payload = {
    //   customerId: updateServiceData.customerId,
    //   salonId: updateServiceData.salonId,
    //   serviceId: updateServiceData.serviceId,
    //   serviceName: updateServiceData.serviceName,
    //   serviceCategoryId: updateServiceData.serviceCategoryId,
    //   serviceProviderEmployees: updateServiceData.serviceProviderEmployees || [],
    //   serviceAmount: updateServiceData.serviceAmount,
    //   serviceProviderEmployeesToRemove: updateServiceData.serviceProviderEmployeesToRemove || [],
    //   serviceAmountId: updateServiceData.serviceAmountId,
    //   avgProcessingTime: updateServiceData.avgProcessingTime,
    //   repetitionInterval: updateServiceData.repetitionInterval,
    //   employeeCommission: updateServiceData.employeeCommission,
    //   defaultServiceCommission: updateServiceData.defaultServiceCommission // Add this line
    // };

    const payload = {
      customerId: updateServiceData.customerId,
      salonId: updateServiceData.salonId,
      serviceId: updateServiceData.serviceId,
      serviceName: updateServiceData.serviceName,
      serviceCategoryId: updateServiceData.serviceCategoryId,
      serviceProviderEmployees: updateServiceData.serviceProviderEmployees || [],
      serviceAmount: updateServiceData.serviceAmount,
      serviceProviderEmployeesToRemove: updateServiceData.serviceProviderEmployeesToRemove || [],
      serviceAmountId: updateServiceData.serviceAmountId,
      avgProcessingTime: updateServiceData.avgProcessingTime,
    
      // ✅ FIX: use correct names from handleUpdateService
      repetitionIntervalDays: updateServiceData.repetitionIntervalDays,
      repetitionCount: updateServiceData.repetitionCount,
    
      employeeCommission: updateServiceData.employeeCommission,
      defaultServiceCommission: updateServiceData.defaultServiceCommission
    };
    

    console.log('🚀 Update Service Payload:', JSON.stringify(payload, null, 2));

    const response = await axios.post(UPDATE_SERVICE_URL, payload, {
      headers: apiHeaders
    });

    console.log('✅ Update Service Response:', {
      status: response.status,
      data: response.data
    });

    return {
      success: true,
      data: response.data,
      status: response.status
    };
    
  } catch (error: any) {
    console.error('❌ Update Service Error:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status
    });

    throw {
      success: false,
      error: error.response?.data || error.message,
      status: error.response?.status || 500
    };
  }
}

export async function getSingleServiceData(
  customerId: any,
  salonId: any,
  serviceId: any,
) {
  try {
    const GET_SINGLE_SERVICE_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_GET_SIGNLE_SERVICE}`;
    
    console.log('Fetching service data:', { customerId, salonId, serviceId });

    const response = await axios.get(
      `${GET_SINGLE_SERVICE_URL}?customerId=${customerId}&salonId=${salonId}&serviceId=${serviceId}`,
      {
        headers: apiHeaders
      }
    );

    console.log('Single Service API Response:', JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error: any) {
    console.error('❌ Full API Error:', error);
    if (error.response) {
      console.error('❌ Response Data:', error.response.data);
      console.error('❌ Response Status:', error.response.status);
      console.error('❌ Response Headers:', error.response.headers);
    }
    throw new Error(error.response?.data?.message || error.message || 'Failed to fetch service data');
  }
}

// INVENTORY API FUNCTIONS

export async function createProduct(productData: any) {
  const maxRetries = 3;
  const retryDelay = 1000; // 1 second delay between retries
  try {
    const CREATE_INVENTORY_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_CREATE_PRODUCT}`;
    
    const response = await axios.post(CREATE_INVENTORY_URL, productData, {
      headers: apiHeaders
    });
    
    // console.log('Product created successfully:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('Error creating product:', error?.response?.data || error.message);
    throw error;
  }
}

export async function getAllProducts(customerId: any, salonId: any, productCategoryId?: string) {
  try {
    const GET_INVENTORY_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_GET_ALL_PRODUCT_LIST}`;
    
    // Construct query parameters
    const params = new URLSearchParams();
    params.append('customerId', customerId);
    params.append('salonId', salonId);
    if (productCategoryId) {
      params.append('productCategoryId', productCategoryId);
    }

    const response = await axios.get(
      `${GET_INVENTORY_URL}?${params.toString()}`,
      { headers: apiHeaders }
    );

    // console.log('✅ Products fetched successfully:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching products:', error?.response?.data || error.message);
    throw error;
  }
}

export async function getSingleProduct(customerId: string, salonId: string, productId: string) {
  try {
    const SINGLE_PRODUCT_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_GET_SINGLE_PRODUCT}`;
    
    const response = await axios.get(
      `${SINGLE_PRODUCT_URL}?customerId=${customerId}&salonId=${salonId}&productId=${productId}`,
      { headers: apiHeaders }
    );

    // console.log('Single product fetched successfully:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching single product:', error?.response?.data || error.message);
    throw error;
  }
}

export async function getBarcodeForProduct(customerId: string, salonId: string, productId: string) {
  try {
    const BARCODE_PRODUCT_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_GET_BARCODE}`;
    
    const response = await axios.get(
      `${BARCODE_PRODUCT_URL}?customerId=${customerId}&salonId=${salonId}&productId=${productId}`,
      { headers: apiHeaders }
    );
    // console.log('Barcode Resp: ', response);

    // console.log('Single product fetched successfully:', response.data);
    return response.data;
  } catch (error: any) {
    // console.error('Error fetching single product:', error?.response?.data || error.message);
    throw error;
  }
}

export async function createProductCategory(data: {
  customerId: string,
  salonId: string,
  productCategoryName: string
}) {
  try {
    const CREATE_PRODUCT_CATEGORY_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_CREATE_PRODUCT_CATEGORY}`;

    const payload = {
      customerId: data.customerId,
      salonId: data.salonId,
      productCategoryName: data.productCategoryName,
      productCategoryStatus: "active",
      user: {
        userId: "9876",
        role: "owner"
      }
    };

    console.log('📤 Creating Product Category with payload:', payload);

    const response = await axios.post(CREATE_PRODUCT_CATEGORY_URL, payload, {
      headers: apiHeaders
    });

    console.log('✅ Product Category created successfully:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('❌ Error creating product category:', error?.response?.data || error.message);
    throw error;
  }
}

export async function updateProduct(data: {
  customerId: string;
  salonId: string;
  inventoryId: string;
  productId: string;
  productName: string;
  brandId: string;
  sku: string;
  price: number;
  stockDetails: {
    currentStock: number;
    minimumStock: number;
  };
  productCategoryId: string;
  user: {
    userId: string;
    userName: string;
    userEmail: string;
  };
}) {
  try {
    const UPDATE_PRODUCT_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_UPDATE_PRODUCT}`;

    console.log('📤 Updating product with data:', JSON.stringify(data, null, 2));

    const response = await axios.post(UPDATE_PRODUCT_URL, data, {
      headers: apiHeaders
    });

    console.log('✅ Product updated successfully:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('❌ Error updating product:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
      console.error('Headers:', error.response.headers);
    } else {
      console.error('Message:', error.message);
    }
    throw error;
  }
}

export async function deleteProduct(data: {
  customerId: string;
  salonId: string;
  inventoryId: string;
  productId: string;
  productStatus: string;
}) {
  try {
    const DELETE_PRODUCT_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_DELETE_PRODUCT}`;

    console.log('📤 Deleting product with data:', data);

    const response = await axios.post(DELETE_PRODUCT_URL, data, {
      headers: apiHeaders
    });

    console.log('✅ Product deleted successfully:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('❌ Error deleting product:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status
    });
    throw error;
  }
}

export async function getProductCategoryList(customerId: string, salonId: string) {
  try {
    const GET_PRODUCT_CATEGORY_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_GET_PRODUCT_CATEGORY_LIST}`;
    
    const response = await axios.get(
      `${GET_PRODUCT_CATEGORY_URL}?customerId=${customerId}&salonId=${salonId}`,
      { headers: apiHeaders }
    );

    // console.log('✅ Product categories fetched successfully:', response.data);
    return response.data;
  } catch (error: any) {
    console.error(
      '❌ Error fetching product categories:', 
      error.response?.data || error.message
    );
    console.error('❌ Full error object:', error);
    throw error;
  }
}

export async function createBrand(vendorData: any) {
  try {
    const CREATE_BRAND_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_CREATE_BRAND}`;
    
    console.log('🚀 Sending brand data:', JSON.stringify(vendorData, null, 2));
    
    const response = await axios.post(CREATE_BRAND_URL, vendorData, {
      headers: apiHeaders
    });
    
    console.log('✅ Brand created successfully:', response.data);
    return response.data;
    
  } catch (error: any) {
    console.error('❌ Brand creation failed:', {
      error: error.message,
      response: error.response?.data,
      status: error.response?.status,
      headers: error.response?.headers
    });
    throw error; // Re-throw the error so calling code can handle it
  }
}

export async function getAllBrand(customerId: string, salonId: string) {
  try {
    const GET_ALL_BRAND_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_GET_ALL_BRAND}`;
    
    const response = await axios.get(
      `${GET_ALL_BRAND_URL}?customerId=${customerId}&salonId=${salonId}`,
      {
        headers: apiHeaders
      }
    );
    
    // console.log('Brands fetched successfully:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching brands:', error?.response?.data || error.message);
    throw error;
  }
}

// CLIENT API FUNCTIONS

export async function createClient(clientData: any) {
  try {
    const CREATE_CLIENT_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_CREATE_CLIENT}`;

    const response = await axios.post(CREATE_CLIENT_URL, clientData, {
      headers: apiHeaders
    });

    console.log('✅ Client created successfully:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('❌ Client creation error:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status
    });
    
    if (error.response) {
      console.error('❌ Server responded with:', error.response.data);
    } else if (error.request) {
      console.error('❌ No response received:', error.request);
    } else {
      console.error('❌ Request setup error:', error.message);
    }
    
    throw error;
  }
}

export async function getAllClientList(
  customerId: string,
  idSalon: string,
  clientId?: string
) {
  try {
    const GET_ALL_CLIENT_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_GET_ALL_CLIENT}`;
    
    // Build query parameters
    const params = new URLSearchParams();
    params.append('customerId', customerId);
    params.append('salonId', idSalon);
    if (clientId) params.append('clientId', clientId);

    const response = await axios.get(`${GET_ALL_CLIENT_URL}?${params.toString()}`, {
      headers: apiHeaders
    });

    // console.log('✅ Client list fetched successfully:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('❌ Client list fetch error:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status
    });
    throw error;
  }
}

export async function deleteClient(formData: any) {
  try {
    const DELETE_CLIENT_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_DELETE_CLIENT}`;

    const response = await axios.post(DELETE_CLIENT_URL, formData, {
      headers: apiHeaders
    });

    return response.data;
  } catch (error: any) {
    console.error('❌ Delete Client Error:', error.response?.data || error.message);
    throw error;
  }
}

export async function updateClient(formData: any) {
  try {
    const UPDATE_CLIENT_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_UPDATE_CLIENT}`;
    const response = await axios.post(UPDATE_CLIENT_URL, formData, {
      headers: apiHeaders
    });

    return response;
  } catch (error: any) {
    console.log('error', error);
    return error;
  }
}

// export async function getSingleClient(
//   customerId: any,
//   salonId: any,
//   clientId: any,
//   filterDate?: any
// ) {
//   try {
//     const GET_SINGLE_CLIENT_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_GET_SINGLE_CLIENT}`;
//     let url = `${GET_SINGLE_CLIENT_URL}?customerId=${customerId}&salonId=${salonId}&clientId=${clientId}`;

//     if (filterDate) {
//       url += `&filterDate=${filterDate}`;
//     }

//     console.log('Request URL:', url); // Log the request URL
    
//     const response = await axios.get(url, {
//       headers: apiHeaders
//     });

//     console.log('Single Client Data:', response.data);
//     return response.data;
//   } catch (error: any) {
//     console.error('Error in getSingleClient:', {
//       config: error.config,
//       response: error.response?.data,
//       status: error.response?.status,
//       headers: error.response?.headers,
//     });
    
//     if (error.response) {
//       console.log('Server responded with:', error.response.data);
//       // Throw a more descriptive error
//       throw new Error(`Server error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
//     } else if (error.request) {
//       console.log('No response received:', error.request);
//       throw new Error('No response received from server');
//     } else {
//       console.log('Error setting up request:', error.message);
//       throw error;
//     }
//   }
// }

// EXPENSE API FUNCTIONS

// export async function getAllExpensesList(
//   customerId: any,
//   salonId: any,
//   filterDate: string
// ) {
//   try {
//     const GET_ALL_EXPENSES_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_GET_ALL_EXPENSES_LIST}`;
//     const response = await axios.get(
//       `${GET_ALL_EXPENSES_URL}?customerId=${customerId}&salonId=${salonId}&filterDate=${filterDate}`,
//       {
//         headers: apiHeaders
//       }
//     );
    
//     console.log('Expense list fetched successfully:', JSON.stringify(response.data, null, 2));
    
//     // Handle 404 case where data is not found
//     if (response.data.statusCode === 404) {
//       return { expenses: [], summary: response.data.data?.summary || {} };
//     }
    
//     // Return the expenses array and summary from the response
//     return {
//       expenses: response.data.data?.expenses || [],
//       summary: response.data.data?.summary || {}
//     };
//   } catch (error: any) {
//     console.error('Error fetching expenses:', error);
//     // Return empty arrays in case of error
//     return { expenses: [], summary: {} };
//   }
// }

export async function getSingleClient(
  customerId: any,
  salonId: any,
  clientId: any,
  filterDate?: string
) {
  try {
    const GET_SINGLE_CLIENT_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_GET_SINGLE_CLIENT}`;
    
    let url = `${GET_SINGLE_CLIENT_URL}?clientId=${clientId}&customerId=${customerId}&salonId=${salonId}`;

    if (filterDate) {
      url += `&filterDate=${encodeURIComponent(filterDate)}`;
    }

    console.log('Request URL:', url);
    
    const response = await axios.get(url, { headers: apiHeaders });

    console.log('Single Client Data:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('Error in getSingleClient:', {
      config: error.config,
      response: error.response?.data,
      status: error.response?.status,
      headers: error.response?.headers,
    });
    
    if (error.response) {
      throw new Error(`Server error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
    } else if (error.request) {
      throw new Error('No response received from server');
    } else {
      throw error;
    }
  }
}


export async function getAllExpensesList(
  customerId: string,
  salonId: string,
  filterDate: string
) {
  try {
    const GET_ALL_EXPENSES_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_GET_ALL_EXPENSES_LIST}`;
    const response = await axios.get(
      `${GET_ALL_EXPENSES_URL}?customerId=${customerId}&salonId=${salonId}&filterDate=${filterDate}`,
      {
        headers: apiHeaders
      }
    );
    
    // console.log('Expense list fetched successfully:', JSON.stringify(response.data, null, 2));
    
    // Handle 404 case where data is not found
    if (response.data.statusCode === 404) {
      return { expenses: [], summary: response.data.data?.summary || {} };
    }
    
    // Return the expenses array and summary from the response
    return {
      expenses: response.data.data?.expenses || [],
      summary: response.data.data?.summary || {}
    };
  } catch (error: any) {
    console.error('Error fetching expenses:', error);
    // Return empty arrays in case of error
    return { expenses: [], summary: {} };
  }
}

export async function CreateExpenses(expenseData: any) {
  try {
    const CREATE_EXPENSE_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_CREATE_EXPENSE}`;
    const response = await axios.post(
      CREATE_EXPENSE_URL,
      {
        ...expenseData,
        expenseCategoryId: expenseData.categoryId,
        expenseCategoryName: expenseData.categoryName,
      },
      { headers: apiHeaders }
    );
    console.log('Expense created successfully:', response.data);
    return response;
  } catch (err: any) {
    if (err.response) {
      console.log('Server responded with:', err.response.data);
    } else if (err.request) {
      console.log('No response received:', err.request);
    } else {
      console.log('Error setting up request:', err.message);
    }
    throw err;
  }
}

export async function getSingleExpense(
  customerId: any,
  salonId: any,
  expenseId: any,
  expenseCreatedDate: any,
) {
  try {
    const GET_SINGLE_EXPENSE_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_GET_SINGLE_EXPENSE}`;
    console.log('Fetching Expense:', { customerId, salonId, expenseId, expenseCreatedDate });
    // Validate required parameters
    if (!customerId || !salonId || !expenseId || !expenseCreatedDate) {
      throw new Error('Missing required parameters');
    }

    const response = await axios.get(GET_SINGLE_EXPENSE_URL, {
      params: {
        customerId,
        salonId,
        expenseId,
        expenseCreatedDate,
      },
      headers: apiHeaders
    });
    // console.log('Single expense fetched successfully:', response.data);
    return response.data;
  } catch (error: any) {
    if (error.response) {
      console.log('Server responded with:', error.response.data);
    } else if (error.request) {
      console.log('No response received:', error.request);
    } else {
      console.log('Error setting up request:', error.message);
    }
    throw error;
  }
}

export async function UpdateExpense(ExpenseData: any) {
  try {
    const UPDATE_EXPENSE_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_UPDATE_EXPENSE}`;
    const response = await axios.post(UPDATE_EXPENSE_URL, ExpenseData, {
      headers: apiHeaders
    }
    );
    console.log('Expense updated successfully:', response.data);
    return response;
  } catch (err: any) {
    if (err.response) {
      console.log('Server responded with:', err.response.data);
    } else if (err.request) {
      console.log('No response received:', err.request);
    } else {
      console.log('Error setting up request:', err.message);
    }
    throw err;
  }
}

export async function DeleteExpense(deleteData: any, salonId: any, expenseId: any, expenseCreatedDate: any) {
  try {
    const DELETE_EXPENSE_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_DELETE_EXPENSE}`;

    // Ensure we're sending the correct payload with expenseStatus
    const payload = {
      ...deleteData,
      expenseStatus: 'delete',  // Add this field to mark it for deletion
    };

    console.log('Delete Expense Payload:', payload);

    const response = await axios.post(DELETE_EXPENSE_URL, payload, {
      headers: apiHeaders
    });

    if (response.status === 200) {
      console.log('Delete Expense Success:', response.data);
      return response;
    } else {
      throw new Error('Delete operation failed');
    }
  } catch (error: any) {
    console.error('Delete Expense Error:', error?.response?.data || error.message);
    throw error;
  }
}


export async function createExpenseCategory(categoryData: any) {
  try {
    const CREATE_EXPENSE_CATEGORY_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_CREATE_EXPENSE_CATEGORY}`;

    // Format the request payload to match API expectations exactly
    const payload = {
      customerId: categoryData.customerId,
      salonId: categoryData.salonId,
      expenseCategoryName: categoryData.expenseCategoryName, // Changed from categoryName to expenseCategoryName
      expenseCategoryStatus: 'active'  // Changed from categoryStatus to expenseCategoryStatus
    };

    console.log('Creating expense category:', payload);

    console.log('Sending category creation request:', payload);

    const response = await axios.post(CREATE_EXPENSE_CATEGORY_URL, payload, {
      headers: apiHeaders
    });
    console.log('Expense category created successfully:', response.data);
    return response;
  } catch (error: any) {
    if (error.response) {
      console.error('Server Error Details:', {
        status: error.response.status,
        data: error.response.data,
        message: error.response.statusText
      });
    }
    throw error;
  }
}

export async function getExpenseCategories(customerId: string, salonId: any) {
  try {
    const GET_EXPENSE_CATEGORIES_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_GET_EPENSE_CATEGORY_LIST}`;
    const response = await axios.get(GET_EXPENSE_CATEGORIES_URL, {
      params: {
        customerId,
        salonId
      },
      headers: apiHeaders
    });

    console.log('Expense categories fetched successfully:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching expense categories:', error?.response?.data || error.message);
    throw error;
  }
}

export async function UpdateExpenseCategory(CategoryData: any) {
  try {
    const UPDATE_EXPENSE_CATEGORY_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_UPDATE_EXPENSE_CATEGORY}`;
    const response = await axios.post(UPDATE_EXPENSE_CATEGORY_URL, CategoryData, {
      headers: apiHeaders
    }
    );
    console.log('Expense category updated successfully:', response.data);
    return response;
  } catch (err: any) {
    if (err.response) {
      console.log('Server responded with:', err.response.data);
    } else if (err.request) {
      console.log('No response received:', err.request);
    } else {
      console.log('Error setting up request:', err.message);
    }
    throw err;
  }
}

export const getSingleExpenseCategory = async (
  customerId: any,
  salonId: any,
  categoryId: any
) => {
  try {
    const GET_SINGLE_EXPENSE_CATEGORY_URL = 
      `${REACT_APP_API_BASE_URL}${REACT_APP_GET_SINGLE_EXPENSE_CATEGORY}`;

    const response = await axios.get(GET_SINGLE_EXPENSE_CATEGORY_URL, {
      params: {
        customerId,
        salonId,
        categoryId
      },
      headers: apiHeaders
    });
    
    return response.data;
  } catch (error) {
    console.error('Error fetching single expense category:', error);
    throw error;
  }
};


// Invoice API functions

export async function createInvoice(invoiceData: any) {
  try {
    const CREATE_INVOICE_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_CREATE_INVOICE}`;

    // Log the exact request payload
    console.log('Creating invoice with API payload:', {
      url: CREATE_INVOICE_URL,
      invoiceDate: invoiceData.invoiceDate,
      invoiceMetaDate: invoiceData.invoiceMetaDate,
      fullPayload: invoiceData
    });

    const response = await axios.post(CREATE_INVOICE_URL, invoiceData, {
      headers: apiHeaders
    });

    // Log the API response
    console.log('Invoice API Response:', {
      status: response.status,
      statusText: response.statusText,
      data: response.data
    });

    return response;
  } catch (error: any) {
    console.error('Error creating invoice:', {
      message: error?.message,
      response: error?.response?.data,
      request: error?.config?.data
    });
    throw error;
  }
}

export async function getSingleInvoice(
  customerId: any,
  // salonId: any,
  idSalon: any,
  invoiceId: any,
  invoiceDate: any,
) {
  try {
    const GET_SINGLE_INVOICE_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_GET_SINGLE_INVOICE}`;
    
    const response = await axios.get(
      `${GET_SINGLE_INVOICE_URL}?customerId=${customerId}&salonId=${idSalon}&invoiceDate=${invoiceDate}&invoiceId=${invoiceId}`,
      {
        headers: apiHeaders
      }
    );

    console.log('✅ Single invoice fetched successfully:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching single invoice:', error?.response?.data || error.message);
    throw error;
  }
}

export async function getAllInvoice(
  customerId: any,
  idSalon: any,
  formattedDate: any,
) {
  try {
    const GET_ALL_INVOICE_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_GET_ALL_INVOICE}`;
    
    const response = await axios.get(
      `${GET_ALL_INVOICE_URL}?customerId=${customerId}&salonId=${idSalon}&invoiceDate=${formattedDate}`,
      {
        headers: apiHeaders
      }
    );

    return response.data;
  } catch (error: any) {
    console.error('Error fetching invoices:', error?.response?.data || error.message);
    throw error;
  }
}

// Dashboard API functions

export async function getTotalService(customerId: string, salonId: string, invoiceDate: string, expDate: string) {
  try {
    const GET_TOTAL_SERVICE_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_GET_TOTAL_SERVICE}`;
    const response = await axios.get(GET_TOTAL_SERVICE_URL, {
      params: { customerId, salonId, invoiceDate, expDate },
      headers: apiHeaders
    });

    // console.log('✅ Total Service Response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('❌ Error fetching total service:', error?.response?.data || error.message);
    throw error;
  }
}

export async function getNetProfit(customerId: string, salonId: string, invoiceDate: string, expDate: string) {
  try {
    const GET_NET_PROFIT_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_GET_NET_PROFIT}`;
    const response = await axios.get(GET_NET_PROFIT_URL, {
      params: { customerId, salonId, invoiceDate, expDate },
      headers: apiHeaders
    });

    // console.log('✅ Net Profit Response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('❌ Error fetching net profit:', error?.response?.data || error.message);
    throw error;
  }
}

export async function getTotalEarning(customerId: string, salonId: string, invoiceDate: string) {
  try {
    const GET_TOTAL_EARNING_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_GET_TOTAL_EARNING}`;
    const response = await axios.get(GET_TOTAL_EARNING_URL, {
      params: { customerId, salonId, invoiceDate },
      headers: apiHeaders
    });

    // console.log('✅ Total Earning Response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('❌ Error fetching total earning:', error?.response?.data || error.message);
    throw error;
  }
}

export async function getTotalExpense(customerId: string, salonId: string, expDate: string) {
  try {
    const GET_TOTAL_EXPENSE_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_GET_TOTAL_EXPENSE}`;
    const response = await axios.get(GET_TOTAL_EXPENSE_URL, {
      // params: { customerId, salonId, invoiceDate, expDate },
      params: { customerId, salonId, expDate },
      headers: apiHeaders
    });

    // console.log('✅ Total Expense Response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('❌ Error fetching total expense:', error?.response?.data || error.message);
    throw error;
  }
}

export async function getProductIncome(customerId: string, salonId: string, invoiceDate: string) {
  try {
    const GET_PRODUCT_INCOME_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_GET_PRODUCT_INCOME}`;
    const response = await axios.get(GET_PRODUCT_INCOME_URL, {
      params: { customerId, salonId, invoiceDate },
      headers: apiHeaders
    });
    return {
      data: response.data.data?.productIncome || 0,
      statuscode: response.data.statuscode,
      message: response.data.message
    };
  } catch (error: any) {
    console.error('❌ Error fetching product income:', error?.response?.data || error.message);
    throw error;
  }
}

// LOGOUT SESSION API FUNCTION

export async function logoutSession(customerId: string, salonId?: string) {
  try {
    const LOGOUT_SESSION_URL = `${REACT_APP_API_BASE_URL}${REACT_APP_LOGOUT_SESSION}`;

    const payload = {
      action: 'clearSession',
      customerId,
      ...(salonId && { salonId }),
    };

    console.log('📤 Logging out session with payload:', payload);

    const response = await axios.post(LOGOUT_SESSION_URL, payload, {
      headers: apiHeaders
    });

    console.log('✅ Logout session successful:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('❌ Error logging out session:', error?.response?.data || error.message);
    throw error;
  }
}



// Unused

export async function createServiceCategory(categoryData: any) {
  console.log('📤 Creating Service Category...', categoryData);

  try {
    const response = await axios.post(CREATE_SERVICE_CATEGORY, categoryData, {
      headers: {
        'Content-Type': 'application/json',
        'Ocp-Apim-Subscription-Key': '617db5eebdb54e3fba3e664c90d94890',
        // Authorization: `Bearer your-auth-token`, // Replace with actual token if required
      },
    });

    console.log('✅ Category Created:', response.data);
    return response.data; // Ensure only data is returned
  } catch (error: any) {
    console.error(
      '❌ Error creating service category:',
      error?.response?.data || error.message,
    );
    console.error('📄 Full Error Details:', error.toJSON());

    return {
      success: false,
      error: error.response?.data?.message || 'Server error',
    };
  }
}


export async function createVendor(vendorData: any) {
  try {
    const response = await axios.post(CREATE_VENDOR, vendorData, {
      headers: {
        'Content-Type': 'application/json',
        'Ocp-Apim-Subscription-Key': '617db5eebdb54e3fba3e664c90d94890'
      }
    });
    return response;
  } catch (error: any) {
    console.log('error', error);
  }
}



export async function createDailyService(dailyData: any) {
  try {
    const response = await axios.post(
      'https://scissor-track-apim-dev.azure-api.net/st-quickSale-fnp/dailyService',
      dailyData,
      {
        headers: {
          'Content-Type': 'application/json',
          'Ocp-Apim-Subscription-Key': '617db5eebdb54e3fba3e664c90d94890'
        }
      },
    );
    return response;
  } catch (error: any) {
    console.log('error', error);
  }
}

export async function createDailyProduct(productData: any) {
  try {
    const response = await axios.post(
      'https://scissor-track-apim-dev.azure-api.net/st-quickSale-fnp/quickProductSale',
      productData,
      {
        headers: {
          'Content-Type': 'application/json',
          'Ocp-Apim-Subscription-Key': '617db5eebdb54e3fba3e664c90d94890'
        }
      },
    );
    return response;
  } catch (error: any) {
    console.log('error', error);
  }
}


export async function updateServiceCategory(formData: any) {
  try {
    const response = await axios.post(UPDATE_SERVICE_CATEGORY, formData, {
      headers: {
        'Content-Type': 'application/json',
        'Ocp-Apim-Subscription-Key': '617db5eebdb54e3fba3e664c90d94890'
      }
    });

    return response;
  } catch (error: any) {
    console.log('error', error);
    return error;
  }
}

export async function deleteServiceCategory(formData: any) {
  try {
    const response = await axios.post(DELETE_SERVICE_CATEGORY, formData, {
      headers: {
        'Content-Type': 'application/json',
        'Ocp-Apim-Subscription-Key': '617db5eebdb54e3fba3e664c90d94890'
      }
    });

    return response;
  } catch (error: any) {
    console.log('error', error);
    return error;
  }
}

export async function getAllVendor(customerId: any, salonId: any) {
  try {
    const response = await axios.get(
      `${GET_ALL_VENDOR}?customerId=${customerId}&salonId=${salonId}`,
      {
        headers: {
          'Content-Type': 'application/json',
          'Ocp-Apim-Subscription-Key': '617db5eebdb54e3fba3e664c90d94890'
        }
      },
    );
    return response.data;
  } catch (error: any) {
    console.log('error', error);
    return error;
  }
}

export async function updateVendor(vendorData: any) {
  try {
    const response = await axios.post(UPDATE_VENDOR, vendorData, {
      headers: {
        'Content-Type': 'application/json',
        'Ocp-Apim-Subscription-Key': '617db5eebdb54e3fba3e664c90d94890'
      }
    });

    return response;
  } catch (error: any) {
    console.log('error', error);
  }
}
export async function updateBrand(brandData: any) {
  try {
    const response = await axios.post(UPDATE_BRAND, brandData, {
      headers: {
        'Content-Type': 'application/json',
        'Ocp-Apim-Subscription-Key': '617db5eebdb54e3fba3e664c90d94890'
      }
    });

    return response;
  } catch (error: any) {
    console.log('error', error);
  }
}

export async function deleteVendor(vendorDeletes: any) {
  try {
    const response = await axios.post(DELETE_VENDOR, vendorDeletes, {
      headers: {
        'Content-Type': 'application/json',
        'Ocp-Apim-Subscription-Key': '617db5eebdb54e3fba3e664c90d94890'
      }
    });

    return response;
  } catch (error: any) {
    console.log('error', error);
  }
}

export async function deleteBrand(BrandDeletes: any) {
  try {
    const response = await axios.post(DELETE_BRAND, BrandDeletes, {
      headers: {
        'Content-Type': 'application/json',
        'Ocp-Apim-Subscription-Key': '617db5eebdb54e3fba3e664c90d94890'
      }
    });

    return response;
  } catch (error: any) {
    console.log('error', error);
  }
}

export async function getAllCustomerDetails(customerId: any) {
  try {
    const response = await axios.get(
      `${GET_ALL_CUSTOMER_DETAILS}?customerId=${customerId}`,
      {
        headers: {
          'Content-Type': 'application/json',
          'Ocp-Apim-Subscription-Key': '617db5eebdb54e3fba3e664c90d94890'
        }
      },
    );

    return response.data;
  } catch (error: any) {
    console.log('error', error);
    return error;
  }
}
export async function getClosingBalances(
  customerId: any,
  idSalon: any,
  invoiceDate: any,
) {
  try {
    const response = await axios.get(
      `${GET_CLOSING_BALANCE}?customerId=${customerId}&salonId=${idSalon}&invoiceDate=${invoiceDate}`,
      {
        headers: {
          'Content-Type': 'application/json',
          'Ocp-Apim-Subscription-Key': '617db5eebdb54e3fba3e664c90d94890'
        }
      }
    );

    return response;
  } catch (error: any) {
    console.log('error', error);
    return error;
  }
}

export async function getOpeningBalances(customerId: any, idSalon: any) {
  try {
    const response = await axios.get(
      `${GET_OPENING_BALANCE}?customerId=${customerId}&salonId=${idSalon}`,
      {
        headers: {
          'Content-Type': 'application/json',
          'Ocp-Apim-Subscription-Key': '617db5eebdb54e3fba3e664c90d94890'
        }
      }
    );

    return response;
  } catch (error: any) {
    console.log('error', error);
    return error;
  }
}

export async function getParticularEmployeeProduct(
  customerId: any,
  idSalon: any,
  employeeId: any,
  date: any,
) {
  try {
    const response = await axios.get(
      `${GET_PARTICULAR_EMPLOYEE_PRODUCT}?customerId=${customerId}&salonId=${idSalon}&date=${date}&employeeId=${employeeId}`,
      {
        headers: {
          'Content-Type': 'application/json',
          'Ocp-Apim-Subscription-Key': '617db5eebdb54e3fba3e664c90d94890'
        }
      },
    );

    return response.data;
  } catch (error: any) {
    console.log('error', error);
  }
}

export async function getParticularEmployeeService(
  customerId: any,
  idSalon: any,
  employeeId: any,
  date: any,
) {
  try {
    const response = await axios.get(
      `${GET_PARTICULAR_EMPLOYEE_SERVICE}?customerId=${customerId}&salonId=${idSalon}&date=${date}&employeeId=${employeeId}`,
      {
        headers: {
          'Content-Type': 'application/json',
          'Ocp-Apim-Subscription-Key': '617db5eebdb54e3fba3e664c90d94890'
        }
      },
    );

    return response.data;
  } catch (error: any) {
    console.log('error', error);
    return error;
  }
}

export async function createErrorApi(data: any) {
  try {
    const response = await axios.post(ERROR_API, data, {
      headers: {
        'Content-Type': 'application/json',
        'Ocp-Apim-Subscription-Key': '617db5eebdb54e3fba3e664c90d94890'
      }
    });
    return response;
  } catch (error: any) {
    return error;
  }
}

export async function getSingleVendorApi(
  customerId: any,
  idSalon: any,
  vendorId: any,
) {
  try {
    const response = await axios.get(
      `${GET_SINGLE_VENDOR_API}?customerId=${customerId}&salonId=${idSalon}&vendorId=${vendorId}`,
      {
        headers: {
          'Content-Type': 'application/json',
          'Ocp-Apim-Subscription-Key': '617db5eebdb54e3fba3e664c90d94890'
        }
      },
    );

    return response.data;
  } catch (error: any) {
    console.log('error', error);
    return error;
  }
}

export async function getSingleProductApi(
  customerId: any,
  idSalon: any,
  productId: any,
) {
  try {
    const response = await axios.get(
      `${GET_SINGLE_PRODUCT_API}?customerId=${customerId}&salonId=${idSalon}&productId=${productId}`,
      {
        headers: {
          'Content-Type': 'application/json',
          'Ocp-Apim-Subscription-Key': '617db5eebdb54e3fba3e664c90d94890'
        }
      },
    );
    return response.data;
  } catch (error: any) {
    console.log('error', error);
    return error;
  }
}
// export async function getAllExpensesList(
//   customerId: any,
//   salonId: any
//   // flag: any,
// ) {
//   try {
//     const getAllExpensesUrl = 'https://scissor-track-apim-dev.azure-api.net/expense/getAllExpenses';
//     const response = await axios.get(
//       `${getAllExpensesUrl}?customerId=${customerId}&salonId=${salonId}`,
//       {
//         headers: {
//           ...headers,
//           'Content-Type': 'application/json',
//           'Ocp-Apim-Subscription-Key': '617db5eebdb54e3fba3e664c90d94890'

//         }
//       },
//     );
//     console.log('Expense list fetched successfully:', JSON.stringify(response.data, null, 2));
//     return response.data;
//   } catch (error: any) {
//     if (error.response) {
//       console.log('Server responded with:', error.response.data);
//     } else if (error.request) {
//       console.log('No response received:', error.request);
//     } else {
//       console.log('Error setting up request:', error.message);
//     }
//     throw { error };
//   }
// }

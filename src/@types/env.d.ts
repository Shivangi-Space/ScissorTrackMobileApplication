// @types/env.d.ts
// declare module '@env' {
//   // export const SIGNUP_OR_SIGNIN = 'https://scissor-track-apim-dev.azure-api.net/customer-registration/signupOrSignin';
//   export const CREATE_SALON: 'https://scissor-track-apim-dev.azure-api.net/salon-registration/createSalon';
//   export const GET_SINGLE_SALON: 'https://scissor-track-apim-dev.azure-api.net/salon-registration/singleSalonList';
//   export const UPDATE_SALON= 'https://scissor-track-apim-dev.azure-api.net/salon-registration/updateSalon';
//     export const GET_SINGLE_VENDOR_API: string;
//     export const GET_SINGLE_PRODUCT_API: 'https://scissor-track-apim-dev.azure-api.net/inventory/singleInventory';
//     export const GET_ALL_SALON_LIST: 'https://scissor-track-apim-dev.azure-api.net/salon-registration/getAllSalonList';
//     export const CREATE_SERVICE = 'https://scissor-track-apim-dev.azure-api.net/services/createService';
//     export const CREATE_EMPLOYEE: 'https://scissor-track-apim-dev.azure-api.net/employeeDetails/createEmployee';
//     export const CREATE_EMPLOYEE_SKILL:   'https://scissor-track-apim-dev.azure-api.net/employeeDetails/createEmployeeSkills';
//     export const GET_EMPLOYEE_SKILLS_LIST: 'https://scissor-track-apim-dev.azure-api.net/employeeDetails/getEmployeeSkills';
//     export const CREATE_SERVICE_CATEGORY: string;
//     export const GET_ALL_SERVICE_CATEGORY ='https://scissor-track-apim-dev.azure-api.net/salon-registration/getAllSalonList'
//     export const GET_ALL_EMPLOYEE_LIST: 'https://scissor-track-apim-dev.azure-api.net/employeeDetails/getAllEmployeeList';
//     export const GET_ALL_SERVICE_LIST= 'https://scissor-track-apim-dev.azure-api.net/services/getAllService';
//     export const CREATE_PRODUCT: 'https://scissor-track-apim-dev.azure-api.net/inventory/createInventory';
//     export const GET_ALL_PRODUCT: 'https://scissor-track-apim-dev.azure-api.net/inventory/getInventory';
//     export const GET_ALL_PRODUCT: string;
//     export const CREATE_VENDOR: string;
//     export const CREATE_BRAND: 'https://scissor-track-apim-dev.azure-api.net/brand/createBrand';
//     export const UPDATE_PRODUCT: 'https://scissor-track-apim-dev.azure-api.net/inventory/updateInventory';
//     export const ERROR_API: string;
//     export const CREATE_CLIENT: string;
//     export const DELETE_SERVICE: string;
//     export const UPDATE_SERVICE: string;
//     export const UPDATE_SERVICE_CATEGORY: string;
//     export const DELETE_SERVICE_CATEGORY: string;
//     export const GET_SIGNLE_SERVICE_DATA: 'https://scissor-track-apim-dev.azure-api.net/services/getSingleService';
//     export const GET_ALL_CLIENT: 'https://scissor-track-apim-dev.azure-api.net/client/readClient';
//     export const UPDATE_CLIENT: string;
//     export const DELETE_CLIENT: string;
//     export const GET_SINLE_CLIENT: string;
//     export const GET_SINLE_EMPLOYEE: 'https://scissor-track-apim-dev.azure-api.net/employeeDetails/getEmployeeDetails';
//     export const DELETE_EMPLOYEE: 'https://scissor-track-apim-dev.azure-api.net/employeeDetails/deleteEmployeeDetails';
//     export const DELETE_PRODUCT: 'https://scissor-track-apim-dev.azure-api.net/inventory/deleteInventory';
//     export const CREATE_PRODUCT_CATEGORY: 'https://scissor-track-apim-dev.azure-api.net/categoryProduct/createCategoryProduct';
//     export const GET_PRODUCT_CATEGORY_LIST: 'https://scissor-track-apim-dev.azure-api.net/categoryProduct/getAllProductCategoryList';
//     export const GET_SINGLE_PRODUCT_CATEGORY: 'https://scissor-track-apim-dev.azure-api.net/categoryProduct/getSingleProductCategory';
//     export const GET_ALL_VENDOR: string;
//     export const GET_ALL_BRAND: 'https://scissor-track-apim-dev.azure-api.net/brand/getAllBrand';
//     export const UPDATE_VENDOR: string;
//     export const UPDATE_BRAND: string;
//     export const DELETE_VENDOR: string;
//     export const DELETE_BRAND: string;
//     export const GET_ALL_CUSTOMER_DETAILS: string;
//     export const GET_CLOSING_BALANCE: string;
//     export const GET_OPENING_BALANCE: string;
//     export const DELETE_EMPLOYEE: string;
//     export const UPDATE_EMPLOYEE: 'https://scissor-track-apim-dev.azure-api.net/employeeDetails/updateEmployeeDetails';
//     export const CREATE_INVOICE_API: string;
//     export const GET_SINGLE_INVOICE: 'https://scissor-track-apim-dev.azure-api.net/inVoice/getSingleInvoice';
//     export const GET_ALL_INVOICE: string;
//     export const GET_PARTICULAR_EMPLOYEE_SERVICE: string;
//     export const GET_PARTICULAR_EMPLOYEE_PRODUCT: string;
//     export const CREATE_EXPENSE: 'https://scissor-track-apim-dev.azure-api.net/expense/createExpense';
//     export const GET_ALL_EXPENSES_LIST: 'https://scissor-track-apim-dev.azure-api.net/expense/getAllExpenses';
//     export const GET_SINGLE_EXPENSE: 'https://scissor-track-apim-dev.azure-api.net/expense/getSingleExpense';
//     export const UPDATE_EXPENSE = 'https://scissor-track-apim-dev.azure-api.net/expense/updateExpense',
//     export const DELETE_EXPENSE = 'https://scissor-track-apim-dev.azure-api.net/expense/deleteExpense',
//     export const CREATE_EXPENSE_CATEGORY = 'https://scissor-track-apim-dev.azure-api.net/expense/createExpenseCategory',
//     export const GET_EPENSE_CATEGORY_LIST = 'https://scissor-track-apim-dev.azure-api.net/expense/getExpenseCategories',
//     export const GET_SINGLE_EXPENSE_CATEGORY = 'https://scissor-track-apim-dev.azure-api.net/expense/getSingleExpenseCategory',
//     export const UPDATE_EXPENSE_CATEGORY = 'https://scissor-track-apim-dev.azure-api.net/expense/updateExpenseCategory',

//     export const GET_TOTAL_SERVICE = 'https://scissor-track-apim-dev.azure-api.net/dashboard/getDailyServiceBalance';
//     export const GET_NET_PROFIT = 'https://scissor-track-apim-dev.azure-api.net/dashboard/getNetProfit';
//     export const GET_TOTAL_EARNING = 'https://scissor-track-apim-dev.azure-api.net/dashboard/totalEarning';
//     export const GET_TOTAL_EXPENSE = 'https://scissor-track-apim-dev.azure-api.net/dashboard/totalExpense';
//     export const GET_PRODUCT_INCOME = 'https://scissor-track-apim-dev.azure-api.net/dashboard/getProductIncome';

//     export const OCP_APIM_SUBSCRIPTION_KEY ='617db5eebdb54e3fba3e664c90d94890';
//     export const CONTENT_TYPE= 'application/json';
//   }


// Yeh file sirf type declaration hai, koi runtime code nahi
declare module '@env' {
  export const REACT_APP_API_BASE_URL: string;
  export const REACT_APP_SUBSCRIPTION_HEADER: string;
  export const REACT_APP_SUBSCRIPTION_KEY: string;
  export const REACT_APP_CONTENT_TYPE: string;

  export const REACT_APP_SIGNUP_OR_SIGNIN: string;
  export const REACT_APP_CREATE_SALON: string;
  export const REACT_APP_OTP_VERIFICATION: string;
  export const REACT_APP_GETSALONTYPE_AND_SERVICECATEGORY: string;
  export const REACT_APP_GET_SINGLE_SALON: string;
  export const REACT_APP_UPDATE_SALON: string;
  export const REACT_APP_GET_SINGLE_PRODUCT_API: string;
  export const REACT_APP_GET_ALL_SALON_LIST: string;
  export const REACT_APP_CREATE_SERVICE: string;
  export const REACT_APP_CREATE_EMPLOYEE: string;
  export const REACT_APP_CREATE_EMPLOYEE_SKILL: string;
  export const REACT_APP_GET_EMPLOYEE_SKILLS_LIST: string;
  export const REACT_APP_GET_ALL_SERVICE_CATEGORY: string;
  export const REACT_APP_GET_ALL_EMPLOYEE_LIST: string;
  export const REACT_APP_GET_ALL_SERVICE_LIST: string;
  export const REACT_APP_CREATE_PRODUCT: string;
  export const REACT_APP_GET_ALL_PRODUCT: string;
  export const REACT_APP_CREATE_BRAND: string;
  export const REACT_APP_UPDATE_PRODUCT: string;
  export const REACT_APP_GET_SIGNLE_SERVICE_DATA: string;
  export const REACT_APP_GET_ALL_CLIENT: string;
  export const REACT_APP_GET_SINLE_EMPLOYEE: string;
  export const REACT_APP_DELETE_EMPLOYEE: string;
  export const REACT_APP_DELETE_PRODUCT: string;
  export const REACT_APP_CREATE_PRODUCT_CATEGORY: string;
  export const REACT_APP_GET_PRODUCT_CATEGORY_LIST: string;
  export const REACT_APP_GET_SINGLE_PRODUCT_CATEGORY: string;
  export const REACT_APP_GET_ALL_BRAND: string;
  export const REACT_APP_GET_BARCODE: String;
  export const REACT_APP_UPDATE_EMPLOYEE: string;
  export const REACT_APP_GET_SINGLE_INVOICE: string;
  export const REACT_APP_CREATE_EXPENSE: string;
  export const REACT_APP_GET_ALL_EXPENSES_LIST: string;
  export const REACT_APP_GET_SINGLE_EXPENSE: string;
  export const REACT_APP_UPDATE_EXPENSE: string;
  export const REACT_APP_DELETE_EXPENSE: string;
  export const REACT_APP_CREATE_EXPENSE_CATEGORY: string;
  export const REACT_APP_GET_EPENSE_CATEGORY_LIST: string;
  export const REACT_APP_GET_SINGLE_EXPENSE_CATEGORY: string;
  export const REACT_APP_UPDATE_EXPENSE_CATEGORY: string;
  export const REACT_APP_GET_TOTAL_SERVICE: string;
  export const REACT_APP_GET_NET_PROFIT: string;
  export const REACT_APP_GET_TOTAL_EARNING: string;
  export const REACT_APP_GET_TOTAL_EXPENSE: string;
  export const REACT_APP_GET_PRODUCT_INCOME: string;

  export const REACT_APP_CREATE_SERVICE_CATEGORY: string;
  export const REACT_APP_DELETE_SERVICE;
  export const REACT_APP_UPDATE_SERVICE: string;
  export const REACT_APP_GET_SIGNLE_SERVICE: string;
  export const REACT_APP_GET_ALL_PRODUCT_LIST: string;
  export const REACT_APP_GET_SINGLE_PRODUCT: string;
  export const REACT_APP_CREATE_CLIENT: string;
  export const REACT_APP_DELETE_CLIENT: string;
  export const REACT_APP_UPDATE_CLIENT: string;
  export const REACT_APP_GET_SINGLE_CLIENT: string;

  export const REACT_APP_CREATE_INVOICE: string;
  export const REACT_APP_GET_ALL_INVOICE: string;
  export const REACT_APP_LOGOUT_SESSION: string;
  export const REACT_APP_GET_SINGLE_VENDOR_API: string;
  export const GET_SINGLE_PRODUCT_API: string;
  export const CREATE_SERVICE_CATEGORY: string;
  export const REACT_APP_CREATE_VENDOR: string;
  export const REACT_APP_ERROR_API: string;
  export const UPDATE_SERVICE_CATEGORY: string;
  export const DELETE_SERVICE_CATEGORY: string;
  export const UPDATE_EMPLOYEE: string;
  export const REACT_APP_GET_ALL_VENDOR: string;
  export const REACT_APP_UPDATE_VENDOR: string;
  export const REACT_APP_UPDATE_BRAND: string;
  export const REACT_APP_DELETE_VENDOR: string;
  export const REACT_APP_DELETE_BRAND: string;
  export const REACT_APP_GET_ALL_CUSTOMER_DETAILS: string;
  export const REACT_APP_GET_CLOSING_BALANCE: string;
  export const REACT_APP_GET_OPENING_BALANCE: string;
  export const REACT_APP_GET_PARTICULAR_EMPLOYEE_SERVICE: string;
  export const REACT_APP_GET_PARTICULAR_EMPLOYEE_PRODUCT: string;
}


// Image type declarations
declare module '*.png' {
  const value: any;
  export default value;
}

declare module '*.jpg' {
  const value: any;
  export default value;
}

declare module '*.jpeg' {
  const value: any;
  export default value;
}

declare module '*.gif' {
  const value: any;
  export default value;
}

declare module '*.svg' {
  const value: any;
  export default value;
}
 
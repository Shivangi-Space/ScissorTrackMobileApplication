32  /* eslint-disable react/no-unstable-nested-components */
import {Pressable, View} from 'react-native';
import React, {useContext} from 'react';
// import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import NavigationDetailsAndProduct from '../Screens/ParticularVendorFolder/NavigationDetailsAndProduct';
import {NavigationContainer} from '@react-navigation/native';
import {
  AddEmployee,
  AddInvoice,
  AddServices,
  Header,
  ParticularEmployee,
  Services,
} from '../Screens';
import Splash from '../Screens/Splash';
import SelectOrganization from '../Screens/SelectOrganization/SelectOrganization';
import CustomerProfileScreen from '../Screens/EmployeeAndCustomer/Customerprofile';
import SingleCustomerScreen from '../Screens/EmployeeAndCustomer/Singlecustomer';
import InvoicesScreen from '../Screens/EmployeeAndCustomer/Singlecustomer';
import Organization from '../Screens/Organization/Organization';
import TabNavigation from '../Screens/TabNavigation/TabNavigation';
import DailySales from '../Screens/DailySales/DailySales';
import Drawer from '../Screens/Drawer';
import GoogleSignInComponent from '../Screens/GoogleAuth';
import DashboardCategoryAndServices from '../Screens/DashBoardService/DashboardAddService';
import {Image} from 'react-native-animatable';
import WorkingHours from '../Screens/WorkingHours/WorkingHours';
import {AuthContext} from '../Screens/Context/authContext';
import DashboardSerViceTopNavigationssss from './TopNavigation';
import InvoiceDetials from '../Screens/InvoiceDetilasFolder/InvoiceDetials';
import InnerOrganization from '../Screens/ProfileFolder/InnerSalonCreate';
import ExpenseCategoriesList from '../Screens/ExpenseManagement/ExpenseCategoriesList';
import NavigationDetailsAndHistory from '../Screens/ParticularProductFolder/NavigationDetailsAndHistory';
import ExpenseCreate from '../Screens/ExpenseManagement/ExpenseCreate';
import AppNavigator from '../Screens/AppNavigator';
// import ErrorBoundaryWithErrorLog from '../Screens/ErrorBoundary';
import CustomerInvoices from '../Screens/EmployeeAndCustomer/Customerinvoice';
import ErrorBoundaryWithErrorLog from '../Screens/ErrorBoundary';
import SalonCategoryList from '../Screens/SalonCategoryList/SalonCategoryList';
import ServicesScreen from '../Screens/ServiceScreen/ServicesScreen';
import SingleService from '../Screens/DashBoardService/SingleService';
import ServicesTakenScreen from '../Screens/EmployeeAndCustomer/ServiceTaken';
import SingleEmployeeScreen from '../Screens/EmployeeAndCustomer/SingleEmployee';
import ServicesGiven from '../Screens/EmployeeAndCustomer/ServicesGiven';
import Customer from '../Screens/EmployeeAndCustomer/Customer';
import Employee from '../Screens/EmployeeAndCustomer/Employee';
import SingleExpenseScreen from '../Screens/ExpenseManagement/SingleExpense';
import FAQ from '../Screens/Faq/Faq';
import EmployeeProfileScreen from '../Screens/EmployeeAndCustomer/EmployeeProfile';
import Support from '../Screens/Support/Support';
import EmployeeSpecializedServices from '../Screens/EmployeeAndCustomer/EmployeeSpecializedServices';
import CreateInvoice from '../Screens/DailySales/CreateInvoice';
import AddCustomer from '../Screens/DailySales/AddCustomer';
import AddingService from '../Screens/DailySales/AddingService';
import AddingProduct from '../Screens/DailySales/AddingProduct';
import AddDiscount from '../Screens/DailySales/AddDiscount';
import InvoicePreview from '../Screens/DailySales/InvoicePreview';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import SalonProfile from '../Screens/SalonProfile/SalonProfile';
import PrivacyPolicyScreen from '../Screens/PrivacyPolicy/PrivacyPolicy';
import InvoicesList from '../Screens/DailySales/InvoicesList';
import InvoiceDetailsScreen from '../Screens/InvoiceDetailsScreen';
import DrawerNavigation from './DrawerNavigation';
import SingleProduct from '../Screens/Inventory/singleProduct';
import SingleInvoiceDetail from '../Screens/DailySales/SingleInvoiceDetail';

// import {Ionicons} from 'react-native-vector-icons'; // Import Ionicons (or any other icon set)

export type RootStackParamList = {
  Login: undefined;
  Signup: undefined;
  SelectOrganization: undefined;
  CreateOrgnization: undefined;
  AddService: undefined;
  AddEmployee: undefined;
  Dashboard: undefined;
  InvoicesList: undefined;
  Services: undefined;
  InsideEmployee: undefined;
  DailySales: undefined;
  Product: undefined;
  ParticularEmployee: {employeeId: string};
  ParticularVendor: {vendorId: string};
  particularProduct: {productId: string};
  ExpenseManagement: {};
  ExpenseDetails: undefined;
  AzureAuthentication: undefined;
  Splash: undefined;
  GoogleSignIn: undefined;
  AddInvoiceForm: undefined;
  AddDashboardCategoryAndService: undefined;
  InvoiceDetialsServiceAndProduct: undefined;
  workinghours: undefined;
  InnerSalonCreateOrgnization: undefined;
  NavigationDetailsAndProduct: undefined;
  NavigationDetailsAndHistory: undefined;
  ExpenseCategoriesList: undefined;
  SalonProfile: {
    salonData: {
      salonName: string;
      phoneNumber: string;
      email: string;
      country: string;
      state: string;
      city: string;
      landmark: string;
      shopNumber: string;
      pincode: string;
      address: string;
      Logo: string | null;
      currency: string;
      customerId: string;
      salonType: string;
      countryCurrency?: string;
      salonId?: string;
    };
  };
  //the new screen is added
  SalonCategoryList: undefined;
  ServicesScreen: {
    salonName: string;
    salonId: string;
    categories: Array<{
      categoryId: string;
      categoryName: string;
      subServices?: Array<{
        serviceId: string;
        serviceName: string;
        price: number;
      }>;
    }>;
    salonData: {
      salonId: string;
      salonName: string;
      phoneNumber: string;
      email: string;
      address: string;
      shopNumber: string;
      landmark: string;
      pincode: string;
      city: string;
      state: string;
      country: string;
      currency: string;
      Logo?: string;
      customerId: string;
    };
    closedDays: number[];
    workingHours: Record<string, {
      from: string;
      to: string;
      fromPeriod: 'AM' | 'PM';
      toPeriod: 'AM' | 'PM';
      start: string;
      end: string;
    }>;
    customerId: string;
  };
  SingleService: {serviceName: string};
  SingleCustomer: undefined;
  Employee: undefined;
  SingleEmployee: {employeeId: string};
  Invoices: undefined;
  ServicesTaken: undefined;
  CustomerProfile: undefined;
  EmployeeProfile: {
    employeeId: string;
  };
  Customer: undefined;
  ExpenseCreate: undefined;
  SingleExpense: {expenseId: string};
  FAQ: undefined;
  PrivacyPolicy: undefined;
  InvoiceDetailsScreen: undefined;
  MainApp: undefined;
  Support: undefined;
  SingleProduct: undefined;
  EmployeeSpecializedServices: {
    employeeId: string;
  };
  ServicesGiven: {
    employeeId: string;
  };
  CreateInvoice: {
    service?: {
      id: string;
      name: string;
      amount: number;
      count: number;
      employeeId?: string;
      employeeName?: string;
      employeeCommission?: number;
      total: number;
    };
  };
  AddCustomer: {
    onCustomerAdd?: (customer: any) => void;
  };
  AddingService: {
    onServiceAdd?: (service: any) => void;
  };
  AddingProduct: {
    onProductAdd?: (product: {
      id: string;
      name: string;
      amount: number;
      count: number;
      employeeName?: string;
      employeeCommission?: number;
    }) => void;
  };
  AddDiscount: {
    onDiscountAdd: (discount: {
      type: 'flat' | 'percentage';
      value: number;
    }) => void;
  };
  InvoicePreview: {
    invoice: {
      id: string;
      customerId: string;
      salonId: string;
      clientId: string;
      date: string;
      invoiceDate?: string;
      customer: {
        name: string;
        phone?: string;
        email?: string;
        gender?: string;
      };
      services: Array<{
        id: string;
        name: string;
        amount: number;
        count: number;
        employeeId?: string;
        employeeName?: string;
        employeeCommission?: number;
        discountedAmount?: number;
        serviceDiscount?: number;
      }>;
      products: Array<{
        id: string;
        name: string;
        amount: number;
        count: number;
        employeeId?: string;
        employeeName?: string;
        employeeCommission?: number;
        totalAmount?: number;
        purchasingAmount?: number;
        productDiscount?: number;
        purchaseDate?: string;
      }>;
      total: number;
      discount?: {
        type: 'none' | 'flat' | 'percentage';
        value: number;
      };
      paymentMode: 'Cash' | 'Online';
      totalBeforeDiscount?: number;
      totalDiscount?: number;
      afterDiscountServiceAmount?: number;
      afterDiscountProductAmount?: number;
    };
    mode?: 'create' | 'view';
    customerId?: string;
    salonId?: string;
    invoiceDate?: string;
    invoiceId?: string;
  };
  SingleInvoiceDetail: {
    invoice?: {
      id: string;
      customerId: string;
      salonId: string;
      clientId: string;
      date: string;
      invoiceDate?: string;
      customer: {
        name: string;
        phone?: string;
        email?: string;
        gender?: string;
      };
      services: Array<{
        id: string;
        name: string;
        amount: number;
        count: number;
        employeeId?: string;
        employeeName?: string;
        employeeCommission?: number;
        discountedAmount?: number;
        serviceDiscount?: number;
      }>;
      products: Array<{
        id: string;
        name: string;
        amount: number;
        count: number;
        employeeId?: string;
        employeeName?: string;
        employeeCommission?: number;
        totalAmount?: number;
        purchasingAmount?: number;
        productDiscount?: number;
        purchaseDate?: string;
      }>;
      total: number;
      discount?: {
        type: 'none' | 'flat' | 'percentage';
        value: number;
      };
      paymentMode: 'Cash' | 'Online';
      totalBeforeDiscount?: number;
      totalDiscount?: number;
      afterDiscountServiceAmount?: number;
      afterDiscountProductAmount?: number;
    };
    mode?: 'view';
    customerId: string;
    salonId: string;
    invoiceId: string;
    invoiceDate: string;
  };
};
const Stack = createNativeStackNavigator<RootStackParamList>();

const AuthStack = () => {
  const [org, setOrg]: any = useContext(AuthContext);
  const title = org?.salonName;
  const capitalizedTitle = title
    ? title.charAt(0).toUpperCase() + title.slice(1)
    : title;
  const logo = org?.salonLogo;

  // console.log("AuthStack",org);
  return (
    <AppNavigator>
      <ErrorBoundaryWithErrorLog>
        <Stack.Navigator
          screenOptions={{
            title: capitalizedTitle,
            headerBackVisible: false,
            headerTitleStyle: {fontSize: 18, color: 'black'},
            headerLeft: () => (
              <Pressable>
                <View
                  style={{
                    justifyContent: 'center',
                    alignItems: 'center',
                    elevation: 5,
                    borderRadius: 100,
                    backgroundColor: 'white',
                    marginTop: 6,
                    marginBottom: 6,
                    marginLeft: 2,
                    marginRight: 10,
                  }}>
                  <Image
                    source={require('../assets/Images/signuplogo.png')}
                    style={{width: 60, height: 60}}
                  />
                </View>
              </Pressable>
            ),
          }}>
          <>
            <Stack.Screen
              name="Splash"
              component={Splash}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="InvoicesList"
              component={InvoicesList}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="SalonProfile"
              component={SalonProfile}
              options={{headerShown: false}}
            />

<Stack.Screen
              name="InvoiceDetailsScreen"
              component={InvoiceDetailsScreen}
              options={{headerShown: false}}
            />

            <Stack.Screen
              name="GoogleSignIn"
              component={GoogleSignInComponent}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="SelectOrganization"
              component={SelectOrganization}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="CreateOrgnization"
              component={Organization}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="workinghours"
              component={WorkingHours}
              options={{headerShown: false}}
            />
            {/* the SalonCategoryList screen right after CreateOrgnization Added*/}
            <Stack.Screen
              name="SalonCategoryList"
              component={SalonCategoryList}
              options={{headerShown: false}}
            />
            {/* ServiceScreen added  */}
            <Stack.Screen
              name="ServicesScreen"
              component={ServicesScreen}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="AddEmployee"
              component={AddEmployee}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="AddService"
              component={DashboardSerViceTopNavigationssss}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="AddDashboardCategoryAndService"
              component={DashboardCategoryAndServices}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="Dashboard"
              component={DrawerNavigation}
              options={{headerShown: false}}
            />
            <Stack.Screen 
              name="SingleProduct"
              component={SingleProduct}
              options={{headerShown: false}}
            />

            <Stack.Screen
              name="Services"
              component={Services}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="SingleService"
              component={SingleService}
              options={{headerShown: false}}
            />
            <Stack.Screen name="InsideEmployee" component={Header} />
            <Stack.Screen
              name="DailySales"
              component={DailySales}
              options={{
                headerShown: false,
              }}
            />
            <Stack.Screen name="Product" component={Drawer} />
            <Stack.Screen
              name="ParticularEmployee"
              component={ParticularEmployee}
            />
            <Stack.Screen
              name="ParticularVendor"
              component={NavigationDetailsAndProduct}
            />
            <Stack.Screen
              name="particularProduct"
              component={NavigationDetailsAndHistory}
            />
            <Stack.Screen
              name="ExpenseManagement"
              component={ExpenseCategoriesList}
            />
            <Stack.Screen
              name="ExpenseCreate"
              component={ExpenseCreate}
              options={{headerShown: false}}
            />

            <Stack.Screen
              name="AddInvoiceForm"
              component={AddInvoice}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="InvoiceDetialsServiceAndProduct"
              component={InvoiceDetials}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="AddCustomer"
              component={AddCustomer}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="AddingService"
              component={AddingService}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="AddingProduct"
              component={AddingProduct}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="AddDiscount"
              component={AddDiscount}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="InvoicePreview"
              component={InvoicePreview}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="InnerSalonCreateOrgnization"
              component={InnerOrganization}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="SingleCustomer"
              component={SingleCustomerScreen}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="CustomerProfile"
              component={CustomerProfileScreen}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="Support"
              component={Support}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="Customer"
              component={Customer}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="MainApp"
              component={TabNavigation}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="EmployeeProfile"
              component={EmployeeProfileScreen}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="Employee"
              component={Employee}
              options={{headerShown: false}}
            />

            <Stack.Screen
              name="SingleEmployee"
              component={SingleEmployeeScreen}
              options={{headerShown: false}}
            />
            <Stack.Screen 
              name="EmployeeSpecializedServices"
              component={EmployeeSpecializedServices}
              options={{headerShown: false}}
            />
            <Stack.Screen 
              name="ServicesGiven"
              component={ServicesGiven}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="SingleExpense"
              component={SingleExpenseScreen}
              options={{headerShown: false}}
            />

            <Stack.Screen
              name="Invoices"
              component={CustomerInvoices}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="CreateInvoice" 
              component={CreateInvoice}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="ServicesTaken"
              component={ServicesTakenScreen}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="FAQ"
              component={FAQ}
              options={{headerShown: false}}
            />
            <Stack.Screen 
              name="PrivacyPolicy"
              component={PrivacyPolicyScreen}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="SingleInvoiceDetail"
              component={SingleInvoiceDetail}
              options={{headerShown: false}}
            />
          </>
        </Stack.Navigator>
      </ErrorBoundaryWithErrorLog>
    </AppNavigator>
  );
};
export default AuthStack;

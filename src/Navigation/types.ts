export type RootStackParamList = {
  Customer: undefined;
  SingleCustomer: {
    client: {
      clientId: string;
      clientName: string;
      clientPhoneNumber: string;
      clientEmail?: string;
      clientDateofBirth?: string;
      clientGender?: string;
      clientStatus?: string;
      salonId?: string;
    }
  };
  CreateOrgnization: undefined;
  workinghours: {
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
    }
  };
  SalonCategoryList: {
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
  };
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
  Dashboard: {
    selectedMainServices: string[];
    salonId: string;
    customerId: string;
    salonName: string;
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
    categories: Array<{
      categoryId: string;
      categoryName: string;
      subServices?: Array<{
        serviceId: string;
        serviceName: string;
        price: number;
      }>;
    }>;
    savedSelections: Record<string, {
      subServices: string[];
      amounts: Record<string, string>;
    }>;
  };
}; 
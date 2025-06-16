// src/utils/clearSalonData.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

export const clearSalonSessionData = async (context: any[]) => {
  try {
    const keysToRemove = await AsyncStorage.getAllKeys();
    const filteredKeys = keysToRemove.filter(
      key =>
        key.startsWith('salon_') ||
        key === 'salonId' ||
        key === 'customerId' ||
        key === 'userInfo' ||
        key === 'salonData' ||
        key === 'workingHours' ||
        key === 'closedDays' ||
        key === 'servicesData' ||
        key === 'salonCategories'
    );

    await AsyncStorage.multiRemove(filteredKeys);

    // Reset AuthContext (assuming context[2] holds salon/org data)
    if (context && typeof context[2] === 'object') {
      Object.keys(context[2]).forEach(key => delete context[2][key]);
    }

    console.log('✅ Salon session data cleared successfully');
  } catch (error) {
    console.error('❌ Error clearing salon session data:', error);
  }
};

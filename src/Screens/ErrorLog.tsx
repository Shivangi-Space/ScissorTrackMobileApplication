import {useEffect, useState, useCallback} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {createErrorApi} from '../Store/Api';

const useErrorLog = () => {
  const [idSalon, setIdSalon] = useState<string | null>(null);
  const [customerId, setCustomerId] = useState<string | null>(null);

  const errorFun = useCallback(
    async (
      customerId: string | null,
      idSalon: string | null,
      componentStack: string | null,
      errMessage: string | null,
    ) => {
      if (!customerId || !idSalon) {
        return;
      }

      const currentPath = await getLastVisitedPathFromStorage();

      if (customerId && idSalon) {
        try {
          const res = await createErrorApi({
            customerId,
            salonId: idSalon,
            errorFrom: 'mobileApp',
            lastVisitedPath: currentPath,
            componentStack,
            errMessage,
          });
        } catch (error) {
          console.error('Error calling createErrorApi:', error);
        }
      }
    },
    [],
  );

  useEffect(() => {
    if (customerId && idSalon) {
      errorFun(customerId, idSalon, null, null);
    }
  }, [customerId, idSalon, errorFun]);

  const getSalonIdFromLocalStorage = useCallback(async () => {
    try {
      const customerIdFromStorage = await AsyncStorage.getItem('customerId');
      const idSalonFromStorage = await AsyncStorage.getItem('salonId');
      setCustomerId(customerIdFromStorage);
      setIdSalon(idSalonFromStorage);
    } catch (err) {
      console.error('Error fetching data from local storage:', err);
    }
  }, []);

  useEffect(() => {
    getSalonIdFromLocalStorage();
  }, [getSalonIdFromLocalStorage]);

  const getLastVisitedPathFromStorage = async (): Promise<string> => {
    try {
      const lastVisitedPath = await AsyncStorage.getItem('lastVisitedPath');
      return lastVisitedPath || '/';
    } catch (error) {
      console.log('Error getting last visited path:', error);
      return '/';
    }
  };

  return {errorFun};
};

export default useErrorLog;

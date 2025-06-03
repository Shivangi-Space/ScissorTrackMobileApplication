import { useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthContext } from '../Screens/Context/authContext';

export const useInitialData = () => {
  const [customerIds, setCustomerIds] = useState<string | null>(null);
  const [salonId, setSalonId] = useState<string | null>(null);
  const [org] = useContext(AuthContext);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const getInitialData = async () => {
      try {
        const [customerId] = await Promise.all([
          AsyncStorage.getItem('customerId'),
        ]);
        
        setCustomerIds(customerId);
        setSalonId(org?.salonId);
      } catch (error) {
        console.error('Error loading initial data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    getInitialData();
  }, [org]);

  return { customerIds, salonId, isLoading };
};
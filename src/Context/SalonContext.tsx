import React, { createContext, useContext, useState } from 'react';

interface SalonContextType {
  salonId: string | null;
  salonCurrency: string;
  salonLocale: string;
  setSalonId: (id: string) => void;
  setSalonCurrency: (currency: string) => void;
  setSalonLocale: (locale: string) => void;
}

const SalonContext = createContext<SalonContextType>({
  salonId: null,
  salonCurrency: 'INR',
  salonLocale: 'en-IN',
  setSalonId: () => {},
  setSalonCurrency: () => {},
  setSalonLocale: () => {},
});

export const SalonProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [salonId, setSalonId] = useState<string | null>(null);
  const [salonCurrency, setSalonCurrency] = useState('INR');
  const [salonLocale, setSalonLocale] = useState('en-IN');

  return (
    <SalonContext.Provider
      value={{
        salonId,
        salonCurrency,
        salonLocale,
        setSalonId,
        setSalonCurrency,
        setSalonLocale,
      }}
    >
      {children}
    </SalonContext.Provider>
  );
};

export const useSalon = () => useContext(SalonContext); 
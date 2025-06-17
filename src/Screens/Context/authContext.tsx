import React, {createContext, useState, useEffect} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const AuthContext = createContext<any>(null);

const AuthProvider = ({children}: any) => {
  const [state, setState] = useState({});
  const [org, setOrg] = useState({});
  

  useEffect(() => {
    const loadLoaclStorageData = async () => {
      let data = await AsyncStorage.getItem('userInfo');
      let loginData = data ? JSON.parse(data) : {};
      setState(loginData);
    };

    loadLoaclStorageData();
  }, []);

  useEffect(() => {
    const loadLocalStorageData = async () => {
      let data = await AsyncStorage.getItem('orgData');
      let loginData = data ? JSON.parse(data) : {};
      setOrg(loginData);
    };

    loadLocalStorageData();
  }, []);

 

 

  // console.log("AuthProvider",org);

  return (
    <AuthContext.Provider value={[state, setState, org, setOrg]}>
      {children}
    </AuthContext.Provider>
  );
};

export {AuthContext, AuthProvider};

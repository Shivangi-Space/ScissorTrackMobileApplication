import React, {createContext, useState, useEffect} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const AuthContext = createContext();

const AuthProvider = ({children}: any) => {
  const [state, setState] = useState({});
  const [org, setOrg] = useState({});
  

  useEffect(() => {
    const loadLoaclStorageData = async () => {
      let data = await AsyncStorage.getItem('userInfo');
      let loginData = JSON.parse(data);
      setState(loginData);
    };

    loadLoaclStorageData();
  }, []);

  useEffect(() => {
    const loadLoacl = async () => {
      let orgData = await AsyncStorage.getItem('orgData');
      let loginData = JSON.parse(orgData);
      setOrg(loginData);
    };
    loadLoacl();
  }, []);

 

 

  // console.log("AuthProvider",org);

  return (
    <AuthContext.Provider value={[state, setState, org, setOrg]}>
      {children}
    </AuthContext.Provider>
  );
};

export {AuthContext, AuthProvider};

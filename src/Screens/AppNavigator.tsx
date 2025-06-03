import React, {useEffect, useRef} from 'react';
import {
  NavigationContainer,
  NavigationContainerRef,
} from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
 
const AppNavigator = ({children}: any) => {
  const routeNameRef = useRef<string | null>(null);
  const navigationRef = useRef<NavigationContainerRef<any> | null>(null);
 
  useEffect(() => {
    const getInitialRoute = async () => {
      try {
        const lastVisitedPath = await AsyncStorage.getItem('lastVisitedPath');
        if (lastVisitedPath) {
          routeNameRef.current = lastVisitedPath;
        }
      } catch (error) {
        console.log('Error getting initial route:', error);
      }
    };
 
    getInitialRoute();
  }, []);
 
  return (
    <NavigationContainer
      ref={navigationRef}
      onReady={() => {
        if (navigationRef.current) {
          routeNameRef.current =
            navigationRef.current.getCurrentRoute()?.name ?? null;
        }
      }}
      onStateChange={async () => {
        if (navigationRef.current) {
          const previousRouteName = routeNameRef.current;
          const currentRouteName =
            navigationRef.current.getCurrentRoute()?.name ?? null;
 
          if (previousRouteName !== currentRouteName && currentRouteName) {
            try {
              await AsyncStorage.setItem('lastVisitedPath', currentRouteName);
            } catch (error) {
              console.log('Error setting last visited path:', error);
            }
          }
 
          routeNameRef.current = currentRouteName;
        }
      }}>
      {children}
    </NavigationContainer>
  );
};
 
export default AppNavigator;
 
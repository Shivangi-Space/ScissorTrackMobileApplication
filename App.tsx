import {GestureHandlerRootView} from 'react-native-gesture-handler';
import React from 'react';
import { enableScreens } from 'react-native-screens';

import AuthStack from './src/Navigation/AuthStack';
import { AuthProvider } from './src/Screens/Context/authContext';
import Toast from 'react-native-toast-message';
import { CustomToastModal } from './src/@ui/CustomToast/CustomToastModal';
enableScreens();
const App = () => {
  return (
    <AuthProvider>
    <GestureHandlerRootView style={{flex: 1}}>
      <AuthStack />
      <CustomToastModal/>
    </GestureHandlerRootView>
    </AuthProvider>
    // <ListOfServices />
  );
};

export default App;

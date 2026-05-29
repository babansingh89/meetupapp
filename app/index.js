import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as SplashScreen from 'expo-splash-screen';
import { useCallback, useEffect, useState } from 'react';
import { StatusBar, View } from 'react-native'; // Added View here
import { SafeAreaProvider } from 'react-native-safe-area-context';

import Home from './Home/home';
import Login from './Home/login';
import StudentDrawerNavigator from './Student/student_drawernavigator';
import TeacherDrawerNavigator from './Teacher/teacher_drawernavigator';
import { DialogProvider } from './Utils/DialogContext';
import { LoaderProvider } from './Utils/LoaderContext';

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

const Stack = createNativeStackNavigator();

export default function App() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    async function prepare() {
      try {
        // Pre-load fonts, API calls, or sessions here
        await new Promise(resolve => setTimeout(resolve, 2000));
      } catch (e) {
        console.warn(e);
      } finally {
        setReady(true);
      }
    }
    prepare();
  }, []);

  const onLayoutRootView = useCallback(async () => {
    if (ready) {
      // Wait for first frame to paint after layout
      await new Promise(resolve => setTimeout(resolve, 50));
      await SplashScreen.hideAsync();
    }
  }, [ready]);

  if (!ready) {
    return null;
  }

  return (
    <View 
      style={{ flex: 1 , backgroundColor: 'transparent' }}
      onLayout={onLayoutRootView}>
      <SafeAreaProvider>
        <LoaderProvider>
          <DialogProvider>
            <StatusBar barStyle="dark-content" backgroundColor="white" />
            
            <Stack.Navigator screenOptions={{ headerShown: false }}>
              <Stack.Screen name="Home" component={Home} />
              <Stack.Screen name="Login" component={Login} />
              <Stack.Screen 
                name="StudentDrawer" 
                component={StudentDrawerNavigator} 
              />
              <Stack.Screen 
                name="TeacherDrawer" 
                component={TeacherDrawerNavigator} 
              />
            </Stack.Navigator>

          </DialogProvider>
        </LoaderProvider>
      </SafeAreaProvider>
    </View>
  );
}
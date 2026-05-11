import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '@types/navigation';
import { theme } from '@theme';

// Placeholder imports until we create these screens
import VehicleListingScreen from '@screens/VehicleListing/VehicleListingScreen';
import VehicleDetailsScreen from '@screens/VehicleDetails/VehicleDetailsScreen';
import AddVehicleScreen from '@screens/AddVehicle/AddVehicleScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: theme.colors.surface,
          },
          headerTintColor: theme.colors.text,
          headerTitleStyle: {
            fontWeight: '600',
          },
          headerShadowVisible: false, // Clean enterprise look
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      >
        <Stack.Screen 
          name="VehicleListing" 
          component={VehicleListingScreen} 
          options={{ title: 'Fleet Management' }}
        />
        <Stack.Screen 
          name="VehicleDetails" 
          component={VehicleDetailsScreen} 
          options={{ title: 'Vehicle Details' }}
        />
        <Stack.Screen 
          name="AddVehicle" 
          component={AddVehicleScreen} 
          options={{ title: 'Add New Vehicle' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

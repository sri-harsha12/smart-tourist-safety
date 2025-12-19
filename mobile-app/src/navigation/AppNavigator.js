import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from '../screens/HomeScreen';
import ScamDetectorScreen from '../screens/ScamDetectorScreen';
import AlertsScreen from '../screens/AlertsScreen';
import DigitalWitnessScreen from '../screens/DigitalWitnessScreen';
import TransportModeScreen from '../screens/TransportModeScreen';
import LegitimacyScreen from '../screens/LegitimacyScreen';

const Stack = createStackNavigator();

const AppNavigator = () => {
    return (
        <Stack.Navigator initialRouteName="Home">
            <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
            <Stack.Screen name="ScamDetector" component={ScamDetectorScreen} options={{ title: 'Scam Scanner' }} />
            <Stack.Screen name="DigitalWitness" component={DigitalWitnessScreen} options={{ title: 'Digital Witness', headerStyle: { backgroundColor: '#121212' }, headerTintColor: '#fff' }} />
            <Stack.Screen name="TransportMode" component={TransportModeScreen} options={{ title: 'Transport Mode' }} />
            <Stack.Screen name="Legitimacy" component={LegitimacyScreen} options={{ title: 'Tourist Profile' }} />
            <Stack.Screen name="Alerts" component={AlertsScreen} options={{ title: 'Alerts' }} />
        </Stack.Navigator>
    );
};

export default AppNavigator;

import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebaseConfig';

import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import CharactersScreen from './screens/CharactersScreen';
import CharacterDetailScreen from './screens/CharacterDetailScreen';
import FavoritesScreen from './screens/FavoritesScreen';

const Stack = createStackNavigator();

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return unsub;
  }, []);

  if (loading) return null;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: '#740001' }, headerTintColor: '#FFD700', headerTitleStyle: { fontWeight: 'bold' } }}>
        {!user ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} options={{ title: '⚡ Harry Potter App' }} />
            <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Crear cuenta' }} />
          </>
        ) : (
          <>
            <Stack.Screen name="Characters" component={CharactersScreen} options={{ title: '⚡ Personajes' }} />
            <Stack.Screen name="CharacterDetail" component={CharacterDetailScreen} options={{ title: 'Detalle' }} />
            <Stack.Screen name="Favorites" component={FavoritesScreen} options={{ title: '⭐ Favoritos' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
import React from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { SignInWithOAuth } from '../components/SignInWithOAuth';

export default function LoginScreen() {
  const handleSuccess = () => {
    console.log('Authentication successful!');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Welcome to LoveYou</Text>
        <Text style={styles.subtitle}>Sign in to continue</Text>
        
        <View style={styles.buttonContainer}>
          <SignInWithOAuth strategy="oauth_google" onSuccess={handleSuccess} />
          <SignInWithOAuth strategy="oauth_apple" onSuccess={handleSuccess} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 40,
  },
  buttonContainer: {
    width: '100%',
    maxWidth: 400,
  },
});

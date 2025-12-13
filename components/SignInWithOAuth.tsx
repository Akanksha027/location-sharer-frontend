import React from 'react';
import * as WebBrowser from 'expo-web-browser';
import { Text, View, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useOAuth } from '@clerk/clerk-expo';
import { useCallback } from 'react';
import * as Linking from 'expo-linking';

export const useWarmUpBrowser = () => {
  React.useEffect(() => {
    void WebBrowser.warmUpAsync();
    return () => {
      void WebBrowser.coolDownAsync();
    };
  }, []);
};

WebBrowser.maybeCompleteAuthSession();

interface SignInWithOAuthProps {
  strategy: 'oauth_google' | 'oauth_apple';
  onSuccess?: () => void;
}

export function SignInWithOAuth({ strategy, onSuccess }: SignInWithOAuthProps) {
  useWarmUpBrowser();
  const { startOAuthFlow } = useOAuth({ strategy });

  const onPress = useCallback(async () => {
    try {
      const { createdSessionId, setActive } = await startOAuthFlow({
        redirectUrl: Linking.createURL('/home', { scheme: 'loveyou' }),
      });

      if (createdSessionId) {
        setActive!({ session: createdSessionId });
        onSuccess?.();
      }
    } catch (err) {
      console.error('OAuth error', err);
    }
  }, [startOAuthFlow, onSuccess]);

  const providerName = strategy === 'oauth_google' ? 'Google' : 'Apple';
  const backgroundColor = strategy === 'oauth_google' ? '#4285F4' : '#000000';

  return (
    <TouchableOpacity style={[styles.button, { backgroundColor }]} onPress={onPress}>
      <Text style={styles.buttonText}>Sign in with {providerName}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
    width: '100%',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

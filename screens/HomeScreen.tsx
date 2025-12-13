import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ActivityIndicator, Image } from 'react-native';
import { useUser, useAuth } from '@clerk/clerk-expo';
import { supabase } from '../lib/supabase';

export default function HomeScreen() {
  const { user } = useUser();
  const { signOut } = useAuth();
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (user) {
      saveUserToSupabase();
    }
  }, [user]);

  const saveUserToSupabase = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      // Save directly to Supabase from frontend
      const userData = {
        clerk_user_id: user.id,
        email: user.emailAddresses[0]?.emailAddress || '',
        first_name: user.firstName || '',
        last_name: user.lastName || '',
        profile_image_url: user.imageUrl || '',
        updated_at: new Date().toISOString(),
      };

      // Check if user exists
      const { data: existingUser, error: fetchError } = await supabase
        .from('users')
        .select('*')
        .eq('clerk_user_id', user.id)
        .single();

      if (existingUser) {
        // Update existing user
        const { error: updateError } = await supabase
          .from('users')
          .update(userData)
          .eq('clerk_user_id', user.id);

        if (updateError) {
          console.error('Error updating user:', updateError);
          throw updateError;
        }
        console.log('User updated successfully in Supabase!');
      } else {
        // Insert new user
        const { error: insertError } = await supabase
          .from('users')
          .insert([{ ...userData, created_at: new Date().toISOString() }]);

        if (insertError) {
          console.error('Error creating user:', insertError);
          throw insertError;
        }
        console.log('User created successfully in Supabase!');
      }

      setSaved(true);
    } catch (error) {
      console.error('Error saving user to Supabase:', error);
      alert('Failed to save user. Check console for details.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#4285F4" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Welcome Home! 🏠</Text>
        
        {user.imageUrl && (
          <Image 
            source={{ uri: user.imageUrl }} 
            style={styles.profileImage}
          />
        )}
        
        <View style={styles.userInfo}>
          <Text style={styles.label}>Name:</Text>
          <Text style={styles.value}>{user.firstName} {user.lastName}</Text>
          
          <Text style={styles.label}>Email:</Text>
          <Text style={styles.value}>{user.emailAddresses[0]?.emailAddress}</Text>
          
          <Text style={styles.label}>User ID:</Text>
          <Text style={styles.valueSmall}>{user.id}</Text>
        </View>

        {loading && (
          <View style={styles.statusContainer}>
            <ActivityIndicator size="small" color="#4285F4" />
            <Text style={styles.statusText}>Saving to Supabase...</Text>
          </View>
        )}

        {saved && !loading && (
          <View style={[styles.statusContainer, styles.successContainer]}>
            <Text style={styles.successText}>✅ User info saved to Supabase!</Text>
          </View>
        )}

        <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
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
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
    marginBottom: 20,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 20,
  },
  userInfo: {
    width: '100%',
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  label: {
    fontSize: 14,
    color: '#666',
    marginTop: 10,
  },
  value: {
    fontSize: 18,
    color: '#333',
    fontWeight: '600',
    marginBottom: 10,
  },
  valueSmall: {
    fontSize: 12,
    color: '#333',
    fontFamily: 'monospace',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
  },
  statusText: {
    marginLeft: 10,
    color: '#666',
  },
  successContainer: {
    backgroundColor: '#E8F5E9',
    padding: 12,
    borderRadius: 8,
  },
  successText: {
    color: '#2E7D32',
    fontWeight: '600',
  },
  signOutButton: {
    marginTop: 20,
    backgroundColor: '#FF5252',
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 8,
  },
  signOutText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

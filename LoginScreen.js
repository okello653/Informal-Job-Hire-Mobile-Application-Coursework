import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  ActivityIndicator,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
} from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';

// ✅ Universal API URL (Update IP if it changes)
const BASE_URL = Platform.OS === 'web' 
  ? 'http://localhost/Jobs/backend' 
  : 'http://10.34.140.50/Jobs/backend'; 

const API_URL = `${BASE_URL}/login.php`;

export default function LoginScreen({ navigation }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!identifier.trim() || !password.trim()) {
      Alert.alert('Error', 'Please enter your credentials');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ identifier: identifier.trim(), password }),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        const user = result.user;

        if (user.role === 'admin') {
          navigation.replace('AdminDashboard', { userName: user.full_name });
        } else if (user.role === 'worker') {
          navigation.replace('WorkerDashboard', { 
            userName: user.full_name, 
            userId: user.id,
            location: user.location 
          });
        } else if (user.role === 'client') {
          navigation.replace('ClientDashboard', { 
            userName: user.full_name, 
            userId: user.id 
          });
        } else {
          Alert.alert('Error', 'Unknown user role');
        }
      } else {
        Alert.alert('Login Failed', result.message || 'Invalid credentials');
      }
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert('Network Error', 'Could not connect to the server. Check XAMPP.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
          
          {/* Header / Branding */}
          <View style={styles.headerContainer}>
            <View style={styles.iconCircle}>
              <MaterialIcons name="work" size={40} color="#fff" />
            </View>
            <Text style={styles.appTitle}>Informal Jobs Hub Hire</Text>
            <Text style={styles.portalTitle}>Find Work or Hire Workers</Text>
          </View>

          {/* Login Card */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>LOGIN TO YOUR ACCOUNT</Text>

            {/* Input: Identifier */}
            <View style={styles.inputWrapper}>
              <Ionicons name="person-outline" size={20} color="#888" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Phone Number, Full Name, or Admin"
                placeholderTextColor="#aaa"
                keyboardType="default"
                autoCapitalize="none"
                value={identifier}
                onChangeText={setIdentifier}
              />
            </View>

            {/* Input: Password */}
            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={20} color="#888" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor="#aaa"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                <Ionicons name={showPassword ? 'eye-outline' : 'eye-off-outline'} size={20} color="#888" />
              </TouchableOpacity>
            </View>

            {/* Login Button */}
            <TouchableOpacity
              style={[styles.loginButton, loading && { opacity: 0.7 }]}
              activeOpacity={0.8}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons name="log-in-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
                  <Text style={styles.loginButtonText}>SIGN IN</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Footer Links */}
          <View style={styles.footerLinks}>
            <Text style={styles.forgotText}>Forgot your Password? </Text>
            <TouchableOpacity onPress={() => console.log('Reset')}>
              <Text style={styles.resetText}>🔑 Reset Here!</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.createAccountContainer}>
            <Text style={styles.newAccountText}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('CreateAccount')}>
              <Text style={styles.createAccountText}>Create Account</Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>

      {/* Copyright Footer */}
      <View style={styles.copyrightContainer}>
        <Text style={styles.copyrightText}>© 2026 Informal Jobs Hub. All rights Reserved.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f0f4f8', // Light blue-grey background
  },
  scrollContainer: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#4CAF50', // Your app's green theme
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  appTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1a5276', // Dark blue
    letterSpacing: 1,
  },
  portalTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2980b9', // Medium blue
    marginTop: 5,
    letterSpacing: 0.5,
  },
  card: {
    width: '100%',
    maxWidth: 450, // Keeps the card narrow on large web screens
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#e1e8ed',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 25,
    letterSpacing: 0.5,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#dce4ec',
    borderRadius: 6,
    paddingHorizontal: 15,
    marginBottom: 18,
    height: 50,
    backgroundColor: '#fbfcfd',
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: '#333',
    outlineStyle: 'none', // Removes the blue outline on web
  },
  eyeIcon: {
    padding: 5,
  },
  loginButton: {
    flexDirection: 'row',
    backgroundColor: '#1f6a8a', // Teal/Dark blue button (from screenshot)
    borderRadius: 6,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  footerLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 25,
    marginBottom: 15,
  },
  forgotText: {
    color: '#1a5276',
    fontSize: 14,
    fontWeight: '600',
  },
  resetText: {
    color: '#2980b9',
    fontSize: 14,
    fontWeight: 'bold',
  },
  createAccountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  newAccountText: {
    color: '#555',
    fontSize: 14,
  },
  createAccountText: {
    color: '#1f6a8a',
    fontSize: 14,
    fontWeight: 'bold',
  },
  copyrightContainer: {
    paddingVertical: 20,
    alignItems: 'center',
    backgroundColor: '#f0f4f8',
  },
  copyrightText: {
    color: '#7f8c8d',
    fontSize: 13,
  },
});
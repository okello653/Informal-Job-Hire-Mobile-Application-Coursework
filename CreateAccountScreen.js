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
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';

// ✅ Universal API URL
const BASE_URL = Platform.OS === 'web' 
  ? 'http://localhost/Jobs/backend' 
  : 'http://10.34.140.50/Jobs/backend';

const API_URL = `${BASE_URL}/register.php`;

export default function CreateAccountScreen({ navigation }) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('');
  const [role, setRole] = useState('worker');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [phoneError, setPhoneError] = useState('');
  const [loading, setLoading] = useState(false);

  const validatePhone = (text) => {
    setPhone(text);
    if (text.length === 0) setPhoneError('Please enter your phone number');
    else if (text.length !== 10) setPhoneError('Enter exactly 10 digits');
    else setPhoneError('');
  };

  const validateForm = () => {
    if (!fullName.trim()) return Alert.alert('Error', 'Please enter your full name'), false;
    if (!phone || phone.length !== 10) return setPhoneError('Please enter a valid 10-digit phone number'), false;
    if (!location.trim()) return Alert.alert('Error', 'Please enter your location'), false;
    if (!password || password.length < 6) return Alert.alert('Error', 'Password must be at least 6 characters'), false;
    if (password !== confirmPassword) return Alert.alert('Error', 'Passwords do not match'), false;
    return true;
  };

  const handleCreateAccount = async () => {
    if (!validateForm()) return;

    setLoading(true);

    const userData = {
      full_name: fullName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      location: location.trim(),
      role: role,
      password: password,
    };

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(userData),
      });

      const result = await response.json();

      if (response.ok) {
        Alert.alert('Success', 'Account created successfully!', [
          { text: 'OK', onPress: () => navigation.navigate('Login') },
        ]);
      } else {
        Alert.alert('Error', result.message || 'Something went wrong');
      }
    } catch (error) {
      console.error('Network error:', error);
      Alert.alert('Network Error', 'Could not connect to the server.');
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
              <Ionicons name="person-add" size={36} color="#fff" />
            </View>
            <Text style={styles.appTitle}>Create Account</Text>
            <Text style={styles.portalTitle}>Join the Informal Jobs Hub</Text>
          </View>

          {/* Card */}
          <View style={styles.card}>
            
            {/* Full Name */}
            <View style={styles.inputWrapper}>
              <Ionicons name="person-outline" size={20} color="#888" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Full Name"
                placeholderTextColor="#aaa"
                value={fullName}
                onChangeText={setFullName}
              />
            </View>

            {/* Phone */}
            <View style={[styles.inputWrapper, phoneError ? styles.inputWrapperError : null]}>
              <Ionicons name="call-outline" size={20} color={phoneError ? '#e53935' : '#888'} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, phoneError ? { color: '#e53935' } : null]}
                placeholder="Phone Number (10 digits)"
                placeholderTextColor="#aaa"
                keyboardType="phone-pad"
                maxLength={10}
                value={phone}
                onChangeText={validatePhone}
              />
            </View>
            {phoneError ? <Text style={styles.errorText}>{phoneError}</Text> : null}

            {/* Email */}
            <View style={styles.inputWrapper}>
              <Ionicons name="mail-outline" size={20} color="#888" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Email (Optional)"
                placeholderTextColor="#aaa"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
            </View>

            {/* Location */}
            <View style={styles.inputWrapper}>
              <Ionicons name="location-outline" size={20} color="#888" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Location (e.g. Gulu)"
                placeholderTextColor="#aaa"
                value={location}
                onChangeText={setLocation}
              />
            </View>

            {/* Role Selection */}
            <Text style={styles.label}>I am registering as a:</Text>
            <View style={styles.roleRow}>
              <TouchableOpacity 
                style={[styles.roleBtn, role === 'worker' && styles.roleBtnActive]} 
                onPress={() => setRole('worker')}
              >
                <FontAwesome5 name="tools" size={16} color={role === 'worker' ? '#fff' : '#555'} />
                <Text style={[styles.roleText, role === 'worker' && styles.roleTextActive]}>Worker</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.roleBtn, role === 'client' && styles.roleBtnActive]} 
                onPress={() => setRole('client')}
              >
                <MaterialCommunityIcons name="office-building" size={18} color={role === 'client' ? '#fff' : '#555'} />
                <Text style={[styles.roleText, role === 'client' && styles.roleTextActive]}>Client</Text>
              </TouchableOpacity>
            </View>

            {/* Password */}
            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={20} color="#888" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Password (min 6 chars)"
                placeholderTextColor="#aaa"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                <Ionicons name={showPassword ? 'eye-outline' : 'eye-off-outline'} size={20} color="#888" />
              </TouchableOpacity>
            </View>

            {/* Confirm Password */}
            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={20} color="#888" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Confirm Password"
                placeholderTextColor="#aaa"
                secureTextEntry={!showConfirmPassword}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />
              <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)} style={styles.eyeIcon}>
                <Ionicons name={showConfirmPassword ? 'eye-outline' : 'eye-off-outline'} size={20} color="#888" />
              </TouchableOpacity>
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              style={[styles.createButton, loading && { opacity: 0.7 }]}
              onPress={handleCreateAccount}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons name="checkmark-circle-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
                  <Text style={styles.createButtonText}>CREATE ACCOUNT</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Footer Links */}
          <View style={styles.footerLinks}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginText}>Sign In Here</Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f0f4f8', // Same background as login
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
    marginBottom: 25,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#1f6a8a', // Blue theme for registration
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
    shadowColor: '#1f6a8a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  appTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1a5276',
    letterSpacing: 1,
  },
  portalTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2980b9',
    marginTop: 5,
    letterSpacing: 0.5,
  },
  card: {
    width: '100%',
    maxWidth: 450, // Centered web layout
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
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#dce4ec',
    borderRadius: 6,
    paddingHorizontal: 15,
    marginBottom: 14,
    height: 50,
    backgroundColor: '#fbfcfd',
  },
  inputWrapperError: {
    borderColor: '#e53935',
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: '#333',
    outlineStyle: 'none', // Removes web blue outline
  },
  eyeIcon: {
    padding: 5,
  },
  errorText: {
    color: '#e53935',
    fontSize: 12,
    marginTop: -10,
    marginBottom: 10,
    marginLeft: 5,
  },
  label: {
    fontSize: 14,
    color: '#555',
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 4,
  },
  roleRow: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 10,
  },
  roleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderWidth: 1,
    borderColor: '#dce4ec',
    borderRadius: 6,
    backgroundColor: '#fbfcfd',
  },
  roleBtnActive: {
    backgroundColor: '#1f6a8a',
    borderColor: '#1f6a8a',
  },
  roleText: {
    color: '#555',
    fontWeight: '600',
    marginLeft: 6,
  },
  roleTextActive: {
    color: '#fff',
  },
  createButton: {
    flexDirection: 'row',
    backgroundColor: '#1f6a8a', // Blue button
    borderRadius: 6,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 15,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  footerLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 25,
  },
  footerText: {
    color: '#1a5276',
    fontSize: 14,
    fontWeight: '600',
  },
  loginText: {
    color: '#2980b9',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, SafeAreaView, ScrollView, Alert, ActivityIndicator, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// ✅ Universal API URL
const BASE_URL = Platform.OS === 'web' ? 'http://localhost/Jobs/backend' : 'http://10.34.140.50/Jobs/backend';
const API_URL = `${BASE_URL}/admin_add_user.php`;

export default function AdminAddUserScreen({ navigation }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('worker');
  const [loading, setLoading] = useState(false);

  const handleAdd = async () => {
    if (!name || !phone || !password) return Alert.alert('Error', 'Please fill all required fields');
    setLoading(true);
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: name, phone, password, role }),
      });
      const result = await res.json();
      if (result.success) {
        Alert.alert('Success', 'User added successfully');
        navigation.goBack();
      } else Alert.alert('Error', result.message);
    } catch (err) {
      Alert.alert('Network Error', 'Could not connect');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add User</Text>
        <View style={{ width: 26 }} />
      </View>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.label}>Full Name</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="John Doe" />
        <Text style={styles.label}>Phone Number</Text>
        <TextInput style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" maxLength={10} placeholder="0700000000" />
        <Text style={styles.label}>Password</Text>
        <TextInput style={styles.input} value={password} onChangeText={setPassword} secureTextEntry placeholder="******" />
        <Text style={styles.label}>Role</Text>
        <View style={styles.roleRow}>
          <TouchableOpacity style={[styles.roleBtn, role === 'worker' && styles.roleBtnActive]} onPress={() => setRole('worker')}>
            <Text style={[styles.roleText, role === 'worker' && styles.roleTextActive]}>Worker</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.roleBtn, role === 'client' && styles.roleBtnActive]} onPress={() => setRole('client')}>
            <Text style={[styles.roleText, role === 'client' && styles.roleTextActive]}>Client</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.btn} onPress={handleAdd} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Create User</Text>}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f7faf7' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#8E24AA', paddingHorizontal: 16, paddingVertical: 18 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  container: { padding: 20 },
  label: { fontSize: 14, color: '#333', fontWeight: '600', marginBottom: 6, marginTop: 14 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd', borderRadius: 10, paddingHorizontal: 14, height: 48 },
  roleRow: { flexDirection: 'row', marginTop: 8 },
  roleBtn: { flex: 1, padding: 12, borderWidth: 1, borderColor: '#ccc', borderRadius: 10, alignItems: 'center', marginRight: 8 },
  roleBtnActive: { backgroundColor: '#8E24AA', borderColor: '#8E24AA' },
  roleText: { color: '#555', fontWeight: '600' },
  roleTextActive: { color: '#fff' },
  btn: { backgroundColor: '#8E24AA', paddingVertical: 14, borderRadius: 10, alignItems: 'center', marginTop: 30 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
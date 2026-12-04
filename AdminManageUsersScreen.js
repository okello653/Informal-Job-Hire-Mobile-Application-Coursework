import React, { useState, useCallback } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, SafeAreaView, Alert, ActivityIndicator, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

// ✅ Universal API URL
const BASE_URL = Platform.OS === 'web' ? 'http://localhost/Jobs/backend' : 'http://10.34.140.50/Jobs/backend';
const API_URL = `${BASE_URL}/admin_manage_data.php?type=users`;
const DELETE_URL = `${BASE_URL}/admin_delete_user.php`;

export default function AdminManageUsersScreen({ navigation }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch(API_URL);
      const result = await res.json();
      if (result.success) setUsers(result.data);
      else Alert.alert('Server Error', result.message);
    } catch (err) {
      Alert.alert('Network Error', 'Could not connect to the server.');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchUsers(); }, []));

  const handleDelete = (id) => {
    Alert.alert('Delete User', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            const res = await fetch(DELETE_URL, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ user_id: id }),
            });
            const result = await res.json();
            if (result.success) fetchUsers();
          } catch (err) { Alert.alert('Error', 'Could not delete'); }
      }},
    ]);
  };

  const renderUser = ({ item }) => (
    <View style={styles.card}>
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{item.full_name}</Text>
        <Text style={styles.detail}>{item.phone} • {item.role.toUpperCase()}</Text>
      </View>
      <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.deleteBtn}>
        <Ionicons name="trash" size={20} color="#e53935" />
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Manage Users</Text>
        <View style={{ width: 26 }} />
      </View>
      {loading ? <ActivityIndicator size="large" color="#8E24AA" style={{ marginTop: 40 }} /> : (
        <FlatList data={users} keyExtractor={(item) => item.id.toString()} renderItem={renderUser} contentContainerStyle={{ padding: 16 }} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f7faf7' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#8E24AA', paddingHorizontal: 16, paddingVertical: 18 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  card: { flexDirection: 'row', backgroundColor: '#fff', padding: 16, borderRadius: 12, marginBottom: 10, alignItems: 'center', borderWidth: 1, borderColor: '#eee' },
  name: { fontSize: 16, fontWeight: 'bold', color: '#222' },
  detail: { fontSize: 13, color: '#888', marginTop: 4 },
  deleteBtn: { padding: 8, backgroundColor: '#FFEBEE', borderRadius: 8 },
});
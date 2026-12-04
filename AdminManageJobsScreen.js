import React, { useState, useCallback } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, SafeAreaView, Alert, ActivityIndicator, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

// ✅ Universal API URL
const BASE_URL = Platform.OS === 'web' ? 'http://localhost/Jobs/backend' : 'http://10.34.140.50/Jobs/backend';
const API_URL = `${BASE_URL}/admin_manage_data.php?type=jobs`;
const DELETE_URL = `${BASE_URL}/delete_job.php`;

export default function AdminManageJobsScreen({ navigation }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const res = await fetch(API_URL);
      const result = await res.json();
      if (result.success) setJobs(result.data);
      else Alert.alert('Server Error', result.message);
    } catch (err) {
      Alert.alert('Network Error', 'Could not connect to the server.');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchJobs(); }, []));

  const handleDelete = (id) => {
    Alert.alert('Delete Job', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            const res = await fetch(DELETE_URL, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ job_id: id }),
            });
            const result = await res.json();
            if (result.success) fetchJobs();
          } catch (err) { Alert.alert('Error', 'Could not delete'); }
      }},
    ]);
  };

  const renderJob = ({ item }) => (
    <View style={styles.card}>
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.detail}>{item.location} • UGX {item.pay}</Text>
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
        <Text style={styles.headerTitle}>Manage Jobs</Text>
        <View style={{ width: 26 }} />
      </View>
      {loading ? <ActivityIndicator size="large" color="#8E24AA" style={{ marginTop: 40 }} /> : (
        <FlatList data={jobs} keyExtractor={(item) => item.id.toString()} renderItem={renderJob} contentContainerStyle={{ padding: 16 }} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f7faf7' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#8E24AA', paddingHorizontal: 16, paddingVertical: 18 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  card: { flexDirection: 'row', backgroundColor: '#fff', padding: 16, borderRadius: 12, marginBottom: 10, alignItems: 'center', borderWidth: 1, borderColor: '#eee' },
  title: { fontSize: 16, fontWeight: 'bold', color: '#222' },
  detail: { fontSize: 13, color: '#888', marginTop: 4 },
  deleteBtn: { padding: 8, backgroundColor: '#FFEBEE', borderRadius: 8 },
});
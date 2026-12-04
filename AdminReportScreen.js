import React, { useState, useCallback } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, SafeAreaView, ScrollView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

// ✅ Universal API URL
const BASE_URL = Platform.OS === 'web' ? 'http://localhost/Jobs/backend' : 'http://10.34.140.50/Jobs/backend';
const USERS_URL = `${BASE_URL}/admin_manage_data.php?type=users`;
const JOBS_URL = `${BASE_URL}/admin_manage_data.php?type=jobs`;

export default function AdminReportScreen({ navigation }) {
  const [stats, setStats] = useState({ users: 0, jobs: 0, apps: 0 });

  const fetchStats = async () => {
    try {
      const uRes = await fetch(USERS_URL);
      const jRes = await fetch(JOBS_URL);
      const uData = await uRes.json();
      const jData = await jRes.json();

      setStats({
        users: uData.success ? uData.data.length : 0,
        jobs: jData.success ? jData.data.length : 0,
        apps: 0, // Placeholder for applications count
      });
    } catch (err) {
      console.error(err);
    }
  };

  useFocusEffect(useCallback(() => { fetchStats(); }, []));

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>System Report</Text>
        <View style={{ width: 26 }} />
      </View>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.reportCard}>
          <Text style={styles.reportTitle}>Platform Overview</Text>
          <View style={styles.row}><Text style={styles.label}>Total Users:</Text><Text style={styles.value}>{stats.users}</Text></View>
          <View style={styles.row}><Text style={styles.label}>Total Jobs:</Text><Text style={styles.value}>{stats.jobs}</Text></View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f7faf7' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#8E24AA', paddingHorizontal: 16, paddingVertical: 18 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  container: { padding: 20 },
  reportCard: { backgroundColor: '#fff', padding: 20, borderRadius: 16, borderWidth: 1, borderColor: '#eee', elevation: 2 },
  reportTitle: { fontSize: 18, fontWeight: 'bold', color: '#222', marginBottom: 20 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  label: { fontSize: 15, color: '#555' },
  value: { fontSize: 16, fontWeight: 'bold', color: '#8E24AA' },
});
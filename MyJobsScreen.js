import React, { useState, useCallback } from 'react';
import {
  StyleSheet, Text, View, ScrollView, TouchableOpacity, SafeAreaView,
  StatusBar, ActivityIndicator, RefreshControl, Alert, Platform,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

// ✅ Universal API URL
const BASE_URL = Platform.OS === 'web' ? 'http://localhost/Jobs/backend' : 'http://10.34.140.50/Jobs/backend';
const API_URL    = `${BASE_URL}/get_jobs.php`;
const DELETE_URL = `${BASE_URL}/delete_job.php`;

const CATEGORY_STYLES = {
  cleaning:   { icon: 'broom',       color: '#7CB342', bg: '#F1F8E9' },
  painting:   { icon: 'palette',     color: '#FB8C00', bg: '#FFF3E0' },
  gardening:  { icon: 'leaf',        color: '#43A047', bg: '#E8F5E9' },
  plumbing:   { icon: 'pipe-wrench', color: '#039BE5', bg: '#E1F5FE' },
  electrical: { icon: 'flash',       color: '#FDD835', bg: '#FFFDE7' },
  moving:     { icon: 'truck',       color: '#8E24AA', bg: '#F3E5F5' },
};

const DEFAULT_CATEGORY = { icon: 'briefcase', color: '#607D8B', bg: '#ECEFF1' };

const formatDeadline = (deadline) => {
  if (!deadline) return '';
  const today = new Date();
  const end = new Date(deadline);
  const days = Math.ceil((end - today) / (1000 * 60 * 60 * 24));
  if (days < 0) return 'Expired';
  if (days === 0) return 'Today';
  if (days === 1) return '1 day';
  return `${days} days`;
};

export default function MyJobsScreen({ navigation, route }) {
  const userName = route?.params?.userName || 'Client';
  const userId   = route?.params?.userId;
  
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('all');
  const [deletingId, setDeletingId] = useState(null);

  const fetchJobs = async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    try {
      const res = await fetch(API_URL);
      const result = await res.json();
      if (res.ok && result.success) setJobs(result.jobs || []);
    } catch (error) {
      console.error('Fetch jobs error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchJobs(); }, []));

  const onRefresh = () => { setRefreshing(true); fetchJobs(false); };

  // ✅ Trigger delete confirmation
  const confirmDelete = (job) => {
    Alert.alert('Delete Job', `Are you sure you want to delete "${job.title}"? This action cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => performDelete(job.id) },
    ]);
  };

  // ✅ Perform the actual delete request with deep debugging for the web
  const performDelete = async (jobId) => {
    setDeletingId(jobId);
    console.log("=== 🗑️ STARTING DELETE PROCESS ===");
    console.log("Job ID:", jobId);
    console.log("URL:", DELETE_URL);

    try {
      const response = await fetch(DELETE_URL, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json', 
          'Accept': 'application/json' 
        },
        body: JSON.stringify({ job_id: jobId }),
      });

      console.log("Response Status:", response.status);
      
      // Read as text first to avoid crashing on HTML error pages
      const textData = await response.text();
      console.log("Raw Server Response:", textData);

      if (!response.ok) {
        throw new Error(`Server responded with status ${response.status}. Check console for details.`);
      }

      // Try to parse the JSON
      let result;
      try {
        result = JSON.parse(textData);
      } catch (parseError) {
        throw new Error("The server did not return valid JSON. It returned HTML (likely a PHP error or CORS block). Check the browser console.");
      }

      if (result.success) {
        setJobs((prev) => prev.filter((j) => j.id !== jobId));
        Alert.alert('Deleted', 'The job has been removed.');
      } else {
        Alert.alert('Error', result.message || 'Server returned failure.');
      }

    } catch (error) {
      console.error("🚨 DELETE FAILED:", error);
      Alert.alert('Delete Failed', error.message);
    } finally {
      setDeletingId(null);
      console.log("=== 🏁 DELETE PROCESS ENDED ===");
    }
  };

  const filteredJobs = filter === 'all' ? jobs : jobs.filter((j) => (j.status || 'open') === filter);
  const counts = {
    all: jobs.length,
    open: jobs.filter((j) => (j.status || 'open') === 'open').length,
    completed: jobs.filter((j) => j.status === 'completed').length,
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar backgroundColor="#4CAF50" barStyle="light-content" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Jobs</Text>
        <TouchableOpacity onPress={() => navigation.navigate('PostJob', { userName, userId })}>
          <Ionicons name="add-circle" size={28} color="#fff" />
        </TouchableOpacity>
      </View>

      <View style={styles.filterRow}>
        {[
          { key: 'all', label: `All (${counts.all})` },
          { key: 'open', label: `Open (${counts.open})` },
          { key: 'completed', label: `Completed (${counts.completed})` },
        ].map((f) => (
          <TouchableOpacity key={f.key} style={[styles.filterChip, filter === f.key && styles.filterChipActive]} onPress={() => setFilter(f.key)}>
            <Text style={[styles.filterText, filter === f.key && styles.filterTextActive]}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.body} contentContainerStyle={{ paddingBottom: 40, paddingTop: 12 }} showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4CAF50']} tintColor="#4CAF50" />}
      >
        {loading && <View style={styles.centerBox}><ActivityIndicator size="large" color="#4CAF50" /><Text style={styles.loadingText}>Loading jobs...</Text></View>}

        {!loading && filteredJobs.length === 0 && (
          <View style={styles.emptyBox}>
            <MaterialCommunityIcons name="briefcase-outline" size={60} color="#ccc" />
            <Text style={styles.emptyTitle}>No jobs found</Text>
          </View>
        )}

        {!loading && filteredJobs.map((job) => {
            const catStyle = CATEGORY_STYLES[job.category] || DEFAULT_CATEGORY;
            const daysLabel = formatDeadline(job.deadline);
            const status = job.status || 'open';
            const isDeleting = deletingId === job.id;
            const isExpired = daysLabel === 'Expired';

            return (
              <View key={job.id} style={styles.card}>
                <TouchableOpacity activeOpacity={0.85} onPress={() => navigation.navigate('JobDetails', { jobId: job.id, userName, userId })}>
                  <View style={styles.cardHeader}>
                    <View style={[styles.jobIconBox, { backgroundColor: catStyle.bg }]}>
                      <MaterialCommunityIcons name={catStyle.icon} size={30} color={catStyle.color} />
                    </View>
                    <View style={styles.jobInfo}>
                      <Text style={styles.jobTitle} numberOfLines={1}>{job.title}</Text>
                      <View style={styles.jobMeta}>
                        <Ionicons name="location-outline" size={14} color="#888" />
                        <Text style={styles.jobLocation}>{job.location}</Text>
                        <Text style={styles.jobPay}>{'  '}UGX {Number(job.pay).toLocaleString()}</Text>
                      </View>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color="#4CAF50" />
                  </View>
                  
                  <View style={styles.badgeRow}>
                    <View style={[styles.daysBadge, isExpired && { backgroundColor: '#FFEBEE' }]}>
                      <Ionicons name="time-outline" size={12} color={isExpired ? '#C62828' : '#EF6C00'} />
                      <Text style={[styles.daysText, isExpired && { color: '#C62828' }]}>{daysLabel}</Text>
                    </View>
                    <View style={[styles.statusBadge, status === 'completed' ? styles.statusCompleted : styles.statusOpen]}>
                      <Text style={[styles.statusText, status === 'completed' ? styles.statusTextCompleted : styles.statusTextOpen]}>
                        {status === 'completed' ? 'Completed' : 'Open'}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>

                <View style={styles.actionRow}>
                  <TouchableOpacity style={styles.editButton} onPress={() => navigation.navigate('PostJob', { userName, userId, jobId: job.id })} disabled={isDeleting}>
                    <Ionicons name="create-outline" size={16} color="#1976D2" />
                    <Text style={styles.editText}>Edit</Text>
                  </TouchableOpacity>

                  <TouchableOpacity style={[styles.deleteButton, isDeleting && { opacity: 0.5 }]} onPress={() => confirmDelete(job)} disabled={isDeleting}>
                    {isDeleting ? <ActivityIndicator size="small" color="#e53935" /> : (
                      <><Ionicons name="trash-outline" size={16} color="#e53935" /><Text style={styles.deleteText}>Delete</Text></>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.viewAppsButton} onPress={() => navigation.navigate('JobDetails', { jobId: job.id, userName, userId })} disabled={isDeleting}>
                    <Ionicons name="people-outline" size={16} color="#fff" />
                    <Text style={styles.viewAppsText}>Applicants</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#4CAF50' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#4CAF50', paddingHorizontal: 16, paddingVertical: 18 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  filterRow: { flexDirection: 'row', backgroundColor: '#4CAF50', paddingHorizontal: 16, paddingBottom: 14 },
  filterChip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', marginRight: 8 },
  filterChipActive: { backgroundColor: '#fff' },
  filterText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  filterTextActive: { color: '#4CAF50' },
  body: { flex: 1, backgroundColor: '#f7faf7' },
  centerBox: { alignItems: 'center', paddingVertical: 40 },
  loadingText: { color: '#888', marginTop: 8, fontSize: 13 },
  emptyBox: { alignItems: 'center', paddingHorizontal: 40, paddingVertical: 60 },
  emptyTitle: { fontSize: 16, fontWeight: 'bold', color: '#555', marginTop: 12 },
  card: { backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 12, padding: 14, borderRadius: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2, borderWidth: 1, borderColor: '#f1f1f1' },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  jobIconBox: { width: 54, height: 54, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  jobInfo: { flex: 1 },
  jobTitle: { fontSize: 16, fontWeight: 'bold', color: '#222' },
  jobMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  jobLocation: { fontSize: 13, color: '#888', marginLeft: 4 },
  jobPay: { fontSize: 13, color: '#4CAF50', fontWeight: '700' },
  badgeRow: { flexDirection: 'row', marginTop: 10 },
  daysBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF3E0', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4, marginRight: 8 },
  daysText: { fontSize: 11, color: '#EF6C00', fontWeight: '600', marginLeft: 4 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  statusOpen: { backgroundColor: '#E8F5E9' },
  statusCompleted: { backgroundColor: '#E1F5FE' },
  statusText: { fontSize: 11, fontWeight: '700' },
  statusTextOpen: { color: '#2E7D32' },
  statusTextCompleted: { color: '#0277BD' },
  actionRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#f0f0f0' },
  editButton: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#1976D2', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, flex: 1, justifyContent: 'center', marginRight: 6 },
  editText: { color: '#1976D2', fontWeight: '600', marginLeft: 4, fontSize: 13 },
  deleteButton: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#e53935', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, flex: 1, justifyContent: 'center', marginRight: 6 },
  deleteText: { color: '#e53935', fontWeight: '600', marginLeft: 4, fontSize: 13 },
  viewAppsButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#4CAF50', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, flex: 1.2, justifyContent: 'center' },
  viewAppsText: { color: '#fff', fontWeight: '600', marginLeft: 4, fontSize: 13 },
});
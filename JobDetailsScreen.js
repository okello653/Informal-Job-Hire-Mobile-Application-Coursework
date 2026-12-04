import React, { useState, useCallback } from 'react';
import {
  StyleSheet, Text, View, ScrollView, TouchableOpacity, SafeAreaView,
  StatusBar, ActivityIndicator, Alert, Platform,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

// ✅ Universal API URL
const BASE_URL = Platform.OS === 'web' ? 'http://localhost/Jobs/backend' : 'http://10.34.140.50/Jobs/backend';
const GET_URL    = `${BASE_URL}/get_job.php`;
const DELETE_URL = `${BASE_URL}/delete_job.php`;
const APPS_URL   = `${BASE_URL}/get_applications.php`;

const CATEGORY_STYLES = {
  cleaning:   { icon: 'broom',       color: '#7CB342', bg: '#F1F8E9' },
  painting:   { icon: 'palette',     color: '#FB8C00', bg: '#FFF3E0' },
  gardening:  { icon: 'leaf',        color: '#43A047', bg: '#E8F5E9' },
  plumbing:   { icon: 'pipe-wrench', color: '#039BE5', bg: '#E1F5FE' },
  electrical: { icon: 'flash',       color: '#FDD835', bg: '#FFFDE7' },
  moving:     { icon: 'truck',       color: '#8E24AA', bg: '#F3E5F5' },
};
const DEFAULT_CATEGORY = { icon: 'briefcase', color: '#607D8B', bg: '#ECEFF1' };

const formatDate = (dateStr) => {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
};

export default function JobDetailsScreen({ navigation, route }) {
  const { jobId, userName, userId } = route.params || {};

  const [job, setJob] = useState(null);
  const [applicantsCount, setApplicantsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  const fetchJob = async () => {
    try {
      const [jobRes, appsRes] = await Promise.all([
        fetch(`${GET_URL}?id=${jobId}`),
        fetch(`${APPS_URL}?job_id=${jobId}`),
      ]);
      const jobJson = await jobRes.json();
      const appsJson = await appsRes.json();

      if (jobRes.ok && jobJson.success) setJob(jobJson.job);
      else Alert.alert('Error', jobJson.message || 'Job not found', [{ text: 'OK', onPress: () => navigation.goBack() }]);

      if (appsRes.ok && appsJson.success) setApplicantsCount(appsJson.count || 0);
    } catch (err) {
      Alert.alert('Network Error', 'Could not load job details.', [{ text: 'OK', onPress: () => navigation.goBack() }]);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchJob(); }, [jobId]));

  const confirmDelete = () => {
    Alert.alert('Delete Job', `Are you sure you want to delete "${job.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: performDelete },
    ]);
  };

  const performDelete = async () => {
    setDeleting(true);
    try {
      const res = await fetch(DELETE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ job_id: job.id }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        Alert.alert('Deleted', 'The job has been removed.', [{ text: 'OK', onPress: () => navigation.goBack() }]);
      } else {
        Alert.alert('Error', result.message || 'Failed to delete');
      }
    } catch (err) {
      Alert.alert('Network Error', 'Could not delete the job.');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar backgroundColor="#4CAF50" barStyle="light-content" />
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={26} color="#fff" /></TouchableOpacity>
          <Text style={styles.headerTitle}>Job Details</Text>
          <View style={{ width: 26 }} />
        </View>
        <View style={styles.centerBox}><ActivityIndicator size="large" color="#4CAF50" /><Text style={styles.loadingText}>Loading...</Text></View>
      </SafeAreaView>
    );
  }

  if (!job) return null;

  const catStyle = CATEGORY_STYLES[job.category] || DEFAULT_CATEGORY;
  const status = job.status || 'open';
  const skillList = job.skills ? job.skills.split(',').map((s) => s.trim()).filter(Boolean) : [];

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar backgroundColor="#4CAF50" barStyle="light-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={26} color="#fff" /></TouchableOpacity>
        <Text style={styles.headerTitle}>Job Details</Text>
        <View style={{ width: 26 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <View style={styles.jobHeader}>
            <View style={[styles.iconBig, { backgroundColor: catStyle.bg }]}>
              <MaterialCommunityIcons name={catStyle.icon} size={40} color={catStyle.color} />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={styles.jobTitle}>{job.title}</Text>
              <View style={styles.metaRow}><Ionicons name="location-outline" size={14} color="#888" /><Text style={styles.metaText}>{job.location}</Text></View>
              <Text style={styles.payText}>UGX {Number(job.pay).toLocaleString()}</Text>
            </View>
            <View style={[styles.statusBadge, status === 'completed' ? styles.statusCompleted : styles.statusOpen]}>
              <Text style={[styles.statusText, status === 'completed' ? styles.statusTextCompleted : styles.statusTextOpen]}>{status === 'completed' ? 'Completed' : 'Open'}</Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Description</Text>
          <Text style={styles.bodyText}>{job.description}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Details</Text>
          <View style={styles.detailRow}>
            <View style={styles.detailItem}><MaterialIcons name="category" size={18} color="#4CAF50" /><Text style={styles.detailLabel}>Category</Text><Text style={styles.detailValue}>{job.category ? job.category.charAt(0).toUpperCase() + job.category.slice(1) : '-'}</Text></View>
            <View style={styles.detailItem}><Ionicons name="time-outline" size={18} color="#4CAF50" /><Text style={styles.detailLabel}>Duration</Text><Text style={styles.detailValue}>{job.duration}</Text></View>
          </View>
          <View style={styles.detailRow}>
            <View style={styles.detailItem}><Ionicons name="calendar-outline" size={18} color="#4CAF50" /><Text style={styles.detailLabel}>Deadline</Text><Text style={styles.detailValue}>{formatDate(job.deadline)}</Text></View>
            <View style={styles.detailItem}><Ionicons name="cloud-upload-outline" size={18} color="#4CAF50" /><Text style={styles.detailLabel}>Posted On</Text><Text style={styles.detailValue}>{formatDate(job.created_at)}</Text></View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Required Skills</Text>
          <View style={styles.skillsRow}>
            {skillList.length > 0 ? skillList.map((skill, i) => (
              <View key={i} style={styles.skillChip}><Ionicons name="checkmark-circle" size={14} color="#2E7D32" /><Text style={styles.skillText}>{skill}</Text></View>
            )) : <Text style={styles.bodyText}>No skills specified.</Text>}
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.rowCard}>
            <View style={[styles.iconRounded, { backgroundColor: '#F3E5F5' }]}><Ionicons name="people" size={26} color="#8E24AA" /></View>
            <View style={{ flex: 1, marginLeft: 12 }}><Text style={styles.rowTitle}>{applicantsCount} Applicant{applicantsCount === 1 ? '' : 's'}</Text><Text style={styles.rowSub}>Review and accept workers</Text></View>
            <TouchableOpacity style={[styles.openBtn, { backgroundColor: '#8E24AA' }]} onPress={() => navigation.navigate('Applicants', { jobId: job.id, jobTitle: job.title, userName, userId })}>
              <Text style={styles.openBtnText}>View</Text><Ionicons name="chevron-forward" size={16} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity style={styles.editBtn} onPress={() => navigation.navigate('PostJob', { userName, userId, jobId: job.id })} disabled={deleting}>
          <Ionicons name="create-outline" size={18} color="#1976D2" /><Text style={styles.editBtnText}>Edit Job</Text>
        </TouchableOpacity>

        {/* ✅ Delete Job Button */}
        <TouchableOpacity style={[styles.deleteBtn, deleting && { opacity: 0.6 }]} onPress={confirmDelete} disabled={deleting}>
          {deleting ? <ActivityIndicator size="small" color="#e53935" /> : <><Ionicons name="trash-outline" size={18} color="#e53935" /><Text style={styles.deleteBtnText}>Delete Job</Text></>}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f6f9f6' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#4CAF50', paddingHorizontal: 16, paddingVertical: 18 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  centerBox: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { marginTop: 12, color: '#666' },
  container: { padding: 16, paddingBottom: 40 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2, borderWidth: 1, borderColor: '#f1f1f1' },
  jobHeader: { flexDirection: 'row', alignItems: 'center' },
  iconBig: { width: 70, height: 70, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  jobTitle: { fontSize: 20, fontWeight: 'bold', color: '#222' },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  metaText: { fontSize: 13, color: '#888', marginLeft: 4 },
  payText: { fontSize: 16, color: '#4CAF50', fontWeight: '700', marginTop: 6 },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  statusOpen: { backgroundColor: '#E8F5E9' },
  statusCompleted: { backgroundColor: '#E1F5FE' },
  statusText: { fontSize: 12, fontWeight: '700' },
  statusTextOpen: { color: '#2E7D32' },
  statusTextCompleted: { color: '#0277BD' },
  sectionLabel: { fontSize: 13, color: '#4CAF50', fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 },
  bodyText: { fontSize: 14, color: '#444', lineHeight: 22 },
  detailRow: { flexDirection: 'row', marginTop: 6 },
  detailItem: { flex: 1, alignItems: 'flex-start' },
  detailLabel: { fontSize: 12, color: '#999', marginTop: 4 },
  detailValue: { fontSize: 14, color: '#222', fontWeight: '600', marginTop: 2 },
  skillsRow: { flexDirection: 'row', flexWrap: 'wrap' },
  skillChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#E8F5E9', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, marginRight: 6, marginBottom: 6 },
  skillText: { fontSize: 13, color: '#2E7D32', fontWeight: '600', marginLeft: 4 },
  rowCard: { flexDirection: 'row', alignItems: 'center' },
  iconRounded: { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  rowTitle: { fontSize: 15, fontWeight: '700', color: '#222' },
  rowSub: { fontSize: 12, color: '#888', marginTop: 2 },
  openBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  openBtnText: { color: '#fff', fontWeight: '700', marginRight: 4, fontSize: 13 },
  editBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#1976D2', paddingVertical: 14, borderRadius: 12, marginBottom: 10, backgroundColor: '#fff' },
  editBtnText: { color: '#1976D2', fontWeight: '700', fontSize: 15, marginLeft: 6 },
  deleteBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#e53935', paddingVertical: 14, borderRadius: 12, backgroundColor: '#fff' },
  deleteBtnText: { color: '#e53935', fontWeight: '700', fontSize: 15, marginLeft: 6 },
});
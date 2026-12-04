import React, { useState, useCallback } from 'react';
import {
  StyleSheet, Text, View, ScrollView, TouchableOpacity, StatusBar,
  ActivityIndicator, RefreshControl, Alert, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

// ✅ Universal API URL
const BASE_URL = Platform.OS === 'web' 
  ? 'http://localhost/Jobs/backend' 
  : 'http://10.34.140.50/Jobs/backend'; 

const JOBS_URL = `${BASE_URL}/get_jobs.php`;
const APPS_URL = `${BASE_URL}/get_applications.php`;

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

export default function ClientDashboard({ navigation, route }) {
  const userName = route?.params?.userName || 'Client';
  const userId   = route?.params?.userId;

  const [jobs, setJobs] = useState([]);
  const [applicantCounts, setApplicantCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    try {
      const jobsRes = await fetch(JOBS_URL);
      const jobsJson = await jobsRes.json();
      const jobList = jobsJson?.jobs || [];
      setJobs(jobList);

      const topJobs = jobList.slice(0, 10);
      const counts = {};
      await Promise.all(
        topJobs.map(async (j) => {
          try {
            const res = await fetch(`${APPS_URL}?job_id=${j.id}`);
            const json = await res.json();
            counts[j.id] = json?.count || 0;
          } catch {
            counts[j.id] = 0;
          }
        })
      );
      setApplicantCounts(counts);
    } catch (err) {
      console.error('Fetch dashboard data error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchData(); }, []));

  const onRefresh = () => { setRefreshing(true); fetchData(false); };

  // ✅ Logout Confirmation
  const handleLogout = () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out of your account?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Log Out', style: 'destructive', onPress: () => navigation.replace('Login') },
      ]
    );
  };

  const activeJobs = jobs.filter((j) => (j.status || 'open') === 'open').length;
  const completedJobs = jobs.filter((j) => j.status === 'completed').length;
  const totalApplicants = Object.values(applicantCounts).reduce((sum, n) => sum + n, 0);

  const openJobDetails = (job) => {
    navigation.navigate('JobDetails', { jobId: job.id, userName, userId });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar backgroundColor="#4CAF50" barStyle="light-content" />

      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => { if (navigation.canGoBack()) navigation.goBack(); else navigation.replace('Login'); }}>
            <Ionicons name="arrow-back" size={26} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Client Dashboard</Text>
          <View style={styles.headerIcons}>
            <TouchableOpacity style={styles.iconBtn}>
              <Ionicons name="notifications-outline" size={24} color="#fff" />
              <View style={styles.badge}><Text style={styles.badgeText}>1</Text></View>
            </TouchableOpacity>
            {/* ✅ Logout Button */}
            <TouchableOpacity style={styles.iconBtn} onPress={handleLogout}>
              <MaterialIcons name="logout" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.greeting}>Hello, {userName}! 👋</Text>
        <Text style={styles.subGreeting}>Find the right workers for your jobs</Text>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Ionicons name="briefcase-outline" size={24} color="#fff" />
            <Text style={styles.statNumber}>{activeJobs}</Text>
            <Text style={styles.statLabel}>Active Jobs</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="people-outline" size={24} color="#fff" />
            <Text style={styles.statNumber}>{totalApplicants}</Text>
            <Text style={styles.statLabel}>Applicants</Text>
          </View>
          <View style={styles.statCard}>
            <MaterialCommunityIcons name="check-all" size={24} color="#fff" />
            <Text style={styles.statNumber}>{completedJobs}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.body} contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4CAF50']} tintColor="#4CAF50" />}
      >
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickRow}>
          <TouchableOpacity style={[styles.quickCard, { backgroundColor: '#E3F2FD' }]} onPress={() => navigation.navigate('PostJob', { userName, userId })}>
            <Ionicons name="add-circle" size={28} color="#1976D2" />
            <Text style={[styles.quickText, { color: '#1976D2' }]}>Post Job</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.quickCard, { backgroundColor: '#FFF3E0' }]} onPress={() => navigation.navigate('MyJobs', { userName, userId })}>
            <Ionicons name="briefcase" size={26} color="#EF6C00" />
            <Text style={[styles.quickText, { color: '#EF6C00' }]}>My Jobs</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.quickCard, { backgroundColor: '#F3E5F5' }]} onPress={() => navigation.navigate('MyJobs', { userName, userId })}>
            <Ionicons name="people" size={26} color="#8E24AA" />
            <Text style={[styles.quickText, { color: '#8E24AA' }]}>Applicants</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.quickCard, { backgroundColor: '#E0F2F1' }]} onPress={() => navigation.navigate('Messages', { userName, userId })}>
            <Ionicons name="chatbubbles" size={26} color="#00796B" />
            <Text style={[styles.quickText, { color: '#00796B' }]}>Messages</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Job Posts</Text>
          <TouchableOpacity onPress={() => navigation.navigate('MyJobs', { userName, userId })}>
            <Text style={styles.manageAll}>Manage All →</Text>
          </TouchableOpacity>
        </View>

        {loading && <View style={styles.centerBox}><ActivityIndicator size="large" color="#4CAF50" /><Text style={styles.loadingText}>Loading jobs...</Text></View>}

        {!loading && jobs.length === 0 && (
          <View style={styles.emptyBox}>
            <MaterialCommunityIcons name="briefcase-outline" size={60} color="#ccc" />
            <Text style={styles.emptyTitle}>No jobs posted yet</Text>
            <TouchableOpacity style={styles.emptyButton} onPress={() => navigation.navigate('PostJob', { userName, userId })}>
              <Text style={styles.emptyButtonText}>Post Your First Job</Text>
            </TouchableOpacity>
          </View>
        )}

        {!loading && jobs.slice(0, 5).map((job) => {
            const catStyle = CATEGORY_STYLES[job.category] || DEFAULT_CATEGORY;
            const daysLabel = formatDeadline(job.deadline);
            const apps = applicantCounts[job.id] ?? 0;

            return (
              <TouchableOpacity key={job.id} style={styles.jobCard} activeOpacity={0.85} onPress={() => openJobDetails(job)}>
                <View style={[styles.jobIconBox, { backgroundColor: catStyle.bg }]}>
                  <MaterialCommunityIcons name={catStyle.icon} size={30} color={catStyle.color} />
                </View>
                <View style={styles.jobInfo}>
                  <Text style={styles.jobTitle} numberOfLines={1}>{job.title}</Text>
                  <View style={styles.jobMeta}>
                    <Ionicons name="location-outline" size={14} color="#888" />
                    <Text style={styles.jobLocation}>{job.location}</Text>
                    <Text style={styles.jobPay}>  UGX {Number(job.pay).toLocaleString()}</Text>
                  </View>
                </View>
                <View style={styles.jobRight}>
                  <View style={styles.daysBadge}><Text style={styles.daysText}>{daysLabel}</Text></View>
                  <View style={styles.appsBadge}><Text style={styles.appsText}>{apps} app{apps === 1 ? '' : 's'}</Text></View>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#4CAF50" />
              </TouchableOpacity>
            );
          })}
      </ScrollView>

      <View style={styles.tabBar}>
        <TouchableOpacity style={styles.tabItem} onPress={() => navigation.navigate('ClientDashboard', { userName, userId })}>
          <Ionicons name="home" size={22} color="#4CAF50" />
          <Text style={[styles.tabLabel, { color: '#4CAF50' }]}>Home</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabItem} onPress={() => navigation.navigate('PostJob', { userName, userId })}>
          <Ionicons name="add-circle-outline" size={22} color="#999" />
          <Text style={styles.tabLabel}>Post Job</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabItem} onPress={() => navigation.navigate('Messages', { userName, userId })}>
          <Ionicons name="chatbubble-outline" size={22} color="#999" />
          <Text style={styles.tabLabel}>Messages</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabItem}>
          <Ionicons name="business-outline" size={22} color="#999" />
          <Text style={styles.tabLabel}>Profile</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#4CAF50' },
  header: { backgroundColor: '#4CAF50', paddingHorizontal: 20, paddingTop: 10, paddingBottom: 30, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold', flex: 1, textAlign: 'center', marginHorizontal: 10 },
  headerIcons: { flexDirection: 'row', alignItems: 'center' },
  iconBtn: { marginLeft: 14, position: 'relative' },
  badge: { position: 'absolute', top: -4, right: -6, backgroundColor: '#F44336', borderRadius: 9, minWidth: 18, height: 18, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  greeting: { color: '#fff', fontSize: 28, fontWeight: 'bold' },
  subGreeting: { color: '#E8F5E9', fontSize: 14, marginTop: 6, marginBottom: 22 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  statCard: { flex: 1, backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: 16, paddingVertical: 14, alignItems: 'center', marginHorizontal: 4 },
  statNumber: { color: '#fff', fontSize: 22, fontWeight: 'bold', marginTop: 4 },
  statLabel: { color: '#E8F5E9', fontSize: 11, marginTop: 2, textAlign: 'center' },
  body: { flex: 1, backgroundColor: '#fff' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#222', marginHorizontal: 20, marginTop: 22 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginRight: 20 },
  manageAll: { color: '#4CAF50', fontSize: 14, fontWeight: '600' },
  quickRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, marginTop: 12 },
  quickCard: { width: '23%', aspectRatio: 0.9, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  quickText: { marginTop: 8, fontWeight: '600', fontSize: 11 },
  centerBox: { alignItems: 'center', paddingVertical: 40 },
  loadingText: { color: '#888', marginTop: 8, fontSize: 13 },
  emptyBox: { alignItems: 'center', paddingHorizontal: 40, paddingVertical: 40 },
  emptyTitle: { fontSize: 16, fontWeight: 'bold', color: '#555', marginTop: 12 },
  emptyButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#4CAF50', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 10, marginTop: 10 },
  emptyButtonText: { color: '#fff', fontWeight: 'bold' },
  jobCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', marginHorizontal: 16, marginTop: 12, padding: 14, borderRadius: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2, borderWidth: 1, borderColor: '#f1f1f1' },
  jobIconBox: { width: 54, height: 54, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  jobInfo: { flex: 1 },
  jobTitle: { fontSize: 16, fontWeight: 'bold', color: '#222' },
  jobMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  jobLocation: { fontSize: 13, color: '#888', marginLeft: 4 },
  jobPay: { fontSize: 13, color: '#4CAF50', fontWeight: '700' },
  jobRight: { alignItems: 'flex-end', marginRight: 4 },
  daysBadge: { backgroundColor: '#FFF3E0', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3, marginBottom: 6 },
  daysText: { fontSize: 11, color: '#EF6C00', fontWeight: '600' },
  appsBadge: { backgroundColor: '#F3E5F5', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  appsText: { fontSize: 11, color: '#8E24AA', fontWeight: '600' },
  tabBar: { flexDirection: 'row', backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#eee', paddingVertical: 8, paddingBottom: 20 },
  tabItem: { flex: 1, alignItems: 'center' },
  tabLabel: { fontSize: 11, color: '#999', marginTop: 3 },
});
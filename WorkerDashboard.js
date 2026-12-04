import React, { useState, useCallback, useRef } from 'react';
import {
  StyleSheet, Text, View, ScrollView, TouchableOpacity, StatusBar,
  ActivityIndicator, RefreshControl, Alert, TextInput, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

// ✅ Universal API URL
const BASE_URL = Platform.OS === 'web' 
  ? 'http://localhost/Jobs/backend' 
  : 'http://10.34.140.50/Jobs/backend'; 

const JOBS_URL    = `${BASE_URL}/get_jobs.php`;
const APPLY_URL   = `${BASE_URL}/apply_job.php`;
const MY_APPS_URL = `${BASE_URL}/get_worker_applications.php`;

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

export default function WorkerDashboard({ navigation, route }) {
  const userName = route?.params?.userName || 'Worker';
  const userId   = route?.params?.userId;
  const workerLocation = route?.params?.location || 'Gulu'; 

  const [jobs, setJobs] = useState([]);
  const [myApps, setMyApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [applyingId, setApplyingId] = useState(null);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('all');
  const searchInputRef = useRef(null);

  const fetchData = async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    try {
      const jobsRes = await fetch(JOBS_URL);
      const jobsJson = await jobsRes.json();
      if (jobsRes.ok && jobsJson.success) setJobs(jobsJson.jobs || []);

      if (userId) {
        const appsRes = await fetch(`${MY_APPS_URL}?worker_id=${userId}`);
        const appsJson = await appsRes.json();
        if (appsRes.ok && appsJson.success) setMyApps(appsJson.applications || []);
      }
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchData(); }, [userId]));

  const onRefresh = () => { setRefreshing(true); fetchData(false); };

  // ✅ Updated Apply Function with Error Catching for Web
  const applyToJob = async (jobId) => {
    if (!userId) return Alert.alert('Error', 'Your worker ID is missing. Please log out and log in again.');
    
    setApplyingId(jobId);
    console.log("=== 📝 STARTING APPLY PROCESS ===");

    try {
      const res = await fetch(APPLY_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ job_id: jobId, worker_id: userId }),
      });
      
      const textData = await res.text();
      console.log("Response Status:", res.status);
      console.log("Raw Server Response:", textData);

      let result;
      try {
        result = JSON.parse(textData);
      } catch (e) {
        throw new Error("Server returned HTML instead of JSON. Check browser console for CORS or PHP errors.");
      }

      if (res.ok && result.success) {
        Alert.alert('Applied!', 'Your application has been submitted.');
        fetchData(false);
      } else {
        Alert.alert('Notice', result.message || 'Could not apply.');
      }
    } catch (err) {
      console.error("🚨 APPLY FAILED:", err);
      Alert.alert('Network Error', err.message);
    } finally {
      setApplyingId(null);
      console.log("=== 🏁 APPLY PROCESS ENDED ===");
    }
  };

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

  const hasApplied = (jobId) => myApps.some((a) => a.job_id === jobId);
  const getApplicationStatus = (jobId) => {
    const app = myApps.find((a) => a.job_id === jobId);
    return app ? app.status : null;
  };

  const stats = {
    applications: myApps.length,
    accepted: myApps.filter((a) => a.status === 'accepted').length,
    completed: 0,
  };

  const filteredJobs = jobs.filter((j) => {
    const matchCat = filterCat === 'all' || j.category === filterCat;
    const q = search.trim().toLowerCase();
    const matchSearch = !q || j.title.toLowerCase().includes(q) || j.location.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const handleNearbyJobs = () => {
    setSearch(workerLocation);
    setFilterCat('all');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar backgroundColor="#4CAF50" barStyle="light-content" />

      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => { if (navigation.canGoBack()) navigation.goBack(); else navigation.replace('Login'); }}>
            <Ionicons name="arrow-back" size={26} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Worker Dashboard</Text>
          <View style={styles.headerIcons}>
            <TouchableOpacity style={styles.iconBtn}>
              <Ionicons name="notifications-outline" size={24} color="#fff" />
              <View style={styles.badge}><Text style={styles.badgeText}>1</Text></View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn} onPress={handleLogout}>
              <MaterialIcons name="logout" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.greeting}>Hello, {userName}! 👋</Text>
        <Text style={styles.subGreeting}>Ready to find your next job today?</Text>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <MaterialIcons name="description" size={24} color="#fff" />
            <Text style={styles.statNumber}>{stats.applications}</Text>
            <Text style={styles.statLabel}>Applications</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="checkmark-circle-outline" size={24} color="#fff" />
            <Text style={styles.statNumber}>{stats.accepted}</Text>
            <Text style={styles.statLabel}>Accepted</Text>
          </View>
          <View style={styles.statCard}>
            <MaterialCommunityIcons name="check-all" size={24} color="#fff" />
            <Text style={styles.statNumber}>{stats.completed}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
        </View>
      </View>

      <View style={styles.searchWrapper}>
        <Ionicons name="search" size={18} color="#888" />
        <TextInput
          ref={searchInputRef}
          style={styles.searchInput}
          placeholder="Search jobs by title or location"
          placeholderTextColor="#999"
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color="#888" />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView style={styles.body} contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4CAF50']} tintColor="#4CAF50" />}
      >
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickGrid}>
          <TouchableOpacity style={[styles.quickCard, { backgroundColor: '#E3F2FD' }]} onPress={() => searchInputRef.current?.focus()}>
            <Ionicons name="search" size={26} color="#1976D2" />
            <Text style={[styles.quickText, { color: '#1976D2' }]}>Find Jobs</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.quickCard, { backgroundColor: '#E0F2F1' }]} onPress={handleNearbyJobs}>
            <Ionicons name="location-sharp" size={26} color="#00796B" />
            <Text style={[styles.quickText, { color: '#00796B' }]}>Nearby Jobs</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.quickCard, { backgroundColor: '#FFF3E0' }]} onPress={() => navigation.navigate('MyApplications', { userName, userId })}>
            <Ionicons name="document-text" size={26} color="#EF6C00" />
            <Text style={[styles.quickText, { color: '#EF6C00' }]}>My Apps</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.quickCard, { backgroundColor: '#F3E5F5' }]} onPress={() => navigation.navigate('Messages', { userName, userId })}>
            <Ionicons name="chatbubbles" size={26} color="#8E24AA" />
            <Text style={[styles.quickText, { color: '#8E24AA' }]}>Messages</Text>
          </TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          <TouchableOpacity style={[styles.filterChip, filterCat === 'all' && styles.filterChipActive]} onPress={() => setFilterCat('all')}>
            <Text style={[styles.filterText, filterCat === 'all' && styles.filterTextActive]}>All</Text>
          </TouchableOpacity>
          {Object.keys(CATEGORY_STYLES).map((key) => (
            <TouchableOpacity key={key} style={[styles.filterChip, filterCat === key && styles.filterChipActive]} onPress={() => setFilterCat(key)}>
              <MaterialCommunityIcons name={CATEGORY_STYLES[key].icon} size={14} color="#4CAF50" />
              <Text style={[styles.filterText, filterCat === key && styles.filterTextActive, { marginLeft: 4 }]}>{key.charAt(0).toUpperCase() + key.slice(1)}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Jobs Near You</Text>
          <Text style={styles.jobCount}>{filteredJobs.length} found</Text>
        </View>

        {loading && <View style={styles.centerBox}><ActivityIndicator size="large" color="#4CAF50" /><Text style={styles.loadingText}>Loading jobs...</Text></View>}

        {!loading && filteredJobs.length === 0 && (
          <View style={styles.emptyBox}>
            <MaterialCommunityIcons name="briefcase-search-outline" size={60} color="#ccc" />
            <Text style={styles.emptyTitle}>No jobs found</Text>
          </View>
        )}

        {!loading && filteredJobs.map((job) => {
            const catStyle = CATEGORY_STYLES[job.category] || DEFAULT_CATEGORY;
            const daysLabel = formatDeadline(job.deadline);
            const applied = hasApplied(job.id);
            const status = getApplicationStatus(job.id);
            const isApplying = applyingId === job.id;
            const isExpired = daysLabel === 'Expired';

            return (
              <View key={job.id} style={styles.jobCard}>
                <View style={[styles.jobIconBox, { backgroundColor: catStyle.bg }]}>
                  <MaterialCommunityIcons name={catStyle.icon} size={28} color={catStyle.color} />
                </View>
                <View style={styles.jobInfo}>
                  <Text style={styles.jobTitle} numberOfLines={1}>{job.title}</Text>
                  <View style={styles.jobMeta}>
                    <Ionicons name="location-outline" size={13} color="#888" />
                    <Text style={styles.jobLocation}>{job.location}</Text>
                  </View>
                  <View style={styles.jobMeta}>
                    <MaterialIcons name="attach-money" size={13} color="#4CAF50" />
                    <Text style={styles.jobPay}>UGX {Number(job.pay).toLocaleString()}</Text>
                    <Text style={styles.jobDays}>  • {daysLabel}</Text>
                  </View>
                </View>
                {applied ? (
                  <View style={[styles.appliedBadge, status === 'accepted' && styles.appliedAccepted, status === 'rejected' && styles.appliedRejected]}>
                    <Ionicons name={status === 'accepted' ? 'checkmark-circle' : status === 'rejected' ? 'close-circle' : 'time-outline'} size={12} color={status === 'accepted' ? '#2E7D32' : status === 'rejected' ? '#C62828' : '#F57C00'} />
                    <Text style={[styles.appliedText, status === 'accepted' && { color: '#2E7D32' }, status === 'rejected' && { color: '#C62828' }]}>
                      {status === 'accepted' ? 'Accepted' : status === 'rejected' ? 'Rejected' : 'Pending'}
                    </Text>
                  </View>
                ) : (
                  <TouchableOpacity style={[styles.applyBtn, (isApplying || isExpired) && { opacity: 0.5 }]} onPress={() => applyToJob(job.id)} disabled={isApplying || isExpired}>
                    {isApplying ? <ActivityIndicator size="small" color="#fff" /> : (
                      <><Ionicons name="send-outline" size={14} color="#fff" /><Text style={styles.applyText}>{isExpired ? 'Expired' : 'Apply'}</Text></>
                    )}
                  </TouchableOpacity>
                )}
              </View>
            );
          })}
      </ScrollView>

      <View style={styles.tabBar}>
        <TouchableOpacity style={styles.tabItem}><Ionicons name="home" size={22} color="#4CAF50" /><Text style={[styles.tabLabel, { color: '#4CAF50' }]}>Home</Text></TouchableOpacity>
        <TouchableOpacity style={styles.tabItem}><Ionicons name="briefcase-outline" size={22} color="#999" /><Text style={styles.tabLabel}>Jobs</Text></TouchableOpacity>
        <TouchableOpacity style={styles.tabItem} onPress={() => navigation.navigate('MyApplications', { userName, userId })}><Ionicons name="document-text-outline" size={22} color="#999" /><Text style={styles.tabLabel}>My Apps</Text></TouchableOpacity>
        <TouchableOpacity style={styles.tabItem}><Ionicons name="person-outline" size={22} color="#999" /><Text style={styles.tabLabel}>Profile</Text></TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#4CAF50' },
  header: { backgroundColor: '#4CAF50', paddingHorizontal: 20, paddingTop: 10, paddingBottom: 24, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold', flex: 1, textAlign: 'center', marginHorizontal: 10 },
  headerIcons: { flexDirection: 'row', alignItems: 'center' },
  iconBtn: { marginLeft: 14, position: 'relative' },
  badge: { position: 'absolute', top: -4, right: -6, backgroundColor: '#F44336', borderRadius: 9, minWidth: 18, height: 18, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  greeting: { color: '#fff', fontSize: 26, fontWeight: 'bold' },
  subGreeting: { color: '#E8F5E9', fontSize: 14, marginTop: 6, marginBottom: 22 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  statCard: { flex: 1, backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: 16, paddingVertical: 14, alignItems: 'center', marginHorizontal: 4 },
  statNumber: { color: '#fff', fontSize: 22, fontWeight: 'bold', marginTop: 4 },
  statLabel: { color: '#E8F5E9', fontSize: 11, marginTop: 2, textAlign: 'center' },
  searchWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', marginHorizontal: 16, marginTop: -14, paddingHorizontal: 14, borderRadius: 12, height: 46, elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6, zIndex: 10 },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 14, color: '#333' },
  body: { flex: 1, backgroundColor: '#fff' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#222', marginHorizontal: 20, marginTop: 22 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginRight: 20 },
  jobCount: { fontSize: 13, color: '#888', marginTop: 22 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, marginTop: 12 },
  quickCard: { width: '46%', margin: '2%', borderRadius: 16, paddingVertical: 22, alignItems: 'center' },
  quickText: { marginTop: 8, fontWeight: '600', fontSize: 14 },
  filterRow: { paddingHorizontal: 16, marginTop: 12, paddingBottom: 4 },
  filterChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, backgroundColor: '#F1F1F1', marginRight: 8 },
  filterChipActive: { backgroundColor: '#E8F5E9', borderWidth: 1, borderColor: '#4CAF50' },
  filterText: { color: '#666', fontSize: 12, fontWeight: '600' },
  filterTextActive: { color: '#4CAF50' },
  centerBox: { alignItems: 'center', paddingVertical: 40 },
  loadingText: { color: '#888', marginTop: 8, fontSize: 13 },
  emptyBox: { alignItems: 'center', paddingHorizontal: 40, paddingVertical: 60 },
  emptyTitle: { fontSize: 16, fontWeight: 'bold', color: '#555', marginTop: 12 },
  jobCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', marginHorizontal: 16, marginTop: 10, padding: 12, borderRadius: 14, borderWidth: 1, borderColor: '#f1f1f1', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  jobIconBox: { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  jobInfo: { flex: 1 },
  jobTitle: { fontSize: 15, fontWeight: 'bold', color: '#222' },
  jobMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 3 },
  jobLocation: { fontSize: 12, color: '#888', marginLeft: 4 },
  jobPay: { fontSize: 12, color: '#4CAF50', fontWeight: '700', marginLeft: 4 },
  jobDays: { fontSize: 12, color: '#999' },
  applyBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#4CAF50', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  applyText: { color: '#fff', fontWeight: '700', fontSize: 12, marginLeft: 4 },
  appliedBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF8E1', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  appliedAccepted: { backgroundColor: '#E8F5E9' },
  appliedRejected: { backgroundColor: '#FFEBEE' },
  appliedText: { color: '#F57C00', fontWeight: '700', fontSize: 11, marginLeft: 4 },
  tabBar: { flexDirection: 'row', backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#eee', paddingVertical: 8, paddingBottom: 20 },
  tabItem: { flex: 1, alignItems: 'center' },
  tabLabel: { fontSize: 11, color: '#999', marginTop: 3 },
});
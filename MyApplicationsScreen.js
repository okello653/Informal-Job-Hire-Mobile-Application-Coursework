import React, { useState, useCallback } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, SafeAreaView, StatusBar, ActivityIndicator, RefreshControl, Alert, Platform } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

// ✅ Universal API URL
const BASE_URL = Platform.OS === 'web' ? 'http://localhost/Jobs/backend' : 'http://10.34.140.50/Jobs/backend';
const API_URL = `${BASE_URL}/get_worker_applications_details.php`;

const STATUS_STYLES = {
  pending:  { bg: '#FFF8E1', text: '#F57C00', label: 'Pending' },
  accepted: { bg: '#E8F5E9', text: '#2E7D32', label: 'Accepted' },
  rejected: { bg: '#FFEBEE', text: '#C62828', label: 'Rejected' },
};

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
};

export default function MyApplicationsScreen({ navigation, route }) {
  const { userId, userName } = route.params || {};
  
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchApps = async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    try {
      const res = await fetch(`${API_URL}?worker_id=${userId}`);
      const result = await res.json();
      if (res.ok && result.success) setApps(result.applications || []);
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchApps(); }, [userId]));

  const onRefresh = () => { setRefreshing(true); fetchApps(false); };

  const openChat = (app) => {
    if (!userId) return Alert.alert('Error', 'User ID missing.');
    navigation.navigate('Chat', {
      jobId: app.job_id,
      jobTitle: app.job_title,
      otherUserId: app.client_id,
      otherUserName: app.client_name,
      currentUserId: userId,
      currentUserName: userName,
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar backgroundColor="#4CAF50" barStyle="light-content" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Applications</Text>
        <View style={{ width: 26 }} />
      </View>

      <ScrollView style={styles.body} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4CAF50']} />}
      >
        {loading && <View style={styles.centerBox}><ActivityIndicator size="large" color="#4CAF50" /><Text style={styles.loadingText}>Loading applications...</Text></View>}

        {!loading && apps.length === 0 && (
          <View style={styles.emptyBox}>
            <MaterialCommunityIcons name="file-document-outline" size={60} color="#ccc" />
            <Text style={styles.emptyTitle}>No applications yet</Text>
          </View>
        )}

        {!loading && apps.map((app) => {
          const statusStyle = STATUS_STYLES[app.status] || STATUS_STYLES.pending;
          
          return (
            <TouchableOpacity key={app.application_id} style={styles.card} onPress={() => openChat(app)}>
              <View style={styles.cardHeader}>
                <Text style={styles.jobTitle} numberOfLines={1}>{app.job_title}</Text>
                <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
                  <Text style={[styles.statusText, { color: statusStyle.text }]}>{statusStyle.label}</Text>
                </View>
              </View>
              <Text style={styles.clientName}>Client: {app.client_name}</Text>
              <View style={styles.footerRow}>
                <Text style={styles.dateText}>Applied: {formatDate(app.applied_at)}</Text>
                <View style={styles.chatHint}>
                  <Ionicons name="chatbubble-outline" size={14} color={app.status === 'accepted' ? '#4CAF50' : '#999'} />
                  <Text style={[styles.chatHintText, { color: app.status === 'accepted' ? '#4CAF50' : '#999' }]}>
                    {app.status === 'accepted' ? 'Message Client' : 'Awaiting Approval'}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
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
  body: { flex: 1, backgroundColor: '#f7faf7' },
  centerBox: { alignItems: 'center', paddingVertical: 40 },
  loadingText: { color: '#888', marginTop: 8 },
  emptyBox: { alignItems: 'center', paddingVertical: 60 },
  emptyTitle: { fontSize: 16, fontWeight: 'bold', color: '#555', marginTop: 12 },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#f1f1f1' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  jobTitle: { fontSize: 16, fontWeight: 'bold', color: '#222', flex: 1, marginRight: 8 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  statusText: { fontSize: 11, fontWeight: '700' },
  clientName: { fontSize: 13, color: '#666', marginTop: 6 },
  footerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, borderTopWidth: 1, borderTopColor: '#f0f0f0', paddingTop: 12 },
  dateText: { fontSize: 12, color: '#999' },
  chatHint: { flexDirection: 'row', alignItems: 'center' },
  chatHintText: { fontSize: 12, fontWeight: '600', marginLeft: 4 },
});
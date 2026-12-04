import React, { useState, useCallback } from 'react';
import {
  StyleSheet, Text, View, ScrollView, TouchableOpacity, SafeAreaView,
  StatusBar, ActivityIndicator, RefreshControl, Alert, Linking, Platform,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

// ✅ Universal API URL
const BASE_URL = Platform.OS === 'web' ? 'http://localhost/Jobs/backend' : 'http://10.34.140.50/Jobs/backend';
const GET_APPS_URL = `${BASE_URL}/get_applications.php`;
const UPDATE_URL   = `${BASE_URL}/update_application.php`;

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

const initials = (name) => {
  if (!name) return '?';
  return name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();
};

export default function ApplicantsScreen({ navigation, route }) {
  const { jobId, jobTitle, userName, userId } = route.params || {};

  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [filter, setFilter] = useState('all');

  const fetchApps = async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    try {
      const res = await fetch(`${GET_APPS_URL}?job_id=${jobId}`);
      const result = await res.json();
      if (res.ok && result.success) setApps(result.applications || []);
    } catch (err) {
      Alert.alert('Network Error', 'Could not load applicants.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchApps(); }, [jobId]));

  const onRefresh = () => { setRefreshing(true); fetchApps(false); };

  const updateStatus = async (applicationId, newStatus) => {
    setUpdatingId(applicationId);
    try {
      const res = await fetch(UPDATE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ application_id: applicationId, status: newStatus }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        setApps((prev) => prev.map((a) => a.application_id === applicationId ? { ...a, status: newStatus } : a));
      } else {
        Alert.alert('Error', result.message || 'Failed to update');
      }
    } catch (err) {
      Alert.alert('Network Error', 'Could not update status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const confirmAction = (app, action) => {
    const verb = action === 'accepted' ? 'accept' : 'reject';
    Alert.alert(`${verb.charAt(0).toUpperCase() + verb.slice(1)} Applicant`, `Are you sure you want to ${verb} ${app.full_name}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: verb.charAt(0).toUpperCase() + verb.slice(1), style: action === 'rejected' ? 'destructive' : 'default', onPress: () => updateStatus(app.application_id, action) },
    ]);
  };

  const callWorker = (phone) => {
    if (!phone) return;
    Linking.openURL(`tel:${phone}`).catch(() => Alert.alert('Error', 'Cannot open dialer.'));
  };

  const openChat = (app) => {
    if (!userId) return Alert.alert('Error', 'Your user ID is missing.');
    navigation.navigate('Chat', {
      jobId: jobId, jobTitle: jobTitle, otherUserId: app.worker_id,
      otherUserName: app.full_name, currentUserId: userId, currentUserName: userName,
    });
  };

  const filteredApps = filter === 'all' ? apps : apps.filter((a) => a.status === filter);
  const counts = { all: apps.length, pending: apps.filter((a) => a.status === 'pending').length, accepted: apps.filter((a) => a.status === 'accepted').length, rejected: apps.filter((a) => a.status === 'rejected').length };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar backgroundColor="#4CAF50" barStyle="light-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={26} color="#fff" /></TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}><Text style={styles.headerTitle}>Applicants</Text>{jobTitle ? <Text style={styles.headerSub} numberOfLines={1}>Re: {jobTitle}</Text> : null}</View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll} contentContainerStyle={styles.filterRow}>
        {[{ key: 'all', label: `All (${counts.all})` }, { key: 'pending', label: `Pending (${counts.pending})` }, { key: 'accepted', label: `Accepted (${counts.accepted})` }, { key: 'rejected', label: `Rejected (${counts.rejected})` }].map((f) => (
          <TouchableOpacity key={f.key} style={[styles.filterChip, filter === f.key && styles.filterChipActive]} onPress={() => setFilter(f.key)}>
            <Text style={[styles.filterText, filter === f.key && styles.filterTextActive]}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={styles.body} contentContainerStyle={{ paddingBottom: 40, paddingTop: 12 }} showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4CAF50']} tintColor="#4CAF50" />}
      >
        {loading && <View style={styles.centerBox}><ActivityIndicator size="large" color="#4CAF50" /><Text style={styles.loadingText}>Loading applicants...</Text></View>}

        {!loading && filteredApps.length === 0 && (
          <View style={styles.emptyBox}>
            <MaterialCommunityIcons name="account-search-outline" size={60} color="#ccc" />
            <Text style={styles.emptyTitle}>{filter === 'all' ? 'No applicants yet' : `No ${filter} applicants`}</Text>
          </View>
        )}

        {!loading && filteredApps.map((app) => {
            const statusStyle = STATUS_STYLES[app.status] || STATUS_STYLES.pending;
            const isUpdating = updatingId === app.application_id;

            return (
              <View key={app.application_id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.avatar}><Text style={styles.avatarText}>{initials(app.full_name)}</Text></View>
                  <View style={{ flex: 1 }}><Text style={styles.name}>{app.full_name}</Text><View style={styles.metaRow}><Ionicons name="location-outline" size={13} color="#888" /><Text style={styles.metaText}>{app.location || 'Unknown location'}</Text></View></View>
                  <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}><Text style={[styles.statusText, { color: statusStyle.text }]}>{statusStyle.label}</Text></View>
                </View>

                <View style={styles.contactRow}>
                  <TouchableOpacity style={styles.contactItem} onPress={() => callWorker(app.phone)}><Ionicons name="call" size={14} color="#4CAF50" /><Text style={styles.contactText}>{app.phone}</Text></TouchableOpacity>
                  {app.email ? <View style={styles.contactItem}><Ionicons name="mail" size={14} color="#4CAF50" /><Text style={styles.contactText} numberOfLines={1}>{app.email}</Text></View> : null}
                </View>

                {app.message ? <View style={styles.messageBox}><Text style={styles.messageText}>"{app.message}"</Text></View> : null}
                <Text style={styles.appliedOn}>Applied on {formatDate(app.applied_at)}</Text>

                <View style={styles.actionRow}>
                  <TouchableOpacity style={styles.msgBtn} onPress={() => openChat(app)} disabled={isUpdating}>
                    <Ionicons name="chatbubble-outline" size={16} color="#fff" /><Text style={styles.msgText}>Message</Text>
                  </TouchableOpacity>
                  {app.status === 'pending' ? (
                    <>
                      <TouchableOpacity style={[styles.rejectBtn, isUpdating && { opacity: 0.5 }]} onPress={() => confirmAction(app, 'rejected')} disabled={isUpdating}>
                        <Text style={styles.rejectText}>Reject</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={[styles.acceptBtn, isUpdating && { opacity: 0.5 }]} onPress={() => confirmAction(app, 'accepted')} disabled={isUpdating}>
                        <Text style={styles.acceptText}>Accept</Text>
                      </TouchableOpacity>
                    </>
                  ) : (
                    <TouchableOpacity style={styles.undoBtn} onPress={() => updateStatus(app.application_id, 'pending')} disabled={isUpdating}>
                      <Ionicons name="refresh-outline" size={16} color="#F57C00" /><Text style={styles.undoText}>Undo</Text>
                    </TouchableOpacity>
                  )}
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
  header: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#4CAF50', paddingHorizontal: 16, paddingVertical: 18 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  headerSub: { color: '#E8F5E9', fontSize: 13, marginTop: 2 },
  filterScroll: { backgroundColor: '#4CAF50', flexGrow: 0 },
  filterRow: { paddingHorizontal: 16, paddingBottom: 14, alignItems: 'center' },
  filterChip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', marginRight: 6, height: 32, justifyContent: 'center' },
  filterChipActive: { backgroundColor: '#fff' },
  filterText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  filterTextActive: { color: '#4CAF50' },
  body: { flex: 1, backgroundColor: '#f7faf7' },
  centerBox: { alignItems: 'center', paddingVertical: 40 },
  loadingText: { color: '#888', marginTop: 8, fontSize: 13 },
  emptyBox: { alignItems: 'center', paddingHorizontal: 40, paddingVertical: 60 },
  emptyTitle: { fontSize: 16, fontWeight: 'bold', color: '#555', marginTop: 12 },
  card: { backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 12, padding: 14, borderRadius: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2, borderWidth: 1, borderColor: '#f1f1f1' },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#4CAF50', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  avatarText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  name: { fontSize: 16, fontWeight: 'bold', color: '#222' },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  metaText: { fontSize: 12, color: '#888', marginLeft: 4 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  statusText: { fontSize: 11, fontWeight: '700' },
  contactRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 },
  contactItem: { flexDirection: 'row', alignItems: 'center', marginRight: 16, marginBottom: 4 },
  contactText: { fontSize: 13, color: '#555', marginLeft: 4, maxWidth: 180 },
  messageBox: { backgroundColor: '#F9F9F9', borderRadius: 10, padding: 10, marginTop: 8, borderLeftWidth: 3, borderLeftColor: '#4CAF50' },
  messageText: { fontSize: 13, color: '#444', fontStyle: 'italic' },
  appliedOn: { fontSize: 11, color: '#999', marginTop: 8 },
  actionRow: { flexDirection: 'row', marginTop: 12, gap: 8 },
  rejectBtn: { flex: 1, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#e53935', paddingVertical: 10, borderRadius: 10 },
  rejectText: { color: '#e53935', fontWeight: '600', fontSize: 13 },
  acceptBtn: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#4CAF50', paddingVertical: 10, borderRadius: 10 },
  acceptText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  undoBtn: { flex: 1, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#F57C00', paddingVertical: 10, borderRadius: 10 },
  undoText: { color: '#F57C00', fontWeight: '600', fontSize: 13 },
  msgBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#1976D2', paddingVertical: 10, borderRadius: 10 },
  msgText: { color: '#fff', fontWeight: '700', fontSize: 13, marginLeft: 4 },
});
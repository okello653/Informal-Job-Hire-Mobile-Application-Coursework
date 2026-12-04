import React, { useState, useCallback } from 'react';
import {
  StyleSheet, Text, View, ScrollView, TouchableOpacity, SafeAreaView,
  StatusBar, ActivityIndicator, RefreshControl, Platform,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

// ✅ Universal API URL
const BASE_URL = Platform.OS === 'web' ? 'http://localhost/Jobs/backend' : 'http://10.34.140.50/Jobs/backend';
const CONV_URL = `${BASE_URL}/get_conversations.php`;

const initials = (name) => {
  if (!name) return '?';
  return name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();
};

const formatTime = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const now = new Date();
  const sameDay = d.getDate() === now.getDate() && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  if (sameDay) return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
};

export default function MessagesScreen({ navigation, route }) {
  const userName = route?.params?.userName;
  const userId   = route?.params?.userId;

  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchConversations = async (showSpinner = true) => {
    if (!userId) { setLoading(false); return; }
    if (showSpinner) setLoading(true);
    try {
      const res = await fetch(`${CONV_URL}?user_id=${userId}`);
      const result = await res.json();
      if (res.ok && result.success) setConversations(result.conversations || []);
    } catch (err) {
      console.error('Fetch conversations error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchConversations(); }, [userId]));

  const onRefresh = () => { setRefreshing(true); fetchConversations(false); };
  const totalUnread = conversations.reduce((sum, c) => sum + Number(c.unread_count || 0), 0);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar backgroundColor="#4CAF50" barStyle="light-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={26} color="#fff" /></TouchableOpacity>
        <Text style={styles.headerTitle}>Messages</Text>
        {totalUnread > 0 ? <View style={styles.unreadBadge}><Text style={styles.unreadText}>{totalUnread}</Text></View> : <View style={{ width: 26 }} />}
      </View>

      <ScrollView style={styles.body} contentContainerStyle={{ paddingBottom: 40, paddingTop: 8 }} showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4CAF50']} tintColor="#4CAF50" />}
      >
        {loading && <View style={styles.centerBox}><ActivityIndicator size="large" color="#4CAF50" /><Text style={styles.loadingText}>Loading conversations...</Text></View>}

        {!loading && conversations.length === 0 && (
          <View style={styles.emptyBox}>
            <MaterialCommunityIcons name="message-outline" size={70} color="#ccc" />
            <Text style={styles.emptyTitle}>No messages yet</Text>
            <Text style={styles.emptyText}>Start a conversation with a worker from their job application, or a client from their posted job.</Text>
          </View>
        )}

        {!loading && conversations.map((c, idx) => (
            <TouchableOpacity key={`${c.job_id}-${c.other_user_id}-${idx}`} style={styles.convCard} activeOpacity={0.85}
              onPress={() => navigation.navigate('Chat', { jobId: c.job_id, jobTitle: c.job_title, otherUserId: c.other_user_id, otherUserName: c.other_user_name, currentUserId: userId, currentUserName: userName })}
            >
              <View style={styles.avatar}><Text style={styles.avatarText}>{initials(c.other_user_name)}</Text></View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <View style={styles.convTopRow}><Text style={styles.convName} numberOfLines={1}>{c.other_user_name}</Text><Text style={styles.convTime}>{formatTime(c.last_time)}</Text></View>
                <Text style={styles.convJob} numberOfLines={1}>Re: {c.job_title}</Text>
                <Text style={styles.convLast} numberOfLines={1}>{c.last_message}</Text>
              </View>
              {Number(c.unread_count) > 0 && <View style={styles.unreadDot}><Text style={styles.unreadDotText}>{c.unread_count}</Text></View>}
            </TouchableOpacity>
          ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#4CAF50' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#4CAF50', paddingHorizontal: 16, paddingVertical: 18 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  unreadBadge: { backgroundColor: '#F44336', minWidth: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  unreadText: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
  body: { flex: 1, backgroundColor: '#f7faf7' },
  centerBox: { alignItems: 'center', paddingVertical: 40 },
  loadingText: { color: '#888', marginTop: 8, fontSize: 13 },
  emptyBox: { alignItems: 'center', paddingHorizontal: 40, paddingVertical: 60 },
  emptyTitle: { fontSize: 16, fontWeight: 'bold', color: '#555', marginTop: 12 },
  emptyText: { fontSize: 13, color: '#888', textAlign: 'center', marginTop: 8, lineHeight: 20 },
  convCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', marginHorizontal: 12, marginBottom: 8, padding: 12, borderRadius: 14, borderWidth: 1, borderColor: '#f1f1f1', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#4CAF50', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontWeight: 'bold', fontSize: 17 },
  convTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  convName: { fontSize: 15, fontWeight: 'bold', color: '#222', flex: 1 },
  convTime: { fontSize: 11, color: '#999', marginLeft: 8 },
  convJob: { fontSize: 12, color: '#4CAF50', fontWeight: '600', marginTop: 2 },
  convLast: { fontSize: 13, color: '#777', marginTop: 4 },
  unreadDot: { backgroundColor: '#F44336', minWidth: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginLeft: 8, paddingHorizontal: 5 },
  unreadDotText: { color: '#fff', fontWeight: 'bold', fontSize: 11 },
});
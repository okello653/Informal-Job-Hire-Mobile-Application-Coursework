import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  StyleSheet, Text, View, TextInput, TouchableOpacity, SafeAreaView,
  StatusBar, FlatList, KeyboardAvoidingView, Platform, ActivityIndicator, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

// ✅ Universal API URL
const BASE_URL = Platform.OS === 'web' ? 'http://localhost/Jobs/backend' : 'http://10.34.140.50/Jobs/backend';
const GET_MSGS_URL  = `${BASE_URL}/get_messages.php`;
const SEND_MSGS_URL = `${BASE_URL}/send_message.php`;

const formatTime = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const now = new Date();
  const sameDay = d.getDate() === now.getDate() && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  const time = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  if (sameDay) return time;
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')} ${time}`;
};

export default function ChatScreen({ navigation, route }) {
  const { jobId, jobTitle, otherUserId, otherUserName, currentUserId, currentUserName } = route.params || {};

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const listRef = useRef(null);

  const fetchMessages = async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    try {
      const res = await fetch(`${GET_MSGS_URL}?job_id=${jobId}&user1=${currentUserId}&user2=${otherUserId}`);
      const result = await res.json();
      if (res.ok && result.success) setMessages(result.messages || []);
    } catch (err) {
      console.error('Fetch messages error:', err);
    } finally {
      if (showSpinner) setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => {
      fetchMessages(true);
      const interval = setInterval(() => fetchMessages(false), 3000);
      return () => clearInterval(interval);
    }, [jobId, currentUserId, otherUserId])
  );

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed) return;

    const tempId = `temp-${Date.now()}`;
    const optimisticMsg = { id: tempId, sender_id: currentUserId, receiver_id: otherUserId, message: trimmed, created_at: new Date().toISOString(), sender_name: currentUserName };
    setMessages((prev) => [...prev, optimisticMsg]);
    setInput('');
    setSending(true);

    try {
      const res = await fetch(SEND_MSGS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ job_id: jobId, sender_id: currentUserId, receiver_id: otherUserId, message: trimmed }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        setMessages((prev) => prev.filter((m) => m.id !== tempId));
        Alert.alert('Error', result.message || 'Failed to send message.');
      } else {
        fetchMessages(false);
      }
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      Alert.alert('Network Error', 'Could not send message.');
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    if (listRef.current && messages.length > 0) {
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 50);
    }
  }, [messages.length]);

  const renderItem = ({ item }) => {
    const isMine = Number(item.sender_id) === Number(currentUserId);
    return (
      <View style={[styles.msgRow, isMine ? styles.msgRowRight : styles.msgRowLeft]}>
        <View style={[styles.bubble, isMine ? styles.bubbleMine : styles.bubbleTheirs]}>
          <Text style={[styles.msgText, isMine && styles.msgTextMine]}>{item.message}</Text>
          <Text style={[styles.msgTime, isMine && styles.msgTimeMine]}>{formatTime(item.created_at)}</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar backgroundColor="#4CAF50" barStyle="light-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={26} color="#fff" /></TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.headerTitle} numberOfLines={1}>{otherUserName || 'Chat'}</Text>
          {jobTitle ? <Text style={styles.headerSub} numberOfLines={1}>Re: {jobTitle}</Text> : null}
        </View>
      </View>

      <KeyboardAvoidingView style={styles.body} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}>
        {loading ? (
          <View style={styles.centerBox}><ActivityIndicator size="large" color="#4CAF50" /><Text style={styles.loadingText}>Loading messages...</Text></View>
        ) : messages.length === 0 ? (
          <View style={styles.centerBox}>
            <Ionicons name="chatbubbles-outline" size={60} color="#ccc" />
            <Text style={styles.emptyTitle}>No messages yet</Text>
            <Text style={styles.emptyText}>Send the first message below.</Text>
          </View>
        ) : (
          <FlatList ref={listRef} data={messages} keyExtractor={(item) => String(item.id)} renderItem={renderItem} contentContainerStyle={{ padding: 12, paddingBottom: 20 }} onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })} />
        )}

        <View style={styles.inputRow}>
          <TextInput style={styles.input} placeholder="Type a message..." placeholderTextColor="#999" value={input} onChangeText={setInput} multiline maxLength={500} />
          <TouchableOpacity style={[styles.sendBtn, (!input.trim() || sending) && { opacity: 0.5 }]} onPress={handleSend} disabled={!input.trim() || sending}>
            {sending ? <ActivityIndicator size="small" color="#fff" /> : <Ionicons name="send" size={20} color="#fff" />}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#4CAF50' },
  header: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#4CAF50', paddingHorizontal: 16, paddingVertical: 14 },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  headerSub: { color: '#E8F5E9', fontSize: 12, marginTop: 2 },
  body: { flex: 1, backgroundColor: '#f7faf7' },
  centerBox: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 },
  loadingText: { color: '#888', marginTop: 8 },
  emptyTitle: { fontSize: 16, fontWeight: 'bold', color: '#555', marginTop: 12 },
  emptyText: { fontSize: 13, color: '#888', textAlign: 'center', marginTop: 6 },
  msgRow: { marginVertical: 4 },
  msgRowLeft: { alignItems: 'flex-start' },
  msgRowRight: { alignItems: 'flex-end' },
  bubble: { maxWidth: '78%', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16 },
  bubbleMine: { backgroundColor: '#4CAF50', borderBottomRightRadius: 4 },
  bubbleTheirs: { backgroundColor: '#fff', borderBottomLeftRadius: 4, borderWidth: 1, borderColor: '#eee' },
  msgText: { fontSize: 14, color: '#333', lineHeight: 20 },
  msgTextMine: { color: '#fff' },
  msgTime: { fontSize: 10, color: '#999', marginTop: 4, alignSelf: 'flex-end' },
  msgTimeMine: { color: 'rgba(255,255,255,0.85)' },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 12, paddingVertical: 8, paddingBottom: 20, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#eee' },
  input: { flex: 1, minHeight: 42, maxHeight: 120, backgroundColor: '#f4f4f4', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, color: '#333' },
  sendBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#4CAF50', alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
});
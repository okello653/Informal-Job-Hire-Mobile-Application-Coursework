import React from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, StatusBar, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialIcons, FontAwesome5 } from '@expo/vector-icons';

export default function AdminDashboard({ navigation, route }) {
  const userName = route?.params?.userName || 'Administrator';

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log Out', style: 'destructive', onPress: () => navigation.replace('Login') },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar backgroundColor="#8E24AA" barStyle="light-content" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Admin Dashboard</Text>
        <View style={styles.headerIcons}>
          <TouchableOpacity style={styles.iconBtn} onPress={handleLogout}>
            <MaterialIcons name="logout" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.body} contentContainerStyle={{ paddingBottom: 80 }}>
        <Text style={styles.welcomeText}>Welcome, {userName}</Text>
        <Text style={styles.subText}>Manage your platform from here</Text>

        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionGrid}>
          <TouchableOpacity style={[styles.actionCard, { backgroundColor: '#E3F2FD' }]} onPress={() => navigation.navigate('AdminAddUser')}>
            <Ionicons name="person-add" size={24} color="#1976D2" />
            <Text style={[styles.actionText, { color: '#1976D2' }]}>Add User</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionCard, { backgroundColor: '#E8F5E9' }]} onPress={() => navigation.navigate('PostJob')}>
            <MaterialIcons name="post-add" size={26} color="#2E7D32" />
            <Text style={[styles.actionText, { color: '#2E7D32' }]}>Add Job</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionCard, { backgroundColor: '#FFF3E0' }]} onPress={() => navigation.navigate('AdminManageUsers')}>
            <Ionicons name="people" size={24} color="#EF6C00" />
            <Text style={[styles.actionText, { color: '#EF6C00' }]}>Manage Users</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionCard, { backgroundColor: '#F3E5F5' }]} onPress={() => navigation.navigate('AdminManageJobs')}>
            <Ionicons name="briefcase" size={24} color="#8E24AA" />
            <Text style={[styles.actionText, { color: '#8E24AA' }]}>Manage Jobs</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionCard, { backgroundColor: '#E0F2F1' }]} onPress={() => navigation.navigate('AdminReport')}>
            <Ionicons name="document-text" size={24} color="#00796B" />
            <Text style={[styles.actionText, { color: '#00796B' }]}>Generate Report</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#8E24AA' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#8E24AA', paddingHorizontal: 20, paddingVertical: 18 },
  headerTitle: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  headerIcons: { flexDirection: 'row', alignItems: 'center' },
  iconBtn: { marginLeft: 14 },
  body: { flex: 1, backgroundColor: '#F8F9FB' },
  welcomeText: { fontSize: 26, fontWeight: 'bold', color: '#222', marginHorizontal: 20, marginTop: 24 },
  subText: { fontSize: 14, color: '#888', marginHorizontal: 20, marginTop: 6, marginBottom: 24 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#222', marginHorizontal: 20, marginTop: 32, marginBottom: 16 },
  actionGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16 },
  actionCard: { width: '31%', aspectRatio: 1, marginHorizontal: '1%', marginBottom: 12, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  actionText: { fontSize: 12, fontWeight: '600', marginTop: 8, textAlign: 'center', paddingHorizontal: 4 },
});
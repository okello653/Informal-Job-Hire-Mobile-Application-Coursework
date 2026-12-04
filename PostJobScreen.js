import React, { useState, useEffect } from 'react';
import {
  StyleSheet, Text, View, TextInput, TouchableOpacity, SafeAreaView,
  ScrollView, Alert, ActivityIndicator, Platform,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import DateTimePicker from '@react-native-community/datetimepicker';

// ✅ Universal API URL
const BASE_URL = Platform.OS === 'web' ? 'http://localhost/Jobs/backend' : 'http://10.34.140.50/Jobs/backend';
const POST_URL   = `${BASE_URL}/post_job.php`;
const UPDATE_URL = `${BASE_URL}/update_job.php`;
const GET_URL    = `${BASE_URL}/get_job.php`;

const JOB_CATEGORIES = [
  { key: 'cleaning',   label: 'Cleaning',   icon: 'broom',        color: '#7CB342', bg: '#F1F8E9' },
  { key: 'painting',   label: 'Painting',   icon: 'palette',      color: '#FB8C00', bg: '#FFF3E0' },
  { key: 'gardening',  label: 'Gardening',  icon: 'leaf',         color: '#43A047', bg: '#E8F5E9' },
  { key: 'plumbing',   label: 'Plumbing',   icon: 'pipe-wrench',  color: '#039BE5', bg: '#E1F5FE' },
  { key: 'electrical', label: 'Electrical', icon: 'flash',        color: '#FDD835', bg: '#FFFDE7' },
  { key: 'moving',     label: 'Moving',     icon: 'truck',        color: '#8E24AA', bg: '#F3E5F5' },
];

const COMMON_SKILLS = [
  'Time management', 'Communication', 'Attention to detail',
  'Physical stamina', 'Customer service', 'Teamwork',
  'Problem solving', 'Reliability',
];

export default function PostJobScreen({ navigation, route }) {
  const userName = route?.params?.userName || 'Client';
  const userId = route?.params?.userId;
  const jobId = route?.params?.jobId;
  const isEditMode = !!jobId;

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [pay, setPay] = useState('');
  const [location, setLocation] = useState('');
  const [duration, setDuration] = useState('');
  const [deadline, setDeadline] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [skills, setSkills] = useState([]);
  const [customSkill, setCustomSkill] = useState('');
  const [loading, setLoading] = useState(false);
  const [preloading, setPreloading] = useState(isEditMode);

  useEffect(() => {
    if (!isEditMode) return;
    (async () => {
      try {
        const res = await fetch(`${GET_URL}?id=${jobId}`);
        const result = await res.json();
        if (res.ok && result.success) {
          const j = result.job;
          setTitle(j.title || '');
          setCategory(j.category || '');
          setDescription(j.description || '');
          setPay(String(j.pay || ''));
          setLocation(j.location || '');
          setDuration(j.duration || '');
          if (j.deadline) setDeadline(j.deadline); // Keep as YYYY-MM-DD string
          if (j.skills) {
            setSkills(j.skills.split(',').map((s) => s.trim()).filter(Boolean));
          }
        } else {
          Alert.alert('Error', result.message || 'Failed to load job', [{ text: 'OK', onPress: () => navigation.goBack() }]);
        }
      } catch (err) {
        Alert.alert('Network Error', 'Could not load the job data.', [{ text: 'OK', onPress: () => navigation.goBack() }]);
      } finally {
        setPreloading(false);
      }
    })();
  }, [isEditMode, jobId]);

  const toggleSkill = (skill) => {
    setSkills((prev) => prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]);
  };

  const addCustomSkill = () => {
    const trimmed = customSkill.trim();
    if (!trimmed) return;
    if (skills.includes(trimmed)) { setCustomSkill(''); return; }
    setSkills([...skills, trimmed]);
    setCustomSkill('');
  };

  const removeSkill = (skill) => setSkills((prev) => prev.filter((s) => s !== skill));

  // Handle Mobile Date Picker
  const onDateChange = (event, selectedDate) => {
    if (Platform.OS === 'android') setShowDatePicker(false);
    if (selectedDate) {
      const formatted = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`;
      setDeadline(formatted);
    }
  };

  const validateForm = () => {
    if (!title.trim()) return Alert.alert('Missing', 'Please enter a job title'), false;
    if (!category) return Alert.alert('Missing', 'Please select a category'), false;
    if (!description.trim()) return Alert.alert('Missing', 'Please add a description'), false;
    if (!pay.trim() || isNaN(Number(pay))) return Alert.alert('Missing', 'Please enter a valid payment amount'), false;
    if (!location.trim()) return Alert.alert('Missing', 'Please enter a location'), false;
    if (!duration.trim()) return Alert.alert('Missing', 'Please enter a duration'), false;
    if (!deadline) return Alert.alert('Missing', 'Please select an application deadline'), false;
    if (skills.length === 0) return Alert.alert('Missing', 'Please add at least one required skill'), false;
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    setLoading(true);

    const payload = {
      title: title.trim(),
      category,
      description: description.trim(),
      pay: Number(pay),
      location: location.trim(),
      duration: duration.trim(),
      deadline: deadline,
      skills: skills.join(', '),
    };
    if (isEditMode) payload.job_id = jobId;

    try {
      const response = await fetch(isEditMode ? UPDATE_URL : POST_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json();

      if (response.ok && result.success) {
        Alert.alert('Success', isEditMode ? 'Job updated successfully!' : 'Job posted successfully!', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        Alert.alert('Error', result.message || 'Something went wrong');
      }
    } catch (error) {
      Alert.alert('Network Error', 'Could not connect to the server.');
    } finally {
      setLoading(false);
    }
  };

  if (preloading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar backgroundColor="#4CAF50" barStyle="light-content" />
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={26} color="#fff" /></TouchableOpacity>
          <Text style={styles.headerTitle}>Loading...</Text>
          <View style={{ width: 26 }} />
        </View>
        <View style={styles.centerBox}><ActivityIndicator size="large" color="#4CAF50" /><Text style={styles.loadingText}>Loading job data...</Text></View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar backgroundColor="#4CAF50" barStyle="light-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={26} color="#fff" /></TouchableOpacity>
        <Text style={styles.headerTitle}>{isEditMode ? 'Edit Job' : 'Post a New Job'}</Text>
        <View style={{ width: 26 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Text style={styles.intro}>{isEditMode ? 'Update the details below and save your changes.' : 'Fill in the details below to find the right worker.'}</Text>

        <Text style={styles.label}>Job Title</Text>
        <View style={styles.inputWrapper}>
          <Ionicons name="briefcase-outline" size={20} color="#555" style={styles.inputIcon} />
          <TextInput style={styles.input} placeholder="e.g. Cleaner Needed" placeholderTextColor="#999" value={title} onChangeText={setTitle} />
        </View>

        <Text style={styles.label}>Category</Text>
        <View style={styles.categoryGrid}>
          {JOB_CATEGORIES.map((cat) => {
            const selected = category === cat.key;
            return (
              <TouchableOpacity key={cat.key} style={[styles.categoryCard, { backgroundColor: cat.bg }, selected && styles.categoryCardSelected]} onPress={() => setCategory(cat.key)}>
                <MaterialCommunityIcons name={cat.icon} size={24} color={cat.color} />
                <Text style={[styles.categoryText, { color: cat.color }]}>{cat.label}</Text>
                {selected && <View style={styles.checkBadge}><Ionicons name="checkmark" size={12} color="#fff" /></View>}
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.label}>Job Description</Text>
        <View style={[styles.inputWrapper, styles.textAreaWrapper]}>
          <TextInput style={[styles.input, styles.textArea]} placeholder="Describe the job, requirements, and any other details..." placeholderTextColor="#999" multiline numberOfLines={5} textAlignVertical="top" value={description} onChangeText={setDescription} />
        </View>

        <View style={styles.rowTwo}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Text style={styles.label}>Payment (UGX)</Text>
            <View style={styles.inputWrapper}>
              <MaterialIcons name="attach-money" size={20} color="#555" style={styles.inputIcon} />
              <TextInput style={styles.input} placeholder="30000" placeholderTextColor="#999" keyboardType="numeric" value={pay} onChangeText={setPay} />
            </View>
          </View>
          <View style={{ flex: 1, marginLeft: 8 }}>
            <Text style={styles.label}>Location</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="location-outline" size={20} color="#555" style={styles.inputIcon} />
              <TextInput style={styles.input} placeholder="Gulu" placeholderTextColor="#999" value={location} onChangeText={setLocation} />
            </View>
          </View>
        </View>

        <View style={styles.rowTwo}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Text style={styles.label}>Duration</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="time-outline" size={20} color="#555" style={styles.inputIcon} />
              <TextInput style={styles.input} placeholder="2 days" placeholderTextColor="#999" value={duration} onChangeText={setDuration} />
            </View>
          </View>
          <View style={{ flex: 1, marginLeft: 8 }}>
            <Text style={styles.label}>Deadline</Text>
            
            {/* ✅ WEB-COMPATIBLE HTML DATE INPUT */}
            {Platform.OS === 'web' ? (
              <View style={styles.inputWrapper}>
                <Ionicons name="calendar-outline" size={20} color="#555" style={styles.inputIcon} />
                <input
                  type="date"
                  value={deadline}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setDeadline(e.target.value)}
                  style={{
                    flex: 1,
                    border: 'none',
                    outline: 'none',
                    fontSize: 15,
                    color: '#333',
                    backgroundColor: 'transparent',
                    height: '100%',
                    fontFamily: 'inherit',
                    paddingLeft: 0,
                  }}
                />
              </View>
            ) : (
              <TouchableOpacity style={styles.inputWrapper} onPress={() => setShowDatePicker(true)}>
                <Ionicons name="calendar-outline" size={20} color="#555" style={styles.inputIcon} />
                <Text style={[styles.input, !deadline && { color: '#999' }]}>{deadline || 'Select date'}</Text>
              </TouchableOpacity>
            )}

          </View>
        </View>

        {/* Mobile Native Date Picker */}
        {Platform.OS !== 'web' && showDatePicker && (
          <DateTimePicker
            value={deadline ? new Date(deadline) : new Date()}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            minimumDate={new Date()}
            onChange={onDateChange}
          />
        )}

        <Text style={styles.label}>Required Skills</Text>
        <Text style={styles.helper}>Tap to select, or add your own below.</Text>

        <View style={styles.skillsWrap}>
          {COMMON_SKILLS.map((skill) => {
            const selected = skills.includes(skill);
            return (
              <TouchableOpacity key={skill} style={[styles.skillChip, selected && styles.skillChipSelected]} onPress={() => toggleSkill(skill)}>
                <Text style={[styles.skillChipText, selected && styles.skillChipTextSelected]}>{skill}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.customSkillRow}>
          <View style={[styles.inputWrapper, { flex: 1, marginRight: 8 }]}>
            <Ionicons name="add-outline" size={20} color="#555" style={styles.inputIcon} />
            <TextInput style={styles.input} placeholder="Add a custom skill" placeholderTextColor="#999" value={customSkill} onChangeText={setCustomSkill} onSubmitEditing={addCustomSkill} returnKeyType="done" />
          </View>
          <TouchableOpacity style={styles.addSkillBtn} onPress={addCustomSkill}><Ionicons name="add" size={22} color="#fff" /></TouchableOpacity>
        </View>

        {skills.length > 0 && (
          <View style={styles.selectedSkillsWrap}>
            {skills.map((skill) => (
              <View key={skill} style={styles.selectedSkillChip}>
                <Text style={styles.selectedSkillText}>{skill}</Text>
                <TouchableOpacity onPress={() => removeSkill(skill)}><Ionicons name="close-circle" size={16} color="#fff" /></TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        <TouchableOpacity style={[styles.postButton, loading && { backgroundColor: '#a5d6a7' }]} onPress={handleSubmit} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : (
            <><Ionicons name={isEditMode ? 'save-outline' : 'add-circle-outline'} size={20} color="#fff" /><Text style={styles.postButtonText}>{isEditMode ? 'Save Changes' : 'Post Job'}</Text></>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.cancelButton} onPress={() => navigation.goBack()} disabled={loading}>
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f6f9f6' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#4CAF50', paddingHorizontal: 16, paddingVertical: 18 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  container: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 40 },
  intro: { fontSize: 14, color: '#666', marginBottom: 10 },
  label: { fontSize: 14, color: '#333', fontWeight: '600', marginBottom: 8, marginTop: 12 },
  helper: { fontSize: 12, color: '#999', marginBottom: 8, marginTop: -4 },
  centerBox: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { marginTop: 12, color: '#666', fontSize: 14 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#ddd', borderRadius: 12, paddingHorizontal: 14, height: 52, backgroundColor: '#fff' },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, fontSize: 15, color: '#333', outlineStyle: 'none' },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 4 },
  categoryCard: { width: '31%', aspectRatio: 1, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 10, position: 'relative', borderWidth: 2, borderColor: 'transparent' },
  categoryCardSelected: { borderColor: '#4CAF50' },
  categoryText: { marginTop: 6, fontSize: 12, fontWeight: '600' },
  checkBadge: { position: 'absolute', top: 6, right: 6, width: 18, height: 18, borderRadius: 9, backgroundColor: '#4CAF50', alignItems: 'center', justifyContent: 'center' },
  rowTwo: { flexDirection: 'row', justifyContent: 'space-between' },
  textAreaWrapper: { height: 120, alignItems: 'flex-start', paddingTop: 12 },
  textArea: { height: '100%', paddingTop: 0 },
  skillsWrap: { flexDirection: 'row', flexWrap: 'wrap' },
  skillChip: { borderWidth: 1, borderColor: '#ccc', backgroundColor: '#fff', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8, marginBottom: 8 },
  skillChipSelected: { backgroundColor: '#4CAF50', borderColor: '#4CAF50' },
  skillChipText: { fontSize: 13, color: '#555' },
  skillChipTextSelected: { color: '#fff', fontWeight: '600' },
  customSkillRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  addSkillBtn: { width: 52, height: 52, borderRadius: 12, backgroundColor: '#4CAF50', alignItems: 'center', justifyContent: 'center' },
  selectedSkillsWrap: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 12 },
  selectedSkillChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#2E7D32', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, marginRight: 8, marginBottom: 8 },
  selectedSkillText: { color: '#fff', fontSize: 13, fontWeight: '600', marginRight: 6 },
  postButton: { flexDirection: 'row', backgroundColor: '#4CAF50', borderRadius: 12, height: 54, alignItems: 'center', justifyContent: 'center', marginTop: 24, shadowColor: '#4CAF50', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 8, elevation: 4 },
  postButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginLeft: 8 },
  cancelButton: { height: 50, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  cancelButtonText: { color: '#888', fontSize: 15, fontWeight: '600' },
});
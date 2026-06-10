import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Platform,
  Alert,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import { Icon } from "react-native-paper";
import { BlurView } from "expo-blur";
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from "expo-image-picker";
import { useNavigation } from "@react-navigation/native";

import useVerificationStore from "../stores/useVerificationStore";
import useSafetyStore from "../stores/useSafetyStore";
import useAdminStore from "../stores/useAdminStore";
import ScreenWrapper from "../components/ui/ScreenWrapper";

const { width } = Dimensions.get("window");

const REPORT_CATEGORIES = [
  { id: 'medical', label: 'Medical Emergency', icon: 'hospital-box', color: '#FF3B30' },
  { id: 'technical', label: 'Technical Issue', icon: 'wrench', color: '#FF9500' },
  { id: 'college', label: 'College Complaint', icon: 'school', color: '#5856D6' },
  { id: 'personal', label: 'Personal Issue', icon: 'account-alert', color: '#007AFF' },
  { id: 'harassment', label: 'Harassment', icon: 'shield-alert', color: '#FF2D55' },
];

const PRIORITIES = [
  { id: 'low', label: 'Low', color: '#34C759' },
  { id: 'medium', label: 'Medium', color: '#FF9500' },
  { id: 'high', label: 'High', color: '#FF3B30' },
];

const ProfileScreen = () => {
  const navigation = useNavigation();
  const { userData, updateUserData, fetchUser, verificationStatus, submitVerification } = useVerificationStore();
  const { submitSafetyReport } = useSafetyStore();
  const { addPendingVerification } = useAdminStore();

  const [isEditing, setIsEditing] = useState(false);
  const [isReporting, setIsReporting] = useState(false);

  // Edit Form State
  const [editForm, setEditForm] = useState({});

  // Report Form State
  const [reportForm, setReportForm] = useState({
    category: null,
    priority: 'medium',
    description: '',
  });

  useEffect(() => {
    fetchUser();
  }, []);

  useEffect(() => {
    setEditForm({
      fullName: userData.fullName || "",
      email: userData.email || "",
      enrollmentNumber: userData.enrollmentNumber || "",
      course: userData.course || "",
      year: userData.year || "",
      hostel: userData.hostel || "",
      roomNumber: userData.roomNumber || "",
      bio: userData.bio || "",
    });
  }, [userData]);

  const calculateCompletion = () => {
    let score = 0;
    const totalFields = 7; // Name, Email, Enrollment, Course, Year, Bio, Photo

    if (userData.fullName) score++;
    if (userData.email) score++;
    if (userData.enrollmentNumber) score++;
    if (userData.course) score++;
    if (userData.year) score++;
    if (userData.bio) score++;
    if (userData.idImage || userData.profileImage) score++;

    return Math.round((score / totalFields) * 100);
  };

  const completion = calculateCompletion();

  const handleSaveProfile = () => {
    // Validate mandatory fields
    if (!editForm.enrollmentNumber || !editForm.course || !editForm.year) {
      Alert.alert("Missing Fields", "Enrollment Number, Course, and Year are mandatory.");
      return;
    }

    updateUserData(editForm);
    setIsEditing(false);
    Alert.alert("Success", "Profile updated successfully!");
  };

  const handleRequestVerification = async () => {
    if (completion < 100) {
      Alert.alert("Incomplete Profile", "Please complete your profile 100% to request verification.");
      return;
    }

    // 1. Submit to User Store (updates local status and calls API)
    const res = await submitVerification();

    if (res.success) {
      Alert.alert("Submitted", "Your verification request has been sent to the admin dashboard.");
    } else {
      Alert.alert("Error", "Failed to submit verification request.");
    }
  };

  const handleSubmitReport = () => {
    if (!reportForm.category || !reportForm.description) {
      Alert.alert("Incomplete", "Please select a category and provide a description.");
      return;
    }

    submitSafetyReport({
      ...reportForm,
      reporterName: userData.fullName,
      reporterId: userData.id || 'current_user',
    });

    setIsReporting(false);
    setReportForm({ category: null, priority: 'medium', description: '' });
    Alert.alert("Report Submitted", "Your report has been sent to the admin dashboard.");
  };

  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Sorry, we need camera roll permissions to make this work!');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaType.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        updateUserData({ profileImage: result.assets[0].uri });
      }
    } catch (error) {
      console.error("ImagePicker Error:", error);
      Alert.alert("Error", "Failed to open image picker.");
    }
  };

  const getAvatar = () => {
    if (userData.profileImage) return { uri: userData.profileImage };
    if (userData.idImage) return { uri: userData.idImage };
    return { uri: "https://i.pravatar.cc/150?img=12" }; // Default
  };

  return (
    <ScreenWrapper background="default" style={{ backgroundColor: '#F5F7FA' }}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Icon source="arrow-left" size={28} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>My Profile</Text>
          <View style={{ width: 28 }} />
        </View>

        {/* Profile Avatar Section with Completion Ring */}
        <View style={styles.profileSection}>
          <View style={styles.avatarContainer}>
            {/* Progress Ring Background */}
            <View style={[styles.progressRingBg, {
              borderTopColor: completion === 100 ? '#00C6FF' : '#007AFF',
              borderRightColor: completion > 50 ? '#007AFF' : '#E0E0E0',
              borderColor: completion === 100 ? '#00C6FF' : '#E0E0E0'
            }]} />

            <Image source={getAvatar()} style={styles.avatar} />

            <LinearGradient
              colors={['#007AFF', '#00C6FF']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.completionBadge}
            >
              <Text style={styles.completionText}>{completion}%</Text>
            </LinearGradient>
          </View>

          <View style={styles.nameContainer}>
            <Text style={styles.name}>{userData.fullName || "Student Name"}</Text>
            {(userData.isVerified || verificationStatus === 'approved') && (
              <Icon source="check-decagram" size={20} color="#1DA1F2" />
            )}
          </View>
          <Text style={styles.username}>{userData.handle || "@student"}</Text>
          <Text style={styles.email}>{userData.email || "student@university.edu"}</Text>
        </View>

        {/* Edit Profile Button */}
        <TouchableOpacity style={styles.editProfileButton} onPress={() => setIsEditing(true)}>
          <LinearGradient
            colors={['#000', '#333']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.editProfileGradient}
          >
            <Icon source="pencil" size={18} color="#FFF" />
            <Text style={styles.editProfileText}>Edit Profile</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Report / Complaint Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Support & Reporting</Text>
        </View>

        <View style={styles.supportGrid}>
          <TouchableOpacity style={styles.supportCard} onPress={() => {
            setReportForm(prev => ({ ...prev, category: 'harassment' }));
            setIsReporting(true);
          }}>
            <View style={[styles.iconCircle, { backgroundColor: '#FFEBEE' }]}>
              <Icon source="alert-octagon" size={24} color="#FF2D55" />
            </View>
            <Text style={styles.supportCardTitle}>Report User</Text>
            <Text style={styles.supportCardDesc}>Report bad behavior</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.supportCard} onPress={() => setIsReporting(true)}>
            <View style={[styles.iconCircle, { backgroundColor: '#E3F2FD' }]}>
              <Icon source="file-document-edit" size={24} color="#007AFF" />
            </View>
            <Text style={styles.supportCardTitle}>Raise Complaint</Text>
            <Text style={styles.supportCardDesc}>Issues & Feedback</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />

        {/* Verification Section (Bottom) */}
        {verificationStatus !== 'approved' && (
          <View style={styles.verificationSection}>
            <BlurView intensity={20} tint="light" style={styles.verificationCard}>
              <View style={styles.verificationHeader}>
                <Icon source="shield-check" size={32} color={completion === 100 ? "#007AFF" : "#999"} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.verificationTitle}>Get Verified</Text>
                  <Text style={styles.verificationDesc}>
                    Complete your profile 100% to request verification.
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={[
                  styles.verifyButton,
                  (completion < 100 || verificationStatus === 'pending') && styles.verifyButtonDisabled
                ]}
                onPress={handleRequestVerification}
                disabled={completion < 100 || verificationStatus === 'pending'}
              >
                <Text style={styles.verifyButtonText}>
                  {verificationStatus === 'pending'
                    ? 'Verification Pending'
                    : completion < 100
                      ? `Complete Profile (${completion}%)`
                      : 'Request for Verification'}
                </Text>
              </TouchableOpacity>
            </BlurView>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal visible={isEditing} animationType="slide" presentationStyle="pageSheet">
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Profile</Text>
              <TouchableOpacity onPress={() => setIsEditing(false)} style={styles.closeButton}>
                <Icon source="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.modalContent}>
              <TouchableOpacity style={styles.modalAvatarContainer} onPress={pickImage}>
                <Image source={getAvatar()} style={styles.modalAvatar} />
                <View style={styles.cameraBadge}>
                  <Icon source="camera" size={16} color="#FFF" />
                </View>
              </TouchableOpacity>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Full Name</Text>
                <TextInput
                  style={styles.input}
                  value={editForm.fullName}
                  onChangeText={(t) => setEditForm({ ...editForm, fullName: t })}
                  placeholder="Enter your name"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Email (Sign-in)</Text>
                <TextInput
                  style={[styles.input, styles.disabledInput]}
                  value={editForm.email}
                  editable={false}
                />
              </View>

              <View style={styles.row}>
                <View style={[styles.formGroup, { flex: 1, marginRight: 10 }]}>
                  <Text style={styles.label}>Enrollment No. *</Text>
                  <TextInput
                    style={styles.input}
                    value={editForm.enrollmentNumber}
                    onChangeText={(t) => setEditForm({ ...editForm, enrollmentNumber: t })}
                    placeholder="e.g. CS2023001"
                  />
                </View>
                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.label}>Course Year *</Text>
                  <TextInput
                    style={styles.input}
                    value={editForm.year}
                    onChangeText={(t) => setEditForm({ ...editForm, year: t })}
                    placeholder="e.g. 3rd Year"
                  />
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Course *</Text>
                <TextInput
                  style={styles.input}
                  value={editForm.course}
                  onChangeText={(t) => setEditForm({ ...editForm, course: t })}
                  placeholder="e.g. Computer Science"
                />
              </View>

              <View style={styles.row}>
                <View style={[styles.formGroup, { flex: 1, marginRight: 10 }]}>
                  <Text style={styles.label}>Hostel (Optional)</Text>
                  <TextInput
                    style={styles.input}
                    value={editForm.hostel}
                    onChangeText={(t) => setEditForm({ ...editForm, hostel: t })}
                    placeholder="Hostel Name"
                  />
                </View>
                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.label}>Room No. (Optional)</Text>
                  <TextInput
                    style={styles.input}
                    value={editForm.roomNumber}
                    onChangeText={(t) => setEditForm({ ...editForm, roomNumber: t })}
                    placeholder="Room 101"
                  />
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Bio</Text>
                <TextInput
                  style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
                  value={editForm.bio}
                  onChangeText={(t) => setEditForm({ ...editForm, bio: t })}
                  placeholder="Tell us about yourself..."
                  multiline
                />
              </View>

              <TouchableOpacity style={styles.saveButton} onPress={handleSaveProfile}>
                <LinearGradient
                  colors={['#007AFF', '#00C6FF']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.saveButtonGradient}
                >
                  <Text style={styles.saveButtonText}>Save Changes</Text>
                </LinearGradient>
              </TouchableOpacity>

              <View style={{ height: 40 }} />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Report / Complaint Modal */}
      <Modal visible={isReporting} animationType="slide" transparent={true}>
        <TouchableWithoutFeedback onPress={() => setIsReporting(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
              <View style={styles.reportModalContainer}>
                <View style={styles.reportHeader}>
                  <Text style={styles.reportTitle}>Raise a Complaint</Text>
                  <TouchableOpacity onPress={() => setIsReporting(false)}>
                    <Icon source="close" size={24} color="#333" />
                  </TouchableOpacity>
                </View>

                <ScrollView style={{ maxHeight: 500 }}>
                  <Text style={styles.sectionLabel}>Select Category</Text>
                  <View style={styles.categoriesGrid}>
                    {REPORT_CATEGORIES.map((cat) => (
                      <TouchableOpacity
                        key={cat.id}
                        style={[
                          styles.categoryItem,
                          reportForm.category === cat.id && { borderColor: cat.color, backgroundColor: `${cat.color}10` }
                        ]}
                        onPress={() => setReportForm({ ...reportForm, category: cat.id })}
                      >
                        <Icon
                          source={cat.icon}
                          size={28}
                          color={reportForm.category === cat.id ? cat.color : '#666'}
                        />
                        <Text style={[
                          styles.categoryLabel,
                          reportForm.category === cat.id && { color: cat.color, fontWeight: '700' }
                        ]}>{cat.label}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text style={styles.sectionLabel}>Priority Level</Text>
                  <View style={styles.priorityRow}>
                    {PRIORITIES.map((p) => (
                      <TouchableOpacity
                        key={p.id}
                        style={[
                          styles.priorityChip,
                          reportForm.priority === p.id && { backgroundColor: p.color, borderColor: p.color }
                        ]}
                        onPress={() => setReportForm({ ...reportForm, priority: p.id })}
                      >
                        <Text style={[
                          styles.priorityLabel,
                          reportForm.priority === p.id && { color: '#FFF' }
                        ]}>{p.label}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text style={styles.sectionLabel}>Description</Text>
                  <TextInput
                    style={styles.reportInput}
                    placeholder="Describe your issue in detail..."
                    multiline
                    value={reportForm.description}
                    onChangeText={(t) => setReportForm({ ...reportForm, description: t })}
                  />

                  <TouchableOpacity style={styles.submitReportButton} onPress={handleSubmitReport}>
                    <Text style={styles.submitReportText}>Submit Report</Text>
                  </TouchableOpacity>
                </ScrollView>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingBottom: 40,
    alignItems: 'center',
  },
  header: {
    width: '100%',
    paddingTop: 10,
    paddingBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  profileSection: {
    alignItems: 'center',
    marginTop: 0,
    marginBottom: 30,
  },
  avatarContainer: {
    width: 140,
    height: 140,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  progressRingBg: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 4,
    borderColor: '#E0E0E0',
    transform: [{ rotate: '-45deg' }],
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: '#FFF',
  },
  completionBadge: {
    position: 'absolute',
    bottom: -5,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    elevation: 4,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  completionText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 12,
  },
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: '#333',
  },
  username: {
    fontSize: 16,
    color: '#666',
    marginTop: 2,
  },
  email: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
  },
  editProfileButton: {
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  editProfileGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 25,
  },
  editProfileText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 14,
  },
  verificationSection: {
    width: width - 40,
    marginTop: 20,
  },
  verificationCard: {
    padding: 20,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
    overflow: 'hidden',
  },
  verificationHeader: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  verificationTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  verificationDesc: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  verifyButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },
  verifyButtonDisabled: {
    backgroundColor: '#E0E0E0',
  },
  verifyButtonText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 14,
  },
  sectionHeader: {
    width: width - 40,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  supportGrid: {
    flexDirection: 'row',
    gap: 16,
    width: width - 40,
  },
  supportCard: {
    flex: 1,
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  supportCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  supportCardDesc: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },

  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    paddingTop: Platform.OS === 'ios' ? 20 : 0,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  modalContent: {
    padding: 20,
  },
  modalAvatarContainer: {
    alignSelf: 'center',
    marginBottom: 24,
  },
  modalAvatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#007AFF',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  formGroup: {
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FFF',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    fontSize: 16,
    color: '#333',
  },
  disabledInput: {
    backgroundColor: '#F5F5F5',
    color: '#999',
  },
  saveButton: {
    marginTop: 20,
    borderRadius: 12,
    overflow: 'hidden',
  },
  saveButtonGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },

  // Report Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  reportModalContainer: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 40,
    maxHeight: '80%',
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  reportTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
    marginBottom: 10,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  categoryItem: {
    width: (width - 60) / 3,
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#FAFAFA',
    padding: 8,
  },
  categoryLabel: {
    fontSize: 11,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 10,
  },
  priorityChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    alignItems: 'center',
  },
  priorityLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  reportInput: {
    backgroundColor: '#F9F9F9',
    borderRadius: 12,
    padding: 12,
    height: 100,
    textAlignVertical: 'top',
    marginTop: 8,
  },
  submitReportButton: {
    backgroundColor: '#000',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  submitReportText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
});

export default ProfileScreen;

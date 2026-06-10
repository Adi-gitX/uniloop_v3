import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Icon } from "react-native-paper";
import useVerificationStore from "../stores/useVerificationStore";
import ScreenWrapper from "../components/ui/ScreenWrapper";
import ModernHeader from "../components/ui/ModernHeader";
import ModernButton from "../components/ui/ModernButton";
import ModernCard from "../components/ui/ModernCard";

const PersonalInfoScreen = () => {
  const [formData, setFormData] = useState({
    enrollmentNumber: "",
    fullName: "",
    course: "",
    year: "",
    hostel: "",
    phoneNumber: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  const { updateUserData, updateStep, userData } = useVerificationStore();

  const courses = [
    "Computer Science",
    "Electronics",
    "Mechanical",
    "Civil",
    "Electrical",
    "Chemical",
    "Other",
  ];
  const years = [
    "1st Year",
    "2nd Year",
    "3rd Year",
    "4th Year",
    "Masters",
    "PhD",
  ];
  const hostels = [
    "Boys Hostel A",
    "Boys Hostel B",
    "Girls Hostel A",
    "Girls Hostel B",
    "Day Scholar",
  ];

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleNext = async () => {
    // Validation
    if (!formData.enrollmentNumber.trim()) {
      Alert.alert("Missing Information", "Please enter your enrollment number");
      return;
    }
    if (!formData.fullName.trim()) {
      Alert.alert("Missing Information", "Please enter your full name");
      return;
    }
    if (!formData.course) {
      Alert.alert("Missing Information", "Please select your course");
      return;
    }
    if (!formData.year) {
      Alert.alert("Missing Information", "Please select your year");
      return;
    }

    setIsLoading(true);

    // Simulate data processing
    await new Promise((resolve) => setTimeout(resolve, 1000));

    updateUserData(formData);
    updateStep(2);
    setIsLoading(false);
  };

  const handleBack = () => {
    updateStep(0);
  };

  return (
    <ScreenWrapper>
      <ModernHeader title="Personal Information" />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <Text style={styles.subtitle}>Step 2 of 4</Text>
          </View>

          <View style={styles.content}>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Enrollment Number *</Text>
              <TextInput
                style={styles.textInput}
                value={formData.enrollmentNumber}
                onChangeText={(value) =>
                  handleInputChange("enrollmentNumber", value)
                }
                placeholder="CS2023001"
                placeholderTextColor="#666"
                autoCapitalize="characters"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Full Name *</Text>
              <TextInput
                style={styles.textInput}
                value={formData.fullName}
                onChangeText={(value) => handleInputChange("fullName", value)}
                placeholder="Enter your full name"
                placeholderTextColor="#666"
                autoCapitalize="words"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Course *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {courses.map((course) => (
                  <TouchableOpacity
                    key={course}
                    style={[
                      styles.chip,
                      formData.course === course && styles.chipSelected,
                    ]}
                    onPress={() => handleInputChange("course", course)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        formData.course === course && styles.chipTextSelected,
                      ]}
                    >
                      {course}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Year *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {years.map((year) => (
                  <TouchableOpacity
                    key={year}
                    style={[
                      styles.chip,
                      formData.year === year && styles.chipSelected,
                    ]}
                    onPress={() => handleInputChange("year", year)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        formData.year === year && styles.chipTextSelected,
                      ]}
                    >
                      {year}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Hostel</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {hostels.map((hostel) => (
                  <TouchableOpacity
                    key={hostel}
                    style={[
                      styles.chip,
                      formData.hostel === hostel && styles.chipSelected,
                    ]}
                    onPress={() => handleInputChange("hostel", hostel)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        formData.hostel === hostel && styles.chipTextSelected,
                      ]}
                    >
                      {hostel}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Phone Number</Text>
              <TextInput
                style={styles.textInput}
                value={formData.phoneNumber}
                onChangeText={(value) => handleInputChange("phoneNumber", value)}
                placeholder="+91 9876543210"
                placeholderTextColor="#666"
                keyboardType="phone-pad"
              />
            </View>

            <View style={styles.buttonContainer}>
              <ModernButton
                title="Back"
                variant="outline"
                onPress={handleBack}
                style={{ flex: 0.45 }}
              />
              <ModernButton
                title="Next"
                onPress={handleNext}
                loading={isLoading}
                style={{ flex: 0.45 }}
              />
            </View>

            <ModernCard style={styles.infoBox}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <Icon source="lock" size={20} color="#000000" />
                <Text style={styles.infoTitle}>Privacy & Security</Text>
              </View>
              <Text style={styles.infoText}>
                Your personal information is encrypted and only accessible to
                verified faculty members for verification purposes.
              </Text>
            </ModernCard>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 80,
  },
  header: {
    alignItems: "center",
    marginBottom: 30,
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
  },
  content: {
    flex: 1,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    color: "#000000",
    marginBottom: 8,
    fontWeight: "500",
  },
  textInput: {
    backgroundColor: "#FAFAFA",
    borderRadius: 12,
    padding: 16,
    color: "#000000",
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#EAEAEA",
  },
  chip: {
    backgroundColor: "#FAFAFA",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#EAEAEA",
  },
  chipSelected: {
    backgroundColor: "#0070F3",
    borderColor: "#0070F3",
  },
  chipText: {
    color: "#666",
    fontSize: 14,
  },
  chipTextSelected: {
    color: "#fff",
    fontWeight: "500",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
    marginBottom: 30,
  },
  infoBox: {
    padding: 16,
    borderWidth: 1,
    borderColor: "#EAEAEA",
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000000",
  },
  infoText: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
  },
});

export default PersonalInfoScreen;

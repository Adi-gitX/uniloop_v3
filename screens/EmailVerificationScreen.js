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

const EmailVerificationScreen = () => {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { updateUserData, updateStep } = useVerificationStore();

  const handleEmailSubmit = async () => {
    if (!email.trim() || !email.includes("@")) {
      Alert.alert("Invalid Email", "Please enter a valid email address");
      return;
    }

    setIsLoading(true);

    // Simulate email verification
    await new Promise((resolve) => setTimeout(resolve, 1500));

    updateUserData({ email });
    updateStep(1);
    setIsLoading(false);
  };

  return (
    <ScreenWrapper>
      <ModernHeader title="Welcome to Uniloop" />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <Text style={styles.subtitle}>Your Campus, Connected</Text>
          </View>

          <View style={styles.content}>
            <Text style={styles.stepTitle}>Step 1: Email Verification</Text>
            <Text style={styles.stepDescription}>
              Enter your university email address to get started with
              verification.
            </Text>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>University Email</Text>
              <TextInput
                style={styles.textInput}
                value={email}
                onChangeText={setEmail}
                placeholder="your.name@university.edu"
                placeholderTextColor="#666"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <ModernButton
              title="Send Verification Email"
              onPress={handleEmailSubmit}
              loading={isLoading}
              style={styles.button}
            />

            <ModernCard style={styles.infoBox}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <Icon source="email-check" size={20} color="#000000" />
                <Text style={styles.infoTitle}>What happens next?</Text>
              </View>
              <Text style={styles.infoText}>
                • We'll send a verification link to your email{"\n"}• Click the
                link to confirm your email address{"\n"}• Then proceed to complete
                your profile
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
    marginBottom: 40,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
  },
  content: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#000000",
    marginBottom: 8,
  },
  stepDescription: {
    fontSize: 14,
    color: "#666",
    marginBottom: 30,
    lineHeight: 20,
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
  button: {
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

export default EmailVerificationScreen;

import { Icon } from "react-native-paper";

const VerificationStatusScreen = () => {
  const {
    verificationStatus,
    verificationMessage,
    userData,
    resetVerification,
  } = useVerificationStore();

  const handleReset = () => {
    Alert.alert(
      "Reset Verification",
      "Are you sure you want to start the verification process again?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: () => {
            resetVerification();
            Alert.alert(
              "Reset Complete",
              "You can now start the verification process again."
            );
          },
        },
      ]
    );
  };

  const getStatusIcon = () => {
    switch (verificationStatus) {
      case "pending":
        return "clock-outline";
      case "approved":
        return "check-circle";
      case "rejected":
        return "close-circle";
      default:
        return "clipboard-text";
    }
  };

  const getStatusColor = () => {
    switch (verificationStatus) {
      case "pending":
        return "#f59e0b";
      case "approved":
        return "#10b981";
      case "rejected":
        return "#ef4444";
      default:
        return "#6b7280";
    }
  };

  const getStatusTitle = () => {
    switch (verificationStatus) {
      case "pending":
        return "Verification Pending";
      case "approved":
        return "Verification Approved";
      case "rejected":
        return "Verification Rejected";
      default:
        return "Verification Status";
    }
  };

  return (
    <ScreenWrapper background="gradient">
      <ModernHeader title="Verification Status" transparent={true} />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text style={styles.subtitle}>Faculty-backed verification</Text>
        </View>

        <ModernCard style={styles.statusCard} variant="glass">
          <View style={[styles.statusIcon, { backgroundColor: `${getStatusColor()}20` }]}>
            <Icon source={getStatusIcon()} size={32} color={getStatusColor()} />
          </View>

          <Text style={[styles.statusTitle, { color: getStatusColor() }]}>
            {getStatusTitle()}
          </Text>

          <Text style={styles.statusMessage}>
            {verificationMessage ||
              "Your verification request is being processed."}
          </Text>

          {verificationStatus === "pending" && (
            <View style={styles.pendingInfo}>
              <Text style={styles.pendingTitle}>What happens next?</Text>
              <View style={{ gap: 8 }}>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Icon source="account-eye" size={20} color="#f59e0b" />
                  <Text style={styles.pendingText}>Faculty will review your submitted documents</Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Icon source="clock-outline" size={20} color="#f59e0b" />
                  <Text style={styles.pendingText}>Verification typically takes 24-48 hours</Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Icon source="bell-ring" size={20} color="#f59e0b" />
                  <Text style={styles.pendingText}>You'll receive a notification when approved</Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Icon source="check-decagram" size={20} color="#f59e0b" />
                  <Text style={styles.pendingText}>Once verified, you'll have full access to Uniloop</Text>
                </View>
              </View>
            </View>
          )}

          {verificationStatus === "approved" && (
            <View style={styles.approvedInfo}>
              <Text style={styles.approvedTitle}>Welcome to Uniloop!</Text>
              <Text style={styles.approvedText}>
                Your account has been verified successfully. You now have access
                to all campus features including:
              </Text>
              <View style={{ gap: 8, marginTop: 8 }}>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Icon source="robot" size={20} color="#059669" />
                  <Text style={styles.featuresText}>Campus Genie AI Assistant</Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Icon source="account-group" size={20} color="#059669" />
                  <Text style={styles.featuresText}>Community Feed & Groups</Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Icon source="food" size={20} color="#059669" />
                  <Text style={styles.featuresText}>Mess Menu & Events</Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Icon source="shield-check" size={20} color="#059669" />
                  <Text style={styles.featuresText}>Safety Reporting</Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Icon source="book-open-variant" size={20} color="#059669" />
                  <Text style={styles.featuresText}>Study Partner Matching</Text>
                </View>
              </View>
            </View>
          )}

          {verificationStatus === "rejected" && (
            <View style={styles.rejectedInfo}>
              <Text style={styles.rejectedTitle}>Verification Issues</Text>
              <Text style={styles.rejectedText}>
                Your verification was rejected. Please check the reason above and
                resubmit with correct information.
              </Text>
            </View>
          )}
        </ModernCard>

        <ModernCard style={styles.userInfoCard} variant="glass">
          <Text style={styles.userInfoTitle}>Your Information</Text>
          <View style={styles.userInfoRow}>
            <Text style={styles.userInfoLabel}>Name:</Text>
            <Text style={styles.userInfoValue}>
              {userData.fullName || "Not provided"}
            </Text>
          </View>
          <View style={styles.userInfoRow}>
            <Text style={styles.userInfoLabel}>Enrollment:</Text>
            <Text style={styles.userInfoValue}>
              {userData.enrollmentNumber || "Not provided"}
            </Text>
          </View>
          <View style={styles.userInfoRow}>
            <Text style={styles.userInfoLabel}>Course:</Text>
            <Text style={styles.userInfoValue}>
              {userData.course || "Not provided"}
            </Text>
          </View>
          <View style={styles.userInfoRow}>
            <Text style={styles.userInfoLabel}>Year:</Text>
            <Text style={styles.userInfoValue}>
              {userData.year || "Not provided"}
            </Text>
          </View>
          <View style={styles.userInfoRow}>
            <Text style={styles.userInfoLabel}>Email:</Text>
            <Text style={styles.userInfoValue}>
              {userData.email || "Not provided"}
            </Text>
          </View>
        </ModernCard>

        {(verificationStatus === "rejected" ||
          verificationStatus === "not_started") && (
            <ModernButton
              title={verificationStatus === "rejected" ? "Resubmit Verification" : "Start Verification"}
              onPress={handleReset}
              style={styles.resetButton}
            />
          )}

        <ModernCard style={styles.helpCard} variant="glass">
          <Text style={styles.helpTitle}>Need Help?</Text>
          <Text style={styles.helpText}>
            If you're having trouble with verification, contact your faculty
            advisor or the IT department.
          </Text>
          <ModernButton
            title="Contact Support"
            variant="outline"
            style={styles.helpButton}
          />
        </ModernCard>
      </ScrollView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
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
  statusCard: {
    padding: 20,
    marginBottom: 20,
    alignItems: "center",
  },
  statusIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#F5F5F5",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  iconText: {
    fontSize: 30,
  },
  statusTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 8,
    textAlign: "center",
  },
  statusMessage: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 16,
  },
  pendingInfo: {
    backgroundColor: "rgba(245, 158, 11, 0.1)",
    borderRadius: 8,
    padding: 16,
    width: "100%",
    borderWidth: 1,
    borderColor: "rgba(245, 158, 11, 0.2)",
  },
  pendingTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#f59e0b",
    marginBottom: 8,
  },
  pendingText: {
    fontSize: 14,
    color: "#333",
    lineHeight: 20,
  },
  approvedInfo: {
    backgroundColor: "rgba(16, 185, 129, 0.1)",
    borderRadius: 8,
    padding: 16,
    width: "100%",
    borderWidth: 1,
    borderColor: "rgba(16, 185, 129, 0.2)",
  },
  approvedTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#10b981",
    marginBottom: 8,
  },
  approvedText: {
    fontSize: 14,
    color: "#333",
    lineHeight: 20,
    marginBottom: 8,
  },
  featuresText: {
    fontSize: 14,
    color: "#059669",
    lineHeight: 20,
  },
  rejectedInfo: {
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    borderRadius: 8,
    padding: 16,
    width: "100%",
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.2)",
  },
  rejectedTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#ef4444",
    marginBottom: 8,
  },
  rejectedText: {
    fontSize: 14,
    color: "#b91c1c",
    lineHeight: 20,
  },
  userInfoCard: {
    padding: 16,
    marginBottom: 20,
  },
  userInfoTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000000",
    marginBottom: 12,
  },
  userInfoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  userInfoLabel: {
    fontSize: 14,
    color: "#666",
  },
  userInfoValue: {
    fontSize: 14,
    color: "#000000",
    fontWeight: "500",
  },
  resetButton: {
    marginBottom: 20,
  },
  helpCard: {
    padding: 16,
  },
  helpTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000000",
    marginBottom: 8,
  },
  helpText: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
    marginBottom: 12,
  },
  helpButton: {
    marginTop: 8,
  },
});

export default VerificationStatusScreen;

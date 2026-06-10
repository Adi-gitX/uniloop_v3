import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  Linking,
  Dimensions,
} from "react-native";
import * as Location from "expo-location";
import { Icon } from "react-native-paper";
import useSafetyStore from "../stores/useSafetyStore";
import ScreenWrapper from "../components/ui/ScreenWrapper";
import ModernHeader from "../components/ui/ModernHeader";
import ModernCard from "../components/ui/ModernCard";
import ModernButton from "../components/ui/ModernButton";

const { width } = Dimensions.get("window");

const SOSScreen = () => {
  const [location, setLocation] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [reportDescription, setReportDescription] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [activeTab, setActiveTab] = useState("emergency"); // emergency, contacts, resources

  const {
    safetyCategories,
    emergencyContacts,
    safetyResources,
    submitSafetyReport,
    triggerEmergencyAlert,
    userReports,
  } = useSafetyStore();

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setErrorMsg("Permission to access location was denied");
        return;
      }

      let location = await Location.getCurrentPositionAsync({});
      setLocation(location);
    })();
  }, []);

  const handleEmergencySOS = () => {
    Alert.alert(
      "CONFIRM EMERGENCY",
      "Are you sure you want to trigger an emergency alert? This will notify security and your emergency contacts with your location.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "TRIGGER SOS",
          style: "destructive",
          onPress: async () => {
            const locString = location
              ? `${location.coords.latitude}, ${location.coords.longitude}`
              : "Unknown Location";
            triggerEmergencyAlert("emergency", locString);
            Alert.alert(
              "SOS TRIGGERED",
              "Security has been notified. Help is on the way."
            );
          },
        },
      ]
    );
  };

  const handleCategoryPress = (category) => {
    setSelectedCategory(category);
    setShowReportModal(true);
  };

  const handleSubmitReport = () => {
    if (!reportDescription.trim()) {
      Alert.alert("Required", "Please provide a description of the incident.");
      return;
    }

    const locString = location
      ? `${location.coords.latitude}, ${location.coords.longitude}`
      : "Unknown Location";

    submitSafetyReport({
      category: selectedCategory.key,
      description: reportDescription,
      isAnonymous,
      location: locString,
    });

    setShowReportModal(false);
    setReportDescription("");
    setIsAnonymous(false);
    Alert.alert("Report Submitted", "Thank you. Your report has been received.");
  };

  const handleCall = (number) => {
    Linking.openURL(`tel:${number}`);
  };

  const handleOpenResource = (url) => {
    Linking.openURL(url);
  };

  const renderEmergencyTab = () => (
    <View style={styles.tabContent}>
      {/* Big Red SOS Button */}
      <TouchableOpacity
        style={styles.sosButtonContainer}
        onPress={handleEmergencySOS}
        activeOpacity={0.8}
      >
        <View style={styles.sosButtonOuter}>
          <View style={styles.sosButtonInner}>
            <Icon source="alert-octagon" size={48} color="#FFFFFF" />
            <Text style={styles.sosButtonText}>SOS</Text>
          </View>
        </View>
        <Text style={styles.sosHelpText}>
          Press for immediate emergency assistance
        </Text>
      </TouchableOpacity>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Report</Text>
        <Text style={styles.sectionSubtitle}>
          Select a category to report an issue
        </Text>

        <View style={styles.categoriesGrid}>
          {safetyCategories.map((cat) => (
            <TouchableOpacity
              key={cat.key}
              style={styles.categoryCard}
              onPress={() => handleCategoryPress(cat)}
            >
              <View style={styles.categoryIcon}>
                <Icon source={cat.icon} size={28} color="#000000" />
              </View>
              <Text style={styles.categoryLabel}>{cat.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Recent Activity */}
      {userReports.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Reports</Text>
          {userReports.slice(0, 3).map((report) => (
            <ModernCard key={report.id} style={{ marginBottom: 10 }}>
              <View style={styles.reportHeader}>
                <View style={styles.reportBadge}>
                  <Text style={styles.reportCategory}>
                    {safetyCategories.find((c) => c.key === report.category)
                      ?.label || report.category}
                  </Text>
                </View>
                <Text style={styles.reportTime}>
                  {new Date(report.timestamp).toLocaleDateString()}
                </Text>
              </View>
              <Text style={styles.reportDescription} numberOfLines={2}>
                {report.description}
              </Text>
              <View style={styles.reportStatus}>
                <Icon
                  source={
                    report.status === "resolved"
                      ? "check-circle"
                      : "clock-outline"
                  }
                  size={14}
                  color={report.status === "resolved" ? "#10B981" : "#F5A623"}
                />
                <Text
                  style={[
                    styles.reportStatusText,
                    {
                      color:
                        report.status === "resolved" ? "#10B981" : "#F5A623",
                    },
                  ]}
                >
                  {report.status.toUpperCase()}
                </Text>
              </View>
            </ModernCard>
          ))}
        </View>
      )}
    </View>
  );

  const renderContactsTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Emergency Contacts</Text>
      <Text style={styles.sectionSubtitle}>
        Tap to call directly
      </Text>

      {emergencyContacts.map((contact, index) => (
        <TouchableOpacity
          key={index}
          style={styles.contactCard}
          onPress={() => handleCall(contact.number)}
        >
          <View style={styles.contactIcon}>
            <Icon source="phone" size={24} color="#0070F3" />
          </View>
          <View style={styles.contactInfo}>
            <Text style={styles.contactName}>{contact.name}</Text>
            <Text style={styles.contactType}>
              {contact.type.charAt(0).toUpperCase() + contact.type.slice(1)}
            </Text>
          </View>
          <Icon source="chevron-right" size={20} color="#666" />
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderResourcesTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Safety Resources</Text>
      <Text style={styles.sectionSubtitle}>
        Guides and procedures
      </Text>

      {safetyResources.map((resource, index) => (
        <TouchableOpacity
          key={index}
          style={styles.resourceCard}
          onPress={() => handleOpenResource(resource.url)}
        >
          <View style={styles.resourceIcon}>
            <Icon source="book-open-variant" size={24} color="#0070F3" />
          </View>
          <View style={styles.resourceInfo}>
            <Text style={styles.resourceTitle}>{resource.title}</Text>
            <Text style={styles.resourceDescription}>
              {resource.description}
            </Text>
          </View>
          <Icon source="open-in-new" size={20} color="#666" />
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <ScreenWrapper>
      <ModernHeader title="Safety Center" />

      {/* Custom Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "emergency" && styles.activeTab]}
          onPress={() => setActiveTab("emergency")}
        >
          <Icon
            source="alert-octagon"
            size={20}
            color={activeTab === "emergency" ? "#000000" : "#666"}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === "emergency" && styles.activeTabText,
            ]}
          >
            SOS
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "contacts" && styles.activeTab]}
          onPress={() => setActiveTab("contacts")}
        >
          <Icon
            source="phone"
            size={20}
            color={activeTab === "contacts" ? "#000000" : "#666"}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === "contacts" && styles.activeTabText,
            ]}
          >
            Contacts
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "resources" && styles.activeTab]}
          onPress={() => setActiveTab("resources")}
        >
          <Icon
            source="book-open-variant"
            size={20}
            color={activeTab === "resources" ? "#000000" : "#666"}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === "resources" && styles.activeTabText,
            ]}
          >
            Resources
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {activeTab === "emergency" && renderEmergencyTab()}
        {activeTab === "contacts" && renderContactsTab()}
        {activeTab === "resources" && renderResourcesTab()}
      </ScrollView>

      {/* Report Modal */}
      <Modal
        visible={showReportModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowReportModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Report {selectedCategory?.label}
              </Text>
              <TouchableOpacity onPress={() => setShowReportModal(false)}>
                <Icon source="close" size={24} color="#000000" />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Description</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Describe the incident details..."
              placeholderTextColor="#666"
              multiline
              numberOfLines={4}
              value={reportDescription}
              onChangeText={setReportDescription}
            />

            <TouchableOpacity
              style={styles.anonymousToggle}
              onPress={() => setIsAnonymous(!isAnonymous)}
            >
              <Icon
                source={isAnonymous ? "lock" : "account"}
                size={20}
                color={isAnonymous ? "#0070F3" : "#666"}
              />
              <Text
                style={[
                  styles.anonymousToggleText,
                  isAnonymous && { color: "#0070F3", fontWeight: "600" },
                ]}
              >
                Report as {isAnonymous ? "Anonymous" : "Myself"}
              </Text>
              <View style={{ flex: 1 }} />
              <Icon
                source={
                  isAnonymous ? "checkbox-marked" : "checkbox-blank-outline"
                }
                size={24}
                color={isAnonymous ? "#0070F3" : "#666"}
              />
            </TouchableOpacity>

            <ModernButton
              title="Submit Report"
              onPress={handleSubmitReport}
              style={{ marginTop: 20 }}
            />
          </View>
        </View>
      </Modal>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabsContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingTop: 80,
    paddingBottom: 16,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#EAEAEA",
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    gap: 6,
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: "#F5F5F5",
  },
  tabText: {
    color: "#666",
    fontWeight: "500",
    fontSize: 14,
  },
  activeTabText: {
    color: "#000000",
    fontWeight: "600",
  },
  tabContent: {
    padding: 16,
  },
  sosButtonContainer: {
    alignItems: "center",
    marginVertical: 20,
  },
  sosButtonOuter: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: "rgba(255, 69, 69, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 69, 69, 0.2)",
  },
  sosButtonInner: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: "#FF4545",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#FF4545",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  sosButtonText: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "800",
    marginTop: 4,
  },
  sosHelpText: {
    color: "#666",
    marginTop: 16,
    fontSize: 14,
    textAlign: "center",
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000000",
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: "#666",
    marginBottom: 16,
  },
  categoriesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  categoryCard: {
    width: (width - 44) / 2,
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#EAEAEA",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#F5F5F5",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  categoryLabel: {
    color: "#000000",
    fontWeight: "600",
    fontSize: 14,
  },
  reportHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  reportBadge: {
    backgroundColor: "#F5F5F5",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  reportCategory: {
    color: "#000000",
    fontSize: 12,
    fontWeight: "600",
  },
  reportTime: {
    color: "#666",
    fontSize: 12,
  },
  reportDescription: {
    color: "#333",
    fontSize: 14,
    marginBottom: 12,
    lineHeight: 20,
  },
  reportStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  reportStatusText: {
    fontSize: 12,
    fontWeight: "600",
  },
  contactCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FAFAFA",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#EAEAEA",
  },
  contactIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
    borderWidth: 1,
    borderColor: "#EAEAEA",
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    color: "#000000",
    fontSize: 16,
    fontWeight: "600",
  },
  contactType: {
    color: "#666",
    fontSize: 13,
  },
  resourceCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FAFAFA",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#EAEAEA",
  },
  resourceIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
    borderWidth: 1,
    borderColor: "#EAEAEA",
  },
  resourceInfo: {
    flex: 1,
  },
  resourceTitle: {
    color: "#000000",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  resourceDescription: {
    color: "#333",
    fontSize: 13,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    minHeight: 400,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#000000",
  },
  inputLabel: {
    color: "#000000",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: "#FAFAFA",
    borderRadius: 12,
    padding: 16,
    color: "#000000",
    fontSize: 16,
    height: 120,
    textAlignVertical: "top",
    borderWidth: 1,
    borderColor: "#EAEAEA",
    marginBottom: 20,
  },
  anonymousToggle: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FAFAFA",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#EAEAEA",
    gap: 12,
  },
  anonymousToggleText: {
    color: "#000000",
    fontSize: 16,
  },
});

export default SOSScreen;

import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
  Dimensions,
  Animated,
  Image,
} from "react-native";
import { Icon } from "react-native-paper";
import useVerificationStore from "../stores/useVerificationStore";
import useAdminStore from "../stores/useAdminStore";
import ScreenWrapper from "../components/ui/ScreenWrapper";
import ModernCard from "../components/ui/ModernCard";
import ModernButton from "../components/ui/ModernButton";
import useScrollAnimation from "../hooks/useScrollAnimation";
import useUIStore from "../stores/useUIStore";

const { width } = Dimensions.get("window");

const AdminDashboardScreen = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState("overview");
  const { handleScroll } = useScrollAnimation();
  const { isNavBarVisible } = useUIStore();
  const { userData } = useVerificationStore();
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(translateY, {
      toValue: isNavBarVisible ? 0 : -100,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [isNavBarVisible]);

  const {
    pendingVerifications,
    reportedPosts,
    safetyReports,
    analytics,
    approveVerification,
    rejectVerification,
    resolveReport,
    updateSafetyReport,
    fetchDashboardData,
  } = useAdminStore();

  useEffect(() => {
    console.log("AdminDashboardScreen mounted, calling fetchDashboardData");
    fetchDashboardData();
  }, []);

  const tabs = [
    { key: "overview", label: "Overview" },
    { key: "verifications", label: "Verifications" },
    { key: "moderation", label: "Moderation" },
    { key: "safety", label: "Safety" },
  ];

  const handleApproveVerification = (id) => {
    Alert.alert("Approve Verification", "Approve this user?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Approve",
        onPress: () => {
          approveVerification(id);
        },
      },
    ]);
  };

  const handleRejectVerification = (id) => {
    Alert.prompt("Reject Verification", "Reason for rejection:", (reason) => {
      if (reason?.trim()) {
        rejectVerification(id, reason.trim());
      }
    });
  };

  const handleResolveReport = (id) => {
    Alert.alert("Resolve Report", "Select an action", [
      { text: "Cancel", style: "cancel" },
      { text: "Remove Post", onPress: () => resolveReport(id, "Post removed") },
      { text: "Warn User", onPress: () => resolveReport(id, "User warned") },
      { text: "No action", onPress: () => resolveReport(id, "No action") },
    ]);
  };

  const handleUpdateSafety = (id, status) => {
    updateSafetyReport(id, { status });
  };

  // --- Components ---

  const StatCard = ({ label, value, icon }) => (
    <ModernCard style={styles.statCard} variant="glass">
      <View style={styles.statHeader}>
        <Text style={styles.statLabel}>{label}</Text>
        <View style={styles.iconContainer}>
          <Icon source={icon} size={16} color="#666" />
        </View>
      </View>
      <Text style={styles.statValue}>{value}</Text>
    </ModernCard>
  );

  const ActionButton = ({ icon, label, onPress }) => (
    <TouchableOpacity onPress={onPress} style={{ flex: 1 }}>
      <ModernCard style={styles.actionButton} variant="glass">
        <Icon source={icon} size={24} color="#000" />
        <Text style={styles.actionButtonText}>{label}</Text>
      </ModernCard>
    </TouchableOpacity>
  );

  // --- Render functions ---

  const renderOverview = () => (
    <ScrollView
      style={styles.contentScroll}
      showsVerticalScrollIndicator={false}
      onScroll={handleScroll}
      scrollEventThrottle={16}

    >
      <View style={styles.gridContainer}>
        <StatCard label="Total Users" value={analytics.totalUsers} icon="account-group" />
        <StatCard label="Verified" value={analytics.verifiedUsers} icon="check-decagram" />
        <StatCard label="Pending" value={analytics.pendingVerifications} icon="clock-outline" />
        <StatCard label="Reports" value={analytics.reportedPosts} icon="flag-variant" />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionHeader}>Quick Actions</Text>
        <View style={styles.actionGrid}>
          <ActionButton icon="account-check" label="Verify Users" onPress={() => setActiveTab("verifications")} />
          <ActionButton icon="shield-check" label="Moderation" onPress={() => setActiveTab("moderation")} />
          <ActionButton icon="alert-circle" label="Safety Center" onPress={() => setActiveTab("safety")} />
        </View>
      </View>
    </ScrollView>
  );

  const renderVerifications = () => (
    <ScrollView
      style={styles.contentScroll}
      showsVerticalScrollIndicator={false}
      onScroll={handleScroll}
      scrollEventThrottle={16}
    >
      <View style={styles.tableHeader}>
        <Text style={styles.tableTitle}>Pending Requests</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{pendingVerifications.length}</Text>
        </View>
      </View>

      <ModernCard style={styles.tableCard} variant="glass">
        {pendingVerifications.map((v, i) => (
          <View key={v.id} style={[styles.tableRow, i === pendingVerifications.length - 1 && styles.lastRow]}>
            <View style={styles.userCell}>
              <View style={styles.avatarSmall}>
                <Text style={styles.avatarTextSmall}>{v.fullName[0]}</Text>
              </View>
              <View>
                <Text style={styles.rowTitle}>{v.fullName}</Text>
                <Text style={styles.rowSubtitle}>{v.email}</Text>
              </View>
            </View>
            <View style={styles.actionsCell}>
              <TouchableOpacity onPress={() => handleRejectVerification(v.id)} style={styles.iconAction}>
                <Icon source="close" size={18} color="#666" />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleApproveVerification(v.id)} style={[styles.iconAction, styles.iconActionPrimary]}>
                <Icon source="check" size={18} color="#FFF" />
              </TouchableOpacity>
            </View>
          </View>
        ))}
        {pendingVerifications.length === 0 && (
          <View style={styles.emptyState}>
            <Icon source="check-all" size={32} color="#CCC" />
            <Text style={styles.emptyText}>No pending verifications</Text>
          </View>
        )}
      </ModernCard>
    </ScrollView>
  );

  const renderModeration = () => (
    <ScrollView
      style={styles.contentScroll}
      showsVerticalScrollIndicator={false}
      onScroll={handleScroll}
      scrollEventThrottle={16}
    >
      <View style={styles.tableHeader}>
        <Text style={styles.tableTitle}>Reported Content</Text>
      </View>

      <ModernCard style={styles.tableCard} variant="glass">
        {reportedPosts.map((r, i) => (
          <View key={r.id} style={[styles.tableRow, i === reportedPosts.length - 1 && styles.lastRow]}>
            <View style={{ flex: 1 }}>
              <View style={styles.reportMeta}>
                <View style={styles.tag}>
                  <Text style={styles.tagText}>{r.reportReason}</Text>
                </View>
                <Text style={styles.severityText}>{r.severity}</Text>
              </View>
              <Text style={styles.contentPreview} numberOfLines={2}>"{r.postContent}"</Text>
            </View>
            <ModernButton
              title="Review"
              variant="primary"
              style={{ height: 36, paddingHorizontal: 12 }}
              textStyle={{ fontSize: 12 }}
              onPress={() => handleResolveReport(r.id)}
            />
          </View>
        ))}
        {reportedPosts.length === 0 && (
          <View style={styles.emptyState}>
            <Icon source="shield-check-outline" size={32} color="#CCC" />
            <Text style={styles.emptyText}>All caught up</Text>
          </View>
        )}
      </ModernCard>
    </ScrollView>
  );

  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case "high": return "#FF4545";
      case "medium": return "#FFAA00";
      case "low": return "#00CC66";
      default: return "#666";
    }
  };

  const renderSafety = () => (
    <ScrollView
      style={styles.contentScroll}
      showsVerticalScrollIndicator={false}
      onScroll={handleScroll}
      scrollEventThrottle={16}
    >
      <View style={styles.tableHeader}>
        <Text style={styles.tableTitle}>Safety Alerts</Text>
        <View style={[styles.badge, { backgroundColor: "#FF4545" }]}>
          <Text style={styles.badgeText}>{safetyReports.length}</Text>
        </View>
      </View>

      <View style={{ gap: 12, paddingBottom: 40 }}>
        {safetyReports.map((r) => (
          <ModernCard key={r.id} style={styles.safetyCard} variant="glass">
            <View style={styles.safetyHeader}>
              <View style={styles.safetyHeaderLeft}>
                <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(r.priority) + "20" }]}>
                  <Icon source="alert-circle" size={14} color={getPriorityColor(r.priority)} />
                  <Text style={[styles.priorityText, { color: getPriorityColor(r.priority) }]}>
                    {r.priority?.toUpperCase() || "MEDIUM"}
                  </Text>
                </View>
                <Text style={styles.safetyCategory}>{r.category}</Text>
              </View>
              <Text style={styles.safetyTime}>
                {new Date(r.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>

            <View style={styles.safetyBody}>
              <View style={styles.safetyRow}>
                <Icon source="account" size={16} color="#666" />
                <Text style={styles.safetyText}>{r.reporterName || "Anonymous"}</Text>
              </View>
              <View style={styles.safetyRow}>
                <Icon source="map-marker" size={16} color="#666" />
                <Text style={styles.safetyText}>{r.location || "Unknown Location"}</Text>
              </View>
              <View style={styles.safetyContentBox}>
                <Text style={styles.safetyDescription}>{r.description}</Text>
              </View>
            </View>

            <View style={styles.safetyActions}>
              <ModernButton
                title="Investigate"
                variant="outline"
                style={{ flex: 1, height: 36 }}
                textStyle={{ fontSize: 12 }}
                onPress={() => handleUpdateSafety(r.id, "Investigating")}
              />
              <ModernButton
                title="Resolve"
                variant="primary"
                style={{ flex: 1, height: 36, backgroundColor: "#00CC66" }}
                textStyle={{ fontSize: 12 }}
                onPress={() => handleUpdateSafety(r.id, "Resolved")}
              />
            </View>
          </ModernCard>
        ))}
        {safetyReports.length === 0 && (
          <View style={styles.emptyState}>
            <Icon source="shield-check" size={48} color="#CCC" />
            <Text style={styles.emptyText}>No active safety alerts</Text>
            <Text style={styles.emptySubText}>Campus is safe!</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );

  return (
    <ScreenWrapper background="gradient">
      {/* Custom Header */}
      <Animated.View style={[styles.header, { transform: [{ translateY: translateY }] }]}>
        <TouchableOpacity onPress={() => navigation.navigate('Profile')} activeOpacity={0.7} style={styles.headerLeft}>
          <Image
            source={userData.profileImage ? { uri: userData.profileImage } : { uri: "https://i.pravatar.cc/150?img=11" }}
            style={styles.profilePic}
          />
        </TouchableOpacity>

        <View style={styles.headerCenterContainer} pointerEvents="box-none">
          <View style={styles.dashboardTitle}>
            <Icon source="shield-account" size={18} color="#0F1419" />
            <Text style={styles.dashboardTitleText}>Admin Dashboard</Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.iconButton} onPress={fetchDashboardData}>
            <Icon source="refresh" size={24} color="#000" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate("Profile")}>
            <Image
              source={userData.profileImage ? { uri: userData.profileImage } : { uri: "https://i.pravatar.cc/150?img=11" }}
              style={styles.headerAvatar}
            />
          </TouchableOpacity>
        </View>
      </Animated.View>

      <View style={styles.container}>
        {/* Tabs */}
        <View style={styles.tabsWrapper}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsContainer}>
            {tabs.map((tab) => (
              <TouchableOpacity
                key={tab.key}
                style={[styles.tab, activeTab === tab.key && styles.activeTab]}
                onPress={() => setActiveTab(tab.key)}
              >
                <Text style={[styles.tabText, activeTab === tab.key && styles.activeTabText]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {activeTab === "overview" && renderOverview()}
          {activeTab === "verifications" && renderVerifications()}
          {activeTab === "moderation" && renderModeration()}
          {activeTab === "safety" && renderSafety()}
        </View>
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === 'ios' ? 60 : 80, // Adjust for header
  },
  tabsWrapper: {
    paddingVertical: 12,
  },
  tabsContainer: {
    paddingHorizontal: 16,
    gap: 8,
  },
  tab: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 30, // Pill shape
    backgroundColor: "rgba(255, 255, 255, 0.3)", // Glassy inactive
    marginRight: 8,
  },
  activeTab: {
    backgroundColor: "#000", // Solid black active
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
  },
  activeTabText: {
    color: "#FFF",
  },
  content: {
    flex: 1,
  },
  contentScroll: {
    flex: 1,
    padding: 16,
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 32,
  },
  statCard: {
    width: (width - 44) / 2, // 2 columns with gap
    padding: 16,
  },
  statHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  statLabel: {
    fontSize: 13,
    color: "#666",
    fontWeight: "500",
    flex: 1,
  },
  iconContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#F5F5F5",
    justifyContent: "center",
    alignItems: "center",
  },
  statValue: {
    fontSize: 28,
    fontWeight: "700",
    color: "#000",
    letterSpacing: -1,
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000",
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  actionGrid: {
    flexDirection: "row",
    gap: 12,
  },
  actionButton: {
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    gap: 12,
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#000",
  },
  tableHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 8,
  },
  tableTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000",
    letterSpacing: -0.5,
  },
  badge: {
    backgroundColor: "#000",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#FFF",
  },
  tableCard: {
    padding: 0,
    overflow: "hidden",
  },
  tableRow: {
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#F5F5F5",
    gap: 12,
  },
  lastRow: {
    borderBottomWidth: 0,
  },
  userCell: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  avatarSmall: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F5F5F5",
    borderWidth: 1,
    borderColor: "#EAEAEA",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarTextSmall: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#000",
  },
  rowSubtitle: {
    fontSize: 13,
    color: "#666",
  },
  actionsCell: {
    flexDirection: "row",
    gap: 8,
  },
  iconAction: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#EAEAEA",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  iconActionPrimary: {
    backgroundColor: "#000",
    borderColor: "#000",
  },
  emptyState: {
    padding: 40,
    alignItems: "center",
    gap: 12,
  },
  emptyText: {
    color: "#999",
    fontSize: 14,
  },
  reportMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  tag: {
    backgroundColor: "#F5F5F5",
    borderWidth: 1,
    borderColor: "#EAEAEA",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  tagText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#000",
  },
  severityText: {
    fontSize: 12,
    color: "#666",
    fontWeight: "500",
  },
  contentPreview: {
    fontSize: 14,
    color: "#333",
    marginTop: 4,
    lineHeight: 20,
  },
  statusActions: {
    flexDirection: "column",
    gap: 8,
    alignItems: "flex-end",
  },
  // Header styles
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    paddingBottom: 16,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  headerLeft: {
    zIndex: 2,
  },
  profilePic: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E5E7EB',
  },
  headerCenterContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: Platform.OS === 'ios' ? 50 : 20,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
    paddingTop: 6,
  },
  dashboardTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.03)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  dashboardTitleText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F1419',
  },
  headerRight: {
    flexDirection: 'row',
    gap: 8,
    zIndex: 2,
  },
  headerIcon: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  // Safety Styles
  safetyCard: {
    padding: 16,
    borderRadius: 16,
  },
  safetyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  safetyHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  priorityBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: "700",
  },
  safetyCategory: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
  },
  safetyTime: {
    fontSize: 12,
    color: "#666",
  },
  safetyBody: {
    gap: 8,
    marginBottom: 16,
  },
  safetyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  safetyText: {
    fontSize: 13,
    color: "#333",
  },
  safetyContentBox: {
    backgroundColor: "rgba(0,0,0,0.03)",
    padding: 12,
    borderRadius: 8,
    marginTop: 4,
  },
  safetyDescription: {
    fontSize: 14,
    color: "#000",
    lineHeight: 20,
  },
  safetyActions: {
    flexDirection: "row",
    gap: 12,
  },
  emptySubText: {
    fontSize: 12,
    color: "#999",
    marginTop: 4,
  },
});

export default AdminDashboardScreen;

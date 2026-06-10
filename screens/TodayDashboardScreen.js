import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert,
  Platform,
  Dimensions,
  Image,
} from "react-native";
import { Icon } from "react-native-paper";
import useTodayStore from "../stores/useTodayStore";
import ScreenWrapper from "../components/ui/ScreenWrapper";
import ModernHeader from "../components/ui/ModernHeader";
import ModernCard from "../components/ui/ModernCard";
import ModernButton from "../components/ui/ModernButton";
import useScrollAnimation from "../hooks/useScrollAnimation";

const { width } = Dimensions.get("window");

// Function to determine which meal to show based on current time
const getMealByTime = () => {
  const hour = new Date().getHours();

  if (hour >= 6 && hour < 10) return "breakfast";
  if (hour >= 10 && hour < 16) return "lunch";
  if (hour >= 16 && hour < 19) return "snacks";
  return "dinner";
};

const TodayDashboardScreen = () => {
  const [selectedMeal, setSelectedMeal] = useState(getMealByTime());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showEventModal, setShowEventModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [selectedMenuItem, setSelectedMenuItem] = useState(null);
  const [selectedRating, setSelectedRating] = useState(0);
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);

  const { handleScroll } = useScrollAnimation();

  const {
    messMenu,
    todaysClasses,
    upcomingTests,
    attendance,
    lectureHistory,
    rateMenuItem,
    fetchMessMenu,
    fetchClasses,
    fetchAttendance,
    fetchLectureHistory,
    loadingMessMenu,
    loadingClasses,
    loadingAttendance,
    loadingLectureHistory,
    messMenuError,
    classesError,
    attendanceError,
  } = useTodayStore();

  const DEFAULT_MESS_TOKEN =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6OTExLCJyb2xlIjoiU1RVREVOVCIsIlJlZiI6IjIzMDE0NSIsImlhdCI6MTc1NzUyMjg1NywiZXhwIjoxODgzNzUzMjU3fQ.uYEyson0RegG1eI5qoGSKSsAxNoqOPk6nYlT7GObG1Y";

  useEffect(() => {
    handleLoadMenu();
    handleLoadClasses();
    fetchAttendance();
    // Update meal tab based on current time when date changes
    setSelectedMeal(getMealByTime());
  }, [selectedDate]);

  const formatDateYMD = (d) => {
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  const changeDate = (days) =>
    setSelectedDate((prev) => {
      const next = new Date(prev);
      next.setDate(next.getDate() + days);
      return next;
    });

  const handleRateItem = (mealType, itemIndex) => {
    setSelectedMenuItem({ mealType, itemIndex, item: messMenu[mealType][itemIndex] });
    setShowRatingModal(true);
  };

  const submitRating = async () => {
    if (selectedMenuItem && selectedRating > 0) {
      // Close modal immediately to prevent flash
      setShowRatingModal(false);

      // Submit rating in background
      await rateMenuItem(selectedMenuItem.mealType, selectedMenuItem.itemIndex, selectedRating);

      // Reset state after modal animation completes
      setTimeout(() => {
        setSelectedMenuItem(null);
        setSelectedRating(0);
      }, 300);
    }
  };

  const handleClassPress = (classItem) => {
    setSelectedEvent(classItem);
    setShowEventModal(true);
  };

  const handleLoadClasses = async () => {
    const dateStr = formatDateYMD(selectedDate);
    await fetchClasses(dateStr);
  };

  const handleAttendancePress = async () => {
    setShowAttendanceModal(true);
    if (lectureHistory.length === 0) {
      await fetchLectureHistory();
    }
  };

  const handleLoadMenu = async () => {
    const dateStr = formatDateYMD(selectedDate);
    await fetchMessMenu(dateStr, DEFAULT_MESS_TOKEN);
  };

  const getMealIcon = (meal) => {
    switch (meal) {
      case "breakfast": return "coffee-outline";
      case "lunch": return "food-variant";
      case "snacks": return "cookie-outline";
      case "dinner": return "food-turkey";
      default: return "food";
    }
  };

  return (
    <ScreenWrapper background="gradient">
      <ModernHeader
        title="Today"
        logo={require('../assets/splash-icon.png')}
        showProfile={true}
      />
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 120, paddingTop: Platform.OS === 'ios' ? 60 : 80 }}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        {/* Date Header */}
        <View style={styles.headerSection}>
          <View>
            <Text style={styles.dateTitle}>
              {selectedDate.toLocaleDateString("en-US", { weekday: "long" })}
            </Text>
            <Text style={styles.dateSubtitle}>
              {selectedDate.toLocaleDateString("en-US", { month: "long", day: "numeric" })}
            </Text>
          </View>

          <View style={styles.dateControls}>
            <TouchableOpacity onPress={() => changeDate(-1)} style={styles.iconButton}>
              <Icon source="chevron-left" size={24} color="#000" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => changeDate(1)} style={styles.iconButton}>
              <Icon source="chevron-right" size={24} color="#000" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Mess Menu Section */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Mess Menu</Text>
            {loadingMessMenu && <Text style={styles.loadingText}>Updating...</Text>}
          </View>

          {/* Premium Tab Bar for Meals */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.mealSelector}
            contentContainerStyle={{ paddingRight: 16 }}
          >
            {["breakfast", "lunch", "snacks", "dinner"].map((meal) => (
              <TouchableOpacity
                key={meal}
                style={[
                  styles.mealTab,
                  selectedMeal === meal && styles.mealTabActive,
                ]}
                onPress={() => setSelectedMeal(meal)}
              >
                <Icon
                  source={getMealIcon(meal)}
                  size={18}
                  color={selectedMeal === meal ? "#FFF" : "#333"}
                />
                <Text
                  style={[
                    styles.mealTabText,
                    selectedMeal === meal && styles.mealTabTextActive,
                  ]}
                >
                  {meal.charAt(0).toUpperCase() + meal.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <ModernCard style={styles.menuCard} variant="glass">
            {messMenuError ? (
              <View style={styles.emptyState}>
                <Icon source="alert-circle-outline" size={32} color="#FF4545" />
                <Text style={styles.errorText}>Could not load menu</Text>
              </View>
            ) : (messMenu && (messMenu[selectedMeal] || [])).length > 0 ? (
              <View style={styles.menuList}>
                {(messMenu[selectedMeal] || []).map((item, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.menuItem}
                    onPress={() => handleRateItem(selectedMeal, index)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.menuItemContent}>
                      <Text style={styles.menuItemName}>{item.name}</Text>
                      <Text style={styles.menuItemCategory}>{item.category || "Main Course"}</Text>
                    </View>
                    <View style={styles.ratingBadge}>
                      <Icon source="star" size={14} color="#F5A623" />
                      <Text style={styles.ratingValue}>
                        {(item.rating || 4.0).toFixed(1)}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <View style={styles.emptyState}>
                <Icon source="food-off" size={32} color="#CCC" />
                <Text style={styles.emptyText}>No menu available</Text>
              </View>
            )}
          </ModernCard>
        </View>

        {/* Attendance Section */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Attendance</Text>
            {loadingAttendance && <Text style={styles.loadingText}>Updating...</Text>}
            <TouchableOpacity onPress={fetchAttendance}>
              <Icon source="refresh" size={20} color="#000" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            activeOpacity={0.9}
            onPress={handleAttendancePress}
          >
            <ModernCard style={styles.attendanceCard} variant="glass">
              {attendanceError ? (
                <View style={styles.emptyState}>
                  <Icon source="alert-circle-outline" size={32} color="#FF4545" />
                  <Text style={styles.errorText}>Could not load attendance</Text>
                </View>
              ) : (
                <View style={styles.attendanceContent}>
                  <View style={styles.attendanceHeader}>
                    <Text style={styles.attendancePercentage}>{attendance.percentage.toFixed(1)}%</Text>
                    <View style={[
                      styles.attendanceStatusBadge,
                      attendance.status === 'Good' && { backgroundColor: '#E8F5E9' },
                      attendance.status === 'Warning' && { backgroundColor: '#FFF3E0' },
                      attendance.status === 'Low' && { backgroundColor: '#FFEBEE' }
                    ]}>
                      <Icon
                        source={attendance.status === 'Good' ? 'check-circle' : attendance.status === 'Warning' ? 'alert' : 'alert-circle'}
                        size={16}
                        color={attendance.status === 'Good' ? '#2E7D32' : attendance.status === 'Warning' ? '#F57C00' : '#C62828'}
                      />
                      <Text style={[
                        styles.attendanceStatusText,
                        attendance.status === 'Good' && { color: '#2E7D32' },
                        attendance.status === 'Warning' && { color: '#F57C00' },
                        attendance.status === 'Low' && { color: '#C62828' }
                      ]}>
                        {attendance.status === 'Good' ? 'Good Standing' : attendance.status === 'Warning' ? 'Warning' : 'Low Attendance'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.attendanceProgressBar}>
                    <View style={[
                      styles.attendanceProgressFill,
                      { width: `${attendance.percentage}%` },
                      attendance.status === 'Good' && { backgroundColor: '#4CAF50' },
                      attendance.status === 'Warning' && { backgroundColor: '#FF9800' },
                      attendance.status === 'Low' && { backgroundColor: '#F44336' }
                    ]} />
                  </View>

                  <Text style={styles.attendanceStats}>
                    {attendance.attended} of {attendance.total} classes attended
                  </Text>
                </View>
              )}
            </ModernCard>
          </TouchableOpacity>
        </View>

        {/* Classes Section */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Today's Classes</Text>
            {loadingClasses && <Text style={styles.loadingText}>Loading...</Text>}
            <TouchableOpacity onPress={handleLoadClasses}>
              <Icon source="refresh" size={20} color="#000" />
            </TouchableOpacity>
          </View>

          {classesError ? (
            <ModernCard style={styles.emptyEventCard} variant="glass">
              <Icon source="alert-circle-outline" size={32} color="#FF4545" />
              <Text style={styles.errorText}>Could not load classes</Text>
            </ModernCard>
          ) : todaysClasses.length > 0 ? (
            todaysClasses.map((classItem) => (
              <TouchableOpacity
                key={classItem.id}
                activeOpacity={0.9}
                onPress={() => handleClassPress(classItem)}
              >
                <ModernCard style={styles.eventCard} variant="glass">
                  <View style={styles.eventContent}>
                    <View style={styles.eventHeader}>
                      <Text style={styles.eventTitle}>{classItem.courseName}</Text>
                      <View style={[styles.categoryTag, { backgroundColor: classItem.isOffline ? '#E8F5E9' : '#E3F2FD' }]}>
                        <Text style={[styles.categoryTagText, { color: classItem.isOffline ? '#2E7D32' : '#1565C0' }]}>
                          {classItem.roomNumber}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.eventDetails}>
                      <View style={styles.eventDetailItem}>
                        <Icon source="clock-outline" size={16} color="#666" />
                        <Text style={styles.eventDetailText}>{classItem.timeRange}</Text>
                      </View>
                      {classItem.instructorName && (
                        <View style={styles.eventDetailItem}>
                          <Icon source="account-outline" size={16} color="#666" />
                          <Text style={styles.eventDetailText}>{classItem.instructorName}</Text>
                        </View>
                      )}
                    </View>

                    {classItem.topics && classItem.topics.length > 0 && (
                      <View style={styles.topicsContainer}>
                        <Text style={styles.topicsLabel}>Topics:</Text>
                        <Text style={styles.topicsText} numberOfLines={2}>{classItem.topics.join(", ")}</Text>
                      </View>
                    )}
                  </View>
                </ModernCard>
              </TouchableOpacity>
            ))
          ) : (
            <ModernCard style={styles.emptyEventCard} variant="glass">
              <Icon source="calendar-blank" size={40} color="#DDD" />
              <Text style={styles.emptyEventText}>No classes scheduled for today</Text>
            </ModernCard>
          )}
        </View>

        {/* Upcoming Tests Section */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Upcoming Tests</Text>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 16 }}>
            {upcomingTests.map((test) => {
              const daysLeft = Math.ceil((new Date(test.date) - new Date()) / (1000 * 60 * 60 * 24));
              let urgencyColor = "#10B981"; // Green
              if (daysLeft <= 3) urgencyColor = "#EF4444"; // Red
              else if (daysLeft <= 7) urgencyColor = "#F59E0B"; // Orange

              return (
                <ModernCard key={test.id} style={styles.testCard} variant="glass">
                  <View style={[styles.testUrgencyStrip, { backgroundColor: urgencyColor }]} />
                  <View style={styles.testContent}>
                    <View style={styles.testHeader}>
                      <Text style={styles.testCode}>{test.code}</Text>
                      <View style={[styles.testTypeTag, { backgroundColor: '#F5F5F5' }]}>
                        <Text style={[styles.testTypeText, { color: '#666' }]}>{test.type}</Text>
                      </View>
                    </View>

                    <Text style={styles.testSubject} numberOfLines={1}>{test.subject}</Text>

                    <View style={styles.testFooter}>
                      <Icon source="calendar-clock" size={16} color="#666" />
                      <Text style={[styles.daysLeftText, { color: urgencyColor }]}>
                        {daysLeft} days left
                      </Text>
                    </View>
                  </View>
                </ModernCard>
              );
            })}
          </ScrollView>
        </View>

        {/* Class Details Modal */}
        <Modal
          visible={showEventModal}
          transparent
          animationType="slide"
          onRequestClose={() => setShowEventModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              {selectedEvent && (
                <>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>{selectedEvent.courseName || selectedEvent.fullTitle}</Text>
                    <TouchableOpacity onPress={() => setShowEventModal(false)} style={styles.closeButton}>
                      <Icon source="close" size={24} color="#000" />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.modalMetaContainer}>
                    <View style={styles.modalMetaItem}>
                      <View style={styles.iconBox}>
                        <Icon source="clock-outline" size={24} color="#000" />
                      </View>
                      <View>
                        <Text style={styles.metaLabel}>Time</Text>
                        <Text style={styles.metaValue}>{selectedEvent.timeRange || selectedEvent.time}</Text>
                      </View>
                    </View>
                    <View style={styles.modalMetaItem}>
                      <View style={styles.iconBox}>
                        <Icon source="map-marker-outline" size={24} color="#000" />
                      </View>
                      <View>
                        <Text style={styles.metaLabel}>Room</Text>
                        <Text style={styles.metaValue}>{selectedEvent.roomNumber || selectedEvent.location}</Text>
                      </View>
                    </View>
                  </View>

                  {selectedEvent.instructorName && (
                    <>
                      <Text style={styles.modalSectionTitle}>Instructor</Text>
                      <Text style={styles.modalDescription}>{selectedEvent.instructorName}</Text>
                    </>
                  )}

                  {selectedEvent.topics && selectedEvent.topics.length > 0 && (
                    <>
                      <Text style={styles.modalSectionTitle}>Topics Covered</Text>
                      <View style={styles.topicsList}>
                        {selectedEvent.topics.map((topic, index) => (
                          <View key={index} style={styles.topicItem}>
                            <Text style={styles.topicBullet}>•</Text>
                            <Text style={styles.topicText}>{topic}</Text>
                          </View>
                        ))}
                      </View>
                    </>
                  )}

                  {selectedEvent.fullTitle && selectedEvent.fullTitle !== selectedEvent.courseName && (
                    <>
                      <Text style={styles.modalSectionTitle}>About</Text>
                      <Text style={styles.modalDescription}>{selectedEvent.fullTitle}</Text>
                    </>
                  )}
                </>
              )}
            </View>
          </View>
        </Modal>

        {/* Attendance Details Modal */}
        <Modal
          visible={showAttendanceModal}
          transparent
          animationType="slide"
          onRequestClose={() => setShowAttendanceModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Attendance History</Text>
                <TouchableOpacity onPress={() => setShowAttendanceModal(false)} style={styles.closeButton}>
                  <Icon source="close" size={24} color="#000" />
                </TouchableOpacity>
              </View>

              <View style={styles.attendanceSummary}>
                <Text style={styles.attendanceSummaryText}>
                  {attendance.attended} of {attendance.total} classes attended
                </Text>
                <Text style={[
                  styles.attendanceSummaryPercentage,
                  attendance.status === 'Good' && { color: '#2E7D32' },
                  attendance.status === 'Warning' && { color: '#F57C00' },
                  attendance.status === 'Low' && { color: '#C62828' }
                ]}>
                  {attendance.percentage.toFixed(1)}%
                </Text>
              </View>

              <ScrollView style={styles.lectureList} showsVerticalScrollIndicator={false}>
                {loadingLectureHistory ? (
                  <View style={styles.loadingContainer}>
                    <Text style={styles.loadingText}>Loading lectures...</Text>
                  </View>
                ) : lectureHistory.length > 0 ? (
                  lectureHistory.map((lecture, index) => (
                    <View key={lecture.id} style={styles.lectureItem}>
                      <View style={styles.lectureIconContainer}>
                        <Icon
                          source={lecture.attended ? "check-circle" : "minus-circle"}
                          size={20}
                          color={lecture.attended ? "#4CAF50" : "#999"}
                        />
                      </View>
                      <View style={styles.lectureDetails}>
                        <Text style={styles.lectureTitle} numberOfLines={2}>{lecture.title}</Text>
                        <View style={styles.lectureMetaRow}>
                          <Text style={styles.lectureCourseName}>{lecture.courseName}</Text>
                          <Text style={styles.lectureDot}>•</Text>
                          <Text style={styles.lectureDateTime}>{lecture.date} • {lecture.time}</Text>
                        </View>
                      </View>
                    </View>
                  ))
                ) : (
                  <View style={styles.emptyState}>
                    <Icon source="calendar-blank" size={40} color="#DDD" />
                    <Text style={styles.emptyText}>No lecture history available</Text>
                  </View>
                )}
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* Rating Modal */}
        <Modal
          visible={showRatingModal}
          transparent
          animationType="fade"
          onRequestClose={() => {
            setShowRatingModal(false);
            setSelectedRating(0);
          }}
        >
          <View style={styles.ratingModalOverlay}>
            <View style={styles.ratingModalContent}>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => {
                  setShowRatingModal(false);
                  setSelectedRating(0);
                }}
              >
                <Icon source="close" size={24} color="#666" />
              </TouchableOpacity>

              <Text style={styles.ratingModalTitle}>Rate Meal</Text>
              {selectedMenuItem && (
                <>
                  <Text style={styles.ratingModalQuestion}>
                    How was the {selectedMenuItem.item.name}?
                  </Text>

                  <View style={styles.reviewCountBadge}>
                    <Icon source="account-group" size={16} color="#666" />
                    <Text style={styles.reviewCountText}>
                      {selectedMenuItem.item.ratingCount || 0} {selectedMenuItem.item.ratingCount === 1 ? 'review' : 'reviews'}
                    </Text>
                  </View>

                  {/* Interactive Star Rating */}
                  <View style={styles.starsContainer}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <TouchableOpacity
                        key={star}
                        onPress={() => setSelectedRating(star)}
                        style={styles.starButton}
                      >
                        <Icon
                          source={star <= selectedRating ? "star" : "star-outline"}
                          size={48}
                          color="#F5A623"
                        />
                      </TouchableOpacity>
                    ))}
                  </View>

                  <TouchableOpacity
                    style={[
                      styles.submitButton,
                      selectedRating === 0 && styles.submitButtonDisabled
                    ]}
                    onPress={submitRating}
                    disabled={selectedRating === 0}
                  >
                    <Text style={[
                      styles.submitButtonText,
                      selectedRating === 0 && styles.submitButtonTextDisabled
                    ]}>
                      Submit Rating
                    </Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View>
        </Modal>
      </ScrollView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  dateTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#000",
    letterSpacing: -1,
  },
  dateSubtitle: {
    fontSize: 16,
    color: "#666",
    fontWeight: "500",
  },
  dateControls: {
    flexDirection: "row",
    gap: 8,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    justifyContent: "center",
    alignItems: "center",
    // Remove border and shadow for cleaner look on gradient
  },
  sectionContainer: {
    marginBottom: 32,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#000",
    letterSpacing: -0.5,
  },
  loadingText: {
    fontSize: 12,
    color: "#666",
  },
  mealSelector: {
    marginBottom: 16,
  },
  mealTab: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 30, // Pill shape
    backgroundColor: "rgba(255, 255, 255, 0.3)", // Glassy inactive
    marginRight: 8,
    gap: 8,
  },
  mealTabActive: {
    backgroundColor: "#000", // Solid black active
  },
  mealTabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
  },
  mealTabTextActive: {
    color: "#FFF",
  },
  menuCard: {
    padding: 0,
  },
  menuList: {
    padding: 0,
  },
  menuItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F5F5F5",
  },
  menuItemContent: {
    flex: 1,
  },
  menuItemName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000",
    marginBottom: 4,
  },
  menuItemCategory: {
    fontSize: 13,
    color: "#888",
  },
  ratingBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9F9F9",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
    borderWidth: 1,
    borderColor: '#EEE',
  },
  ratingValue: {
    fontSize: 13,
    fontWeight: "700",
    color: "#000",
  },
  ratingCount: {
    fontSize: 11,
    color: "#666",
    marginLeft: 2,
  },
  noReviewsText: {
    fontSize: 12,
    color: "#999",
    fontStyle: "italic",
  },
  emptyState: {
    padding: 32,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  emptyText: {
    color: "#999",
    fontSize: 14,
  },
  errorText: {
    color: "#FF4545",
    fontSize: 14,
  },
  eventCard: {
    padding: 0,
    flexDirection: "row",
    overflow: "hidden",
    marginBottom: 12,
  },
  eventContent: {
    flex: 1,
    padding: 16,
  },
  eventHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  eventTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000",
    flex: 1,
    marginRight: 8,
  },
  categoryTag: {
    backgroundColor: "#F5F5F5",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  categoryTagText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#000",
    textTransform: "uppercase",
  },
  eventDetails: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 16,
  },
  eventDetailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  eventDetailText: {
    fontSize: 14,
    color: "#666",
  },
  attendeesContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  attendeeAvatars: {
    flexDirection: "row",
  },
  avatarPlaceholder: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#F0F0F0",
    borderWidth: 2,
    borderColor: "#FFF",
  },
  attendeeCount: {
    fontSize: 13,
    color: "#666",
    fontWeight: "500",
  },
  topicsContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
  },
  topicsLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#888",
    marginBottom: 4,
  },
  topicsText: {
    fontSize: 13,
    color: "#666",
    lineHeight: 18,
  },
  topicsList: {
    gap: 8,
  },
  topicItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  topicBullet: {
    fontSize: 16,
    color: "#000",
    lineHeight: 24,
  },
  topicText: {
    flex: 1,
    fontSize: 15,
    color: "#444",
    lineHeight: 24,
  },
  emptyEventCard: {
    alignItems: "center",
    padding: 32,
    gap: 12,
  },
  emptyEventText: {
    color: "#999",
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#FFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    minHeight: 500,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 32,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#000",
    flex: 1,
  },
  closeButton: {
    padding: 4,
    backgroundColor: '#F5F5F5',
    borderRadius: 20,
  },
  modalMetaContainer: {
    flexDirection: "row",
    gap: 24,
    marginBottom: 32,
  },
  modalMetaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#F5F5F5",
    justifyContent: "center",
    alignItems: 'center',
  },
  metaLabel: {
    fontSize: 12,
    color: "#888",
    marginBottom: 4,
  },
  metaValue: {
    fontSize: 15,
    fontWeight: "600",
    color: "#000",
  },
  modalSectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000",
    marginBottom: 12,
  },
  modalDescription: {
    fontSize: 16,
    color: "#444",
    lineHeight: 24,
    marginBottom: 32,
  },
  modalFooter: {
    marginTop: "auto",
  },
  attendanceCard: {
    padding: 20,
  },
  attendanceContent: {
    gap: 16,
  },
  attendanceHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  attendancePercentage: {
    fontSize: 48,
    fontWeight: "800",
    color: "#000",
    letterSpacing: -2,
  },
  attendanceStatusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  attendanceStatusText: {
    fontSize: 13,
    fontWeight: "600",
  },
  attendanceProgressBar: {
    height: 8,
    backgroundColor: "#F0F0F0",
    borderRadius: 4,
    overflow: "hidden",
  },
  attendanceProgressFill: {
    height: "100%",
    borderRadius: 4,
  },
  attendanceStats: {
    fontSize: 15,
    color: "#666",
    textAlign: "center",
    fontWeight: "500",
  },
  testCard: {
    width: 220,
    padding: 0,
    marginRight: 12,
    flexDirection: "row",
    overflow: "hidden",
  },
  testUrgencyStrip: {
    width: 4,
  },
  testContent: {
    flex: 1,
    padding: 16,
  },
  testHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  testCode: {
    fontSize: 13,
    fontWeight: "600",
    color: "#666",
  },
  testTypeTag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  testTypeText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#000",
    textTransform: "uppercase",
  },
  testSubject: {
    fontSize: 16,
    fontWeight: "700",
    color: "#000",
    marginBottom: 12,
  },
  testFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  daysLeftText: {
    fontSize: 13,
    fontWeight: "600",
  },
  attendanceSummary: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: "#F8F8F8",
    borderRadius: 12,
    marginBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  attendanceSummaryText: {
    fontSize: 14,
    color: "#666",
  },
  attendanceSummaryPercentage: {
    fontSize: 24,
    fontWeight: "700",
  },
  lectureList: {
    flex: 1,
  },
  lectureItem: {
    flexDirection: "row",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
    gap: 12,
  },
  lectureIconContainer: {
    paddingTop: 2,
  },
  lectureDetails: {
    flex: 1,
    gap: 4,
  },
  lectureTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#000",
    lineHeight: 20,
  },
  lectureMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexWrap: "wrap",
  },
  lectureCourseName: {
    fontSize: 13,
    color: "#666",
    fontWeight: "500",
  },
  lectureDot: {
    fontSize: 13,
    color: "#CCC",
  },
  lectureDateTime: {
    fontSize: 12,
    color: "#999",
  },
  loadingContainer: {
    padding: 40,
    alignItems: "center",
  },
  ratingModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  ratingModalContent: {
    backgroundColor: "rgba(255, 255, 255, 0.98)",
    borderRadius: 28,
    padding: 24,
    width: "100%",
    maxWidth: 340,
    borderWidth: 0.5,
    borderColor: "rgba(255, 255, 255, 0.8)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 16,
  },
  closeButton: {
    position: "absolute",
    top: 12,
    right: 12,
    zIndex: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(0, 0, 0, 0.06)",
    alignItems: "center",
    justifyContent: "center",
  },
  ratingModalTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#000",
    textAlign: "center",
    marginBottom: 8,
    marginTop: 8,
  },
  ratingModalQuestion: {
    fontSize: 15,
    color: "#666",
    textAlign: "center",
    marginBottom: 16,
    lineHeight: 20,
  },
  reviewCountBadge: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0, 0, 0, 0.04)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: "center",
    marginBottom: 20,
    gap: 6,
  },
  reviewCountText: {
    fontSize: 13,
    color: "#888",
    fontWeight: "600",
  },
  starsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
    marginBottom: 24,
    paddingVertical: 4,
  },
  starButton: {
    padding: 2,
  },
  submitButton: {
    backgroundColor: "#000",
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 24,
    alignItems: "center",
  },
  submitButtonDisabled: {
    backgroundColor: "#E5E5E5",
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFF",
  },
  submitButtonTextDisabled: {
    color: "#AAA",
  },
});

export default TodayDashboardScreen;

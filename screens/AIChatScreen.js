import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Keyboard,
  Dimensions,
  SafeAreaView,
  Image,
  Animated,
} from "react-native";
import { Icon } from "react-native-paper";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import useVerificationStore from "../stores/useVerificationStore";
import useAIChatStore from "../stores/useAIChatStore";
import ScreenWrapper from "../components/ui/ScreenWrapper";
import Sidebar from "../components/ui/Sidebar";
import useUIStore from "../stores/useUIStore";

const { width, height } = Dimensions.get("window");

const AIChatScreen = ({ navigation }) => {
  const [inputText, setInputText] = useState("");
  const [isSidebarVisible, setIsSidebarVisible] = useState(false);
  const scrollViewRef = useRef(null);

  const {
    messages,
    isLoading,
    isVoiceMode,
    addMessage,
    toggleVoiceMode,
    callAIFunction,
  } = useAIChatStore();

  const { setTabBarVisible, setNavBarVisible } = useUIStore();
  useEffect(() => {
    // Force navbars to be visible when entering this screen
    setTabBarVisible(true);
    setNavBarVisible(true);
  }, []);

  const quickActions = [
    { icon: "image-outline", label: "Create Images" },
    { icon: "pencil-outline", label: "Edit Image" },
    { icon: "waveform", label: "Try Voice Mode" },
  ];

  useEffect(() => {
    setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;
    const userMessage = inputText.trim();
    setInputText("");

    addMessage({ text: userMessage, isUser: true });

    let functionName = "";
    let params = {};
    const lower = userMessage.toLowerCase();

    if (
      lower.includes("menu") ||
      lower.includes("food") ||
      lower.includes("lunch") ||
      lower.includes("breakfast") ||
      lower.includes("dinner")
    )
      functionName = "getMessMenu";
    else if (lower.includes("event") || lower.includes("today"))
      functionName = "getTodaysEvents";
    else if (lower.includes("find") || lower.includes("student"))
      functionName = "findUsers";
    else if (lower.includes("post") || lower.includes("share")) {
      functionName = "createPost";
      params = { content: userMessage.replace(/post|share/gi, "").trim() };
    }

    const aiResponse = await callAIFunction(functionName, params);
    addMessage({ text: aiResponse, isUser: false });
  };

  const handleQuickAction = (label) => {
    if (label === "Try Voice Mode") {
      toggleVoiceMode();
    } else {
      setInputText(label);
    }
  };

  return (
    <ScreenWrapper background="gradient">
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.navigate('Profile')} activeOpacity={0.7} style={styles.headerLeft}>
          <Image
            source={{ uri: "https://i.pravatar.cc/150?img=11" }}
            style={styles.profilePic}
          />
        </TouchableOpacity>

        <View style={styles.headerCenterContainer} pointerEvents="box-none">
          <TouchableOpacity style={styles.modelSelector}>
            <Icon source="rocket-launch-outline" size={16} color="#0F1419" />
            <Text style={styles.modelSelectorText}>SAGE Auto</Text>
            <Icon source="chevron-down" size={16} color="#0F1419" />
          </TouchableOpacity>
        </View>

        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.headerIcon}>
            <Icon source="history" size={24} color="#0F1419" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerIcon}>
            <Icon source="square-edit-outline" size={24} color="#0F1419" />
          </TouchableOpacity>
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={styles.messagesContainer}
          showsVerticalScrollIndicator={false}
          keyboardDismissMode="interactive"
          scrollEventThrottle={16}
        >
          {messages.length === 0 ? (
            <View style={styles.welcomeContainer}>
              <Text style={styles.welcomeTitle}>
                Hello! I'm SAGE, your intelligent campus companion.
              </Text>

              <Text style={styles.welcomeSubtitle}>I can assist you with:</Text>

              <View style={styles.bulletPoints}>
                <Text style={styles.bulletText}>• Checking mess menus & events</Text>
                <Text style={styles.bulletText}>• Finding study partners</Text>
                <Text style={styles.bulletText}>• Campus updates & navigation</Text>
                <Text style={styles.bulletText}>• Community discussions</Text>
                <Text style={styles.bulletText}>• Safety & emergency reporting</Text>
              </View>

              <Text style={styles.welcomeFooter}>How can I help you today?</Text>
            </View>
          ) : (
            messages.map((message) => (
              <View
                key={message.id}
                style={[
                  styles.messageRow,
                  message.isUser ? styles.userRow : styles.genieRow,
                ]}
              >
                <View
                  style={[
                    styles.messageBubble,
                    message.isUser ? styles.userBubble : styles.genieBubble,
                  ]}
                >
                  <Text
                    style={[
                      styles.messageText,
                      message.isUser ? styles.userText : styles.genieText,
                    ]}
                  >
                    {message.text}
                  </Text>
                </View>
              </View>
            ))
          )}

          {isLoading && (
            <View style={styles.genieRow}>
              <View style={styles.loadingBubble}>
                <View style={styles.typingDot} />
                <View style={[styles.typingDot, { animationDelay: "0.2s" }]} />
                <View style={[styles.typingDot, { animationDelay: "0.4s" }]} />
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input Area */}
        <View style={styles.bottomContainer}>
          <BlurView intensity={80} tint="light" style={styles.inputCard}>
            <TextInput
              style={styles.textInput}
              placeholder="Ask anything"
              placeholderTextColor="#536471"
              value={inputText}
              onChangeText={setInputText}
              multiline
              maxLength={500}
            />

            <View style={styles.inputFooter}>
              <TouchableOpacity style={styles.attachButton}>
                <Icon source="paperclip" size={20} color="#0F1419" />
              </TouchableOpacity>

              {inputText.trim() ? (
                <TouchableOpacity
                  style={styles.sendButton}
                  onPress={handleSendMessage}
                >
                  <Icon source="arrow-up" size={20} color="#FFF" />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={styles.speakButton}
                  onPress={toggleVoiceMode}
                >
                  <Icon source="waveform" size={20} color="#FFF" />
                  <Text style={styles.speakButtonText}>Speak</Text>
                </TouchableOpacity>
              )}
            </View>
          </BlurView>
        </View>
      </KeyboardAvoidingView>

      <Sidebar
        visible={isSidebarVisible}
        onClose={() => setIsSidebarVisible(false)}
        navigation={navigation}
      />
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: "transparent",
  },
  safeArea: {
    flex: 1,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    zIndex: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  headerLeft: {
    zIndex: 2,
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
  profilePic: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#E5E7EB",
  },
  modelSelector: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.5)', // Optional: subtle background for the pill
  },
  modelSelectorText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0F1419",
  },
  headerRight: {
    flexDirection: "row",
    gap: 16,
  },
  headerIcon: {
    padding: 4,
  },
  container: {
    flex: 1,
  },
  messagesContainer: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 100 : 80,
    paddingBottom: 20,
  },
  welcomeContainer: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 8,
    paddingBottom: 40,
  },
  welcomeTitle: {
    fontSize: 22,
    fontWeight: "600",
    color: "#0F1419",
    marginBottom: 24,
    lineHeight: 30,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: "#0F1419",
    marginBottom: 12,
  },
  bulletPoints: {
    gap: 8,
    marginBottom: 32,
  },
  bulletText: {
    fontSize: 16,
    color: "#0F1419",
    lineHeight: 24,
  },
  welcomeFooter: {
    fontSize: 18,
    fontWeight: "500",
    color: "#0F1419",
  },
  messageRow: {
    flexDirection: "row",
    marginBottom: 12,
    maxWidth: "100%",
  },
  userRow: {
    justifyContent: "flex-end",
  },
  genieRow: {
    justifyContent: "flex-start",
  },
  messageBubble: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    maxWidth: "85%",
  },
  userBubble: {
    backgroundColor: "#0F1419", // Black for user
    borderBottomRightRadius: 4,
  },
  genieBubble: {
    backgroundColor: "#F3F4F6", // Gray for AI
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
  },
  userText: {
    color: "#FFF",
  },
  genieText: {
    color: "#0F1419",
  },
  loadingBubble: {
    flexDirection: "row",
    gap: 4,
    padding: 16,
    borderRadius: 20,
    borderBottomLeftRadius: 4,
    backgroundColor: "#F3F4F6",
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#536471",
  },

  // Grok-Style Input
  bottomContainer: {
    paddingHorizontal: 16,
    paddingBottom: Platform.OS === "ios" ? 70 : 50, // Adjusted down further (3rd time)
  },
  inputCard: {
    borderRadius: 28,
    padding: 16,
    minHeight: 120,
    justifyContent: "space-between",
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 255, 255, 0.65)', // Glass effect base
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.8)',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 8,
  },
  textInput: {
    fontSize: 18,
    color: "#0F1419",
    padding: 0,
    marginBottom: 16,
  },
  inputFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  attachButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(229, 231, 235, 0.5)", // Semi-transparent
    justifyContent: "center",
    alignItems: "center",
  },
  speakButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#000",
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 20,
    gap: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  speakButtonText: {
    color: "#FFF",
    fontWeight: "600",
    fontSize: 15,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
});

export default AIChatScreen;

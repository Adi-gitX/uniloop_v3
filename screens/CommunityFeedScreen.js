import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
  Image,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FlashList } from "@shopify/flash-list";
import { Icon } from "react-native-paper";
import * as ImagePicker from 'expo-image-picker';
import useFeedStore from "../stores/useFeedStore";
import useVerificationStore from "../stores/useVerificationStore";
import ModernHeader from "../components/ui/ModernHeader";
import ModernButton from "../components/ui/ModernButton";
import ScreenWrapper from "../components/ui/ScreenWrapper";
import useScrollAnimation from "../hooks/useScrollAnimation";
import XPostCard from "../components/ui/XPostCard";
import { useNavigation, useFocusEffect } from "@react-navigation/native";

import { useChatStore } from "../stores/useChatStore";

const CommunityFeedScreen = ({ navigation }) => {
  const [showPostModal, setShowPostModal] = useState(false);
  const [newPostContent, setNewPostContent] = useState("");
  const [newPostTags, setNewPostTags] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isPosting, setIsPosting] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const insets = useSafeAreaInsets();

  const { handleScroll } = useScrollAnimation();

  const {
    posts,
    loading,
    fetchPosts,
    addPost,
    likePost,
    addComment,
    reportPost,
    setCurrentUser,
    seedDemoPosts
  } = useFeedStore();

  const { syncUser } = useChatStore();
  const { userData } = useVerificationStore();

  useEffect(() => {
    fetchPosts();
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchPosts();
    }, [])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchPosts();
    setRefreshing(false);
  }, []);

  useEffect(() => {
    if (userData) {
      setCurrentUser({
        id: userData.id || 'current_user',
        name: userData.fullName || 'User',
        avatar: userData.profileImage || null,
        handle: userData.handle || 'user',
      });

      // Sync user to Firestore for chat searchability
      syncUser(userData);
    }
  }, [userData]);

  const handleLike = (postId) => likePost(postId);

  const handleComment = (postId) => {
    Alert.prompt("Reply", "Write your reply:", (comment) => {
      if (comment && comment.trim()) {
        addComment(postId, comment);
      }
    });
  };

  const handleReport = (postId) => {
    Alert.alert("Report Post", "Why are you reporting this post?", [
      { text: "Cancel", style: "cancel" },
      { text: "Spam", onPress: () => reportPost(postId, "Spam") },
      { text: "Inappropriate", onPress: () => reportPost(postId, "Inappropriate") },
      { text: "Harassment", onPress: () => reportPost(postId, "Harassment") },
    ]);
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaType.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0].uri);
    }
  };

  const handleCreatePost = async () => {
    if (!newPostContent.trim() && !selectedImage) {
      Alert.alert("Empty Post", "Please write something or add an image before posting.");
      return;
    }

    setIsPosting(true);

    const tags = newPostTags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .map(t => t.startsWith('#') ? t : `#${t}`);

    const result = await addPost({
      content: newPostContent.trim(),
      tags,
      isAnonymous,
      category: "general",
      imageUri: selectedImage
    });

    setIsPosting(false);

    if (result.success) {
      setNewPostContent("");
      setNewPostTags("");
      setIsAnonymous(false);
      setShowPostModal(false);
      setSelectedImage(null);
      Alert.alert("Posted", "Your post has been sent!");
    } else {
      Alert.alert("Error", "Failed to create post. Please try again.");
    }
  };

  const renderPost = ({ item }) => (
    <XPostCard
      post={item}
      onLike={handleLike}
      onComment={handleComment}
      onShare={() => { }}
      onReport={handleReport}
    />
  );

  return (
    <ScreenWrapper background="default" style={{ backgroundColor: '#FFFFFF' }} useSafeArea={false}>
      <ModernHeader
        title="Community"
        logo={require('../assets/splash-icon.png')}
        rightIcon="plus"
        onRightPress={() => setShowPostModal(true)}
        leftIcon="message-outline"
        onLeftPress={() => navigation.navigate("ChatList")}
        showProfile={false}
      />
      {/* Persistent Status Bar Background */}
      <View style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: insets.top,
        backgroundColor: 'rgba(255,255,255,0.95)',
        zIndex: 90, // Below header (100) but above content
      }} />
      <View style={styles.container}>
        {loading && posts.length === 0 ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#1DA1F2" />
          </View>
        ) : (
          <FlashList
            data={posts}
            renderItem={renderPost}
            estimatedItemSize={150}
            keyExtractor={(item) => item.id}
            contentContainerStyle={[styles.feedContent, { paddingTop: insets.top + 80 }]}
            showsVerticalScrollIndicator={false}
            onScroll={handleScroll}
            scrollEventThrottle={16}
            refreshing={refreshing}
            onRefresh={onRefresh}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No posts yet.</Text>
                <TouchableOpacity onPress={seedDemoPosts} style={styles.seedButton}>
                  <Text style={styles.seedButtonText}>Load Demo Posts</Text>
                </TouchableOpacity>
              </View>
            }
          />
        )}

        <TouchableOpacity
          style={styles.fab}
          onPress={() => setShowPostModal(true)}
          activeOpacity={0.8}
        >
          <Icon source="plus" size={28} color="#FFF" />
        </TouchableOpacity>
      </View>

      {/* Create Post Modal */}
      <Modal
        visible={showPostModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowPostModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowPostModal(false)}>
              <Text style={styles.cancelButton}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.postButton, (!newPostContent.trim() && !selectedImage || isPosting) && styles.postButtonDisabled]}
              onPress={handleCreatePost}
              disabled={(!newPostContent.trim() && !selectedImage) || isPosting}
            >
              {isPosting ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <Text style={styles.postButtonText}>Post</Text>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.inputContainer}>
            <Image
              source={userData?.profileImage ? { uri: userData.profileImage } : { uri: "https://i.pravatar.cc/150?img=12" }}
              style={styles.modalAvatar}
            />
            <View style={{ flex: 1 }}>
              <TextInput
                style={styles.input}
                placeholder="What's happening?"
                placeholderTextColor="#657786"
                multiline
                value={newPostContent}
                onChangeText={setNewPostContent}
                autoFocus
              />

              {selectedImage && (
                <View style={styles.imagePreviewContainer}>
                  <Image source={{ uri: selectedImage }} style={styles.imagePreview} />
                  <TouchableOpacity
                    style={styles.removeImageButton}
                    onPress={() => setSelectedImage(null)}
                  >
                    <Icon source="close-circle" size={24} color="#000" />
                  </TouchableOpacity>
                </View>
              )}

              <TextInput
                style={styles.tagInput}
                placeholder="Add tags (optional)"
                placeholderTextColor="#657786"
                value={newPostTags}
                onChangeText={setNewPostTags}
              />
            </View>
          </View>

          <View style={styles.toolbar}>
            <TouchableOpacity onPress={pickImage} style={styles.toolbarButton}>
              <Icon source="image-outline" size={24} color="#1DA1F2" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.toolbarButton}>
              <Icon source="gift-outline" size={24} color="#1DA1F2" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.toolbarButton}>
              <Icon source="poll" size={24} color="#1DA1F2" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.toolbarButton}>
              <Icon source="map-marker-outline" size={24} color="#1DA1F2" />
            </TouchableOpacity>

            <View style={{ flex: 1 }} />

            <View style={styles.anonContainer}>
              <Text style={styles.anonText}>Anonymous</Text>
              <TouchableOpacity onPress={() => setIsAnonymous(!isAnonymous)}>
                <Icon
                  source={isAnonymous ? "toggle-switch" : "toggle-switch-off-outline"}
                  size={30}
                  color={isAnonymous ? "#1DA1F2" : "#657786"}
                />
              </TouchableOpacity>
            </View>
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
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  feedContent: {
    paddingBottom: 100,
    paddingTop: Platform.OS === 'ios' ? 120 : 140, // Add padding for absolute header
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#1DA1F2',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 50,
  },
  emptyText: {
    fontSize: 16,
    color: '#657786',
    marginBottom: 20,
  },
  seedButton: {
    backgroundColor: '#1DA1F2',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  seedButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingTop: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#EFF3F4",
  },
  cancelButton: {
    fontSize: 16,
    color: "#14171A",
  },
  postButton: {
    backgroundColor: "#1DA1F2",
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  postButtonDisabled: {
    opacity: 0.5,
  },
  postButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
  },
  inputContainer: {
    flexDirection: "row",
    padding: 16,
  },
  modalAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  input: {
    fontSize: 18,
    color: "#14171A",
    textAlignVertical: "top",
    minHeight: 100,
  },
  tagInput: {
    fontSize: 16,
    color: "#1DA1F2",
    marginTop: 10,
  },
  imagePreviewContainer: {
    marginTop: 10,
    position: 'relative',
  },
  imagePreview: {
    width: '100%',
    height: 200,
    borderRadius: 10,
    resizeMode: 'cover',
  },
  removeImageButton: {
    position: 'absolute',
    top: 5,
    right: 5,
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderRadius: 12,
  },
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#EFF3F4",
    position: "absolute",
    bottom: 0, // Or use KeyboardAvoidingView
    width: "100%",
    backgroundColor: "#FFFFFF",
  },
  toolbarButton: {
    marginRight: 20,
  },
  anonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  anonText: {
    color: '#657786',
    fontSize: 14
  },
});

export default CommunityFeedScreen;

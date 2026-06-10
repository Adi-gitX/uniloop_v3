import { create } from "zustand";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  doc,
  query,
  orderBy,
  onSnapshot,
  increment,
  arrayUnion,
  arrayRemove,
  serverTimestamp
} from "firebase/firestore";
import { db } from "../src/config/firebase";
import { uploadImageToCloudinary } from "../src/services/cloudinary";

const useFeedStore = create((set, get) => ({
  posts: [],
  loading: false,
  error: null,
  unsubscribe: null,

  filters: {
    category: "all",
    tags: [],
    timeRange: "all",
  },

  currentUser: {
    id: "current_user",
    name: "User",
    verified: true,
  },

  setCurrentUser: (user) => set({ currentUser: user }),

  fetchPosts: () => {
    set({ loading: true, error: null });

    // Unsubscribe from previous listener if exists
    if (get().unsubscribe) {
      get().unsubscribe();
    }

    try {
      const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));

      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const posts = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          posts.push({
            id: doc.id,
            ...data,
            // Convert Firestore timestamp to readable date/time if needed
            // For now, we'll keep it as is or format it in the component
            time: data.createdAt ? new Date(data.createdAt.seconds * 1000).toLocaleDateString() : 'Just now',
            isLiked: data.likedBy ? data.likedBy.includes(get().currentUser.id) : false,
          });
        });
        set({ posts, loading: false });
      }, (error) => {
        console.error("Error fetching posts:", error);
        set({ error: error.message, loading: false });
      });

      set({ unsubscribe });
    } catch (err) {
      console.error("Setup error:", err);
      set({ error: err.message, loading: false });
    }
  },

  stopListening: () => {
    const { unsubscribe } = get();
    if (unsubscribe) {
      unsubscribe();
      set({ unsubscribe: null });
    }
  },

  addPost: async ({ content, tags, isAnonymous, category, imageUri }) => {
    const { currentUser } = get();
    try {
      let imageUrl = null;
      if (imageUri) {
        imageUrl = await uploadImageToCloudinary(imageUri);
      }

      await addDoc(collection(db, "posts"), {
        author: isAnonymous ? "Anonymous" : currentUser.name,
        authorId: isAnonymous ? "anon" : currentUser.handle || currentUser.id,
        authorAvatar: isAnonymous ? null : currentUser.avatar,
        content,
        tags: tags || [],
        category: category || "general",
        likes: 0,
        comments: 0,
        likedBy: [],
        imageUrl: imageUrl, // Save the image URL
        createdAt: serverTimestamp(),
        isAnonymous
      });
      return { success: true };
    } catch (err) {
      console.error("Error adding post:", err);
      return { success: false, error: err.message };
    }
  },

  seedDemoPosts: async () => {
    const { currentUser } = get();
    const demoPosts = [
      {
        content: "Just deployed my first React Native app to the App Store! 🚀 The journey was crazy but so worth it. Big thanks to the CS department for the guidance. #CS #ReactNative #Launch",
        tags: ["#CS", "#ReactNative", "#Launch", "#Milestone"],
        imageUrl: "https://images.unsplash.com/photo-1551650975-87deedd944c3?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
        author: "Sarah Jenkins",
        authorId: "sarah_dev",
        authorAvatar: "https://i.pravatar.cc/150?img=5",
        likes: 124,
        comments: 18,
        time: "2h ago"
      },
      {
        content: "Hackathon happening this weekend at the Student Center! 💻🍕 Who's looking for a team member? I do backend (Node/Python). Let's build something cool! #Hackathon #Coding #TeamUp",
        tags: ["#Hackathon", "#Coding", "#TeamUp", "#CampusEvents"],
        imageUrl: "https://images.unsplash.com/photo-1504384308090-c54be3855833?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
        author: "Mike Chen",
        authorId: "mike_codes",
        authorAvatar: "https://i.pravatar.cc/150?img=11",
        likes: 45,
        comments: 12,
        time: "4h ago"
      },
      {
        content: "The new campus library wing is finally open! 📚✨ The quiet study pods are a game changer for finals week. Definitely check it out. #CampusUpdate #StudySpots #Library",
        tags: ["#CampusUpdate", "#StudySpots", "#Library"],
        imageUrl: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
        author: "Emily White",
        authorId: "emily_w",
        authorAvatar: "https://i.pravatar.cc/150?img=9",
        likes: 89,
        comments: 7,
        time: "6h ago"
      },
      {
        content: "Anyone taking CS401 (Advanced Algos) this sem? Stuck on the DP assignment. Study group at the coffee shop? ☕️🧠 #CS401 #Algorithms #StudyGroup",
        tags: ["#CS401", "#Algorithms", "#StudyGroup", "#Help"],
        imageUrl: null,
        author: "David Kim",
        authorId: "david_k",
        authorAvatar: "https://i.pravatar.cc/150?img=3",
        likes: 15,
        comments: 24,
        time: "1d ago"
      },
      {
        content: "Sunset over the engineering quad was unreal today. 🌅 Sometimes you just have to stop coding and look up. #CampusLife #Engineering #Vibes",
        tags: ["#CampusLife", "#Engineering", "#Vibes", "#Photography"],
        imageUrl: "https://images.unsplash.com/photo-1562774053-701939374585?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
        author: "Alex Turner",
        authorId: "alex_t",
        authorAvatar: "https://i.pravatar.cc/150?img=8",
        likes: 210,
        comments: 42,
        time: "1d ago"
      }
    ];

    try {
      set({ loading: true });
      const batchPromises = demoPosts.map(post =>
        addDoc(collection(db, "posts"), {
          ...post,
          createdAt: serverTimestamp(),
          likedBy: [],
          isAnonymous: false,
          category: "general"
        })
      );
      await Promise.all(batchPromises);
      console.log("Demo posts seeded successfully!");
      // Refresh posts
      get().fetchPosts();
    } catch (error) {
      console.error("Error seeding demo posts:", error);
      set({ error: "Failed to seed demo posts" });
    } finally {
      set({ loading: false });
    }
  },

  likePost: async (postId) => {
    const { currentUser } = get();
    const postRef = doc(db, "posts", postId);
    const post = get().posts.find(p => p.id === postId);

    if (!post) return;

    const isLiked = post.likedBy && post.likedBy.includes(currentUser.id);

    try {
      if (isLiked) {
        await updateDoc(postRef, {
          likes: increment(-1),
          likedBy: arrayRemove(currentUser.id)
        });
      } else {
        await updateDoc(postRef, {
          likes: increment(1),
          likedBy: arrayUnion(currentUser.id)
        });
      }
    } catch (err) {
      console.error("Error liking post:", err);
    }
  },

  addComment: async (postId, comment) => {
    // For simplicity, we'll just increment the comment count on the post
    // In a real app, you'd add to a subcollection
    const postRef = doc(db, "posts", postId);
    try {
      await updateDoc(postRef, {
        comments: increment(1)
      });
    } catch (err) {
      console.error("Error adding comment:", err);
    }
  },

  setFilter: (filterType, value) =>
    set((state) => ({
      filters: { ...state.filters, [filterType]: value },
    })),

  getFilteredPosts: () => {
    const { posts, filters } = get();
    return posts.filter((post) => {
      if (filters.category !== "all" && post.category !== filters.category) return false;
      if (filters.tags.length > 0) {
        // Check if post has any of the selected tags
        const hasTag = post.tags.some(tag => filters.tags.includes(tag.replace("#", "")));
        if (!hasTag) return false;
      }
      return true;
    });
  },

  reportPost: async (postId, reason) => {
    console.log(`Report ${postId}: ${reason}`);
    // Could add to a 'reports' collection
    return { success: true };
  },
}));

export default useFeedStore;

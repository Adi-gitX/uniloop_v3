import { create } from "zustand";
import { apiFetch } from "../src/services/api";

const useAIChatStore = create((set, get) => ({
  messages: [
    {
      id: "1",
      text: "Hello! I'm SAGE, your intelligent campus companion.\n\nI can assist you with:\n• Checking mess menus & events\n• Finding study partners\n• Campus updates & navigation\n• Community discussions\n• Safety & emergency reporting\n\nHow can I help you today?",
      isUser: false,
      timestamp: new Date(),
    },
  ],
  isLoading: false,
  isVoiceMode: false,

  addMessage: (message) =>
    set((state) => ({
      messages: [
        ...state.messages,
        {
          id: Date.now().toString(),
          text: message.text,
          isUser: message.isUser,
          timestamp: new Date(),
          ...message,
        },
      ],
    })),

  setLoading: (loading) => set({ isLoading: loading }),

  toggleVoiceMode: () => set((state) => ({ isVoiceMode: !state.isVoiceMode })),

  callAIFunction: async (functionName, params) => {
    set({ isLoading: true });
    try {
      // We send the user's last message to the backend. 
      // The backend handles the context and function calling logic.
      // Note: The current store structure assumes we pass a function name, 
      // but the backend expects a message. 
      // We need to adapt this. The UI calls this with functionName derived from local logic.
      // We should change the UI to just call `sendMessage` to the backend.
      // BUT, to minimize UI changes, let's ignore the local functionName logic 
      // and just send the last user message to the backend.

      const messages = get().messages;
      const lastUserMessage = messages.filter(m => m.isUser).pop();
      const textToSend = lastUserMessage ? lastUserMessage.text : "Hello";

      const res = await apiFetch("/ai/chat", {
        method: "POST",
        body: JSON.stringify({ message: textToSend }),
      });

      if (res.ok && res.data) {
        set({ isLoading: false });
        return res.data.text;
      } else {
        throw new Error("Failed to get response");
      }
    } catch (err) {
      set({ isLoading: false });
      return "Sorry, I'm having trouble connecting to the server. Please try again.";
    }
  },
}));

export default useAIChatStore;

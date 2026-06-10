# Project Overview and File Descriptions

## 📦 High‑Level Workflow
1. **Start the server** – `node backend/server.js` (or `npm run dev`).
2. **Environment** – Loads variables from `.env` (port, DB URL, API tokens, etc.).
3. **Database** – Prisma client connects to the SQLite/PostgreSQL database defined in `backend/prisma/schema.prisma`.
4. **Middleware** –
   - `helmet` for security headers
   - `cors` for cross‑origin requests
   - `express.json` for JSON bodies
   - Custom `auth` middleware validates JWTs on protected routes.
5. **Routing** – Each resource has its own router under `backend/routes/` and is mounted in `server.js`.
6. **External Menu API** – `routes/menu.js` proxies the Rishiverse mess‑menu API, transforms the payload and returns a uniform shape to the frontend.
7. **Real-Time Chat** – `Socket.IO` server integrated for real-time messaging with JWT authentication. Supports 1-1 and group chats with typing indicators and read receipts.
8. **Frontend (React Native / Expo)** – Uses the stores in `stores/` (`useVerificationStore.js`, `useTodayStore.js`, `useChatStore.js`) to call the backend endpoints, manage state and render UI components located in `src/components`, `src/screens`, and `src/services`.
9. **Health & Debug** – `/health` endpoint checks DB connectivity. Helper scripts (`debug-local-menu.js`, `test‑menu‑api.js`, `verify‑full‑flow.js`, `test-chat-sockets.js`) aid local testing.

---

## 📁 Backend Files
| Path | Purpose |
|------|---------|
| `backend/server.js` | Main entry point – configures Express, Socket.IO server, middleware, mounts all routers, provides health check and error handling. **Now includes real-time chat via Socket.IO**. |
| `backend/.env` | Environment variables (PORT, DATABASE_URL, MESS_API_TOKEN, JWT secret, etc.). |
| `backend/.env.example` | Template for required env vars. |
| `backend/prisma/schema.prisma` | Prisma data model – defines tables for users, posts, likes, menu items, groups, events, **conversations, messages**. |
| `backend/prisma/seed.js` | Script to populate the database with initial data for development. |
| `backend/middleware/auth.js` | JWT verification middleware; attaches `req.user` and `req.prisma` to request objects. |
| `backend/routes/auth.js` | Handles sign‑up, login, token refresh and logout flows. |
| `backend/routes/users.js` | CRUD operations for user profiles, avatar upload, etc. |
| `backend/routes/posts.js` | Feed endpoint, create post, like/unlike logic. |
| `backend/routes/events.js` | CRUD for community events. |
| `backend/routes/menu.js` | **Key file** – fetches mess menu from the external API (`https://rishiverse-api.rishihood.edu.in/api/v1/mess`), maps fields to `{id, name, category, rating, ratingCount}` and returns JSON. Also provides a rating endpoint for menu items. |
| `backend/routes/groups.js` | Group creation, membership management. |
| `backend/routes/ai.js` | Placeholder for AI‑related endpoints (e.g., image generation). |
| `backend/routes/chat.js` | **NEW** – Chat REST API: list conversations, fetch message history, create conversations, manage group participants. |
| `backend/debug-local-menu.js` | Small script to manually test the external menu fetch logic. |
| `backend/test-menu-api.js` | Automated test for the `/menu` route using `node-fetch`. |
| `backend/test-chat-sockets.js` | **NEW** – Socket.IO test script simulating two users chatting in real-time. |
| `backend/verify-full-flow.js` | End‑to‑end verification script that exercises authentication, posting, menu fetch, and rating. |
| `backend/README.md` | Backend‑specific README (currently minimal). |

---

## 📁 Frontend Files (React Native / Expo)
| Path | Purpose |
|------|---------|
| `stores/useVerificationStore.js` | Zustand store managing verification flow (email/OTP). |
| `stores/useTodayStore.js` | Store for today’s menu, selected date handling and rating actions. |
| `stores/useChatStore.js` | **NEW** – Zustand store for real-time chat: Socket.IO connection, messages, conversations, typing indicators. |
| `src/components/…` | Reusable UI components (buttons, cards, inputs, etc.). |
| `src/screens/…` | Screen definitions – Home, Feed, Menu, Profile, Settings, etc. |
| `src/services/…` | API wrapper functions that call the backend endpoints. |
| `src/services/chatService.js` | **NEW** – REST API wrapper for chat endpoints (conversations, messages, create chat). |
| `screens/ChatListScreen.js` | **NEW** – List all conversations with last message preview. |
| `screens/ChatScreen.js` | **NEW** – Real-time messaging UI using react-native-gifted-chat. |
| `screens/NewChatScreen.js` | **NEW** – Select users to start 1-1 or group conversations. |
| `App.js` | Root component that sets up navigation and global providers. |
| `app.json` / `appIdea.md` | Expo configuration and project description. |
| `CHAT_INTEGRATION.md` | **NEW** – Complete guide for integrating and testing the chat system. |

---

## 🛠️ Development & Deployment Steps
1. **Install dependencies** – `npm install` in the project root.
2. **Set up the database** – Run `npx prisma migrate dev --name init` then `node backend/prisma/seed.js`.
3. **Start the backend** – `npm run dev` (or `node backend/server.js`).
4. **Run the frontend** – `expo start` (or `npm start` if using a web build).
5. **Verify** – Use `node backend/verify-full-flow.js` to ensure all major routes work.
6. **Deploy** – The backend can be deployed to Vercel (see `vercel.json`). The Expo app can be built for iOS/Android via Expo’s build service.

---

## 📌 Key Points to Review
- **Menu Integration** – Ensure `MESS_API_TOKEN` is present in `.env`; the proxy in `routes/menu.js` must map external fields correctly.
- **Auth Middleware** – All protected routes depend on `auth.js`; token expiration handling may need refinement.
- **Prisma Relations** – Verify that the schema matches the usage in route files (e.g., `menuItem`, `like`, `post`).
- **State Stores** – Frontend stores should handle loading/error states for each API call.
- **Testing** – Expand the existing test scripts to cover edge cases (missing token, invalid menu date, etc.).

---

*This `details.md` file provides a concise yet comprehensive map of the Uniloop application, its workflow, and the purpose of each source file. Use it as a reference when auditing the codebase or planning further enhancements.*

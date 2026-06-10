# Uniloop - Quick Start Guide

## 🚀 Backend Setup

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Set Up Database
```bash
npx prisma migrate dev --name init
node prisma/seed.js  # Optional: seed with sample data
```

### 3. Start Backend
```bash
npm start
# Server will run on http://localhost:4000
# Socket.IO ready for real-time chat
```

---

## 📱 Frontend Setup

### 1. Install Dependencies
```bash
cd ..  # Back to root
npm install
```

### 2. Configure Environment
Create `.env` in project root:
```env
EXPO_PUBLIC_API_URL=http://localhost:4000
```

### 3. Start Expo
```bash
npm start
```

---

## ✅ Verify Everything Works

### Test Backend
```bash
cd backend
node test-chat-sockets.js  # Test Socket.IO chat
```

### Test Full App
1. Open Expo in simulator/device
2. Login/register
3. Navigate to features (Feed, Menu, Events, Groups)
4. For chat: See [CHAT_INTEGRATION.md](./CHAT_INTEGRATION.md)

---

## 📚 Key Features

- ✅ **Authentication** - JWT-based auth with refresh tokens
- ✅ **Community Feed** - Post, like, comment (anonymous posting supported)
- ✅ **Events** - Browse and RSVP to campus events
- ✅ **Mess Menu** - Daily menu from external API with ratings
- ✅ **Groups** - Join and manage campus groups
- ✅ **Real-Time Chat** - Socket.IO-powered messaging (1-1 & groups)
- ✅ **AI Assistant** - Google Gemini integration

---

## 🔧 Environment Variables

### Backend (`.env` in `backend/`)
```env
PORT=4000
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-secret-key"
ACCESS_TOKEN_EXPIRES_IN="1d"
GOOGLE_API_KEY="your-gemini-api-key"
MESS_API_TOKEN="your-mess-api-token"
```

### Frontend (`.env` in root)
```env
EXPO_PUBLIC_API_URL=http://localhost:4000
```

---

## 📖 Documentation

- [details.md](./details.md) - Complete file-by-file breakdown
- [CHAT_INTEGRATION.md](./CHAT_INTEGRATION.md) - Chat setup guide
- [appIdea.md](./appIdea.md) - Original app concept and features

---

## 🐛 Troubleshooting

### Backend won't start
```bash
cd backend
rm -rf node_modules package-lock.json
npm install
npx prisma generate
npm start
```

### Frontend build errors
```bash
rm -rf node_modules package-lock.json
npm install
expo start --clear
```

### Chat not connecting
1. Verify backend is running on port 4000
2. Check `JWT_SECRET` is in `backend/.env`
3. Ensure `EXPO_PUBLIC_API_URL` is set correctly
4. Clear AsyncStorage and re-login

---

## 🎯 Next Steps

1. **Add Navigation** - Integrate chat screens into your app navigator
2. **Customize** - Update UI to match your brand
3. **Deploy** - See deployment guides for Vercel (backend) and Expo (frontend)

Happy coding! 🎉

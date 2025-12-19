# 📱 Tourist Safety Mobile PWA

A Progressive Web App for tourists visiting India, providing real-time safety monitoring and emergency assistance.

---

## ✨ Features

### 🚨 **Emergency Features**
- **One-Tap SOS Button**: Sends emergency alert with GPS location
- **3-Second Countdown**: Prevents accidental activation
- **Automatic Location Sharing**: Shares precise GPS coordinates
- **Real-time Alerts**: Notifies police and emergency contacts instantly

### 🆔 **Digital Tourist ID**
- **QR Code**: Scannable digital ID for verification
- **Tourist Information**: Name, nationality, passport, dates
- **Risk Score**: Real-time safety score
- **Status Tracking**: ACTIVE/DEPARTED/MISSING status

### 📍 **Location Services**
- **Live GPS Tracking**: Continuous location monitoring
- **Geo-fencing**: Alerts when entering high-risk zones
- **Route Tracking**: Monitors deviation from planned itinerary

### 📞 **Emergency Contacts**
- **Quick Dial**: One-tap access to emergency numbers
- **Police**: 100
- **Ambulance**: 102
- **Tourist Helpline**: 1363

### 💡 **Safety Tips**
- Real-time safety advisories
- Location-based warnings
- Travel recommendations

---

## 🚀 Getting Started

### Installation

```bash
cd d:\projects\SIH\tourist-app
npm install
npm run dev
```

The app will run on: **http://localhost:5174**

### Install as PWA

1. Open the app in Chrome/Edge on mobile
2. Tap the menu (⋮) → "Install app" or "Add to Home Screen"
3. The app will appear on your home screen like a native app

---

## 📱 Usage

### For Tourists

1. **Open the App**: Launch from home screen
2. **View Digital ID**: Tap "Digital ID" to see your tourist card
3. **Emergency**: Press the red SOS button if you need help
4. **Stay Safe**: Follow safety tips and keep location enabled

### SOS Button Behavior

1. **Press**: Tap the red SOS button
2. **Countdown**: 3-second countdown starts
3. **Cancel**: Tap "Cancel" to abort (if accidental)
4. **Send**: Alert automatically sent after countdown
5. **Confirmation**: "Help is on the way" message appears

---

## 🔧 Technical Details

### Tech Stack
- **React 18**: UI framework
- **Material-UI**: Component library
- **Vite**: Build tool
- **QR Code**: Digital ID generation
- **Geolocation API**: GPS tracking

### API Integration
- **Backend**: http://localhost:5000
- **Endpoints**:
  - `POST /api/alerts` - Send SOS alert
  - `GET /api/tourists/:id` - Get tourist info
  - `PUT /api/tourists/:id/location` - Update location

### PWA Features
- ✅ Installable on home screen
- ✅ Offline support (planned)
- ✅ Push notifications (planned)
- ✅ Background sync (planned)

---

## 📂 Project Structure

```
tourist-app/
├── public/
│   ├── manifest.json          # PWA configuration
│   └── service-worker.js      # Offline support (planned)
├── src/
│   ├── components/
│   │   ├── PanicButton.jsx    # SOS emergency button
│   │   └── DigitalID.jsx      # Digital tourist ID card
│   ├── pages/
│   │   └── HomePage.jsx       # Main tourist interface
│   ├── App.jsx                # Root component
│   └── main.jsx               # Entry point
└── package.json
```

---

## 🎨 UI/UX Design

### Color Scheme
- **Primary**: Purple gradient (#667eea → #764ba2)
- **Error**: Red (#f44336) for SOS button
- **Success**: Green (#4caf50) for safe status

### Key Design Elements
- **Floating SOS Button**: Always visible, pulsing animation
- **Card-based Layout**: Clean, mobile-first design
- **Gradient Backgrounds**: Modern, premium feel
- **Large Touch Targets**: Easy to use in emergencies

---

## 🔐 Security

### Location Privacy
- Location only shared during emergencies
- User consent required for GPS access
- Encrypted transmission to backend

### Data Protection
- Tourist data stored locally (localStorage)
- JWT authentication for API calls
- HTTPS required in production

---

## 🚧 Roadmap

### Phase 1 (Current)
- ✅ SOS panic button
- ✅ Digital ID card
- ✅ Emergency contacts
- ✅ PWA manifest

### Phase 2 (Next)
- ⏳ Tourist registration flow
- ⏳ Service worker for offline support
- ⏳ Push notifications
- ⏳ Location history

### Phase 3 (Future)
- ⏳ Multi-language support
- ⏳ Voice-activated SOS
- ⏳ AR navigation
- ⏳ Social features (find other tourists)

---

## 🧪 Testing

### Test SOS Button

1. Open the app
2. Press the SOS button
3. Wait for countdown (or cancel)
4. Check backend logs for alert
5. Verify dashboard receives notification

### Test Digital ID

1. Tap "Digital ID" card
2. Verify tourist information displays
3. Scan QR code with another device
4. Confirm data matches

---

## 📱 Mobile Testing

### Android
```bash
# Enable USB debugging
# Connect phone via USB
npm run dev -- --host
# Access from phone: http://YOUR_IP:5174
```

### iOS
```bash
# Same as Android
# Or use ngrok for HTTPS:
npx ngrok http 5174
```

---

## 🐛 Troubleshooting

### SOS Button Not Working
- Check backend is running on port 5000
- Verify location permissions granted
- Check browser console for errors

### Location Not Available
- Enable location services in browser
- Grant permission when prompted
- Use HTTPS in production (required for geolocation)

### PWA Not Installing
- Use Chrome/Edge browser
- Ensure manifest.json is accessible
- Check for HTTPS (required in production)

---

## 📞 Support

For issues or questions:
- **Email**: support@touristsafety.gov.in
- **Hotline**: 1363 (Tourist Helpline)
- **Emergency**: 112

---

## 📄 License

This project is part of the Smart India Hackathon 2024.

---

**Status**: ✅ Phase 2 Complete - Tourist PWA Ready for Testing!

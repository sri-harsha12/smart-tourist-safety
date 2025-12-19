# 🛡️ Smart Tourist Safety System (SIH 2024)

> **Theme**: Travel & Tourism  
> **Problem Statement**: Tourist Safety & Monitoring System  
> **Tech Stack**: React, Node.js, Python AI, PostgreSQL, WebSocket, Blockchain (Simulated)

## 🌟 Overview
This system provides a smart ecosystem to ensure tourist safety without requiring any physical IoT devices or wearables. It uses the tourist's smartphone as the primary sensor and leverages AI to detect anomalies in real-time.

---

## 🏗️ Architecture
The system consists of 4 main microservices/components:

1.  **Tourist Mobile PWA (`tourist-app`)**:
    *   Generates Blockchain-backed Digital ID (QR Code).
    *   Tracks real-time GPS location.
    *   SOS Panic Button.
    *   Multi-language support (English, Hindi, Spanish).

2.  **Police Dashboard (`dashboard`)**:
    *   Live map showing all tourists.
    *   Real-time alerts for panic button or AI anomalies.
    *   Digital ID verification.
    *   Historical path tracking.

3.  **Backend API (`backend`)**:
    *   Node.js/Express server.
    *   Manages user authentication and role-based access.
    *   Handles WebSocket connections for real-time updates.
    *   Stores data in PostgreSQL.

4.  **AI Engine (`ai-engine`)**:
    *   Python FastAPI service.
    *   Analyzes location history for anomalies (Sudden stops, Router deviation).
    *   Calculates dynamic `Risk Score` (0-100).

---

## 🚀 Setup & Installation

### Prerequisites
*   Node.js (v18+)
*   Python (v3.9+)
*   Docker & Docker Compose

### 1. Start Database
```bash
cd backend
docker-compose up -d postgres
```

### 2. Backend Setup
```bash
cd backend
npm install
node src/seed-data.js  # Seeds admin user
npm start
```
*   Server runs on `http://localhost:5000`

### 3. AI Engine Setup
```bash
cd ai-engine
python -m venv venv
# Activate venv (Windows: venv\Scripts\activate, Mac/Linux: source venv/bin/activate)
pip install -r requirements.txt
python -m app.main
```
*   AI Service runs on `http://localhost:8000`

### 4. Police Dashboard Setup
```bash
cd dashboard
npm install
npm run dev
```
*   Open `http://localhost:5173`
*   **Login**: `admin@police.gov.in` / `admin123`

### 5. Tourist App Setup
```bash
cd tourist-app
npm install
npm run dev
```
*   Open `http://localhost:5174` (Use Mobile View in DevTools)

---

## 🔥 Key Features

### 1. 🆔 Digital Tourist ID (Blockchain)
*   Scanning the QR code verifies the tourist's identity instantly.
*   Data is secured with a SHA-256 hash simulating blockchain immutability.

### 2. 🤖 AI Anomaly Detection
*   **Sudden Drop-off**: Detects if a tourist stops moving in a suspicious area.
*   **Route Deviation**: Alerts if the tourist strays far from their planned itinerary.
*   **Safety Score**: Real-time score based on location safety and time of day.

### 3. 🚨 Emergency Response
*   **Panic Button**: 3-second countdown to prevent false alarms.
*   **Live Tracking**: Police can see the exact path of the tourist in distress.
*   **Automated Alerts**: System automatically categorizes alerts (Critical, High, Medium).

---

## 📱 User Guide

### For Tourists
1.  Register on the app with passport/travel details.
2.  Grant location permissions.
3.  Your phone is now your safety device.
4.  In emergency, tap the big red **SOS** button.

### For Police
1.  Monitor the **Live Map** on the dashboard.
2.  Click on any marker to see tourist details.
3.  Receive instant notifications for any alerts.

---

## 🔮 Future Scope
*   **True Blockchain Integration**: Move from simulated hash to Hyperledger/Ethereum.
*   **Offline Support**: Store location data locally when offline and sync later.
*   **Crowdsourced Safety**: Allow tourists to mark unsafe zones.

---

**Made for Smart India Hackathon 2024** 🇮🇳

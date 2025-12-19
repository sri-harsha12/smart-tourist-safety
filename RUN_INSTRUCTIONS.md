# 🚀 How to Run the Smart Tourist Safety System

Follow these steps to start all components of the system. You will need **4 separate terminals**.

## 1. Start the Database 🗄️
Ensure Docker Desktop is running, then run:
```bash
cd backend
docker-compose up -d postgres
```
*If you don't use Docker, ensure a local PostgreSQL server is running and update `backend/.env` with credentials.*

## 2. Start the Backend API ⚙️
Open a **new terminal**:
```bash
cd backend
npm install
# Initialize DB and Seed Admin User (Only need to run once)
node src/seed-data.js 
# Start Server
npm start
```
> Server running at: `http://localhost:5000`

## 3. Start the AI Engine 🧠
Open a **new terminal**:
```bash
cd ai-engine
# Create virtual environment (optional but recommended)
python -m venv venv
.\venv\Scripts\activate  # On Windows
# source venv/bin/activate # On Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Start AI Service
python -m app.main
```
> AI Service running at: `http://localhost:8000`

## 4. Start the Police Dashboard 🚓
Open a **new terminal**:
```bash
cd dashboard
npm install
npm run dev
```
> Dashboard running at: `http://localhost:5173`
> **Login**: `admin@police.gov.in` / `admin123`

## 5. Start the Tourist App 📱
Open a **new terminal**:
```bash
cd tourist-app
npm install
npm run dev
```
> App running at: `http://localhost:5174`
> *Open this in your mobile browser or use Chrome DevTools (F12) -> Toggle Device Toolbar to simulate a mobile view.*

---

## ✅ Verification Steps
1.  **Register a tourist** in the Tourist App.
2.  **Check the Dashboard** (Live Map) to see the new tourist marker.
3.  **Test Voice SOS:** Click the mic icon in the App and say "Help".
4.  **Test AI:** Use DevTools Sensors to jump location and check for "Anomaly Alert" in the Dashboard.

🎉 **System Ready!**

# 🎬 Final Demo Walkthrough Guide (v2)

This guide covers the verification of all advanced features added to the Smart Tourist Safety System.

## 🚀 Prerequisite
Ensure all services are running:
1.  **Databases:** Docker (`docker-compose up -d`)
2.  **Backend:** `terminal-1-backend.ps1`
3.  **AI Engine:** `terminal-2-ai-engine.ps1`
4.  **Tourist App:** `terminal-3-tourist-app.ps1` (http://localhost:5173)
5.  **Dashboard:** `terminal-4-dashboard.ps1` (http://localhost:5174)

---

## 🎭 Scenario 1: The Group Trip & Safety
**Role:** Family of 3 (Alice, Bob, Charlie)

1.  **Register Alice:** Go to App -> Register.
2.  **Create Group:**
    -   Alice goes to home page -> **"Group Safety Mode"**.
    -   Click **"Create Group"**. Name: "Goa Trip 2024".
    -   **Action:** Copy the "Invite Code" (e.g., `X7Y2Z1`).
3.  **Bob Joins:**
    -   Open Incognito window or Logout. Register Bob.
    -   Go to **"Group Safety Mode"** -> **"Join Group"**.
    -   Paste Code -> Join.
4.  **Verify Map:**
    -   Open Group Details.
    -   Alice sees Bob on the map. Bob sees Alice.
    -   **Success:** "Family Members: 2" listed with "Last seen: Just now".

---

## 🎭 Scenario 2: Community Volunteer Response
**Role:** Local Volunteer (Vikram)

1.  **Register Volunteer:**
    -   Go to Login Page -> Click **"Are you a volunteer?"**.
    -   Register as Vikram.
2.  **Go Online:**
    -   Toggle "Go Online" switch. Status -> **AVAILABLE**.
3.  **Trigger Alert (Alice):**
    -   Alice (Tourist) presses **SOS / Panic Button** on Home.
    -   Wait 3 seconds. Alert Sent.
4.  **Volunteer Notification:**
    -   Vikram sees "🚨 CRITICAL ALERT" in his dashboard list.
    -   Vikram clicks **"I Can Help"**.
    -   **Success:** Alert status updates to "Volunteer Responding".

---

## 🎭 Scenario 3: AI Safety Assistant
**Role:** Confused Tourist

1.  **Open Chat:**
    -   Click the **Robot Icon (FAB)** on Home Page.
2.  **Navigation Query:**
    -   Type: "Is this place safe?"
    -   **AI Response:** "This area has a Safety Score of... (Safe)".
3.  **Voice Command:**
    -   Click **Mic Icon**.
    -   Say: "Help me find a hospital".
    -   **AI Response:** "I am highlighting verified safe locations..." (spoken audio).

---

## 🎭 Scenario 4: Police Investigation
**Role:** Officer Singh

1.  **Login:** Dashboard -> `officer1` / `password123`.
2.  **View Incident:**
    -   Go to **"Alerts"**. See the SOS from Alice.
    -   See "Volunteer Vikram has accepted".
3.  **Deep Dive:**
    -   Go to **"Tourist Registry"**.
    -   Find Alice -> Click **"View Case File"** (Clipboard Icon).
4.  **Analyze Evidence:**
    -   See **Timeline**: SOS trigger, location.
    -   See **Route Map**: Alice's path before the incident.
    -   See **Solo Logs**: Previous check-ins.
    -   **Success:** Full incident reconstruction available.

---

## ✅ Demo Complete
This concludes the full system demonstration.

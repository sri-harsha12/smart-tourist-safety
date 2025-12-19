# 🧠 How AI Works in the Smart Tourist Safety System

The AI Engine is a dedicated **Python Microservice** (built with FastAPI) that acts as the "Brain" of the safety system. It continuously analyzes the raw GPS data coming from tourists' phones to detect potential dangers without human intervention.

## 1. The Workflow
1.  **Data Input**: The Mobile App sends a location update (Latitude, Longitude, Timestamp) every 30 seconds to the Backend.
2.  **Forwarding**: The Backend forwards this data + the user's recent location history to the **AI Engine**.
3.  **Processing**: The AI Engine runs 4 specific algorithms on this data.
4.  **Output**: If an anomaly is detected, it returns an alert to the Backend, which notifies the Police Dashboard instantly.

## 2. The 4 AI Detection Modules

### A. Sudden Drop-off / Stop Detection 🛑
*   **Goal**: Detect if a tourist suddenly stops moving in a remote area (suggesting an accident or kidnapping).
*   **Logic**: 
    *   Calculates speed between the last few points.
    *   If `Speed < Threshold` AND `Location is NOT a known safe zone` (like a hotel/restaurant), it flags a "Sudden Stop".

### B. Route Deviation 🔀
*   **Goal**: Ensure tourists stick to safe/planned paths.
*   **Logic**:
    *   The system knows the "Expected Path" (from itinerary).
    *   It calculates the perpendicular distance of the current user from this path.
    *   If `Distance > 500 meters` (configurable), it flags a "Route Deviation".

### C. Erratic Movement (Zig-Zag) 〰️
*   **Goal**: Detect panic or chase situations.
*   **Logic**:
    *   Analyzes the vector angles between consecutive location points.
    *   If the user is making sharp, repetitive turns (e.g., > 90 degrees frequently) while moving at speed, it flags "Erratic Behavior".

### D. Prolonged Inactivity 💤
*   **Goal**: Detect missing persons.
*   **Logic**:
    *   Checks the timestamp of the last update.
    *   If `Current Time - Last Seen > 2 Hours` (and not in hotel), it raises a "Silent/Missing" alert.

## 3. Risk Scoring (Safety Score) 🛡️
The AI also calculates a **Dynamic Risk Score (0-100)**:
*   **Base Score**: 100 (Safe).
*   **Penalties**:
    *   `-10` for being in a known high-crime zone (Heatmap data).
    *   `-20` for being out late at night (e.g., after 10 PM).
    *   `-50` for recent SOS alerts in the area.
*   **Result**: If Score dropping below 50 -> App warns the user "You are in a High Risk Area".

## 4. Technical Implementation
*   **Language**: Python 3.9
*   **Libraries**: `NumPy` (for fast vector math), `Geopy` (for distance calculations), `Scikit-learn` (ready for future clustering).
*   **API**: FastAPI (High performance).

## Summary
The AI transforms "dots on a map" into **actionable intelligence**, allowing police to react to suspicious patterns *before* a 911 call is even made.

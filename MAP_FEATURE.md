# 🗺️ Live Map Feature Added!

I have implemented the **Live Map** feature for you.

## ✅ What I did:
1.  **Created `LiveMap.jsx`**: A new component that uses `react-leaflet` (OpenStreetMap) to display an interactive map.
2.  **Added Route**: Updated `App.jsx` to include the `/map` route.
3.  **Installed Libraries**: Added `leaflet` and `react-leaflet` to your project.
4.  **Connected Data**: The map now fetches real tourists and alerts from your database and displays them as markers!
    - 🔵 **Blue Markers**: Tourists
    - 🔴 **Red Markers**: Alerts

## 🔄 How to see it:
1.  **Refresh your Dashboard** (F5).
2.  Click on **Live Map** in the sidebar.
3.  You should see a map centered on New Delhi with markers for your seeded data!

---
*Note: Since we are using dummy data, I added some random jitter to the tourist locations so they don't all overlap exactly.*

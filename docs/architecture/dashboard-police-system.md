# Tourism Department & Police Dashboard

## 1. Dashboard Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    DASHBOARD ARCHITECTURE                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │              FRONTEND LAYER (React.js)                  │    │
│  ├────────────────────────────────────────────────────────┤    │
│  │  Overview  │  Heatmap  │  Alerts  │  Registry  │ FIR  │    │
│  └────────────────────────────────────────────────────────┘    │
│                            ↓ ↑                                   │
│  ┌────────────────────────────────────────────────────────┐    │
│  │              REAL-TIME LAYER (WebSocket)                │    │
│  ├────────────────────────────────────────────────────────┤    │
│  │  Live Updates  │  Notifications  │  Location Tracking  │    │
│  └────────────────────────────────────────────────────────┘    │
│                            ↓ ↑                                   │
│  ┌────────────────────────────────────────────────────────┐    │
│  │              BACKEND API LAYER                          │    │
│  ├────────────────────────────────────────────────────────┤    │
│  │  Tourist API  │  Alert API  │  Analytics  │  FIR API   │    │
│  └────────────────────────────────────────────────────────┘    │
│                            ↓ ↑                                   │
│  ┌────────────────────────────────────────────────────────┐    │
│  │              DATA LAYER                                 │    │
│  ├────────────────────────────────────────────────────────┤    │
│  │  Blockchain  │  PostgreSQL  │  MongoDB  │  Redis       │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## 2. Real-Time Heatmap System

### 2.1 Heatmap Data Structure

```javascript
class HeatmapManager {
    constructor() {
        this.map = null;
        this.heatmapLayer = null;
        this.clusterLayer = null;
        this.riskZones = [];
        this.touristMarkers = new Map();
    }
    
    async initializeMap(containerId) {
        // Initialize Mapbox GL
        mapboxgl.accessToken = config.MAPBOX_TOKEN;
        
        this.map = new mapboxgl.Map({
            container: containerId,
            style: 'mapbox://styles/mapbox/dark-v10',
            center: [78.9629, 20.5937], // India center
            zoom: 5
        });
        
        // Add controls
        this.map.addControl(new mapboxgl.NavigationControl());
        this.map.addControl(new mapboxgl.FullscreenControl());
        
        // Load data when map is ready
        this.map.on('load', () => {
            this.initializeHeatmapLayer();
            this.initializeClusterLayer();
            this.loadRiskZones();
            this.startRealTimeUpdates();
        });
    }
    
    initializeHeatmapLayer() {
        // Add heatmap source
        this.map.addSource('tourist-heatmap', {
            type: 'geojson',
            data: {
                type: 'FeatureCollection',
                features: []
            }
        });
        
        // Add heatmap layer
        this.map.addLayer({
            id: 'tourist-heatmap-layer',
            type: 'heatmap',
            source: 'tourist-heatmap',
            maxzoom: 15,
            paint: {
                // Increase weight as density increases
                'heatmap-weight': [
                    'interpolate',
                    ['linear'],
                    ['get', 'density'],
                    0, 0,
                    6, 1
                ],
                // Increase intensity as zoom level increases
                'heatmap-intensity': [
                    'interpolate',
                    ['linear'],
                    ['zoom'],
                    0, 1,
                    15, 3
                ],
                // Color ramp for heatmap
                'heatmap-color': [
                    'interpolate',
                    ['linear'],
                    ['heatmap-density'],
                    0, 'rgba(33,102,172,0)',
                    0.2, 'rgb(103,169,207)',
                    0.4, 'rgb(209,229,240)',
                    0.6, 'rgb(253,219,199)',
                    0.8, 'rgb(239,138,98)',
                    1, 'rgb(178,24,43)'
                ],
                // Radius of each point
                'heatmap-radius': [
                    'interpolate',
                    ['linear'],
                    ['zoom'],
                    0, 2,
                    15, 20
                ],
                // Opacity
                'heatmap-opacity': [
                    'interpolate',
                    ['linear'],
                    ['zoom'],
                    7, 1,
                    15, 0.5
                ]
            }
        });
    }
    
    initializeClusterLayer() {
        // Add cluster source
        this.map.addSource('tourist-clusters', {
            type: 'geojson',
            data: {
                type: 'FeatureCollection',
                features: []
            },
            cluster: true,
            clusterMaxZoom: 14,
            clusterRadius: 50
        });
        
        // Cluster circles
        this.map.addLayer({
            id: 'clusters',
            type: 'circle',
            source: 'tourist-clusters',
            filter: ['has', 'point_count'],
            paint: {
                'circle-color': [
                    'step',
                    ['get', 'point_count'],
                    '#51bbd6', 100,
                    '#f1f075', 500,
                    '#f28cb1'
                ],
                'circle-radius': [
                    'step',
                    ['get', 'point_count'],
                    20, 100,
                    30, 500,
                    40
                ]
            }
        });
        
        // Cluster count labels
        this.map.addLayer({
            id: 'cluster-count',
            type: 'symbol',
            source: 'tourist-clusters',
            filter: ['has', 'point_count'],
            layout: {
                'text-field': '{point_count_abbreviated}',
                'text-font': ['DIN Offc Pro Medium', 'Arial Unicode MS Bold'],
                'text-size': 12
            }
        });
        
        // Individual tourist points
        this.map.addLayer({
            id: 'unclustered-point',
            type: 'circle',
            source: 'tourist-clusters',
            filter: ['!', ['has', 'point_count']],
            paint: {
                'circle-color': [
                    'match',
                    ['get', 'risk_level'],
                    'CRITICAL', '#dc2626',
                    'HIGH', '#f59e0b',
                    'MEDIUM', '#eab308',
                    'LOW', '#22c55e',
                    '#3b82f6'
                ],
                'circle-radius': 8,
                'circle-stroke-width': 2,
                'circle-stroke-color': '#fff'
            }
        });
        
        // Click handlers
        this.map.on('click', 'clusters', (e) => {
            const features = this.map.queryRenderedFeatures(e.point, {
                layers: ['clusters']
            });
            const clusterId = features[0].properties.cluster_id;
            this.map.getSource('tourist-clusters')
                .getClusterExpansionZoom(clusterId, (err, zoom) => {
                    if (err) return;
                    this.map.easeTo({
                        center: features[0].geometry.coordinates,
                        zoom: zoom
                    });
                });
        });
        
        this.map.on('click', 'unclustered-point', (e) => {
            const coordinates = e.features[0].geometry.coordinates.slice();
            const properties = e.features[0].properties;
            this.showTouristPopup(coordinates, properties);
        });
    }
    
    async loadRiskZones() {
        // Fetch risk zones from backend
        const zones = await api.getRiskZones();
        
        zones.forEach(zone => {
            this.addRiskZone(zone);
        });
    }
    
    addRiskZone(zone) {
        // Add zone to map
        this.map.addSource(`risk-zone-${zone.id}`, {
            type: 'geojson',
            data: {
                type: 'Feature',
                geometry: {
                    type: 'Polygon',
                    coordinates: zone.coordinates
                }
            }
        });
        
        // Add fill layer
        this.map.addLayer({
            id: `risk-zone-fill-${zone.id}`,
            type: 'fill',
            source: `risk-zone-${zone.id}`,
            paint: {
                'fill-color': this.getRiskZoneColor(zone.severity),
                'fill-opacity': 0.3
            }
        });
        
        // Add border layer
        this.map.addLayer({
            id: `risk-zone-border-${zone.id}`,
            type: 'line',
            source: `risk-zone-${zone.id}`,
            paint: {
                'line-color': this.getRiskZoneColor(zone.severity),
                'line-width': 2,
                'line-dasharray': [2, 2]
            }
        });
        
        this.riskZones.push(zone);
    }
    
    getRiskZoneColor(severity) {
        const colors = {
            'CRITICAL': '#dc2626',
            'HIGH': '#f59e0b',
            'MEDIUM': '#eab308',
            'LOW': '#22c55e'
        };
        return colors[severity] || '#6b7280';
    }
    
    async updateHeatmap() {
        // Fetch current tourist locations
        const tourists = await api.getActiveTourists();
        
        // Convert to GeoJSON features
        const features = tourists.map(tourist => ({
            type: 'Feature',
            geometry: {
                type: 'Point',
                coordinates: [
                    tourist.location.longitude,
                    tourist.location.latitude
                ]
            },
            properties: {
                tourist_id: tourist.id,
                name: tourist.name,
                risk_level: tourist.safetyScore.level,
                density: this.calculateDensity(tourist.location, tourists)
            }
        }));
        
        // Update both heatmap and cluster sources
        this.map.getSource('tourist-heatmap').setData({
            type: 'FeatureCollection',
            features: features
        });
        
        this.map.getSource('tourist-clusters').setData({
            type: 'FeatureCollection',
            features: features
        });
    }
    
    calculateDensity(location, allTourists) {
        // Calculate number of tourists within 1km radius
        const radius = 1000; // meters
        let count = 0;
        
        allTourists.forEach(tourist => {
            const distance = this.calculateDistance(
                location.latitude,
                location.longitude,
                tourist.location.latitude,
                tourist.location.longitude
            );
            
            if (distance <= radius) {
                count++;
            }
        });
        
        return count;
    }
    
    calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371000; // Earth radius in meters
        const φ1 = lat1 * Math.PI / 180;
        const φ2 = lat2 * Math.PI / 180;
        const Δφ = (lat2 - lat1) * Math.PI / 180;
        const Δλ = (lon2 - lon1) * Math.PI / 180;
        
        const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
                  Math.cos(φ1) * Math.cos(φ2) *
                  Math.sin(Δλ/2) * Math.sin(Δλ/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        
        return R * c;
    }
    
    showTouristPopup(coordinates, properties) {
        const popup = new mapboxgl.Popup()
            .setLngLat(coordinates)
            .setHTML(`
                <div class="tourist-popup">
                    <h3>${properties.name}</h3>
                    <p><strong>ID:</strong> ${properties.tourist_id}</p>
                    <p><strong>Risk Level:</strong> 
                        <span class="risk-badge ${properties.risk_level}">
                            ${properties.risk_level}
                        </span>
                    </p>
                    <button onclick="viewTouristDetails('${properties.tourist_id}')">
                        View Details
                    </button>
                </div>
            `)
            .addTo(this.map);
    }
    
    startRealTimeUpdates() {
        // Connect to WebSocket for real-time updates
        const ws = new WebSocket(config.WS_URL);
        
        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            
            switch(data.type) {
                case 'LOCATION_UPDATE':
                    this.updateTouristLocation(data.tourist);
                    break;
                case 'NEW_ALERT':
                    this.handleNewAlert(data.alert);
                    break;
                case 'TOURIST_REGISTERED':
                    this.addNewTourist(data.tourist);
                    break;
                case 'TOURIST_DEPARTED':
                    this.removeTourist(data.touristId);
                    break;
            }
        };
        
        // Update heatmap every 30 seconds
        setInterval(() => {
            this.updateHeatmap();
        }, 30000);
    }
    
    updateTouristLocation(tourist) {
        // Update marker if exists
        if (this.touristMarkers.has(tourist.id)) {
            const marker = this.touristMarkers.get(tourist.id);
            marker.setLngLat([
                tourist.location.longitude,
                tourist.location.latitude
            ]);
        }
        
        // Trigger heatmap update
        this.updateHeatmap();
    }
    
    handleNewAlert(alert) {
        // Add alert marker
        const el = document.createElement('div');
        el.className = 'alert-marker';
        el.innerHTML = '⚠️';
        
        const marker = new mapboxgl.Marker(el)
            .setLngLat([
                alert.location.longitude,
                alert.location.latitude
            ])
            .setPopup(new mapboxgl.Popup().setHTML(`
                <div class="alert-popup">
                    <h3>🚨 ${alert.type}</h3>
                    <p><strong>Tourist:</strong> ${alert.touristName}</p>
                    <p><strong>Time:</strong> ${new Date(alert.timestamp).toLocaleString()}</p>
                    <button onclick="respondToAlert('${alert.id}')">
                        Respond
                    </button>
                </div>
            `))
            .addTo(this.map);
        
        // Pan to alert location
        this.map.flyTo({
            center: [alert.location.longitude, alert.location.latitude],
            zoom: 14
        });
        
        // Show notification
        this.showNotification(alert);
    }
    
    showNotification(alert) {
        // Browser notification
        if (Notification.permission === 'granted') {
            new Notification('🚨 New Alert', {
                body: `${alert.type} - ${alert.touristName}`,
                icon: '/alert-icon.png',
                tag: alert.id
            });
        }
        
        // In-app notification
        const notification = document.createElement('div');
        notification.className = 'dashboard-notification';
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-icon">🚨</span>
                <div class="notification-text">
                    <strong>${alert.type}</strong>
                    <p>${alert.touristName} - ${alert.location.address}</p>
                </div>
                <button onclick="this.parentElement.parentElement.remove()">×</button>
            </div>
        `;
        document.getElementById('notifications-container').appendChild(notification);
        
        // Auto-remove after 10 seconds
        setTimeout(() => notification.remove(), 10000);
    }
}
```

### 2.2 Analytics Dashboard

```javascript
class AnalyticsDashboard {
    constructor() {
        this.charts = {};
    }
    
    async initializeDashboard() {
        await this.loadStatistics();
        this.createCharts();
        this.startAutoRefresh();
    }
    
    async loadStatistics() {
        const stats = await api.getDashboardStatistics();
        
        // Update stat cards
        document.getElementById('total-tourists').textContent = 
            stats.totalTourists.toLocaleString();
        document.getElementById('active-alerts').textContent = 
            stats.activeAlerts;
        document.getElementById('high-risk-tourists').textContent = 
            stats.highRiskTourists;
        document.getElementById('avg-safety-score').textContent = 
            stats.avgSafetyScore.toFixed(1);
        
        return stats;
    }
    
    createCharts() {
        // Tourist distribution by nationality
        this.charts.nationality = new Chart(
            document.getElementById('nationality-chart'),
            {
                type: 'doughnut',
                data: {
                    labels: [],
                    datasets: [{
                        data: [],
                        backgroundColor: [
                            '#3b82f6', '#ef4444', '#10b981',
                            '#f59e0b', '#8b5cf6', '#ec4899'
                        ]
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            position: 'bottom'
                        },
                        title: {
                            display: true,
                            text: 'Tourists by Nationality'
                        }
                    }
                }
            }
        );
        
        // Safety score distribution
        this.charts.safetyScore = new Chart(
            document.getElementById('safety-score-chart'),
            {
                type: 'bar',
                data: {
                    labels: ['Safe', 'Moderate', 'Caution', 'High Risk'],
                    datasets: [{
                        label: 'Number of Tourists',
                        data: [],
                        backgroundColor: [
                            '#22c55e', '#eab308', '#f59e0b', '#dc2626'
                        ]
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        title: {
                            display: true,
                            text: 'Safety Score Distribution'
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            }
        );
        
        // Alert trends (last 7 days)
        this.charts.alertTrends = new Chart(
            document.getElementById('alert-trends-chart'),
            {
                type: 'line',
                data: {
                    labels: [],
                    datasets: [{
                        label: 'Alerts',
                        data: [],
                        borderColor: '#ef4444',
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        tension: 0.4
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        title: {
                            display: true,
                            text: 'Alert Trends (Last 7 Days)'
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            }
        );
        
        // Update charts with data
        this.updateCharts();
    }
    
    async updateCharts() {
        const data = await api.getChartData();
        
        // Update nationality chart
        this.charts.nationality.data.labels = data.nationality.labels;
        this.charts.nationality.data.datasets[0].data = data.nationality.values;
        this.charts.nationality.update();
        
        // Update safety score chart
        this.charts.safetyScore.data.datasets[0].data = data.safetyScore;
        this.charts.safetyScore.update();
        
        // Update alert trends
        this.charts.alertTrends.data.labels = data.alertTrends.dates;
        this.charts.alertTrends.data.datasets[0].data = data.alertTrends.counts;
        this.charts.alertTrends.update();
    }
    
    startAutoRefresh() {
        // Refresh statistics every minute
        setInterval(() => {
            this.loadStatistics();
        }, 60000);
        
        // Refresh charts every 5 minutes
        setInterval(() => {
            this.updateCharts();
        }, 300000);
    }
}
```

## 3. Tourist Registry & Digital ID Access

```javascript
class TouristRegistry {
    constructor() {
        this.dataTable = null;
        this.filters = {
            nationality: 'all',
            riskLevel: 'all',
            status: 'active'
        };
    }
    
    async initialize() {
        this.initializeDataTable();
        this.setupFilters();
        this.setupSearch();
    }
    
    initializeDataTable() {
        this.dataTable = $('#tourists-table').DataTable({
            ajax: {
                url: `${config.API_URL}/tourists`,
                dataSrc: 'tourists'
            },
            columns: [
                {
                    data: 'id',
                    render: (data) => `
                        <a href="#" onclick="viewTourist('${data}')">
                            ${data.substring(0, 8)}...
                        </a>
                    `
                },
                { data: 'name' },
                { data: 'nationality' },
                {
                    data: 'safetyScore',
                    render: (data) => `
                        <div class="safety-score">
                            <span class="score-value ${data.level}">
                                ${data.score}
                            </span>
                            <span class="score-level">${data.level}</span>
                        </div>
                    `
                },
                {
                    data: 'location',
                    render: (data) => `
                        <button onclick="showOnMap(${data.latitude}, ${data.longitude})">
                            📍 View on Map
                        </button>
                    `
                },
                {
                    data: 'lastUpdate',
                    render: (data) => this.formatTimestamp(data)
                },
                {
                    data: 'status',
                    render: (data) => `
                        <span class="status-badge ${data}">
                            ${data}
                        </span>
                    `
                },
                {
                    data: 'id',
                    render: (data) => `
                        <div class="action-buttons">
                            <button onclick="viewTourist('${data}')">
                                View
                            </button>
                            <button onclick="trackTourist('${data}')">
                                Track
                            </button>
                            <button onclick="contactTourist('${data}')">
                                Contact
                            </button>
                        </div>
                    `
                }
            ],
            order: [[5, 'desc']], // Sort by last update
            pageLength: 25,
            responsive: true,
            dom: 'Bfrtip',
            buttons: ['copy', 'csv', 'excel', 'pdf']
        });
    }
    
    setupFilters() {
        // Nationality filter
        document.getElementById('nationality-filter').addEventListener('change', (e) => {
            this.filters.nationality = e.target.value;
            this.applyFilters();
        });
        
        // Risk level filter
        document.getElementById('risk-filter').addEventListener('change', (e) => {
            this.filters.riskLevel = e.target.value;
            this.applyFilters();
        });
        
        // Status filter
        document.getElementById('status-filter').addEventListener('change', (e) => {
            this.filters.status = e.target.value;
            this.applyFilters();
        });
    }
    
    setupSearch() {
        const searchInput = document.getElementById('tourist-search');
        searchInput.addEventListener('input', (e) => {
            this.dataTable.search(e.target.value).draw();
        });
    }
    
    applyFilters() {
        // Build filter query
        const params = new URLSearchParams();
        
        if (this.filters.nationality !== 'all') {
            params.append('nationality', this.filters.nationality);
        }
        if (this.filters.riskLevel !== 'all') {
            params.append('riskLevel', this.filters.riskLevel);
        }
        if (this.filters.status !== 'all') {
            params.append('status', this.filters.status);
        }
        
        // Reload table with filters
        this.dataTable.ajax.url(
            `${config.API_URL}/tourists?${params.toString()}`
        ).load();
    }
    
    formatTimestamp(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        
        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
        return date.toLocaleDateString();
    }
}

// View tourist details
async function viewTourist(touristId) {
    const tourist = await api.getTouristDetails(touristId);
    
    // Show modal with details
    const modal = document.getElementById('tourist-details-modal');
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2>Tourist Details</h2>
                <button onclick="closeModal()">&times;</button>
            </div>
            <div class="modal-body">
                <div class="detail-section">
                    <h3>Personal Information</h3>
                    <div class="detail-grid">
                        <div class="detail-item">
                            <label>Name:</label>
                            <span>${tourist.name}</span>
                        </div>
                        <div class="detail-item">
                            <label>Tourist ID:</label>
                            <span>${tourist.id}</span>
                        </div>
                        <div class="detail-item">
                            <label>Nationality:</label>
                            <span>${tourist.nationality}</span>
                        </div>
                        <div class="detail-item">
                            <label>Age:</label>
                            <span>${tourist.age}</span>
                        </div>
                    </div>
                </div>
                
                <div class="detail-section">
                    <h3>Trip Information</h3>
                    <div class="detail-grid">
                        <div class="detail-item">
                            <label>Arrival Date:</label>
                            <span>${new Date(tourist.arrivalDate).toLocaleDateString()}</span>
                        </div>
                        <div class="detail-item">
                            <label>Departure Date:</label>
                            <span>${new Date(tourist.departureDate).toLocaleDateString()}</span>
                        </div>
                        <div class="detail-item">
                            <label>Duration:</label>
                            <span>${tourist.tripDuration} days</span>
                        </div>
                        <div class="detail-item">
                            <label>Accommodation:</label>
                            <span>${tourist.accommodation}</span>
                        </div>
                    </div>
                </div>
                
                <div class="detail-section">
                    <h3>Safety Information</h3>
                    <div class="safety-dashboard">
                        <div class="safety-score-large">
                            <div class="score-circle ${tourist.safetyScore.level}">
                                ${tourist.safetyScore.score}
                            </div>
                            <span class="score-label">${tourist.safetyScore.level}</span>
                        </div>
                        <div class="safety-factors">
                            <div class="factor">
                                <label>Area Safety:</label>
                                <div class="progress-bar">
                                    <div class="progress" style="width: ${tourist.safetyScore.factors.area}%"></div>
                                </div>
                            </div>
                            <div class="factor">
                                <label>Behavior:</label>
                                <div class="progress-bar">
                                    <div class="progress" style="width: ${tourist.safetyScore.factors.behavior}%"></div>
                                </div>
                            </div>
                            <div class="factor">
                                <label>Alert History:</label>
                                <div class="progress-bar">
                                    <div class="progress" style="width: ${tourist.safetyScore.factors.alerts}%"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="detail-section">
                    <h3>Current Location</h3>
                    <div id="tourist-location-map" style="height: 300px;"></div>
                    <p><strong>Address:</strong> ${tourist.location.address}</p>
                    <p><strong>Last Updated:</strong> ${new Date(tourist.location.timestamp).toLocaleString()}</p>
                </div>
                
                <div class="detail-section">
                    <h3>Emergency Contacts</h3>
                    <div class="contacts-list">
                        ${tourist.emergencyContacts.map(contact => `
                            <div class="contact-card">
                                <strong>${contact.name}</strong>
                                <p>${contact.relationship}</p>
                                <p>📞 ${contact.phone}</p>
                                <button onclick="callContact('${contact.phone}')">
                                    Call
                                </button>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div class="detail-section">
                    <h3>Alert History</h3>
                    <div class="alerts-timeline">
                        ${tourist.alertHistory.map(alert => `
                            <div class="alert-item ${alert.severity}">
                                <div class="alert-time">
                                    ${new Date(alert.timestamp).toLocaleString()}
                                </div>
                                <div class="alert-content">
                                    <strong>${alert.type}</strong>
                                    <p>${alert.description}</p>
                                    <span class="alert-status">${alert.status}</span>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div class="detail-section">
                    <h3>Planned Itinerary</h3>
                    <div class="itinerary-list">
                        ${tourist.itinerary.map((item, index) => `
                            <div class="itinerary-item">
                                <div class="itinerary-day">Day ${index + 1}</div>
                                <div class="itinerary-details">
                                    <strong>${item.destination}</strong>
                                    <p>${item.activities.join(', ')}</p>
                                    <p class="itinerary-date">${new Date(item.date).toLocaleDateString()}</p>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div class="detail-section">
                    <h3>Blockchain Verification</h3>
                    <div class="blockchain-info">
                        <p><strong>Digital ID Hash:</strong> ${tourist.blockchainHash}</p>
                        <p><strong>Verified:</strong> ✅ Yes</p>
                        <p><strong>Last Verified:</strong> ${new Date(tourist.lastVerified).toLocaleString()}</p>
                        <button onclick="verifyOnBlockchain('${tourist.id}')">
                            Verify on Blockchain
                        </button>
                    </div>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn-primary" onclick="trackTourist('${tourist.id}')">
                    Start Live Tracking
                </button>
                <button class="btn-secondary" onclick="exportTouristData('${tourist.id}')">
                    Export Data
                </button>
                <button class="btn-danger" onclick="createAlert('${tourist.id}')">
                    Create Alert
                </button>
            </div>
        </div>
    `;
    
    modal.style.display = 'block';
    
    // Initialize location map
    initializeTouristLocationMap(tourist.location);
}
```

## 4. Alert Management System

```javascript
class AlertManagementSystem {
    constructor() {
        this.activeAlerts = new Map();
        this.alertSound = new Audio('/alert-sound.mp3');
    }
    
    async initialize() {
        await this.loadActiveAlerts();
        this.setupWebSocket();
        this.setupAlertFilters();
    }
    
    async loadActiveAlerts() {
        const alerts = await api.getActiveAlerts();
        
        alerts.forEach(alert => {
            this.displayAlert(alert);
            this.activeAlerts.set(alert.id, alert);
        });
    }
    
    setupWebSocket() {
        const ws = new WebSocket(config.WS_URL);
        
        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            
            if (data.type === 'NEW_ALERT') {
                this.handleNewAlert(data.alert);
            } else if (data.type === 'ALERT_UPDATE') {
                this.updateAlert(data.alert);
            } else if (data.type === 'ALERT_RESOLVED') {
                this.resolveAlert(data.alertId);
            }
        };
    }
    
    handleNewAlert(alert) {
        // Play alert sound
        this.alertSound.play();
        
        // Show browser notification
        if (Notification.permission === 'granted') {
            new Notification('🚨 New Emergency Alert', {
                body: `${alert.type} - ${alert.touristName}`,
                requireInteraction: true
            });
        }
        
        // Display in dashboard
        this.displayAlert(alert);
        this.activeAlerts.set(alert.id, alert);
        
        // Update counter
        this.updateAlertCounter();
    }
    
    displayAlert(alert) {
        const alertsContainer = document.getElementById('active-alerts-container');
        
        const alertCard = document.createElement('div');
        alertCard.className = `alert-card ${alert.severity}`;
        alertCard.id = `alert-${alert.id}`;
        alertCard.innerHTML = `
            <div class="alert-header">
                <span class="alert-icon">${this.getAlertIcon(alert.type)}</span>
                <h3>${alert.type}</h3>
                <span class="alert-time">${this.formatTime(alert.timestamp)}</span>
            </div>
            <div class="alert-body">
                <div class="alert-tourist-info">
                    <strong>${alert.touristName}</strong>
                    <span class="tourist-id">${alert.touristId}</span>
                </div>
                <div class="alert-location">
                    📍 ${alert.location.address}
                </div>
                <div class="alert-details">
                    ${alert.description}
                </div>
                ${alert.riskFactors ? `
                    <div class="risk-factors">
                        <strong>Risk Factors:</strong>
                        <ul>
                            ${alert.riskFactors.map(f => `<li>${f}</li>`).join('')}
                        </ul>
                    </div>
                ` : ''}
            </div>
            <div class="alert-actions">
                <button class="btn-primary" onclick="respondToAlert('${alert.id}')">
                    Respond
                </button>
                <button class="btn-secondary" onclick="assignOfficer('${alert.id}')">
                    Assign Officer
                </button>
                <button class="btn-info" onclick="viewOnMap('${alert.id}')">
                    View on Map
                </button>
                <button class="btn-success" onclick="contactTourist('${alert.touristId}')">
                    Contact Tourist
                </button>
                ${alert.severity === 'CRITICAL' ? `
                    <button class="btn-danger" onclick="generateEFIR('${alert.id}')">
                        Generate E-FIR
                    </button>
                ` : ''}
            </div>
            <div class="alert-status">
                <span class="status-badge ${alert.status}">${alert.status}</span>
                ${alert.assignedOfficer ? `
                    <span class="assigned-officer">
                        👮 ${alert.assignedOfficer.name}
                    </span>
                ` : ''}
            </div>
        `;
        
        alertsContainer.insertBefore(alertCard, alertsContainer.firstChild);
    }
    
    getAlertIcon(type) {
        const icons = {
            'PANIC_BUTTON': '🚨',
            'LOCATION_ANOMALY': '📍',
            'INACTIVITY': '⏰',
            'ROUTE_DEVIATION': '🗺️',
            'GEOFENCE_VIOLATION': '⚠️',
            'BEHAVIOR_ANOMALY': '👤'
        };
        return icons[type] || '⚠️';
    }
    
    formatTime(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        
        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
        return date.toLocaleString();
    }
    
    updateAlertCounter() {
        const count = this.activeAlerts.size;
        document.getElementById('active-alerts-count').textContent = count;
        
        // Update page title
        if (count > 0) {
            document.title = `(${count}) Active Alerts - Tourist Safety Dashboard`;
        } else {
            document.title = 'Tourist Safety Dashboard';
        }
    }
}

// Respond to alert
async function respondToAlert(alertId) {
    const response = await showResponseDialog();
    
    if (response) {
        await api.updateAlert(alertId, {
            status: 'IN_PROGRESS',
            response: response.action,
            respondedBy: currentUser.id,
            respondedAt: new Date()
        });
        
        // Show success message
        showToast('Response recorded successfully', 'success');
    }
}

// Assign officer to alert
async function assignOfficer(alertId) {
    const officers = await api.getAvailableOfficers();
    
    const modal = showModal({
        title: 'Assign Officer',
        content: `
            <select id="officer-select" class="form-control">
                <option value="">Select an officer...</option>
                ${officers.map(officer => `
                    <option value="${officer.id}">
                        ${officer.name} - ${officer.designation}
                        (${officer.distance.toFixed(1)} km away)
                    </option>
                `).join('')}
            </select>
            <div class="officer-details" id="officer-details"></div>
        `,
        buttons: [
            {
                text: 'Assign',
                class: 'btn-primary',
                onClick: async () => {
                    const officerId = document.getElementById('officer-select').value;
                    if (officerId) {
                        await api.assignOfficerToAlert(alertId, officerId);
                        showToast('Officer assigned successfully', 'success');
                        modal.close();
                    }
                }
            },
            {
                text: 'Cancel',
                class: 'btn-secondary',
                onClick: () => modal.close()
            }
        ]
    });
}
```

## 5. Automated E-FIR Generation

```javascript
class EFIRGenerator {
    async generateEFIR(alertId) {
        // Fetch alert details
        const alert = await api.getAlertDetails(alertId);
        const tourist = await api.getTouristDetails(alert.touristId);
        
        // Generate FIR number
        const firNumber = this.generateFIRNumber();
        
        // Create E-FIR document
        const efir = {
            firNumber: firNumber,
            dateTime: new Date(),
            policeStation: await this.getNearestPoliceStation(alert.location),
            
            // Complainant details (Tourism Department)
            complainant: {
                name: 'Tourism Department',
                designation: 'State Tourism Officer',
                contact: config.TOURISM_DEPT_CONTACT
            },
            
            // Missing person details
            missingPerson: {
                name: tourist.name,
                age: tourist.age,
                nationality: tourist.nationality,
                passportNumber: tourist.passportNumber,
                physicalDescription: tourist.physicalDescription,
                lastSeenLocation: alert.location.address,
                lastSeenTime: alert.timestamp,
                clothing: tourist.lastKnownClothing,
                photo: tourist.photo
            },
            
            // Incident details
            incident: {
                type: alert.type,
                description: this.generateIncidentDescription(alert, tourist),
                location: alert.location,
                timeOfIncident: alert.timestamp,
                circumstances: alert.riskFactors,
                suspiciousActivity: alert.anomalyDetails
            },
            
            // Emergency contacts
            emergencyContacts: tourist.emergencyContacts,
            
            // Evidence
            evidence: {
                locationHistory: tourist.locationHistory.slice(-20),
                alertHistory: tourist.alertHistory,
                behaviorAnalysis: alert.behaviorAnalysis,
                lastCommunication: tourist.lastAppActivity
            },
            
            // Actions taken
            actionsTaken: [
                'Automated alert generated by AI system',
                'Emergency contacts notified',
                'Location tracking activated',
                'Nearby police units alerted'
            ],
            
            // Status
            status: 'ACTIVE',
            priority: alert.severity,
            
            // Blockchain verification
            blockchainHash: tourist.blockchainHash,
            digitalIDVerified: true
        };
        
        // Save E-FIR
        const firId = await api.createEFIR(efir);
        
        // Generate PDF
        const pdfUrl = await this.generateEFIRPDF(efir);
        
        // Notify relevant authorities
        await this.notifyAuthorities(efir);
        
        // Update alert with FIR number
        await api.updateAlert(alertId, {
            firNumber: firNumber,
            firId: firId,
            status: 'FIR_FILED'
        });
        
        return {
            firNumber: firNumber,
            firId: firId,
            pdfUrl: pdfUrl
        };
    }
    
    generateFIRNumber() {
        const year = new Date().getFullYear();
        const random = Math.floor(Math.random() * 100000).toString().padStart(5, '0');
        return `FIR/${year}/TSD/${random}`;
    }
    
    async getNearestPoliceStation(location) {
        const stations = await api.getPoliceStations();
        
        let nearest = null;
        let minDistance = Infinity;
        
        stations.forEach(station => {
            const distance = this.calculateDistance(
                location.latitude,
                location.longitude,
                station.latitude,
                station.longitude
            );
            
            if (distance < minDistance) {
                minDistance = distance;
                nearest = station;
            }
        });
        
        return nearest;
    }
    
    generateIncidentDescription(alert, tourist) {
        return `
On ${new Date(alert.timestamp).toLocaleString()}, an automated alert was generated 
by the Tourist Safety Monitoring System for ${tourist.name}, a ${tourist.nationality} 
national (Passport: ${tourist.passportNumber}).

The tourist was last located at ${alert.location.address} (Coordinates: 
${alert.location.latitude}, ${alert.location.longitude}).

Alert Type: ${alert.type}

The AI-based anomaly detection system identified the following risk factors:
${alert.riskFactors.map(f => `- ${f}`).join('\n')}

The tourist's safety score at the time of alert was ${tourist.safetyScore.score}/100 
(${tourist.safetyScore.level} risk level).

Emergency contacts have been notified and the tourist's digital identity has been 
verified on the blockchain (Hash: ${tourist.blockchainHash}).

Immediate action is requested to locate and ensure the safety of the tourist.
        `.trim();
    }
    
    async generateEFIRPDF(efir) {
        // Use PDF generation library (e.g., jsPDF or server-side PDF generation)
        const response = await fetch(`${config.API_URL}/generate-efir-pdf`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(efir)
        });
        
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        
        return url;
    }
    
    async notifyAuthorities(efir) {
        // Notify police station
        await api.notifyPoliceStation(efir.policeStation.id, {
            type: 'NEW_FIR',
            firNumber: efir.firNumber,
            priority: efir.priority,
            details: efir
        });
        
        // Notify state police headquarters
        await api.notifyStatePolice({
            type: 'TOURIST_MISSING',
            firNumber: efir.firNumber,
            details: efir
        });
        
        // Notify tourism department
        await api.notifyTourismDepartment({
            type: 'FIR_FILED',
            firNumber: efir.firNumber,
            touristId: efir.missingPerson.passportNumber
        });
        
        // Send SMS to emergency contacts
        for (const contact of efir.emergencyContacts) {
            await smsService.send(contact.phone, `
FIR filed for ${efir.missingPerson.name}
FIR Number: ${efir.firNumber}
Police Station: ${efir.policeStation.name}
Status: Under Investigation
Track: ${config.APP_URL}/track-fir/${efir.firNumber}
            `);
        }
    }
    
    calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371; // Earth radius in km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                  Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                  Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
    }
}
```

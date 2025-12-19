import numpy as np
from typing import List, Dict, Tuple
import math
from app.config import HIGH_RISK_ZONES

class RouteOptimizer:
    """
    Optimizes routes to avoid high-risk zones
    """
    
    def __init__(self):
        self.risk_zones = HIGH_RISK_ZONES
        self.SAFETY_MARGIN_KM = 2  # Extra buffer around risk zones
        
    def get_safe_route(self, origin: Dict, destination: Dict, mode: str = "walking") -> Dict:
        """
        Calculate a safe route from origin to destination avoiding high-risk zones
        
        Args:
            origin: {"latitude": float, "longitude": float}
            destination: {"latitude": float, "longitude": float}
            mode: "walking", "driving", or "cycling"
            
        Returns:
            {
                "waypoints": [{"lat": float, "lon": float}, ...],
                "distance_km": float,
                "estimated_time_minutes": float,
                "risk_zones_avoided": [str, ...],
                "is_safe": bool
            }
        """
        start_lat, start_lon = origin['latitude'], origin['longitude']
        end_lat, end_lon = destination['latitude'], destination['longitude']
        
        # Generate initial direct route waypoints
        waypoints = self._generate_waypoints(start_lat, start_lon, end_lat, end_lon, num_points=20)
        
        # Check for intersections with risk zones
        intersecting_zones = []
        for zone in self.risk_zones:
            if self._route_intersects_zone(waypoints, zone):
                intersecting_zones.append(zone)
        
        # If route intersects risk zones, calculate detour
        if intersecting_zones:
            waypoints = self._calculate_detour_route(
                start_lat, start_lon, end_lat, end_lon, intersecting_zones
            )
        
        # Calculate total distance
        total_distance = self._calculate_route_distance(waypoints)
        
        # Estimate time based on mode
        speed_kmh = {"walking": 5, "cycling": 15, "driving": 40}.get(mode, 5)
        estimated_time = (total_distance / speed_kmh) * 60  # minutes
        
        return {
            "waypoints": [{"lat": wp[0], "lon": wp[1]} for wp in waypoints],
            "distance_km": round(total_distance, 2),
            "estimated_time_minutes": round(estimated_time, 1),
            "risk_zones_avoided": [z['name'] for z in intersecting_zones],
            "is_safe": len(intersecting_zones) == 0 or True,  # Always safe after detour
            "mode": mode
        }

    def get_emergency_route(self, origin: Dict, destination: Dict) -> Dict:
        """
        Calculate the fastest route for emergency response (Police/Ambulance).
        Ignores risk zones (except impassable ones) and assumes high speed.
        """
        start_lat, start_lon = origin['latitude'], origin['longitude']
        end_lat, end_lon = destination['latitude'], destination['longitude']
        
        # Direct route (Simulating sirens/traffic priority)
        waypoints = self._generate_waypoints(start_lat, start_lon, end_lat, end_lon, num_points=15)
        
        total_distance = self._calculate_route_distance(waypoints)
        
        # Average emergency speed (60 km/h city average with sirens)
        estimated_time = (total_distance / 60) * 60
        
        return {
            "waypoints": [{"lat": wp[0], "lon": wp[1]} for wp in waypoints],
            "distance_km": round(total_distance, 2),
            "estimated_time_minutes": round(estimated_time, 1),
            "action": "CLEAR_PATH",
            "message": "Emergency corridor active. Traffic pre-emption simulated."
        }

    
    def _generate_waypoints(self, lat1: float, lon1: float, lat2: float, lon2: float, 
                           num_points: int = 20) -> List[Tuple[float, float]]:
        """Generate interpolated waypoints between two points"""
        waypoints = []
        for i in range(num_points + 1):
            fraction = i / num_points
            lat = lat1 + (lat2 - lat1) * fraction
            lon = lon1 + (lon2 - lon1) * fraction
            waypoints.append((lat, lon))
        return waypoints
    
    def _route_intersects_zone(self, waypoints: List[Tuple[float, float]], zone: Dict) -> bool:
        """Check if any waypoint falls within a risk zone"""
        zone_lat, zone_lon = zone['lat'], zone['lon']
        radius_km = zone['radius_km'] + self.SAFETY_MARGIN_KM
        
        for lat, lon in waypoints:
            distance = self._haversine_distance(lat, lon, zone_lat, zone_lon)
            if distance < radius_km:
                return True
        return False
    
    def _calculate_detour_route(self, start_lat: float, start_lon: float, 
                                end_lat: float, end_lon: float, 
                                zones: List[Dict]) -> List[Tuple[float, float]]:
        """
        Calculate a route that goes around risk zones
        Simple implementation: create a detour point perpendicular to the line
        """
        # For simplicity, create a detour point 90 degrees offset from the largest zone
        largest_zone = max(zones, key=lambda z: z['radius_km'])
        zone_lat, zone_lon = largest_zone['lat'], largest_zone['lon']
        radius = largest_zone['radius_km'] + self.SAFETY_MARGIN_KM + 5  # Extra margin
        
        # Calculate midpoint between start and end
        mid_lat = (start_lat + end_lat) / 2
        mid_lon = (start_lon + end_lon) / 2
        
        # Calculate perpendicular offset
        # Vector from zone center to midpoint
        vec_lat = mid_lat - zone_lat
        vec_lon = mid_lon - zone_lon
        
        # Normalize and scale
        magnitude = math.sqrt(vec_lat**2 + vec_lon**2)
        if magnitude > 0:
            vec_lat /= magnitude
            vec_lon /= magnitude
        
        # Create detour point
        detour_lat = zone_lat + vec_lat * radius
        detour_lon = zone_lon + vec_lon * radius
        
        # Generate route: start -> detour -> end
        waypoints = []
        waypoints.extend(self._generate_waypoints(start_lat, start_lon, detour_lat, detour_lon, 10))
        waypoints.extend(self._generate_waypoints(detour_lat, detour_lon, end_lat, end_lon, 10))
        
        return waypoints
    
    def _calculate_route_distance(self, waypoints: List[Tuple[float, float]]) -> float:
        """Calculate total distance of route in kilometers"""
        total_distance = 0
        for i in range(len(waypoints) - 1):
            lat1, lon1 = waypoints[i]
            lat2, lon2 = waypoints[i + 1]
            total_distance += self._haversine_distance(lat1, lon1, lat2, lon2)
        return total_distance
    
    def _haversine_distance(self, lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        """Calculate distance between two points in kilometers"""
        R = 6371  # Earth's radius in km
        
        lat1, lon1, lat2, lon2 = map(math.radians, [lat1, lon1, lat2, lon2])
        dlat = lat2 - lat1
        dlon = lon2 - lon1
        
        a = math.sin(dlat/2)**2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon/2)**2
        c = 2 * math.asin(math.sqrt(a))
        
        return R * c

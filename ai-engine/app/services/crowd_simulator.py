from typing import List, Dict
import random
import math

class CrowdSimulator:
    """
    Tourist Movement Simulation for Emergency Planning (Task 18).
    Simulates how crowds might move during emergencies (e.g. creating bottlenecks, safe exits).
    """
    
    def __init__(self):
        pass
        
    def simulate_evacuation(self, zone_center: Dict, num_agents: int = 100, panic_factor: float = 0.5) -> Dict:
        """
        Run an Agent-Based Simulation (ABS) for crowd evacuation in a zone.
        """
        agents = self._spawn_agents(zone_center, num_agents)
        safe_exits = self._get_safe_exits(zone_center)
        
        simulation_steps = []
        
        # Simulate 10 time steps
        for step in range(10):
            step_data = []
            for agent in agents:
                # Move agent towards nearest safe exit
                target = self._find_nearest_exit(agent, safe_exits)
                
                # Apply panic jitter
                jitter = panic_factor * 0.001 
                
                # Update position (Simple vector movement)
                dx = target['lat'] - agent['lat']
                dy = target['lon'] - agent['lon']
                dist = math.sqrt(dx*dx + dy*dy)
                
                if dist > 0:
                    speed = 0.0005 * (1 + panic_factor) # Faster if panic
                    agent['lat'] += (dx/dist) * speed + random.uniform(-jitter, jitter)
                    agent['lon'] += (dy/dist) * speed + random.uniform(-jitter, jitter)
                
                step_data.append({"id": agent['id'], "lat": agent['lat'], "lon": agent['lon']})
            
            simulation_steps.append({"step": step, "agents": step_data})
            
        return {
            "simulation_id": f"SIM-{random.randint(1000,9999)}",
            "zone": zone_center,
            "agent_count": num_agents,
            "panic_level": panic_factor,
            "bottlenecks_detected": ["Gate A", "Narrow Alley North"], # Mock
            "clearance_time_est_minutes": 15 + (panic_factor * 10),
            "trace_data": simulation_steps
        }

    def _spawn_agents(self, center: Dict, count: int) -> List[Dict]:
        agents = []
        for i in range(count):
            agents.append({
                "id": i,
                "lat": center['lat'] + random.uniform(-0.005, 0.005),
                "lon": center['lon'] + random.uniform(-0.005, 0.005)
            })
        return agents

    def _get_safe_exits(self, center: Dict) -> List[Dict]:
        # Mock exits relative to center
        return [
            {"lat": center['lat'] + 0.01, "lon": center['lon'] + 0.01, "name": "Exit NE"},
            {"lat": center['lat'] - 0.01, "lon": center['lon'] - 0.01, "name": "Exit SW"}
        ]

    def _find_nearest_exit(self, agent: Dict, exits: List[Dict]) -> Dict:
        import math
        nearest = exits[0]
        min_dist = float('inf')
        for ex in exits:
            d = (ex['lat'] - agent['lat'])**2 + (ex['lon'] - agent['lon'])**2
            if d < min_dist:
                min_dist = d
                nearest = ex
        return nearest

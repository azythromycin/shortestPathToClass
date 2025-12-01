from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Optional
import heapq
from enum import Enum

app = FastAPI(title="ASU Shortest Path API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class Campus(str, Enum):
    TEMPE = "tempe"
    POLY = "poly"
    WEST = "west"
    DOWNTOWN = "downtown"


class LocationRequest(BaseModel):
    campus: Campus
    from_location: str
    to_location: str


class PathResponse(BaseModel):
    path: List[str]
    distance: float
    steps: int
    algorithm: str


class GraphNode(BaseModel):
    id: str
    name: str
    lat: float
    lng: float
    building_type: str


class CampusGraph:
    def __init__(self):
        self.nodes: Dict[str, GraphNode] = {}
        self.edges: Dict[str, List[tuple]] = {}  # {node_id: [(neighbor_id, weight), ...]}
    
    def add_node(self, node: GraphNode):
        self.nodes[node.id] = node
        if node.id not in self.edges:
            self.edges[node.id] = []
    
    def add_edge(self, from_id: str, to_id: str, weight: float):
        if from_id in self.edges:
            self.edges[from_id].append((to_id, weight))
        if to_id in self.edges:
            self.edges[to_id].append((from_id, weight))
    
    def dijkstra(self, start_id: str, end_id: str) -> tuple:
        """
        Dijkstra's algorithm implementation with path reconstruction.
        Returns: (shortest_distance, path_list, steps_taken)
        """
        if start_id not in self.nodes or end_id not in self.nodes:
            return None, [], 0
        
        # Priority queue: (distance, node_id)
        pq = [(0, start_id)]
        distances = {start_id: 0}
        previous = {}
        visited = set()
        steps = 0
        
        while pq:
            current_dist, current_id = heapq.heappop(pq)
            
            if current_id in visited:
                continue
            
            visited.add(current_id)
            steps += 1
            
            if current_id == end_id:
                # Reconstruct path
                path = []
                node = end_id
                while node is not None:
                    path.append(node)
                    node = previous.get(node)
                path.reverse()
                return distances[end_id], path, steps
            
            for neighbor_id, weight in self.edges.get(current_id, []):
                if neighbor_id in visited:
                    continue
                
                new_dist = current_dist + weight
                
                if neighbor_id not in distances or new_dist < distances[neighbor_id]:
                    distances[neighbor_id] = new_dist
                    previous[neighbor_id] = current_id
                    heapq.heappush(pq, (new_dist, neighbor_id))
        
        return None, [], steps


# Initialize campus graphs
campus_graphs: Dict[Campus, CampusGraph] = {}


def initialize_campus_graphs():
    """Initialize graph data for all ASU campuses with November 2025 buildings"""
    
    # TEMPE CAMPUS
    tempe = CampusGraph()
    
    # Major buildings and locations (November 2025 - Updated)
    tempe_locations = [
        GraphNode(id="tempe_union", name="Student Union", lat=33.4205, lng=-111.9334, building_type="union"),
        GraphNode(id="tempe_gammage", name="Gammage Auditorium", lat=33.4244, lng=-111.9339, building_type="theater"),
        GraphNode(id="tempe_old_main", name="Old Main", lat=33.4194, lng=-111.9375, building_type="academic"),
        GraphNode(id="tempe_engineering", name="Engineering Center", lat=33.4181, lng=-111.9328, building_type="academic"),
        GraphNode(id="tempe_business", name="W.P. Carey School", lat=33.4214, lng=-111.9303, building_type="academic"),
        GraphNode(id="tempe_library", name="Hayden Library", lat=33.4200, lng=-111.9350, building_type="library"),
        GraphNode(id="tempe_sun_devil", name="Sun Devil Stadium", lat=33.4275, lng=-111.9331, building_type="stadium"),
        GraphNode(id="tempe_parking_lot59", name="Lot 59 Parking", lat=33.4280, lng=-111.9300, building_type="parking"),
        GraphNode(id="tempe_parking_lot3", name="Lot 3 Parking", lat=33.4160, lng=-111.9380, building_type="parking"),
        GraphNode(id="tempe_parking_lot20", name="Lot 20 Parking", lat=33.4220, lng=-111.9270, building_type="parking"),
        GraphNode(id="tempe_parking_lot59e", name="Lot 59E Parking", lat=33.4290, lng=-111.9310, building_type="parking"),
        GraphNode(id="tempe_istb4", name="ISTB 4", lat=33.4175, lng=-111.9310, building_type="academic"),
        GraphNode(id="tempe_istb5", name="ISTB 5", lat=33.4170, lng=-111.9300, building_type="academic"),
        GraphNode(id="tempe_istb6", name="ISTB 6", lat=33.4165, lng=-111.9290, building_type="academic"),
        GraphNode(id="tempe_istb7", name="ISTB 7", lat=33.4160, lng=-111.9280, building_type="academic"),
        GraphNode(id="tempe_istb8", name="ISTB 8", lat=33.4155, lng=-111.9270, building_type="academic"),
        GraphNode(id="tempe_noble", name="Noble Library", lat=33.4210, lng=-111.9320, building_type="library"),
        GraphNode(id="tempe_psychology", name="Psychology Building", lat=33.4190, lng=-111.9340, building_type="academic"),
        GraphNode(id="tempe_lsc", name="Life Sciences Center", lat=33.4185, lng=-111.9335, building_type="academic"),
        GraphNode(id="tempe_art", name="Art Building", lat=33.4205, lng=-111.9360, building_type="academic"),
        GraphNode(id="tempe_music", name="Music Building", lat=33.4215, lng=-111.9365, building_type="academic"),
        GraphNode(id="tempe_wrigley", name="Wrigley Hall", lat=33.4198, lng=-111.9362, building_type="academic"),
        GraphNode(id="tempe_cady", name="Cady Hall", lat=33.4202, lng=-111.9355, building_type="academic"),
        GraphNode(id="tempe_palmer", name="Palmer House", lat=33.4210, lng=-111.9370, building_type="academic"),
        GraphNode(id="tempe_math", name="Mathematical Sciences", lat=33.4188, lng=-111.9325, building_type="academic"),
        GraphNode(id="tempe_chemistry", name="Chemistry Building", lat=33.4192, lng=-111.9330, building_type="academic"),
        GraphNode(id="tempe_physics", name="Physical Sciences", lat=33.4186, lng=-111.9320, building_type="academic"),
        GraphNode(id="tempe_walton", name="Walton Center", lat=33.4218, lng=-111.9295, building_type="academic"),
        GraphNode(id="tempe_mccord", name="McCord Hall", lat=33.4208, lng=-111.9315, building_type="academic"),
        GraphNode(id="tempe_armstrong", name="Armstrong Hall", lat=33.4212, lng=-111.9345, building_type="academic"),
        GraphNode(id="tempe_health", name="Health Services", lat=33.4225, lng=-111.9325, building_type="health"),
        GraphNode(id="tempe_rec", name="Student Recreation Center", lat=33.4230, lng=-111.9310, building_type="recreation"),
        GraphNode(id="tempe_manzanita", name="Manzanita Hall", lat=33.4240, lng=-111.9305, building_type="residence"),
        GraphNode(id="tempe_palo_verde", name="Palo Verde Main", lat=33.4250, lng=-111.9300, building_type="residence"),
    ]
    
    for loc in tempe_locations:
        tempe.add_node(loc)
    
    # Connect buildings (weight = approximate walking distance in meters)
    # Creating a more connected graph for better pathfinding
    tempe_connections = [
        # Union hub connections
        ("tempe_union", "tempe_gammage", 400),
        ("tempe_union", "tempe_old_main", 300),
        ("tempe_union", "tempe_library", 200),
        ("tempe_union", "tempe_business", 350),
        ("tempe_union", "tempe_art", 250),
        ("tempe_union", "tempe_armstrong", 180),
        ("tempe_union", "tempe_wrigley", 220),
        # Old Main area
        ("tempe_old_main", "tempe_engineering", 250),
        ("tempe_old_main", "tempe_psychology", 200),
        ("tempe_old_main", "tempe_wrigley", 150),
        ("tempe_old_main", "tempe_cady", 120),
        ("tempe_old_main", "tempe_parking_lot3", 400),
        # Engineering/ISTB cluster
        ("tempe_engineering", "tempe_istb4", 150),
        ("tempe_engineering", "tempe_math", 180),
        ("tempe_engineering", "tempe_chemistry", 200),
        ("tempe_istb4", "tempe_istb5", 100),
        ("tempe_istb5", "tempe_istb6", 100),
        ("tempe_istb6", "tempe_istb7", 100),
        ("tempe_istb7", "tempe_istb8", 100),
        ("tempe_istb4", "tempe_physics", 120),
        # Library area
        ("tempe_library", "tempe_noble", 180),
        ("tempe_library", "tempe_psychology", 150),
        ("tempe_library", "tempe_cady", 140),
        ("tempe_library", "tempe_palmer", 160),
        # Science buildings
        ("tempe_psychology", "tempe_lsc", 120),
        ("tempe_psychology", "tempe_chemistry", 180),
        ("tempe_chemistry", "tempe_physics", 150),
        ("tempe_math", "tempe_physics", 130),
        # Business school area
        ("tempe_business", "tempe_parking_lot20", 200),
        ("tempe_business", "tempe_walton", 100),
        ("tempe_business", "tempe_mccord", 150),
        ("tempe_walton", "tempe_mccord", 120),
        # Arts area
        ("tempe_art", "tempe_music", 100),
        ("tempe_art", "tempe_palmer", 140),
        ("tempe_music", "tempe_armstrong", 160),
        # Stadium area
        ("tempe_gammage", "tempe_sun_devil", 500),
        ("tempe_sun_devil", "tempe_parking_lot59", 300),
        ("tempe_sun_devil", "tempe_parking_lot59e", 350),
        ("tempe_gammage", "tempe_rec", 450),
        # Recreation and health
        ("tempe_rec", "tempe_health", 200),
        ("tempe_rec", "tempe_parking_lot59", 250),
        ("tempe_health", "tempe_manzanita", 300),
        # Residence halls
        ("tempe_manzanita", "tempe_palo_verde", 200),
        ("tempe_palo_verde", "tempe_parking_lot59e", 400),
        # Cross-campus connections
        ("tempe_noble", "tempe_mccord", 200),
        ("tempe_armstrong", "tempe_wrigley", 180),
    ]
    
    for from_id, to_id, weight in tempe_connections:
        tempe.add_edge(from_id, to_id, weight)
    
    campus_graphs[Campus.TEMPE] = tempe
    
    # POLYTECHNIC CAMPUS
    poly = CampusGraph()
    
    poly_locations = [
        GraphNode(id="poly_union", name="Student Union", lat=33.3047, lng=-111.6793, building_type="union"),
        GraphNode(id="poly_engineering", name="Engineering Building", lat=33.3050, lng=-111.6800, building_type="academic"),
        GraphNode(id="poly_technology", name="Technology Center", lat=33.3040, lng=-111.6785, building_type="academic"),
        GraphNode(id="poly_library", name="Library", lat=33.3055, lng=-111.6795, building_type="library"),
        GraphNode(id="poly_aviation", name="Aviation Building", lat=33.3060, lng=-111.6810, building_type="academic"),
        GraphNode(id="poly_parking_lot1", name="Lot 1 Parking", lat=33.3030, lng=-111.6770, building_type="parking"),
        GraphNode(id="poly_parking_lot2", name="Lot 2 Parking", lat=33.3070, lng=-111.6820, building_type="parking"),
        GraphNode(id="poly_residence", name="Residence Hall", lat=33.3045, lng=-111.6805, building_type="residence"),
        GraphNode(id="poly_innovation", name="Innovation Hub", lat=33.3035, lng=-111.6780, building_type="academic"),
        GraphNode(id="poly_simulator", name="Flight Simulator Lab", lat=33.3065, lng=-111.6815, building_type="academic"),
        GraphNode(id="poly_robotics", name="Robotics Lab", lat=33.3042, lng=-111.6790, building_type="academic"),
        GraphNode(id="poly_manufacturing", name="Manufacturing Lab", lat=33.3038, lng=-111.6782, building_type="academic"),
        GraphNode(id="poly_health", name="Health Services", lat=33.3052, lng=-111.6802, building_type="health"),
        GraphNode(id="poly_parking_lot3", name="Lot 3 Parking", lat=33.3025, lng=-111.6765, building_type="parking"),
    ]
    
    for loc in poly_locations:
        poly.add_node(loc)
    
    poly_connections = [
        ("poly_union", "poly_engineering", 200),
        ("poly_union", "poly_library", 150),
        ("poly_union", "poly_technology", 180),
        ("poly_union", "poly_robotics", 120),
        ("poly_union", "poly_health", 100),
        ("poly_engineering", "poly_aviation", 250),
        ("poly_engineering", "poly_robotics", 140),
        ("poly_aviation", "poly_simulator", 80),
        ("poly_technology", "poly_innovation", 120),
        ("poly_technology", "poly_manufacturing", 100),
        ("poly_innovation", "poly_manufacturing", 90),
        ("poly_union", "poly_residence", 300),
        ("poly_union", "poly_parking_lot1", 400),
        ("poly_parking_lot1", "poly_parking_lot3", 200),
        ("poly_aviation", "poly_parking_lot2", 350),
        ("poly_library", "poly_health", 150),
        ("poly_residence", "poly_parking_lot2", 400),
    ]
    
    for from_id, to_id, weight in poly_connections:
        poly.add_edge(from_id, to_id, weight)
    
    campus_graphs[Campus.POLY] = poly
    
    # WEST CAMPUS
    west = CampusGraph()
    
    west_locations = [
        GraphNode(id="west_union", name="Student Union", lat=33.6089, lng=-112.1597, building_type="union"),
        GraphNode(id="west_education", name="Education Building", lat=33.6095, lng=-112.1600, building_type="academic"),
        GraphNode(id="west_nursing", name="Nursing Building", lat=33.6085, lng=-112.1595, building_type="academic"),
        GraphNode(id="west_library", name="Library", lat=33.6090, lng=-112.1605, building_type="library"),
        GraphNode(id="west_business", name="Business Building", lat=33.6080, lng=-112.1590, building_type="academic"),
        GraphNode(id="west_parking_main", name="Main Parking", lat=33.6075, lng=-112.1585, building_type="parking"),
        GraphNode(id="west_residence", name="Residence Hall", lat=33.6100, lng=-112.1610, building_type="residence"),
        GraphNode(id="west_health", name="Health Sciences", lat=33.6082, lng=-112.1592, building_type="academic"),
        GraphNode(id="west_clinical", name="Clinical Simulation", lat=33.6087, lng=-112.1597, building_type="academic"),
        GraphNode(id="west_wellness", name="Wellness Center", lat=33.6092, lng=-112.1602, building_type="recreation"),
        GraphNode(id="west_parking_north", name="North Parking", lat=33.6105, lng=-112.1615, building_type="parking"),
        GraphNode(id="west_innovation", name="Innovation Center", lat=33.6078, lng=-112.1588, building_type="academic"),
    ]
    
    for loc in west_locations:
        west.add_node(loc)
    
    west_connections = [
        ("west_union", "west_education", 150),
        ("west_union", "west_nursing", 120),
        ("west_union", "west_library", 100),
        ("west_union", "west_business", 180),
        ("west_union", "west_wellness", 110),
        ("west_education", "west_residence", 200),
        ("west_education", "west_parking_north", 250),
        ("west_nursing", "west_health", 100),
        ("west_nursing", "west_clinical", 90),
        ("west_health", "west_clinical", 80),
        ("west_business", "west_innovation", 120),
        ("west_union", "west_parking_main", 250),
        ("west_parking_main", "west_innovation", 150),
        ("west_library", "west_wellness", 130),
        ("west_residence", "west_parking_north", 180),
    ]
    
    for from_id, to_id, weight in west_connections:
        west.add_edge(from_id, to_id, weight)
    
    campus_graphs[Campus.WEST] = west
    
    # DOWNTOWN CAMPUS
    downtown = CampusGraph()
    
    downtown_locations = [
        GraphNode(id="downtown_union", name="Student Union", lat=33.4484, lng=-112.0740, building_type="union"),
        GraphNode(id="downtown_journalism", name="Cronkite School", lat=33.4490, lng=-112.0745, building_type="academic"),
        GraphNode(id="downtown_nursing", name="Nursing Building", lat=33.4480, lng=-112.0735, building_type="academic"),
        GraphNode(id="downtown_library", name="Library", lat=33.4485, lng=-112.0742, building_type="library"),
        GraphNode(id="downtown_residence", name="Taylor Place", lat=33.4495, lng=-112.0750, building_type="residence"),
        GraphNode(id="downtown_parking_1", name="Parking Garage 1", lat=33.4475, lng=-112.0730, building_type="parking"),
        GraphNode(id="downtown_parking_2", name="Parking Garage 2", lat=33.4500, lng=-112.0755, building_type="parking"),
        GraphNode(id="downtown_health", name="Health Sciences", lat=33.4482, lng=-112.0738, building_type="academic"),
        GraphNode(id="downtown_law", name="Sandra Day O'Connor Law", lat=33.4492, lng=-112.0747, building_type="academic"),
        GraphNode(id="downtown_public", name="Public Service", lat=33.4487, lng=-112.0743, building_type="academic"),
        GraphNode(id="downtown_media", name="Media Innovation Lab", lat=33.4493, lng=-112.0748, building_type="academic"),
        GraphNode(id="downtown_wellness", name="Wellness Center", lat=33.4483, lng=-112.0739, building_type="recreation"),
        GraphNode(id="downtown_parking_3", name="Parking Garage 3", lat=33.4470, lng=-112.0725, building_type="parking"),
    ]
    
    for loc in downtown_locations:
        downtown.add_node(loc)
    
    downtown_connections = [
        ("downtown_union", "downtown_journalism", 100),
        ("downtown_union", "downtown_nursing", 120),
        ("downtown_union", "downtown_library", 80),
        ("downtown_union", "downtown_wellness", 90),
        ("downtown_journalism", "downtown_residence", 150),
        ("downtown_journalism", "downtown_law", 120),
        ("downtown_journalism", "downtown_media", 80),
        ("downtown_law", "downtown_public", 100),
        ("downtown_law", "downtown_residence", 130),
        ("downtown_nursing", "downtown_health", 90),
        ("downtown_nursing", "downtown_wellness", 100),
        ("downtown_health", "downtown_wellness", 85),
        ("downtown_union", "downtown_parking_1", 200),
        ("downtown_parking_1", "downtown_parking_3", 150),
        ("downtown_residence", "downtown_parking_2", 180),
        ("downtown_public", "downtown_media", 110),
        ("downtown_library", "downtown_public", 120),
    ]
    
    for from_id, to_id, weight in downtown_connections:
        downtown.add_edge(from_id, to_id, weight)
    
    campus_graphs[Campus.DOWNTOWN] = downtown


@app.on_event("startup")
async def startup_event():
    initialize_campus_graphs()


@app.get("/")
async def root():
    return {"message": "ASU Shortest Path API"}


@app.get("/api/campuses/{campus}/locations")
async def get_locations(campus: Campus):
    """Get all locations for a campus"""
    graph = campus_graphs.get(campus)
    if not graph:
        raise HTTPException(status_code=404, detail="Campus not found")
    
    locations = [
        {
            "id": node.id,
            "name": node.name,
            "lat": node.lat,
            "lng": node.lng,
            "building_type": node.building_type
        }
        for node in graph.nodes.values()
    ]
    return {"locations": locations}


@app.post("/api/path", response_model=PathResponse)
async def find_path(request: LocationRequest):
    """Find shortest path using Dijkstra's algorithm"""
    graph = campus_graphs.get(request.campus)
    if not graph:
        raise HTTPException(status_code=404, detail="Campus not found")
    
    # Find node IDs by name (case-insensitive partial match)
    from_id = None
    to_id = None
    
    for node_id, node in graph.nodes.items():
        if request.from_location.lower() in node.name.lower():
            from_id = node_id
        if request.to_location.lower() in node.name.lower():
            to_id = node_id
    
    if not from_id:
        raise HTTPException(status_code=404, detail=f"From location '{request.from_location}' not found")
    if not to_id:
        raise HTTPException(status_code=404, detail=f"To location '{request.to_location}' not found")
    
    distance, path, steps = graph.dijkstra(from_id, to_id)
    
    if distance is None:
        raise HTTPException(status_code=404, detail="No path found between locations")
    
    # Convert path IDs to location names
    path_names = [graph.nodes[node_id].name for node_id in path]
    
    return PathResponse(
        path=path_names,
        distance=distance,
        steps=steps,
        algorithm="Dijkstra"
    )


@app.get("/api/campuses/{campus}/graph")
async def get_graph_info(campus: Campus):
    """Get graph information (discrete math concepts)"""
    graph = campus_graphs.get(campus)
    if not graph:
        raise HTTPException(status_code=404, detail="Campus not found")
    
    # Build adjacency matrix representation
    node_list = list(graph.nodes.keys())
    adjacency_matrix = []
    
    for i, node1 in enumerate(node_list):
        row = []
        for j, node2 in enumerate(node_list):
            if i == j:
                row.append(0)
            else:
                # Check if there's an edge
                weight = None
                for neighbor_id, w in graph.edges.get(node1, []):
                    if neighbor_id == node2:
                        weight = w
                        break
                row.append(weight if weight is not None else float('inf'))
        adjacency_matrix.append(row)
    
    # Calculate graph properties (discrete math concepts)
    degrees = {node_id: len(graph.edges.get(node_id, [])) for node_id in node_list}
    max_degree = max(degrees.values()) if degrees else 0
    min_degree = min(degrees.values()) if degrees else 0
    avg_degree = sum(degrees.values()) / len(degrees) if degrees else 0
    
    # Check if graph is connected (simple BFS)
    def is_connected():
        if not node_list:
            return False
        visited = set()
        queue = [node_list[0]]
        visited.add(node_list[0])
        while queue:
            current = queue.pop(0)
            for neighbor_id, _ in graph.edges.get(current, []):
                if neighbor_id not in visited:
                    visited.add(neighbor_id)
                    queue.append(neighbor_id)
        return len(visited) == len(node_list)
    
    connected = is_connected()
    
    return {
        "nodes": len(graph.nodes),
        "edges": sum(len(edges) for edges in graph.edges.values()) // 2,  # Undirected graph
        "adjacency_matrix": adjacency_matrix,
        "node_ids": node_list,
        "graph_properties": {
            "is_connected": connected,
            "max_degree": max_degree,
            "min_degree": min_degree,
            "avg_degree": round(avg_degree, 2),
            "degree_sequence": sorted(degrees.values(), reverse=True),
            "graph_type": "Undirected Weighted Graph",
            "density": round((2 * sum(len(edges) for edges in graph.edges.values()) // 2) / (len(graph.nodes) * (len(graph.nodes) - 1)), 4) if len(graph.nodes) > 1 else 0
        }
    }


@app.get("/api/campuses/{campus}/algorithm-steps")
async def get_algorithm_steps(campus: Campus, from_location: str, to_location: str):
    """Get step-by-step Dijkstra algorithm execution (discrete math visualization)"""
    graph = campus_graphs.get(campus)
    if not graph:
        raise HTTPException(status_code=404, detail="Campus not found")
    
    # Find node IDs
    from_id = None
    to_id = None
    
    for node_id, node in graph.nodes.items():
        if from_location.lower() in node.name.lower():
            from_id = node_id
        if to_location.lower() in node.name.lower():
            to_id = node_id
    
    if not from_id or not to_id:
        raise HTTPException(status_code=404, detail="Location not found")
    
    # Step-by-step Dijkstra execution
    steps = []
    pq = [(0, from_id)]
    distances = {from_id: 0}
    previous = {}
    visited = set()
    iteration = 0
    
    while pq:
        iteration += 1
        current_dist, current_id = heapq.heappop(pq)
        
        if current_id in visited:
            continue
        
        visited.add(current_id)
        
        step_info = {
            "iteration": iteration,
            "current_node": graph.nodes[current_id].name,
            "current_distance": current_dist,
            "visited_nodes": [graph.nodes[nid].name for nid in visited],
            "queue_size": len(pq),
            "distances": {graph.nodes[nid].name: dist for nid, dist in distances.items()}
        }
        steps.append(step_info)
        
        if current_id == to_id:
            # Reconstruct path
            path = []
            node = to_id
            while node is not None:
                path.append(graph.nodes[node].name)
                node = previous.get(node)
            path.reverse()
            step_info["path_found"] = True
            step_info["final_path"] = path
            step_info["final_distance"] = current_dist
            break
        
        for neighbor_id, weight in graph.edges.get(current_id, []):
            if neighbor_id in visited:
                continue
            
            new_dist = current_dist + weight
            
            if neighbor_id not in distances or new_dist < distances[neighbor_id]:
                distances[neighbor_id] = new_dist
                previous[neighbor_id] = current_id
                heapq.heappush(pq, (new_dist, neighbor_id))
                step_info["updated_neighbors"] = step_info.get("updated_neighbors", [])
                step_info["updated_neighbors"].append({
                    "node": graph.nodes[neighbor_id].name,
                    "new_distance": new_dist,
                    "edge_weight": weight
                })
    
    return {
        "algorithm": "Dijkstra's Algorithm",
        "steps": steps,
        "total_iterations": iteration,
        "concepts": [
            "Greedy Algorithm: Always selects the node with minimum distance",
            "Priority Queue: Maintains nodes in order of increasing distance",
            "Relaxation: Updates distances when shorter paths are found",
            "Path Reconstruction: Backtracks using previous pointers"
        ]
    }


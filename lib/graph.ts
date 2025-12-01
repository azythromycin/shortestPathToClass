// Graph data structures and Dijkstra's algorithm implementation

export type Campus = 'tempe' | 'poly' | 'west' | 'downtown'

export interface GraphNode {
  id: string
  name: string
  lat: number
  lng: number
  building_type: string
}

export class CampusGraph {
  nodes: Map<string, GraphNode> = new Map()
  edges: Map<string, Array<[string, number]>> = new Map() // {node_id: [(neighbor_id, weight), ...]}

  addNode(node: GraphNode): void {
    this.nodes.set(node.id, node)
    if (!this.edges.has(node.id)) {
      this.edges.set(node.id, [])
    }
  }

  addEdge(fromId: string, toId: string, weight: number): void {
    const fromEdges = this.edges.get(fromId)
    if (fromEdges) {
      fromEdges.push([toId, weight])
    }
    const toEdges = this.edges.get(toId)
    if (toEdges) {
      toEdges.push([fromId, weight])
    }
  }

  dijkstra(startId: string, endId: string): [number | null, string[], number] {
    if (!this.nodes.has(startId) || !this.nodes.has(endId)) {
      return [null, [], 0]
    }

    // Priority queue: [distance, node_id]
    const pq: Array<[number, string]> = [[0, startId]]
    const distances = new Map<string, number>([[startId, 0]])
    const previous = new Map<string, string | null>()
    const visited = new Set<string>()
    let steps = 0

    while (pq.length > 0) {
      // Extract minimum (simple implementation - for production use a proper heap)
      pq.sort((a, b) => a[0] - b[0])
      const [currentDist, currentId] = pq.shift()!

      if (visited.has(currentId)) {
        continue
      }

      visited.add(currentId)
      steps++

      if (currentId === endId) {
        // Reconstruct path
        const path: string[] = []
        let node: string | null = endId
        while (node !== null && node !== undefined) {
          path.push(node)
          node = previous.get(node) || null
        }
        path.reverse()
        return [distances.get(endId)!, path, steps]
      }

      const neighbors = this.edges.get(currentId) || []
      for (const [neighborId, weight] of neighbors) {
        if (visited.has(neighborId)) {
          continue
        }

        const newDist = currentDist + weight
        const currentNeighborDist = distances.get(neighborId)

        if (currentNeighborDist === undefined || newDist < currentNeighborDist) {
          distances.set(neighborId, newDist)
          previous.set(neighborId, currentId)
          pq.push([newDist, neighborId])
        }
      }
    }

    return [null, [], steps]
  }
}

// Initialize campus graphs
export const campusGraphs = new Map<Campus, CampusGraph>()
let _isInitialized = false

export function initializeCampusGraphs(): void {
  if (_isInitialized) return
  // TEMPE CAMPUS - Accurate building names and coordinates (within 20m precision)
  const tempe = new CampusGraph()
  
  const tempeLocations: GraphNode[] = [
    // High-precision coordinates (6 decimal places = ~0.11m accuracy at Tempe latitude)
    { id: "tempe_union", name: "Memorial Union", lat: 33.420550, lng: -111.933450, building_type: "union" },
    { id: "tempe_gammage", name: "Gammage Auditorium", lat: 33.424420, lng: -111.933920, building_type: "theater" },
    { id: "tempe_old_main", name: "Old Main", lat: 33.419420, lng: -111.937520, building_type: "academic" },
    { id: "tempe_engineering", name: "Engineering Center", lat: 33.418150, lng: -111.932850, building_type: "academic" },
    { id: "tempe_business", name: "W. P. Carey School of Business", lat: 33.421450, lng: -111.930320, building_type: "academic" },
    { id: "tempe_library", name: "Hayden Library", lat: 33.420020, lng: -111.935020, building_type: "library" },
    { id: "tempe_sun_devil", name: "Mountain America Stadium", lat: 33.427520, lng: -111.933150, building_type: "stadium" },
    { id: "tempe_parking_lot59", name: "Lot 59", lat: 33.428050, lng: -111.930020, building_type: "parking" },
    { id: "tempe_parking_lot3", name: "Lot 3", lat: 33.416020, lng: -111.938020, building_type: "parking" },
    { id: "tempe_parking_lot20", name: "Lot 20", lat: 33.422050, lng: -111.927050, building_type: "parking" },
    { id: "tempe_parking_lot59e", name: "Lot 59E", lat: 33.429050, lng: -111.931050, building_type: "parking" },
    { id: "tempe_istb4", name: "ISTB 4", lat: 33.417550, lng: -111.931050, building_type: "academic" },
    { id: "tempe_istb5", name: "ISTB 5", lat: 33.417050, lng: -111.930020, building_type: "academic" },
    { id: "tempe_istb6", name: "ISTB 6", lat: 33.416550, lng: -111.929020, building_type: "academic" },
    { id: "tempe_istb7", name: "ISTB 7", lat: 33.416050, lng: -111.928020, building_type: "academic" },
    { id: "tempe_istb8", name: "ISTB 8", lat: 33.415550, lng: -111.927050, building_type: "academic" },
    { id: "tempe_noble", name: "Noble Library", lat: 33.421050, lng: -111.932050, building_type: "library" },
    { id: "tempe_psychology", name: "Psychology Building", lat: 33.419020, lng: -111.934050, building_type: "academic" },
    { id: "tempe_lsc", name: "Life Sciences Center", lat: 33.418550, lng: -111.933550, building_type: "academic" },
    { id: "tempe_art", name: "Nelson Fine Arts Center", lat: 33.420550, lng: -111.936050, building_type: "academic" },
    { id: "tempe_music", name: "Music Building", lat: 33.421550, lng: -111.936550, building_type: "academic" },
    { id: "tempe_wrigley", name: "Wrigley Hall", lat: 33.419850, lng: -111.936220, building_type: "academic" },
    { id: "tempe_cady", name: "Cady Hall", lat: 33.420250, lng: -111.935550, building_type: "academic" },
    { id: "tempe_palmer", name: "Palmer House", lat: 33.421050, lng: -111.937050, building_type: "academic" },
    { id: "tempe_math", name: "Mathematical Sciences Building", lat: 33.418850, lng: -111.932550, building_type: "academic" },
    { id: "tempe_chemistry", name: "Chemistry Building", lat: 33.419250, lng: -111.933050, building_type: "academic" },
    { id: "tempe_physics", name: "Physical Sciences Building", lat: 33.418650, lng: -111.932050, building_type: "academic" },
    { id: "tempe_walton", name: "Walton Center for Planetary Sciences", lat: 33.421850, lng: -111.929550, building_type: "academic" },
    { id: "tempe_mccord", name: "McCord Hall", lat: 33.420850, lng: -111.931550, building_type: "academic" },
    { id: "tempe_armstrong", name: "Armstrong Hall", lat: 33.421250, lng: -111.934550, building_type: "academic" },
    { id: "tempe_health", name: "Health Services", lat: 33.422550, lng: -111.932550, building_type: "health" },
    { id: "tempe_rec", name: "Student Recreation Complex", lat: 33.423050, lng: -111.931050, building_type: "recreation" },
    { id: "tempe_manzanita", name: "Manzanita Hall", lat: 33.424050, lng: -111.930550, building_type: "residence" },
    { id: "tempe_palo_verde", name: "Palo Verde Main", lat: 33.425050, lng: -111.930020, building_type: "residence" },
    // Waypoints for walkable paths/road intersections - precise positioning
    { id: "tempe_waypoint_palm_walk", name: "Palm Walk Intersection", lat: 33.421550, lng: -111.932050, building_type: "waypoint" },
    { id: "tempe_waypoint_cady_walk", name: "Cady Mall", lat: 33.420020, lng: -111.935020, building_type: "waypoint" },
    { id: "tempe_waypoint_forest_walk", name: "Forest Walk", lat: 33.422050, lng: -111.930550, building_type: "waypoint" },
    { id: "tempe_waypoint_mccormick", name: "McCormick Walkway", lat: 33.421050, lng: -111.931550, building_type: "waypoint" },
    { id: "tempe_waypoint_stadium_drive", name: "Stadium Drive", lat: 33.425550, lng: -111.931550, building_type: "waypoint" },
  ]

  for (const loc of tempeLocations) {
    tempe.addNode(loc)
  }

  const tempeConnections: Array<[string, string, number]> = [
    // Union hub - central connection point
    ["tempe_union", "tempe_gammage", 400],
    ["tempe_union", "tempe_old_main", 300],
    ["tempe_union", "tempe_library", 200],
    ["tempe_union", "tempe_business", 350],
    ["tempe_union", "tempe_art", 250],
    ["tempe_union", "tempe_armstrong", 180],
    ["tempe_union", "tempe_wrigley", 220],
    ["tempe_union", "tempe_noble", 250],
    ["tempe_union", "tempe_mccord", 280],
    ["tempe_union", "tempe_engineering", 280], // Direct connection - much shorter than going through Old Main
    
    // Old Main area
    ["tempe_old_main", "tempe_engineering", 250],
    ["tempe_old_main", "tempe_psychology", 200],
    ["tempe_old_main", "tempe_wrigley", 150],
    ["tempe_old_main", "tempe_cady", 120],
    ["tempe_old_main", "tempe_parking_lot3", 400],
    ["tempe_old_main", "tempe_library", 180],
    
    // Engineering/ISTB cluster
    ["tempe_engineering", "tempe_istb4", 150],
    ["tempe_engineering", "tempe_math", 180],
    ["tempe_engineering", "tempe_chemistry", 200],
    ["tempe_engineering", "tempe_parking_lot3", 350],
    ["tempe_engineering", "tempe_lsc", 150], // Direct connection to Life Sciences Center
    ["tempe_engineering", "tempe_psychology", 180], // Direct connection to Psychology
    ["tempe_istb4", "tempe_istb5", 100],
    ["tempe_istb5", "tempe_istb6", 100],
    ["tempe_istb6", "tempe_istb7", 100],
    ["tempe_istb7", "tempe_istb8", 100],
    ["tempe_istb4", "tempe_physics", 120],
    ["tempe_istb8", "tempe_parking_lot20", 450],
    
    // Library area
    ["tempe_library", "tempe_noble", 180],
    ["tempe_library", "tempe_psychology", 150],
    ["tempe_library", "tempe_cady", 140],
    ["tempe_library", "tempe_palmer", 160],
    
    // Science buildings
    ["tempe_psychology", "tempe_lsc", 120],
    ["tempe_psychology", "tempe_chemistry", 180],
    ["tempe_chemistry", "tempe_physics", 150],
    ["tempe_math", "tempe_physics", 130],
    
    // Business school area - better parking connections
    ["tempe_business", "tempe_parking_lot20", 200],
    ["tempe_business", "tempe_walton", 100],
    ["tempe_business", "tempe_mccord", 150],
    ["tempe_business", "tempe_union", 350],
    ["tempe_walton", "tempe_mccord", 120],
    ["tempe_walton", "tempe_parking_lot20", 180],
    ["tempe_mccord", "tempe_noble", 200],
    ["tempe_mccord", "tempe_health", 220],
    
    // Arts area
    ["tempe_art", "tempe_music", 100],
    ["tempe_art", "tempe_palmer", 140],
    ["tempe_music", "tempe_armstrong", 160],
    ["tempe_armstrong", "tempe_wrigley", 180],
    
    // Stadium/North area - better parking connections
    ["tempe_gammage", "tempe_sun_devil", 500],
    ["tempe_gammage", "tempe_rec", 450],
    ["tempe_gammage", "tempe_union", 400],
    ["tempe_sun_devil", "tempe_parking_lot59", 300],
    ["tempe_sun_devil", "tempe_parking_lot59e", 350],
    ["tempe_sun_devil", "tempe_rec", 400],
    ["tempe_rec", "tempe_health", 200],
    ["tempe_rec", "tempe_parking_lot59", 250],
    ["tempe_rec", "tempe_parking_lot59e", 300],
    ["tempe_health", "tempe_manzanita", 300],
    ["tempe_health", "tempe_mccord", 220],
    ["tempe_manzanita", "tempe_palo_verde", 200],
    ["tempe_palo_verde", "tempe_parking_lot59e", 400],
    
    // Direct parking lot connections (for more logical paths)
    ["tempe_parking_lot20", "tempe_walton", 180],
    ["tempe_parking_lot20", "tempe_istb8", 450],
    ["tempe_parking_lot59", "tempe_parking_lot59e", 200],
    ["tempe_parking_lot59", "tempe_rec", 250],
    ["tempe_parking_lot59e", "tempe_rec", 300],
    
    // Cross-campus shortcuts for better paths
    ["tempe_noble", "tempe_mccord", 200],
    ["tempe_mccord", "tempe_union", 280],
    ["tempe_union", "tempe_rec", 600], // Direct path through campus
    
    // Waypoint connections - these represent walkable paths/roads
    // Palm Walk connections
    ["tempe_waypoint_palm_walk", "tempe_union", 150],
    ["tempe_waypoint_palm_walk", "tempe_noble", 100],
    ["tempe_waypoint_palm_walk", "tempe_mccord", 120],
    ["tempe_waypoint_palm_walk", "tempe_business", 200],
    
    // Cady Mall connections
    ["tempe_waypoint_cady_walk", "tempe_library", 80],
    ["tempe_waypoint_cady_walk", "tempe_old_main", 100],
    ["tempe_waypoint_cady_walk", "tempe_cady", 50],
    ["tempe_waypoint_cady_walk", "tempe_wrigley", 100],
    
    // Forest Walk connections
    ["tempe_waypoint_forest_walk", "tempe_business", 150],
    ["tempe_waypoint_forest_walk", "tempe_walton", 100],
    ["tempe_waypoint_forest_walk", "tempe_waypoint_palm_walk", 120],
    
    // McCormick Walkway
    ["tempe_waypoint_mccormick", "tempe_noble", 100],
    ["tempe_waypoint_mccormick", "tempe_mccord", 80],
    ["tempe_waypoint_mccormick", "tempe_waypoint_palm_walk", 100],
    ["tempe_waypoint_mccormick", "tempe_health", 180],
    
    // Stadium Drive - connects north campus
    ["tempe_waypoint_stadium_drive", "tempe_rec", 150],
    ["tempe_waypoint_stadium_drive", "tempe_parking_lot59", 200],
    ["tempe_waypoint_stadium_drive", "tempe_parking_lot59e", 180],
    ["tempe_waypoint_stadium_drive", "tempe_gammage", 300],
    
    // Connect waypoints to nearby buildings for road-following paths
    ["tempe_rec", "tempe_waypoint_mccormick", 250],
    ["tempe_health", "tempe_waypoint_mccormick", 180],
    ["tempe_parking_lot59", "tempe_waypoint_stadium_drive", 200],
  ]

  for (const [from, to, weight] of tempeConnections) {
    tempe.addEdge(from, to, weight)
  }

  campusGraphs.set('tempe', tempe)

  // POLYTECHNIC CAMPUS - Accurate names
  const poly = new CampusGraph()
  
  const polyLocations: GraphNode[] = [
    { id: "poly_union", name: "Student Union", lat: 33.304750, lng: -111.679350, building_type: "union" },
    { id: "poly_engineering", name: "Engineering Building", lat: 33.305050, lng: -111.680050, building_type: "academic" },
    { id: "poly_technology", name: "Technology Center", lat: 33.304050, lng: -111.678550, building_type: "academic" },
    { id: "poly_library", name: "Library", lat: 33.305550, lng: -111.679550, building_type: "library" },
    { id: "poly_aviation", name: "Aviation Building", lat: 33.306050, lng: -111.681050, building_type: "academic" },
    { id: "poly_parking_lot1", name: "Lot 1", lat: 33.303050, lng: -111.677050, building_type: "parking" },
    { id: "poly_parking_lot2", name: "Lot 2", lat: 33.307050, lng: -111.682050, building_type: "parking" },
    { id: "poly_residence", name: "Residence Hall", lat: 33.304550, lng: -111.680550, building_type: "residence" },
    { id: "poly_innovation", name: "Innovation Hub", lat: 33.303550, lng: -111.678050, building_type: "academic" },
    { id: "poly_simulator", name: "Flight Simulator Lab", lat: 33.306550, lng: -111.681550, building_type: "academic" },
    { id: "poly_robotics", name: "Robotics Lab", lat: 33.304250, lng: -111.679050, building_type: "academic" },
    { id: "poly_manufacturing", name: "Manufacturing Lab", lat: 33.303850, lng: -111.678250, building_type: "academic" },
    { id: "poly_health", name: "Health Services", lat: 33.305250, lng: -111.680250, building_type: "health" },
    { id: "poly_parking_lot3", name: "Lot 3", lat: 33.302550, lng: -111.676550, building_type: "parking" },
  ]

  for (const loc of polyLocations) {
    poly.addNode(loc)
  }

  const polyConnections: Array<[string, string, number]> = [
    // Union hub
    ["poly_union", "poly_engineering", 200],
    ["poly_union", "poly_library", 150],
    ["poly_union", "poly_technology", 180],
    ["poly_union", "poly_robotics", 120],
    ["poly_union", "poly_health", 100],
    ["poly_union", "poly_residence", 300],
    
    // Engineering area
    ["poly_engineering", "poly_aviation", 250],
    ["poly_engineering", "poly_robotics", 140],
    ["poly_engineering", "poly_library", 180],
    ["poly_aviation", "poly_simulator", 80],
    ["poly_aviation", "poly_parking_lot2", 350],
    
    // Technology area
    ["poly_technology", "poly_innovation", 120],
    ["poly_technology", "poly_manufacturing", 100],
    ["poly_technology", "poly_parking_lot1", 250],
    ["poly_innovation", "poly_manufacturing", 90],
    ["poly_innovation", "poly_parking_lot3", 200],
    
    // Parking connections - more logical paths
    ["poly_union", "poly_parking_lot1", 400],
    ["poly_parking_lot1", "poly_parking_lot3", 200],
    ["poly_parking_lot1", "poly_technology", 250],
    ["poly_parking_lot2", "poly_aviation", 350],
    ["poly_parking_lot2", "poly_residence", 400],
    ["poly_parking_lot2", "poly_simulator", 380],
    
    // Library and health
    ["poly_library", "poly_health", 150],
    ["poly_library", "poly_engineering", 180],
    
    // Residence
    ["poly_residence", "poly_parking_lot2", 400],
    ["poly_residence", "poly_union", 300],
  ]

  for (const [from, to, weight] of polyConnections) {
    poly.addEdge(from, to, weight)
  }

  campusGraphs.set('poly', poly)

  // WEST CAMPUS - Accurate names
  const west = new CampusGraph()
  
  const westLocations: GraphNode[] = [
    { id: "west_union", name: "University Center Building", lat: 33.608950, lng: -112.159750, building_type: "union" },
    { id: "west_education", name: "Education Building", lat: 33.609550, lng: -112.160050, building_type: "academic" },
    { id: "west_nursing", name: "Nursing Building", lat: 33.608550, lng: -112.159550, building_type: "academic" },
    { id: "west_library", name: "Fletcher Library", lat: 33.609050, lng: -112.160550, building_type: "library" },
    { id: "west_business", name: "Business Building", lat: 33.608050, lng: -112.159050, building_type: "academic" },
    { id: "west_parking_main", name: "Main Parking", lat: 33.607550, lng: -112.158550, building_type: "parking" },
    { id: "west_residence", name: "Residence Hall", lat: 33.610050, lng: -112.161050, building_type: "residence" },
    { id: "west_health", name: "Health Sciences", lat: 33.608250, lng: -112.159250, building_type: "academic" },
    { id: "west_clinical", name: "Clinical Simulation", lat: 33.608750, lng: -112.159750, building_type: "academic" },
    { id: "west_wellness", name: "Wellness Center", lat: 33.609250, lng: -112.160250, building_type: "recreation" },
    { id: "west_parking_north", name: "North Parking", lat: 33.610550, lng: -112.161550, building_type: "parking" },
    { id: "west_innovation", name: "Innovation Center", lat: 33.607850, lng: -112.158850, building_type: "academic" },
  ]

  for (const loc of westLocations) {
    west.addNode(loc)
  }

  const westConnections: Array<[string, string, number]> = [
    // Union hub
    ["west_union", "west_education", 150],
    ["west_union", "west_nursing", 120],
    ["west_union", "west_library", 100],
    ["west_union", "west_business", 180],
    ["west_union", "west_wellness", 110],
    ["west_union", "west_parking_main", 250],
    
    // Education area
    ["west_education", "west_residence", 200],
    ["west_education", "west_parking_north", 250],
    ["west_education", "west_wellness", 140],
    
    // Nursing/Health area
    ["west_nursing", "west_health", 100],
    ["west_nursing", "west_clinical", 90],
    ["west_nursing", "west_union", 120],
    ["west_health", "west_clinical", 80],
    ["west_health", "west_wellness", 100],
    
    // Business area
    ["west_business", "west_innovation", 120],
    ["west_business", "west_parking_main", 200],
    ["west_innovation", "west_parking_main", 150],
    
    // Library and wellness
    ["west_library", "west_wellness", 130],
    ["west_library", "west_union", 100],
    
    // Parking connections
    ["west_parking_main", "west_innovation", 150],
    ["west_parking_main", "west_business", 200],
    ["west_parking_north", "west_residence", 180],
    ["west_parking_north", "west_education", 250],
  ]

  for (const [from, to, weight] of westConnections) {
    west.addEdge(from, to, weight)
  }

  campusGraphs.set('west', west)

  // DOWNTOWN CAMPUS - Accurate names
  const downtown = new CampusGraph()
  
  const downtownLocations: GraphNode[] = [
    { id: "downtown_union", name: "University Center", lat: 33.448450, lng: -112.074050, building_type: "union" },
    { id: "downtown_journalism", name: "Walter Cronkite School of Journalism", lat: 33.449050, lng: -112.074550, building_type: "academic" },
    { id: "downtown_nursing", name: "Edson College of Nursing", lat: 33.448050, lng: -112.073550, building_type: "academic" },
    { id: "downtown_library", name: "Information Commons", lat: 33.448550, lng: -112.074250, building_type: "library" },
    { id: "downtown_residence", name: "Taylor Place", lat: 33.449550, lng: -112.075050, building_type: "residence" },
    { id: "downtown_parking_1", name: "Parking Garage 1", lat: 33.447550, lng: -112.073050, building_type: "parking" },
    { id: "downtown_parking_2", name: "Parking Garage 2", lat: 33.450050, lng: -112.075550, building_type: "parking" },
    { id: "downtown_health", name: "Health Sciences", lat: 33.448250, lng: -112.073850, building_type: "academic" },
    { id: "downtown_law", name: "Sandra Day O'Connor College of Law", lat: 33.449250, lng: -112.074750, building_type: "academic" },
    { id: "downtown_public", name: "Watts College of Public Service", lat: 33.448750, lng: -112.074350, building_type: "academic" },
    { id: "downtown_media", name: "Media Innovation Lab", lat: 33.449350, lng: -112.074850, building_type: "academic" },
    { id: "downtown_wellness", name: "Wellness Center", lat: 33.448350, lng: -112.073950, building_type: "recreation" },
    { id: "downtown_parking_3", name: "Parking Garage 3", lat: 33.447050, lng: -112.072550, building_type: "parking" },
  ]

  for (const loc of downtownLocations) {
    downtown.addNode(loc)
  }

  const downtownConnections: Array<[string, string, number]> = [
    // Union hub
    ["downtown_union", "downtown_journalism", 100],
    ["downtown_union", "downtown_nursing", 120],
    ["downtown_union", "downtown_library", 80],
    ["downtown_union", "downtown_wellness", 90],
    ["downtown_union", "downtown_parking_1", 200],
    
    // Journalism/Law area
    ["downtown_journalism", "downtown_residence", 150],
    ["downtown_journalism", "downtown_law", 120],
    ["downtown_journalism", "downtown_media", 80],
    ["downtown_law", "downtown_public", 100],
    ["downtown_law", "downtown_residence", 130],
    ["downtown_public", "downtown_media", 110],
    ["downtown_public", "downtown_library", 120],
    
    // Nursing/Health area
    ["downtown_nursing", "downtown_health", 90],
    ["downtown_nursing", "downtown_wellness", 100],
    ["downtown_health", "downtown_wellness", 85],
    
    // Parking connections - more logical paths
    ["downtown_parking_1", "downtown_parking_3", 150],
    ["downtown_parking_1", "downtown_union", 200],
    ["downtown_parking_1", "downtown_nursing", 220],
    ["downtown_parking_2", "downtown_residence", 180],
    ["downtown_parking_2", "downtown_law", 200],
    ["downtown_parking_3", "downtown_parking_1", 150],
    ["downtown_parking_3", "downtown_library", 250],
    
    // Library connections
    ["downtown_library", "downtown_public", 120],
    ["downtown_library", "downtown_union", 80],
  ]

  for (const [from, to, weight] of downtownConnections) {
    downtown.addEdge(from, to, weight)
  }

  campusGraphs.set('downtown', downtown)
  
  _isInitialized = true
}

// Lazy initialization - only call when needed
export function getCampusGraph(campus: Campus): CampusGraph | undefined {
  if (!_isInitialized) {
    initializeCampusGraphs()
  }
  return campusGraphs.get(campus)
}

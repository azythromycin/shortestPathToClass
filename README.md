# ASU Shortest Path Finder

A lightweight full-stack application that finds the shortest path between locations on Arizona State University campuses using Dijkstra's algorithm and other discrete mathematics concepts.

## Features

- **Multi-Campus Support**: Tempe, Polytechnic, West, and Downtown Phoenix campuses
- **Dijkstra's Algorithm**: Implements the classic shortest path algorithm
- **Interactive Map**: Google Maps integration with path visualization
- **Real-time Pathfinding**: Find optimal routes between buildings, parking lots, and facilities
- **Graph Theory Concepts**: Includes adjacency matrix representations and graph analysis

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript
- **Backend**: Next.js API Routes (serverless functions)
- **Maps**: Leaflet with OpenStreetMap (100% free, no API key needed!)
- **Algorithm**: Dijkstra's shortest path algorithm (TypeScript implementation)
- **Deployment**: Vercel (automatic, zero-config)

## Setup

### Prerequisites

- Node.js 18+ and npm
- **No API keys needed!** Uses free OpenStreetMap tiles via Leaflet
- (Python backend is now optional - converted to Next.js API routes for easy Vercel deployment)

### Installation

1. Install frontend dependencies:
```bash
npm install
```

2. No environment variables needed! The app uses free OpenStreetMap tiles.

### Running the Application

### Local Development

Simply run:
```bash
npm run dev
```

The backend is now integrated as Next.js API routes, so everything runs in one process!

3. Open [http://localhost:3000](http://localhost:3000) in your browser

### Deployment to Vercel (Automatic!)

**Yes! Vercel will automatically run everything for you!** 🚀

1. Push your code to GitHub
2. Import the project in Vercel (vercel.com)
3. Deploy! Vercel will:
   - Automatically detect Next.js
   - Build your project
   - Deploy both frontend and API routes
   - Handle all serverless functions automatically

**No separate backend server needed!** Everything runs as serverless functions on Vercel.

## Usage

1. Select a campus from the dropdown
2. Enter your starting location in the "From" field
3. Enter your destination in the "To" field
4. Click "Find Shortest Path" to see the optimal route
5. The path will be displayed on the map with distance and step information

## Discrete Math Concepts

This project implements several key discrete mathematics concepts:

### Graph Theory
- **Vertices (Nodes)**: Campus locations (buildings, parking lots, facilities)
- **Edges**: Walkable paths between locations
- **Weighted Graph**: Each edge has a weight representing walking distance in meters
- **Undirected Graph**: Paths are bidirectional
- **Graph Connectivity**: Algorithm checks if all vertices are reachable
- **Vertex Degree**: Number of edges incident to each vertex
- **Graph Density**: Ratio of actual edges to possible edges

### Algorithms
- **Dijkstra's Algorithm**: Greedy algorithm for finding shortest paths
  - Time Complexity: O(V²) with array, O(E log V) with priority queue
  - Space Complexity: O(V)
  - Uses priority queue (heap) for optimal performance
  - Implements path reconstruction using predecessor tracking

### Data Structures
- **Adjacency Matrix**: Matrix representation where A[i][j] = edge weight or ∞
- **Priority Queue (Heap)**: Used in Dijkstra's for efficient minimum extraction
- **Hash Maps**: For storing distances and previous nodes

### Mathematical Properties
- **Path Length**: Sum of edge weights along a path
- **Shortest Path**: Path with minimum total weight
- **Graph Properties**: Connectivity, degree sequence, density calculations

## Campus Data

The application includes comprehensive building data for all four ASU campuses as of November 2025, including:
- Academic buildings
- Student unions
- Libraries
- Parking lots
- Residence halls
- Special facilities

## License

MIT


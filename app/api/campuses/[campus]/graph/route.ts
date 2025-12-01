import { NextRequest, NextResponse } from 'next/server'
import { getCampusGraph, Campus } from '@/lib/graph'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ campus: string }> }
) {
  const { campus: campusParam } = await params
  const campus = campusParam as Campus
  const graph = getCampusGraph(campus)
  
  if (!graph) {
    return NextResponse.json(
      { error: 'Campus not found' },
      { status: 404 }
    )
  }

  // Build adjacency matrix representation
  const nodeList = Array.from(graph.nodes.keys())
  const adjacencyMatrix: (number | null)[][] = []

  for (let i = 0; i < nodeList.length; i++) {
    const row: (number | null)[] = []
    for (let j = 0; j < nodeList.length; j++) {
      if (i === j) {
        row.push(0)
      } else {
        // Check if there's an edge
        const node1 = nodeList[i]
        const edges = graph.edges.get(node1) || []
        let weight: number | null = null
        for (const [neighborId, w] of edges) {
          if (neighborId === nodeList[j]) {
            weight = w
            break
          }
        }
        row.push(weight)
      }
    }
    adjacencyMatrix.push(row)
  }

  // Calculate graph properties
  const degrees = new Map<string, number>()
  for (const nodeId of nodeList) {
    degrees.set(nodeId, (graph.edges.get(nodeId) || []).length)
  }

  const degreeValues = Array.from(degrees.values())
  const maxDegree = degreeValues.length > 0 ? Math.max(...degreeValues) : 0
  const minDegree = degreeValues.length > 0 ? Math.min(...degreeValues) : 0
  const avgDegree = degreeValues.length > 0
    ? degreeValues.reduce((a, b) => a + b, 0) / degreeValues.length
    : 0

  // Check if graph is connected (simple BFS)
  function isConnected(): boolean {
    if (nodeList.length === 0) return false
    const visited = new Set<string>()
    const queue = [nodeList[0]]
    visited.add(nodeList[0])
    
    while (queue.length > 0) {
      const current = queue.shift()!
      // graph is guaranteed to exist here due to early return check above
      const neighbors = graph!.edges.get(current) || []
      for (const [neighborId] of neighbors) {
        if (!visited.has(neighborId)) {
          visited.add(neighborId)
          queue.push(neighborId)
        }
      }
    }
    return visited.size === nodeList.length
  }

  const connected = isConnected()
  const totalEdges = Array.from(graph.edges.values())
    .reduce((sum, edges) => sum + edges.length, 0) / 2 // Undirected graph
  const density = nodeList.length > 1
    ? (2 * totalEdges) / (nodeList.length * (nodeList.length - 1))
    : 0

  return NextResponse.json({
    nodes: graph.nodes.size,
    edges: totalEdges,
    adjacency_matrix: adjacencyMatrix,
    node_ids: nodeList,
    graph_properties: {
      is_connected: connected,
      max_degree: maxDegree,
      min_degree: minDegree,
      avg_degree: Math.round(avgDegree * 100) / 100,
      degree_sequence: degreeValues.sort((a, b) => b - a),
      graph_type: 'Undirected Weighted Graph',
      density: Math.round(density * 10000) / 10000,
    },
  })
}


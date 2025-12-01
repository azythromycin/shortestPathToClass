import { NextRequest, NextResponse } from 'next/server'
import { getCampusGraph, Campus } from '@/lib/graph'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { campus, from_location, to_location } = body

    if (!campus || !from_location || !to_location) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const graph = getCampusGraph(campus as Campus)
    if (!graph) {
      return NextResponse.json(
        { error: 'Campus not found' },
        { status: 404 }
      )
    }

    // Find node IDs by name (case-insensitive partial match)
    let fromId: string | null = null
    let toId: string | null = null

    for (const [nodeId, node] of graph.nodes.entries()) {
      if (from_location.toLowerCase().includes(node.name.toLowerCase()) ||
          node.name.toLowerCase().includes(from_location.toLowerCase())) {
        fromId = nodeId
      }
      if (to_location.toLowerCase().includes(node.name.toLowerCase()) ||
          node.name.toLowerCase().includes(to_location.toLowerCase())) {
        toId = nodeId
      }
    }

    if (!fromId) {
      return NextResponse.json(
        { error: `From location '${from_location}' not found` },
        { status: 404 }
      )
    }
    if (!toId) {
      return NextResponse.json(
        { error: `To location '${to_location}' not found` },
        { status: 404 }
      )
    }

    const [distance, path, steps] = graph.dijkstra(fromId, toId)

    if (distance === null) {
      return NextResponse.json(
        { error: 'No path found between locations' },
        { status: 404 }
      )
    }

    // Convert path IDs to location names
    // Include waypoints in full path for routing, but filter for display
    const fullPath = path.map(nodeId => {
      const node = graph.nodes.get(nodeId)
      return node ? { id: nodeId, name: node.name, isWaypoint: node.building_type === 'waypoint', lat: node.lat, lng: node.lng } : null
    }).filter(Boolean) as Array<{ id: string, name: string, isWaypoint: boolean, lat: number, lng: number }>

    // Filter out waypoints for display (only show buildings)
    const pathNames = fullPath.filter(item => !item.isWaypoint).map(item => item.name)

    // Log for debugging
    console.log('Path found:', {
      from: graph.nodes.get(fromId)?.name,
      to: graph.nodes.get(toId)?.name,
      displayedPath: pathNames,
      fullPathNodes: path.length,
      displayedNodes: pathNames.length,
      waypointsInPath: fullPath.filter(item => item.isWaypoint).length
    })

    return NextResponse.json({
      path: pathNames, // Only buildings for display
      fullPath: fullPath.map(item => ({ id: item.id, name: item.name, lat: item.lat, lng: item.lng })), // Include waypoints for map
      distance,
      steps: pathNames.length,
      algorithm: 'Dijkstra',
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}


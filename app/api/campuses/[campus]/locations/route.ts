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

  const locations = Array.from(graph.nodes.values()).map(node => ({
    id: node.id,
    name: node.name,
    lat: node.lat,
    lng: node.lng,
    building_type: node.building_type,
  }))

  return NextResponse.json({ locations })
}


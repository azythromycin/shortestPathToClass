'use client'

import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet'
import type { Campus } from '@/lib/graph'

interface Location {
  id: string
  name: string
  lat: number
  lng: number
  building_type: string
}

interface MapProps {
  campus: Campus
  locations: Location[]
  path: string[] // Displayed path (buildings only)
  fullPath?: Array<{ id: string, name: string, lat: number, lng: number }> // Full path for map (includes waypoints)
  pathCoordinates: [number, number][]
}

const CAMPUS_CENTERS: Record<Campus, [number, number]> = {
  tempe: [33.4205, -111.9334],
  poly: [33.3047, -111.6793],
  west: [33.6089, -112.1597],
  downtown: [33.4484, -112.0740],
}

const CAMPUS_ZOOM: Record<Campus, number> = {
  tempe: 16,
  poly: 17,
  west: 17,
  downtown: 17,
}

// Component to ensure map is properly sized
function MapInitializer() {
  const map = useMap()
  
  useEffect(() => {
    // Invalidate size to ensure map renders correctly
    setTimeout(() => {
      map.invalidateSize()
    }, 100)
  }, [map])
  
  return null
}

// Component to fit map bounds to show path when available
function FitBounds({ pathCoordinates, campus }: { pathCoordinates: [number, number][], campus: Campus }) {
  const map = useMap()
  
  useEffect(() => {
    // Invalidate size first
    map.invalidateSize()
    
    // Only fit bounds if we have a path to show
    if (pathCoordinates.length > 1) {
      setTimeout(() => {
        map.fitBounds(pathCoordinates, { padding: [80, 80], maxZoom: 18 })
      }, 200)
    } else {
      // Otherwise, just center on campus
      setTimeout(() => {
        map.setView(CAMPUS_CENTERS[campus], CAMPUS_ZOOM[campus])
      }, 200)
    }
  }, [pathCoordinates, campus, map])
  
  return null
}

export default function Map({ campus, locations, path, fullPath = [], pathCoordinates }: MapProps) {
  // Fix Leaflet default icon issue - only run on client
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const L = require('leaflet')
      delete (L.Icon.Default.prototype as any)._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      })
      console.log('Leaflet initialized, rendering map for campus:', campus, 'with', locations.length, 'locations')
    }
  }, [campus, locations.length])

  // Custom marker icons
  const createCustomIcon = (color: string, label: string, size: number = 25) => {
    if (typeof window === 'undefined') return undefined
    
    const L = require('leaflet')
    
    return L.divIcon({
      className: 'custom-marker',
      html: `<div style="
        background-color: ${color};
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        border: 3px solid white;
        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: bold;
        font-size: ${size > 20 ? '12px' : '10px'};
      ">${label}</div>`,
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
    })
  }

  // Ensure we're on client side
  if (typeof window === 'undefined') {
    return null
  }

  // Don't render if no locations (will show loading state in parent)
  if (locations.length === 0) {
    return (
      <div style={{ 
        width: '100%', 
        height: '100%', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        background: '#f0f0f0',
        color: '#666',
        fontSize: '18px'
      }}>
        Loading campus locations...
      </div>
    )
  }

  return (
    <MapContainer
      center={CAMPUS_CENTERS[campus]}
      zoom={CAMPUS_ZOOM[campus]}
      style={{ width: '100%', height: '100%', minHeight: '600px' }}
      key={`${campus}-${path.length}`} // Force re-render when path changes
      scrollWheelZoom={true}
      zoomControl={true}
      doubleClickZoom={true}
      dragging={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/* Initialize map size */}
      <MapInitializer />

      {/* Fit bounds to show path when available */}
      <FitBounds pathCoordinates={pathCoordinates} campus={campus} />

      {/* Mark all locations */}
      {locations.map(location => {
        // Use fullPath for map markers to include waypoints
        const isInPath = fullPath.length > 0 && fullPath.some(p => p.name === location.name)
        const pathIndex = fullPath.findIndex(p => p.name === location.name)
        const isStart = pathIndex === 0
        const isEnd = pathIndex === fullPath.length - 1
        
        if (isInPath && location.building_type !== 'waypoint') { // Only show building markers for path
          const icon = createCustomIcon(
            isStart ? '#00FF00' : isEnd ? '#FF0000' : '#FFD700', // Green for start, Red for end, Gold for waypoints
            isStart ? 'START' : isEnd ? 'END' : String(path.findIndex(p => p === location.name) + 1), // Use 'path' for step numbers
            isStart || isEnd ? 35 : 28
          )
          return (
            <Marker
              key={`path-${location.id}`}
              position={[location.lat, location.lng]}
              icon={icon}
            >
              <Popup>
                <div style={{ fontWeight: 'bold', marginBottom: '4px', color: isStart ? '#00AA00' : isEnd ? '#AA0000' : '#AA8800' }}>
                  {location.name}
                </div>
                <div style={{ fontSize: '11px', color: '#666' }}>
                  {isStart ? 'Starting Point' : isEnd ? 'Destination' : `Step ${path.findIndex(p => p === location.name) + 1}`}
                </div>
              </Popup>
            </Marker>
          )
        }
        
        // Render regular markers for non-path locations and non-waypoint path locations
        if (location.building_type !== 'waypoint') {
          return (
            <Marker
              key={location.id}
              position={[location.lat, location.lng]}
              opacity={fullPath.length > 0 ? 0.4 : 0.7} // Dim non-path markers when a path is shown
            >
            <Popup>
              <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>{location.name}</div>
              <div style={{ fontSize: '12px', color: '#666' }}>{location.building_type}</div>
            </Popup>
          </Marker>
          )
        }
        return null; // Do not render markers for waypoints
      })}

      {/* Draw path if available - make it very visible */}
      {pathCoordinates.length > 1 && (
        <>
          {/* White outline for contrast */}
          <Polyline
            positions={pathCoordinates}
            pathOptions={{
              color: '#FFFFFF',
              weight: 10,
              opacity: 0.8,
              lineCap: 'round',
              lineJoin: 'round',
            }}
          />
          {/* Red path line with smooth curves */}
          <Polyline
            positions={pathCoordinates}
            pathOptions={{
              color: '#FF0000',
              weight: 6,
              opacity: 1,
              lineCap: 'round',
              lineJoin: 'round',
            }}
          />
        </>
      )}
    </MapContainer>
  )
}


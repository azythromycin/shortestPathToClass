'use client'

import { useState, useMemo, useEffect } from 'react'
import dynamic from 'next/dynamic'
import axios from 'axios'
import styles from './page.module.css'
import 'leaflet/dist/leaflet.css'

// Dynamically import Map component to avoid SSR issues
const Map = dynamic(() => import('./components/Map'), { 
  ssr: false,
  loading: () => <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f0f0f0' }}>Loading map...</div>
})

type Campus = 'tempe' | 'poly' | 'west' | 'downtown'

interface Location {
  id: string
  name: string
  lat: number
  lng: number
  building_type: string
}

interface PathResponse {
  path: string[]
  fullPath?: Array<{ id: string, name: string, lat: number, lng: number }>
  distance: number
  steps: number
  algorithm: string
}

export default function Home() {
  const [selectedCampus, setSelectedCampus] = useState<Campus>('tempe')
  const [locations, setLocations] = useState<Location[]>([])
  const [fromLocation, setFromLocation] = useState('')
  const [toLocation, setToLocation] = useState('')
  const [path, setPath] = useState<string[]>([])
  const [fullPath, setFullPath] = useState<Array<{ id: string, name: string, lat: number, lng: number }>>([])
  const [pathDistance, setPathDistance] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)

  // Only render map after client-side hydration
  useEffect(() => {
    setMounted(true)
  }, [])

  // Load locations when campus changes
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        console.log(`Fetching locations for campus: ${selectedCampus}`)
        const response = await axios.get(`/api/campuses/${selectedCampus}/locations`)
        console.log('Locations received:', response.data.locations?.length || 0)
        if (response.data.locations && response.data.locations.length > 0) {
          setLocations(response.data.locations)
        } else {
          console.warn('No locations received')
          setLocations([])
        }
        setPath([])
        setFullPath([])
        setPathDistance(null)
        setError(null)
      } catch (err: any) {
        console.error('Error fetching locations:', err)
        setError(`Failed to load locations: ${err.response?.data?.error || err.message || 'Unknown error'}`)
        setLocations([])
      }
    }
    fetchLocations()
  }, [selectedCampus])

  const handleFindPath = async () => {
    if (!fromLocation || !toLocation) {
      setError('Please select both from and to locations')
      return
    }

    setLoading(true)
    setError(null)

    try {
      console.log('Finding path:', { campus: selectedCampus, from: fromLocation, to: toLocation })
      const response = await axios.post('/api/path', {
        campus: selectedCampus,
        from_location: fromLocation,
        to_location: toLocation,
      })

      console.log('Path response:', response.data)
      setPath(response.data.path || [])
      setFullPath(response.data.fullPath || [])
      setPathDistance(response.data.distance || null)
      setError(null)
    } catch (err: any) {
      console.error('Path finding error:', err)
      const errorMsg = err.response?.data?.error || err.message || 'Failed to find path'
      setError(errorMsg)
      setPath([])
      setFullPath([])
      setPathDistance(null)
    } finally {
      setLoading(false)
    }
  }

  // Get coordinates for path visualization (Leaflet uses [lat, lng] arrays)
  // Use fullPath if available (includes waypoints for road-following), otherwise use path
  const pathCoordinates = useMemo(() => {
    if (fullPath.length > 0) {
      // Use full path with waypoints for accurate road-following visualization
      const coords = fullPath.map(item => [item.lat, item.lng] as [number, number])
      console.log(`Using full path with waypoints: ${coords.length} points`)
      return coords
    }
    
    if (path.length === 0) return []
    
    // Fallback: use displayed path only
    const coords: [number, number][] = []
    for (const locationName of path) {
      const location = locations.find(loc => loc.name === locationName)
      if (!location) {
        console.warn(`Location not found for path step: ${locationName}`)
        continue
      }
      coords.push([location.lat, location.lng])
    }
    
    console.log(`Using displayed path only: ${coords.length} points`)
    return coords
  }, [path, fullPath, locations])

  return (
    <main className={styles.main}>
      <div className={styles.header}>
        <h1 className={styles.title}>ASU Shortest Path Finder</h1>
      </div>

      <div className={styles.controls}>
        <div className={styles.controlGroup}>
          <label htmlFor="campus">Campus:</label>
          <select
            id="campus"
            value={selectedCampus}
            onChange={(e) => setSelectedCampus(e.target.value as Campus)}
            className={styles.select}
          >
            <option value="tempe">Tempe</option>
            <option value="poly">Polytechnic</option>
            <option value="west">West</option>
            <option value="downtown">Downtown Phoenix</option>
          </select>
        </div>

        <div className={styles.searchGroup}>
          <div className={styles.searchBox}>
            <label htmlFor="from">From:</label>
            <input
              id="from"
              type="text"
              value={fromLocation}
              onChange={(e) => setFromLocation(e.target.value)}
              placeholder="Search starting location..."
              className={styles.input}
              list="from-locations"
            />
            <datalist id="from-locations">
              {locations.map(loc => (
                <option key={loc.id} value={loc.name} />
              ))}
            </datalist>
          </div>

          <div className={styles.searchBox}>
            <label htmlFor="to">To:</label>
            <input
              id="to"
              type="text"
              value={toLocation}
              onChange={(e) => setToLocation(e.target.value)}
              placeholder="Search destination..."
              className={styles.input}
              list="to-locations"
            />
            <datalist id="to-locations">
              {locations.map(loc => (
                <option key={loc.id} value={loc.name} />
              ))}
            </datalist>
          </div>

          <button
            onClick={handleFindPath}
            disabled={loading}
            className={styles.button}
          >
            {loading ? 'Finding Path...' : 'Find Shortest Path'}
          </button>
        </div>
      </div>

      {error && <div className={styles.error}>{error}</div>}

      <div className={styles.mapContainer}>
        {mounted && (
          <Map
            campus={selectedCampus}
            locations={locations}
            path={path}
            fullPath={fullPath}
            pathCoordinates={pathCoordinates}
          />
        )}
        {!mounted && (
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
            Initializing map...
          </div>
        )}
      </div>

      {pathDistance !== null && (
        <div className={styles.pathInfo}>
          <p><strong>Distance:</strong> {pathDistance.toFixed(0)} meters ({((pathDistance / 1000) * 0.621371).toFixed(2)} miles)</p>
          <p><strong>Steps:</strong> {path.length} locations</p>
          <p><strong>Algorithm:</strong> Dijkstra's Algorithm</p>
          <p><strong>Time Complexity:</strong> O(V²) or O(E log V) with priority queue</p>
        </div>
      )}

      {path.length > 0 && (
        <div className={styles.pathSteps}>
          <h3>Path Steps:</h3>
          <ol>
            {path.map((step, index) => (
              <li key={index}>
                <strong>{index + 1}.</strong> {step}
                {index < path.length - 1 && <span className={styles.arrow}> → </span>}
              </li>
            ))}
          </ol>
        </div>
      )}
    </main>
  )
}

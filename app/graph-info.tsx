'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'
import styles from './graph-info.module.css'

type Campus = 'tempe' | 'poly' | 'west' | 'downtown'

interface GraphInfoProps {
  campus: Campus
}

export default function GraphInfo({ campus }: GraphInfoProps) {
  const [graphData, setGraphData] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    setGraphData(null)
    if (expanded) {
      fetchGraphData()
    }
  }, [campus])

  useEffect(() => {
    if (expanded && !graphData) {
      fetchGraphData()
    }
  }, [expanded])

  const fetchGraphData = async () => {
    setLoading(true)
    try {
      const response = await axios.get(`/api/campuses/${campus}/graph`)
      setGraphData(response.data)
    } catch (err) {
      console.error('Error fetching graph data:', err)
    } finally {
      setLoading(false)
    }
  }

  if (!expanded) {
    return (
      <button
        onClick={() => setExpanded(true)}
        className={styles.toggleButton}
      >
        Show Graph Theory Information
      </button>
    )
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3>Graph Theory Information</h3>
        <button onClick={() => setExpanded(false)} className={styles.closeButton}>
          ×
        </button>
      </div>
      
      {loading ? (
        <p>Loading graph data...</p>
      ) : graphData ? (
        <div className={styles.content}>
          <div className={styles.stats}>
            <div className={styles.stat}>
              <strong>Nodes (Vertices):</strong> {graphData.nodes}
            </div>
            <div className={styles.stat}>
              <strong>Edges:</strong> {graphData.edges}
            </div>
            <div className={styles.stat}>
              <strong>Graph Type:</strong> Undirected Weighted Graph
            </div>
            <div className={styles.stat}>
              <strong>Algorithm:</strong> Dijkstra's (Greedy)
            </div>
            {graphData.graph_properties && (
              <>
                <div className={styles.stat}>
                  <strong>Connected:</strong> {graphData.graph_properties.is_connected ? 'Yes' : 'No'}
                </div>
                <div className={styles.stat}>
                  <strong>Max Degree:</strong> {graphData.graph_properties.max_degree}
                </div>
                <div className={styles.stat}>
                  <strong>Avg Degree:</strong> {graphData.graph_properties.avg_degree}
                </div>
                <div className={styles.stat}>
                  <strong>Graph Density:</strong> {graphData.graph_properties.density}
                </div>
              </>
            )}
          </div>
          
          <div className={styles.matrixInfo}>
            <h4>Adjacency Matrix Representation</h4>
            <p className={styles.note}>
              The graph is represented as an adjacency matrix where each cell [i][j] 
              contains the weight of the edge between node i and node j, or ∞ if no edge exists.
            </p>
            <p className={styles.note}>
              Matrix size: {graphData.nodes} × {graphData.nodes} = {graphData.nodes * graphData.nodes} cells
            </p>
            {graphData.graph_properties && graphData.graph_properties.degree_sequence && (
              <p className={styles.note}>
                <strong>Degree Sequence:</strong> [{graphData.graph_properties.degree_sequence.slice(0, 10).join(', ')}
                {graphData.graph_properties.degree_sequence.length > 10 ? '...' : ''}]
              </p>
            )}
          </div>

          <div className={styles.concepts}>
            <h4>Discrete Math Concepts Applied</h4>
            <ul>
              <li><strong>Graph Theory:</strong> Campus locations as vertices (V), paths as edges (E)</li>
              <li><strong>Weighted Graphs:</strong> Edge weights represent walking distances (w: E → ℝ⁺)</li>
              <li><strong>Dijkstra's Algorithm:</strong> Greedy algorithm for shortest path in weighted graphs</li>
              <li><strong>Adjacency Matrix:</strong> Matrix representation A[i][j] = weight or ∞</li>
              <li><strong>Path Finding:</strong> Finding optimal routes using graph traversal</li>
              <li><strong>Graph Connectivity:</strong> Determining if all vertices are reachable</li>
              <li><strong>Vertex Degree:</strong> Number of edges incident to a vertex (deg(v))</li>
              <li><strong>Graph Density:</strong> Ratio of actual edges to possible edges (2|E|/(|V|(|V|-1)))</li>
              <li><strong>Time Complexity:</strong> O(V²) with array, O(E log V) with priority queue</li>
              <li><strong>Space Complexity:</strong> O(V) for distances and previous arrays</li>
            </ul>
          </div>
        </div>
      ) : (
        <p>Failed to load graph data</p>
      )}
    </div>
  )
}


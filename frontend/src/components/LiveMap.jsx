import { useEffect, useRef, useState } from 'react'

import L from 'leaflet'

// import {
//   MapContainer,
//   Rectangle,
//   TileLayer,
//   useMap,
// } from 'react-leaflet'
import {
  CircleMarker,
  MapContainer,
  Polyline,
  Rectangle,
  TileLayer,
  useMap,
} from 'react-leaflet'




function RectangleDrawer({
  drawingEnabled,
  flightArea,
  setFlightArea,
}) {
  const map = useMap()

  const startPointRef = useRef(null)

  const [tempBounds, setTempBounds] = useState(null)

  useEffect(() => {
    if (!drawingEnabled) {
      return
    }

    let isDrawing = false

    // Disable map interactions while drawing
    const disableMapDragging = () => {
      map.dragging.disable()
      map.boxZoom.disable()
      map.doubleClickZoom.disable()

      map.getContainer().style.cursor = 'crosshair'
    }

    // Restore map interactions
    const enableMapDragging = () => {
      map.dragging.enable()
      map.boxZoom.enable()
      map.doubleClickZoom.enable()

      map.getContainer().style.cursor = ''
    }

    // Mouse down
    const handleMouseDown = (e) => {
      isDrawing = true

      disableMapDragging()

      startPointRef.current = e.latlng
    }

    // Mouse move
    const handleMouseMove = (e) => {
      if (!isDrawing) {
        return
      }

      const bounds = L.latLngBounds(
        startPointRef.current,
        e.latlng
      )

      setTempBounds(bounds)
    }

    // Mouse up
    const handleMouseUp = (e) => {
      if (!isDrawing) {
        return
      }

      isDrawing = false

      const bounds = L.latLngBounds(
        startPointRef.current,
        e.latlng
      )

      setFlightArea({
        northEast: {
          lat: bounds.getNorthEast().lat,
          lng: bounds.getNorthEast().lng,
        },

        southWest: {
          lat: bounds.getSouthWest().lat,
          lng: bounds.getSouthWest().lng,
        },
      })

      setTempBounds(null)

      enableMapDragging()
    }

    map.on('mousedown', handleMouseDown)

    map.on('mousemove', handleMouseMove)

    map.on('mouseup', handleMouseUp)

    return () => {
      enableMapDragging()

      map.off('mousedown', handleMouseDown)

      map.off('mousemove', handleMouseMove)

      map.off('mouseup', handleMouseUp)
    }
  }, [drawingEnabled])

  return (
    <>
      {tempBounds && (
        <Rectangle
          bounds={tempBounds}
          pathOptions={{
            color: 'lime',
            weight: 2,
          }}
        />
      )}

      {flightArea && (
        <Rectangle
          bounds={[
            [
              flightArea.southWest.lat,
              flightArea.southWest.lng,
            ],
            [
              flightArea.northEast.lat,
              flightArea.northEast.lng,
            ],
          ]}
          pathOptions={{
            color: 'red',
            weight: 2,
          }}
        />
      )}
    </>
  )
}

export default function LiveMap({
  telemetry,
  drawingEnabled,
  flightArea,
  setFlightArea,
  waypoints = [],
  picturePoints = []
}) {
  return (
    <MapContainer
      center={[telemetry.lat, telemetry.lng]}
      dragging={!drawingEnabled}
      zoom={18}
      style={{
        width: '100%',
        height: '600px',
      }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <RectangleDrawer
        drawingEnabled={drawingEnabled}
        flightArea={flightArea}
        setFlightArea={setFlightArea}
      />
      {/* Flight path */}
        {waypoints.length > 0 && (
        <Polyline
            positions={waypoints.map((point) => [
            point.lat,
            point.lng,
            ])}
            pathOptions={{
            color: 'lime',
            weight: 3,
            }}
        />
        )}

        {/* Waypoints */}
        {waypoints.map((point, index) => (
        <CircleMarker
            key={index}
            center={[point.lat, point.lng]}
            radius={5}
            pathOptions={{
            color: 'lime',
            }}
        />
        ))}

        {/* Picture points */}
        {picturePoints.map((point, index) => (
        <CircleMarker
            key={`picture-${index}`}
            center={[point.lat, point.lng]}
            radius={4}
            pathOptions={{
            color: 'orange',
            }}
        />
        ))}
    </MapContainer>
  )
}
import { useEffect, useState } from 'react'

import socket from './api/socket'

import LiveMap from './components/LiveMap'
import StatusIndicators from './components/StatusIndicators'
import StitchedImage from './components/StitchedImage'
import TaskProgress from './components/TaskProgress'
import TelemetryPanel from './components/TelemetryPanel'
import WaypointList from './components/WaypointList'

export default function App() {
  const [telemetry, setTelemetry] = useState({
    lat: 40.1772,
    lng: 44.5035,
    altitude: 0,
    speed: 0,
    heading: 0,
  })

  const [clearTrigger, setClearTrigger] = useState(0)

  const [drawingEnabled, setDrawingEnabled] = useState(false)

  const [status, setStatus] = useState({
    drone: false,
    camera: false,
    gps: false,
  })

  const [progress, setProgress] = useState(0)

  const [image, setImage] = useState(null)

  // Selected rectangle coordinates
  const [flightArea, setFlightArea] = useState(null)

  // Flight settings
  // ADD:
  // altitude: 30,
  // overlap: 70,
  // speed: 5,
  const [missionSettings, setMissionSettings] = useState({
    hfov: 84,
    vfov: 63,
    horizontalOverlap: 0.7,
    verticalOverlap: 0.6,
    height: 80,
  })

  const [waypoints, setWaypoints] = useState([])

  const [picturePoints, setPicturePoints] = useState([])


  useEffect(() => {
    socket.on('telemetry', setTelemetry)
    socket.on('status', setStatus)
    socket.on('progress', setProgress)
    socket.on('stitched_image', setImage)

    return () => {
      socket.off('telemetry')
      socket.off('status')
      socket.off('progress')
      socket.off('stitched_image')
    }
  }, [])

  // Send mission data to backend
  const calculateFlightPath = async () => {
    if (!flightArea) return

    const payload = {
      flightArea: [
        {
          lat: flightArea.northEast.lat,
          lng: flightArea.southWest.lng,
        },

        {
          lat: flightArea.northEast.lat,
          lng: flightArea.northEast.lng,
        },

        {
          lat: flightArea.southWest.lat,
          lng: flightArea.northEast.lng,
        },

        {
          lat: flightArea.southWest.lat,
          lng: flightArea.southWest.lng,
        },
      ],

      hfov: missionSettings.hfov,

      vfov: missionSettings.vfov,

      horizontalOverlap:
        missionSettings.horizontalOverlap,

      verticalOverlap:
        missionSettings.verticalOverlap,

      height: missionSettings.height,
    }

    console.log(payload)

    const response = await fetch(
      'http://localhost:8000/planner/build',
      {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json',
        },

        body: JSON.stringify(payload),
      }
    )

    const data = await response.json()

    console.log(data)

    setWaypoints(data.waypoints || [])

    setPicturePoints(data.picturePoints || [])
  }

  // Remove selected area
  const clearFlightArea = () => {
    setFlightArea(null)
    setClearTrigger(prev => prev + 1)
  }

  return (
    <div className="container-fluid p-3">
      <div className="row g-3">
        <div className="col-12">
          <StatusIndicators status={status} />
        </div>

        <div className="col-lg-3">
          <TelemetryPanel telemetry={telemetry} />
        </div>

        <div className="col-lg-6">
          <LiveMap
            telemetry={telemetry}
            drawingEnabled={drawingEnabled}
            flightArea={flightArea}
            setFlightArea={setFlightArea}
            waypoints={waypoints}
            picturePoints={picturePoints}
          />
        </div>

        <div className="col-lg-3 d-flex flex-column gap-3">
          <TaskProgress progress={progress} />

          <div className="card">
            <div className="card-body d-flex flex-column gap-2">
              <h5>Mission</h5>
              <div>
                <label className="form-label">
                  HFOV
                </label>

                <input
                  type="number"
                  className="form-control"
                  value={missionSettings.hfov}
                  onChange={(e) =>
                    setMissionSettings({
                      ...missionSettings,

                      hfov: Number(e.target.value),
                    })
                  }
                />
              </div>

              <div>
                <label className="form-label">
                  VFOV
                </label>

                <input
                  type="number"
                  className="form-control"
                  value={missionSettings.vfov}
                  onChange={(e) =>
                    setMissionSettings({
                      ...missionSettings,

                      vfov: Number(e.target.value),
                    })
                  }
                />
              </div>

              <div>
                <label className="form-label">
                  Horizontal Overlap
                </label>

                <input
                  type="number"
                  step="0.1"
                  className="form-control"
                  value={
                    missionSettings.horizontalOverlap
                  }
                  onChange={(e) =>
                    setMissionSettings({
                      ...missionSettings,

                      horizontalOverlap: Number(
                        e.target.value
                      ),
                    })
                  }
                />
              </div>

              <div>
                <label className="form-label">
                  Vertical Overlap
                </label>

                <input
                  type="number"
                  step="0.1"
                  className="form-control"
                  value={
                    missionSettings.verticalOverlap
                  }
                  onChange={(e) =>
                    setMissionSettings({
                      ...missionSettings,

                      verticalOverlap: Number(
                        e.target.value
                      ),
                    })
                  }
                />
              </div>

              <div>
                <label className="form-label">
                  Height
                </label>

                <input
                  type="number"
                  className="form-control"
                  value={missionSettings.height}
                  onChange={(e) =>
                    setMissionSettings({
                      ...missionSettings,

                      height: Number(e.target.value),
                    })
                  }
                />
              </div>

              <button
                className="btn btn-success"
                onClick={calculateFlightPath}
              >
                Calculate Flight Path
              </button>
              <button
                className={
                  drawingEnabled
                    ? 'btn btn-warning'
                    : 'btn btn-primary'
                }
                onClick={() => {
                  setDrawingEnabled(prev => !prev)
                }}
              >
                {drawingEnabled
                  ? 'Disable Drawing'
                  : 'Enable Drawing'}
              </button>

              <button
                className="btn btn-danger"
                onClick={clearFlightArea}
              >
                Clear
              </button>
            </div>
          </div>
          <WaypointList
            waypoints={waypoints}
            picturePoints={picturePoints}
          />
        </div>

        <div className="col-12">
          <StitchedImage image={image} />
        </div>
      </div>
    </div>
  )
}
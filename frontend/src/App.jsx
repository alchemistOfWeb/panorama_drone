import { useEffect, useState } from 'react'

import socket from './api/socket'

import LiveMap from './components/LiveMap'
import StatusIndicators from './components/StatusIndicators'
import StitchedImage from './components/StitchedImage'
import TaskProgress from './components/TaskProgress'
import TelemetryPanel from './components/TelemetryPanel'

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
  const [missionSettings, setMissionSettings] = useState({
    altitude: 30,
    overlap: 70,
    speed: 5,
  })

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
      area: flightArea,
      settings: missionSettings,
    }

    await fetch('http://localhost:8000/calculate-flight-path', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    })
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
          />
        </div>

        <div className="col-lg-3 d-flex flex-column gap-3">
          <TaskProgress progress={progress} />

          <div className="card">
            <div className="card-body d-flex flex-column gap-2">
              <h5>Mission</h5>

              <input
                type="number"
                className="form-control"
                placeholder="Altitude"
                value={missionSettings.altitude}
                onChange={(e) =>
                  setMissionSettings({
                    ...missionSettings,
                    altitude: Number(e.target.value),
                  })
                }
              />

              <input
                type="number"
                className="form-control"
                placeholder="Overlap"
                value={missionSettings.overlap}
                onChange={(e) =>
                  setMissionSettings({
                    ...missionSettings,
                    overlap: Number(e.target.value),
                  })
                }
              />

              <input
                type="number"
                className="form-control"
                placeholder="Speed"
                value={missionSettings.speed}
                onChange={(e) =>
                  setMissionSettings({
                    ...missionSettings,
                    speed: Number(e.target.value),
                  })
                }
              />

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
        </div>

        <div className="col-12">
          <StitchedImage image={image} />
        </div>
      </div>
    </div>
  )
}
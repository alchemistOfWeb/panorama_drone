export default function TelemetryPanel({ telemetry }) {
  return (
    <div className="card h-100">
      <div className="card-body">
        <h5>Telemetry</h5>

        <div>Lat: {telemetry.lat}</div>
        <div>Lng: {telemetry.lng}</div>
        <div>Altitude: {telemetry.altitude}</div>
        <div>Speed: {telemetry.speed}</div>
        <div>Heading: {telemetry.heading}</div>
      </div>
    </div>
  )
}
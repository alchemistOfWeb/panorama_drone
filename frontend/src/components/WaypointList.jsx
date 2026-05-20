export default function WaypointList({
  waypoints,
  picturePoints,
}) {
  return (
    <div className="card">
      <div className="card-body">
        <h5>Waypoints</h5>

        {waypoints.map((point, index) => (
          <div key={index}>
            #{index + 1} | {point.lat} |{' '}
            {point.lng}
          </div>
        ))}

        <hr />

        <h5>Picture points</h5>

        {picturePoints.map((point, index) => (
          <div key={index}>
            #{index + 1} | {point.lat} |{' '}
            {point.lng}
          </div>
        ))}
      </div>
    </div>
  )
}
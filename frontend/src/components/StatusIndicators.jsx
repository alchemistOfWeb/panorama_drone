export default function StatusIndicators({ status }) {
  return (
    <div className="card">
      <div className="card-body d-flex gap-3">
        <div>
          Drone:
          <span className={status.drone ? 'text-success' : 'text-danger'}>
            {status.drone ? ' ONLINE' : ' OFFLINE'}
          </span>
        </div>

        <div>
          Camera:
          <span className={status.camera ? 'text-success' : 'text-danger'}>
            {status.camera ? ' READY' : ' ERROR'}
          </span>
        </div>

        <div>
          GPS:
          <span className={status.gps ? 'text-success' : 'text-danger'}>
            {status.gps ? ' OK' : ' LOST'}
          </span>
        </div>
      </div>
    </div>
  )
}
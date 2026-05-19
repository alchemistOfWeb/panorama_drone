export default function TaskProgress({ progress }) {
  return (
    <div className="card">
      <div className="card-body">
        <h5>Task Progress</h5>

        <div className="progress">
          <div
            className="progress-bar"
            style={{ width: `${progress}%` }}
          >
            {progress}%
          </div>
        </div>
      </div>
    </div>
  )
}
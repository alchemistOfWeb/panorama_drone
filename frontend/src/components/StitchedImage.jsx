export default function StitchedImage({
  panoramaUrl,
}) {
  return (
    <div className="card">
      <div className="card-body">
        <h5>Panorama</h5>

        {!panoramaUrl && (
          <div>No panorama yet</div>
        )}

        {panoramaUrl && (
          <img
            src={panoramaUrl}
            alt="panorama"
            className="img-fluid"
          />
        )}
      </div>
    </div>
  )
}
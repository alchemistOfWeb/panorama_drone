export default function StitchedImage({ image }) {
  return (
    <div className="card h-100">
      <div className="card-body">
        <h5>Panorama</h5>

        {image && (
          <img
            src={image}
            alt="panorama"
            className="img-fluid"
          />
        )}
      </div>
    </div>
  )
}
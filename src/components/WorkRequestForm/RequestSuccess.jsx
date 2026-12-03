export default function RequestSuccess({ message }) {
  return (
    <div className="alert alert-success mt-3 mb-0" role="status">
      <strong className="d-block mb-1">
        <span aria-hidden="true">✓ </span>
        Tak for din forespørgsel!
      </strong>
      {message}
    </div>
  );
}
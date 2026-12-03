export default function ErrorBanner({ errorMessage }) {
  if (!errorMessage) return null;

  return (
    <div className="alert alert-danger" role="alert">
      {errorMessage}
    </div>
  );
}
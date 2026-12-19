
//ErrorBanner er en genbrugelig funktionskomponent
//modtager fejlbeskeden som en props gennem destructing
// service:setError("Ydelserne kunne ikke hentes.");

export default function ErrorBanner({ errorMessage }) {
  if (!errorMessage) return null;

  return (
    <div className="alert alert-danger" role="alert"> {/* Bootstrap */}
      {errorMessage}
    </div>
  );
}
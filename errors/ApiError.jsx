// ApiError arver fra JavaScripts indbyggede Error-klasse.
export default class ApiError extends Error {
  constructor(status, message) {
    // Sender fejlbeskeden til Error, så den kan læses med error.message.
    super(message);

    // Giver fejlen navnet ApiError.
    this.name = "ApiError";

    // Gemmer HTTP-statuskoden, så den kan læses med error.status.
    this.status = status;
  }
}
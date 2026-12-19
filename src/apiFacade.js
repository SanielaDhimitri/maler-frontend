//JS-modul,har funk der kommuniker med API.
import ApiError from "../errors/ApiError.jsx";
export const BASE_URL = "https://api.dhmalerogbyggeservice.dk/api";
const TOKEN_KEY = "jwtToken";



// Gemmer JWT-token efter login.
function saveJwtToken(jwt) {
  if (typeof window !== "undefined" && jwt) {
    localStorage.setItem(TOKEN_KEY, jwt);
  }
}

// Henter den gemte JWT-token.
function readJwtToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

// Læser oplysningerne i JWT-tokenens payload.
function decodeJwtPayload(token) {
  const parts = token.split(".");

  if (parts.length !== 3) {
    throw new Error("Ugyldigt JWT-format.");
  }

  const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
  const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

// Henter brugernavn og roller til visning i React.
export function unpackToken() {
  const token = readJwtToken();

  if (!token) {
    throw new Error("Du skal logge ind først.");
  }

  const payload = decodeJwtPayload(token);
  const { username = null, roles = "" } = payload;

  return {
    username,
    roles: Array.isArray(roles)
      ? roles
      : String(roles ?? "").split(/[\s,]+/).filter(Boolean),
  };
}

// Sender email og adgangskode til backend og gemmer JWT-tokenen.
export async function login(credentials) {
  //1.Pending – Venter på svar
  const response = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });
//3. Rejected – Der opstår en fejl
if (!response.ok) {
  throw new ApiError(
    response.status,
    `Login mislykkedes (${response.status}).`, //fx=Login mislykkedes (401)
  );
}
//2.Fulfilled – Modtager svar
  const data = await response.json();
  const jwt = data?.token ?? data?.jwt ?? data?.accessToken;

  if (!jwt) {
    throw new Error("Login-svaret mangler en JWT-token.");
  }
//Gemmer JWT-token
  saveJwtToken(jwt);
  return data;
}

// Sender en forespørgsel til projektets API.
export async function fetchFromServer(endpoint, options = {}) {
  const {
    includeAuth = true, //JWT bruges som standard.
    jwt: providedJwt, //gemmer det modtagne JWT
    method: optionMethod = "GET",
    headers: optionHeaders,//info
    body: optionBody,//data, der skal sendes.
    ...restOptions
  } = options;

  const method = optionMethod.toUpperCase();
  const headers = new Headers(optionHeaders);

  if (includeAuth) {
    const token = providedJwt ?? readJwtToken();

    if (!token) {
      throw new Error("Du skal logge ind først.");
    }

    headers.set("Authorization", `Bearer ${token}`);
  }

  const requestOptions = { ...restOptions, method, headers };
  const hasBody = optionBody != null && method !== "GET" && method !== "HEAD";

  if (hasBody) {
    if (optionBody instanceof FormData || typeof optionBody === "string") {
      requestOptions.body = optionBody;
    } else {
      if (!headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
      }
      requestOptions.body = JSON.stringify(optionBody);
    }
  }

  const path = endpoint.replace(/^\/+/, "");
  const response = await fetch(`${BASE_URL}/${path}`, requestOptions);

if (!response.ok) {
  const message = await response.text();

  throw new ApiError(
    response.status,
    message || `API-kald mislykkedes (${response.status}).`,  // Fx "API-kald mislykkedes (500)
  );
}

  if (response.status === 204) return null;// 

  const contentType = response.headers.get("content-type") ?? "";
  return contentType.includes("application/json")
    ? response.json()
    : response.text();
}

export default {
  login: (email, password) => login({ email, password }),
  fetchData: (endpoint, signal) => fetchFromServer(endpoint, { signal }),
  getToken: readJwtToken,
  setToken: saveJwtToken,
  loggedIn: () => readJwtToken() !== null,
  logout: () => localStorage.removeItem(TOKEN_KEY),
  getTokenData: () => {
    try {
      return decodeJwtPayload(readJwtToken());
    } catch {
      return null;
    }
  },
  getUserRoles: () => (readJwtToken() ? unpackToken().roles : []),
  hasUserAccess: (role) =>
    readJwtToken() !== null && unpackToken().roles.includes(role),
  unpackToken,
  fetchFromServer,
};
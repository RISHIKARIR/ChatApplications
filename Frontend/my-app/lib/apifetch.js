const BaseUrl = process.env.NEXT_PUBLIC_BACKEND_URL;

export async function Apifetch(url, options = {}) {
  const isFormData = options?.body instanceof FormData;

  const defaultHeaders = isFormData ? {} : { "content-type": "application/json" };
  const headers = {
    "ngrok-skip-browser-warning": "true",
    ...defaultHeaders,
    ...(options?.headers || {}),
  };


  console.log(BaseUrl,"Base urlll");


  let response = await fetch(`${BaseUrl}/${url}`, {
    ...options,
    headers,
    credentials: "include",
  });

  if (response.status === 401) {
    try {
      const refreshResponse = await fetch(`${BaseUrl}/auth/generateAccess`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        credentials: "include",
      });

      if (!refreshResponse.ok) {
        if (typeof window !== "undefined" && window.location.pathname !== "/login") {
          window.location.href = "/login";
        }
        return response;
      }

      response = await fetch(`${BaseUrl}/${url}`, {
        ...options,
        headers,
        credentials: "include",
      });
    } catch (refreshErr) {
      console.error("Token refresh failed:", refreshErr);
      if (typeof window !== "undefined" && window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
  }

  return response;
}

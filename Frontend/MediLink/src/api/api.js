// src/api/api.js

/**
 * Central API configuration file.
 * 
 * All API requests use the same BASE_URL
 * and all helpers automatically attach credentials.
 */

export const BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.trim() || "http://localhost:5000";

/**
 * Universal JSON response handler.
 */
const handleResponse = async (res) => {
  let text = await res.text();
  let data;

  try {
    data = JSON.parse(text);
  } catch {
    data = { message: text };
  }

  if (!res.ok) throw new Error(data.message || "API Error");
  return data;
};

/**
 * GET request helper
 */
export const apiGet = async (endpoint) => {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method: "GET",
    credentials: "include",
  });

  return handleResponse(res);
};

/**
 * POST request helper
 */
export const apiPost = async (endpoint, body = {}) => {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(body),
  });

  return handleResponse(res);
};

/**
 * PATCH request helper
 */
export const apiPatch = async (endpoint, body = {}) => {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(body),
  });

  return handleResponse(res);
};

/**
 * PUT request helper
 */
export const apiPut = async (endpoint, body = {}) => {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(body),
  });

  return handleResponse(res);
};

/**
 * DELETE request helper
 */
export const apiDelete = async (endpoint) => {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method: "DELETE",
    credentials: "include",
  });

  return handleResponse(res);
};

/**
 * Convenience wrapper for POST with credentials.
 * (Used by AddDoctors.jsx)
 */
export const postWithCreds = async (path, body) => {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(body),
  });

  return handleResponse(res);
};

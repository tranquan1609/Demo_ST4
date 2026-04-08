/**
 * High-level API helpers for the travel UI (uses shared fetch in lib/api).
 */
import { api, getToken, setToken } from "../lib/api";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:3000/api";

/**
 * @param {{ page?: number, pageSize?: number, q?: string, needs?: string, scope?: string, category?: string }} params
 */
export async function getTours(params = {}) {
  return api("/tours", { query: params });
}

export async function getPromotions() {
  return api("/promotions");
}

export async function login({ username, password }) {
  const res = await api("/auth/login", {
    method: "POST",
    body: { username, password },
  });
  if (res.data?.token) setToken(res.data.token);
  return res;
}

export async function register(body) {
  return api("/auth/register", { method: "POST", body });
}

export async function subscribeNewsletter(email) {
  const trimmed = String(email || "").trim();
  if (!trimmed) throw new Error("Email is required");
  return api("/newsletter", { method: "POST", body: { email: trimmed } });
}

export async function getProfile() {
  return api("/me/profile", { auth: true });
}

/** Admin dashboard: stats, chart series, recent bookings (requires ADMIN JWT). */
export async function getAdminDashboard() {
  return api("/admin/dashboard", { auth: true });
}

/** Admin bookings list (paginated). */
export async function getAdminBookings(query = {}) {
  return api("/admin/bookings", { auth: true, query });
}

// Locations CRUD
export async function getAdminLocations(query = {}) {
  return api("/admin/locations", { auth: true, query });
}
export async function createAdminLocation(body) {
  return api("/admin/locations", { method: "POST", auth: true, body });
}
export async function updateAdminLocation(id, body) {
  return api(`/admin/locations/${id}`, { method: "PATCH", auth: true, body });
}
export async function deleteAdminLocation(id) {
  return api(`/admin/locations/${id}`, { method: "DELETE", auth: true });
}

// Tours CRUD
export async function getAdminTours(query = {}) {
  return api("/admin/tours", { auth: true, query });
}
export async function createAdminTour(body) {
  return api("/admin/tours", { method: "POST", auth: true, body });
}
export async function updateAdminTour(id, body) {
  return api(`/admin/tours/${id}`, { method: "PATCH", auth: true, body });
}

function postAdminMultipart(path, file) {
  const url = `${API_BASE}${path}`;
  const fd = new FormData();
  fd.append("file", file);
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  return fetch(url, { method: "POST", headers, body: fd, cache: "no-store" }).then(async (res) => {
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || "Upload thất bại");
    return data;
  });
}

/** Ảnh bìa tạm (khi thêm tour mới): JPG/PNG/WebP/GIF, tối đa 5MB. */
export async function uploadAdminTourCoverDraft(file) {
  return postAdminMultipart("/admin/tours/upload-cover", file);
}

/** Ảnh bìa tour đã có ID: cập nhật DB và xóa ảnh cũ trên server nếu do hệ thống quản lý. */
export async function uploadAdminTourCover(tourId, file) {
  return postAdminMultipart(`/admin/tours/${tourId}/cover`, file);
}

/** Upload a .glb file (max 50MB). Requires admin JWT. */
export async function uploadAdminTourModel3d(tourId, file) {
  return postAdminMultipart(`/admin/tours/${tourId}/model3d`, file);
}

export async function deleteAdminTour(id) {
  return api(`/admin/tours/${id}`, { method: "DELETE", auth: true });
}

/** Lịch trình theo ngày (itinerary) của một tour — CRUD. */
export async function getAdminTourItinerary(tourId) {
  return api(`/admin/tours/${tourId}/itinerary`, { auth: true });
}
export async function addAdminTourItineraryDay(tourId, body) {
  return api(`/admin/tours/${tourId}/itinerary`, { method: "POST", auth: true, body });
}
export async function updateAdminTourItineraryDay(tourId, dayId, body) {
  return api(`/admin/tours/${tourId}/itinerary/${dayId}`, { method: "PATCH", auth: true, body });
}
export async function deleteAdminTourItineraryDay(tourId, dayId) {
  return api(`/admin/tours/${tourId}/itinerary/${dayId}`, { method: "DELETE", auth: true });
}

// Schedules CRUD
export async function getAdminSchedules() {
  return api("/admin/schedules", { auth: true });
}
export async function createAdminSchedule(body) {
  return api("/admin/schedules", { method: "POST", auth: true, body });
}
export async function updateAdminSchedule(id, body) {
  return api(`/admin/schedules/${id}`, { method: "PATCH", auth: true, body });
}
export async function deleteAdminSchedule(id) {
  return api(`/admin/schedules/${id}`, { method: "DELETE", auth: true });
}

// Promotions CRUD
export async function getAdminPromotions(query = {}) {
  return api("/admin/promotions", { auth: true, query });
}
export async function createAdminPromotion(body) {
  return api("/admin/promotions", { method: "POST", auth: true, body });
}
export async function updateAdminPromotion(id, body) {
  return api(`/admin/promotions/${id}`, { method: "PATCH", auth: true, body });
}
export async function deleteAdminPromotion(id) {
  return api(`/admin/promotions/${id}`, { method: "DELETE", auth: true });
}

// Gifts CRUD (delete maps to deactivate endpoint in backend)
export async function getAdminGifts() {
  return api("/admin/gifts", { auth: true });
}
export async function createAdminGift(body) {
  return api("/admin/gifts", { method: "POST", auth: true, body });
}
export async function updateAdminGift(id, body) {
  return api(`/admin/gifts/${id}`, { method: "PATCH", auth: true, body });
}
export async function deleteAdminGift(id) {
  return api(`/admin/gifts/${id}/deactivate`, { method: "POST", auth: true });
}


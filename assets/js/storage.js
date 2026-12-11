"use strict";

// Tiện ích nhỏ dùng chung; dữ liệu vẫn ở trình duyệt, không phải backend.
function readFilmStorage(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || "null") ?? fallback; }
  catch { return fallback; }
}
function writeFilmStorage(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch { throw new Error("Không lưu được dữ liệu. Hãy kiểm tra quyền lưu trữ của trình duyệt."); }
}
function currentFilmUser() {
  const user = readFilmStorage("currentUser", null);
  return user && typeof user.username === "string" && typeof user.email === "string" ? user : null;
}

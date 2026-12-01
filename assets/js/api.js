"use strict";
// BƯỚC 2: Fetch và chuẩn hóa dữ liệu, không render trong file này.
const FilmAPI = (() => {
  async function request(path) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(new URL(path, FILM_CONFIG.baseURL), { signal: controller.signal });
      if (response.status === 404) throw new Error("Không tìm thấy phim hoặc dữ liệu này.");
      if (response.status === 429) throw new Error("Nguồn đang nhận nhiều yêu cầu. Chờ một chút rồi thử lại.");
      if (!response.ok) throw new Error(`Không tải được dữ liệu phim (HTTP ${response.status}).`);
      return await response.json();
    } catch (error) {
      if (error.name === "AbortError") throw new Error("Kết nối quá lâu, hãy thử lại.");
      throw error;
    } finally { clearTimeout(timer); }
  }
  function normalize(show) {
    if (!show || !Number.isInteger(show.id) || show.id < 1 || typeof show.name !== "string") throw new Error("Dữ liệu phim không hợp lệ.");
    // Summary của nguồn có HTML. Chỉ lấy chữ rồi đưa vào textContent khi render.
    const parsed = new DOMParser().parseFromString(`<!doctype html><html><body>${show.summary || ""}</body></html>`, "text/html");
    parsed.querySelectorAll("script,style").forEach(element => element.remove());
    return {
      id: show.id, name: show.name, image: show.image?.original || show.image?.medium,
      genres: Array.isArray(show.genres) ? show.genres.filter(genre => typeof genre === "string") : [],
      year: show.premiered?.slice(0, 4) || "Chưa rõ năm",
      rating: Number.isFinite(show.rating?.average) ? show.rating.average : null,
      summary: parsed.body.textContent.trim() || "Nguồn chưa có mô tả.",
      language: show.language || "Chưa có thông tin", status: show.status || "Chưa có thông tin",
      runtime: show.averageRuntime || show.runtime || null,
      url: show.url,
      cast: Array.isArray(show._embedded?.cast) ? show._embedded.cast : []
    };
  }
  async function list(query = "") {
    const term = query.trim();
    if (term.length > 80) throw new Error("Tên tìm kiếm tối đa 80 ký tự.");
    const data = await request(term ? `search/shows?q=${encodeURIComponent(term)}` : "shows?page=0");
    if (!Array.isArray(data)) throw new Error("API không trả về danh sách phim.");
    // search trả [{score, show}], danh sách mặc định trả [show].
    return data.map(item => normalize(term ? item.show : item));
  }
  async function detail(id) {
    if (!/^[1-9]\d{0,7}$/.test(String(id))) throw new Error("ID không hợp lệ. Hãy chọn phim từ danh sách.");
    const show = await request(`shows/${id}?embed=cast`);
    if (show?.id !== Number(id)) throw new Error("Nguồn trả sai ID phim.");
    return normalize(show);
  }
  async function episodes(id) {
    if (!/^[1-9]\d{0,7}$/.test(String(id))) throw new Error("ID phim không hợp lệ.");
    const data = await request(`shows/${id}/episodes`);
    if (!Array.isArray(data)) throw new Error("Nguồn không trả về danh sách tập.");
    return data.filter(item => item && Number.isInteger(item.id)).map(item => ({
      id: item.id, name: item.name || "Chưa có tên tập", season: item.season,
      number: item.number, airdate: item.airdate || "Chưa rõ ngày", runtime: item.runtime
    }));
  }
  // TVmaze không có endpoint gợi ý tương tự: lọc trong trang thư viện mẫu.
  async function related(film) {
    const shows = await list();
    return shows.filter(show => show.id !== film.id && show.genres.some(genre => film.genres.includes(genre))).slice(0, 4);
  }
  return { list, detail, episodes, related };
})();

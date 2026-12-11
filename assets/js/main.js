"use strict";
// Code dùng chung; bỏ các TODO giỏ hàng/giá tiền của template shop cũ.
document.addEventListener('DOMContentLoaded', () => {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.navbar .nav-link').forEach(link => {
    const active = link.getAttribute('href') === (page === 'product-detail.html' ? 'products.html' : page);
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page');
  });
  try {
    const user = currentFilmUser();
    const nav = document.getElementById('account-nav');
    if (user && typeof user.username === 'string' && nav) {
      const name = document.createElement('span');
      name.className = 'small account-name'; name.textContent = user.username;
      const logout = document.createElement('button');
      logout.className = 'btn btn-outline-light'; logout.textContent = 'Đăng xuất';
      logout.addEventListener('click', () => {
        try { localStorage.removeItem('currentUser'); location.reload(); }
        catch { logout.textContent = 'Không lưu được'; }
      });
      nav.replaceChildren(name, logout);
    }
  } catch { /* JSON hỏng không làm vỡ trang phim. */ }
  // Mỗi form được xử lý ở file riêng để không gắn sự kiện submit trùng nhau.
});

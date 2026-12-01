"use strict";

const contactForm = document.getElementById("contact-form");
contactForm.addEventListener("submit", event => {
  event.preventDefault();
  const feedback = document.getElementById("contact-feedback");
  try {
    if (!contactForm.reportValidity()) return;
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const topic = document.getElementById("topic").value.trim();
    const message = document.getElementById("message").value.trim();
    if (name.length < 2 || name.length > 60) throw new Error("Họ tên cần từ 2 đến 60 ký tự.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) throw new Error("Email chưa hợp lệ.");
    if (topic.length < 3 || topic.length > 120) throw new Error("Chủ đề cần từ 3 đến 120 ký tự.");
    if (message.length < 10 || message.length > 1000) throw new Error("Nội dung cần từ 10 đến 1.000 ký tự.");
    const saved = readFilmStorage("filmverse-messages", []);
    const messages = Array.isArray(saved) ? saved : [];
    messages.push({ name, email, topic, message, date: new Date().toISOString() });
    writeFilmStorage("filmverse-messages", messages);
    feedback.textContent = "Đã lưu lời nhắn demo trên trình duyệt. Chưa gửi email hoặc gửi đến máy chủ.";
    feedback.className = "notice-success mt-3";
    contactForm.reset();
  } catch (error) { feedback.className = "notice-error mt-3"; feedback.textContent = error.message; }
});

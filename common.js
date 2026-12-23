// ===== Các hàm dùng chung cho mọi trang =====

const APOD_URL = "https://science.nasa.gov/wp-json/wp/v2/apod-basic";
const LIBRARY_URL = "https://images-api.nasa.gov";

// ----- Firebase -----
// Nếu chưa điền cấu hình thì các trang xem ảnh vẫn chạy được
const hasFirebase = typeof firebase !== "undefined" && !firebaseConfig.apiKey.startsWith("DIEN_");
let auth = null;
let db = null;
if (hasFirebase) {
  firebase.initializeApp(firebaseConfig);
  auth = firebase.auth();
  db = firebase.firestore();
}

// ----- Thanh menu -----
function renderHeader() {
  const links = [
    ["index.html", "Hôm nay"],
    ["gallery.html", "Kho ảnh"],
    ["archive-date.html", "Theo ngày"],
    ["collection.html", "Bộ sưu tập"],
    ["notes.html", "Ghi chú"],
    ["about.html", "Giới thiệu"]
  ];
  const current = location.pathname.split("/").pop() || "index.html";

  const nav = createEl("nav", "container");
  nav.appendChild(createLink("index.html", "Khám phá Vũ trụ", "logo"));
  links.forEach(function (item) {
    nav.appendChild(createLink(item[0], item[1], current === item[0] ? "active" : ""));
  });

  const box = createEl("span", "user");
  box.appendChild(createLink("login.html", "Đăng nhập"));
  box.appendChild(createLink("register.html", "Đăng ký"));
  nav.appendChild(box);
  document.getElementById("header").replaceChildren(nav);
}

// ----- Tạo phần tử (dùng textContent để tránh chèn mã độc) -----
function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

function createLink(href, text, className) {
  const a = createEl("a", className, text);
  a.href = href;
  return a;
}

function showMessage(text, isError) {
  const el = document.getElementById("message");
  el.textContent = text;
  el.classList.toggle("error", Boolean(isError));
  el.classList.toggle("loading", text.startsWith("Đang"));   // hiện vòng xoay
}

// ----- Ngày tháng -----
function toDateString(date) {          // Date -> "YYYY-MM-DD" (theo giờ máy)
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return date.getFullYear() + "-" + m + "-" + d;
}

function normalizeDate(value) {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10);
  if (/^\d{6}$/.test(value)) {         // dạng YYMMDD
    const year = (value.slice(0, 2) >= "95" ? "19" : "20") + value.slice(0, 2);
    return year + "-" + value.slice(2, 4) + "-" + value.slice(4, 6);
  }
  const date = new Date(value);
  return isNaN(date) ? "" : toDateString(date);
}

// API trả về một số trường dạng HTML, cần lấy phần chữ
function htmlToText(html) {
  const doc = new DOMParser().parseFromString(html || "", "text/html");
  return doc.body.textContent.replace(/\s+/g, " ").trim();
}

// ----- Gọi API -----
async function getJSON(url) {
  const response = await fetch(url);
  if (response.status === 404) throw new Error("Không tìm thấy dữ liệu.");
  if (!response.ok) throw new Error("Máy chủ NASA báo lỗi " + response.status + ".");
  return response.json();
}

// date = "YYYY-MM-DD", bỏ trống = ảnh mới nhất
async function getApod(date) {
  let data;
  if (date) {
    const code = date.slice(2).replaceAll("-", "");   // YYMMDD
    data = await getJSON(APOD_URL + "/" + code);
  } else {
    data = await getJSON(APOD_URL + "?per_page=1");
  }
  if (Array.isArray(data)) data = data[0];
  if (!data) throw new Error("Chưa có ảnh cho ngày này.");
  return convertApod(data, date);
}

// Tìm địa chỉ video nằm trong đoạn HTML của APOD
function findVideo(html) {
  const doc = new DOMParser().parseFromString(html || "", "text/html");
  const area = doc.querySelector("center") || doc;   // khối đầu tiên chứa ảnh/video
  // Ưu tiên file video, sau đó mới đến video nhúng (YouTube, Vimeo)
  const file = area.querySelector("video source[src], video[src]");
  const frame = area.querySelector("iframe[src]");
  const media = file || frame;
  if (!media) return null;

  // Đổi đường dẫn thiếu "https://" thành đường dẫn đầy đủ
  const url = new URL(media.getAttribute("src"), "https://science.nasa.gov/");
  url.protocol = "https:";
  return { url: url.href, isFile: Boolean(file) };
}

// Đổi dữ liệu APOD về dạng chung của website
function convertApod(data, requestedDate) {
  const date = requestedDate || normalizeDate(data.date);
  const video = findVideo(data.basic_html);
  return {
    id: "apod-" + date,
    type: "apod",
    title: htmlToText(data.title),
    date: date,
    image: data.hdurl || "",
    hd: data.hdurl || "",
    video: video,
    source: data.permalink || data.url || "",
    description: htmlToText(data.explanation),
    credit: htmlToText(data.copyright || data.credit)
  };
}

// Đổi dữ liệu Image Library về dạng chung
function convertLibrary(item) {
  const data = item.data[0];
  return {
    id: "nasa-" + encodeURIComponent(data.nasa_id),
    nasaId: data.nasa_id,
    type: "library",
    title: data.title || "Không có tiêu đề",
    date: normalizeDate(data.date_created),
    image: item.links && item.links[0] ? item.links[0].href.replaceAll(" ", "%20") : "",
    description: htmlToText(data.description),
    credit: data.photographer || data.center || "NASA"
  };
}

function detailLink(item) {
  if (item.type === "apod") return "image-detail.html?date=" + item.date;
  return "image-detail.html?id=" + encodeURIComponent(item.nasaId);
}

// ----- Hiển thị chi tiết một ảnh (dùng ở 3 trang) -----
function renderDetail(box, item) {
  box.replaceChildren();

  if (item.video) {
    const player = createEl(item.video.isFile ? "video" : "iframe", "media");
    if (item.video.isFile) {
      player.controls = true;
      player.playsInline = true;
    } else {
      player.allowFullscreen = true;
      player.referrerPolicy = "strict-origin-when-cross-origin";  // YouTube yêu cầu
      player.title = item.title;
    }
    player.src = item.video.url;
    box.appendChild(player);
  } else if (item.image) {
    const img = createEl("img", "media");
    img.src = item.image;
    img.alt = item.title;
    box.appendChild(img);
  }

  const body = createEl("div", "body");
  body.appendChild(createEl("h2", "", item.title));
  body.appendChild(createEl("p", "meta", item.date + (item.credit ? " · " + item.credit : "")));
  body.appendChild(createEl("p", "", item.description));

  const actions = createEl("div", "actions");
  const saveBtn = createEl("button", "", "Lưu vào bộ sưu tập");
  saveBtn.onclick = function () { saveItem(item, saveBtn); };
  actions.appendChild(saveBtn);
  [[item.hd, "Mở ảnh HD"], [item.source, "Xem trên NASA"]].forEach(function (link) {
    if (link[0]) {
      const a = createLink(link[0], link[1], "button secondary");
      a.target = "_blank";
      a.rel = "noopener";
      actions.appendChild(a);
    }
  });
  body.appendChild(actions);
  box.appendChild(body);
}

// ----- Thẻ ảnh trong lưới -----
function createCard(item) {
  const card = createEl("div", "card");
  const link = createLink(detailLink(item), "");
  if (item.image) {
    const img = createEl("img");
    img.src = item.image;
    img.alt = item.title;
    img.loading = "lazy";
    link.appendChild(img);
  }
  link.appendChild(createEl("h3", "", item.title));
  card.appendChild(link);
  const label = item.type === "apod" ? "APOD" : "Kho ảnh";
  card.appendChild(createEl("p", "meta", label + " · " + item.date));
  return card;
}

// ----- Firestore: mỗi người dùng có dữ liệu riêng -----
function userData(name) {
  return db.collection("users").doc(auth.currentUser.uid).collection(name);
}

// Firebase cần biết "ai" đang lưu dữ liệu.
// Dùng đăng nhập ẩn danh nên người dùng không phải nhập gì.
function signInGuest() {
  return new Promise(function (resolve, reject) {
    const stop = auth.onAuthStateChanged(function (user) {
      stop();   // chỉ cần kiểm tra một lần
      if (user) resolve();
      else auth.signInAnonymously().then(resolve, reject);
    });
  });
}

async function saveItem(item, button) {
  if (!auth) return alert("Chưa cấu hình Firebase (xem README.md).");
  button.disabled = true;
  try {
    await signInGuest();
    const data = Object.assign({}, item);
    data.createdAt = firebase.firestore.FieldValue.serverTimestamp();
    await userData("collection").doc(item.id).set(data);
    button.textContent = "Đã lưu ✓";
  } catch (error) {
    alert("Lưu thất bại: " + error.message);
    button.disabled = false;
  }
}

// Trang cần dữ liệu Firestore: đăng nhập ẩn danh rồi mới tải
async function withUser(callback) {
  if (!auth) return showMessage("Chưa cấu hình Firebase (xem README.md).", true);
  try {
    await signInGuest();
    callback();
  } catch (error) {
    showMessage("Không kết nối được Firebase: " + error.message, true);
  }
}

// Chạy ngay khi tải trang
renderHeader();

// Trang chủ: ảnh APOD mới nhất và ảnh các ngày trước
async function loadToday() {
  try {
    const item = await getApod();
    renderDetail(document.getElementById("apod"), item);
    showMessage("");
  } catch (error) {
    showMessage("Không tải được ảnh: " + error.message, true);
  }
}

async function loadRecent() {
  try {
    const data = await getJSON(APOD_URL + "?per_page=7");
    const recent = document.getElementById("recent");
    // slice(1): bỏ ảnh mới nhất vì đã hiện ở trên
    data.slice(1).forEach(function (row) {
      recent.appendChild(createCard(convertApod(row)));
    });
    document.getElementById("recentTitle").hidden = false;
  } catch (error) {
    console.log("Không tải được ảnh gần đây:", error);
  }
}

loadToday();
loadRecent();

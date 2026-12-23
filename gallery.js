// Tìm ảnh trong NASA Image Library, có phân trang
const PAGE_SIZE = 12;
const keywordInput = document.getElementById("keyword");
const results = document.getElementById("results");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
let keyword = "";
let page = 1;

async function search() {
  results.replaceChildren();
  prevBtn.hidden = nextBtn.hidden = true;
  document.getElementById("pageInfo").textContent = "";
  showMessage("Đang tìm...");

  const params = new URLSearchParams({
    q: keyword, media_type: "image", page: page, page_size: PAGE_SIZE
  });
  try {
    const data = await getJSON(LIBRARY_URL + "/search?" + params);
    const items = data.collection.items;
    const total = data.collection.metadata.total_hits;
    if (items.length === 0) return showMessage("Không có ảnh nào phù hợp.");

    showMessage("Tìm thấy " + total + " ảnh.");
    items.forEach(function (item) {
      results.appendChild(createCard(convertLibrary(item)));
    });
    document.getElementById("pageInfo").textContent = "Trang " + page;
    prevBtn.hidden = page === 1;
    nextBtn.hidden = page * PAGE_SIZE >= total;
    // Lưu lại để khi bấm "Quay lại" không mất kết quả
    history.replaceState(null, "", "?q=" + encodeURIComponent(keyword) + "&page=" + page);
  } catch (error) {
    showMessage("Lỗi tìm kiếm: " + error.message, true);
  }
}

document.getElementById("searchForm").addEventListener("submit", function (event) {
  event.preventDefault();
  keyword = keywordInput.value.trim();
  page = 1;
  if (keyword) search();
});
// Bấm vào từ khóa gợi ý
document.querySelectorAll("#chips button").forEach(function (button) {
  button.onclick = function () {
    keyword = keywordInput.value = button.value;
    page = 1;
    search();
  };
});
prevBtn.onclick = function () { page--; search(); };
nextBtn.onclick = function () { page++; search(); };

const query = new URLSearchParams(location.search);
keyword = query.get("q") || "nebula";
page = Number(query.get("page")) || 1;
keywordInput.value = keyword;
search();

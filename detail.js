// Chi tiết ảnh: ?date=YYYY-MM-DD (APOD) hoặc ?id=nasa_id (kho ảnh)
async function getLibraryItem(nasaId) {
  const id = encodeURIComponent(nasaId);
  const data = await getJSON(LIBRARY_URL + "/search?nasa_id=" + id);
  if (data.collection.items.length === 0) throw new Error("Không tìm thấy ảnh.");
  const item = convertLibrary(data.collection.items[0]);
  item.hd = item.image;

  // Lấy thêm danh sách file để có ảnh độ phân giải cao
  try {
    const asset = await getJSON(LIBRARY_URL + "/asset/" + id);
    const files = asset.collection.items.map(function (f) {
      return f.href.replace("http://", "https://").replaceAll(" ", "%20");
    });
    const find = function (size) {
      return files.find(function (f) { return f.includes("~" + size + "."); });
    };
    item.hd = find("orig") || find("large") || item.image;
    item.image = find("large") || find("medium") || item.image;
  } catch (error) {
    console.log("Không lấy được ảnh HD:", error);
  }
  return item;
}

async function loadDetail() {
  const query = new URLSearchParams(location.search);
  const date = query.get("date");
  const id = query.get("id");
  try {
    let item;
    if (id) item = await getLibraryItem(id);
    else if (/^\d{4}-\d{2}-\d{2}$/.test(date)) item = await getApod(date);
    else throw new Error("Hãy chọn một ảnh từ Kho ảnh.");
    renderDetail(document.getElementById("detail"), item);
    showMessage("");
  } catch (error) {
    showMessage(error.message, true);
  }
}
loadDetail();

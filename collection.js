// Bộ sưu tập ảnh đã lưu: xem, lọc, xóa
const list = document.getElementById("list");
const filterInput = document.getElementById("filter");
const typeSelect = document.getElementById("type");
let items = [];

function render() {
  const text = filterInput.value.trim().toLowerCase();
  const type = typeSelect.value;
  const shown = items.filter(function (item) {
    return item.title.toLowerCase().includes(text) && (type === "all" || item.type === type);
  });

  list.replaceChildren();
  shown.forEach(function (item) {
    const card = createCard(item);
    const actions = createEl("div", "actions");
    actions.appendChild(createLink("notes.html?image=" + encodeURIComponent(item.id),
      "Viết ghi chú", "button secondary"));
    const removeBtn = createEl("button", "danger", "Xóa");
    removeBtn.onclick = function () { removeItem(item.id); };
    actions.appendChild(removeBtn);
    card.appendChild(actions);
    list.appendChild(card);
  });

  if (items.length === 0) showMessage("Bộ sưu tập đang trống. Hãy lưu ảnh từ trang Hôm nay hoặc Kho ảnh.");
  else showMessage("Hiển thị " + shown.length + "/" + items.length + " ảnh.");
}

async function removeItem(id) {
  if (!confirm("Xóa ảnh này khỏi bộ sưu tập?")) return;
  try {
    await userData("collection").doc(id).delete();
    items = items.filter(function (item) { return item.id !== id; });
    render();
  } catch (error) {
    showMessage("Không xóa được: " + error.message, true);
  }
}

filterInput.oninput = render;
typeSelect.onchange = render;

withUser(async function () {
  try {
    const snapshot = await userData("collection").orderBy("createdAt", "desc").get();
    items = snapshot.docs.map(function (doc) { return doc.data(); });
    render();
  } catch (error) {
    showMessage("Không tải được: " + error.message, true);
  }
});

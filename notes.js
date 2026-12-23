// Ghi chú cá nhân: thêm, sửa, xóa (CRUD)
const form = document.getElementById("noteForm");
const titleInput = document.getElementById("title");
const contentInput = document.getElementById("content");
const imageSelect = document.getElementById("image");
const cancelBtn = document.getElementById("cancelBtn");
const list = document.getElementById("list");
let images = {};      // id -> ảnh trong bộ sưu tập
let editingId = null; // null = đang thêm mới
let ready = false;

async function loadImages() {
  const snapshot = await userData("collection").get();
  snapshot.docs.forEach(function (doc) {
    images[doc.id] = doc.data();
    const option = createEl("option", "", doc.data().title);
    option.value = doc.id;
    imageSelect.appendChild(option);
  });
  // Đến từ nút "Viết ghi chú" ở trang bộ sưu tập
  const chosen = new URLSearchParams(location.search).get("image");
  if (chosen && images[chosen]) imageSelect.value = chosen;
}

async function loadNotes() {
  const snapshot = await userData("notes").orderBy("createdAt", "desc").get();
  list.replaceChildren();
  snapshot.docs.forEach(function (doc) {
    list.appendChild(createNote(doc.id, doc.data()));
  });
  showMessage(snapshot.docs.length === 0 ? "Bạn chưa có ghi chú nào." : "");
}

function createNote(id, note) {
  const card = createEl("div", "card note");
  card.appendChild(createEl("h3", "", note.title));
  card.appendChild(createEl("p", "content", note.content));
  const image = images[note.imageId];
  if (image) card.appendChild(createLink(detailLink(image), "Ảnh: " + image.title));

  const actions = createEl("div", "actions");
  const editBtn = createEl("button", "secondary", "Sửa");
  editBtn.onclick = function () {
    editingId = id;
    titleInput.value = note.title;
    contentInput.value = note.content;
    imageSelect.value = images[note.imageId] ? note.imageId : "";
    document.getElementById("formTitle").textContent = "Sửa ghi chú";
    cancelBtn.hidden = false;
    form.scrollIntoView();
  };
  const removeBtn = createEl("button", "danger", "Xóa");
  removeBtn.onclick = async function () {
    if (!confirm("Xóa ghi chú này?")) return;
    try {
      await userData("notes").doc(id).delete();
      if (editingId === id) resetForm();
      await loadNotes();
    } catch (error) {
      showMessage("Không xóa được: " + error.message, true);
    }
  };
  actions.append(editBtn, removeBtn);
  card.appendChild(actions);
  return card;
}

function resetForm() {
  editingId = null;
  form.reset();
  document.getElementById("formTitle").textContent = "Thêm ghi chú";
  cancelBtn.hidden = true;
}
cancelBtn.onclick = resetForm;

form.addEventListener("submit", async function (event) {
  event.preventDefault();
  if (!ready) return;
  const note = {
    title: titleInput.value.trim(),
    content: contentInput.value.trim(),
    imageId: imageSelect.value
  };
  if (!note.title || !note.content) return showMessage("Vui lòng nhập đủ tiêu đề và nội dung.", true);
  try {
    if (editingId) {
      await userData("notes").doc(editingId).update(note);
    } else {
      note.createdAt = firebase.firestore.FieldValue.serverTimestamp();
      await userData("notes").add(note);
    }
    resetForm();
    await loadNotes();
  } catch (error) {
    showMessage("Không lưu được: " + error.message, true);
  }
});

withUser(async function () {
  try {
    await loadImages();
    await loadNotes();
    ready = true;
  } catch (error) {
    showMessage("Không tải được: " + error.message, true);
  }
});

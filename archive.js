// Tra cứu APOD theo ngày
const FIRST_DAY = "1995-06-16";
const today = toDateString(new Date());
const dateInput = document.getElementById("date");
const box = document.getElementById("apod");
let requestNumber = 0;   // tránh kết quả cũ ghi đè khi bấm liên tục
dateInput.max = today;

async function showDate(date) {
  if (date < FIRST_DAY || date > today) {
    return showMessage("Chỉ có ảnh từ 16/06/1995 đến hôm nay.", true);
  }
  dateInput.value = date;
  box.replaceChildren();
  showMessage("Đang tải ảnh ngày " + date + "...");
  const myRequest = ++requestNumber;
  try {
    const item = await getApod(date);
    if (myRequest !== requestNumber) return;
    renderDetail(box, item);
    showMessage("");
  } catch (error) {
    if (myRequest === requestNumber) showMessage(error.message, true);
  }
}

function moveDay(step) {
  const date = new Date((dateInput.value || today) + "T00:00:00");
  date.setDate(date.getDate() + step);
  showDate(toDateString(date));
}

document.getElementById("dateForm").addEventListener("submit", function (event) {
  event.preventDefault();
  showDate(dateInput.value);
});
document.getElementById("prevDay").onclick = function () { moveDay(-1); };
document.getElementById("nextDay").onclick = function () { moveDay(1); };
document.getElementById("randomDay").onclick = function () {
  const start = new Date(FIRST_DAY + "T00:00:00").getTime();
  const random = start + Math.random() * (Date.now() - start);
  showDate(toDateString(new Date(random)));
};

document.getElementById("dispId").textContent = STUDENT_CONFIG.studentId;
document.getElementById("dispName").textContent = STUDENT_CONFIG.studentName;
document.getElementById("dispUrl").textContent = STUDENT_CONFIG.backendApiUrl;

const outputEl = document.getElementById("output");
const badgeEl = document.getElementById("statusBadge");

function setStatus(text, type) {
  badgeEl.textContent = text;
  badgeEl.className = `badge ${type}`;
}

async function callApi(endpoint) {
  const base = STUDENT_CONFIG.backendApiUrl.replace(/\/$/, "");
  const url = `${base}${endpoint}`;
  setStatus("กำลังส่งคำขอ...", "");
  try {
    const res = await fetch(url);
    const data = await res.json();
    outputEl.textContent = JSON.stringify(data, null, 2);
    if (res.ok) {
      setStatus("เชื่อมต่อสำเร็จ (200 OK)", "ok");
    } else {
      setStatus(`ข้อมูลไม่ผ่านเงื่อนไข (${res.status})`, "error");
    }
  } catch (err) {
    outputEl.textContent = JSON.stringify({ error: err.message, target: url }, null, 2);
    setStatus("เชื่อมต่อไม่สำเร็จ (ตรวจสอบ URL ใน config.js)", "error");
  }
}

document.getElementById("btnCheckin").addEventListener("click", () => {
  const q = `?studentId=${encodeURIComponent(STUDENT_CONFIG.studentId)}&name=${encodeURIComponent(STUDENT_CONFIG.studentName)}`;
  callApi(`/${q}`);
});

document.getElementById("btnLeaderboard").addEventListener("click", () => {
  callApi("/leaderboard");
});

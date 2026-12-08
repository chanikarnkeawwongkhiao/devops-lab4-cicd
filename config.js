// แก้ไขรหัสนิสิต (ขึ้นต้นด้วย 67 หรือ 68) และชื่อ-นามสกุลของตนเอง
const STUDENT_CONFIG = {
  studentId: "68020000",
  studentName: "ใส่ชื่อ-นามสกุล ของตนเอง",
  backendApiUrl: "https://devops-teacher-api.onrender.com"
};

if (typeof module !== "undefined") {
  module.exports = { STUDENT_CONFIG };
}

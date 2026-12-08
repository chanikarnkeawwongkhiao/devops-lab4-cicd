const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { STUDENT_CONFIG } = require('../config.js');

test('1. รหัสนิสิตต้องขึ้นต้นด้วย 67 หรือ 68 และเป็นตัวเลข 8 หลัก', () => {
  assert.match(
    String(STUDENT_CONFIG.studentId),
    /^(67|68)\d{6}$/,
    'รหัสนิสิตต้องขึ้นต้นด้วย 67 หรือ 68 และมีทั้งหมด 8 หลัก (เช่น 67021234 หรือ 68021234)'
  );
});

test('2. ชื่อ-นามสกุล ต้องไม่ใช่ค่าว่าง และต้องไม่ใช่ข้อความตัวอย่างเดิม', () => {
  const name = String(STUDENT_CONFIG.studentName || '').trim();
  assert.ok(name.length > 0, 'กรุณากรอกชื่อ-นามสกุล (ห้ามเป็นค่าว่าง)');
  assert.notEqual(name, 'ใส่ชื่อ-นามสกุล ของตนเอง', 'กรุณาเปลี่ยนข้อความตัวอย่างเป็นชื่อจริงของตนเอง');
});

test('3. backendApiUrl ต้องเป็นลิงก์ของเซิร์ฟเวอร์กลางอาจารย์', () => {
  assert.match(
    STUDENT_CONFIG.backendApiUrl,
    /^https?:\/\/.+/,
    'backendApiUrl ต้องขึ้นต้นด้วย http:// หรือ https://'
  );
});

test('4. ไฟล์หน้าเว็บ index.html, app.js และ Dockerfile ต้องมีอยู่ครบถ้วน', () => {
  assert.equal(fs.existsSync('./index.html'), true);
  assert.equal(fs.existsSync('./app.js'), true);
  assert.equal(fs.existsSync('./Dockerfile'), true);
});

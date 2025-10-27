// routes/extinguishers.js

const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const Extinguisher = require('../models/Extinguisher');
const multer = require('multer'); // ✅ Multer import
const fs = require('fs');
const path = require('path');

// --- 1. Multer (파일 업로드) 설정: 저장소 및 인스턴스 생성 ---
const uploadDir = 'uploads/';
if (!fs.existsSync(uploadDir)){ fs.mkdirSync(uploadDir); }

// 🚨 storage 변수 정의 (upload 인스턴스보다 먼저 정의되어야 함)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir); 
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

// 🚨 upload 인스턴스 정의 (storage 변수 정의 다음에 와야 함)
const upload = multer({ storage: storage });
// --- Multer 설정 끝 ---


// --- 모든 소화기 API는 인증 미들웨어를 통과해야 함 ---
router.use(authMiddleware);

// --- 1. 소화기 등록 API: POST /api/v1/extinguishers ---
router.post('/', upload.single('image'), async (req, res) => {
    // ... (기존 POST 로직은 동일) ...
});

// --- 2. 사용자의 소화기 목록 조회 API: GET /api/v1/extinguishers ---
router.get('/', async (req, res) => {
    // ... (기존 GET 로직은 동일) ...
});

// --- 3. 소화기 삭제 API: DELETE /api/v1/extinguishers/:id ---
router.delete('/:id', async (req, res) => {
    // ... (기존 DELETE 로직은 동일) ...
});

// --- 4. 소화기 수정 API: PUT /api/v1/extinguishers/:id (텍스트/스위치 수정) ---
router.put('/:id', async (req, res) => {
    // ... (기존 PUT 로직은 동일) ...
});

// --- 5. 이미지 업로드 및 수정 API: PUT /api/v1/extinguishers/upload/:id ---
router.put('/upload/:id', upload.single('image'), async (req, res) => {
    // ... (기존 PUT /upload 로직은 동일) ...
});

module.exports = router;
// routes/extinguishers.js

const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const Extinguisher = require('../models/Extinguisher');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

// --- Multer (파일 업로드) 설정 ---
const uploadDir = 'uploads/';
if (!fs.existsSync(uploadDir)){ fs.mkdirSync(uploadDir); }

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir); 
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });
// --- Multer 설정 끝 ---


// --- 모든 소화기 API는 인증 미들웨어를 통과해야 함 ---
router.use(authMiddleware);

// --- 1. 소화기 등록 API: POST /api/v1/extinguishers ---
router.post('/', upload.single('image'), async (req, res) => {
  console.log(`[POST /extinguishers] 핸들러 시작 by ${req.user.username}`);
  const { name, isSoundOn, isLightOn } = req.body;

  if (!name) {
    return res.status(400).json({ message: '소화기 이름을 입력해주세요.' });
  }

  let imagePath = null;
  if (req.file) {
    imagePath = `/${req.file.destination}${req.file.filename}`;
  }

  try {
    const newExtinguisher = new Extinguisher({
      name,
      imagePath: imagePath, // 서버에 저장된 경로
      isSoundOn: isSoundOn === 'true' || isSoundOn === true,
      isLightOn: isLightOn === 'true' || isLightOn === true,
      owner: req.user.id,
    });
    
    await newExtinguisher.save();
    console.log(`[소화기 등록] 성공: ${newExtinguisher.name} by ${req.user.username}`);
    res.status(201).json(newExtinguisher);

  } catch (err) {
    console.error('[POST /extinguishers] Catch 블록 오류:', err.message, err.stack);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// --- 2. 사용자의 소화기 목록 조회 API: GET /api/v1/extinguishers ---
router.get('/', async (req, res) => {
  console.log(`[GET /extinguishers] 핸들러 시작 by ${req.user.username}`);
  try {
    const extinguishers = await Extinguisher.find({ owner: req.user.id })
                                            .sort({ createdAt: -1 });
    console.log(`[GET /extinguishers] DB 조회 완료 (${extinguishers.length}개)`);
    res.status(200).json(extinguishers);
  } catch (err) {
    console.error('[GET /extinguishers] Catch 블록 오류:', err.message, err.stack);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

// --- 3. 소화기 삭제 API: DELETE /api/v1/extinguishers/:id ---
router.delete('/:id', async (req, res) => { /* 이전 코드와 동일 */ });

// --- 4. 소화기 수정 API: PUT /api/v1/extinguishers/:id (텍스트/스위치 수정) ---
router.put('/:id', async (req, res) => { /* 이전 코드와 동일 */ });


// --- ✅ 5. 이미지 업로드 및 수정 API: PUT /api/v1/extinguishers/upload/:id ---
// 이미지를 받고 DB의 imagePath를 업데이트합니다.
router.put('/upload/:id', upload.single('image'), async (req, res) => {
    const extinguisherId = req.params.id;
    
    // 1. 파일이 업로드되었는지 확인
    if (!req.file) {
        return res.status(400).json({ message: '업로드된 이미지가 없습니다.' });
    }

    // 2. ID로 소화기 찾기 및 소유자 확인
    const extinguisher = await Extinguisher.findById(extinguisherId);

    if (!extinguisher || extinguisher.owner.toString() !== req.user.id) {
        if (req.file) fs.unlinkSync(req.file.path); // 업로드된 파일 삭제
        return res.status(403).json({ message: '소화기 정보를 찾거나 수정할 권한이 없습니다.' });
    }

    // 3. 이전 파일 삭제 (선택 사항 - 이전 파일이 있다면 삭제)
    if (extinguisher.imagePath) {
        try {
            const oldFilePath = path.join(__dirname, '..', extinguisher.imagePath);
            fs.unlinkSync(oldFilePath);
        } catch (e) {
            console.error(`[이미지 업로드] 이전 파일 삭제 실패: ${e.message}`);
        }
    }

    // 4. imagePath 업데이트 (예: /uploads/12345.png)
    const newImagePath = `/${req.file.destination}${req.file.filename}`;

    try {
        const updatedExtinguisher = await Extinguisher.findByIdAndUpdate(
            extinguisherId,
            { imagePath: newImagePath }, // imagePath만 업데이트
            { new: true }
        );

        console.log(`[이미지 업로드] 성공: ID ${extinguisherId} by ${req.user.username}`);
        // 클라이언트에게 새 이미지 경로를 반환
        return res.status(200).json({ 
            message: '이미지 업로드 성공', 
            imagePath: updatedExtinguisher.imagePath // 새 경로 반환
        });

    } catch (err) {
        if (req.file) fs.unlinkSync(req.file.path);
        console.error('[이미지 업로드] DB 업데이트 오류:', err.message);
        res.status(500).json({ message: 'DB 업데이트 중 서버 오류 발생' });
    }
});

module.exports = router;
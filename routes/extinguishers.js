// routes/extinguishers.js

const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const Extinguisher = require('../models/Extinguisher'); // 소화기 모델
const multer = require('multer');
const fs = require('fs');
const path = require('path');

// --- Multer (파일 업로드) 설정 ---
// ... (이전과 동일) ...
const upload = multer({ storage: storage });
// --- Multer 설정 끝 ---


// --- 모든 소화기 API는 인증 미들웨어를 통과해야 함 ---
router.use(authMiddleware); // ✅ 미들웨어가 모든 라우터 위에 적용됨

// ... (POST / DELETE / PUT 라우터 코드 전체) ...

// --- 3. 소화기 삭제 API: DELETE /api/v1/extinguishers/:id ---
router.delete('/:id', async (req, res) => {
  // 🚨 여기 로그는 찍히지 않음:
  // console.log(`[DELETE /extinguishers/:id] 핸들러 시작 by ${req.user.username}`); 
  
  try {
    const extinguisherId = req.params.id;
    const extinguisher = await Extinguisher.findById(extinguisherId);

    // ... (존재 여부, 소유자 확인 및 삭제 로직은 동일) ...

    await Extinguisher.findByIdAndDelete(extinguisherId);
    console.log(`[DELETE /extinguishers/:id] 성공: ID ${extinguisherId} by ${req.user.username}`);
    res.status(200).json({ message: '소화기가 성공적으로 삭제되었습니다.' });

  } catch (err) {
    console.error('[DELETE /extinguishers/:id] Catch 블록 오류:', err.message, err.stack);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});
// ...
module.exports = router;
// middleware/auth.js (환경 변수 적용)

const jwt = require('jsonwebtoken');
const User = require('../models/user');
require('dotenv').config(); // ✅ .env 파일 로드를 위해 추가

// 🚨 코드에서 비밀키 제거
// const JWT_SECRET = 'your-very-secure-secret-key-123!';
// ✅ 환경 변수(.env 파일)에서 값 읽어오기
const JWT_SECRET = process.env.JWT_SECRET;

// (중요) 환경 변수가 로드되었는지 확인
if (!JWT_SECRET) {
  console.error('오류: .env 파일에 JWT_SECRET가 설정되지 않았습니다.');
  // 이 파일은 서버 시작 시점이 아닌 요청 시점에 로드될 수 있으므로,
  // process.exit(1) 대신 요청을 차단하는 것이 더 나을 수 있습니다.
  // 여기서는 일단 실행 시점에 확인된다고 가정합니다.
}

// 인증 미들웨어 함수
const authMiddleware = async (req, res, next) => {
  // ✅ 요청 수신 로그 추가
  console.log(`[인증 미들웨어] 요청 수신: ${req.method} ${req.originalUrl}`);
  // 1. 요청 헤더에서 토큰 추출
  const authHeader = req.header('Authorization');
  // ✅ 헤더 확인 로그 추가
  console.log(`[인증 미들웨어] Authorization 헤더: ${authHeader}`);
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : null;

  if (!token) {
    // ✅ 실패 로그 추가
    console.log('[인증 미들웨어] 실패: 토큰 없음');
    // 토큰이 없으면 401 Unauthorized 응답
    return res.status(401).json({ message: '인증 토큰이 없습니다. 로그인해주세요.' });
  }

  try {
    // 2. 토큰 검증 및 디코드
    console.log('[인증 미들웨어] 토큰 검증 시작');
    // ✅ 환경 변수의 JWT_SECRET 사용
    const decoded = jwt.verify(token, JWT_SECRET); 
    console.log('[인증 미들웨어] 토큰 검증 성공. Decoded:', decoded);

    // 3. 토큰의 사용자 정보(ID)로 DB에서 실제 사용자 조회
    console.log(`[인증 미들웨어] DB에서 사용자 조회 시작: User ID = ${decoded.userId}`);
    const user = await User.findById(decoded.userId);
    if (!user) {
        console.log('[인증 미들웨어] 실패: DB에서 사용자를 찾을 수 없음');
        throw new Error('사용자를 찾을 수 없습니다.');
    }
    console.log(`[인증 미들웨어] DB 사용자 조회 성공: ${user.username}`);

    // 4. req 객체에 사용자 정보 추가 -> 이후 API에서 사용 가능
    req.user = user;

    // 5. 다음 미들웨어 또는 API 로직으로 이동
    console.log('[인증 미들웨어] 통과 (next 호출)');
    next();

  } catch (err) {
    console.error('[인증 미들웨어] JWT 검증/처리 오류:', err.message);
    let message = '인증 처리 중 오류가 발생했습니다.';
    if (err.name === 'JsonWebTokenError') {
      message = '유효하지 않은 토큰입니다.';
    }
    if (err.name === 'TokenExpiredError') {
      message = '토큰이 만료되었습니다. 다시 로그인해주세요.';
    }
    return res.status(401).json({ message }); // 401 응답
  }
};

module.exports = authMiddleware;
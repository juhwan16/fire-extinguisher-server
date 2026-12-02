# Fire Extinguisher Server

소화기 관리 앱을 위한 **Node.js / Express 백엔드 프로토타입**입니다.

## Included

- Express 기반 API 서버
- MongoDB / Mongoose 연결 구조
- 회원가입과 로그인용 bcrypt·JWT 처리
- 환경 변수 기반 포트·DB·JWT 설정
- 이미지 업로드를 위한 Multer 설정
- 소화기 리소스 라우팅 구조

## Setup

```bash
npm install
```

Create a local `.env` file:

```text
PORT=8080
MONGO_URI=<your MongoDB connection string>
JWT_SECRET=<your secret>
```

Then run:

```bash
node server.js
```

## API status

Authentication endpoints are implemented in `server.js`. The extinguisher route file currently serves as an API scaffold: its CRUD handler bodies still need implementation before it should be presented as a production-ready backend.

## Security

Never commit `.env`, MongoDB connection strings, JWT secrets, uploaded user images, or real account data.

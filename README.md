# Auth Token

Express + MongoDB: access va refresh token, token almashtirish, sessiyalarni bekor qilish.

## Ishga tushirish

Kerak bo'ladi: [Node.js](https://nodejs.org) 18 yoki undan yangi, Git, MongoDB (kompyuterda o'rnatilgan yoki bepul [MongoDB Atlas](https://www.mongodb.com/atlas) klasteri).

```bash
git clone https://github.com/mikecoderweb/Auth-Token.git
cd Auth-Token/auth-service
npm install
cp .env.example .env
```

`.env` ni oching: `MONGO_URI` ni va ikkita maxfiy kalitni yozing. Kalit yaratish (ikki marta ishga tushiring):

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Keyin:

```bash
npm start
```

Server `http://localhost:4000` da ishga tushadi.

## Endpoint'lar

| Endpoint | Tavsif |
|---|---|
| `GET /health` | Server ishlayaptimi |
| `POST /auth/register` | `name`, `email`, `password` |
| `POST /auth/login` | `email`, `password`, `deviceName` (ixtiyoriy) |
| `POST /auth/refresh` | Cookie orqali yangi token juftligi |
| `POST /auth/logout` | Joriy sessiyani yopadi |
| `GET /me` | Joriy foydalanuvchi (token kerak) |
| `GET /sessions` | Sessiyalar ro'yxati (token kerak) |
| `DELETE /sessions/:id` | Sessiyani bekor qilish (token kerak) |

## Tekshirish

```bash
curl -X POST http://localhost:4000/auth/register -H "Content-Type: application/json" \
  -d '{"name":"Ali","email":"ali@example.com","password":"parol123"}'

curl -c cookies.txt -X POST http://localhost:4000/auth/login -H "Content-Type: application/json" \
  -d '{"email":"ali@example.com","password":"parol123"}'

# login javobidagi accessToken ni qo'ying
curl http://localhost:4000/me -H "Authorization: Bearer ACCESS_TOKEN"

curl -b cookies.txt -c cookies.txt -X POST http://localhost:4000/auth/refresh
```

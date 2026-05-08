# TYPEGUARD X Frontend

## Local run
```bash
cd frontend
npm install
npm run dev
```

## Connect to backend
Create `.env` in `frontend`:
```env
VITE_API_BASE_URL=http://localhost:5000
```

For Vercel, set Environment Variable:
```env
VITE_API_BASE_URL=https://your-render-service.onrender.com
```

## Vercel settings
- Root Directory: `frontend`
- Build Command: `npm run build`
- Output Directory: `dist`

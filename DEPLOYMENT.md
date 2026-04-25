# Deployment Talimatları - Vercel + Railway

Bu dokümanda SAW Flight Tracker uygulamasını Vercel (Frontend) ve Railway (Backend + Database) üzerinde ücretsiz olarak deploy etme adımları açıklanmıştır.

## 📋 Ön Gereksinimler

- GitHub hesabı
- Vercel hesabı (github.com ile giriş yapabilirsiniz)
- Railway hesabı (github.com ile giriş yapabilirsiniz)

## 🚀 Adım 1: GitHub'a Push Etme

```bash
# Repository'yi GitHub'a push et
git push origin main
```

## 🌐 Adım 2: Railway'de Backend Deployment

### 2.1 Railway Hesabı Oluşturma
1. https://railway.app adresine git
2. "Start Project" butonuna tıkla
3. GitHub ile giriş yap
4. Repository'yi seç (saw-flight-tracker)

### 2.2 Railway Konfigürasyonu
1. Dashboard'a git
2. "New Project" → "Deploy from GitHub repo"
3. `saw-flight-tracker` repository'sini seç
4. Otomatik olarak build ve deploy edilecek

### 2.3 Environment Variables Ekleme
Railway Dashboard'da aşağıdaki environment variables'ları ekle:

```
DATABASE_URL=mysql://user:password@host:port/database
JWT_SECRET=your_jwt_secret_here
VITE_APP_ID=your_app_id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://oauth.manus.im
OWNER_OPEN_ID=your_owner_id
OWNER_NAME=Your Name
BUILT_IN_FORGE_API_URL=https://api.manus.im
BUILT_IN_FORGE_API_KEY=your_api_key
VITE_FRONTEND_FORGE_API_KEY=your_frontend_key
VITE_FRONTEND_FORGE_API_URL=https://api.manus.im
NODE_ENV=production
```

### 2.4 Database Oluşturma (Railway)
1. Railway Dashboard'da "Add" → "MySQL" seç
2. Otomatik olarak DATABASE_URL environment variable'ı oluşturulacak
3. Migrations otomatik olarak çalışacak

### 2.5 Railway URL'ini Kopyalama
1. Railway Dashboard'da Deployment'ı seç
2. "Deployments" sekmesinde URL'i kopyala
3. Format: `https://your-app.railway.app`

## 🎨 Adım 3: Vercel'de Frontend Deployment

### 3.1 Vercel Hesabı Oluşturma
1. https://vercel.com adresine git
2. "Sign Up" butonuna tıkla
3. GitHub ile giriş yap

### 3.2 Proje Import Etme
1. Vercel Dashboard'da "Add New" → "Project"
2. GitHub'dan `saw-flight-tracker` repository'sini seç
3. "Import" butonuna tıkla

### 3.3 Build Settings
Vercel otomatik olarak Vite projesini tanıyacak. Aşağıdaki ayarları kontrol et:

- **Framework Preset**: Vite
- **Build Command**: `pnpm build`
- **Output Directory**: `dist`
- **Install Command**: `pnpm install`

### 3.4 Environment Variables Ekleme
Vercel Dashboard'da aşağıdaki environment variables'ları ekle:

```
VITE_BACKEND_URL=https://your-app.railway.app
VITE_APP_ID=your_app_id
VITE_OAUTH_PORTAL_URL=https://oauth.manus.im
VITE_FRONTEND_FORGE_API_KEY=your_frontend_key
VITE_FRONTEND_FORGE_API_URL=https://api.manus.im
```

### 3.5 Deploy Etme
1. "Deploy" butonuna tıkla
2. Vercel otomatik olarak build ve deploy edecek
3. Deployment tamamlandığında URL sana verilecek
4. Format: `https://saw-flight-tracker.vercel.app`

## ✅ Adım 4: Konfigürasyon Kontrolleri

### 4.1 CORS Ayarları
Backend'de CORS'u frontend URL'ine göre ayarla:

```typescript
// server/_core/index.ts
app.use(cors({
  origin: 'https://saw-flight-tracker.vercel.app',
  credentials: true
}));
```

### 4.2 API Endpoint'leri
Frontend'de backend URL'ini güncelle:

```typescript
// client/src/lib/trpc.ts
const backendUrl = process.env.VITE_BACKEND_URL || 'https://your-app.railway.app';
```

### 4.3 Database Migrations
Railway'de ilk deployment'tan sonra migrations otomatik olarak çalışacak:

```bash
pnpm drizzle-kit migrate
```

## 🔗 Adım 5: Domain Bağlama (Opsiyonel)

### Vercel'de Custom Domain
1. Vercel Project Settings → Domains
2. Custom domain ekle
3. DNS records'ları güncelle

### Railway'de Custom Domain
1. Railway Project Settings → Domains
2. Custom domain ekle
3. DNS records'ları güncelle

## 📊 Adım 6: Monitoring

### Railway Logs
```bash
railway logs
```

### Vercel Analytics
Vercel Dashboard → Analytics sekmesinde performans metriklerini görüntüle

## 🐛 Troubleshooting

### Build Hatası
```bash
# Local'de test et
pnpm build
pnpm start
```

### Database Bağlantı Hatası
1. DATABASE_URL'in doğru olduğunu kontrol et
2. MySQL port'unun açık olduğunu kontrol et
3. Firewall ayarlarını kontrol et

### CORS Hatası
1. Frontend URL'ini backend CORS ayarlarına ekle
2. Credentials: true ayarını kontrol et

### Environment Variables Eksik
1. Vercel ve Railway'de tüm variables'ları kontrol et
2. Variable names'in doğru olduğunu kontrol et
3. Deployment'ı yeniden trigger et

## 📈 Ücretsiz Tier Limitleri

### Vercel (Ücretsiz)
- Sınırsız deployments
- 100GB bandwidth/ay
- Serverless functions
- Analytics

### Railway (Ücretsiz)
- $5 kredi/ay
- Yeterli olacak (veritabanı + backend)
- Ek kullanım için ödeme yapabilirsin

## 🎯 Sonraki Adımlar

1. ✅ GitHub'a push et
2. ✅ Railway'de backend deploy et
3. ✅ Vercel'de frontend deploy et
4. ✅ Environment variables'ları ekle
5. ✅ Database migrations'ları çalıştır
6. ✅ CORS ayarlarını kontrol et
7. ✅ URL'leri test et

## 📞 Destek

Sorun yaşarsan:
1. Vercel docs: https://vercel.com/docs
2. Railway docs: https://docs.railway.app
3. GitHub Issues: Proje repository'sinde issue aç

---

**Son Güncelleme**: 25 Nisan 2026

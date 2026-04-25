# SAW Flight Tracker - Sabiha Gökçen Havalimanı Uçuş Takip Uygulaması

Sabiha Gökçen Havalimanı (SAW) için gerçek zamanlı uçuş takip ve yoğunluk ölçüm uygulaması. Kalkış ve varış uçuşlarını anlık olarak takip edin, yoğunluk trendlerini analiz edin ve gelişmiş filtreleme özellikleriyle uçuşlarınızı bulun.

## 🎯 Özellikler

### Gerçek Zamanlı Uçuş Takip
- Sabiha Gökçen Havalimanının tüm kalkış ve varış uçuşlarını anlık olarak takip edin
- Uçuş numarası, havayolu, varış/kalkış noktası, planlanan/tahmini saat, durum, kapı ve terminal bilgilerini görün
- İç hat ve dış hat uçuşlarını ayırt edin

### Yoğunluk Analizi
- Havalimanı trafiğinin günlük trendlerini görselleştirilen grafiklerle analiz edin
- Saatlik yoğunluk verilerini inceleyerek en yoğun saatleri belirleyin
- Anlık havalimanı yoğunluk durumunu (düşük/orta/yüksek) takip edin

### İç/Dış Hat Karşılaştırması
- İç hat ve dış hat uçuşlarının dağılımını pie chart ile görün
- Detaylı karşılaştırma grafiklerini inceleyerek oranları analiz edin
- Toplam uçuş sayıları ve yüzdeleri ile istatistikler alın

### Gelişmiş Filtreleme ve Arama
- Uçuş numarası, havayolu, destinasyon ve sınıf bazında arama yapın
- İç hat / dış hat filtrelemesi ile uçuşları kategorize edin
- Sayfalama ve sıralama özellikleriyle veri yönetimini kolaylaştırın

### Periyodik Veri Güncelleme
- Veriler otomatik olarak her 5 dakikada bir güncellenerek en son bilgileri sunar
- Yoğunluk istatistikleri her 10 dakikada bir hesaplanır
- Eski veriler otomatik olarak silinir (7 günden eski)

### Responsive Tasarım
- Tüm cihazlarda (mobil, tablet, desktop) mükemmel görünüm
- Tailwind CSS ve shadcn/ui bileşenleriyle modern tasarım
- Açık ve koyu tema desteği

## 🛠️ Teknoloji Stack

### Frontend
- **React 19** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS 4** - Styling
- **shadcn/ui** - UI components
- **Recharts** - Data visualization
- **tRPC** - Type-safe API communication
- **Wouter** - Routing

### Backend
- **Express 4** - Web server
- **tRPC 11** - API layer
- **Node.js** - Runtime
- **node-cron** - Scheduled tasks
- **jsdom** - Web scraping

### Database
- **MySQL/TiDB** - Data storage
- **Drizzle ORM** - Database access

### Testing
- **Vitest** - Unit testing

## 📋 Proje Yapısı

```
saw-flight-tracker/
├── client/                    # Frontend React uygulaması
│   ├── src/
│   │   ├── pages/            # Sayfa bileşenleri
│   │   │   ├── Home.tsx      # Ana sayfa
│   │   │   └── Dashboard.tsx # Dashboard
│   │   ├── components/       # Yeniden kullanılabilir bileşenler
│   │   │   ├── DeparturesTable.tsx
│   │   │   ├── ArrivalsTable.tsx
│   │   │   ├── DensityIndicator.tsx
│   │   │   ├── StatisticsCards.tsx
│   │   │   ├── DailyTrendChart.tsx
│   │   │   ├── HourlyDensityChart.tsx
│   │   │   └── DomesticVsInternationalChart.tsx
│   │   ├── lib/
│   │   │   └── trpc.ts       # tRPC client
│   │   ├── App.tsx           # Root component
│   │   └── index.css         # Global styles
│   └── index.html
├── server/                    # Backend Express uygulaması
│   ├── scraper.ts            # Web scraper servisi
│   ├── scraper.test.ts       # Scraper testleri
│   ├── db.ts                 # Veritabanı sorguları
│   ├── db.test.ts            # DB testleri
│   ├── routers.ts            # tRPC router'ları
│   ├── cron.ts               # Cron job'ları
│   ├── _core/
│   │   ├── index.ts          # Server entry point
│   │   ├── context.ts        # tRPC context
│   │   ├── oauth.ts          # OAuth integration
│   │   └── ...
│   └── auth.logout.test.ts   # Auth testleri
├── drizzle/                   # Database schema
│   ├── schema.ts             # Table definitions
│   └── migrations/           # SQL migrations
├── shared/                    # Shared types
└── package.json
```

## 🚀 Başlangıç

### Kurulum

```bash
# Bağımlılıkları yükle
pnpm install

# Veritabanı migration'ları çalıştır
pnpm drizzle-kit generate
pnpm drizzle-kit migrate
```

### Geliştirme

```bash
# Development sunucusunu başlat
pnpm dev

# Testleri çalıştır
pnpm test

# TypeScript kontrolü yap
pnpm check
```

### Production Build

```bash
# Build et
pnpm build

# Production'da çalıştır
pnpm start
```

## 📊 Veritabanı Şeması

### flights tablosu
- `id` - Birincil anahtar
- `flightNumber` - Uçuş numarası (örn: TK123)
- `airline` - Havayolu şirketi adı
- `destination` - Varış/Kalkış noktası kodu
- `destinationCity` - Varış/Kalkış şehri adı
- `scheduledTime` - Planlanan saat
- `estimatedTime` - Tahmini saat
- `status` - Uçuş durumu (On Time, Delayed, Cancelled, Boarding, Departed, Landed, Arrived)
- `type` - Uçuş tipi (departure, arrival)
- `flightClass` - Uçuş sınıfı (domestic, international)
- `gate` - Kapı numarası
- `terminal` - Terminal numarası
- `aircraft` - Uçak tipi
- `createdAt` - Oluşturma tarihi
- `updatedAt` - Güncelleme tarihi
- `scrapedAt` - Scrape edilme tarihi

### densityStats tablosu
- `id` - Birincil anahtar
- `date` - İstatistik tarihi
- `hour` - Saat (0-23)
- `totalFlights` - Toplam uçuş sayısı
- `departureCount` - Kalkış uçuş sayısı
- `arrivalCount` - Varış uçuş sayısı
- `domesticCount` - İç hat uçuş sayısı
- `internationalCount` - Dış hat uçuş sayısı
- `densityLevel` - Yoğunluk seviyesi (low, medium, high)
- `avgDelay` - Ortalama gecikme yüzdesi
- `createdAt` - Oluşturma tarihi
- `updatedAt` - Güncelleme tarihi

## 🔄 API Endpoints

### Flights
- `flights.list` - Filtreleme, sıralama, sayfalama destekli uçuş verilerini getir
- `flights.departures` - Kalkış uçuşlarını getir
- `flights.arrivals` - Varış uçuşlarını getir
- `flights.scrapeAndUpdate` - Scraper ile veri güncelle

### Statistics
- `stats.currentDensity` - Anlık yoğunluk durumunu getir
- `stats.trends` - Yoğunluk trendlerini getir
- `stats.hourlyDensity` - Saatlik yoğunluk verilerini getir
- `stats.domesticVsInternational` - İç/dış hat karşılaştırmasını getir
- `stats.updateDensity` - Yoğunluk istatistiklerini güncelle

## 📈 Cron Jobs

- **Her 5 dakika**: Sabiha Gökçen sitesinden uçuş verilerini scrape et
- **Her 10 dakika**: Yoğunluk istatistiklerini hesapla ve güncelle
- **Her gün 02:00**: 7 günden eski verileri sil

## 🧪 Testler

```bash
# Tüm testleri çalıştır
pnpm test

# Belirli test dosyasını çalıştır
pnpm test server/scraper.test.ts

# Watch mode'da testleri çalıştır
pnpm test --watch
```

## 🎨 Tasarım

- **Renk Şeması**: Mavi (#3b82f6) ana renk, mor (#a855f7) vurgu rengi
- **Tipografi**: Sistem font stack, responsive font sizes
- **Spacing**: 8px base unit ile tutarlı spacing
- **Border Radius**: 0.65rem (10.4px) standart border radius
- **Shadows**: Soft shadows for depth

## 📱 Responsive Breakpoints

- **Mobile**: < 640px
- **Tablet**: 640px - 1024px
- **Desktop**: > 1024px

## 🔐 Güvenlik

- Manus OAuth ile authentication
- tRPC ile type-safe API communication
- SQL injection koruması (Drizzle ORM)
- CORS ve security headers

## 📝 Lisans

MIT License - Tüm hakları saklıdır © 2026

## 👨‍💻 Geliştirici Notları

### Web Scraping
Scraper, Sabiha Gökçen Havalimanı sitesinden HTML verilerini çekerek JSDOM kullanarak parse eder. Veriler her 5 dakikada bir güncellenir.

### Yoğunluk Hesaplaması
- **Düşük**: 0-25 uçuş
- **Orta**: 26-50 uçuş
- **Yüksek**: 50+ uçuş

### Veri Saklama
Veriler 7 gün boyunca saklanır. Eski veriler otomatik olarak silinir.

## 🐛 Bilinen Sorunlar

Şu anda bilinen sorun bulunmamaktadır.

## 📞 İletişim

Sorular veya öneriler için lütfen iletişime geçin.

---

**Son Güncelleme**: 25 Nisan 2026

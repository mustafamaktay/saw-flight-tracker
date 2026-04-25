import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plane, TrendingUp, BarChart3, Clock, MapPin, Zap } from "lucide-react";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  const features = [
    {
      icon: Plane,
      title: "Gerçek Zamanlı Uçuş Takip",
      description: "Sabiha Gökçen Havalimanının tüm kalkış ve varış uçuşlarını anlık olarak takip edin",
      color: "bg-blue-100 text-blue-600",
    },
    {
      icon: TrendingUp,
      title: "Yoğunluk Analizi",
      description: "Havalimanı trafiğinin günlük ve saatlik trendlerini görselleştirilen grafiklerle analiz edin",
      color: "bg-green-100 text-green-600",
    },
    {
      icon: BarChart3,
      title: "İç/Dış Hat Karşılaştırması",
      description: "İç hat ve dış hat uçuşlarının dağılımını ve oranlarını detaylı olarak görün",
      color: "bg-purple-100 text-purple-600",
    },
    {
      icon: Clock,
      title: "Anlık Durum Göstergesi",
      description: "Havalimanı yoğunluk durumunu (düşük/orta/yüksek) anlık olarak takip edin",
      color: "bg-orange-100 text-orange-600",
    },
    {
      icon: MapPin,
      title: "Gelişmiş Filtreleme",
      description: "Uçuş numarası, havayolu, destinasyon ve sınıf bazında arama ve filtreleme yapın",
      color: "bg-pink-100 text-pink-600",
    },
    {
      icon: Zap,
      title: "Periyodik Güncelleme",
      description: "Veriler otomatik olarak her 5 dakikada bir güncellenerek en son bilgileri sunar",
      color: "bg-red-100 text-red-600",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container flex items-center justify-between py-4">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 text-white rounded-lg p-2">
              <Plane className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">SAW Flight Tracker</h1>
          </div>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <span className="text-sm text-gray-600">Hoş geldiniz, {user?.name || "Kullanıcı"}!</span>
                <Button onClick={() => setLocation("/dashboard")} className="bg-blue-600 hover:bg-blue-700">
                  Dashboard'a Git
                </Button>
              </>
            ) : (
              <Button asChild className="bg-blue-600 hover:bg-blue-700">
                <a href={getLoginUrl()}>Giriş Yap</a>
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container py-20">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-5xl font-bold text-gray-900 mb-6">
            Sabiha Gökçen Havalimanı
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
              Gerçek Zamanlı Uçuş Takip
            </span>
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Sabiha Gökçen Havalimanının kalkış ve varış uçuşlarını anlık olarak takip edin, yoğunluk trendlerini
            analiz edin ve gelişmiş filtreleme özellikleriyle uçuşlarınızı bulun.
          </p>
          <div className="flex items-center justify-center gap-4">
            {isAuthenticated ? (
              <Button
                size="lg"
                className="bg-blue-600 hover:bg-blue-700 text-white"
                onClick={() => setLocation("/dashboard")}
              >
                Dashboard'a Git
              </Button>
            ) : (
              <>
                <Button
                  size="lg"
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                  asChild
                >
                  <a href={getLoginUrl()}>Başlayın</a>
                </Button>
                <Button size="lg" variant="outline">
                  Daha Fazla Bilgi
                </Button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container py-20">
        <div className="text-center mb-16">
          <h3 className="text-3xl font-bold text-gray-900 mb-4">Özellikler</h3>
          <p className="text-gray-600 text-lg">
            Havalimanı trafiğini takip etmek için ihtiyacınız olan tüm araçlar
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card key={index} className="hover:shadow-lg transition-shadow border-0">
                <CardHeader>
                  <div className={`${feature.color} rounded-lg p-3 w-fit mb-4`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">{feature.description}</CardDescription>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-16">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold mb-2">500+</div>
              <div className="text-blue-100">Günlük Uçuş</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">30+</div>
              <div className="text-blue-100">Havayolu Şirketi</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">100+</div>
              <div className="text-blue-100">Destinasyon</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container py-20">
        <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-12 text-center border border-blue-200">
          <h3 className="text-3xl font-bold text-gray-900 mb-4">Hemen Başlayın</h3>
          <p className="text-gray-600 text-lg mb-8 max-w-2xl mx-auto">
            Sabiha Gökçen Havalimanının tüm uçuş verilerine erişin ve gelişmiş analiz araçlarını kullanın.
          </p>
          {isAuthenticated ? (
            <Button
              size="lg"
              className="bg-blue-600 hover:bg-blue-700 text-white"
              onClick={() => setLocation("/dashboard")}
            >
              Dashboard'a Git
            </Button>
          ) : (
            <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white" asChild>
              <a href={getLoginUrl()}>Giriş Yap</a>
            </Button>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-gray-50">
        <div className="container py-8">
          <div className="flex items-center justify-between text-gray-600 text-sm">
            <div>© 2026 SAW Flight Tracker. Tüm hakları saklıdır.</div>
            <div className="flex items-center gap-6">
              <a href="#" className="hover:text-gray-900 transition">
                Gizlilik Politikası
              </a>
              <a href="#" className="hover:text-gray-900 transition">
                Kullanım Şartları
              </a>
              <a href="#" className="hover:text-gray-900 transition">
                İletişim
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

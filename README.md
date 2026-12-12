# MutluAn — özel yazılım başlangıç projesi

MutluAn dijital davetiye platformunun Next.js 15 + Supabase tabanlı ilk uygulama sürümü.

## Bu pakette çalışan uygulama akışları
- Türkçe, mobil uyumlu tanıtım sayfası
- E-posta/şifre ile kayıt formu ve e-posta doğrulama yönlendirmesi
- E-posta/şifre ile giriş ve çıkış
- Oturum gerektiren kişisel panel
- Supabase kullanıcı profili oluşturma tetikleyicisi ve başlangıç tabloları
- RLS (satır seviyesi güvenlik) politikaları

## Yerel kurulum
1. Node.js 20 veya üstünü kurun.
2. `npm install`
3. Supabase üzerinde yeni bir proje oluşturun.
4. Supabase SQL Editor'de `supabase/schema.sql` dosyasını çalıştırın.
5. Supabase Project Settings > API bölümünden Project URL ve anon/publishable key değerlerini alın.
6. `.env.example` dosyasını `.env.local` olarak kopyalayın ve şu iki alanı doldurun:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
7. Supabase Authentication > URL Configuration bölümünde Site URL olarak yerel geliştirme için `http://localhost:3000`, Redirect URLs listesine `http://localhost:3000/auth/callback` ekleyin. Canlıya geçerken kendi alan adınızı da ekleyin.
8. `npm run dev` ve `http://localhost:3000` adresini açın.

## Önemli güvenlik notları
- `SUPABASE_SERVICE_ROLE_KEY` hiçbir zaman tarayıcıya gönderilmemeli veya `NEXT_PUBLIC_` ile tanımlanmamalıdır.
- SQL şeması başlangıç içindir; canlıya çıkmadan önce bağımsız güvenlik incelemesi gerekir.
- Sipariş oluşturma ve ödeme onayı yalnızca güvenilir sunucu tarafında, ödeme sağlayıcısının imza/webhook doğrulamasıyla yapılmalıdır. Bu pakette iyzico entegrasyonu henüz yoktur.
- Paket fiyatları bilinçli olarak 0 bırakılmıştır; gerçek fiyatlar ve satın alma akışı tanımlanmamıştır.
- Fotoğraf/video albümü, dosya boyutu/türü kontrolleri, zararlı içerik taraması, moderasyon ve saklama politikası henüz geliştirilmemiştir.
- KVKK aydınlatma, gizlilik, çerez, mesafeli satış ve iade metinleri hukuk danışmanıyla tamamlanmalıdır.

## Sonraki geliştirme adımları
1. Davetiye oluşturma sihirbazı ve şablon motoru
2. Kullanıcıya ait davetiye CRUD işlemleri ve herkese açık davetiye sayfası
3. Paket fiyatlarının ve sipariş durumlarının yönetimi
4. Albüm yükleme/depolama/moderasyon akışı
5. iyzico ödeme oturumu ve webhook entegrasyonu (ticari hesap/API erişimi sonrası)
6. Yönetici paneli, e-posta bildirimleri, KVKK ve operasyon araçları

Bu proje henüz internette yayınlanmış değildir. Canlıya almak için Supabase projesi, hosting hesabı, ortam değişkenleri ve alan adı DNS ayarları gerekir.

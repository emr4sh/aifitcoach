# AI Fizyoterapist (Premium Özellik) Entegrasyonu

Bu plan, uygulamanın sol menüsüne Gemini API destekli ücretli (Premium) bir "AI Fizyoterapist" özelliği eklenmesini kapsar. Kullanıcı semptomlarını veya rahatsızlıklarını (örn: bel fıtığı, boyun düzleşmesi) girecek, yapay zeka da yapılması ve yapılmaması gereken egzersizleri, tıbbi uyarılarla birlikte sunacaktır.

## User Review Required

> [!WARNING]
> **Gemini API Anahtarı:** Güvenlik açısından, Gemini API anahtarını doğrudan client-side (frontend) kodunun içine yazmak uygulamanızı tehlikeye atabilir (herkes anahtarı görebilir). 
> **Soru:** Gerçek üretim (production) aşamasında bu isteği bir sunucu (backend) üzerinden mi geçirmek istersiniz, yoksa şu anki prototip/MVP aşaması için API şifresini doğrudan JavaScript kodunun içine (gizli bir şekilde) eklememi veya kullanıcıdan Settings kısmında bir sefere mahsus API key girmesini mi istersiniz? *Şimdilik prototip olarak koda ekleyerek ilerleyebiliriz.*

> [!CAUTION]
> **Tıbbi Uyarı:** Uygulama tıbbi tavsiye vermeyeceği için, Gemini'ye "Mutlaka doktora danışın" şeklinde yasal bir uyarı (disclaimer) eklemesini prompt içerisinde zorunlu kılacağız.

## Proposed Changes

### 1. Yeni Özellik Sayfası: AI Fizyoterapist

#### [NEW] [physio.html](file:///c:/Users/emree/OneDrive/Masa%C3%BCst%C3%BC/aifitcoach(antigravity)%20-%20Kopya/physio.html)
- **Premium Kilit Ekranı (Paywall):** Modern, premium hissettiren, cam efekti (glassmorphism) ve şık renklerle tasarlanmış bir "Bu özellik Premium kullanıcılar içindir" ekranı.
- **Form / Chat Arayüzü:** Kullanıcının kilidi açtıktan sonra (bunu şimdilik localStorage üzerinde bir değişkenle simüle edeceğiz) rahatsızlığını veya ağrılarını yazdığı bölüm.
- **Gemini Destekli Yanıt Alanı:** Yapay zekadan gelen "Temel Bilgiler", "Önerilen Egzersizler (Şu anki egzersiz veritabanıyla eşleştirilmiş)" ve "Riskli/Yasak Egzersizler" bölümlerinin dinamik ve şık tasarımla gösterimi.

### 2. Uygulama İçi Menü Güncellemesi

#### [MODIFY] Tüm HTML Dosyaları (Python Script ile toplu güncellenecek)
- Sidebar içerisine yeni bir buton eklenecek:
  `<div class="sidebar-item" onclick="window.location.href='physio.html'"><i class="fas fa-user-doctor"></i><span data-i18n-static="ai_physio">AI Fizyoterapist</span> <span class="premium-badge">PRO</span></div>`
- Premium rozeti (badge) için CSS dosyasına animasyonlu ve dikkat çekici bir altın/mor renkli etiket sınıfı eklenecek.

#### [MODIFY] [css/style.css](file:///c:/Users/emree/OneDrive/Masa%C3%BCst%C3%BC/aifitcoach(antigravity)%20-%20Kopya/css/style.css)
- `premium-badge` stili: Küçültülmüş, parlayan altın rengi veya koyu mor tonlarında bir rozet tasarımı.
- Premium ödeme / kilit ekranı için özel blur, gradient arkaplan ve kart tasarımları.

## Open Questions

1. Bu özellik menüde kaçıncı sırada görünsün? (Örneğin "Rekorlar" altına veya doğrudan "İstatistikler"in hemen üstüne?)
2. Premium denemesi için "Test Etmek için Simüle Et" şeklinde bir buton koyayım mı (Siz test ederken kolayca açabilmeniz için)?

## Verification Plan

### Manual Verification
- Uygulama başlatılacak, menünün sol tarafında "AI Fizyoterapist PRO" butonu olduğundan emin olunacak.
- Premium kilit (Paywall) ekranı estetiği ve Türkçe-İngilizce çeviri dinamikleri incelenecek.
- Deneme olarak bir rahatsızlık (Bel fıtığı) yazıldığında Gemini API'ye istek gidip, geri dönen sonucun uygun tasarımda (yeşil izinli hareketler, kırmızı yasak hareketler) ekrana basılıp basılmadığı kontrol edilecek.

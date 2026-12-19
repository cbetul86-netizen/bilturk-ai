# BİLTÜRK AI — Sunuculu başlangıç sürümü

## Gereksinimler
- Node.js 20 veya üzeri
- OpenAI Platform API anahtarı (ChatGPT aboneliğinden ayrı olabilir; API kullanımı ücretlidir)

## Önemli: HTML dosyasını tek başına yüklemek yeterli değildir
`index.html` dosyasını tek başına bir dosya olarak açmak veya yalnızca statik dosya alanına yüklemek backend sunucusunu başlatmaz. Bu durumda sağlık kontrolü artık 5 saniye içinde anlaşılır bir uyarı gösterir. Sohbet ve görsel üretimi için aşağıdaki Node.js sunucusunu çalıştırın veya tüm klasörü Node.js destekleyen bir hosting hizmetine dağıtın.

## Mac / Windows / Linux'ta çalıştırma
1. Bu klasörü bilgisayarınıza çıkarın.
2. Terminali bu klasörde açın.
3. `npm install` komutunu çalıştırın.
4. `.env.example` dosyasını `.env` olarak kopyalayın.
5. `.env` içindeki `OPENAI_API_KEY` alanına API anahtarınızı ekleyin.
6. `npm start` komutunu çalıştırın.
7. Tarayıcıda `http://localhost:3000` adresini açın.

API anahtarını asla `index.html` içine koymayın ve kimseyle paylaşmayın.

## API uçları
- `GET /api/health` — sunucu ve anahtar yapılandırma durumu
- `POST /api/chat` — Responses API üzerinden sohbet
- `POST /api/images` — Images API üzerinden görsel oluşturma

Model adları `.env` içinden değiştirilebilir. API erişimi ve seçilen modeller hesabınızda etkin olmalıdır.

## Canlıya alma
Bu proje Node.js destekleyen bir sunucuya (ör. Render, Railway veya VPS) dağıtılabilir. Dağıtım panelinde `OPENAI_API_KEY`, `OPENAI_MODEL` ve `OPENAI_IMAGE_MODEL` ortam değişkenlerini tanımlayın. `.env` dosyasını veya API anahtarını depoya yüklemeyin.

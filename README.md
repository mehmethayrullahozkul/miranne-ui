# Miranne UI

Miranne mağaza ve admin arayüzlerini tek React/Vite kod tabanında sunan TypeScript uygulamasıdır. Açılacak kabuk `public/config/app-config.json` içindeki host eşlemesine göre seçilir ve tüm iş verileri doğrudan Miranne backend API'sinden alınır.

## Geliştirme

Önce backend'i `http://localhost:8080` adresinde çalıştırın. Ardından bağımlılıkları kurup mağazayı başlatın:

```bash
npm install
npm run dev
```

Varsayılan adresler:

- Mağaza: `http://localhost:3001`
- Admin: `http://localhost:3000`
- Backend: `http://localhost:8080`

Admin panelini ayrı bir terminalde başlatmak için:

```bash
npm run dev:admin
```

Mağaza ve admin panelini birlikte başlatmak için:

```bash
npm run dev:all
```

## Derleme

```bash
npm run build
```

## Runtime yapılandırması

Hostname, API ve OAuth değerleri `public/config/app-config.json` içindedir. Bu dosya build sonrasında değiştirilebilir ve gizli anahtar içermemelidir. Tarayıcı API'yi doğrudan çağırır: `api.baseUrls`, sayfanın alan adını (portsuz) backend adresine eşler; yerelde `http://localhost:8080`, prod'da `https://api.miranne.shop`. Geliştirme sunucusu yalnızca `/files` isteklerini backend'e yönlendirir.

Production'da mağaza sayfalarını backend döndürür: `index.html`'e sayfanın başlığını ve arama motoru etiketlerini yazar. Backend'e ulaşılamazsa, yönetim panelinde ve `/callback` ile `/reset-password` yollarında web sunucusu `index.html` dosyasını kendisi döndürür (`Caddyfile`). `/config/app-config.json` bu rewrite kuralından önce statik dosya olarak sunulmalı; `/files` altında yüklenen görseller sunulmalıdır. API ayrı bir origin olduğu için arayüzün adresleri backend'deki `CORS_ALLOWED_ORIGINS` listesinde bulunmalıdır.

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

Hostname, API ve OAuth değerleri `public/config/app-config.json` içindedir. Bu dosya build sonrasında değiştirilebilir ve gizli anahtar içermemelidir. Geliştirme sunucusu `/api`, `/oauth2`, `/.well-known` ve `/files` isteklerini `http://localhost:8080` adresine yönlendirir.

Production web sunucusu `/callback` dahil bilinmeyen frontend yollarını `index.html` dosyasına yönlendirmelidir. `/config/app-config.json` bu rewrite kuralından önce statik dosya olarak sunulmalı; aynı sunucu `/api`, `/oauth2`, `/.well-known` ve `/files` yollarını backend'e reverse proxy etmelidir. Farklı origin kullanılacaksa `api.baseUrl` değiştirilirken backend tarafında CORS izni de tanımlanmalıdır.

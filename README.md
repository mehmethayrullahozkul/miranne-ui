# Miranne UI

Miranne mağaza ve admin arayüzlerini tek React/Vite kod tabanında sunan TypeScript uygulamasıdır. Açılacak kabuk, `public/config/app-config.json` içindeki host eşlemesine göre seçilir; veri kaynağı ise `mock` veya `prod` çalışma profiliyle belirlenir.

## Geliştirme

Bağımlılıkları kurun ve ana mağazayı başlatın:

```bash
npm install
npm run dev
```

Varsayılan geliştirme adresleri:

- Mağaza: `http://localhost:3000`
- Admin: `http://localhost:3001`

`npm run dev` yalnızca mağazayı açar. Böylece admin portundaki bir süreç mağazanın başlamasını engellemez.

Admin panelini ayrı bir terminalde açmak için:

```bash
npm run dev:mock:admin
```

Mağaza ve admin panelini aynı terminalden birlikte açmak için:

```bash
npm run dev:all
```

Gerçek backend profilindeki karşılıkları:

```bash
npm run dev:prod
npm run dev:prod:admin
npm run dev:all:prod
```

## Derleme

```bash
npm run build:prod
```

Mock profilini derlemek için:

```bash
npm run build:mock
```

## Runtime yapılandırması

Hostname, API ve OAuth değerleri `public/config/app-config.json` içindedir. Bu dosya build sonrasında değiştirilebilir ve gizli anahtar içermemelidir.

- `mock`: Sepet, favoriler, adresler, siparişler ve admin işlemleri yerel mock servislerle çalışır.
- `prod`: Yapılandırılmış backend API ve OAuth2 Authorization Code + PKCE akışı kullanılır.

Production web sunucusu `/callback` dahil bilinmeyen frontend yollarını `index.html` dosyasına yönlendirmelidir. `/config/app-config.json` bu rewrite kuralından önce statik dosya olarak sunulmalıdır.

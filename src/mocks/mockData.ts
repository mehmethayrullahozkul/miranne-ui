import type { AppBootstrap, AppContent, Category, HeroSlide, MenuItem, Product } from '../models';
import { ROUTES } from '../constants/app';

const braceletImage = '/images/gorsel_3.png';
const necklaceImage = '/images/gorsel_2.png';
const bannerImage = '/images/gorsel_!.png';

function mockProduct(input: Pick<Product, 'id' | 'name' | 'category' | 'price' | 'imageUrl' | 'description' | 'featured'> & Partial<Product>): Product {
  return {
    slug: input.id,
    categoryId: input.category,
    currency: 'TRY',
    images: [{ id: `${input.id}-image`, url: input.imageUrl, altText: input.name, displayOrder: 0, isPrimary: true }],
    sku: input.id.toUpperCase(),
    active: true,
    stockStatus: 'IN_STOCK',
    stockQuantity: 25,
    ...input,
  };
}

export const products: Product[] = [
  mockProduct({ id: 'orange-pearl-bracelet', name: 'Turuncu Boncuk Bileklik', category: 'bracelet', price: 150, imageUrl: braceletImage, description: 'Sıcak turuncu boncuklar, inci detayları ve zarif kalp ucuyla elde hazırlanmıştır.', featured: true }),
  mockProduct({ id: 'pink-pearl-necklace', name: 'Pembe - İncili Kolye', category: 'necklace', price: 200, imageUrl: necklaceImage, description: 'Pembe ve beyaz inci tonlarının sade, günlük kullanıma uygun birleşimi.', featured: true }),
  mockProduct({ id: 'sky-pearl-bracelet', name: 'Gökyüzü İncili Bileklik', category: 'bracelet', price: 165, imageUrl: braceletImage, description: 'Mavi, beyaz ve bal tonlarında canlı boncuklardan oluşan özel tasarım.', featured: true }),
  mockProduct({ id: 'soft-pearl-necklace', name: 'Soft İncili Kolye', category: 'necklace', price: 225, originalPrice: 250, imageUrl: necklaceImage, description: 'Yumuşak pastel tonlarda, ayarlanabilir el yapımı inci kolye.', featured: true }),
  mockProduct({ id: 'amber-heart-bracelet', name: 'Amber Kalp Bileklik', category: 'bracelet', price: 145, imageUrl: braceletImage, description: 'Kalp charm detayıyla tamamlanan amber tonlu boncuk bileklik.', featured: false }),
  mockProduct({ id: 'lilac-pearl-necklace', name: 'Lila İnci Kolye', category: 'necklace', price: 210, imageUrl: necklaceImage, description: 'Lila ve inci beyazı tonlarında minimal kolye.', featured: false }),
  mockProduct({ id: 'pearl-charm', name: 'İnci Harf Charm', category: 'charm', price: 80, imageUrl: braceletImage, description: 'Kolyelere ve bilekliklere eklenebilen kişiselleştirilebilir charm.', featured: false }),
  mockProduct({ id: 'color-keychain', name: 'Renkli Boncuk Anahtarlık', category: 'keychain', price: 120, imageUrl: bannerImage, description: 'Canlı renklerde boncuklarla elde dizilmiş anahtarlık.', featured: false }),
];

export const categories: Category[] = [
  { id: 'all', slug: 'all', label: 'Tüm Ürünler', active: true, displayOrder: 0 },
  { id: 'necklace', slug: 'necklace', label: 'Kolye', active: true, displayOrder: 1 },
  { id: 'earring', slug: 'earring', label: 'Küpe', active: true, displayOrder: 2 },
  { id: 'bracelet', slug: 'bracelet', label: 'Bileklik', active: true, displayOrder: 3 },
  { id: 'hairpin', slug: 'hairpin', label: 'Toka', active: true, displayOrder: 4 },
  { id: 'keychain', slug: 'keychain', label: 'Anahtarlık', active: true, displayOrder: 5 },
  { id: 'charm', slug: 'charm', label: 'Charm', active: true, displayOrder: 6 },
];

export const slides: HeroSlide[] = [
  { id: 'summer', imageUrl: bannerImage, eyebrow: 'Yaza özel', title: 'Sizin İçin Dizildi', description: 'Rengini seç, hikâyeni bileğinde taşı.' },
  { id: 'sea', imageUrl: necklaceImage, eyebrow: 'Denizden ilhamla', title: 'İnci Dokunuşu', description: 'Özenle toplanmış tonlardan oluşan zarif seri.' },
];

export const menuItems: MenuItem[] = [
  { id: 'home', label: 'Ana Sayfa', route: ROUTES.HOME },
  { id: 'login', label: 'Giriş Yap', route: ROUTES.LOGIN },
  { id: 'all', label: 'Tüm Ürünler', route: ROUTES.PRODUCTS },
  { id: 'necklace', label: 'Kolye', route: `${ROUTES.PRODUCTS}?category=necklace` },
  { id: 'earring', label: 'Küpe', route: `${ROUTES.PRODUCTS}?category=earring` },
  { id: 'bracelet', label: 'Bileklik', route: `${ROUTES.PRODUCTS}?category=bracelet` },
  { id: 'hairpin', label: 'Toka', route: `${ROUTES.PRODUCTS}?category=hairpin` },
  { id: 'keychain', label: 'Anahtarlık', route: `${ROUTES.PRODUCTS}?category=keychain` },
  { id: 'charm', label: 'Charm', route: `${ROUTES.PRODUCTS}?category=charm` },
  { id: 'about', label: 'Hakkımızda', route: `${ROUTES.HOME}#about` },
  { id: 'profile', label: 'Hesabım', route: ROUTES.PROFILE },
  { id: 'tracking', label: 'Sipariş Takibi', route: ROUTES.TRACK_ORDER },
  { id: 'help', label: 'Yardım & Destek', route: `${ROUTES.HOME}#help` },
];

export const content: AppContent = {
  checkout: {
    title: 'Güvenli ödeme', emptyTitle: 'Ödeme', empty: 'Sepetiniz boş.', memberFlow: 'Üye alışverişi', guestFlow: 'Misafir alışverişi',
    memberGreeting: 'Hesabınızla devam ediyorsunuz', memberHint: 'Kayıtlı adresinizi seçin; siparişiniz hesabınıza otomatik olarak eklenecek.',
    guestTitle: 'Üye olmadan devam edin', guestHint: 'Bilgileriniz yalnızca bu siparişin teslimatı ve takibi için kullanılacak.',
    loginQuestion: 'Zaten hesabınız var mı?', loginBenefit: 'Giriş yaparak kayıtlı adreslerinizi kullanabilir ve siparişinizi hesabınızdan takip edebilirsiniz.', loginAction: 'Giriş yap ve devam et',
    localDraftHint: 'Teslimat taslağınız bu cihazda otomatik kaydedilir. Kart bilgileriniz kaydedilmez.', deliveryTitle: 'Teslimat bilgileri', savedAddresses: 'Kayıtlı adresler', noAddress: 'Ödeme için hesabınıza önce bir teslimat adresi ekleyin.', manageAddresses: 'Adreslerime git',
    firstName: 'Ad', lastName: 'Soyad', email: 'E-posta', phone: 'Telefon', addressTitle: 'Adres başlığı', city: 'Şehir', district: 'İlçe', neighborhood: 'Mahalle', addressLine: 'Açık adres', postalCode: 'Posta kodu',
    preferencesTitle: 'Sipariş notları', giftWrapping: 'Hediye paketi istiyorum', giftNote: 'Hediye notu', notes: 'Sipariş notu', createOrder: 'Siparişi oluştur ve ödemeye geç', creatingOrder: 'Sipariş oluşturuluyor…',
    paymentTitle: 'Kart bilgileri', paymentHint: 'Kart bilgileriniz yalnızca ödeme başlatılırken kullanılır ve cihazda saklanmaz.', cardHolderName: 'Kart üzerindeki ad', cardNumber: 'Kart numarası', expireMonth: 'Son kullanma ayı', expireYear: 'Son kullanma yılı', cvc: 'CVC', startPayment: '3D Secure ödemeyi başlat', startingPayment: 'Ödeme başlatılıyor…',
    verificationTitle: '3D Secure doğrulama', verificationHint: 'Banka doğrulama ekranını tamamladıktan sonra aşağıdaki düğmeye dokunun.', confirmPayment: 'Doğrulamayı tamamladım', checkingPayment: 'Ödeme kontrol ediliyor…',
    successTitle: 'Siparişiniz alındı', successMember: 'Siparişinizi hesabınızdaki Siparişlerim alanından takip edebilirsiniz.', successGuest: 'Sipariş numaranızı saklayın. Bu numarayla Sipariş Takibi ekranından durumunu görebilirsiniz.', orderNumber: 'Sipariş numarası', continueShopping: 'Alışverişe dön', viewOrders: 'Siparişlerimi gör', trackOrder: 'Siparişi takip et',
    summaryTitle: 'Sipariş özeti', products: 'Ürünler', shipping: 'Kargo', free: 'Ücretsiz', total: 'Toplam', orderError: 'Sipariş oluşturulamadı.', paymentError: 'Ödeme başlatılamadı.', pendingPayment: 'Ödeme doğrulaması henüz tamamlanmadı.',
  },
  brandName: 'Miranne',
  header: { menu: 'Menüyü aç', search: 'Ara', account: 'Hesabım', cart: 'Sepetim', home: 'Ana sayfa' },
  home: { brandMark: 'M', collectionEyebrow: 'El yapımı • Sana özel', collectionTitle: 'Yeni koleksiyonu keşfet', collectionAction: 'Tümünü Gör', aboutTitle: 'Küçük detaylar, büyük anlamlar', aboutText: 'Her Miranne parçası, günlük anlarınıza renk katmak için küçük partiler halinde elde hazırlanır.', helpTitle: 'Yardıma mı ihtiyacın var?', helpText: 'Ürünler ve sipariş süreciyle ilgili bize her zaman ulaşabilirsin.' },
  products: { title: 'Ürünler', resultSuffix: 'ürün', sort: 'Sırala', filter: 'Filtrele', empty: 'Bu kategoride henüz ürün bulunmuyor.', featured: 'Öne çıkanlar', addToCart: 'Sepete Ekle', addedToCart: 'Sepete eklendi', detail: 'Ürün Detayı', description: 'Ürün hakkında', outOfStock: 'Stokta yok' },
  search: { placeholder: 'Ürünlerde ara', title: 'Arama', prompt: 'Aradığın parçayı yazmaya başla.', noResult: 'Aramana uygun ürün bulunamadı.', resultSuffix: 'sonuç' },
  auth: { loginTitle: 'Giriş Yap', loginSubtitle: 'Hesabınızla giriş yapın', email: 'E-Posta Adresi', password: 'Şifre', passwordConfirmation: 'Şifre (tekrar)', forgotPassword: 'Şifremi Unuttum', loginAction: 'GİRİŞ YAP', registerTitle: 'Kayıt Ol', registerSubtitle: 'Siparişlerinizi kolayca takip edebilmek veya daha fazlası için hesap oluşturun.', createAccount: 'Hesap Oluştur', createAccountAction: 'HESAP OLUŞTUR', firstName: 'Ad', lastName: 'Soyad', forgotTitle: 'Şifremi Sıfırla', forgotSubtitle: 'Şifrenizi sıfırlamak için size bir e-posta göndereceğiz.', resetAction: 'ŞİFREMİ SIFIRLA', resetTitle: 'Şifremi Sıfırla', resetSubtitle: 'Lütfen yeni şifrenizi girin.', sendAction: 'GÖNDER', successMessage: 'Parola sıfırlama işlemi başarılı.', invalidEmail: 'Geçerli bir e-posta adresi girin.', requiredField: 'Bu alan zorunludur.', passwordMismatch: 'Şifreler eşleşmiyor.' },
  cart: { title: 'Sepetim', empty: 'Sepetinizde ürün bulunmuyor', startShopping: 'ALIŞVERİŞE BAŞLA', quantity: 'Adet', total: 'TOPLAM', checkout: 'Ödeme işlemine geç', continue: 'Alışverişe devam et', shippingHint: 'Ücretsiz kargo için sepetinizi tamamlayın', shippingComplete: 'Harika! Ücretsiz kargo kazandınız ✨', remove: 'Ürünü kaldır', decrease: 'Adedi azalt', increase: 'Adedi artır' },
  profile: { title: 'Hesabım', greeting: 'Merhaba', orders: 'Siparişlerim', addresses: 'Adreslerim', favorites: 'Favorilerim', logout: 'Çıkış Yap', guestText: 'Siparişlerinizi ve favorilerinizi görmek için giriş yapın.' },
  common: { loading: 'Miranne hazırlanıyor…', retry: 'Tekrar Dene', back: 'Geri', close: 'Kapat', errorTitle: 'Bir şeyler ters gitti', notFoundCode: '404', notFoundTitle: 'Bu sayfa bulunamadı', notFoundAction: 'Ana Sayfaya Dön' },
};

export const appBootstrap: AppBootstrap = { products, categories, slides, menuItems, content };

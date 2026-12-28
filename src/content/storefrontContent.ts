import type { AppContent, Category, MenuItem } from '../models';
import { ROUTES } from '../constants/app';
import necklaceImage from '../../images/gorsel_2.png';

const menuStart: MenuItem[] = [
  { id: 'home', label: 'Ana sayfa', route: ROUTES.HOME },
  { id: 'login', label: 'Giriş yap', route: ROUTES.LOGIN },
  { id: 'all', label: 'Tüm ürünler', route: ROUTES.PRODUCTS },
];

const menuEnd: MenuItem[] = [
  { id: 'about', label: 'Hakkımızda', route: `${ROUTES.HOME}#about` },
  { id: 'profile', label: 'Hesabım', route: ROUTES.PROFILE },
  { id: 'coupons', label: 'Kuponlar', route: ROUTES.COUPONS },
  { id: 'tracking', label: 'Sipariş takibi', route: ROUTES.TRACK_ORDER },
  { id: 'contact', label: 'İletişim', route: ROUTES.CONTACT },
];

export function createMenuItems(categories: Category[]): MenuItem[] {
  const categoryItems = categories
    .filter((category) => category.active && category.id !== 'all')
    .sort((left, right) => left.displayOrder - right.displayOrder)
    .map((category) => ({ id: `category-${category.id}`, label: category.label, route: `${ROUTES.PRODUCTS}?category=${encodeURIComponent(category.id)}` }));
  return [...menuStart, ...categoryItems, ...menuEnd];
}

export const storyImage = necklaceImage;

export const content: AppContent = {
  checkout: {
    title: 'Siparişi tamamla', emptyTitle: 'Sipariş', empty: 'Sepetiniz boş.', emptyHint: 'Sipariş vermek için sepetinize ürün ekleyin.',
    memberGreeting: 'Hesabınızla devam ediyorsunuz', memberHint: 'Kayıtlı adresinizi seçin; siparişiniz hesabınıza otomatik olarak eklenecek.',
    loginQuestion: 'Zaten hesabınız var mı?', loginBenefit: 'Giriş yaparsanız kayıtlı adresinizi kullanabilirsiniz. Üye olmadan da devam edebilirsiniz.', loginAction: 'Giriş yap', loginError: 'Giriş işlemi başlatılamadı.',
    deliveryTitle: 'Teslimat bilgileri', savedAddresses: 'Kayıtlı adresler', noAddress: 'Sipariş için hesabınıza önce bir teslimat adresi ekleyin.', manageAddresses: 'Adreslerime git',
    firstName: 'Ad', lastName: 'Soyad', email: 'E-posta', phone: 'Telefon', addressTitle: 'Adres başlığı', city: 'Şehir', district: 'İlçe', neighborhood: 'Mahalle (isteğe bağlı)', addressLine: 'Açık adres', postalCode: 'Posta kodu (isteğe bağlı)',
    preferencesTitle: 'Sipariş notları', giftWrapping: 'Hediye paketi istiyorum', giftNote: 'Hediye notu', notes: 'Sipariş notu', createOrder: 'Siparişi oluştur', confirmCodeAndOrder: 'Kodu onayla ve siparişi oluştur', guestCodeTitle: 'E-posta doğrulama', guestCodeHint: 'Siparişi oluşturmak için e-postanıza gönderdiğimiz kodu girin.', creatingOrder: 'Sipariş oluşturuluyor…',
    paymentNote: 'Ödeme havale/EFT ile alınır. Siparişi oluşturduktan sonra IBAN bilgileri gösterilecek ve e-posta adresinize gönderilecektir.',
    successTitle: 'Siparişiniz alındı', successHint: 'Siparişiniz ödeme onayı bekliyor. Tutarı aşağıdaki hesaba gönderdiğinizde ödemeniz kontrol edilip siparişiniz onaylanacak.', successMember: 'Siparişinizi hesabınızdaki Siparişlerim alanından takip edebilirsiniz.', successGuest: 'Sipariş numaranızla güvenli takip ekranından durumunu görebilirsiniz.', orderNumber: 'Sipariş numarası', continueShopping: 'Alışverişe dön', viewOrders: 'Siparişlerimi gör', trackOrder: 'Siparişi takip et',
    summaryTitle: 'Sipariş özeti', total: 'Toplam', orderError: 'Sipariş oluşturulamadı.',
  },
  brandName: 'Miranne',
  header: { menu: 'Menüyü aç', search: 'Ara', account: 'Hesabım', cart: 'Sepetim', home: 'Ana sayfa', categories: 'Kategoriler' },
  home: { heroFirst: 'Sizin için', heroSecond: 'dizildi', heroText: 'Boncuk boncuk, elde dizilen takılar. Küçük seriler hâlinde hazırlanır.', heroAction: 'Ürünlere bak', collectionTitle: 'Öne çıkan parçalar', collectionAction: 'Tümünü gör', newTitle: 'Yeni gelenler', collectionEmpty: 'Şu an öne çıkan ürün yok', aboutTitle: 'Küçük detaylar, büyük anlamlar', aboutText: 'Her Miranne parçası, günlük anlarınıza renk katmak için küçük seriler hâlinde elde hazırlanır.', aboutAction: 'Tüm ürünlere bak', helpTitle: 'Siparişiniz ne durumda?', helpText: 'Sipariş numaranız ve e-posta adresinizle durumunu görebilir, havale bilgilerine yeniden ulaşabilirsiniz.', helpAction: 'Siparişi takip et' },
  products: { title: 'Ürünler', resultSuffix: 'ürün', sortAscending: 'Önce düşük fiyat', sortDescending: 'Önce yüksek fiyat', sortLabel: 'Sıralama', sortRecommended: 'Önerilenler', sortNewest: 'Önce yeniler', filter: 'Filtrele', minPrice: 'En düşük fiyat', maxPrice: 'En yüksek fiyat', onlyInStock: 'Yalnızca stoktakiler', onlyOnSale: 'Yalnızca indirimdekiler', clearFilters: 'Filtreleri temizle', noMatch: 'Seçtiğiniz filtrelere uyan ürün yok', noMatchHint: 'Fiyat aralığını genişletebilir ya da filtreleri temizleyebilirsiniz.', subcategories: 'Alt kategoriler', allOfCategory: 'Tümü', empty: 'Bu kategoride henüz ürün yok', emptyHint: 'Diğer kategorilere göz atabilirsiniz.', showAll: 'Tüm ürünleri göster', addToCart: 'Sepete ekle', addedToCart: 'Sepete eklendi', addedManyToCart: 'adet sepete eklendi', allInCart: 'Stoktaki tüm adetler sepetinizde', notOnSale: 'Henüz satışta değil', inCart: 'Sepetinizde', goToCart: 'Sepete git', addError: 'Ürün sepete eklenemedi.', favorite: 'Favorilerimde', favoriteLogin: 'Favorilere eklemek için giriş yapın', undo: 'Geri al', favoriteAdded: 'Favorilere eklendi', favoriteRemoved: 'Favorilerden çıkarıldı', favoriteError: 'Favoriler güncellenemedi.', notFound: 'Ürün bulunamadı', description: 'Ürün hakkında', similar: 'Benzer ürünler', breadcrumb: 'Konum', sku: 'Ürün kodu', outOfStock: 'Stokta yok', size: 'Ölçü', chooseSize: 'Önce ölçü seçin.', sizeSoldOut: 'Tükendi' },
  search: { placeholder: 'Ürünlerde ara', title: 'Arama', noResult: 'Aramanıza uygun ürün yok', noResultHint: 'Daha kısa bir kelime deneyin ya da tüm ürünlere bakın.', resultSuffix: 'sonuç', error: 'Arama yapılamadı.' },
  auth: { loginTitle: 'Giriş yap', loginSubtitle: 'Siparişlerinizi ve kayıtlı adreslerinizi görmek için hesabınıza girin.', loginRedirect: 'Güvenli giriş sayfasına yönlendirileceksiniz.', email: 'E-posta adresi', password: 'Şifre', passwordConfirmation: 'Şifre (tekrar)', forgotPassword: 'Şifremi unuttum', loginAction: 'Giriş yap', registerTitle: 'Hesabınız yok mu?', registerSubtitle: 'Hesap oluşturun; siparişlerinizi, adreslerinizi ve favorilerinizi tek yerden yönetin.', createAccount: 'Hesap oluştur', phone: 'Telefon', registered: 'Hesabınız oluşturuldu. Giriş yapmadan önce e-postanıza gönderdiğimiz kodu girin.', firstName: 'Ad', lastName: 'Soyad', forgotTitle: 'Şifremi sıfırla', forgotSubtitle: 'E-posta adresinizi yazın, size bir sıfırlama kodu gönderelim.', resetAction: 'Kod gönder', resetTitle: 'Yeni şifre belirleyin', resetSubtitle: 'Bu adrese kayıtlı bir hesap varsa e-postanıza bir kod gönderdik. Kodu ve yeni şifrenizi girin; kod 15 dakika geçerlidir.', resetCode: 'E-postadaki kod', resendCode: 'Yeni kod iste', newPassword: 'Yeni şifre', sendAction: 'Şifremi yenile', successMessage: 'Şifreniz yenilendi', successHint: 'Artık yeni şifrenizle giriş yapabilirsiniz.', invalidEmail: 'Geçerli bir e-posta adresi girin.', requiredField: 'Bu alan zorunludur.', passwordMismatch: 'Şifreler eşleşmiyor.', verifyTitle: 'E-postanızı doğrulayın', verifySubtitle: 'Hesabınızla giriş yapabilmeniz için e-posta adresinizi bir kez doğrulamanız gerekiyor.', sendCodeAction: 'Kod gönder', verifyAction: 'E-postamı doğrula', verified: 'E-posta adresiniz doğrulandı. Şimdi giriş yapabilirsiniz.', verificationCode: 'Doğrulama kodu', codeSentTo: 'adresine 6 haneli bir kod gönderdik.', codeTimeLeft: 'Kodun kalan süresi:', codeExpired: 'Kodun süresi doldu. Yeni kod isteyin.', resendIn: 'Yeni kod isteyebilmek için kalan süre:', resendAction: 'Kodu yeniden gönder', codeResent: 'Yeni kod gönderildi.', invalidCode: '6 haneli kodu girin.', changeEmail: 'E-posta adresini değiştir' },
  cart: { title: 'Sepetim', empty: 'Sepetiniz boş', emptyHint: 'Beğendiğiniz ürünleri ekleyin, burada görünsünler.', startShopping: 'Ürünlere bak', size: 'Ölçü', quantity: 'adet', quantityLabel: 'Adet', updateError: 'Sepet güncellenemedi.', checkout: 'Siparişi tamamla', continue: 'Alışverişe devam et', remove: 'Ürünü kaldır', decrease: 'Adedi azalt', increase: 'Adedi artır' },
  coupon: { label: 'Kupon kodu', apply: 'Uygula', applied: 'kuponu uygulandı', remove: 'Kaldır', removeLabel: 'Kuponu kaldır', offers: 'Kullanabileceğiniz kuponlar', discount: 'indirim', applyLabel: 'kuponunu uygula', guestText: 'Size özel kuponları görmek için giriş yapın.', pageHint: 'Kuponlarınızı sepette veya ödeme adımında uygulayabilirsiniz.', empty: 'Şu an kullanabileceğiniz kupon yok', emptyHint: 'Yeni kuponlar burada görünür.' },
  totals: { products: 'Ürünler', discount: 'Kupon indirimi', shipping: 'Kargo', free: 'Ücretsiz', total: 'Toplam' },
  profile: { title: 'Hesabım', greeting: 'Merhaba', orders: 'Siparişlerim', addresses: 'Adreslerim', favorites: 'Favorilerim', coupons: 'Kuponlarım', logout: 'Çıkış yap', guestText: 'Siparişlerinizi ve favorilerinizi görmek için giriş yapın.', detailsTitle: 'Bilgilerim', emailLabel: 'E-posta adresi (değiştirilemez)', save: 'Bilgileri kaydet', saved: 'Bilgileriniz kaydedildi', saveError: 'Bilgiler kaydedilemedi.', passwordTitle: 'Şifre', currentPassword: 'Mevcut şifre', newPasswordConfirmation: 'Yeni şifre (tekrar)', changePassword: 'Şifreyi değiştir', passwordChanged: 'Şifreniz değiştirildi', passwordError: 'Şifre değiştirilemedi.' },
  common: { loading: 'Miranne hazırlanıyor…', retry: 'Tekrar dene', back: 'Geri', close: 'Kapat', errorTitle: 'Bir şeyler ters gitti', notFoundCode: '404', notFoundTitle: 'Bu sayfa bulunamadı', notFoundHint: 'Adres değişmiş ya da ürün kaldırılmış olabilir.', notFoundAction: 'Ana sayfaya dön' },
  footer: { shop: 'Alışveriş', order: 'Sipariş', account: 'Hesap', facts: 'Bilmeniz gerekenler', tracking: 'Sipariş takibi', payment: 'Ödeme havale veya EFT ile alınır', gift: 'Siparişte hediye paketi ve not ekleyebilirsiniz', info: 'Bilgi', returns: 'Teslimat ve iade', distanceSales: 'Mesafeli satış sözleşmesi', privacy: 'KVKK aydınlatma metni' },
  contact: { title: 'İletişim', subtitle: 'Sorularınız için bize yazın ya da arayın.', loading: 'İletişim bilgileri yükleniyor', email: 'E-posta', phone: 'Telefon', workingHours: 'Çalışma saatleri', companyTitle: 'Şirket bilgileri', legalName: 'Ticari unvan', address: 'Adres', tax: 'Vergi dairesi ve numarası', trackingHint: 'Siparişinizin durumunu sipariş numaranızla görebilirsiniz.', trackingAction: 'Siparişi takip et' },
  legal: { loading: 'Metin yükleniyor', updatedAt: 'Son güncelleme:', draft: 'Bu metin taslaktır ve geçerli bir sözleşme ya da bilgilendirme değildir.', errorTitle: 'Metin açılamadı' },
};

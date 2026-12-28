import { LEGAL_SLUGS, SHIPPING_TEXT_PLACEHOLDER } from '../constants/app';
import type { LegalDocument, StoreInfo } from '../models';

/**
 * ÖRNEK VERİ. Backend uçları hazır olunca bu dosya silinir; tek kullanan yer httpServices.ts içindeki `store` bölümüdür.
 * Köşeli parantezli yerler satıcı tarafından doldurulacak bilgilerdir.
 */
export const mockStoreInfo: StoreInfo = {
  email: 'destek@example.com',
  phone: '0 (000) 000 00 00',
  workingHours: 'Hafta içi 10.00–18.00',
  legalName: '[Ticari unvan]',
  address: '[Açık adres, ilçe / şehir]',
  taxOffice: '[Vergi dairesi]',
  taxNumber: '[Vergi numarası]',
};

export const mockLegalDocuments: LegalDocument[] = [
  {
    slug: LEGAL_SLUGS.RETURNS, title: 'Teslimat ve iade', updatedAt: '2026-12-12', draft: true,
    sections: [
      { heading: 'Teslimat', paragraphs: [`Ödemeniz onaylandıktan sonra siparişiniz hazırlanır ve kargoya verilir. ${SHIPPING_TEXT_PLACEHOLDER}.`, 'Tahmini kargoya veriliş süresi: [gün sayısı] iş günü. Anlaşmalı kargo firması: [kargo firması].'] },
      { heading: 'Cayma hakkı', paragraphs: ['Ürünü teslim aldığınız günden itibaren 14 gün içinde gerekçe göstermeden cayma hakkınızı kullanabilirsiniz.', 'Cayma hakkının kullanılamadığı ürünler: [istisnalar].'] },
      { heading: 'İade nasıl yapılır?', paragraphs: ['Sipariş numaranızı belirterek bize e-posta gönderin. Ürünü [iade adresi] adresine [anlaşmalı kargo firması] ile gönderebilirsiniz.', 'İade kargo ücreti: [kimin karşılayacağı]. Ücret iadesi süresi ve yöntemi: [süre ve yöntem].'] },
      { heading: 'Hasarlı veya hatalı ürün', paragraphs: ['[Hasarlı ya da hatalı gelen ürün için izlenecek yol]'] },
    ],
  },
  {
    slug: LEGAL_SLUGS.DISTANCE_SALES, title: 'Mesafeli satış sözleşmesi', updatedAt: '2026-12-12', draft: true,
    sections: [
      { heading: 'Taraflar', paragraphs: ['Satıcı: [Ticari unvan], [açık adres], [telefon], [e-posta], [vergi dairesi ve numarası].', 'Alıcı: Sipariş sırasında adı, adresi ve iletişim bilgileri girilen kişi.'] },
      { heading: 'Sözleşmenin konusu', paragraphs: ['[Alıcının siteden sipariş verdiği ürünlerin satışı ve teslimine ilişkin hak ve yükümlülükler]'] },
      { heading: 'Ürün, fiyat ve ödeme', paragraphs: ['Ürünün nitelikleri, adedi ve toplam tutarı sipariş özetinde yer alır. Ödeme havale veya EFT ile yapılır.'] },
      { heading: 'Teslimat', paragraphs: ['[Teslim süresi, teslimat yöntemi ve gecikme hâlinde uygulanacak koşullar]'] },
      { heading: 'Cayma hakkı', paragraphs: ['[Cayma hakkının süresi, kullanımı, istisnaları ve iade koşulları]'] },
      { heading: 'Uyuşmazlıkların çözümü', paragraphs: ['[Başvurulabilecek tüketici hakem heyeti ve tüketici mahkemesi bilgisi]'] },
    ],
  },
  {
    slug: LEGAL_SLUGS.PRIVACY, title: 'KVKK aydınlatma metni', updatedAt: '2026-12-12', draft: true,
    sections: [
      { heading: 'Veri sorumlusu', paragraphs: ['[Ticari unvan], [açık adres], [e-posta].'] },
      { heading: 'İşlenen kişisel veriler', paragraphs: ['Ad, soyad, e-posta adresi, telefon numarası, teslimat adresi ve sipariş bilgileri.'] },
      { heading: 'İşleme amaçları ve hukuki sebepler', paragraphs: ['[Siparişin hazırlanması, teslimi ve müşteriyle iletişim gibi amaçlar ile dayandıkları hukuki sebepler]'] },
      { heading: 'Verilerin aktarılması', paragraphs: ['[Kargo firması, barındırma hizmeti gibi alıcı grupları ve aktarım amaçları]'] },
      { heading: 'Saklama süresi', paragraphs: ['[Veri türlerine göre saklama süreleri]'] },
      { heading: 'Haklarınız', paragraphs: ['[6698 sayılı Kanun’un 11. maddesindeki haklar ve başvuru yöntemi]'] },
    ],
  },
];

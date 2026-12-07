import { AcademicWeek, HolidayPeriod, Student, TopicGame } from '../types/agenda';

export const HOLIDAY_PERIODS: HolidayPeriod[] = [
  {
    title: '1. Dönem Ara Tatili',
    startDate: '2026-11-16',
    endDate: '2026-11-20',
    description: '1. Dönem Ara Tatili (16 – 20 Kasım 2026)',
  },
  {
    title: 'Yarıyıl Tatili',
    startDate: '2027-01-25',
    endDate: '2027-02-05',
    description: 'Yarıyıl Tatili (25 Ocak – 05 Şubat 2027)',
  },
  {
    title: '2. Dönem Ara Tatili ve Ramazan Bayramı',
    startDate: '2027-03-08',
    endDate: '2027-03-12',
    description: '2. Dönem Ara Tatili ve Ramazan Bayramı (08 – 12 Mart 2027)',
  },
  {
    title: 'Kurban Bayramı Tatili',
    startDate: '2027-05-16',
    endDate: '2027-05-19',
    description: 'Kurban Bayramı ve 19 Mayıs Atatürk’ü Anma, Gençlik ve Spor Bayramı',
  },
];

export const ACADEMIC_WEEKS: AcademicWeek[] = [
  {
    weekNumber: 1,
    label: '1. Hafta',
    dateRange: '14-18 Eylül 2026',
    startDate: '2026-09-14',
    endDate: '2026-09-18',
    monthLabel: 'Eylül',
    specialDays: ['İlköğretim Haftası'],
    subjects: {
      'Fen Bilimleri': {
        unit: '1. Ünite: Bilimsel Keşif Yolculuğu',
        topic: 'Bilimsel Bilgiye Ulaşma Yolları',
        outcome: 'FB.3.1.1. Bilimsel bilgiye ulaşma yollarını sorgulayabilme',
        assessment: 'Akran değerlendirme formu, performans görevi',
      },
      'Matematik': {
        unit: 'Sayılar ve Nicelikler (1)',
        topic: 'Sayılar · Sayıları Çözümleme',
        outcome: 'MAT.3.1.1 – MAT.3.1.2. 1000’e kadar olan sayıları okuma, yazma ve basamak çözümleme',
        assessment: 'Boşluk doldurma, eşleştirme ve çalışma kâğıdı',
      },
      'Türkçe': {
        unit: 'Hatırlatma Haftası',
        topic: 'Dinleme, Konuşma, Okuma, Yazma Kuralları',
        outcome: 'T.D.2.1 – T.Y.2.3. Dinleme, sesli/sessiz okuma ve yazım-noktalama kurallarını hatırlama',
        assessment: 'Gözlem formu, kontrol listesi',
      },
      'Hayat Bilgisi': {
        unit: 'Ben ve Okulum',
        topic: 'Güçlü ve Gelişime Açık Alanlar',
        outcome: 'HB.3.1.1. Güçlü ve gelişime açık olduğu alanlara karar verebilme',
        assessment: 'Öz değerlendirme formu, kişisel gelişim günlüğü',
      },
      'Görsel Sanatlar': {
        unit: 'Görsel İletişim ve Biçimlendirme',
        topic: 'Fikirden Görsel Sanat Çalışmasına: Uygulama Basamakları',
        outcome: 'G.3.1.1. Görsel sanat çalışmasını oluştururken uygulama basamaklarını kullanır.',
      },
      'Müzik': {
        unit: 'Dinleme-Söyleme',
        topic: 'İstiklâl Marşı',
        outcome: 'Mü.3.A.4. İstiklâl Marşı’nı saygıyla ve doğru telaffuzla söyler.',
      },
    },
  },
  {
    weekNumber: 2,
    label: '2. Hafta',
    dateRange: '21-25 Eylül 2026',
    startDate: '2026-09-21',
    endDate: '2026-09-25',
    monthLabel: 'Eylül',
    specialDays: ['15 Temmuz Demokrasi ve Millî Birlik Günü'],
    subjects: {
      'Fen Bilimleri': {
        unit: '1. Ünite: Bilimsel Keşif Yolculuğu',
        topic: 'Bilimsel Bilgiye Ulaşma Yolları · Bilim İnsanlarının Özellikleri',
        outcome: 'FB.3.1.1 – FB.3.1.2. Bilimsel bilgiye ulaşma ve bilim insanlarının özelliklerini genelleyebilme',
      },
      'Matematik': {
        unit: 'Sayılar ve Nicelikler (1)',
        topic: 'Sayıları Sıralama · Ritmik Sayma',
        outcome: 'MAT.3.1.3 – MAT.3.1.4. 1000’e kadar sayıları sıralama, en yakın onluk/yüzlüğe yuvarlama ve ritmik sayma',
      },
      'Türkçe': {
        unit: '1. Tema: Değerlerimizle Yaşıyoruz',
        topic: 'Dinleme, Konuşma, Okuma, Yazma',
        outcome: 'T.D.3.1 – T.Y.3.3. Ana fikir/ana duygu bulma, tahminde bulunma, yazım ve noktalama',
      },
      'Hayat Bilgisi': {
        unit: 'Ben ve Okulum',
        topic: 'Güçlü ve Gelişime Açık Alanlar',
        outcome: 'HB.3.1.1. Karar seçenekleri üzerinde mantıksal denetleme ve seçim yapma',
      },
      'Görsel Sanatlar': {
        unit: 'Görsel İletişim ve Biçimlendirme',
        topic: 'Fikirden Görsel Sanat Çalışmasına: Uygulama Basamakları',
        outcome: 'G.3.1.1. Beyin fırtınasından uygulamaya tasarım sürecini kullanır.',
      },
      'Müzik': {
        unit: 'Dinleme-Söyleme',
        topic: 'İstiklâl Marşı',
        outcome: 'Mü.3.A.4. İstiklâl Marşı’nı saygıyla söyler.',
      },
    },
  },
  {
    weekNumber: 3,
    label: '3. Hafta',
    dateRange: '28 Eylül-02 Ekim 2026',
    startDate: '2026-09-28',
    endDate: '2026-10-02',
    monthLabel: 'Eylül - Ekim',
    specialDays: [],
    subjects: {
      'Fen Bilimleri': {
        unit: '1. Ünite: Bilimsel Keşif Yolculuğu',
        topic: 'Bilim İnsanlarının Özellikleri',
        outcome: 'FB.3.1.2. Bilim insanlarının ortak ve farklı özelliklerini belirleyip önermede bulunma',
      },
      'Matematik': {
        unit: 'Sayılar ve Nicelikler (1)',
        topic: 'Ritmik Sayma · Tek ve Çift Sayılar',
        outcome: 'MAT.3.1.4 – MAT.3.1.5. 60/70/80/90 içinde altışar–dokuzar ve 1000 içinde onar/yüzer sayma; tek-çift sayılar',
      },
      'Türkçe': {
        unit: '1. Tema: Değerlerimizle Yaşıyoruz',
        topic: 'Dinleme, Konuşma, Okuma, Yazma',
        outcome: 'T.D.3.2 – T.Y.3.3. Olay sırası tahmini, bağlamdan sözcük anlamı ve kurallı cümle kurma',
      },
      'Hayat Bilgisi': {
        unit: 'Ben ve Okulum',
        topic: 'Okuldaki Hak ve Sorumluluklar',
        outcome: 'HB.3.1.2. Okuldaki hak ve sorumluluklarına uygun davranabilme',
      },
      'Görsel Sanatlar': {
        unit: 'Görsel İletişim ve Biçimlendirme',
        topic: 'Duygularımı Sanatla Anlatıyorum',
        outcome: 'G.3.1.2. İfadeci yaklaşımı kullanarak duygularını çalışmalarına yansıtır.',
      },
      'Müzik': {
        unit: 'Dinleme-Söyleme',
        topic: 'Sesimiz ve Nefesimiz',
        outcome: 'Mü.3.A.1. Konuşurken ve şarkı söylerken ses ve nefesini doğru kullanır.',
      },
    },
  },
  {
    weekNumber: 4,
    label: '4. Hafta',
    dateRange: '05-09 Ekim 2026',
    startDate: '2026-10-05',
    endDate: '2026-10-09',
    monthLabel: 'Ekim',
    specialDays: ['Hayvanları Koruma Günü (4 Ekim)'],
    subjects: {
      'Fen Bilimleri': {
        unit: '2. Ünite: Canlılar Dünyasına Yolculuk',
        topic: 'Canlıların Sınıflandırılması',
        outcome: 'FB.3.2.1. Canlıları mikroskopla görülebilen canlılar, mantarlar, bitkiler ve hayvanlar olarak sınıflandırma',
      },
      'Matematik': {
        unit: 'Sayılar ve Nicelikler (1)',
        topic: 'Tek-Çift Sayıların Toplamı · Sayı ve Şekil Örüntüleri',
        outcome: 'MAT.3.1.5 – MAT.3.1.7. Tek ve çift sayı toplamlarındaki örüntüyü keşfetme ve şekil örüntüleri',
      },
      'Türkçe': {
        unit: '1. Tema: Değerlerimizle Yaşıyoruz',
        topic: 'Dinleme, Konuşma, Okuma, Yazma',
        outcome: 'T.O.3.2 – T.Y.3.3. Okuma anlama, zıt/eş anlamlı sözcükler ve noktalama işaretleri',
      },
      'Hayat Bilgisi': {
        unit: 'Ben ve Okulum',
        topic: 'Okuldaki Hak ve Sorumluluklar',
        outcome: 'HB.3.1.2. Okuldaki hak ve sorumluluklarına uygun davranabilme',
      },
      'Görsel Sanatlar': {
        unit: 'Görsel İletişim ve Biçimlendirme',
        topic: 'Duygularımı Sanatla Anlatıyorum',
        outcome: 'G.3.1.2. Görsel sanat çalışmasında ifadeci yaklaşım',
      },
      'Müzik': {
        unit: 'Dinleme-Söyleme',
        topic: 'Sesimiz ve Nefesimiz',
        outcome: 'Mü.3.A.1. Diyafram nefesi ve uygun ton-gürlükte şarkı söyleme',
      },
    },
  },
  {
    weekNumber: 5,
    label: '5. Hafta',
    dateRange: '12-16 Ekim 2026',
    startDate: '2026-10-12',
    endDate: '2026-10-16',
    monthLabel: 'Ekim',
    specialDays: [],
    subjects: {
      'Fen Bilimleri': {
        unit: '2. Ünite: Canlılar Dünyasına Yolculuk',
        topic: 'Canlıların Sınıflandırılması',
        outcome: 'FB.3.2.1. Canlıların benzer ve farklı niteliklerini belirleyerek gruplandırma ve etiketleme',
      },
      'Matematik': {
        unit: 'Sayılar ve Nicelikler (1)',
        topic: 'Sayı ve Şekil Örüntüleri · Nesne Sayısını Tahmin Etme',
        outcome: 'MAT.3.1.7 – MAT.3.1.8. Örüntü kuralını sözlü ifade etme ve 100’e kadar nesne sayısını tahmin etme',
      },
      'Türkçe': {
        unit: '1. Tema & 2. Tema: Atatürk ve Kahramanlarımız',
        topic: 'Dinleme, Konuşma, Okuma, Yazma',
        outcome: 'T.D.3.2 – T.Y.3.3. İletileri doğruluk açısından karşılaştırma ve metin çözümleme',
      },
      'Hayat Bilgisi': {
        unit: 'Ben ve Okulum',
        topic: 'Çocuk Hakları',
        outcome: 'HB.3.1.3. Çocuk haklarını tanıtmak için plan yapma ve uygulama',
      },
      'Görsel Sanatlar': {
        unit: 'Görsel İletişim ve Biçimlendirme',
        topic: 'Güncel Kaynaklardan Fikir Geliştirme',
        outcome: 'G.3.1.3. Güncel sözlü, yazılı ve görsel kaynaklara dayalı fikir geliştirir.',
      },
      'Müzik': {
        unit: 'Dinleme-Söyleme',
        topic: 'Birlikte Söylüyoruz',
        outcome: 'Mü.3.A.2. Birlikte başlama, bitirme ve ses dengesi kurallarına uyar.',
      },
    },
  },
  {
    weekNumber: 6,
    label: '6. Hafta',
    dateRange: '19-23 Ekim 2026',
    startDate: '2026-10-19',
    endDate: '2026-10-23',
    monthLabel: 'Ekim',
    specialDays: [],
    subjects: {
      'Fen Bilimleri': {
        unit: '2. Ünite: Canlılar Dünyasına Yolculuk',
        topic: 'Duyu Organlarının İşlevleri',
        outcome: 'FB.3.2.2. Canlıların çevrelerini farklı yollarla algılamaları konusunda bilimsel çıkarım yapabilme',
      },
      'Matematik': {
        unit: 'Sayılar ve Nicelikler (1) & (2)',
        topic: 'Nesne Sayısını Tahmin Etme · Bütün, Yarım ve Çeyreğin Kesir Gösterimi',
        outcome: 'MAT.3.1.8 – MAT.3.1.9. Tahmin stratejileri ve bütün, yarım, çeyrek modelleri',
      },
      'Türkçe': {
        unit: '2. Tema: Atatürk ve Kahramanlarımız',
        topic: 'Dinleme, Konuşma, Okuma, Yazma',
        outcome: 'T.D.3.2 – T.Y.3.3. Neden-sonuç ilişkisi, jest ve mimik kullanımı, zıt ve eş anlamlılar',
      },
      'Hayat Bilgisi': {
        unit: 'Ben ve Okulum',
        topic: 'Çocuk Hakları',
        outcome: 'HB.3.1.3. Çocuk haklarını tanıtmak için uyguladığı planı değerlendirme',
      },
      'Görsel Sanatlar': {
        unit: 'Görsel İletişim ve Biçimlendirme',
        topic: 'Güncel Kaynaklardan Fikir Geliştirme',
        outcome: 'G.3.1.3. Güncel kaynaklardan özgün görsel fikirler üretir.',
      },
      'Müzik': {
        unit: 'Dinleme-Söyleme',
        topic: 'Birlikte Söylüyoruz',
        outcome: 'Mü.3.A.2. Toplulukla uyumlu şarkı söyleme etkinlikleri',
      },
    },
  },
  {
    weekNumber: 7,
    label: '7. Hafta',
    dateRange: '26-30 Ekim 2026',
    startDate: '2026-10-26',
    endDate: '2026-10-30',
    monthLabel: 'Ekim',
    specialDays: ['29 Ekim Cumhuriyet Bayramı'],
    subjects: {
      'Fen Bilimleri': {
        unit: '2. Ünite: Canlılar Dünyasına Yolculuk',
        topic: 'Duyu Organlarının İşlevleri',
        outcome: 'FB.3.2.2. Duyu organlarının işlevleri ile ilgili veri toplayarak kaydetme ve yorumlama',
      },
      'Matematik': {
        unit: 'Sayılar ve Nicelikler (2)',
        topic: 'Bütün, Yarım ve Çeyreğin Kesir Gösterimi',
        outcome: 'MAT.3.1.9. Bütün, yarım ve çeyrek modellerine uygun kesir temsillerini belirleme ve kullanma',
      },
      'Türkçe': {
        unit: '2. Tema: Atatürk ve Kahramanlarımız',
        topic: 'Dinleme, Konuşma, Okuma, Yazma',
        outcome: 'T.D.3.1 – T.Y.3.3. Kişi ve nesneleri karşılaştırma, özgün imza ve kısaltmalara gelen ekler',
      },
      'Hayat Bilgisi': {
        unit: 'Sağlığım ve Güvenliğim',
        topic: 'Sağlığı Koruma',
        outcome: 'HB.3.2.1. Sağlığını korumaya yönelik davranışlarını düzenleyebilme',
      },
      'Görsel Sanatlar': {
        unit: 'Kültürel Miras',
        topic: 'Sanat Eserlerinde Dönem ve Kültür',
        outcome: 'G.3.2.1. İstiklâl Savaşı yağlı boya ve geleneksel minyatür örnekleriyle dönem-kültür ilişkisi',
      },
      'Müzik': {
        unit: 'Dinleme-Söyleme',
        topic: 'Birlikte Söylüyoruz (Cumhuriyet Bayramı)',
        outcome: 'Mü.3.A.3. Belirli gün ve haftalarla ilgili müzikleri anlamına uygun söyler.',
      },
    },
  },
  {
    weekNumber: 8,
    label: '8. Hafta',
    dateRange: '02-06 Kasım 2026',
    startDate: '2026-11-02',
    endDate: '2026-11-06',
    monthLabel: 'Kasım',
    specialDays: ['Kızılay Haftası (29 Ekim-04 Kasım)'],
    subjects: {
      'Fen Bilimleri': {
        unit: '2. Ünite: Canlılar Dünyasına Yolculuk',
        topic: 'Duyu Organlarının İşlevleri · Canlıların Yaşam Döngüleri',
        outcome: 'FB.3.2.2 – FB.3.2.3. Canlıların yaşam döngülerini açıklamada tümevarımsal akıl yürütebilme',
      },
      'Matematik': {
        unit: 'Sayılar ve Nicelikler (2) · Okul Temelli Planlama',
        topic: 'Bir Bütünü Oluşturan Eş Parçalar',
        outcome: 'MAT.3.1.10. Bir bütünü eş parçalar oluşturacak şekilde birim kesir olarak çözümleyebilme',
      },
      'Türkçe': {
        unit: '2. Tema: Atatürk ve Kahramanlarımız · Okul Temelli Planlama',
        topic: 'Dinleme, Konuşma, Okuma, Yazma',
        outcome: 'T.D.3.1 – T.Y.3.3. Hazırlıksız yazma, zıt anlamlı sözcükleri yazıda kullanma',
      },
      'Hayat Bilgisi': {
        unit: 'Sağlığım ve Güvenliğim · Okul Temelli Planlama',
        topic: 'Güvenliği Tehdit Eden Durumlar',
        outcome: 'HB.3.2.2. Güvenliğini tehdit eden durumları tanımlama ve sorular sorma',
      },
      'Görsel Sanatlar': {
        unit: 'Kültürel Miras',
        topic: 'Sanat Eserlerinde Dönem ve Kültür',
        outcome: 'G.3.2.1. Sanat eserlerinin yapıldıkları dönemin sosyal olaylarını yansıttığını açıklar.',
      },
      'Müzik': {
        unit: 'Dinleme-Söyleme',
        topic: 'Birlikte Söylüyoruz',
        outcome: 'Mü.3.A.3. Belirli gün ve haftalarla ilgili Atatürk müzik etkinlikleri',
      },
    },
  },
  {
    weekNumber: 9,
    label: '9. Hafta',
    dateRange: '09-13 Kasım 2026',
    startDate: '2026-11-09',
    endDate: '2026-11-13',
    monthLabel: 'Kasım',
    specialDays: ['Atatürk Haftası (10-16 Kasım)', 'Afet Eğitimi Hazırlık Günü (12 Kasım)'],
    subjects: {
      'Fen Bilimleri': {
        unit: '2. Ünite & 3. Ünite: Yer Bilimciler İş Başında',
        topic: 'Canlıların Yaşam Döngüleri · Kayaçlar, Madenler ve Mineraller',
        outcome: 'FB.3.2.3 – FB.3.3.1. Kayaçlar, madenler ve mineraller arasında ilişki kurma',
      },
      'Matematik': {
        unit: 'Sayılar ve Nicelikler (2)',
        topic: 'Bir Bütünü Oluşturan Eş Parçalar · Bir Kesrin Payı ile Paydası Arasındaki İlişki',
        outcome: 'MAT.3.1.10 – MAT.3.1.11. Birim kesir ve pay-payda ilişkisi',
      },
      'Türkçe': {
        unit: '2. Tema: Atatürk ve Kahramanlarımız',
        topic: 'Dinleme, Konuşma, Okuma, Yazma',
        outcome: 'T.D.3.1 – T.Y.3.3. Atatürk Haftası metinleri, benzerlik/farklılık karşılaştırma ve yazım kuralları',
      },
      'Hayat Bilgisi': {
        unit: 'Sağlığım ve Güvenliğim',
        topic: 'Güvenliği Tehdit Eden Durumlar',
        outcome: 'HB.3.2.2. Güvenliği tehdit eden bir durumda yapılması gerekenler hakkında bilgi toplama',
      },
      'Görsel Sanatlar': {
        unit: 'Kültürel Miras',
        topic: 'Sanat Eserlerinde Dönem ve Kültür (Atatürk Haftası)',
        outcome: 'G.3.2.1. Millî mücadele ve Atatürk konulu sanat eserlerini inceleme',
      },
      'Müzik': {
        unit: 'Dinleme-Söyleme',
        topic: 'Birlikte Söylüyoruz (Atatürk Haftası)',
        outcome: 'Mü.3.A.3. Atatürk ile ilgili şarkı ve marşları anlamına uygun söyler.',
      },
    },
  },
  {
    weekNumber: 10,
    label: '10. Hafta',
    dateRange: '23-27 Kasım 2026',
    startDate: '2026-11-23',
    endDate: '2026-11-27',
    monthLabel: 'Kasım',
    specialDays: ['24 Kasım Öğretmenler Günü', 'Dünya Çocuk Hakları Günü (20 Kasım)'],
    subjects: {
      'Fen Bilimleri': {
        unit: '3. Ünite: Yer Bilimciler İş Başında',
        topic: 'Kayaçlar, Madenler ve Mineraller',
        outcome: 'FB.3.3.1. Kayaçlar, madenler ve minerallerle ilgili tümdengelimsel akıl yürütme',
      },
      'Matematik': {
        unit: 'Sayılar ve Nicelikler (2)',
        topic: 'Analog ve Dijital Saatlerde Zamanı Okuma ve Yazma · Zaman Ölçü Birimleri',
        outcome: 'MAT.3.1.12 – MAT.3.1.13. Saat okuma-yazma ve yıl, ay, hafta, gün, saat, dakika, saniye ilişkileri',
      },
      'Türkçe': {
        unit: '3. Tema: Doğayı Tanıyoruz',
        topic: 'Dinleme, Konuşma, Okuma, Yazma',
        outcome: 'T.D.3.1 – T.Y.3.3. Olay öncesi tahmini, eş anlamlı sözcükler ve sözcük sınıflandırma',
      },
      'Hayat Bilgisi': {
        unit: 'Sağlığım ve Güvenliğim',
        topic: 'Güvenliği Tehdit Eden Durumlar',
        outcome: 'HB.3.2.2. Güvenliği tehdit eden durumlarda topladığı bilgileri değerlendirme ve çıkarım yapma',
      },
      'Görsel Sanatlar': {
        unit: 'Görsel İletişim ve Biçimlendirme',
        topic: 'Geometrik ve Organik Biçimler',
        outcome: 'G.3.1.4. Gözleme dayalı çizimlerde çiçek, yaprak, deniz kabuğu gibi geometrik ve organik biçimler',
      },
      'Müzik': {
        unit: 'Müzik Kültürü',
        topic: 'Çalgılar',
        outcome: 'Mü.3.D.1. Vurmalı, nefesli, yaylı, tuşlu ve telli çalgıları özelliklerine göre sınıflandırır.',
      },
    },
  },
  {
    weekNumber: 11,
    label: '11. Hafta',
    dateRange: '30 Kasım-04 Aralık 2026',
    startDate: '2026-11-30',
    endDate: '2026-12-04',
    monthLabel: 'Aralık',
    specialDays: ['3 Aralık Dünya Engelliler Günü'],
    subjects: {
      'Fen Bilimleri': {
        unit: '3. Ünite: Yer Bilimciler İş Başında',
        topic: 'Kayaçlar, Madenler ve Mineraller · Fosil Oluşumu',
        outcome: 'FB.3.3.1 – FB.3.3.2. Fosil oluşumu aşamalarını sıralama ve bilgileri sentezleyebilme',
      },
      'Matematik': {
        unit: 'Sayılar ve Nicelikler (2)',
        topic: 'Zaman Ölçü Birimleri · Olayların Oluş Sürelerini Tahmin Etme',
        outcome: 'MAT.3.1.13 – MAT.3.1.14. Zaman birimleri ilişkileri ve oluş sürelerini tahmin etme',
      },
      'Türkçe': {
        unit: '3. Tema: Doğayı Tanıyoruz',
        topic: 'Dinleme, Konuşma, Okuma, Yazma',
        outcome: 'T.K.3.2 – T.Y.3.3. Yazma planı hazırlama, zıt/eş anlamlı sözcükler ve ayrıntılı yönergeler',
      },
      'Hayat Bilgisi': {
        unit: 'Sağlığım ve Güvenliğim',
        topic: 'Trafik Kuralları',
        outcome: 'HB.3.2.3. Trafik kurallarına uymanın önemini belirleme',
      },
      'Görsel Sanatlar': {
        unit: 'Görsel İletişim ve Biçimlendirme',
        topic: 'Geometrik ve Organik Biçimler',
        outcome: 'G.3.1.4. Gözleme dayalı çizimlerde geometrik ve organik biçimler',
      },
      'Müzik': {
        unit: 'Müzik Kültürü',
        topic: 'Çalgılar',
        outcome: 'Mü.3.D.1. Bildiği çalgıları özelliklerine göre sınıflandırır.',
      },
    },
  },
  {
    weekNumber: 12,
    label: '12. Hafta',
    dateRange: '07-11 Aralık 2026',
    startDate: '2026-12-07',
    endDate: '2026-12-11',
    monthLabel: 'Aralık',
    specialDays: ['İnsan Hakları ve Demokrasi Haftası (10 Aralık haftası)'],
    subjects: {
      'Fen Bilimleri': {
        unit: '3. Ünite: Yer Bilimciler İş Başında',
        topic: 'Fosil Oluşumu',
        outcome: 'FB.3.3.2. Fosil oluşum sürecini aşamalarıyla bir bütün haline getirme',
      },
      'Matematik': {
        unit: 'Sayılar ve Nicelikler (2)',
        topic: 'Olayların Oluş Sürelerini Tahmin Etme',
        outcome: 'MAT.3.1.14. Tahmini süre ile gerçek oluş süresini karşılaştırıp yargıda bulunma',
      },
      'Türkçe': {
        unit: '3. Tema: Doğayı Tanıyoruz',
        topic: 'Dinleme, Konuşma, Okuma, Yazma',
        outcome: 'T.D.3.1 – T.Y.3.3. Konuşma hatalarını fark etme, metin devam ettirme ve eş anlamlılar',
      },
      'Hayat Bilgisi': {
        unit: 'Sağlığım ve Güvenliğim',
        topic: 'Trafik Kuralları',
        outcome: 'HB.3.2.3. Trafik kurallarına uyma ile güvenlik arasında ilişki kurma',
      },
      'Görsel Sanatlar': {
        unit: 'Görsel İletişim ve Biçimlendirme',
        topic: 'Ön, Orta ve Arka Plan',
        outcome: 'G.3.1.5. İki boyutlu çalışmasında ön, orta ve arka planı ayırt ederek kullanır.',
      },
      'Müzik': {
        unit: 'Dinleme-Söyleme',
        topic: 'Ritim Çalgım',
        outcome: 'Mü.3.A.5. Oluşturduğu ritim çalgısıyla dinlediği ve söylediği müziğe eşlik eder.',
      },
    },
  },
  {
    weekNumber: 13,
    label: '13. Hafta',
    dateRange: '14-18 Aralık 2026',
    startDate: '2026-12-14',
    endDate: '2026-12-18',
    monthLabel: 'Aralık',
    specialDays: ['Tutum, Yatırım ve Türk Malları Haftası (12-18 Aralık)'],
    subjects: {
      'Fen Bilimleri': {
        unit: '3. Ünite & 4. Ünite: Maddeyi Tanıyalım, Karıştırıp Ayıralım',
        topic: 'Fosil Oluşumu · Maddenin Katı, Sıvı ve Gaz Hâli',
        outcome: 'FB.3.3.2 – FB.3.4.1. Çevresindeki maddeleri niteliklerine göre katı, sıvı, gaz olarak sınıflandırma',
      },
      'Matematik': {
        unit: 'Sayılar ve Nicelikler (2)',
        topic: 'Uzunluk ve Kütle Ölçü Birimleri · Madenî ve Kâğıt Paralar',
        outcome: 'MAT.3.1.15 – MAT.3.1.16. cm-m-km ve g-kg-ton ilişkileri; paraları değerlerine göre inceleme',
      },
      'Türkçe': {
        unit: '3. Tema & 4. Tema: Bilgi Hazinemiz',
        topic: 'Dinleme, Konuşma, Okuma, Yazma',
        outcome: 'T.D.3.1 – T.Y.3.3. Okuma hatalarını düzeltme, metin içeriği hakkında görüş oluşturma',
      },
      'Hayat Bilgisi': {
        unit: 'Sağlığım ve Güvenliğim & Ailem ve Toplum',
        topic: 'Trafik Kuralları · Aile ve Toplum',
        outcome: 'HB.3.2.3 – HB.3.3.1. Aile ve toplumun özelliklerini belirleme',
      },
      'Görsel Sanatlar': {
        unit: 'Görsel İletişim ve Biçimlendirme',
        topic: 'Ön, Orta ve Arka Plan',
        outcome: 'G.3.1.5. İki boyutlu çalışmasında ön, orta, arka plan düzenlemesi',
      },
      'Müzik': {
        unit: 'Dinleme-Söyleme',
        topic: 'Ritim Çalgım',
        outcome: 'Mü.3.A.5. Ritmik yapılara kendi ritim çalgısıyla eşlik etme',
      },
    },
  },
  {
    weekNumber: 14,
    label: '14. Hafta',
    dateRange: '21-25 Aralık 2026',
    startDate: '2026-12-21',
    endDate: '2026-12-25',
    monthLabel: 'Aralık',
    specialDays: [],
    subjects: {
      'Fen Bilimleri': {
        unit: '4. Ünite: Maddeyi Tanıyalım, Karıştırıp Ayıralım',
        topic: 'Maddenin Katı, Sıvı ve Gaz Hâli',
        outcome: 'FB.3.4.1. Maddeleri hâllerine göre gruplandırma ve etiketleme',
      },
      'Matematik': {
        unit: 'Sayılar ve Nicelikler (2)',
        topic: 'Madenî ve Kâğıt Paralar',
        outcome: 'MAT.3.1.16. Madenî ve kâğıt paraları değerlerine göre dönüştürme ve yeniden ifade etme',
      },
      'Türkçe': {
        unit: '4. Tema: Bilgi Hazinemiz',
        topic: 'Dinleme, Konuşma, Okuma, Yazma',
        outcome: 'T.D.3.3 – T.Y.3.5. Farklı metinlerdeki iletileri ilişkilendirme, bağlama ögeleri (ile, ve, ama, çünkü)',
      },
      'Hayat Bilgisi': {
        unit: 'Ailem ve Toplum',
        topic: 'Aile ve Toplum',
        outcome: 'HB.3.3.1. Aile ve toplum arasındaki ilişkiyi belirleme',
      },
      'Görsel Sanatlar': {
        unit: 'Görsel İletişim ve Biçimlendirme',
        topic: 'Sıcak ve Soğuk Renkler',
        outcome: 'G.3.1.7. Sanat elemanları ve tasarım ilkeleri: Sıcak ve soğuk renkler',
      },
      'Müzik': {
        unit: 'Müziksel Algı ve Bilgilenme',
        topic: 'Ritim Çalgım',
        outcome: 'Mü.3.B.3. Duyduğu basit ritim ve ezgiyi yansılama yöntemiyle tekrarlar.',
      },
    },
  },
  {
    weekNumber: 15,
    label: '15. Hafta',
    dateRange: '28 Aralık 2026 - 01 Ocak 2027',
    startDate: '2026-12-28',
    endDate: '2027-01-01',
    monthLabel: 'Aralık - Ocak',
    specialDays: [],
    subjects: {
      'Fen Bilimleri': {
        unit: '4. Ünite: Maddeyi Tanıyalım, Karıştırıp Ayıralım · Okul Temelli Planlama',
        topic: 'Maddenin Katı, Sıvı ve Gaz Hâli',
        outcome: 'FB.3.4.1. Çevresindeki maddeleri hâllerine göre sınıflandırabilme',
      },
      'Matematik': {
        unit: 'Sayılar ve Nicelikler (2) · Okul Temelli Planlama',
        topic: 'Madenî ve Kâğıt Paralar',
        outcome: 'MAT.3.1.16. Paranın değerini anlamını değiştirmeyecek şekilde farklı biçimlerde ifade etme',
      },
      'Türkçe': {
        unit: '4. Tema: Bilgi Hazinemiz',
        topic: 'Dinleme, Konuşma, Okuma, Yazma',
        outcome: 'T.D.3.1 – T.Y.3.5. Neden-sonuç yazma, yazım hatalarını bulup düzeltme',
      },
      'Hayat Bilgisi': {
        unit: 'Ailem ve Toplum',
        topic: 'Yardımlaşma',
        outcome: 'HB.3.3.2. Yardıma ihtiyacı olan bireylerin yaşamını kolaylaştırmak için plan yapma',
      },
      'Görsel Sanatlar': {
        unit: 'Görsel İletişim ve Biçimlendirme',
        topic: 'Pozitif-Negatif Mekân (Doluluk-Boşluk)',
        outcome: 'G.3.1.7. Mekân: Pozitif-negatif (doluluk-boşluk) ilişkisi',
      },
      'Müzik': {
        unit: 'Müziksel Algı ve Bilgilenme',
        topic: 'Ritim Çalgım',
        outcome: 'Mü.3.B.3. Basit ölçülerde ritim ve ezgi tekrarlama',
      },
    },
  },
  {
    weekNumber: 16,
    label: '16. Hafta',
    dateRange: '04-08 Ocak 2027',
    startDate: '2027-01-04',
    endDate: '2027-01-08',
    monthLabel: 'Ocak',
    specialDays: [],
    subjects: {
      'Fen Bilimleri': {
        unit: '4. Ünite: Maddeyi Tanıyalım, Karıştırıp Ayıralım',
        topic: 'Maddenin Hâlleri · Karışımlar ve Karışımların Ayrılması',
        outcome: 'FB.3.4.1 – FB.3.4.2. Karışımların ayrılmasında uygun yöntemlerle deney yapabilme',
      },
      'Matematik': {
        unit: 'İşlemlerden Cebirsel Düşünmeye',
        topic: 'Toplama ve Çıkarma İşlemlerinin Sonuçlarını Tahmin Etme ve Zihinden İşlem',
        outcome: 'MAT.3.2.1. Toplama ve çıkarma işlemlerini tahmin ve zihinden işlemle muhakeme etme',
      },
      'Türkçe': {
        unit: '4. Tema: Bilgi Hazinemiz · Okul Temelli Planlama',
        topic: 'Dinleme, Konuşma, Okuma, Yazma',
        outcome: 'T.D.3.1 – T.Y.3.3. Mektup/dilekçe/tebrik ile istek-öneri yazma',
      },
      'Hayat Bilgisi': {
        unit: 'Ailem ve Toplum · Okul Temelli Planlama',
        topic: 'Yardımlaşma',
        outcome: 'HB.3.3.2. Yardıma ihtiyacı olan bireylerin yaşamını kolaylaştırma planını uygulama',
      },
      'Görsel Sanatlar': {
        unit: 'Görsel İletişim ve Biçimlendirme',
        topic: 'Simetrik ve Asimetrik Denge',
        outcome: 'G.3.1.7. Denge: Simetrik ve asimetrik denge ilkelerini kullanır.',
      },
      'Müzik': {
        unit: 'Müziksel Algı ve Bilgilenme',
        topic: 'Uzun ve Kısa Sesler',
        outcome: 'Mü.3.B.1. Sayışma, tekerleme ve okul şarkılarında uzun ve kısa ses sürelerini fark eder.',
      },
    },
  },
  {
    weekNumber: 17,
    label: '17. Hafta',
    dateRange: '11-15 Ocak 2027',
    startDate: '2027-01-11',
    endDate: '2027-01-15',
    monthLabel: 'Ocak',
    specialDays: ['Enerji Tasarrufu Haftası (Ocak 2. Haftası)'],
    subjects: {
      'Fen Bilimleri': {
        unit: '4. Ünite: Maddeyi Tanıyalım, Karıştırıp Ayıralım',
        topic: 'Karışımların Ayrılması · Atıkların Ayrıştırılması',
        outcome: 'FB.3.4.2 – FB.3.4.3. Atıkların ayrıştırılmasına ilişkin problem çözebilme',
      },
      'Matematik': {
        unit: 'İşlemlerden Cebirsel Düşünmeye',
        topic: 'Toplama ve Çıkarma İşlemlerinde Tahmin ve Zihinden İşlem',
        outcome: 'MAT.3.2.1. Tahminî ve zihinden işlem sonuçlarının tutarlılığını ifade etme',
      },
      'Türkçe': {
        unit: '4. Tema: Bilgi Hazinemiz',
        topic: 'Dinleme, Konuşma, Okuma, Yazma',
        outcome: 'T.D.3.1 – T.Y.3.5. Anlatım ve yazım sürecini değerlendirme, metinler arası ilişki',
      },
      'Hayat Bilgisi': {
        unit: 'Ailem ve Toplum',
        topic: 'Yardımlaşma',
        outcome: 'HB.3.3.2. Uyguladığı yardımlaşma planını değerlendirme',
      },
      'Görsel Sanatlar': {
        unit: 'Görsel İletişim ve Biçimlendirme',
        topic: 'Koyu-Açık ve Zıt Renk Kontrastı',
        outcome: 'G.3.1.7. Kontrast: Koyu-açık ve zıt renk kontrastı',
      },
      'Müzik': {
        unit: 'Müziksel Algı ve Bilgilenme',
        topic: 'Uzun ve Kısa Sesler',
        outcome: 'Mü.3.B.1. Tartımsal kalıpları ritim çalgılarıyla seslendirir.',
      },
    },
  },
  {
    weekNumber: 18,
    label: '18. Hafta',
    dateRange: '18-22 Ocak 2027',
    startDate: '2027-01-18',
    endDate: '2027-01-22',
    monthLabel: 'Ocak',
    specialDays: [],
    subjects: {
      'Fen Bilimleri': {
        unit: '4. Ünite: Maddeyi Tanıyalım, Karıştırıp Ayıralım',
        topic: 'Atıkların Ayrıştırılması',
        outcome: 'FB.3.4.3. Atıkların ayrıştırılmasına ilişkin çözüm önerileri geliştirme',
      },
      'Matematik': {
        unit: 'İşlemlerden Cebirsel Düşünmeye',
        topic: 'Toplama ve Çıkarma İşlemlerini Çözümleme',
        outcome: 'MAT.3.2.2. Toplama ve çıkarmanın işlem adımlarını belirleme ve ilişkilendirme',
      },
      'Türkçe': {
        unit: 'Pekiştirme Haftası',
        topic: '1. Dönem Dinleme, Konuşma, Okuma ve Yazma Pekiştirme',
        outcome: 'T.D.3.1 – T.Y.3.3. Dönem içi kazanımların pekiştirilmesi ve değerlendirme',
      },
      'Hayat Bilgisi': {
        unit: 'Ailem ve Toplum',
        topic: 'Toplumsal Yaşamda Meslekler',
        outcome: 'HB.3.3.3. Mesleklerin toplumsal yaşamdaki önemini yorumlayabilme',
      },
      'Görsel Sanatlar': {
        unit: 'Sanat Eleştirisi ve Estetik',
        topic: 'Yerel Kültürümüze Ait Motifler',
        outcome: 'G.3.3.1. Mimari süsleme, halı, kilim ve giysilerdeki yerel kültür motiflerini fark eder.',
      },
      'Müzik': {
        unit: 'Müziksel Algı ve Bilgilenme',
        topic: 'Kalın ve İnce Sesler',
        outcome: 'Mü.3.B.7. Seslerin yüksekliklerini ve süre uzunluk-kısalıklarını ayırt eder.',
      },
    },
  },
  {
    weekNumber: 19,
    label: '19. Hafta',
    dateRange: '08-12 Şubat 2027',
    startDate: '2027-02-08',
    endDate: '2027-02-12',
    monthLabel: 'Şubat',
    specialDays: [],
    subjects: {
      'Fen Bilimleri': {
        unit: '4. Ünite & 5. Ünite: Hareketi Keşfediyorum',
        topic: 'Atıkların Ayrıştırılması · Varlıkların Hareketleri',
        outcome: 'FB.3.4.3 – FB.3.5.1. Varlıkların hareket durumlarını gözleme dayalı tahmin edebilme',
      },
      'Matematik': {
        unit: 'İşlemlerden Cebirsel Düşünmeye',
        topic: 'Çarpma ve Bölme İşlemlerinin Sonuçlarını Tahmin Etme ve Zihinden İşlem',
        outcome: 'MAT.3.2.3. Çarpma ve bölme bileşenleri ve zihinden/tahminî işlem muhakemesi',
      },
      'Türkçe': {
        unit: 'Hatırlatma Haftası (2. Dönem Başlangıcı)',
        topic: 'Dinleme, Konuşma, Okuma, Yazma Hatırlatma',
        outcome: 'T.D.3.1 – T.Y.3.3. Strateji seçme, söz varlığı ve yazılı anlatım pekiştirme',
      },
      'Hayat Bilgisi': {
        unit: 'Ailem ve Toplum & Yaşadığım Yer ve Ülkem',
        topic: 'Toplumsal Yaşamda Meslekler · Tarihî Mekân ve Doğal Güzellikler',
        outcome: 'HB.3.3.3 – HB.3.4.1. Tarihî mekân ve doğal güzelliklerin korunmasının önemini fark etme',
      },
      'Görsel Sanatlar': {
        unit: 'Görsel İletişim ve Biçimlendirme',
        topic: 'Üç Boyutlu Biçimlendirme: Malzemeyi Tanıma',
        outcome: 'G.3.1.6. Ahşap, metal, kumaş ve atık malzemelerle üç boyutlu çalışma',
      },
      'Müzik': {
        unit: 'Müziksel Algı ve Bilgilenme',
        topic: 'Kalın ve İnce Sesler',
        outcome: 'Mü.3.B.2. Müzikteki ses yüksekliklerini grafikle gösterir.',
      },
    },
  },
  {
    weekNumber: 20,
    label: '20. Hafta',
    dateRange: '15-19 Şubat 2027',
    startDate: '2027-02-15',
    endDate: '2027-02-19',
    monthLabel: 'Şubat',
    specialDays: [],
    subjects: {
      'Fen Bilimleri': {
        unit: '5. Ünite: Hareketi Keşfediyorum',
        topic: 'Varlıkların Hareketleri',
        outcome: 'FB.3.5.1. Varlıkların hareket durumlarına ilişkin çıkarım ve yargıda bulunma',
      },
      'Matematik': {
        unit: 'İşlemlerden Cebirsel Düşünmeye',
        topic: 'Çarpma ve Bölme İşlemlerini Çözümleme',
        outcome: 'MAT.3.2.4. Çarpma ve bölme işlemlerinin adımlarını belirleme ve birbiriyle ilişkilendirme',
      },
      'Türkçe': {
        unit: '5. Tema: Yeteneklerimizi Kullanıyoruz',
        topic: 'Dinleme, Konuşma, Okuma, Yazma',
        outcome: 'T.D.3.1 – T.Y.3.3. Söylem-görsel ilişkisi, sunum yapma ve öyküleyici metin sunma',
      },
      'Hayat Bilgisi': {
        unit: 'Yaşadığım Yer ve Ülkem',
        topic: 'Ülkemizin Yönetim Şekli',
        outcome: 'HB.3.4.2. Ülkemizin yönetim şekli ile ilgili kaynaklardan bilgi toplayabilme',
      },
      'Görsel Sanatlar': {
        unit: 'Görsel İletişim ve Biçimlendirme',
        topic: 'Üç Boyutlu Biçimlendirme: Ekleme ve Çıkarma',
        outcome: 'G.3.1.6. Ekleme ve çıkarma yoluyla üç boyutlu çalışma geliştirir.',
      },
      'Müzik': {
        unit: 'Müziksel Algı ve Bilgilenme',
        topic: 'Müzikte Hız ve Gürlük',
        outcome: 'Mü.3.B.4. Çabuk-yavaş hız ve kuvvetli-hafif gürlükte çalma ve söyleme',
      },
    },
  },
  {
    weekNumber: 21,
    label: '21. Hafta',
    dateRange: '22-26 Şubat 2027',
    startDate: '2027-02-22',
    endDate: '2027-02-26',
    monthLabel: 'Şubat',
    specialDays: [],
    subjects: {
      'Fen Bilimleri': {
        unit: '5. Ünite: Hareketi Keşfediyorum',
        topic: 'Kuvvet ve Etkileri',
        outcome: 'FB.3.5.2. Kuvvetin varlıklar üzerindeki etkilerini bilimsel gözleme dayalı tahmin edebilme',
      },
      'Matematik': {
        unit: 'İşlemlerden Cebirsel Düşünmeye',
        topic: 'Dört İşlemi Yönergelere Göre Yorumlama',
        outcome: 'MAT.3.2.5. Dört işlem gerektiren durumları yönergeleri takip ederek işlem diline dönüştürme',
      },
      'Türkçe': {
        unit: '5. Tema: Yeteneklerimizi Kullanıyoruz',
        topic: 'Dinleme, Konuşma, Okuma, Yazma',
        outcome: 'T.D.3.1 – T.Y.3.3. Benzetmeler, planlı çıkarım yazma ve kaynak gösterme',
      },
      'Hayat Bilgisi': {
        unit: 'Yaşadığım Yer ve Ülkem',
        topic: 'Ülkemizin Yönetim Şekli',
        outcome: 'HB.3.4.2. Ulaştığı kaynakların uygunluğunu açıklama ve bilgileri kaydetme',
      },
      'Görsel Sanatlar': {
        unit: 'Görsel İletişim ve Biçimlendirme',
        topic: 'Üç Boyutlu Biçimlendirme: İçten ve Dıştan Kuvvet',
        outcome: 'G.3.1.6. İçten ve dıştan kuvvet uygulayarak üç boyutlu biçimler oluşturur.',
      },
      'Müzik': {
        unit: 'Müziksel Algı ve Bilgilenme',
        topic: 'Müzikte Hız ve Gürlük',
        outcome: 'Mü.3.B.4. Müzikleri uygun hız ve gürlükte seslendirir.',
      },
    },
  },
  {
    weekNumber: 22,
    label: '22. Hafta',
    dateRange: '01-05 Mart 2027',
    startDate: '2027-03-01',
    endDate: '2027-03-05',
    monthLabel: 'Mart',
    specialDays: ['Yeşilay Haftası (1 Mart haftası)'],
    subjects: {
      'Fen Bilimleri': {
        unit: '5. Ünite: Hareketi Keşfediyorum',
        topic: 'Kuvvet ve Etkileri',
        outcome: 'FB.3.5.2. Kuvvetin hareket ve şekil değiştirmeye etkilerini sorgulama',
      },
      'Matematik': {
        unit: 'İşlemlerden Cebirsel Düşünmeye',
        topic: 'Dört İşlem Gerektiren Problemleri Çözme',
        outcome: 'MAT.3.2.6. Günlük yaşam problemlerinde verilen/istenilenleri belirleme ve çözme',
      },
      'Türkçe': {
        unit: '5. Tema: Yeteneklerimizi Kullanıyoruz',
        topic: 'Dinleme, Konuşma, Okuma, Yazma',
        outcome: 'T.D.3.1 – T.Y.3.3. Açıklayıcı metin yazma, dijital araçlarla sunma',
      },
      'Hayat Bilgisi': {
        unit: 'Yaşadığım Yer ve Ülkem',
        topic: 'Mustafa Kemal Atatürk’ün Başarıları ve Kişilik Özellikleri',
        outcome: 'HB.3.4.3. Atatürk’ün kişilik özelliklerini ve elde ettiği başarıları belirleme',
      },
      'Görsel Sanatlar': {
        unit: 'Kültürel Miras',
        topic: 'Eserlerde Madde, Form ve Fonksiyon',
        outcome: 'G.3.2.3. Sanat eserlerinin hangi malzemeden yapıldığını ve formunu açıklar.',
      },
      'Müzik': {
        unit: 'Müziksel Algı ve Bilgilenme',
        topic: 'Müzikte Hız ve Gürlük',
        outcome: 'Mü.3.B.4. Uygun hız ve gürlükte seslendirme çalışmaları',
      },
    },
  },
  {
    weekNumber: 23,
    label: '23. Hafta',
    dateRange: '15-19 Mart 2027',
    startDate: '2027-03-15',
    endDate: '2027-03-19',
    monthLabel: 'Mart',
    specialDays: [
      'İstiklâl Marşı’nın Kabulü (12 Mart)',
      'Şehitler Günü (18 Mart)',
      'Türk Dünyası ve Toplulukları Haftası',
    ],
    subjects: {
      'Fen Bilimleri': {
        unit: '5. Ünite & 6. Ünite: Yaşamımızı Kolaylaştıran Elektrik',
        topic: 'Kuvvet ve Etkileri · Elektrikli Araç Gereç',
        outcome: 'FB.3.5.2 – FB.3.6.1. Bazı araç gerecin elektrikli olduğuna ilişkin bilimsel çıkarım yapma',
      },
      'Matematik': {
        unit: 'İşlemlerden Cebirsel Düşünmeye',
        topic: 'Dört İşlem Gerektiren Problemleri Çözme',
        outcome: 'MAT.3.2.6. Problem çözme stratejileri geliştirme ve kontrol etme',
      },
      'Türkçe': {
        unit: '5. Tema & 6. Tema: Bilim Yolculuğu',
        topic: 'Dinleme, Konuşma, Okuma, Yazma',
        outcome: 'T.D.3.1 – T.Y.3.3. İlgi alanına göre dinleme seçimi ve açıklayıcı yazılar',
      },
      'Hayat Bilgisi': {
        unit: 'Yaşadığım Yer ve Ülkem',
        topic: 'Mustafa Kemal Atatürk’ün Başarıları ve Kişilik Özellikleri',
        outcome: 'HB.3.4.3. Atatürk’ün kişilik özellikleri ile başarıları arasında ilişki kurma',
      },
      'Görsel Sanatlar': {
        unit: 'Kültürel Miras',
        topic: 'Eserlerde Madde, Form ve Fonksiyon',
        outcome: 'G.3.2.3. Eserlerin ne amaçla yapıldığı; madde, form ve fonksiyon ilişkisi',
      },
      'Müzik': {
        unit: 'Müziksel Algı ve Bilgilenme',
        topic: 'Müzikte Hız ve Gürlük',
        outcome: 'Mü.3.B.7. Ses yüksekliği, gürlük ve hız basamaklarını ayırt eder.',
      },
    },
  },
  {
    weekNumber: 24,
    label: '24. Hafta',
    dateRange: '22-26 Mart 2027',
    startDate: '2027-03-22',
    endDate: '2027-03-26',
    monthLabel: 'Mart',
    specialDays: ['Orman Haftası (21-26 Mart)', 'Dünya Su Günü (22 Mart)'],
    subjects: {
      'Fen Bilimleri': {
        unit: '6. Ünite: Yaşamımızı Kolaylaştıran Elektrik',
        topic: 'Elektrikli Araç Gereç · Elektrikli Araç Gerecin Güvenli Kullanımı',
        outcome: 'FB.3.6.1 – FB.3.6.2. Elektrikli araç gerecin güvenli kullanımı üzerine eleştirel düşünme',
      },
      'Matematik': {
        unit: 'İşlemlerden Cebirsel Düşünmeye · Okul Temelli Planlama',
        topic: 'Dört İşlem Gerektiren Problemleri Çözme',
        outcome: 'MAT.3.2.6. Kısa yolları değerlendirme ve stratejileri genelleme',
      },
      'Türkçe': {
        unit: '6. Tema: Bilim Yolculuğu',
        topic: 'Dinleme, Konuşma, Okuma, Yazma',
        outcome: 'T.D.3.1 – T.Y.3.3. Atasözlerinin anlamları ve konuşma bağlamında kullanımı; gerçek-mecaz anlam',
      },
      'Hayat Bilgisi': {
        unit: 'Yaşadığım Yer ve Ülkem',
        topic: 'Millî Birlik ve Beraberlik',
        outcome: 'HB.3.4.4. Millî birlik ve beraberliğimizin ülkemize katkılarını açıklayabilme',
      },
      'Görsel Sanatlar': {
        unit: 'Sanat Eleştirisi ve Estetik',
        topic: 'Portre, Peyzaj, Natürmort ve Betimsel Sanat',
        outcome: 'G.3.3.2. Portre, peyzaj, natürmort ve betimsel sanat örneklerini karşılaştırır.',
      },
      'Müzik': {
        unit: 'Müziksel Algı ve Bilgilenme',
        topic: 'Müzikte Hız ve Gürlük',
        outcome: 'Mü.3.B.6. Notalar (ses yükseklikleri) ile renkleri eşleştirir.',
      },
    },
  },
  {
    weekNumber: 25,
    label: '25. Hafta',
    dateRange: '29 Mart-02 Nisan 2027',
    startDate: '2027-03-29',
    endDate: '2027-04-02',
    monthLabel: 'Mart - Nisan',
    specialDays: ['Kütüphaneler Haftası (Mart son haftası)'],
    subjects: {
      'Fen Bilimleri': {
        unit: '6. Ünite: Yaşamımızı Kolaylaştıran Elektrik',
        topic: 'Elektrikli Araç Gerecin Güvenli Kullanımı',
        outcome: 'FB.3.6.2. Elektrik kullanımında güvenliğin sağlanmasına yönelik akıl yürütme',
      },
      'Matematik': {
        unit: 'İşlemlerden Cebirsel Düşünmeye',
        topic: 'Dört İşlem Gerektiren Problemleri Çözme ve Yapılandırma',
        outcome: 'MAT.3.2.6 – MAT.3.2.7. Dört işlem gerektiren problem durumlarını yapılandırma',
      },
      'Türkçe': {
        unit: '6. Tema: Bilim Yolculuğu · Okul Temelli Planlama',
        topic: 'Dinleme, Konuşma, Okuma, Yazma',
        outcome: 'T.D.3.1 – T.Y.3.3. Deyim ve atasözlerini yazıda kullanma, okuma türü tercihi',
      },
      'Hayat Bilgisi': {
        unit: 'Yaşadığım Yer ve Ülkem',
        topic: 'Millî Birlik ve Beraberlik',
        outcome: 'HB.3.4.4. Millî birlik ve beraberliğimizin toplumsal hayata katkıları',
      },
      'Görsel Sanatlar': {
        unit: 'Sanat Eleştirisi ve Estetik',
        topic: 'Sanat Eseri Türlerini Karşılaştırma',
        outcome: 'G.3.3.2. Nazmi Ziya, Mahmut Cüda, Feyhaman Duran ve Sami Yetik eserlerini karşılaştırma',
      },
      'Müzik': {
        unit: 'Müziksel Yaratıcılık',
        topic: 'Dans Ediyorum',
        outcome: 'Mü.3.C.4. Farklı ritmik yapılardaki (3/4 ve 6/8) ezgilere uygun hareket eder.',
      },
    },
  },
  {
    weekNumber: 26,
    label: '26. Hafta',
    dateRange: '05-09 Nisan 2027',
    startDate: '2027-04-05',
    endDate: '2027-04-09',
    monthLabel: 'Nisan',
    specialDays: [],
    subjects: {
      'Fen Bilimleri': {
        unit: '6. Ünite: Yaşamımızı Kolaylaştıran Elektrik',
        topic: 'Elektriğin Tasarruflu Kullanımı',
        outcome: 'FB.3.6.3. Elektriği tasarruflu kullanma konusunda bilimsel veriye dayalı tahmin edebilme',
      },
      'Matematik': {
        unit: 'İşlemlerden Cebirsel Düşünmeye',
        topic: 'Dört İşlem Gerektiren Problemleri Yapılandırma · Dört İşlemde Eşitlik',
        outcome: 'MAT.3.2.7 – MAT.3.2.8. Problem kurma ve eşitliğin farklı anlamlarını yorumlama',
      },
      'Türkçe': {
        unit: '6. Tema: Bilim Yolculuğu',
        topic: 'Dinleme, Konuşma, Okuma, Yazma',
        outcome: 'T.D.3.1 – T.Y.3.3. Atasözleri, gerçek/mecaz anlam ve çevrim içi yazışma kuralları',
      },
      'Hayat Bilgisi': {
        unit: 'Doğa ve Çevre',
        topic: 'Doğadaki Varlıkların İnsan Yaşamındaki Önemi',
        outcome: 'HB.3.5.1. Doğadaki varlıkların insan yaşamı için önemini yorumlayabilme',
      },
      'Görsel Sanatlar': {
        unit: 'Kültürel Miras',
        topic: 'Millî Kültürümüz ve Diğer Kültürlerin Sanatı',
        outcome: 'G.3.2.2. Kendi kültürüne ve diğer kültürlere ait sanat eserlerini karşılaştırır.',
      },
      'Müzik': {
        unit: 'Müziksel Yaratıcılık',
        topic: 'Dans Ediyorum',
        outcome: 'Mü.3.C.4. Farklı ritmik yapılardaki ezgilere uygun hareket etme',
      },
    },
  },
  {
    weekNumber: 27,
    label: '27. Hafta',
    dateRange: '12-16 Nisan 2027',
    startDate: '2027-04-12',
    endDate: '2027-04-16',
    monthLabel: 'Nisan',
    specialDays: [],
    subjects: {
      'Fen Bilimleri': {
        unit: '6. Ünite & 7. Ünite: Toprağı Tanıyorum, Tarımı Keşfediyorum',
        topic: 'Elektriğin Tasarruflu Kullanımı · Toprak Oluşumu ve Yapısı',
        outcome: 'FB.3.6.3 – FB.3.7.1. Toprak oluşumunu ve yapısını bilimsel olarak gözlemleyebilme',
      },
      'Matematik': {
        unit: 'İşlemlerden Cebirsel Düşünmeye & Nesnelerin Geometrisi (1)',
        topic: 'Dört İşlemde Eşitlik · Geometrik Cisimlerin Özellikleri',
        outcome: 'MAT.3.2.8 – MAT.3.3.1. Geometrik cisimlerin köşe, yüz ve ayrıt özelliklerini yorumlama',
      },
      'Türkçe': {
        unit: '6. Tema: Bilim Yolculuğu',
        topic: 'Dinleme, Konuşma, Okuma, Yazma',
        outcome: 'T.D.3.1 – T.Y.3.3. Gerçek/mecaz anlam, atasözleri ve noktalama kuralları',
      },
      'Hayat Bilgisi': {
        unit: 'Doğa ve Çevre',
        topic: 'Kroki ve Konum',
        outcome: 'HB.3.5.2. Krokiyi kullanarak bulunduğu yerin konumunu algılayabilme',
      },
      'Görsel Sanatlar': {
        unit: 'Kültürel Miras',
        topic: 'Müze ve Sanat Eseri Karşılaştırmaları',
        outcome: 'G.3.2.2. Müze, sanat galerisi ve farklı kültürlere ait eser karşılaştırmaları',
      },
      'Müzik': {
        unit: 'Müziksel Algı ve Bilgilenme',
        topic: 'Dans Ediyorum',
        outcome: 'Mü.3.B.5. Müziklerdeki aynı ve farklı söz kümelerini harekete dönüştürür.',
      },
    },
  },
  {
    weekNumber: 28,
    label: '28. Hafta',
    dateRange: '19-23 Nisan 2027',
    startDate: '2027-04-19',
    endDate: '2027-04-23',
    monthLabel: 'Nisan',
    specialDays: ['23 Nisan Ulusal Egemenlik ve Çocuk Bayramı'],
    subjects: {
      'Fen Bilimleri': {
        unit: '7. Ünite: Toprağı Tanıyorum, Tarımı Keşfediyorum',
        topic: 'Toprak Oluşumu ve Yapısı',
        outcome: 'FB.3.7.1. Toprağın yapısına ilişkin veri toplayarak kaydetme ve açıklama',
      },
      'Matematik': {
        unit: 'Nesnelerin Geometrisi (1)',
        topic: 'Geometrik Cisimlerin Özellikleri · Geometrik Şekilleri Sınıflandırma',
        outcome: 'MAT.3.3.1 – MAT.3.3.2. Kenar sayılarına göre geometrik şekilleri sınıflandırabilme',
      },
      'Türkçe': {
        unit: '7. Tema: Millî Kültürümüz',
        topic: 'Dinleme, Konuşma, Okuma, Yazma',
        outcome: 'T.D.3.1 – T.Y.3.3. Görsellerden konuşma içeriği oluşturma ve 23 Nisan metinleri',
      },
      'Hayat Bilgisi': {
        unit: 'Doğa ve Çevre',
        topic: 'Afet Öncesi, Afet Anı ve Afet Sonrasında Yapılması Gerekenler',
        outcome: 'HB.3.5.3. Afetlere yönelik yapılması gerekenleri sınıflandırabilme',
      },
      'Görsel Sanatlar': {
        unit: 'Sanat Eleştirisi ve Estetik',
        topic: 'Eserde Sanat Elemanları',
        outcome: 'G.3.3.3. Sanat eserinde kullanılan sanat elemanlarını gösterir ve söyler.',
      },
      'Müzik': {
        unit: 'Müziksel Yaratıcılık',
        topic: 'Dans Ediyorum (23 Nisan)',
        outcome: 'Mü.3.C.2. Müziklerde yer alan farklı ezgi cümlelerini dansa ve oyuna dönüştürür.',
      },
    },
  },
  {
    weekNumber: 29,
    label: '29. Hafta',
    dateRange: '26-30 Nisan 2027',
    startDate: '2027-04-26',
    endDate: '2027-04-30',
    monthLabel: 'Nisan',
    specialDays: ['29 Nisan Kût’ül Amâre Zaferi', '1 Mayıs Emek ve Dayanışma Günü'],
    subjects: {
      'Fen Bilimleri': {
        unit: '7. Ünite: Toprağı Tanıyorum, Tarımı Keşfediyorum',
        topic: 'Toprak Oluşumu ve Yapısı · Bitki Yetiştirme',
        outcome: 'FB.3.7.1 – FB.3.7.2. Bir bitkinin yetişmesi için gerekenleri genelleyebilme',
      },
      'Matematik': {
        unit: 'Nesnelerin Geometrisi (1)',
        topic: 'Geometrik Şekilleri Sınıflandırma · Geometrik Şekiller ve Cisimler Çizme',
        outcome: 'MAT.3.3.2 – MAT.3.3.3. Matematiksel araç ve teknolojileri kullanarak şekil ve cisim çizme',
      },
      'Türkçe': {
        unit: '7. Tema: Millî Kültürümüz',
        topic: 'Dinleme, Konuşma, Okuma, Yazma',
        outcome: 'T.D.3.1 – T.Y.3.3. Katılmadığı görüşlere öneri sunma, görsellerle destekli yazı',
      },
      'Hayat Bilgisi': {
        unit: 'Doğa ve Çevre',
        topic: 'Afet Öncesi, Afet Anı ve Afet Sonrasında Yapılması Gerekenler',
        outcome: 'HB.3.5.3. Afet öncesi, anı ve sonrasında yapılması gerekenleri tasnif ve etiketleme',
      },
      'Görsel Sanatlar': {
        unit: 'Sanat Eleştirisi ve Estetik',
        topic: 'Eserde Tasarım İlkeleri',
        outcome: 'G.3.3.3. Sanat eserinde kullanılan tasarım ilkelerini gösterir ve söyler.',
      },
      'Müzik': {
        unit: 'Müzik Kültürü',
        topic: 'Halk Dansları Oynuyorum',
        outcome: 'Mü.3.D.2. Çevresindeki halk danslarını müzikleriyle tanır ve uygular.',
      },
    },
  },
  {
    weekNumber: 30,
    label: '30. Hafta',
    dateRange: '03-07 Mayıs 2027',
    startDate: '2027-05-03',
    endDate: '2027-05-07',
    monthLabel: 'Mayıs',
    specialDays: ['Trafik ve İlk Yardım Haftası (Mayıs 1. Haftası)'],
    subjects: {
      'Fen Bilimleri': {
        unit: '7. Ünite: Toprağı Tanıyorum, Tarımı Keşfediyorum',
        topic: 'Bitki Yetiştirme',
        outcome: 'FB.3.7.2. Bitki yetiştirmek için gerekli ortak özellikleri belirleme ve önerme sunma',
      },
      'Matematik': {
        unit: 'Nesnelerin Geometrisi (1)',
        topic: 'Geometrik Şekillerin Çevre Uzunluklarını Tahmin Etme · Sıvı Miktarını Tahmin Etme',
        outcome: 'MAT.3.3.4 – MAT.3.3.5. Çevre uzunluğu ve standart sıvı ölçü birimleriyle tahmin',
      },
      'Türkçe': {
        unit: '7. Tema: Millî Kültürümüz',
        topic: 'Dinleme, Konuşma, Okuma, Yazma',
        outcome: 'T.D.3.1 – T.Y.3.3. Okuma stratejisine karar verme, öyküleyici metin yazma',
      },
      'Hayat Bilgisi': {
        unit: 'Doğa ve Çevre',
        topic: 'Çevresel Sürdürülebilirlik',
        outcome: 'HB.3.5.4. Çevresel sürdürülebilirliğe yönelik kaynaklardan bilgi toplayabilme',
      },
      'Görsel Sanatlar': {
        unit: 'Sanat Eleştirisi ve Estetik',
        topic: 'Sanat Eserini İnceleme: Tanımlama',
        outcome: 'G.3.3.4. Sanat eleştirisinin tanımlama basamağını uygular.',
      },
      'Müzik': {
        unit: 'Dinleme-Söyleme',
        topic: 'Halk Dansları Oynuyorum',
        outcome: 'Mü.3.A.6. Kendi kültüründen oyunlar oynayarak şarkı ve türküler söyler.',
      },
    },
  },
  {
    weekNumber: 31,
    label: '31. Hafta',
    dateRange: '10-14 Mayıs 2027',
    startDate: '2027-05-10',
    endDate: '2027-05-14',
    monthLabel: 'Mayıs',
    specialDays: ['Anneler Günü (Mayıs 2. Pazarı)'],
    subjects: {
      'Fen Bilimleri': {
        unit: '7. Ünite & 8. Ünite: Canlıların Yaşam Alanlarına Yolculuk',
        topic: 'Bitki Yetiştirme · Yaşam Alanları',
        outcome: 'FB.3.7.2 – FB.3.8.1. Canlıların yaşam alanlarının özelliklerini kanıtla belirleme',
      },
      'Matematik': {
        unit: 'Nesnelerin Geometrisi (1) & (2)',
        topic: 'Sıvı Miktarını Tahmin Etme · Simetri Doğrusu',
        outcome: 'MAT.3.3.5 – MAT.3.3.6. Birden fazla simetri doğrusu olan şekilleri çözümleyebilme',
      },
      'Türkçe': {
        unit: '7. Tema & 8. Tema: Hak ve Sorumluluklarımız',
        topic: 'Dinleme, Konuşma, Okuma, Yazma',
        outcome: 'T.D.3.1 – T.Y.3.3. İletilere katılma/katılmama gerekçeleri ve görüş oluşturma',
      },
      'Hayat Bilgisi': {
        unit: 'Doğa ve Çevre',
        topic: 'Çevresel Sürdürülebilirlik',
        outcome: 'HB.3.5.4. Ulaştığı kaynakların uygunluğunu açıklama ve kaydetme',
      },
      'Görsel Sanatlar': {
        unit: 'Sanat Eleştirisi ve Estetik',
        topic: 'Sanat Eserini İnceleme: Çözümleme',
        outcome: 'G.3.3.4. Renk düzeni, çizgi, denge ve mekân açısından çözümleme basamağı',
      },
      'Müzik': {
        unit: 'Dinleme-Söyleme',
        topic: 'Halk Dansları Oynuyorum',
        outcome: 'Mü.3.A.6. Kendi kültüründen oyunlar oynayarak türkü söyler.',
      },
    },
  },
  {
    weekNumber: 32,
    label: '32. Hafta',
    dateRange: '20-21 Mayıs 2027',
    startDate: '2027-05-20',
    endDate: '2027-05-21',
    monthLabel: 'Mayıs',
    specialDays: ['19 Mayıs Atatürk’ü Anma, Gençlik ve Spor Bayramı', 'Müzeler Haftası (18-24 Mayıs)'],
    subjects: {
      'Fen Bilimleri': {
        unit: '8. Ünite: Canlıların Yaşam Alanlarına Yolculuk',
        topic: 'Yaşam Alanları',
        outcome: 'FB.3.8.1. Yaşam alanlarına ilişkin veri setleri oluşturma ve açıklama',
      },
      'Matematik': {
        unit: 'Nesnelerin Geometrisi (2)',
        topic: 'Simetrik Şekli Tamamlama · Simetrik Şekil Oluşturma',
        outcome: 'MAT.3.3.7 – MAT.3.3.8. Yatay ve dikey simetri doğrusuna göre şekil tamamlama ve kodlama',
      },
      'Türkçe': {
        unit: '8. Tema: Hak ve Sorumluluklarımız',
        topic: 'Dinleme, Konuşma, Okuma, Yazma',
        outcome: 'T.D.3.1 – T.Y.3.3. Pekiştirmeli sözcükleri doğru yazma ve noktalama ilişkisi',
      },
      'Hayat Bilgisi': {
        unit: 'Bilim, Teknoloji ve Sanat',
        topic: 'Bilimsel Gelişmelerin Günlük Yaşama Etkisi',
        outcome: 'HB.3.6.1. Bilimsel gelişmelerin günlük yaşama etkisini yorumlayabilme',
      },
      'Görsel Sanatlar': {
        unit: 'Sanat Eleştirisi ve Estetik',
        topic: 'Sanat Eserini İnceleme: Yorumlama',
        outcome: 'G.3.3.4. Eserin hissettirdikleri ve anlatmak istediği düşünceyi yorumlama',
      },
      'Müzik': {
        unit: 'Müzik Kültürü',
        topic: 'Müzik Kültürümü Geliştiriyorum',
        outcome: 'Mü.3.D.3. Geleneksel müzik kültürümüzü yansıtan eserleri dinler.',
      },
    },
  },
  {
    weekNumber: 33,
    label: '33. Hafta',
    dateRange: '24-28 Mayıs 2027',
    startDate: '2027-05-24',
    endDate: '2027-05-28',
    monthLabel: 'Mayıs',
    specialDays: ['İstanbul’un Fethi (29 Mayıs)'],
    subjects: {
      'Fen Bilimleri': {
        unit: '8. Ünite: Canlıların Yaşam Alanlarına Yolculuk',
        topic: 'Yaşam Alanları · Canlı Çeşitliliği',
        outcome: 'FB.3.8.1 – FB.3.8.2. Yaşam alanındaki canlı çeşitliliğini ölçümle tanımlama',
      },
      'Matematik': {
        unit: 'Nesnelerin Geometrisi (2) · Okul Temelli Planlama',
        topic: 'Simetrik Şekil Oluşturma',
        outcome: 'MAT.3.3.8. Yönergeleri takip ederek şeklin simetrisini oluşturma',
      },
      'Türkçe': {
        unit: '8. Tema: Hak ve Sorumluluklarımız',
        topic: 'Dinleme, Konuşma, Okuma, Yazma',
        outcome: 'T.D.3.1 – T.Y.3.3. Çevrim içi okuma alışkanlıkları ve ayrıntılı yönergeler yazma',
      },
      'Hayat Bilgisi': {
        unit: 'Bilim, Teknoloji ve Sanat',
        topic: 'Teknolojik Gelişmelerin Günlük Yaşama Etkisi',
        outcome: 'HB.3.6.2. Teknolojik gelişmelerin günlük yaşama etkisini belirleme',
      },
      'Görsel Sanatlar': {
        unit: 'Sanat Eleştirisi ve Estetik',
        topic: 'Sanat Eserini İnceleme: Yargı',
        outcome: 'G.3.3.4. Yargı aşamasında eserin değeri hakkında gerekçeli görüş bildirir.',
      },
      'Müzik': {
        unit: 'Müzik Kültürü',
        topic: 'Müziğimiz ve Değerlerimiz',
        outcome: 'Mü.3.D.4. Millî ve manevi değerlerle ilgili müzik dağarcığı (Dede Efendi, Muharrem Ertaş)',
      },
    },
  },
  {
    weekNumber: 34,
    label: '34. Hafta',
    dateRange: '31 Mayıs-04 Haziran 2027',
    startDate: '2027-05-31',
    endDate: '2027-06-04',
    monthLabel: 'Mayıs - Haziran',
    specialDays: [],
    subjects: {
      'Fen Bilimleri': {
        unit: '8. Ünite: Canlıların Yaşam Alanlarına Yolculuk',
        topic: 'Canlı Çeşitliliği',
        outcome: 'FB.3.8.2. Yaşam alanındaki canlı çeşitliliğini operasyonel olarak tanımlama',
      },
      'Matematik': {
        unit: 'Veriye Dayalı Araştırma',
        topic: 'Veriyle Çalışma ve Veriye Dayalı Karar Verme',
        outcome: 'MAT.3.4.1. Kategorik ve nicel araştırma soruları oluşturma ve veri toplama planı',
      },
      'Türkçe': {
        unit: '8. Tema: Hak ve Sorumluluklarımız',
        topic: 'Dinleme, Konuşma, Okuma, Yazma',
        outcome: 'T.D.3.1 – T.Y.3.3. Konuşma ortamını gözden geçirme ve pekiştirmeli sözcükler',
      },
      'Hayat Bilgisi': {
        unit: 'Bilim, Teknoloji ve Sanat · Okul Temelli Planlama',
        topic: 'Teknolojik Gelişmelerin Günlük Yaşama Etkisi',
        outcome: 'HB.3.6.2. Teknolojik gelişmelerle günlük yaşam arasında ilişki kurma',
      },
      'Görsel Sanatlar': {
        unit: 'Sanat Eleştirisi ve Estetik',
        topic: 'Sanat Eseri ve Diğer Nesneler',
        outcome: 'G.3.3.5. Sanat eseri ile günlük kullanım nesneleri arasındaki farkları ifade eder.',
      },
      'Müzik': {
        unit: 'Müziksel Yaratıcılık',
        topic: 'Duygularımı Sanatla Anlatıyorum',
        outcome: 'Mü.3.C.1. Dinlediği müziklerle ilgili duygu ve düşüncelerini drama, resim, şiirle ifade eder.',
      },
    },
  },
  {
    weekNumber: 35,
    label: '35. Hafta',
    dateRange: '07-11 Haziran 2027',
    startDate: '2027-06-07',
    endDate: '2027-06-11',
    monthLabel: 'Haziran',
    specialDays: ['Çevre ve İklim Değişikliği Haftası (Haziran 2. Haftası)'],
    subjects: {
      'Fen Bilimleri': {
        unit: '8. Ünite: Canlıların Yaşam Alanlarına Yolculuk',
        topic: 'Canlı Çeşitliliği',
        outcome: 'FB.3.8.2. Bilgi toplama, doğruluk değerlendirme ve çıkarım yapma',
      },
      'Matematik': {
        unit: 'Veriye Dayalı Araştırma',
        topic: 'Veriyle Çalışma ve Veriye Dayalı Karar Verme',
        outcome: 'MAT.3.4.1. Çetele, sıklık tablosu ve nokta grafiğiyle verileri görselleştirme',
      },
      'Türkçe': {
        unit: '8. Tema: Hak ve Sorumluluklarımız · Okul Temelli Planlama',
        topic: 'Dinleme, Konuşma, Okuma, Yazma',
        outcome: 'T.D.3.1 – T.Y.3.4. Yazma ortamını değerlendirme ve planlı yazma',
      },
      'Hayat Bilgisi': {
        unit: 'Bilim, Teknoloji ve Sanat',
        topic: 'Sanatçıların Sanata Katkıları',
        outcome: 'HB.3.6.3. Sanatçıların sanata katkılarına yönelik kaynaklardan bilgi toplama',
      },
      'Görsel Sanatlar': {
        unit: 'Sanat Eleştirisi ve Estetik',
        topic: 'Sanat Eserinin Değeri',
        outcome: 'G.3.3.6. Sanat eserinin duyuşsal, tarihî ve estetik bir değere sahip olduğunu fark eder.',
      },
      'Müzik': {
        unit: 'Müzik Kültürü',
        topic: 'Ezgi Oluşturuyorum',
        outcome: 'Mü.3.C.3. Çalgılar veya sesi ile doğaçlama ezgi denemeleri yapar.',
      },
    },
  },
  {
    weekNumber: 36,
    label: '36. Hafta',
    dateRange: '14-18 Haziran 2027',
    startDate: '2027-06-14',
    endDate: '2027-06-18',
    monthLabel: 'Haziran',
    specialDays: [],
    subjects: {
      'Fen Bilimleri': {
        unit: '8. Ünite: Canlıların Yaşam Alanlarına Yolculuk',
        topic: 'Yaşam Alanlarının Korunmasının Canlı Çeşitliliğine Etkisi',
        outcome: 'FB.3.8.3. Yaşam alanlarının korunması için yapılacakları sorgulayabilme',
      },
      'Matematik': {
        unit: 'Veriye Dayalı Araştırma',
        topic: 'Veriyle Çalışma ve Veriye Dayalı Karar Verme',
        outcome: 'MAT.3.4.1. Araştırma sonuçlarını yorumlama ve sorulara göre değerlendirme',
      },
      'Türkçe': {
        unit: 'Pekiştirme Haftası',
        topic: 'Yıl Sonu Dinleme, Konuşma, Okuma, Yazma Pekiştirme',
        outcome: 'T.D.3.1 – T.Y.3.3. Tüm yıl kazanımlarının pekiştirilmesi ve sunumlar',
      },
      'Hayat Bilgisi': {
        unit: 'Bilim, Teknoloji ve Sanat',
        topic: 'Sanatçıların Sanata Katkıları',
        outcome: 'HB.3.6.3. Kaynak uygunluğunu açıklama ve ulaştığı bilgileri kaydetme',
      },
      'Görsel Sanatlar': {
        unit: 'Sanat Eleştirisi ve Estetik',
        topic: 'Sanatta Etik',
        outcome: 'G.3.3.7. Sanat alanındaki etik kurallara (saygı, özgünlük) uygun davranır.',
      },
      'Müzik': {
        unit: 'Dinleme-Söyleme',
        topic: 'Müzik Çalışmalarımız',
        outcome: 'Mü.3.A.7. Bireysel ve grup olarak hazırladığı müzik çalışmalarını sergiler.',
      },
    },
  },
  {
    weekNumber: 37,
    label: '37. Hafta',
    dateRange: '21-25 Haziran 2027',
    startDate: '2027-06-21',
    endDate: '2027-06-25',
    monthLabel: 'Haziran',
    specialDays: ['Sosyal Etkinlik Haftası · Karne Haftası'],
    subjects: {
      'Fen Bilimleri': { unit: 'Sosyal Etkinlik', topic: 'Yıl Sonu Sosyal Etkinlik ve Bilim Sergisi', outcome: 'Sosyal Etkinlik Haftası' },
      'Matematik': { unit: 'Sosyal Etkinlik', topic: 'Matematik Oyunları ve Sosyal Etkinlik', outcome: 'Sosyal Etkinlik Haftası' },
      'Türkçe': { unit: 'Sosyal Etkinlik', topic: 'Okuma Şenliği ve Yıl Sonu Etkinlikleri', outcome: 'Sosyal Etkinlik Haftası' },
      'Hayat Bilgisi': { unit: 'Sosyal Etkinlik', topic: 'Sosyal Etkinlik ve Paylaşım', outcome: 'Sosyal Etkinlik Haftası' },
      'Görsel Sanatlar': { unit: 'Sosyal Etkinlik', topic: 'Yıl Sonu Resim Sergisi', outcome: 'Sosyal Etkinlik Haftası' },
      'Müzik': { unit: 'Sosyal Etkinlik', topic: 'Yıl Sonu Dinletisi', outcome: 'Sosyal Etkinlik Haftası' },
    },
  },
];

export function findHolidayForDate(dateStr: string): HolidayPeriod | null {
  return HOLIDAY_PERIODS.find((h) => dateStr >= h.startDate && dateStr <= h.endDate) ?? null;
}

export function findAcademicWeekForDate(dateStr: string): AcademicWeek | null {
  const exact = ACADEMIC_WEEKS.find((w) => dateStr >= w.startDate && dateStr <= w.endDate);
  if (exact) return exact;
  // Handle weekends inside a week span (Sat/Sun immediately following a school week)
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const day = dt.getDay();
  if (day === 6 || day === 0) {
    const fridayOffset = day === 6 ? -1 : -2;
    const friday = new Date(y, m - 1, d + fridayOffset);
    const fStr = formatLocalDateISO(friday);
    return ACADEMIC_WEEKS.find((w) => fStr >= w.startDate && fStr <= w.endDate) ?? null;
  }
  return null;
}

export function formatLocalDateISO(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatTurkishFullDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    weekday: 'long',
  }).format(dateObj);
}

export interface BehaviorEmojiLevel {
  score: number;
  emoji: string;
  label: string;
  shortLabel: string;
  bg: string;
  border: string;
  text: string;
}

export const BEHAVIOR_EMOJI_LEVELS: BehaviorEmojiLevel[] = [
  {
    score: 1,
    emoji: '😟',
    label: 'Destek Gerekli',
    shortLabel: 'Destek',
    bg: '#FFE4E6',
    border: '#FDA4AF',
    text: '#9F1239',
  },
  {
    score: 2,
    emoji: '😐',
    label: 'Gayret Etmeli',
    shortLabel: 'Gayret',
    bg: '#FFEDD5',
    border: '#FDBA74',
    text: '#9A3412',
  },
  {
    score: 3,
    emoji: '🙂',
    label: 'İyi',
    shortLabel: 'İyi',
    bg: '#FEF3C7',
    border: '#FCD34D',
    text: '#92400E',
  },
  {
    score: 4,
    emoji: '😄',
    label: 'Çok İyi',
    shortLabel: 'Çok İyi',
    bg: '#E0F2FE',
    border: '#7DD3FC',
    text: '#075985',
  },
  {
    score: 5,
    emoji: '🤩',
    label: 'Harika!',
    shortLabel: 'Harika!',
    bg: '#DCFCE7',
    border: '#86EFAC',
    text: '#166534',
  },
];

export const MAARIF_BEHAVIOR_TAGS = [
  '🤝 İş Birliği',
  '🎒 Sorumluluk',
  '💬 Güzel İletişim',
  '🧘 Öz Düzenleme',
  '📚 Çalışkanlık',
  '💛 Saygı ve Nezaket',
  '🌱 Çevre Duyarlılığı',
  '✋ Derse Katılım',
  '🎨 Yaratıcılık',
  '🔔 Dikkat Hatırlatması',
];

export const STARTER_STUDENTS: Omit<Student, 'ownerId'>[] = [
  { id: 'stu_3a_01', studentNo: 1, fullName: 'Nil', active: true },
  { id: 'stu_3a_02', studentNo: 2, fullName: 'Zeynep', active: true },
  { id: 'stu_3a_03', studentNo: 3, fullName: 'Zehra', active: true },
  { id: 'stu_3a_04', studentNo: 4, fullName: 'Yusuf', active: true },
  { id: 'stu_3a_05', studentNo: 5, fullName: 'Yağız', active: true },
  { id: 'stu_3a_06', studentNo: 6, fullName: 'Mustafa', active: true },
  { id: 'stu_3a_07', studentNo: 7, fullName: 'Boğaçhan', active: true },
  { id: 'stu_3a_08', studentNo: 8, fullName: 'Ali', active: true },
  { id: 'stu_3a_09', studentNo: 9, fullName: 'Adem', active: true },
  { id: 'stu_3a_10', studentNo: 10, fullName: 'Başak', active: true },
  { id: 'stu_3a_11', studentNo: 11, fullName: 'Berat', active: true },
  { id: 'stu_3a_12', studentNo: 12, fullName: 'Defne', active: true },
  { id: 'stu_3a_13', studentNo: 13, fullName: 'Elif', active: true },
  { id: 'stu_3a_14', studentNo: 14, fullName: 'Elif Aksa', active: true },
  { id: 'stu_3a_15', studentNo: 15, fullName: 'Esma', active: true },
  { id: 'stu_3a_16', studentNo: 16, fullName: 'Halil', active: true },
  { id: 'stu_3a_17', studentNo: 17, fullName: 'Hamza', active: true },
  { id: 'stu_3a_18', studentNo: 18, fullName: 'Nilüfer', active: true },
  { id: 'stu_3a_19', studentNo: 19, fullName: 'Kasım', active: true },
  { id: 'stu_3a_20', studentNo: 20, fullName: 'Eslem', active: true },
  { id: 'stu_3a_21', studentNo: 21, fullName: 'Zümra', active: true },
  { id: 'stu_3a_22', studentNo: 22, fullName: 'Cemre', active: true },
  { id: 'stu_3a_23', studentNo: 23, fullName: 'Muhammet', active: true },
  { id: 'stu_3a_24', studentNo: 24, fullName: 'Ayşenaz', active: true },
  { id: 'stu_3a_25', studentNo: 25, fullName: 'Abdulrahman', active: true },
  { id: 'stu_3a_26', studentNo: 26, fullName: 'Mustafa', active: true },
  { id: 'stu_3a_27', studentNo: 27, fullName: 'Yiğit', active: true },
  { id: 'stu_3a_28', studentNo: 28, fullName: 'Ece', active: true },
  { id: 'stu_3a_29', studentNo: 29, fullName: 'Muhammed Taha', active: true },
  { id: 'stu_3a_30', studentNo: 30, fullName: 'Alya', active: true },
  { id: 'stu_3a_31', studentNo: 31, fullName: 'Günalp', active: true },
  { id: 'stu_3a_32', studentNo: 32, fullName: 'Hatice', active: true },
];

export const STARTER_GAMES: Omit<TopicGame, 'ownerId'>[] = [
  {
    id: 'game_math_1',
    title: 'Basamak Avcısı & Tek-Çift Yarışı',
    subject: 'Matematik',
    topic: 'Sayıları Çözümleme · Tek ve Çift Sayılar',
    weekNumber: 4,
    gameType: 'akilli_tahta',
    durationMinutes: 15,
    materials: 'Akıllı tahta, takım puan kartları',
    rules: 'İki takım sırayla tahtadaki 3 basamaklı sayının yüzlük-onluk-birlik değerini çözer ve tek/çift durumunu söyler. Doğru yanıt +10 puan.',
    externalUrl: '',
    favorite: true,
  },
  {
    id: 'game_math_2',
    title: 'Analog ve Dijital Saat İstasyonu',
    subject: 'Matematik',
    topic: 'Analog ve Dijital Saatlerde Zamanı Okuma',
    weekNumber: 10,
    gameType: 'kart_eslestirme',
    durationMinutes: 20,
    materials: 'Analog saat modeli, dijital saat kartları',
    rules: 'Öğrenciler masalara dağıtılan analog saat kartlarıyla dijital saat kartlarını eşleştirir; en hızlı grup zil sesini çalar.',
    externalUrl: '',
    favorite: true,
  },
  {
    id: 'game_fen_1',
    title: 'Canlılar Dünyası Sınıflandırma Kutusu',
    subject: 'Fen Bilimleri',
    topic: 'Canlıların Sınıflandırılması',
    weekNumber: 5,
    gameType: 'sinif_ici',
    durationMinutes: 15,
    materials: '4 etiketli kutu (Bitki, Hayvan, Mantar, Mikroskobik Canlı), resimli kartlar',
    rules: 'Her öğrenci çektiği kartı doğru canlı grubuna bırakır ve bir özelliğini arkadaşlarına açıklar.',
    externalUrl: '',
    favorite: true,
  },
  {
    id: 'game_tr_1',
    title: 'Eş ve Zıt Anlamlı Kelime Köprüsü',
    subject: 'Türkçe',
    topic: 'Eş ve Zıt Anlamlı Sözcükler',
    weekNumber: 9,
    gameType: 'akilli_tahta',
    durationMinutes: 15,
    materials: 'Sözcük kartları veya akıllı tahta eşleştirme',
    rules: 'Söylenen sözcüğün eş veya zıt anlamlısını 5 saniyede bulan öğrenci köprüden geçer ve cümle kurar.',
    externalUrl: '',
    favorite: false,
  },
  {
    id: 'game_hb_1',
    title: 'Trafik ve Afet Güvenliği Doğru Karar Çarkı',
    subject: 'Hayat Bilgisi',
    topic: 'Güvenliği Tehdit Eden Durumlar · Trafik Kuralları',
    weekNumber: 11,
    gameType: 'sinif_ici',
    durationMinutes: 20,
    materials: 'Durum senaryosu kartları, yeşil/kırmızı kartlar',
    rules: 'Okunan senaryoda güvenli davranışı yeşil kartla, riskli davranışı kırmızı kartla gösterip nedenini açıklayın.',
    externalUrl: '',
    favorite: false,
  },
  {
    id: 'game_muz_1',
    title: 'Ritim Çalgımla Yankı Oyunu',
    subject: 'Müzik',
    topic: 'Ritim Çalgım · Uzun ve Kısa Sesler',
    weekNumber: 14,
    gameType: 'sinif_ici',
    durationMinutes: 10,
    materials: 'Ritim çubukları veya el alkışı',
    rules: 'Öğretmenin vurduğu iki ölçülük basit ritim kalıbını sınıf ve gruplar sırayla yankılar.',
    externalUrl: '',
    favorite: false,
  },
];

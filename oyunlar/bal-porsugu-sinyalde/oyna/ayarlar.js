// OYUNUN KURALLARI, YAZILARI VE YERLEŞİMİ. Değişikliklerin çoğu yalnız burada yapılır.
// Uzunluk birimi yaklaşık bir metre, hızlar saniyede metre, güçler 100 üzerinden.
const AYAR = {
  porsuk: { yuru: 3.6, kos: 6.6, kazi: 3.4, zipla: 4.7, yercekimi: 11.5 },
  enerji: { kos: 15, kazi: 17, zipla: 7, isir: 5, dolum: 8 },
  bakici: { enCok: 8, yuru: 1.6, kos: 5.6, gorus: 15, vurus: 25, baygin: 6 },
  ziyaretci: 24,
  kaos: { masa: 2, cop: 1, atistirmalik: 4, bakici: 4, ziyaretci: 0.5 },
  // zorluk seçeneklerinin çarpanları: bakıcı hızı, ağ darbesi, koşarken harcanan enerji
  zorluk: { kolay: [.86, .6, .7], normal: [1, 1, 1], zor: [1.1, 1.4, 1.2] },
  dost: { gorus: 8, baygin: 10, kaos: 4 }, // güçlü hayvan bakıcıları bu kadar yakında fark edip savurur
  atistirmalik: { enerji: 25, can: 10 },
};
const YAZI = {
  
  baslik: (n, h) => `${n}. görev: ${h.yi} kurtar!`,
  adim: [ // her görevin adımları: h = hayvan, m = hedefe uzaklık
    (h, m) => `Baş bakıcıyı ısır, kafesin anahtarını al (${m}\u00a0m)`,
    (h, m) => `${h.nin} kafesini aç (${m}\u00a0m)`,
    (h, m) => `${h.yi} ana kapıya götür (${m}\u00a0m)`,
    (h, m) => `Kapı açık, ${h.ile} birlikte kaç (${m}\u00a0m)`],
  isaret: ['baş bakıcı', 'kafes', 'ana kapı', 'ana kapı'],
  dukkan: ['Simit', 'Hediyelik', 'Dondurma', 'Bal evi', 'Çay bahçesi'],
  tabela: ['ÇIKIŞ', 'GORİL', 'FLAMİNGOLAR', 'ZÜRAFALAR'],
  kapiAdi: 'HAYVANAT BAHÇESİ',
};
// GÖREVLER: her görevde bir hayvan kurtarılır. Sırayı değiştirmek ya da yenisini eklemek için listeyi düzenle.
// tur: sekil.js içindeki model. kafes: x1, z1, x2, z2 (kapısı batıda). boy: kafes yüksekliği. olcek: hayvanın büyüklüğü.
// hiz: seni izleme hızı. guclu: bakıcıları savurur ve ana kapıyı kırar. bas: baş bakıcının gezdiği yer. bakici: baştaki bakıcı sayısı.
const GOREVLER = [
  { ad: 'Goril', yi: 'Gorili', nin: 'Gorilin', ile: 'gorille', tur: 'goril', kafes: [23, -11, 29.5, -5.4], boy: 2.9, olcek: 1.45, hiz: 6.4, guclu: true, bas: [13, -1], bakici: 4, ipucu: 'Goril bakıcıları savurur ve ana kapıyı kırar.' },
  { ad: 'Fil', yi: 'Fili', nin: 'Filin', ile: 'fille', tur: 'fil', kafes: [-31, -8.4, -24.5, -2.8], boy: 3.6, olcek: 1.7, hiz: 5.2, guclu: true, bas: [2, 0], bakici: 5, ipucu: 'Fil yavaş ama çok güçlü. Önünden çekil, bakıcıları savursun.' },
  { ad: 'Zürafa', yi: 'Zürafayı', nin: 'Zürafanın', ile: 'zürafayla', tur: 'zurafa', kafes: [0, -30.6, 6, -25.6], boy: 4.4, olcek: 1.6, hiz: 6.8, bas: [2, -21], bakici: 5, ipucu: 'Zürafa hızlı ama dövüşmez. Bakıcıları sen ısır.' },
  { ad: 'Flamingo', yi: 'Flamingoyu', nin: 'Flamingonun', ile: 'flamingoyla', tur: 'flamingo', kafes: [2, 25.6, 7.5, 30.5], boy: 2.6, olcek: 1.25, hiz: 5.4, bas: [4, 21], bakici: 6, ipucu: 'Flamingo dövüşmez. Yolu sen aç.' },
  { ad: 'Kaplumbağa', yi: 'Kaplumbağayı', nin: 'Kaplumbağanın', ile: 'kaplumbağayla', tur: 'kaplumbaga', kafes: [-19.5, 8.5, -14.2, 12.8], boy: 2.3, olcek: 1.6, hiz: 3, bas: [-9, 12], bakici: 6, ipucu: 'Kaplumbağa çok yavaş. Bakıcıları oyala, o arkandan gelsin.' },
];
// Yollar: [x1, z1, x2, z2, yarı genişlik]. Meydanlar: [x, z, yarıçap]. Doğu +x, güney +z.
const YOLLAR = [[-38, 7, -14, 2, 2.6], [-14, 2, 10, 0, 3.2], [10, 0, 60, 0, 3.4], [-14, 2, -10, -21, 2], [-10, -21, 14, -22, 2], [14, -22, 20, 0, 2], [-14, 2, -8, 22, 2], [-8, 22, 16, 22, 2], [16, 22, 20, 0, 2]];
const MEYDANLAR = [[2, 0, 8.8], [38, 0, 6.5], [58, 0, 9], [-38, 7, 4]];
const YER = {
  baslangic: [-38, 7], kapi: 46, sinir: [46, 32],
  dukkan: [[-2.5, -9.6, 0], [4.5, -9.9, 1], [10.8, -7, 2], [-3, 9.8, 3], [6.5, 9.4, 4], [33, -7.6, 1], [-20, -1.6, 0]], // x, z, YAZI.dukkan sırası; hepsi yola bakar
  masa: [[-2, -5], [2, -6], [6.5, -4.6], [8, 3.6], [4, 5.8], [-.5, 5.4], [-4.4, 4.6], [35, 4], [39, 4.4], [36, -4], [-9, -17.8], [2, 19.6], [13, 18.8], [-18, 5.4]],
  bank: [[-26, 6.6], [-30, 3.7], [-8, 5.2], [15, 3.9], [24, 3.9], [29, 3.9], [15, -3.9], [24, -3.9], [0, -19.8], [6, -20], [-1, 24.3], [8, 24.3]],
  cop: [[-24, .7], [-6, -6], [9.6, 5.2], [12, -3.8], [28, -3.9], [34, 5.6], [-7, 19.6], [10, -19.4]],
  lamba: [[-28, 2], [-20, 6.2], [-9.4, -1.8], [-4, 8.4], [9.6, -5.4], [15, 4.2], [22, -4.2], [30, 4.2], [42, -4.4], [42, 4.4], [-6, -18.6], [8, -24.4], [2, 24.6]],
  engel: [[-22.5, .6, -21.2, 6.6], [26, -3.4, 26, 3.4]], // yolu kesen, üstünden atlanan çitler
  bolme: [ // hayvan bölmeleri: x1, z1, x2, z2, hayvan, adet
    [-5, -18, 11, -12.4, 'fil', 3], [-4, 12.8, 11, 19, 'zurafa', 3], [-32, -20, -20, -9, 'kaplumbaga', 6], [23, 9, 37, 20, 'flamingo', 9], [-32, 14, -18, 25, 'zurafa', 2], [24, -22, 38, -12, 'fil', 2]],
  gol: [30, 14.5, 6, 4],
};

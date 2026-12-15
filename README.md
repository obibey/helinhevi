# Helin Hevi

Netlify’de yayımlanabilen üç dilli statik sanatçı sitesi.

```sh
npm run build
python -m http.server 4173 --directory dist
```

Netlify, `npm run build` komutunu çalıştırır ve `dist` dizinini yayımlar. Türkçe ana adreste, İngilizce `/en/` altında ve Basitleştirilmiş Çince `/zh/` altında sunulur. Her dilde ana sayfa, fotoğraflar, videolar, sanatçı biyografisi ve diskografi sayfaları bulunur. Eski `/about/` adresi `/hakkinda/` sayfasına yönlendirilir.

- Yayınlar, platform bağlantıları, fotoğraflar, videolar ve haberler `scripts/catalog.mjs` dosyasından güncellenir.
- Sayfa metinleri, menü etiketleri, tarih biçimleri ve dillerin adresleri `scripts/locales.mjs` ile yönetilir. Tarihler dil ayarına göre otomatik biçimlendirilir.
- Başlık geçişi, fotoğraf görüntüleyici ve filtreler `public/assets/site.js` dosyasındadır.

## Görsel kaynakları

- Ana portre ve Silk Way Star grup fotoğrafı [Quality Dergisi](https://qualitydergisi.com/helin-heviden-uluslararasi-basari/) kaynaklıdır. Biyografi portresi [Helin Hevi’nin Spotify profili](https://open.spotify.com/artist/1X3HGgVM24057dDCxL2xCF) üzerinden alınmıştır.
- Silk Way Star sahne fotoğrafı [Show Times Türkiye](https://showtimes.com.tr/helin-hevi-cinde-turkiyenin-sesi-oldu-uskudara-giderken-performansiyla-dikkat-cekti/) kaynaklıdır.
- Kadıköy etkinlik afişinin kaynağı [Jollin](https://jollin.com.tr/etkinlik/helin-hevi-umutcan-ve-konuklari-ix-nd4uxf/).
- Klip ve performans görselleri ilgili YouTube videolarının kapak görselleridir. Videolar için Helin Hevi’nin [sanatçı kanalı](https://www.youtube.com/channel/UCSk8goVzpq4Dde60DfcxDwQ) ve yayıncıların YouTube bağlantıları kullanılır.
- Yayın kapakları [Apple Music](https://music.apple.com/tr/artist/helin-hevi/1792575100?l=tr) katalog görselleridir.
- Instrument Serif, Manrope ve Noto CJK alt kümeleri SIL Open Font License ile sunulur. Lisans metinleri `public/assets/licenses/` altında yer alır.

export const platforms = {
  spotify: { name: 'Spotify', url: 'https://open.spotify.com/artist/1X3HGgVM24057dDCxL2xCF' },
  apple: { name: 'Apple Music', url: 'https://music.apple.com/tr/artist/helin-hevi/1792575100?l=tr' },
  youtube: { name: 'YouTube', url: 'https://www.youtube.com/channel/UCSk8goVzpq4Dde60DfcxDwQ' },
  instagram: { name: 'Instagram', url: 'https://www.instagram.com/helin.heviii/?hl=en' },
  tiktok: { name: 'TikTok', url: 'https://www.tiktok.com/@helin.heviii' },
}

export const releases = [
  {
    id: 'bozulur-guluslerim', title: 'Bozulur Gülüşlerim', artist: 'Helin Hevi', type: 'single',
    date: '2026-06-26', label: 'DMC',
    image: 'bozulur.webp',
    links: {
      spotify: 'https://open.spotify.com/track/5uzfY87ta9oPvhPp9K1fVu',
      apple: 'https://music.apple.com/tr/album/bozulur-g%C3%BCl%C3%BC%C5%9Flerim-single/6780535534',
      youtube: 'https://www.youtube.com/watch?v=pYUTrQtMvQY',
    },
  },
  {
    id: 'mis-gibi', title: '’Mış Gibi', artist: 'Helin Hevi', type: 'single',
    date: '2026-01-09', label: 'Buralar Değişik Records',
    image: 'mis.webp',
    links: {
      spotify: 'https://open.spotify.com/track/5cmeEqCnAn2fSUlIQeeMmS',
      apple: 'https://music.apple.com/tr/album/m%C4%B1%C5%9F-gibi-single/1860158153',
      youtube: 'https://www.youtube.com/watch?v=RCeQwUW9buY',
    },
  },
  {
    id: 'kahramanimsin-benim', title: 'Kahramanımsın Benim', artist: 'Hirai Zerdüş & Helin Hevi', type: 'collab',
    date: '2025-01-31', label: 'Hirai Zerdüş',
    image: 'kahraman.webp',
    links: {
      spotify: 'https://open.spotify.com/track/4A2wrDJU1jJGLG46A7sUhh',
      apple: 'https://music.apple.com/tr/album/kahraman%C4%B1ms%C4%B1n-benim-feat-helin-hevi-single/1791856182',
      youtube: 'https://www.youtube.com/watch?v=qrygAxdfH_U',
    },
  },
]

const youtube = (id) => `https://www.youtube.com/watch?v=${id}`
const quality = 'https://qualitydergisi.com/helin-heviden-uluslararasi-basari/'
const showTimes = 'https://showtimes.com.tr/helin-hevi-cinde-turkiyenin-sesi-oldu-uskudara-giderken-performansiyla-dikkat-cekti/'

export const news = [
  { id: 'kadikoy', title: 'The Wall, Kadıköy', type: 'concert', date: '2026-11-15', image: 'kadikoy.webp',
    url: 'https://www.biletimgo.com/etkinlik/helin-hevi-33430' },
  { id: 'silk', title: 'Silk Way Star', type: 'concert', date: '2026-10-30', image: 'silk-way.webp',
    url: youtube('kdHTGQEefew') },
  { id: 'sayfa', title: 'Sayfa', type: 'share', date: '2026-09-07', image: 'sayfa.webp',
    url: youtube('2mvpDbHzbUI') },
  { id: 'bozulur', title: releases[0].title, type: 'release', date: releases[0].date, image: 'bozulur-news.webp',
    release: releases[0].id },
]

export const photos = [
  { id: 'portrait', group: 'portraits', image: 'hero.webp', width: 1000, height: 1500, source: 'Quality Dergisi', url: quality },
  { id: 'studio', group: 'portraits', image: 'mis.webp', width: 800, height: 800, source: 'Apple Music', url: releases[1].links.apple },
  { id: 'bozulur', group: 'portraits', image: 'bozulur.webp', width: 800, height: 800, source: 'Apple Music', url: releases[0].links.apple },
  { id: 'group', group: 'stage', image: 'silk-way-group.webp', width: 1200, height: 675, source: 'Quality Dergisi', url: quality },
  { id: 'performance', group: 'stage', image: 'silk-way.webp', width: 1300, height: 805, source: 'Show Times Türkiye', url: showTimes },
]

export const videos = [
  { id: 'bozulur', group: 'clips', title: releases[0].title, image: 'bozulur-news.webp', url: releases[0].links.youtube },
  { id: 'mis', group: 'clips', title: releases[1].title, image: 'mis-video.webp', url: releases[1].links.youtube },
  { id: 'kahraman', group: 'collaborations', title: releases[2].title, image: 'kahraman.webp', url: releases[2].links.youtube },
  { id: 'sayfa', group: 'collaborations', title: news[2].title, image: news[2].image, url: news[2].url },
  { id: 'titanic', group: 'collaborations', title: 'My Heart Will Go On', image: 'titanic-video.webp', url: youtube('DtzhhQuwLXU') },
  { id: 'uskudar', group: 'live', title: 'Üsküdar’a Gider İken', image: 'uskudar-video.webp', url: news[1].url },
]

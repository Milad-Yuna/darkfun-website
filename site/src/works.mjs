// The work shown on the site. Every string is written twice, natively: [فارسی, English].
//
// To add a film:
//   1. Put a colour frame in brand/frames/<id>.jpg and run `python3 tools/make_media.py` (makes the tile and the big frame).
//   2. Add an entry below. `focus` is the point of the frame the crop should keep (x, y from 0 to 1).
//   3. When the film file exists, put it in media/films/<id>.mp4 and set `film: 'media/films/<id>.mp4'`.
//
// `sample: true` marks a frame made for the brand guide, not a finished film. The site labels those «قاب نمونه»
// so nothing on a live page claims a film that does not exist. Remove the flag when the entry is a real film.
export const WORKS = [
  { id: 'road', title: ['جادهٔ نمک', 'Salt Road'], kind: ['فیلم کوتاه', 'Short film'], focus: [0.62, 0.56], film: '', sample: true },
  { id: 'woman', title: ['لاله‌زار', 'Lalehzar'], kind: ['فیلم کوتاه', 'Short film'], focus: [0.47, 0.37], film: '', sample: true },
  { id: 'singer', title: ['صدا', 'The Voice'], kind: ['موزیک‌ویدیو', 'Music video'], focus: [0.34, 0.42], film: '', sample: true },
  { id: 'pomegranate', title: ['انار', 'Pomegranate'], kind: ['فیلم تبلیغاتی', 'Commercial'], focus: [0.58, 0.40], film: '', sample: true },
  { id: 'falconer', title: ['باز', 'The Falcon'], kind: ['فیلم برند', 'Brand film'], focus: [0.32, 0.40], film: '', sample: true },
  { id: 'man', title: ['سایه', 'The Shadow'], kind: ['فیلم کوتاه', 'Short film'], focus: [0.66, 0.38], film: '', sample: true },
  { id: 'bazaar', title: ['دالان', 'The Passage'], kind: ['فیلم کوتاه', 'Short film'], focus: [0.50, 0.56], film: '', sample: true },
  { id: 'tea', title: ['چای دوم', 'Second Tea'], kind: ['فیلم تبلیغاتی', 'Commercial'], focus: [0.58, 0.48], film: '', sample: true },
  { id: 'cinema', title: ['آخرین سانس', 'The Last Screening'], kind: ['فیلم کوتاه', 'Short film'], focus: [0.36, 0.48], film: '', sample: true },
  { id: 'eye', title: ['نگاه', 'The Look'], kind: ['تیتراژ', 'Title sequence'], focus: [0.50, 0.48], film: '', sample: true },
];

// The reel that plays by itself at the top of the home page: media/reel/reel.mp4 (wide), reel-vertical.mp4 (phones)
// and their posters. The stand-in reel is cut by tools/make_reel.py, one shot per work, in this order.
// `shots` drives the caption that names each shot as it plays. For a real reel, replace the files and set shots: [].
export const REEL = {
  shotSeconds: 2.5,
  shots: ['road', 'woman', 'singer', 'pomegranate', 'falconer', 'man', 'bazaar', 'tea', 'cinema', 'eye'],
};

export const HOME_WORKS = ['woman', 'road', 'singer', 'falconer', 'pomegranate', 'cinema'];   // the six shown on the home page

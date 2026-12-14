const times = (n, min, max = min) => Array.from({ length: n }, () => [min, max]);

function ex(id, name, targets, note, extra = {}) {
  return { id, name, warmup: 0, targets, type: 'normal', unilateral: false, note, step: 2.5, ...extra };
}

export const PROGRAM = [
  { id: 'g1', name: 'Göğüs & Omuz', muscles: ['gogus', 'omuz', 'triceps'], exercises: [
    ex('g1-incline-press', 'Incline Chest Press Machine/Smith', times(3, 8, 10), 'Isınma 12-15 tekrar. Her set kilo artar. Son sette mümkünse 4-5 tekrarda tükeniş, partnerle 8\'e tamamla', { warmup: 2 }),
    ex('g1-db-fly', 'Incline Dumbbell Fly', times(3, 10, 12), 'Tepede 1 sn, negatif 3 sn'),
    ex('g1-chest-press', 'Chest Press Machine', times(3, 10, 12), 'Her set kilo artar. 4, 8, 12. tekrarda 3 sn sıkıştır'),
    ex('g1-pec-fly', 'Pec Fly', times(2, 10), 'Negatif 3 sn, sıkıştırmada 1 sn'),
    ex('g1-crossover', 'Cable Crossover', times(3, 15), 'Ortalama kilo, tempolu'),
    ex('g1-shoulder-press', 'Shoulder Press Machine/Smith', times(2, 8, 10), 'Isınma yok, negatif kontrollü'),
    ex('g1-lateral-raise', 'Dumbbell Lateral Raise', times(2, 12, 15), 'Negatif kontrollü'),
    ex('g1-pushdown', 'One Arm Pushdown', times(3, 10, 12), 'Full stretch, yarım sn sıkıştır', { unilateral: true }),
  ] },
  { id: 'g2', name: 'Sırt & Biceps A', muscles: ['sirt', 'biceps'], exercises: [
    ex('g2-lat-pulldown', 'Lat Pulldown', times(3, 10, 12), 'Her set kilo artar', { warmup: 2 }),
    ex('g2-barbell-row', 'Barbell Row', times(3, 10, 12), '45 veya 60 derece. Her set kilo artar, son set tükenişe yakın'),
    ex('g2-cable-row', 'One Arm Cable Row', times(3, 8, 10), 'Sağ/sol ayrı, full stretch', { unilateral: true }),
    ex('g2-reverse-row', 'Reverse Grip Straight Bar Row', times(2, 12, 15), 'Her set kilo artar'),
    ex('g2-rope-pullover', 'Rope Pullover', times(3, 10), 'Her set drop: %40 düşür, 10 tekrar daha', { type: 'drop' }),
    ex('g2-supinated-curl', 'Dumbbell Supinated Curl', times(3, 10, 12), 'Momentum yok, yarım sn sıkıştır'),
    ex('g2-cable-curl', 'Straight Bar Cable Curl', times(3, 12), 'Dar tutuş, tempolu'),
  ] },
  { id: 'g3', name: 'Bacak', muscles: ['bacak'], exercises: [
    ex('g3-leg-extension', 'Leg Extension', times(3, 10), 'Negatif 2 sn. Son set sağ/sol ayrı 10+10', { warmup: 1 }),
    ex('g3-leg-press', 'Leg Press', times(3, 8, 10), 'Mümkünse her set kilo artar', { warmup: 1 }),
    ex('g3-front-squat', 'Smith Machine Front Squat', times(2, 8, 10), 'Negatif 2 sn, pozitif patlayıcı'),
    ex('g3-rdl', 'Romanian Deadlift', times(2, 10, 12), 'Full stretch, tempolu'),
    ex('g3-leg-curl', 'Seated Leg Curl', times(3, 10, 12), 'Negatif 2 sn'),
    ex('g3-adductor', 'Adductor', times(3, 15, 20), 'Negatifte 1 sn bekle'),
  ] },
  { id: 'g4', name: 'Omuz & Göğüs', muscles: ['omuz', 'gogus', 'triceps'], exercises: [
    ex('g4-lateral-raise', 'Cable Lateral Raise', times(2, 10, 12), 'Sağ/sol ayrı, kilo sabit kalabilir', { warmup: 1, unilateral: true }),
    ex('g4-shoulder-press', 'Smith Machine Shoulder Press', times(2, 8, 10), 'Her set kilo artar. Son set 6 tekrarda tükeniş, yarı kiloyla 12 tekrar'),
    ex('g4-face-pull', 'Rope Face Pull', times(3, 10, 12), 'Her set kilo artar'),
    ex('g4-front-raise', 'Cable Front Raise', times(2, 12, 15), 'Yarım sn sıkıştır'),
    ex('g4-shrug', 'Barbell Shrug', times(3, 10, 12), 'Ağır, her set kilo artar'),
    ex('g4-incline-press', 'Incline Chest Press Machine', times(2, 8, 10), 'Negatif 3 sn, pozitif 2 sn'),
    ex('g4-crossover', 'Cable Crossover', times(3, 12, 15), '1 sn sıkıştır, full stretch yok'),
    ex('g4-pushdown', 'V Bar Pushdown', times(2, 10, 12), 'Kilo sabit kalabilir, 1 sn sıkıştır'),
  ] },
  { id: 'g5', name: 'Sırt & Biceps B', muscles: ['sirt', 'biceps'], exercises: [
    ex('g5-lat-pulldown', 'Lat Pulldown', times(3, 12), 'Tükeniş yok, ROM %80'),
    ex('g5-db-row', 'One Arm Db Row', [[12, 12], [10, 10], [8, 8]], 'İlk ısınma seti 20 tekrar, sonra ağır', { warmup: 1, unilateral: true }),
    ex('g5-arm-pulldown', 'One Arm Pulldown', times(2, 15), 'Sağ/sol ayrı, her set kilo artar', { unilateral: true }),
    ex('g5-d-row', 'D-Handle Row', [[12, 12], [10, 10], [8, 8]], 'Her set kilo artar. Son set: 8, drop, 8, drop, 8, drop, 15 sn bekle', { type: 'drop' }),
    ex('g5-rope-pullover', 'Rope Pullover', times(1, 7), 'FST-7: 7 x 10, arada 10 sn. Tekrar alanına tamamlanan set sayısını yaz', { type: 'fst7' }),
    ex('g5-hyperextension', 'Hyperextension', times(2, 20), 'Kilo tutarak'),
    ex('g5-barbell-curl', 'Barbell Curl', times(3, 12, 15), 'Tempolu'),
    ex('g5-hammer-curl', 'Hammer Curl', times(3, 10), 'Her set kilo artar, son set drop + 10 tekrar', { type: 'drop' }),
  ] },
];

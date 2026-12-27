// Starting content. Gallery Projects are examples until the studio has real work.
export const VERSION = 2;
const service = (id, name, description) => ({
  id, visible: true,
  name: { hy: name[0], ru: name[1], en: name[2] },
  description: { hy: description[0], ru: description[1], en: description[2] },
});
const example = (n, serviceId, car, title) => ({
  id: `example-${n}`, serviceId, ...car, photo: null, example: true, title: { hy: title[0], ru: title[1], en: title[2] },
});

export const seed = () => ({
  version: VERSION,
  requests: [],
  services: [
    service('protective-film', ['PPF՝ պաշտպանիչ թաղանթ', 'PPF — защитная плёнка', 'PPF — paint protection film'], [
      'Թափանցիկ թաղանթ, որը պաշտպանում է թափքը քերծվածքներից և մանր քարերից։ Մեքենայի գույնը մնում է նույնը։',
      'Прозрачная плёнка, которая защищает кузов от царапин и мелких камней. Цвет машины остаётся прежним.',
      'Transparent film that protects the body from scratches and small stones. The car keeps its color.']),
    service('full-wrap', ['Մեքենայի ամբողջական պատում', 'Полная оклейка автомобиля', 'Full car wrap'], [
      'Ամբողջ թափքը պատում ենք թաղանթով՝ մեկ ոճով և մեկ մակերեսով։',
      'Оклеиваем плёнкой весь кузов: единый стиль и единая поверхность.',
      'We wrap the whole body in film: one style and one surface.']),
    service('color-wrap', ['Գույնի փոփոխություն', 'Изменение цвета', 'Color change'], [
      'Թափքը պատում ենք գունավոր թաղանթով։ Գույնը փոխվում է առանց ներկելու, իսկ թաղանթը հետո կարելի է հեռացնել։',
      'Оклеиваем кузов цветной плёнкой. Цвет меняется без покраски, а плёнку потом можно снять.',
      'We cover the body in colored film. The color changes without painting, and the film can be removed later.']),
    service('matte-film', ['Անփայլ թաղանթ', 'Матовая плёнка', 'Matte film'], [
      'Հանգիստ մակերես առանց արտացոլանքների, որն ընդգծում է թափքի գծերը։',
      'Спокойная поверхность без бликов, которая подчёркивает линии кузова.',
      'A calm surface without reflections that brings out the lines of the body.']),
    service('gloss-satin-film', ['Փայլուն և սատինե թաղանթ', 'Глянцевая и сатиновая плёнка', 'Gloss and satin film'], [
      'Փայլունը տալիս է խորը արտացոլանք, սատինը՝ փափուկ, մետաքսանման փայլ։',
      'Глянец даёт глубокие отражения, сатин — мягкий шелковистый блеск.',
      'Gloss gives deep reflections, satin gives a soft silky sheen.']),
    service('window-tinting', ['Ապակիների մգեցում', 'Тонировка стёкол', 'Window tinting'], [
      'Մուգ թաղանթ մեքենայի ապակիների համար։ Սրահում ավելի քիչ արև է և ավելի շատ մեկուսացում։',
      'Тёмная плёнка на стёкла автомобиля. В салоне меньше солнца и больше приватности.',
      'Dark film for the car windows. Less sun in the cabin and more privacy.']),
  ],
  gallery: [
    example(1, 'color-wrap', { model: 'coupe', color: '#00a99d', finish: 'gloss', tint: true }, ['Կուպե՝ փայլուն փիրուզագույն', 'Купе, бирюзовый глянец', 'Coupe in gloss turquoise']),
    example(2, 'matte-film', { model: 'suv', color: '#565b3c', finish: 'matte', tint: true }, ['Ամենագնաց՝ անփայլ ձիթապտղագույն', 'Внедорожник, матовый оливковый', 'SUV in matte olive']),
    example(3, 'protective-film', { model: 'sedan', color: '#e6e7e8', finish: 'gloss', tint: false }, ['Սպիտակ սեդան՝ թափանցիկ պաշտպանությամբ', 'Белый седан в прозрачной защите', 'White sedan with clear protection']),
    example(4, 'window-tinting', { model: 'sedan', color: '#4b5058', finish: 'gloss', tint: true }, ['Գրաֆիտե սեդան՝ մուգ ապակիներով', 'Графитовый седан с тонировкой', 'Graphite sedan with tinted windows']),
    example(5, 'gloss-satin-film', { model: 'coupe', color: '#7d5d3f', finish: 'satin', tint: true }, ['Կուպե՝ սատինե բրոնզ', 'Купе, сатиновая бронза', 'Coupe in satin bronze']),
    example(6, 'full-wrap', { model: 'suv', color: '#12478f', finish: 'gloss', tint: false }, ['Ամենագնաց՝ ամբողջական կապույտ պատում', 'Внедорожник, полная оклейка в синий', 'SUV fully wrapped in blue']),
    example(7, 'color-wrap', { model: 'sedan', color: '#e0601f', finish: 'gloss', tint: true }, ['Սեդան՝ փայլուն նարնջագույն', 'Седан, оранжевый глянец', 'Sedan in gloss orange']),
  ],
});

// Data saved before the six services: adds what is missing and keeps everything the studio has written.
export function migrate(db) {
  if ((db.version ?? 1) >= VERSION) return false;
  const fresh = seed();
  const old = new Map(db.services.map((s) => [s.id, s]));
  const OLD_NAMES = ['Գունային պատում', 'Պաշտպանիչ թաղանթ'];
  db.services = [
    ...fresh.services.map((s) => {
      const mine = old.get(s.id);
      return mine && OLD_NAMES.includes(mine.name.hy) ? { ...mine, name: s.name } : mine ?? s;
    }),
    ...db.services.filter((s) => !fresh.services.some((f) => f.id === s.id)),
  ];
  db.gallery.push(...fresh.gallery.filter((p) => /-[567]$/.test(p.id) && !db.gallery.some((g) => g.id === p.id)));
  db.version = VERSION;
  return true;
}

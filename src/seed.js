// Starting content. Gallery Projects are examples until the studio has real work.
export const seed = () => ({
  requests: [],
  services: [
    {
      id: 'color-wrap', visible: true,
      name: { hy: 'Գունային պատում', ru: 'Оклейка цветной плёнкой', en: 'Color Wrap' },
      description: {
        hy: 'Թափքը պատում ենք գունավոր թաղանթով։ Գույնը փոխվում է առանց ներկելու, իսկ թաղանթը հետո կարելի է հեռացնել։',
        ru: 'Оклеиваем кузов цветной плёнкой. Цвет меняется без покраски, а плёнку потом можно снять.',
        en: 'We cover the body in colored film. The color changes without painting, and the film can be removed later.',
      },
    },
    {
      id: 'protective-film', visible: true,
      name: { hy: 'Պաշտպանիչ թաղանթ', ru: 'Защитная плёнка', en: 'Protective Film' },
      description: {
        hy: 'Թափանցիկ թաղանթ, որը պաշտպանում է թափքը քերծվածքներից և մանր քարերից։ Մեքենայի գույնը մնում է նույնը։',
        ru: 'Прозрачная плёнка, которая защищает кузов от царапин и мелких камней. Цвет машины остаётся прежним.',
        en: 'Transparent film that protects the body from scratches and small stones. The car keeps its color.',
      },
    },
    {
      id: 'window-tinting', visible: true,
      name: { hy: 'Ապակիների մգեցում', ru: 'Тонировка стёкол', en: 'Window Tinting' },
      description: {
        hy: 'Մուգ թաղանթ մեքենայի ապակիների համար։ Սրահում ավելի քիչ արև է և ավելի շատ մեկուսացում։',
        ru: 'Тёмная плёнка на стёкла автомобиля. В салоне меньше солнца и больше приватности.',
        en: 'Dark film for the car windows. Less sun in the cabin and more privacy.',
      },
    },
  ],
  gallery: [
    { id: 'example-1', serviceId: 'color-wrap', model: 'coupe', color: '#a3161f', finish: 'gloss', tint: false, photo: null, example: true,
      title: { hy: 'Կուպե՝ փայլուն կարմիր', ru: 'Купе, красный глянец', en: 'Coupe in gloss red' } },
    { id: 'example-2', serviceId: 'color-wrap', model: 'suv', color: '#2f5a43', finish: 'matte', tint: true, photo: null, example: true,
      title: { hy: 'Ամենագնաց՝ անփայլ կանաչ', ru: 'Внедорожник, матовый зелёный', en: 'SUV in matte green' } },
    { id: 'example-3', serviceId: 'protective-film', model: 'sedan', color: '#e6e7e8', finish: 'gloss', tint: false, photo: null, example: true,
      title: { hy: 'Սպիտակ սեդան՝ թափանցիկ պաշտպանությամբ', ru: 'Белый седан в прозрачной защите', en: 'White sedan with clear protection' } },
    { id: 'example-4', serviceId: 'window-tinting', model: 'sedan', color: '#4b5058', finish: 'gloss', tint: true, photo: null, example: true,
      title: { hy: 'Գրաֆիտե սեդան՝ մուգ ապակիներով', ru: 'Графитовый седан с тонировкой', en: 'Graphite sedan with tinted windows' } },
  ],
});

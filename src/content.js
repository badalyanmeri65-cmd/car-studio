// Details for the service pages. Every text is [Armenian, Russian, English].
// `cars` are the two 3D pictures used until a real photo is put into public/photos/ (see RUNNING.md).
// `films` names the parts of the film palette shown as materials.
const car = (model, color, finish, tint, yaw, pitch = 0.13) => ({ model, color, finish, tint, yaw, pitch });

export const DETAILS = {
  'protective-film': {
    cars: [car('coupe', '#e9e4dc', 'gloss', true, 0.75), car('coupe', '#e9e4dc', 'gloss', true, 2.5)],
    films: [],
    body: [
      'PPF-ը ամուր թափանցիկ թաղանթ է, որը փակցվում է ներկի վրա։ Հարվածն ու քերծվածքն իր վրա է վերցնում թաղանթը, ոչ թե ներկը։ Կարելի է պաշտպանել ամբողջ թափքը կամ միայն խոցելի մասերը՝ կապոտը, բամպերը, լուսարձակները և դռների եզրերը։',
      'PPF — прочная прозрачная плёнка, которую наносят поверх краски. Удар и царапину принимает на себя плёнка, а не краска. Можно защитить весь кузов или только уязвимые места: капот, бампер, фары и кромки дверей.',
      'PPF is a tough transparent film applied over the paint. The film takes the hit or the scratch instead of the paint. You can protect the whole body or only the exposed parts: hood, bumper, lamps and door edges.'],
    pros: [
      ['Պաշտպանում է մանր քարերից և քերծվածքներից', 'Защищает от мелких камней и царапин', 'Protects from small stones and scratches'],
      ['Չի փոխում մեքենայի գույնը', 'Не меняет цвет машины', 'Keeps the color of the car'],
      ['Անհրաժեշտության դեպքում կարելի է փոխել առանձին մասի թաղանթը', 'При необходимости можно заменить плёнку на одной детали', 'The film on a single panel can be replaced if needed']],
  },
  'full-wrap': {
    cars: [car('suv', '#12478f', 'gloss', true, 0.6), car('suv', '#12478f', 'gloss', true, 2.4)],
    films: ['gloss', 'satin', 'matte'],
    body: [
      'Ամբողջական պատման ժամանակ թաղանթով ծածկվում են թափքի բոլոր արտաքին ներկված մասերը։ Մեքենան ստանում է միասնական տեսք, իսկ գործարանային ներկը մնում է թաղանթի տակ։ Գույնն ու մակերեսը կարող եք նախապես ընտրել մեր վիրտուալ ստուդիայում։',
      'При полной оклейке плёнкой покрывают все внешние окрашенные детали кузова. Машина получает цельный вид, а заводская краска остаётся под плёнкой. Цвет и поверхность можно заранее выбрать в нашей виртуальной студии.',
      'A full wrap covers every painted outer panel of the body. The car gets one consistent look and the factory paint stays under the film. You can choose the color and finish in our virtual studio first.'],
    pros: [
      ['Միասնական գույն ամբողջ թափքի վրա', 'Единый цвет на всём кузове', 'One color over the whole body'],
      ['Գործարանային ներկը մնում է թաղանթի տակ', 'Заводская краска остаётся под плёнкой', 'The factory paint stays under the film'],
      ['Թաղանթը հետագայում կարելի է հեռացնել', 'Плёнку потом можно снять', 'The film can be removed later']],
  },
  'color-wrap': {
    cars: [car('coupe', '#00a99d', 'gloss', true, 0.62), car('coupe', '#e0601f', 'gloss', true, 0.62)],
    films: ['gloss', 'metallic', 'pearl', 'special'],
    body: [
      'Նոր գույն առանց ներկելու։ Ընտրում եք երանգը և մակերեսը, իսկ մենք մեքենան պատում ենք գունավոր թաղանթով։ Եթե հետո ցանկանաք վերադարձնել սկզբնական գույնը կամ ընտրել մեկ ուրիշը, թաղանթը կարելի է հեռացնել։',
      'Новый цвет без покраски. Вы выбираете оттенок и поверхность, мы оклеиваем машину цветной плёнкой. Если позже захочется вернуть исходный цвет или выбрать другой, плёнку можно снять.',
      'A new color without painting. You choose the shade and the finish, and we wrap the car in colored film. If you later want the original color back, or a different one, the film can be removed.'],
    pros: [
      ['Փայլուն, մետաղական, մարգարտյա և հատուկ երանգներ', 'Глянцевые, металлические, перламутровые и специальные оттенки', 'Gloss, metallic, pearl and special shades'],
      ['Արդյունքը կարելի է տեսնել նախապես', 'Результат можно увидеть заранее', 'You can see the result in advance'],
      ['Փոփոխությունը հետադարձելի է', 'Изменение обратимо', 'The change is reversible']],
  },
  'matte-film': {
    cars: [car('sedan', '#3d484e', 'matte', true, 0.7), car('suv', '#565b3c', 'matte', true, 0.55)],
    films: ['matte'],
    body: [
      'Անփայլ մակերեսը չի արտացոլում շրջապատը, ուստի ավելի լավ են երևում թափքի ձևն ու գծերը։ Այն պահանջում է նուրբ խնամք՝ առանց հղկող միջոցների և փայլեցման։ Խնամքի կանոնները կբացատրենք մեքենան հանձնելիս։',
      'Матовая поверхность не отражает окружение, поэтому форма и линии кузова видны лучше. Она требует бережного ухода: без абразивов и полировки. Правила ухода объясним при выдаче машины.',
      'A matte surface does not mirror its surroundings, so the shape and lines of the body stand out. It needs gentle care: no abrasives and no polishing. We explain the care rules when you collect the car.'],
    pros: [
      ['Ընդգծում է թափքի ձևը', 'Подчёркивает форму кузова', 'Brings out the shape of the body'],
      ['Չունի ուժեղ արտացոլանքներ', 'Нет сильных бликов', 'No strong reflections'],
      ['Հասանելի են մուգ, բնական և բաց երանգներ', 'Есть тёмные, природные и светлые оттенки', 'Dark, natural and light shades']],
  },
  'gloss-satin-film': {
    cars: [car('coupe', '#7d5d3f', 'satin', true, 0.8), car('sedan', '#b5121b', 'gloss', true, 0.6)],
    films: ['gloss', 'satin'],
    body: [
      'Փայլուն թաղանթը նման է թարմ փայլեցված ներկի՝ հստակ արտացոլանքներով։ Սատինը փայլունի և անփայլի միջև է․ լույսը սահում է թափքի վրայով առանց կտրուկ ցոլքերի։ Լավագույնը երկու տարբերակը համեմատելն է նույն մեքենայի վրա։',
      'Глянцевая плёнка похожа на свежеотполированную краску с чёткими отражениями. Сатин — середина между глянцем и матом: свет мягко скользит по кузову без резких бликов. Лучше всего сравнить оба варианта на одной машине.',
      'Gloss film looks like freshly polished paint with crisp reflections. Satin sits between gloss and matte: light glides over the body without sharp highlights. The best way to decide is to compare both on the same car.'],
    pros: [
      ['Փայլուն՝ խորը գույն և արտացոլանք', 'Глянец: глубокий цвет и отражения', 'Gloss: deep color and reflections'],
      ['Սատին՝ փափուկ, հավասար փայլ', 'Сатин: мягкий ровный блеск', 'Satin: a soft, even sheen'],
      ['Երկուսն էլ կարելի է փորձել վիրտուալ ստուդիայում', 'Оба варианта можно примерить в виртуальной студии', 'Try both in the virtual studio']],
  },
  'window-tinting': {
    cars: [car('sedan', '#a9bbc3', 'satin', true, 0.35), car('suv', '#1a1b1d', 'gloss', true, 2.5)],
    films: [],
    body: [
      'Մգեցման թաղանթը փակցվում է ապակու ներսի կողմից։ Այն նվազեցնում է արևի պայծառությունը և սրահն ավելի քիչ տեսանելի է դարձնում դրսից։ Մգության աստիճանն ընտրում ենք միասին՝ հաշվի առնելով գործող կանոնները, հատկապես դիմացի ապակիների համար։',
      'Тонировочную плёнку наносят с внутренней стороны стекла. Она уменьшает яркость солнца и делает салон менее заметным снаружи. Степень затемнения выбираем вместе с учётом действующих правил, особенно для передних стёкол.',
      'Tint film is applied to the inner side of the glass. It cuts the glare of the sun and makes the cabin less visible from outside. We choose the darkness together, following current rules, especially for the front windows.'],
    pros: [
      ['Ավելի քիչ արև սրահում', 'Меньше солнца в салоне', 'Less sun in the cabin'],
      ['Ավելի շատ մեկուսացում', 'Больше приватности', 'More privacy'],
      ['Մեքենան ավելի ամբողջական տեսք ունի', 'Машина выглядит более цельно', 'A more finished look']],
  },
};

// A service added in the admin panel has no written details yet.
export const OTHER_DETAILS = {
  cars: [car('coupe', '#a9bbc3', 'satin', true, 0.7), car('coupe', '#a9bbc3', 'satin', true, 2.4)], films: [], body: null, pros: [],
};

export const VALUES = [
  [['Մասնագիտական մոտեցում', 'Профессиональный подход', 'Professional approach'], [
    'Աշխատանքից առաջ զննում ենք թափքը և քննարկում, թե որ թաղանթն է հարմար հենց ձեր մեքենային։',
    'Перед работой осматриваем кузов и обсуждаем, какая плёнка подходит именно вашей машине.',
    'Before we start, we inspect the body and discuss which film suits your car.']],
  [['Որակյալ նյութեր', 'Качество материалов', 'Quality materials'], [
    'Ցույց ենք տալիս թաղանթի նմուշները, որ գույնն ու մակերեսը տեսնեք իրական լույսի տակ։',
    'Показываем образцы плёнки, чтобы вы увидели цвет и поверхность при живом свете.',
    'We show film samples so you can see the color and finish in real light.']],
  [['Ուշադրություն մանրուքներին', 'Внимание к деталям', 'Attention to detail'], [
    'Եզրերը, անկյունները և միացումները նույնքան կարևոր են, որքան մեծ մակերեսները։',
    'Кромки, углы и стыки так же важны, как большие поверхности.',
    'Edges, corners and joints matter as much as the large panels.']],
  [['Անհատական մոտեցում', 'Индивидуальный подход', 'Individual approach'], [
    'Ամեն մեքենա ունի իր ձևն ու բնավորությունը, ուստի լուծումն ընտրում ենք ձեզ հետ միասին։',
    'У каждой машины своя форма и характер, поэтому решение выбираем вместе с вами.',
    'Every car has its own shape and character, so we choose the solution together with you.']],
  [['Պաշտպանություն և գեղեցկություն', 'Защита и эстетика', 'Protection and looks'], [
    'Թաղանթը կարող է և՛ փոխել մեքենայի տեսքը, և՛ պահպանել գործարանային ներկը։',
    'Плёнка может и изменить вид машины, и сохранить заводскую краску.',
    'Film can change how the car looks and preserve the factory paint.']],
];

export const FAQ = [
  [['Գունային պատումը նույնն է, ինչ ներկե՞լը', 'Оклейка цветной плёнкой — это покраска?', 'Is a color wrap the same as painting?'], [
    'Ոչ։ Թափքը պատվում է գունավոր թաղանթով, որը հետո կարելի է հեռացնել։',
    'Нет. Кузов оклеивается цветной плёнкой, которую потом можно снять.',
    'No. The body is covered in colored film, which can be removed later.']],
  [['Հայտ թողնելուց հետո այցն արդեն ամրագրվա՞ծ է', 'Заявка — это уже запись?', 'Is my visit confirmed once I send a request?'], [
    'Դեռ ոչ։ Ստուդիան նախ պետք է հաստատի հայտը։',
    'Ещё нет. Сначала студия должна подтвердить заявку.',
    'Not yet. The studio has to confirm the request first.']],
  [['Ո՞ւր է ուղարկվում իմ մեքենայի լուսանկարը', 'Куда отправляется фото моей машины?', 'Where does the photo of my car go?'], [
    'Գույնը փորձելիս լուսանկարը մնում է ձեր սարքում։ Ստուդիան այն ստանում է միայն ձեր հայտի հետ, և կայքում այն չի հրապարակվում։',
    'При примерке цвета фото остаётся на вашем устройстве. Студия получает его только вместе с заявкой, на сайте оно не публикуется.',
    'While you try colors, the photo stays on your device. The studio gets it only with your request, and it is not published on the site.']],
];

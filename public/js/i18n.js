import { DEMO } from './config.js';
import { FILMS } from './films.js';

// Texts that scripts create, and the admin panel. Texts of the pages live in the pages themselves (data-i).
const TEXT = {
  language: ['Լեզու', 'Язык', 'Language'],
  sedan: ['Սեդան', 'Седан', 'Sedan'], suv: ['Ամենագնաց', 'Внедорожник', 'SUV'], coupe: ['Կուպե', 'Купе', 'Coupe'],
  photo: ['Իմ լուսանկարը', 'Моё фото', 'My photo'], carModel: ['Մեքենա', 'Машина', 'Car'], color: ['Գույն', 'Цвет', 'Color'],
  customColor: ['Այլ գույն', 'Другой цвет', 'Other color'], finish: ['Մակերես', 'Поверхность', 'Finish'],
  gloss: ['Փայլուն', 'Глянец', 'Gloss'], satin: ['Սատին', 'Сатин', 'Satin'], matte: ['Անփայլ', 'Мат', 'Matte'],
  metallic: ['Մետաղական', 'Металлик', 'Metallic'], pearl: ['Մարգարտյա', 'Перламутр', 'Pearl'], special: ['Հատուկ երանգ', 'Специальный оттенок', 'Special color'],
  tint: ['Մուգ ապակիներ', 'Тонировка стёкол', 'Tinted windows'],
  c_black: ['Սև', 'Чёрный', 'Black'], c_graphite: ['Գրաֆիտ', 'Графит', 'Graphite'], c_silver: ['Արծաթագույն', 'Серебристый', 'Silver'],
  c_white: ['Սպիտակ', 'Белый', 'White'], c_red: ['Կարմիր', 'Красный', 'Red'], c_orange: ['Նարնջագույն', 'Оранжевый', 'Orange'],
  c_green: ['Կանաչ', 'Зелёный', 'Green'], c_blue: ['Կապույտ', 'Синий', 'Blue'], c_violet: ['Մանուշակագույն', 'Фиолетовый', 'Violet'],
  photoError: ['Այս ֆայլը չհաջողվեց բացել։ Ընտրեք JPG, PNG կամ WebP լուսանկար։', 'Не удалось открыть этот файл. Выберите фото JPG, PNG или WebP.', 'This file could not be opened. Choose a JPG, PNG or WebP photo.'],
  photoBig: ['Ֆայլը շատ մեծ է։ Ընտրեք մինչև 15 ՄԲ լուսանկար։', 'Файл слишком большой. Выберите фото до 15 МБ.', 'The file is too large. Choose a photo up to 15 MB.'],
  photoMax: ['Կարելի է ավելացնել մինչև 4 նկար։', 'Можно добавить не больше 4 фото.', 'You can add up to 4 photos.'],
  aiFailed: ['Չհաջողվեց ավտոմատ գտնել թափքը։ Բացեք «Ուղղել հատվածը» բաժինը։', 'Не удалось найти кузов автоматически. Откройте «Поправить область».', 'The body could not be found automatically. Use “Correct the area”.'],
  aiWorking: ['Փնտրում ենք թափքը…', 'Ищем кузов…', 'Finding the body…'],
  bodyFinding: ['Գտնում ենք մեքենայի թափքը…', 'Ищем кузов машины…', 'Finding the car body…'],
  bodyLoading: ['Բեռնում ենք ճանաչման ծրագիրը (միայն առաջին անգամ)…', 'Загружаем распознавание (только в первый раз)…', 'Loading the recognition (first time only)…'],
  bodyDone: ['Թափքը գտնված է։ Ընտրեք գույնը։', 'Кузов найден. Выбирайте цвет.', 'The body is found. Choose a color.'],
  bodyNone: ['Լուսանկարում մեքենա չգտնվեց։ Փորձեք այլ լուսանկար կամ բացեք «Ուղղել հատվածը» բաժինը։', 'Машина на фото не найдена. Попробуйте другое фото или откройте «Поправить область».', 'No car was found in the photo. Try another photo or use “Correct the area”.'],
  bodyFailed: ['Ավտոմատ ճանաչումը չբեռնվեց։ Բացեք «Ուղղել հատվածը» բաժինը կամ նորից փորձեք։', 'Распознавание не загрузилось. Откройте «Поправить область» или попробуйте ещё раз.', 'The recognition could not be loaded. Use “Correct the area” or try again.'],
  carPhoto: ['Մեքենայի նկար', 'Фото машины', 'Car photo'], result: ['Ընտրված տեսքը', 'Выбранный вид', 'Chosen look'],
  missing: ['դեռ ավելացված չէ։ Առայժմ թողեք հայտ կայքում։', 'пока не подключён. Оставьте заявку на сайте.', 'is not connected yet. Please leave a request on the site.'],
  sending: ['Ուղարկվում է…', 'Отправляем…', 'Sending…'],
  e_name: ['Գրեք անունը։', 'Напишите имя.', 'Enter a name.'],
  e_phone: ['Գրեք հեռախոսահամարը՝ առնվազն 6 թիվ։', 'Укажите телефон, минимум 6 цифр.', 'Enter a phone number with at least 6 digits.'],
  e_serviceId: ['Ընտրեք ծառայությունը։', 'Выберите услугу.', 'Choose a service.'],
  e_car: ['Մեքենայի անվանումը շատ երկար է (մինչև 80 նիշ)։', 'Название машины слишком длинное (до 80 знаков).', 'The car name is too long (up to 80 characters).'],
  e_message: ['Մեկնաբանությունը շատ երկար է (մինչև 1000 նիշ)։', 'Комментарий слишком длинный (до 1000 знаков).', 'The comment is too long (up to 1000 characters).'],
  offline: ['Սերվերը չի պատասխանում։ Ստուգեք, որ ծրագիրը միացված է, և նորից փորձեք։', 'Сервер не отвечает. Проверьте, что программа запущена, и попробуйте снова.', 'The server is not answering. Check that the app is running and try again.'],
  // Admin panel
  admin: ['Կառավարման էջ', 'Панель управления', 'Admin panel'],
  toSite: ['Բացել կայքը', 'Открыть сайт', 'Open website'],
  requests: ['Հայտեր', 'Заявки', 'Requests'], navServices: ['Ծառայություններ', 'Услуги', 'Services'], navGallery: ['Պատկերասրահ', 'Галерея', 'Gallery'],
  service: ['Ծառայություն', 'Услуга', 'Service'], name: ['Անուն', 'Имя', 'Name'], example: ['Օրինակ', 'Пример', 'Example'],
  galleryEmpty: ['Այստեղ դեռ աշխատանքներ չկան։', 'Здесь пока нет работ.', 'There is no work here yet.'],
  localOnly: ['Այս էջը մուտքի գաղտնաբառ չունի և բացվում է միայն այս համակարգչում։', 'У этой страницы нет пароля, она открывается только на этом компьютере.', 'This page has no password and opens only on this computer.'],
  s_new: ['Նոր', 'Новая', 'New'], s_confirmed: ['Հաստատված', 'Подтверждена', 'Confirmed'], s_declined: ['Մերժված', 'Отклонена', 'Declined'],
  confirm: ['Հաստատել', 'Подтвердить', 'Confirm'], decline: ['Մերժել', 'Отклонить', 'Decline'],
  remove: ['Ջնջել', 'Удалить', 'Delete'], edit: ['Փոփոխել', 'Изменить', 'Edit'], save: ['Պահպանել', 'Сохранить', 'Save'], cancel: ['Չեղարկել', 'Отмена', 'Cancel'],
  sureDelete: ['Ջնջե՞լ ընդմիշտ։ Հետ բերել հնարավոր չի լինի։', 'Удалить навсегда? Вернуть будет нельзя.', 'Delete permanently? This cannot be undone.'],
  noRequests: ['Այստեղ հայտեր չկան։ Նոր հայտերը կհայտնվեն, երբ հաճախորդը լրացնի ձևը կայքում։', 'Здесь нет заявок. Они появятся, когда клиент заполнит форму на сайте.', 'No requests here. They appear when a customer fills in the form on the website.'],
  received: ['Ստացվել է', 'Получена', 'Received'],
  addService: ['Ավելացնել ծառայություն', 'Добавить услугу', 'Add service'], addProject: ['Ավելացնել աշխատանք', 'Добавить работу', 'Add project'],
  description: ['Նկարագրություն', 'Описание', 'Description'], title: ['Վերնագիր', 'Название', 'Title'],
  visible: ['Ցույց տալ կայքում', 'Показывать на сайте', 'Show on the website'], hidden: ['Թաքցված է', 'Скрыта', 'Hidden'],
  isExample: ['Սա օրինակ է, ոչ թե իրական աշխատանք', 'Это пример, а не реальная работа', 'This is an example, not real work'],
  photoFile: ['Լուսանկար (եթե չկա, կցուցադրվի նկարված մեքենան)', 'Фото (если его нет, покажем рисунок машины)', 'Photo (without one, the drawn car is shown)'],
  removePhoto: ['Հանել լուսանկարը', 'Убрать фото', 'Remove photo'],
  inUse: ['Այս ծառայությունը կա հայտերում կամ պատկերասրահում, ուստի այն չի կարելի ջնջել։ Կարող եք թաքցնել այն կայքից։', 'Эта услуга есть в заявках или галерее, поэтому её нельзя удалить. Её можно скрыть с сайта.', 'This service is used in requests or the gallery, so it cannot be deleted. You can hide it from the website.'],
  badForm: ['Ստուգեք դաշտերը․ անհրաժեշտ է տեքստ առնվազն մեկ լեզվով։', 'Проверьте поля: нужен текст хотя бы на одном языке.', 'Check the fields: text in at least one language is required.'],
};

export const LANGS = ['hy', 'ru', 'en'];
let lang = LANGS.includes(localStorage.getItem('lang')) ? localStorage.getItem('lang') : 'hy';

export const t = (key) => TEXT[key]?.[LANGS.indexOf(lang)] ?? key;
// Text written by the studio may be missing in some languages.
export const pick = (obj) => obj?.[lang] || LANGS.map((l) => obj?.[l]).find(Boolean) || '';
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// Browsers often have no Armenian month names, so they are written here.
const HY_MONTHS = ['հունվարի', 'փետրվարի', 'մարտի', 'ապրիլի', 'մայիսի', 'հունիսի', 'հուլիսի', 'օգոստոսի', 'սեպտեմբերի', 'հոկտեմբերի', 'նոյեմբերի', 'դեկտեմբերի'];
export function formatDate(value, withTime = false) {
  const d = new Date(value.length === 10 ? value + 'T00:00:00' : value);
  const time = withTime ? `, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` : '';
  if (lang === 'hy') return `${HY_MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}${time}`;
  return d.toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) + time;
}

export function translatePage(root = document) {
  document.documentElement.lang = lang;
  const own = (data) => JSON.parse(data)[LANGS.indexOf(lang)];
  for (const el of root.querySelectorAll('[data-i]')) el.textContent = own(el.dataset.i);
  for (const el of root.querySelectorAll('[data-i-label]')) el.setAttribute('aria-label', own(el.dataset.iLabel));
  for (const el of root.querySelectorAll('[data-i-alt]')) el.alt = own(el.dataset.iAlt);
  for (const el of root.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
  for (const el of root.querySelectorAll('[data-t-label]')) el.setAttribute('aria-label', t(el.dataset.tLabel));
}

export function setupLanguage(container, onChange) {
  const names = { hy: 'AM', ru: 'RU', en: 'EN' };
  container.innerHTML = LANGS.map((l) => `<button type="button" lang="${l}" data-lang="${l}">${names[l]}</button>`).join('');
  const mark = () => container.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  container.addEventListener('click', (e) => {
    const next = e.target.closest('button')?.dataset.lang;
    if (!next || next === lang) return;
    lang = next;
    localStorage.setItem('lang', lang);
    mark(); translatePage(); onChange();
  });
  mark(); translatePage();
}

const COLORS = [
  ['black', '#141416'], ['graphite', '#4b5058'], ['silver', '#a9aeb4'], ['white', '#e6e7e8'], ['red', '#a3161f'],
  ['orange', '#d2601a'], ['green', '#2f5a43'], ['blue', '#1f4e9c'], ['violet', '#57357f'],
];
export const colorName = (hex, finish) => {
  const film = FILMS[finish]?.find(([, h]) => h === hex.toLowerCase());
  const known = COLORS.find(([, h]) => h === hex.toLowerCase());
  return film ? film[0] : known ? t('c_' + known[0]) : hex.toUpperCase();
};
export const lookText = (l) => [t(l.model), l.film || colorName(l.color, l.finish), t(l.finish), l.tint && t('tint')].filter(Boolean).join(', ');

export async function api(method, path, body) {
  // The static demo has no server, so nothing can be sent or loaded.
  if (DEMO) throw new Error('demo');
  const url = '/api' + path;
  const res = await fetch(url, {
    method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body && JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw Object.assign(new Error(data.error), { status: res.status, fields: data.fields ?? [] });
  return data;
}

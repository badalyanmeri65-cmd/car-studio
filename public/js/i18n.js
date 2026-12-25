import { DEMO } from './config.js';

const TEXT = {
  skip: ['Անցնել բովանդակությանը', 'К содержанию', 'Skip to content'],
  navColors: ['Գույներ', 'Цвета', 'Colors'],
  navServices: ['Ծառայություններ', 'Услуги', 'Services'],
  navGallery: ['Պատկերասրահ', 'Галерея', 'Gallery'],
  navRequest: ['Թողնել հայտ', 'Оставить заявку', 'Request a visit'],
  language: ['Լեզու', 'Язык', 'Language'],
  heroTitle: ['Տեսեք նոր գույնը նախքան պատելը', 'Увидьте новый цвет до оклейки', 'See the new color before the wrap'],
  heroText: [
    'Ընտրեք մեքենա, գույն և մակերես։ Կարող եք նաև վերբեռնել ձեր մեքենայի լուսանկարը։',
    'Выберите машину, цвет и поверхность. Можно загрузить и фото своей машины.',
    'Pick a car, a color and a finish. You can also upload a photo of your own car.'],
  modeModel: ['Պատրաստի մեքենա', 'Готовая машина', 'Ready-made car'],
  modePhoto: ['Իմ լուսանկարը', 'Моё фото', 'My photo'],
  turnHint: ['Քաշեք մեքենան՝ այն պտտելու համար', 'Потяните машину, чтобы повернуть её', 'Drag the car to turn it'],
  carModel: ['Մեքենա', 'Машина', 'Car'],
  sedan: ['Սեդան', 'Седан', 'Sedan'], suv: ['Ամենագնաց', 'Внедорожник', 'SUV'], coupe: ['Կուպե', 'Купе', 'Coupe'],
  photo: ['Իմ լուսանկարը', 'Моё фото', 'My photo'],
  color: ['Գույն', 'Цвет', 'Color'],
  customColor: ['Այլ գույն', 'Другой цвет', 'Other color'],
  finish: ['Մակերես', 'Поверхность', 'Finish'],
  gloss: ['Փայլուն', 'Глянец', 'Gloss'], satin: ['Սատին', 'Сатин', 'Satin'], matte: ['Անփայլ', 'Мат', 'Matte'],
  tint: ['Մուգ ապակիներ', 'Тонировка стёкол', 'Tinted windows'],
  useLook: ['Հայտ թողնել այս տեսքով', 'Оставить заявку с этим видом', 'Request a visit with this look'],
  c_black: ['Սև', 'Чёрный', 'Black'], c_graphite: ['Գրաֆիտ', 'Графит', 'Graphite'], c_silver: ['Արծաթագույն', 'Серебристый', 'Silver'],
  c_white: ['Սպիտակ', 'Белый', 'White'], c_red: ['Կարմիր', 'Красный', 'Red'], c_orange: ['Նարնջագույն', 'Оранжевый', 'Orange'],
  c_green: ['Կանաչ', 'Зелёный', 'Green'], c_blue: ['Կապույտ', 'Синий', 'Blue'], c_violet: ['Մանուշակագույն', 'Фиолетовый', 'Violet'],
  photoPick: ['Ընտրել լուսանկար', 'Выбрать фото', 'Choose a photo'],
  photoPrivate: [
    'Լուսանկարը մնում է ձեր սարքում և ոչ մի տեղ չի ուղարկվում։',
    'Фото остаётся на вашем устройстве и никуда не отправляется.',
    'The photo stays on your device and is not sent anywhere.'],
  photoHow: [
    'Սեղմեք թափքի վրա՝ նման հատվածը ներկելու համար։ Մնացածը լրացրեք վրձնով, ավելորդը հանեք ռետինով։',
    'Нажмите на кузов, чтобы окрасить похожий участок. Остальное закрасьте кистью, лишнее уберите ластиком.',
    'Tap the car body to color the matching area. Fill the rest with the brush and remove extra with the eraser.'],
  photoError: ['Այս ֆայլը չհաջողվեց բացել։ Ընտրեք JPG կամ PNG լուսանկար։', 'Не удалось открыть этот файл. Выберите фото JPG или PNG.', 'This file could not be opened. Choose a JPG or PNG photo.'],
  photoCanvas: ['Ձեր մեքենայի լուսանկարը', 'Фото вашей машины', 'Photo of your car'],
  tools: ['Գործիք', 'Инструмент', 'Tool'],
  toolArea: ['Հատված', 'Участок', 'Area'], toolBrush: ['Վրձին', 'Кисть', 'Brush'], toolEraser: ['Ռետին', 'Ластик', 'Eraser'],
  tolerance: ['Զգայունություն', 'Чувствительность', 'Sensitivity'], brushSize: ['Վրձնի չափը', 'Размер кисти', 'Brush size'],
  undo: ['Հետարկել', 'Отменить', 'Undo'], clear: ['Մաքրել', 'Очистить', 'Clear'], otherPhoto: ['Այլ լուսանկար', 'Другое фото', 'Another photo'],
  servicesTitle: ['Ինչ ենք անում մեքենայի հետ', 'Что мы делаем с машиной', 'What we do with your car'],
  askService: ['Հայտ թողնել', 'Оставить заявку', 'Request a visit'],
  galleryTitle: ['Պատկերասրահ', 'Галерея', 'Gallery'],
  galleryNote: [
    '«Օրինակ» նշվածները իրական աշխատանքներ չեն․ դրանք ցույց են տալիս, թե ինչպիսին կարող է լինել արդյունքը։',
    'Карточки с пометкой «Пример» — не реальные работы. Они показывают, каким может быть результат.',
    'Items marked “Example” are not real work. They show what a result can look like.'],
  galleryEmpty: ['Այստեղ դեռ աշխատանքներ չկան։', 'Здесь пока нет работ.', 'There is no work here yet.'],
  all: ['Բոլորը', 'Все', 'All'], example: ['Օրինակ', 'Пример', 'Example'],
  tryLook: ['Փորձել այս գույնը', 'Примерить этот цвет', 'Try this color'],
  requestTitle: ['Հայտ այցելության համար', 'Заявка на визит', 'Request a visit'],
  requestText: [
    'Հայտը դեռ ամրագրում չէ․ ստուդիան այն կհաստատի կամ կմերժի։',
    'Заявка ещё не запись: студия подтвердит её или отклонит.',
    'A request is not a confirmed visit yet: the studio will confirm or decline it.'],
  testNote: [
    'Սա փորձնական տարբերակ է։ Գրեք հորինված անուն և հեռախոսահամար։',
    'Это пробная версия. Укажите вымышленные имя и телефон.',
    'This is a trial version. Use a made-up name and phone number.'],
  demoNote: [
    'Սա դեմո տարբերակ է։ Հայտերը դեռ չեն ընդունվում։',
    'Это демо-версия. Заявки пока не принимаются.',
    'This is a demo. Requests are not accepted yet.'],
  name: ['Անուն', 'Имя', 'Name'], phone: ['Հեռախոս', 'Телефон', 'Phone'], service: ['Ծառայություն', 'Услуга', 'Service'],
  chooseService: ['Ընտրեք ծառայությունը', 'Выберите услугу', 'Choose a service'],
  date: ['Ցանկալի օր', 'Желаемый день', 'Preferred day'],
  message: ['Մեկնաբանություն (ըստ ցանկության)', 'Комментарий (необязательно)', 'Comment (optional)'],
  chosenLook: ['Ընտրված տեսքը', 'Выбранный вид', 'Chosen look'], removeLook: ['Հանել', 'Убрать', 'Remove'],
  send: ['Ուղարկել հայտը', 'Отправить заявку', 'Send request'], sending: ['Ուղարկվում է…', 'Отправляем…', 'Sending…'],
  sentTitle: ['Հայտն ուղարկված է', 'Заявка отправлена', 'Request sent'],
  sentText: ['Ստուդիան այն կտեսնի կառավարման էջում որպես նոր հայտ։', 'Студия увидит её в панели управления как новую.', 'The studio will see it in the admin panel as a new request.'],
  sendAnother: ['Ուղարկել ևս մեկը', 'Отправить ещё одну', 'Send another'],
  e_name: ['Գրեք անունը։', 'Напишите имя.', 'Enter a name.'],
  e_phone: ['Գրեք հեռախոսահամարը՝ առնվազն 6 թիվ։', 'Укажите телефон, минимум 6 цифр.', 'Enter a phone number with at least 6 digits.'],
  e_serviceId: ['Ընտրեք ծառայությունը։', 'Выберите услугу.', 'Choose a service.'],
  e_date: ['Ընտրեք այսօրվա կամ ավելի ուշ օր։', 'Выберите сегодняшний день или позже.', 'Choose today or a later day.'],
  e_message: ['Մեկնաբանությունը շատ երկար է (մինչև 1000 նիշ)։', 'Комментарий слишком длинный (до 1000 знаков).', 'The comment is too long (up to 1000 characters).'],
  offline: ['Սերվերը չի պատասխանում։ Ստուգեք, որ ծրագիրը միացված է, և նորից փորձեք։', 'Сервер не отвечает. Проверьте, что программа запущена, и попробуйте снова.', 'The server is not answering. Check that the app is running and try again.'],
  admin: ['Կառավարման էջ', 'Панель управления', 'Admin panel'],
  // Admin panel
  toSite: ['Բացել կայքը', 'Открыть сайт', 'Open website'],
  requests: ['Հայտեր', 'Заявки', 'Requests'],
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

export const getLang = () => lang;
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
  for (const el of root.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
  for (const el of root.querySelectorAll('[data-t-label]')) el.setAttribute('aria-label', t(el.dataset.tLabel));
}

export function setupLanguage(container, onChange) {
  const names = { hy: 'Հայ', ru: 'Рус', en: 'Eng' };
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

export const COLORS = [
  ['black', '#141416'], ['graphite', '#4b5058'], ['silver', '#a9aeb4'], ['white', '#e6e7e8'], ['red', '#a3161f'],
  ['orange', '#d2601a'], ['green', '#2f5a43'], ['blue', '#1f4e9c'], ['violet', '#57357f'],
];
export const colorName = (hex) => {
  const known = COLORS.find(([, h]) => h === hex.toLowerCase());
  return known ? t('c_' + known[0]) : hex.toUpperCase();
};
export const lookText = (l) => [t(l.model), colorName(l.color), t(l.finish), l.tint && t('tint')].filter(Boolean).join(', ');

export async function api(method, path, body) {
  // The static demo has no server: it reads the built data files and sends nothing.
  if (DEMO && method !== 'GET') throw new Error('demo');
  const url = DEMO ? new URL(`../data${path}.json`, import.meta.url) : '/api' + path;
  const res = await fetch(url, {
    method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body && JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw Object.assign(new Error(data.error), { status: res.status, fields: data.fields ?? [] });
  return data;
}

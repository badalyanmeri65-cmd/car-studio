// All pages of the Customer site. The server and the static demo use the same templates.
// Texts are [Armenian, Russian, English]: the page is sent in Armenian, js/i18n.js switches the language.
import { existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CAR_CATALOG, FILMS } from '../public/js/films.js';
import { visibleGallery, visibleServices } from './catalog.js';
import { DETAILS, FAQ, OTHER_DETAILS, VALUES } from './content.js';
import { STUDIO } from './studio.js';

const PHOTOS = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'photos');
/** Real photos the studio has put into public/photos/. */
export const photoFiles = () => (existsSync(PHOTOS) ? readdirSync(PHOTOS).filter((f) => /^[\w-]+\.(jpg|webp)$/.test(f)) : []);

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
// Accepts a triple or the { hy, ru, en } object from the store; an empty language falls back to a filled one.
const triple = (v) => {
  const list = Array.isArray(v) ? v : [v.hy, v.ru, v.en];
  return list.map((s) => s || list.find(Boolean) || '');
};
const json = (v) => esc(JSON.stringify(v));
const S = (text, tag = 'span', attrs = '') => `<${tag} ${attrs} data-i="${json(triple(text))}">${esc(triple(text)[0])}</${tag}>`;
const label = (text) => `aria-label="${esc(triple(text)[0])}" data-i-label="${json(triple(text))}"`;

const T = {
  home: ['Գլխավոր', 'Главная', 'Home'], catalog: ['Կատալոգ', 'Каталог', 'Catalog'], works: ['Մեր աշխատանքները', 'Наши работы', 'Our work'],
  about: ['Ստուդիայի մասին', 'О студии', 'About'], contacts: ['Կապ', 'Контакты', 'Contacts'],
  example: ['Օրինակ', 'Пример', 'Example'],
  exampleNote: [
    '«Օրինակ» նշվածները ստուդիայի իրական աշխատանքներ չեն․ դրանք 3D պատկերներ են, որոնք ցույց են տալիս հնարավոր արդյունքը։',
    'Карточки с пометкой «Пример» — не реальные работы студии, а 3D-изображения возможного результата.',
    'Items marked “Example” are not real work of the studio. They are 3D pictures of a possible result.'],
  addPhone: ['[ավելացնել հեռախոսահամարը]', '[добавить номер]', '[add phone number]'],
  addAddress: ['[ավելացնել հասցեն]', '[добавить адрес]', '[add address]'],
  addHours: ['[ավելացնել աշխատանքային ժամերը]', '[добавить график работы]', '[add working hours]'],
  addLink: ['[ավելացնել հղումը]', '[добавить ссылку]', '[add link]'],
  phone: ['Հեռախոս', 'Телефон', 'Phone'], address: ['Հասցե', 'Адрес', 'Address'], hours: ['Աշխատանքային ժամեր', 'График работы', 'Working hours'],
  openCar: ['Մեքենայի պատկեր', 'Изображение автомобиля', 'Picture of a car'],
};
const DESCRIPTION = 'Car Studio. PPF պաշտպանիչ թաղանթ, մեքենայի պատում, գույնի փոփոխություն և ապակիների մգեցում։ Փորձեք նոր գույնը ձեր մեքենայի վրա առցանց։';

const ICONS = {
  instagram: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><path d="M16.6 7.4h.01"/>',
  facebook: '<path d="M14.5 8H13a1.6 1.6 0 0 0-1.6 1.6V20M9 13h5"/><rect x="4" y="4" width="16" height="16" rx="4"/>',
  whatsapp: '<path d="M4.5 19.5l1.2-3.9a7.6 7.6 0 1 1 2.8 2.8z"/><path d="M9.3 9.2c.2 2.7 2.4 4.9 5.1 5.3l.9-1.4-1.8-1-.8.7a4.6 4.6 0 0 1-1.6-1.7l.7-.8-.9-1.8z"/>',
};
const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

/* Small components */
const LINKS = { instagram: 'Instagram', facebook: 'Facebook', whatsapp: 'WhatsApp' };
const linkTo = (name) => (name === 'whatsapp' ? STUDIO.whatsapp && `https://wa.me/${STUDIO.whatsapp.replace(/\D/g, '')}` : STUDIO[name]);
// Until the address of a channel is known, the button says so instead of leading nowhere.
const channel = (name, cls, inner) => {
  const href = linkTo(name);
  return href ? `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener" aria-label="${LINKS[name]}">${inner}</a>`
    : `<button type="button" class="${cls}" data-missing="${LINKS[name]}" aria-label="${LINKS[name]}">${inner}</button>`;
};
const phone = () => (STUDIO.phone ? `<a href="tel:${esc(STUDIO.phone.replace(/[^+\d]/g, ''))}">${esc(STUDIO.phone)}</a>` : S(T.addPhone));
const consult = (r, service = '') => `<a class="button" href="${r}contacts/${service && `?service=${esc(service)}`}#book">BOOK A CONSULTATION</a>`;

// A real photo when the file exists, otherwise a 3D picture drawn in the browser.
function picture(r, slot, car, alt, cls = '') {
  const file = photoFiles().find((f) => f.replace(/\.\w+$/, '') === slot);
  if (file) return `<div class="shot ${cls}"><img src="${r}photos/${file}" alt="${esc(triple(alt)[0])}" data-i-alt="${json(triple(alt))}" loading="lazy"></div>`;
  return `<div class="shot ${cls}" role="img" ${label(alt)} data-car="${json(car)}"></div>`;
}
const pageHead = (title, text) => `<section class="page-head"><div class="wrap">${S(title, 'h1')}${S(text, 'p', 'class="lead"')}</div></section>`;
const details = (s) => DETAILS[s.id] ?? OTHER_DETAILS;

const serviceCard = (r, s) => `<article class="card">${picture(r, `${s.id}-1`, details(s).cars[0], s.name)}
  <div class="card-text">${S(s.name, 'h3')}${S(s.description, 'p')}
  <a class="more" href="${r}catalog/${esc(s.id)}/" ${label(s.name)}>MORE DETAILS</a></div></article>`;

function workCard(p, services) {
  const { model, color, finish, tint } = p;
  const service = services.find((s) => s.id === p.serviceId);
  const inner = p.photo ? `<div class="shot"><img src="${esc(p.photo)}" alt="" loading="lazy"></div>` : `<div class="shot" data-car="${json({ model, color, finish, tint, yaw: 0.62, pitch: 0.14 })}"></div>`;
  return `<button type="button" class="work" data-service="${esc(p.serviceId)}">${inner}
    ${p.example ? S(T.example, 'span', 'class="badge"') : ''}<span class="work-text">${S(p.title, 'strong')}${S(service.name)}</span></button>`;
}
const works = (list, services) => `<div class="works">${list.map((p) => workCard(p, services)).join('')}</div>`;
const lightbox = `<dialog id="lightbox" class="lightbox"><button type="button" class="close" data-close ${label(['Փակել', 'Закрыть', 'Close'])}>×</button><div id="lightbox-body"></div></dialog>`;

/* Request form. `look` is the short form of the Virtual Car Wrap Studio. */
function form(id, services, demo, { look = false } = {}) {
  const off = demo ? 'disabled' : '';
  const field = (name, text, control, cls = '') => `<div class="field ${cls}">${S(text, 'label', `for="${id}-${name}"`)}${control(`id="${id}-${name}" name="${name}" ${off}`)}<p class="error" data-error="${name}" hidden></p></div>`;
  const wrapService = services.find((s) => s.id === 'color-wrap') ?? services[0];
  return `<div class="form-box">
    ${demo ? S(['Սա դեմո տարբերակ է։ Հայտերը դեռ չեն ընդունվում, որովհետև կայքը միացված չէ սերվերի։', 'Это демо-версия. Заявки пока не принимаются: сайт не подключён к серверу.', 'This is a demo. Requests are not accepted yet: the site is not connected to a server.'], 'p', 'class="notice" data-demo-note')
    : S(['Սա փորձնական տարբերակ է։ Գրեք հորինված անուն և հեռախոսահամար։', 'Это пробная версия. Укажите вымышленные имя и телефон.', 'This is a trial version. Use a made-up name and phone number.'], 'p', 'class="notice"')}
    <form id="${id}" class="request-form" novalidate>
      ${field('name', ['Անուն', 'Имя', 'Name'], (a) => `<input ${a} maxlength="80" autocomplete="name">`)}
      ${field('phone', T.phone, (a) => `<input ${a} type="tel" maxlength="24" autocomplete="tel" placeholder="+374 00 000000">`)}
      ${field('car', ['Մեքենայի մակնիշը և մոդելը', 'Марка и модель автомобиля', 'Car make and model'], (a) => `<input ${a} maxlength="80">`, look ? 'full' : '')}
      ${look ? `<input type="hidden" name="serviceId" value="${esc(wrapService?.id ?? '')}" ${off}><p class="error full" data-error="serviceId" hidden></p>`
    : field('serviceId', ['Ծառայություն', 'Интересующая услуга', 'Service'], (a) => `<select ${a}>${S(['Ընտրեք ծառայությունը', 'Выберите услугу', 'Choose a service'], 'option', 'value=""')}${services.map((s) => S(s.name, 'option', `value="${esc(s.id)}"`)).join('')}</select>`)}
      ${field('message', ['Մեկնաբանություն (ըստ ցանկության)', 'Комментарий (необязательно)', 'Comment (optional)'], (a) => `<textarea ${a} rows="${look ? 2 : 4}" maxlength="1000"></textarea>`, 'full')}
      ${look ? '' : `<div class="field full"><label class="drop" data-drop>
        <input type="file" data-photos accept="image/jpeg,image/png,image/webp" multiple ${off}>
        ${S(['Ավելացնել մեքենայի նկարներ', 'Добавить фото машины', 'Add photos of your car'], 'strong')}
        ${S(['Մինչև 4 նկար՝ JPG, PNG կամ WebP', 'До 4 фото: JPG, PNG или WebP', 'Up to 4 photos: JPG, PNG or WebP'], 'small')}</label>
        <p class="error" data-photo-error role="alert" hidden></p><div class="thumbs" data-thumbs></div></div>`}
      <p class="error full" data-form-error role="alert" hidden></p>
      <button class="button full" data-send ${off}>${look ? 'SEND MY COLOR' : 'BOOK A CONSULTATION'}</button>
    </form>
    <div class="sent" data-sent tabindex="-1" hidden>${S(['Հայտն ուղարկված է', 'Заявка отправлена', 'Request sent'], 'h3')}
      ${S(['Ստուդիան կտեսնի այն և կհաստատի կամ կառաջարկի ուրիշ տարբերակ։', 'Студия увидит её и подтвердит или предложит другой вариант.', 'The studio will see it and confirm it or suggest another option.'], 'p')}
      ${S(['Ուղարկել ևս մեկը', 'Отправить ещё одну', 'Send another'], 'button', 'type="button" class="button quiet" data-again')}</div>
  </div>`;
}

const consultBand = (r) => `<section class="band"><div class="wrap band-in"><div>${S(['Չգիտե՞ք՝ որ թաղանթն ընտրել', 'Не знаете, какую плёнку выбрать?', 'Not sure which film to choose?'], 'h2')}
  ${S(['Պատմեք ձեր մեքենայի մասին, և միասին կգտնենք հարմար տարբերակը։', 'Расскажите о своей машине, и вместе найдём подходящий вариант.', 'Tell us about your car and we will find the right option together.'], 'p')}</div>
  <div class="row">${consult(r)}${channel('whatsapp', 'button quiet', `${icon('whatsapp')}WhatsApp`)}</div></div></section>`;

/* Pages */
const HERO_FILMS = [['gloss', 6], ['satin', 2], ['gloss', 5], ['metallic', 4], ['matte', 1], ['pearl', 0]].map(([finish, i]) => ({ finish, name: FILMS[finish][i][0], color: FILMS[finish][i][1] }));

function home(r, { services, gallery }) {
  const photo = photoFiles().find((f) => /^hero\./.test(f));
  return `<section class="hero ${photo ? 'with-photo' : ''}">
    ${photo ? `<img class="hero-photo" src="${r}photos/${photo}" alt="" fetchpriority="high">` : `<div class="hero-car"><canvas id="hero-canvas" role="img" tabindex="0" ${label(T.openCar)}></canvas></div>`}
    <div class="wrap hero-in"><h1><span>YOUR CAR.</span> <span>YOUR STYLE.</span> <span>YOUR IDENTITY.</span></h1>
      ${S(['Փոխակերպում ենք մեքենաները։ Պաշտպանում ենք կարևորը։ Ստեղծում ենք ոճ, որն անհնար է չնկատել։', 'Преображаем автомобили. Защищаем то, что важно. Создаём стиль, который невозможно не заметить.', 'We transform cars. We protect what matters. We create a style that is impossible to miss.'], 'p', 'class="lead"')}
      <div class="row"><a class="button" href="${r}catalog/">VIEW OUR SERVICES</a><a class="button quiet" href="${r}contacts/#book">BOOK A CONSULTATION</a></div>
      ${photo ? '' : `<div class="hero-films" role="group" ${label(['Փորձել գույնը', 'Примерить цвет', 'Try a color'])}>${HERO_FILMS.map((f, i) => `<button type="button" class="chip" style="--c:${f.color}" data-film="${json(f)}" aria-pressed="${i === 0}" aria-label="${f.name}"></button>`).join('')}<output id="hero-film">${HERO_FILMS[0].name}</output></div>`}
    </div></section>

  <section class="wrap split">${S(['Ստուդիա, որտեղ մեքենան դառնում է իսկապես ձերը', 'Студия, в которой машина становится по-настоящему вашей', 'A studio where a car becomes truly yours'], 'h2')}
    <div>${S(['Մենք պատում ենք մեքենաները թաղանթով, պաշտպանում ենք թափքը և մգեցնում ապակիները։ Սկսում ենք զրույցից և նմուշներից, իսկ գույնը կարող եք փորձել դեռ այցից առաջ։', 'Мы оклеиваем автомобили плёнкой, защищаем кузов и тонируем стёкла. Начинаем с разговора и образцов, а цвет можно примерить ещё до визита.', 'We wrap cars in film, protect the body and tint the windows. We start with a conversation and samples, and you can try the color before you visit.'], 'p', 'class="lead"')}
    <ul class="facts">${VALUES.slice(1, 4).map(([t, d]) => `<li>${S(t, 'strong')}${S(d)}</li>`).join('')}</ul></div></section>

  <section class="tone-blue"><div class="wrap">${S(['Հիմնական ծառայությունները', 'Основные услуги', 'Main services'], 'h2')}
    <div class="cards">${services.slice(0, 3).map((s) => serviceCard(r, s)).join('')}</div>
    ${S(['Բոլոր ծառայությունները', 'Все услуги', 'All services'], 'a', `class="more" href="${r}catalog/"`)}</div></section>

  <section class="promo"><div class="wrap promo-in"><div><p class="tag">VIRTUAL CAR WRAP STUDIO</p><h2>YOUR CAR. YOUR COLORS.</h2>
      ${S(['Գույնը պատահական մի ընտրեք։ Տեսեք՝ ինչպիսին կլինի ձեր մեքենան, նախքան մենք կփակցնենք թաղանթը։', 'Не выбирай цвет наугад. Посмотри, как будет выглядеть твой автомобиль до того, как мы нанесём плёнку.', 'Do not choose a color at random. See how your car will look before we apply the film.'], 'p', 'class="lead"')}
      <a class="button" href="${r}studio/">DESIGN YOUR CAR</a></div>
    <div class="promo-cars">${picture(r, 'promo-before', { model: 'coupe', color: '#b9bec2', finish: 'metallic', tint: false, yaw: 0.62, pitch: 0.14 }, T.openCar)}${picture(r, 'promo-after', { model: 'coupe', color: '#e0601f', finish: 'gloss', tint: true, yaw: 0.62, pitch: 0.14 }, T.openCar, 'after')}<span class="promo-line"></span></div></div></section>

  <section class="wrap">${S(['Ընտրված աշխատանքներ', 'Избранные работы', 'Selected work'], 'h2')}${S(T.exampleNote, 'p', 'class="lead"')}
    ${works(gallery.slice(0, 3), services)}<a class="more" href="${r}works/" data-i="${json(T.works)}">${T.works[0]}</a></section>
  ${consultBand(r)}${lightbox}`;
}

const catalog = (r, { services }) => `${pageHead(['Ծառայությունների կատալոգ', 'Каталог услуг', 'Service catalog'], ['Պաշտպանություն, գույն և ոճ ձեր մեքենայի համար։', 'Защита, цвет и стиль для вашего автомобиля.', 'Protection, color and style for your car.'])}
  <section class="wrap flush"><div class="cards big">${services.map((s) => serviceCard(r, s)).join('')}</div></section>${consultBand(r)}`;

function service(r, { services, gallery }, s) {
  const d = details(s);
  const list = gallery.filter((p) => p.serviceId === s.id);
  return `<section class="service-top"><div class="wrap service-in"><div>
      <a class="back" href="${r}catalog/" data-i="${json(T.catalog)}">${T.catalog[0]}</a>${S(s.name, 'h1')}${S(s.description, 'p', 'class="lead"')}<div class="row">${consult(r, s.id)}</div></div>
      ${picture(r, `${s.id}-1`, d.cars[0], s.name, 'large')}</div></section>
  ${d.body ? `<section class="wrap split">${S(['Ինչպես է դա աշխատում', 'Как это работает', 'How it works'], 'h2')}<div>${S(d.body, 'p', 'class="lead"')}</div></section>
  <section class="tone-sand"><div class="wrap split">${picture(r, `${s.id}-2`, d.cars[1], s.name)}<div>${S(['Առավելությունները', 'Преимущества', 'Benefits'], 'h2')}<ul class="ticks">${d.pros.map((p) => S(p, 'li')).join('')}</ul></div></div></section>` : ''}
  ${d.films.length ? `<section class="wrap">${S(['Թաղանթի տարբերակներ', 'Варианты плёнки', 'Film options'], 'h2')}
    ${S(['Էկրանի գույները մոտավոր են․ վերջնական երանգն ընտրում ենք իրական նմուշներով։', 'Цвета на экране приблизительные: окончательный оттенок выбираем по живым образцам.', 'Colors on a screen are approximate: we choose the final shade from real samples.'], 'p', 'class="lead"')}
    <div class="materials">${d.films.flatMap((f) => FILMS[f].map(([name, hex]) => `<div class="material"><span class="film film-${f}" style="--c:${hex}"></span>${esc(name)}</div>`)).join('')}</div>
    <a class="button" href="${r}studio/">DESIGN YOUR CAR</a></section>` : ''}
  <section class="wrap">${S(['Աշխատանքների օրինակներ', 'Примеры работ', 'Examples of work'], 'h2')}
    ${list.length ? S(T.exampleNote, 'p', 'class="lead"') + works(list, services) : S(['Այս ծառայության աշխատանքները շուտով կհայտնվեն այստեղ։', 'Работы по этой услуге появятся здесь позже.', 'Work for this service will appear here later.'], 'p', 'class="lead"')}</section>
  ${consultBand(r)}${lightbox}`;
}

function worksPage(r, { services, gallery }) {
  const used = services.filter((s) => gallery.some((p) => p.serviceId === s.id));
  return `${pageHead(T.works, T.exampleNote)}<section class="wrap flush">
    <div class="filters" id="filters" role="group" ${label(['Զտիչ', 'Фильтр', 'Filter'])}>${S(['Բոլորը', 'Все', 'All'], 'button', 'type="button" data-filter="" aria-pressed="true"')}${used.map((s) => S(s.name, 'button', `type="button" data-filter="${esc(s.id)}" aria-pressed="false"`)).join('')}</div>
    ${gallery.length ? works(gallery, services) : S(['Այստեղ դեռ աշխատանքներ չկան։', 'Здесь пока нет работ.', 'There is no work here yet.'], 'p')}</section>${consultBand(r)}${lightbox}`;
}

const about = (r) => `${pageHead(['Մենք աշխատում ենք ձեր մեքենայի բնավորության հետ', 'Мы работаем с характером вашей машины', 'We work with the character of your car'], ['Car Studio-ն մեքենաների պատման, պաշտպանության և ոճավորման ստուդիա է։', 'Car Studio — студия оклейки, защиты и стайлинга автомобилей.', 'Car Studio is a studio for wrapping, protecting and styling cars.'])}
  <section class="wrap flush">${picture(r, 'about', { model: 'sedan', color: '#3d484e', finish: 'satin', tint: true, yaw: 0.5, pitch: 0.1 }, T.openCar, 'large panorama')}</section>
  <section class="wrap"><ul class="values">${VALUES.map(([t, d]) => `<li>${S(t, 'h2')}${S(d, 'p')}</li>`).join('')}</ul></section>
  <section class="tone-sand"><div class="wrap split">${S(['Հաճախ տրվող հարցեր', 'Частые вопросы', 'FAQ'], 'h2')}<div class="faq">${FAQ.map(([q, a]) => `<details>${S(q, 'summary')}${S(a, 'p')}</details>`).join('')}</div></div></section>${consultBand(r)}`;

const contacts = (r, { services }, demo) => `${pageHead(T.contacts, ['Գրեք մեզ կամ թողեք հայտ, և կքննարկենք ձեր մեքենան։', 'Напишите нам или оставьте заявку, и мы обсудим вашу машину.', 'Write to us or leave a request and we will discuss your car.'])}
  <section class="wrap flush contact-grid"><div><dl class="contact-list">
      <div>${S(T.address, 'dt')}<dd>${S(STUDIO.address ?? T.addAddress)}</dd></div><div>${S(T.phone, 'dt')}<dd>${phone()}</dd></div>
      <div><dt>Instagram</dt><dd>${STUDIO.instagram ? `<a href="${esc(STUDIO.instagram)}" target="_blank" rel="noopener">Instagram</a>` : S(T.addLink)}</dd></div>
      <div>${S(T.hours, 'dt')}<dd>${S(STUDIO.hours ?? T.addHours)}</dd></div></dl>
      ${channel('whatsapp', 'button quiet', `${icon('whatsapp')}WhatsApp`)}
      <iframe class="map" ${label(['Քարտեզ', 'Карта', 'Map'])} loading="lazy" src="${esc(STUDIO.map)}"></iframe>
      ${STUDIO.address ? '' : S(['Քարտեզում Երևանն է։ Արհեստանոցի ճշգրիտ կետը կավելացվի հասցեի հետ։', 'На карте Ереван. Точная точка мастерской появится вместе с адресом.', 'The map shows Yerevan. The exact location will be added with the address.'], 'small')}</div>
    <div id="book">${S(['Գրանցվել խորհրդատվության', 'Записаться на консультацию', 'Book a consultation'], 'h2')}${form('book-form', services, demo)}</div></section>`;

function studio(r, { services }, demo) {
  const bodies = { sedan: ['Սեդան', 'Седан', 'Sedan'], suv: ['Ամենագնաց', 'Внедорожник', 'SUV'], coupe: ['Կուպե', 'Купе', 'Coupe'] };
  return `<section class="page-head studio-head"><div class="wrap"><p class="tag">VIRTUAL CAR WRAP STUDIO</p><h1>YOUR CAR. YOUR COLORS.</h1>
    ${S(['Գույնը պատահական մի ընտրեք։ Տեսեք՝ ինչպիսին կլինի ձեր մեքենան, նախքան մենք կփակցնենք թաղանթը։', 'Не выбирай цвет наугад. Посмотри, как будет выглядеть твой автомобиль до того, как мы нанесём плёнку.', 'Do not choose a color at random. See how your car will look before we apply the film.'], 'p', 'class="lead"')}</div></section>
  <section class="wrap flush"><div class="modes" id="modes" role="group" ${label(['Ինչ մեքենա ներկել', 'Какую машину взять', 'Which car to use'])}>
      <button type="button" data-mode="photo" aria-pressed="false"><strong>UPLOAD YOUR CAR PHOTO</strong>${S(['Ձեր մեքենայի լուսանկարը', 'Фото вашей машины', 'A photo of your own car'])}</button>
      <button type="button" data-mode="model" aria-pressed="true"><strong>CHOOSE A CAR</strong>${S(['Պատրաստի մեքենա կատալոգից', 'Готовая машина из каталога', 'A ready-made car from the catalog'])}</button></div>
    <div class="workspace"><div class="stage-col">
      <div class="stage" id="stage">
        <div class="empty" id="photo-empty" hidden><label class="button">UPLOAD YOUR CAR PHOTO<input type="file" id="photo-file" accept="image/jpeg,image/png,image/webp"></label>
          ${S(['JPG, PNG կամ WebP, մինչև 15 ՄԲ։ Լուսանկարը մնում է ձեր սարքում, մինչև ինքներդ չուղարկեք հայտը։', 'JPG, PNG или WebP, до 15 МБ. Фото остаётся на вашем устройстве, пока вы сами не отправите заявку.', 'JPG, PNG or WebP, up to 15 MB. The photo stays on your device until you send a request yourself.'], 'p')}
          <ul>${[['Լավ լուսավորություն', 'Хорошее освещение', 'Good light'], ['Թափքն ամբողջությամբ երևում է', 'Кузов виден целиком', 'The whole body is visible'], ['Կողքից կամ 3/4 դիրքից', 'Ракурс сбоку или 3/4', 'Side or 3/4 view']].map((x) => S(x, 'li')).join('')}</ul></div>
        <div class="frame" id="frame"><canvas id="car-canvas" role="img" tabindex="0"></canvas><canvas id="photo-canvas" role="img" ${label(['Ձեր մեքենայի լուսանկարը', 'Фото вашей машины', 'Photo of your car'])} hidden></canvas>
          <span class="mark before" id="mark-before">BEFORE</span><span class="mark after" id="mark-after">AFTER</span><div class="divider" id="divider" aria-hidden="true"><i></i></div></div></div>
      <p class="body-status" id="body-status" role="status"></p>
      <p class="error" id="photo-error" role="alert" hidden></p>
      ${S(['Այլ լուսանկար', 'Другое фото', 'Another photo'], 'button', 'type="button" class="text" id="other-photo" hidden')}
      <label class="compare" id="compare">BEFORE <input type="range" id="split" min="0" max="100" value="40" ${label(['Համեմատել մինչև և հետո', 'Сравнить до и после', 'Compare before and after'])}> AFTER</label>
      <div class="tried" id="tried" hidden>${S(['Փորձած գույները', 'Просмотренные цвета', 'Colors you tried'])}<div class="chips" id="tried-list"></div></div>
      ${S(['Սա 3D ձև է ըստ թափքի տեսակի, ոչ թե ընտրված մոդելի ճշգրիտ պատճենը։ Մեքենան կարելի է պտտել։', 'Это 3D-форма по типу кузова, а не точная копия выбранной модели. Машину можно вращать.', 'This is a 3D shape for the body type, not an exact copy of the chosen model. You can turn the car.'], 'p', 'class="hint" id="model-note"')}
    </div>
    <div class="controls">
      <div id="model-tools"><div class="pair">
        <div class="field">${S(['Մակնիշ', 'Марка', 'Make'], 'label', 'for="brand"')}<select id="brand">${Object.keys(CAR_CATALOG).map((b) => `<option ${b === 'Porsche' ? 'selected' : ''}>${b}</option>`).join('')}${S(['Այլ մեքենա', 'Другой автомобиль', 'Other car'], 'option', 'value="other"')}</select></div>
        <div class="field">${S(['Մոդել', 'Модель', 'Model'], 'label', 'for="model"')}<select id="model"></select><template id="bodies">${Object.entries(bodies).map(([k, v]) => S(v, 'option', `value="${k}"`)).join('')}</template></div></div>
        <div class="field">${S(['Մեքենայի ներկայիս գույնը', 'Текущий цвет машины', 'Current color of the car'], 'span', 'class="label"')}<div class="chips" id="bases"></div></div></div>
      <div class="filters" id="finishes" role="group" ${label(['Թաղանթի տեսակ', 'Тип плёнки', 'Film type'])}>${[['gloss', 'GLOSSY'], ['matte', 'MATTE'], ['satin', 'SATIN'], ['metallic', 'METALLIC'], ['pearl', 'PEARL'], ['special', 'SPECIAL COLORS']].map(([v, x], i) => `<button type="button" data-finish="${v}" aria-pressed="${!i}">${x}</button>`).join('')}</div>
      <div class="palette" id="palette"></div>
      <label class="check" id="tint-field"><input type="checkbox" id="tint">${S(['Մուգ ապակիներ', 'Тонировка стёкол', 'Tinted windows'])}</label>
      <details class="correct" id="correct" hidden>${S(['Ուղղել հատվածը', 'Поправить область', 'Correct the area'], 'summary')}
      <div id="photo-tools">
        ${S(['Պարտադիր չէ։ Եթե գույնը ինչ-որ տեղ սխալ է ընկել, ավելացրեք վրձնով կամ հանեք ռետինով։', 'Это не обязательно. Если цвет где-то лёг неверно, добавьте кистью или уберите ластиком.', 'This is optional. If the color is wrong somewhere, add with the brush or remove with the eraser.'], 'p', 'class="hint"')}
        <button type="button" class="button quiet" id="ai" hidden data-i="${json(['Գտնել թափքն ավտոմատ (AI)', 'Найти кузов автоматически (AI)', 'Find the body automatically (AI)'])}"></button>
        ${S(['Այս դեպքում լուսանկարն ուղարկվում է արտաքին AI ծառայության։', 'При этом фото отправляется внешнему AI-сервису.', 'This sends the photo to an external AI service.'], 'p', 'class="hint" id="ai-note" hidden')}

        <div class="filters" id="tools" role="group" ${label(['Գործիք', 'Инструмент', 'Tool'])}>${[['brush', ['Վրձին', 'Кисть', 'Brush']], ['eraser', ['Ռետին', 'Ластик', 'Eraser']], ['area', ['Հատված', 'Участок', 'Area']]].map(([v, x], i) => S(x, 'button', `type="button" data-tool="${v}" aria-pressed="${!i}"`)).join('')}</div>
        <label class="range" id="tolerance-field">${S(['Զգայունություն', 'Чувствительность', 'Sensitivity'])}<input type="range" id="tolerance" min="5" max="70" value="28"></label>
        <label class="range" id="brush-field" hidden>${S(['Վրձնի չափը', 'Размер кисти', 'Brush size'])}<input type="range" id="brush" min="8" max="140" value="40"></label>
        <div class="row small">${S(['Հետարկել', 'Отменить', 'Undo'], 'button', 'type="button" class="text" id="undo"')}${S(['Մաքրել', 'Очистить', 'Clear'], 'button', 'type="button" class="text" id="clear"')}</div></div></details>
      <div class="choice"><output id="choice"></output><button type="button" class="button orange" id="want">I WANT THIS COLOR!</button>
        ${S(['Ներբեռնել պատկերը', 'Скачать изображение', 'Download the picture'], 'button', 'type="button" class="button quiet" id="download"')}
        ${S(['Թափքը դեռ նշված չէ։ Նշեք այն «Ուղղել հատվածը» բաժնում։', 'Кузов пока не отмечен. Отметьте его в разделе «Поправить область».', 'The body is not marked yet. Mark it under “Correct the area”.'], 'p', 'class="hint" id="need-mask" hidden')}</div>
    </div></div></section>
  <dialog id="want-dialog" class="want"><button type="button" class="close" data-close ${label(['Փակել', 'Закрыть', 'Close'])}>×</button><h2>I WANT THIS COLOR!</h2>
    <div class="summary"><img id="want-picture" alt=""><p id="want-text"></p></div>${form('want-form', services, demo, { look: true })}</dialog>`;
}

/* Page frame */
function frame(r, { path, title, description, body, demo, script = '' }) {
  const nav = [['', T.home], ['catalog/', T.catalog], ['works/', T.works], ['about/', T.about], ['contacts/', T.contacts]];
  const current = (p) => (path === '/' + p || (p && path.startsWith('/' + p)) ? 'aria-current="page"' : '');
  const link = ([p, text]) => S(text, 'a', `href="${r}${p}" ${current(p)}`);
  const social = `${channel('instagram', 'social', icon('instagram'))}${channel('facebook', 'social', icon('facebook'))}${channel('whatsapp', 'social', icon('whatsapp'))}`;
  const name = triple(title).map((x) => (path === '/' ? x : `${x} | Car Studio`));
  return `<!DOCTYPE html>
<html lang="hy"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title data-i="${json(name)}">${esc(name[0])}</title><meta name="description" content="${esc(description)}">
<meta property="og:title" content="${esc(name[0])}"><meta property="og:description" content="${esc(description)}"><meta property="og:type" content="website">
<meta name="theme-color" content="#3d484e"><link rel="icon" href="${r}icon.svg" type="image/svg+xml"><link rel="stylesheet" href="${r}css/style.css">
<script type="module" src="${r}js/site.js"></script>${script && `<script type="module" src="${r}js/${script}"></script>`}</head>
<body>${S(['Անցնել բովանդակությանը', 'К содержанию', 'Skip to content'], 'a', 'class="skip" href="#main"')}
<div class="topbar"><div class="wrap topbar-in"><span class="topbar-name">Car Studio</span><span class="topbar-phone">${phone()}</span>
  <div class="langs" id="langs" role="group" ${label(['Լեզու', 'Язык', 'Language'])}></div><div class="socials">${social}</div></div></div>
<header class="top"><div class="wrap top-in"><a class="brand" href="${r}"><i aria-hidden="true"></i>CAR STUDIO</a>
  <button type="button" class="burger" id="burger" aria-expanded="false" aria-controls="nav" ${label(['Ընտրացանկ', 'Меню', 'Menu'])}><i></i></button>
  <nav id="nav">${nav.map(link).join('')}<a class="button design" href="${r}studio/" ${current('studio/')}>DESIGN YOUR CAR</a></nav></div></header>
<main id="main">${body}</main>
<footer><div class="wrap foot"><div><a class="brand" href="${r}"><i aria-hidden="true"></i>CAR STUDIO</a><p>YOUR CAR. YOUR STYLE. YOUR IDENTITY.</p></div>
  <div class="foot-links">${nav.map(link).join('')}</div><div><p>${phone()}</p><p>${S(STUDIO.address ?? T.addAddress)}</p><div class="socials">${social}</div></div>
  ${STUDIO.stockPhotos && photoFiles().length ? S(['Լուսանկարները պատկերազարդման համար են և ստուդիայի աշխատանքները չեն։ Աղբյուրը՝ Pexels։', 'Фотографии служат иллюстрацией и не являются работами студии. Источник: Pexels.', 'Photos are illustrations, not work done by the studio. Source: Pexels.'], 'small') : ''}
  ${demo ? '' : S(['Կառավարման էջ', 'Панель управления', 'Admin panel'], 'a', `class="admin-link" href="${r}admin"`)}</div></footer>
<div class="toast" id="toast" role="status" hidden></div></body></html>`;
}

const visible = (db) => ({ services: visibleServices(db), gallery: visibleGallery(db) });
export const listPages = (db) => ['/', '/catalog/', '/works/', '/about/', '/contacts/', '/studio/', ...visible(db).services.map((s) => `/catalog/${s.id}/`)];

/** HTML of a page, or null when there is no such page. `path` starts and ends with a slash. */
export function renderPage(path, db, { demo = false } = {}) {
  if (!listPages(db).includes(path)) return null;
  const data = visible(db);
  const r = '../'.repeat(path.split('/').length - 2) || './';
  const page = (title, body, description = DESCRIPTION, script) => frame(r, { path, title, body, description, demo, script });
  switch (path) {
    case '/': return page(['Car Studio՝ մեքենաների պատում և պաշտպանություն', 'Car Studio — оклейка и защита автомобилей', 'Car Studio: car wrapping and protection'], home(r, data));
    case '/catalog/': return page(['Ծառայություններ', 'Услуги', 'Services'], catalog(r, data), 'PPF, ամբողջական պատում, գույնի փոփոխություն, անփայլ, փայլուն և սատինե թաղանթներ, ապակիների մգեցում։');
    case '/works/': return page(T.works, worksPage(r, data), 'Car Studio-ի աշխատանքների պատկերասրահ՝ ըստ ծառայությունների։');
    case '/about/': return page(T.about, about(r), 'Ինչպես է աշխատում Car Studio-ն՝ նյութեր, մանրուքներ և անհատական մոտեցում։');
    case '/contacts/': return page(T.contacts, contacts(r, data, demo), 'Կապ Car Studio-ի հետ և խորհրդատվության հայտ։');
    case '/studio/': return page(['Virtual Car Wrap Studio', '', ''], studio(r, data, demo), 'Փորձեք թաղանթի գույնը ձեր մեքենայի լուսանկարի կամ պատրաստի մոդելի վրա։', 'studio.js');
    default: {
      const s = data.services.find((x) => path === `/catalog/${x.id}/`);
      return page(s.name, service(r, data, s), triple(s.description)[0]);
    }
  }
}

export const renderNotFound = () => frame('/', {
  path: '/404/', title: ['Էջը չի գտնվել', 'Страница не найдена', 'Page not found'], description: DESCRIPTION, demo: false,
  body: pageHead(['Էջը չի գտնվել', 'Страница не найдена', 'Page not found'], ['Ստուգեք հասցեն կամ վերադարձեք գլխավոր էջ։', 'Проверьте адрес или вернитесь на главную.', 'Check the address or go back to the home page.'])
    + `<section class="wrap flush">${S(T.home, 'a', 'class="button" href="/"')}</section>`,
});

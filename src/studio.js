// Contact details of the studio. An empty value is shown on the site as "to be added".
export const STUDIO = {
  phone: '', // for example '+374 00 000000'
  whatsapp: '', // digits only, with the country code
  instagram: '', // full link, https://...
  facebook: '', // full link, https://...
  address: null, // ['Armenian', 'Russian', 'English']
  hours: ['Ամեն օր՝ 11:00–17:00', 'Ежедневно, 11:00–17:00', 'Every day, 11:00–17:00'],
  // true while public/photos/ holds stock photos: the footer says they are not the studio's own work.
  stockPhotos: true,
  // OpenStreetMap view. Add &marker=LAT%2CLON to the end when the address is known.
  map: 'https://www.openstreetmap.org/export/embed.html?bbox=44.4300%2C40.1300%2C44.6000%2C40.2300&layer=mapnik',
};

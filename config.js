/* Everything the gym owner may want to change. Leave a value as '' and the site hides it. */
window.GYM = {
  whatsapp: '94756828882',          // number that receives sign-ups, no + or spaces
  phone: '075 682 8882',
  address: '167 Dehiwala Road, Boralesgamuwa',
  maps: 'https://maps.app.goo.gl/MJQDGBKi6RqLuJTt8',
  tiktok: 'https://www.tiktok.com/@fit_with_esh_fitnesszone',
  open: 5, close: 22, closedDay: 0, // 24-hour clock; closedDay 0 = Sunday
  memberSystem: '',                 // link to the existing member system
  coachPhoto: '',                   // e.g. 'assets/eshan.jpg' (portrait, 1000 x 1250 or larger)
  plans: [                          // set price to e.g. 'Rs. 5,000'
    { name: '1 month', price: '' },
    { name: '3 months', price: '' },
    { name: '12 months', price: '' }
  ],
  // Before and after photos. Get each member's written OK first. Example:
  // { before: 'assets/m1-before.jpg', after: 'assets/m1-after.jpg', caption: '99 kg to 88 kg in 11 weeks' }
  transformations: []
};

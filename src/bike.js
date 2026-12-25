// Велосипед с тележкой: цены, уровни, цвета. Общие правила браузера и сервера (без three).
// S.bk = { c — цвет, t — тележка 0…3, on — едет ли на нём }
export const BIKE = { price: 900, lvl: 3, speed: 1.75, paint: 60 };
export const BIKE_COLORS = { red: '#d4432f', blue: '#3f7fb5', green: '#4e9a5a', yellow: '#eeb02e', pink: '#e77fa0', black: '#3a3a44' };
export const CARTS = [null, { name: 'Маленькая тележка', add: 20, price: 700, lvl: 5 }, { name: 'Большая тележка', add: 45, price: 1800, lvl: 9 }, { name: 'Фургончик', add: 80, price: 4200, lvl: 14 }];
export const cartAdd = b => CARTS[b?.t]?.add || 0;

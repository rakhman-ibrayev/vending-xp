export const LANGUAGES = ['kk', 'ru'] as const

export type Language = (typeof LANGUAGES)[number]

/** Kazakh is the native language and the default for every new customer. */
export const DEFAULT_LANGUAGE: Language = 'kk'

export const LANGUAGE_LABELS: Record<Language, string> = {
  kk: 'ҚАЗ',
  ru: 'РУС'
}

const kk = {
  'home.title': 'Тауарды таңдаңыз',
  'home.empty': 'Қазір сатылымда тауар жоқ',

  'product.soldOut': 'Таусылды',
  'product.emptySlot': 'Бос',
  'product.unknown': 'Тауар',

  'sheet.pay': 'Төлеу',
  'sheet.back': 'Артқа',
  'sheet.payWith': 'Kaspi QR арқылы төлем',

  'pay.title': 'Kaspi QR арқылы төлеңіз',
  'pay.subtitle': 'Kaspi.kz қосымшасын ашып, QR-кодты сканерлеңіз',
  'pay.waiting': 'Төлемді күтудеміз',
  'pay.extend': 'Уақытты ұзарту',
  'pay.cancel': 'Бас тарту',
  'pay.cancelTitle': 'Бас тартасыз ба?',
  'pay.cancelMessage': 'Төлем әлі жасалмаған болса ғана бас тартыңыз.',
  'pay.cancelConfirm': 'Иә, бас тарту',
  'pay.cancelKeep': 'Жоқ',

  'vend.title': 'Тауар берілуде…',
  'vend.subtitle': 'Бірнеше секунд күте тұрыңыз',

  'success.title': 'Рақмет!',
  'success.pickup': 'Тауарды оң жақтағы PUSH есігінен алыңыз',
  'success.care': 'Өзіңізді күтіңіз',

  'error.title': 'Тауарды беру мүмкін болмады',
  'error.message':
    'Кешіріңіз! Ақшаны қайтару үшін қолдау қызметіне хабарласып, тапсырыс нөмірін айтыңыз.',
  'error.orderNumber': 'Тапсырыс нөмірі',
  'error.home': 'Басты бетке',

  'support.title': 'Қолдау қызметі',

  'help.title': 'Қалай сатып алуға болады?',
  'help.step1': 'Экраннан тауарды таңдаңыз',
  'help.step2': 'Kaspi.kz қосымшасында QR-кодты сканерлеп төлеңіз',
  'help.step3': 'Тауарды оң жақтағы PUSH есігінен алыңыз',
  'help.close': 'Түсінікті',

  'noInternet.title': 'Байланыс жоқ',
  'noInternet.message':
    'Аппарат уақытша жұмыс істемейді. Біраздан кейін қайталап көріңіз.'
}

export type TranslationKey = keyof typeof kk

const ru: Record<TranslationKey, string> = {
  'home.title': 'Выберите товар',
  'home.empty': 'Сейчас нет товаров в продаже',

  'product.soldOut': 'Нет в наличии',
  'product.emptySlot': 'Пусто',
  'product.unknown': 'Товар',

  'sheet.pay': 'Оплатить',
  'sheet.back': 'Назад',
  'sheet.payWith': 'Оплата через Kaspi QR',

  'pay.title': 'Оплатите через Kaspi QR',
  'pay.subtitle': 'Откройте приложение Kaspi.kz и отсканируйте QR-код',
  'pay.waiting': 'Ожидаем оплату',
  'pay.extend': 'Продлить время',
  'pay.cancel': 'Отменить',
  'pay.cancelTitle': 'Отменить заказ?',
  'pay.cancelMessage': 'Отменяйте, только если ещё не оплатили.',
  'pay.cancelConfirm': 'Да, отменить',
  'pay.cancelKeep': 'Нет',

  'vend.title': 'Выдаём товар…',
  'vend.subtitle': 'Подождите несколько секунд',

  'success.title': 'Спасибо!',
  'success.pickup': 'Заберите товар из лотка PUSH справа',
  'success.care': 'Берегите себя',

  'error.title': 'Не удалось выдать товар',
  'error.message':
    'Извините! Чтобы вернуть деньги, обратитесь в службу поддержки и назовите номер заказа.',
  'error.orderNumber': 'Номер заказа',
  'error.home': 'На главную',

  'support.title': 'Служба поддержки',

  'help.title': 'Как купить?',
  'help.step1': 'Выберите товар на экране',
  'help.step2': 'Оплатите, отсканировав QR-код в приложении Kaspi.kz',
  'help.step3': 'Заберите товар из лотка PUSH справа',
  'help.close': 'Понятно',

  'noInternet.title': 'Нет соединения',
  'noInternet.message':
    'Автомат временно не работает. Попробуйте немного позже.'
}

export const translations: Record<Language, Record<TranslationKey, string>> = {
  kk,
  ru
}

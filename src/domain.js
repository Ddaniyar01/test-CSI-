export const scenarios = {
  received: { label: 'Заявка получена', step: 0, title: 'Заявка зарегистрирована', description: 'Мы получили заявку и передали её специалисту. Следующий этап — подбор товаров.', action: 'Ничего делать не нужно', tone: 'blue' },
  matching: { label: 'Подбираем товары', step: 1, title: 'Подбираем товары', description: 'Специалист сверяет характеристики и уточняет цены у поставщиков.', action: 'Ожидайте результатов подбора', tone: 'blue' },
  partial: { label: 'Частично подобрано', step: 1, title: 'Подбираем товары', description: 'По 9 из 10 позиций предложение готово. По одной позиции уточняем наличие и цену.', action: 'Можно скачать частичный счёт', tone: 'amber' },
  ready: { label: 'Предложение готово', step: 3, title: 'Предложение и счёт готовы', description: 'Предложение по 9 позициям сформировано. Одна позиция исключена из счёта до завершения подбора.', action: 'Проверьте предложение и счёт', tone: 'green' }
};
export const steps = ['Получена', 'Подбор товаров', 'Предложение', 'Счёт'];
export const money = kopecks => kopecks == null ? '—' : new Intl.NumberFormat('ru-RU', {style:'currency', currency:'RUB', minimumFractionDigits:0, maximumFractionDigits:2}).format(kopecks / 100);
export function getItems(order, scenario) {
  if (scenario === 'received' || scenario === 'matching') {
    return order.items.map(item => ({...item, supplierName:null, supplierSku:null, unitPriceKopecks:null, lineTotalKopecks:null, shippingEta:null, status:'pending'}));
  }
  return order.items;
}
export function totals(items) {
  return { matched: items.filter(i => i.status === 'matched').length, total: items.reduce((sum, i) => sum + (i.status === 'matched' ? i.quantity * i.unitPriceKopecks : 0), 0) };
}

import order from './order.json' with { type: 'json' };
import { scenarios, steps, getItems, totals, money } from './domain.js';
import { icon } from './icons.js';

const app = document.querySelector('#app');
let scenario = 'partial';
let filter = 'all';
let view = 'orders';
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const invoiceLink = (compact = false) => `<a class="${compact ? 'button secondary' : 'button primary'}" href="./materials/invoice-demo.pdf" download="invoice-demo.pdf">${icon('download',18)} Скачать PDF</a>`;

function render() {
  const s = scenarios[scenario];
  const items = getItems(order, scenario);
  const {matched, total} = totals(items);
  const invoiceAvailable = scenario === 'partial' || scenario === 'ready';
  const visible = items.filter(i => filter === 'all' || i.status === filter);
  app.innerHTML = `
  <aside class="sidebar">
    <div class="brand"><span class="brand-mark">${icon('box',26)}</span><div><strong>Поставка</strong><small>Кабинет покупателя</small></div></div>
    <div class="nav-label">РАБОЧЕЕ ПРОСТРАНСТВО</div>
    <nav aria-label="Основная навигация">
      <button data-view="orders" class="nav-item ${view === 'orders' ? 'selected' : ''}" ${view === 'orders' ? 'aria-current="page"' : ''}>${icon('list')} Заявки <span class="nav-count">1</span></button>
      <button data-view="documents" class="nav-item ${view === 'documents' ? 'selected' : ''}" ${view === 'documents' ? 'aria-current="page"' : ''}>${icon('file')} Документы</button>
    </nav>
    <div class="sidebar-bottom"><span class="avatar">УП</span><div><strong>Учебный покупатель</strong><small>Организация</small></div></div>
  </aside>
  <div class="workspace">
    <header class="topbar"><div class="crumb">Кабинет покупателя <span>/</span> <b>${view === 'orders' ? 'Заявки' : 'Документы'}</b></div>
      <div class="demo-control"><label for="scenario">${icon('sliders',16)} Сценарий</label><select id="scenario" aria-label="Демонстрационный сценарий">${Object.entries(scenarios).map(([key, val]) => `<option value="${key}" ${key === scenario ? 'selected' : ''}>${val.label}</option>`).join('')}</select>${icon('chevron',16)}</div>
    </header>
    <main class="main">
      ${view === 'orders' ? `
      <div class="page-heading"><div><div class="eyebrow">ЗАЯВКА НА ТОВАРЫ</div><h1>Заявка №${esc(order.number)}</h1><p>Подбор и предложение по вашей заявке</p></div><span class="demo-tag">Учебный кабинет</span></div>
      <section class="card progress-card" aria-labelledby="progress-title">
        <div class="section-head"><div><div class="eyebrow">ХОД ОБРАБОТКИ</div><h2 id="progress-title">${s.title}</h2></div><span class="pill ${s.tone}"><i></i>${s.label}</span></div>
        <ol class="steps">${steps.map((name, i) => `<li class="${i < s.step ? 'done' : i === s.step ? 'current' : 'future'}" ${i === s.step ? 'aria-current="step"' : ''}><span class="step-icon">${i < s.step ? icon('check',16) : i + 1}</span><span>${name}</span></li>`).join('')}</ol>
        <div class="notice ${s.tone}">${icon('info',20)}<div><strong>${s.action}</strong><p>${s.description}</p></div></div>
      </section>
      <div class="content-grid">
        <section class="card items-card" aria-labelledby="items-title">
          <div class="items-heading"><div><div class="eyebrow">СОСТАВ ЗАЯВКИ</div><h2 id="items-title">Товарные позиции <span class="count">${items.length}</span></h2></div></div>
          <div class="tabs" aria-label="Фильтр позиций">${[['all','Все',items.length],['matched','Подобраны',matched],['pending','Ожидают',items.length-matched]].map(([key,label,count]) => `<button data-filter="${key}" aria-pressed="${filter === key}" class="${filter === key ? 'active' : ''}">${label} <span>${count}</span></button>`).join('')}</div>
          <div class="table-head"><span>Позиция / предложение</span><span>Кол-во</span><span>Цена</span><span>Сумма</span></div>
          <div class="item-list">${visible.length ? visible.map(item => `
            <article class="item-row">
              <div class="item-description"><div class="item-number">ПОЗИЦИЯ ${String(item.id).padStart(2,'0')}</div><h3>${esc(item.clientName)}</h3>
              ${item.status === 'matched' ? `<div class="supplier"><span>Предложение поставщика</span><p>${esc(item.supplierName)}</p></div><div class="eta">${icon('clock',14)} ${esc(item.shippingEta)}</div>` : `<div class="pending-label">${icon('clock',15)} Ожидает подбора</div><p class="pending-text">Цена и срок появятся после подбора.</p>`}</div>
              <div class="metric qty"><span>Количество</span><b>${item.quantity} ${esc(item.unit)}</b></div>
              <div class="metric price"><span>Цена</span><b>${money(item.unitPriceKopecks)}</b></div>
              <div class="metric sum"><span>Сумма</span><b>${money(item.lineTotalKopecks)}</b></div>
            </article>`).join('') : '<div class="empty">В этой категории пока нет позиций.</div>'}</div>
        </section>
        <aside class="details">
          <section class="card summary"><div class="card-icon">${icon('wallet',22)}</div><div class="eyebrow">СТОИМОСТЬ</div><h2>Итог по заявке</h2>
            <div class="amount">${matched ? money(total) : '—'}</div><div class="amount-caption">По ${matched} из ${items.length} позиций</div>
            <div class="progress-track" role="progressbar" aria-label="Подобрано позиций" aria-valuenow="${matched}" aria-valuemin="0" aria-valuemax="${items.length}"><div style="width:${matched/items.length*100}%"></div></div>
            <p class="summary-note">Стоимость неподобранных позиций не включена. Итог может измениться.</p>
            <div class="divider"></div><div class="invoice-title">${icon('file',18)} <strong>Счёт</strong></div>
            ${invoiceAvailable ? `<p class="muted">${esc(order.invoice.number)} · ${scenario === 'partial' ? 'Частичный' : 'Готов'}</p>${invoiceLink()}` : '<p class="muted">Будет доступен после формирования предложения.</p>'}
            <div class="payment"><span>Статус оплаты</span><b>Не оплачено</b></div>
          </section>
          <section class="card payer"><div class="card-icon light">${icon('building',21)}</div><div class="eyebrow">РЕКВИЗИТЫ</div><h2>Плательщик</h2>
            <strong>${esc(order.payer.name)}</strong><dl><div><dt>ИНН</dt><dd>${esc(order.payer.inn)}</dd></div><div><dt>КПП</dt><dd>${esc(order.payer.kpp)}</dd></div><div><dt>Адрес</dt><dd>${esc(order.payer.address)}</dd></div><div><dt>Почта</dt><dd>${esc(order.payer.email)}</dd></div></dl>
          </section>
        </aside>
      </div>` : `
      <div class="page-heading"><div><div class="eyebrow">КАБИНЕТ ПОКУПАТЕЛЯ</div><h1>Документы</h1><p>Документы по вашим заявкам</p></div></div>
      <section class="card documents"><div class="card-icon">${icon('file',22)}</div><h2>Счета</h2>
      ${invoiceAvailable ? `<div class="document-row"><div><strong>${esc(order.invoice.number)}</strong><p class="muted">Заявка №${esc(order.number)} · 9 позиций · ${money(total)}</p></div>${invoiceLink(true)}</div>` : '<p class="muted">Счёт появится после формирования предложения.</p>'}</section>`}
      <footer>Учебный прототип · Данные и счёт не предназначены для оплаты</footer>
    </main>
  </div>`;
  document.querySelector('#scenario').value = scenario;
}
app.addEventListener('change', event => {
  if (event.target.id === 'scenario' && Object.hasOwn(scenarios, event.target.value)) {
    scenario = event.target.value; filter = 'all'; render(); document.querySelector('#scenario').focus();
  }
});
app.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.view) { view = button.dataset.view; render(); document.querySelector(`[data-view="${view}"]`).focus(); window.scrollTo(0,0); }
  if (button.dataset.filter) { filter = button.dataset.filter; render(); document.querySelector(`[data-filter="${filter}"]`).focus(); }
});
render();

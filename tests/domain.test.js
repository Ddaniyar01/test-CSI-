import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {scenarios, getItems, totals, money} from '../src/domain.js';
const order = JSON.parse(readFileSync(new URL('../src/order.json',import.meta.url)));
test('учебные позиции и суммы согласованы', () => {
  assert.equal(order.items.length,10);
  assert.equal(new Set(order.items.map(i=>i.id)).size,10);
  for (const i of order.items.filter(i=>i.status==='matched')) assert.equal(i.quantity*i.unitPriceKopecks,i.lineTotalKopecks);
  assert.deepEqual(totals(order.items),{matched:9,total:13178600});
  assert.equal(totals(order.items).total,order.totalKopecks);
});
test('неподобранная позиция не имеет цены', () => {
  const pending=order.items.find(i=>i.status==='pending');
  for (const key of ['supplierName','unitPriceKopecks','lineTotalKopecks','shippingEta']) assert.equal(pending[key],null);
  assert.equal(money(null),'—');
});
test('сценарии не меняют исходные данные', () => {
  const original=JSON.stringify(order);
  for (const key of ['received','matching']) assert.deepEqual(totals(getItems(order,key)),{matched:0,total:0});
  for (const key of ['partial','ready']) assert.equal(totals(getItems(order,key)).total,13178600);
  assert.equal(JSON.stringify(order),original);
  assert.deepEqual(Object.keys(scenarios),['received','matching','partial','ready']);
});
test('PDF доступен в исходниках', () => {
  const bytes=readFileSync(new URL('../public/materials/invoice-demo.pdf',import.meta.url));
  assert.equal(bytes.subarray(0,5).toString(),'%PDF-');
});

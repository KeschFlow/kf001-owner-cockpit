import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSlimUi } from './helpers/slim-ui.mjs';

const eur = new Intl.NumberFormat('de-DE', {style: 'currency', currency: 'EUR'});

test('a numeric zero from the Fallradar backend is shown as zero, not unknown', async () => {
  const ui = await loadSlimUi({status: {realizedRevenueEur: 0, openAmountEur: 0}});
  assert.equal(ui.get('slimRevenue').textContent, eur.format(0));
  assert.equal(ui.get('slimOpenRevenue').textContent, eur.format(0));
});

test('missing, null and non-numeric metrics stay unknown', async () => {
  for (const value of [undefined, null, '', '0', false, Infinity, NaN]) {
    const ui = await loadSlimUi({status: {realizedRevenueEur: value, openAmountEur: value}});
    assert.equal(ui.get('slimRevenue').textContent, 'UNGEPRÜFT');
    assert.equal(ui.get('slimOpenRevenue').textContent, 'UNGEPRÜFT');
  }
});

test('failed HTTP and network calls do not show unsupported amounts', async () => {
  for (const failure of [{statusHttp: 503}, {statusNetworkError: true}]) {
    const ui = await loadSlimUi(failure);
    assert.equal(ui.get('slimRevenue').textContent, 'UNGEPRÜFT');
    assert.equal(ui.get('slimOpenRevenue').textContent, 'UNGEPRÜFT');
  }
});

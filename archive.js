'use strict';

function normalize(value) {
  return String(value).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function matches(record, filters) {
  const needle = normalize(filters.query).split(' ').filter(Boolean);
  const text = normalize(record.search);
  return (!filters.issuer || record.issuer === filters.issuer) &&
    (!filters.type || record.type === filters.type) &&
    needle.every(term => text.includes(term));
}

function mountArchive(root) {
  const controls = root.querySelector('.controls');
  if (!controls) return;
  const query = root.querySelector('#query');
  const issuer = root.querySelector('#issuer');
  const type = root.querySelector('#type');
  const clear = root.querySelector('#clear');
  const results = root.querySelector('#results');
  const empty = root.querySelector('#empty');
  const records = Array.from(root.querySelectorAll('.record'));
  function apply() {
    const filters = { query: query.value, issuer: issuer.value, type: type.value };
    let count = 0;
    for (const row of records) {
      const visible = matches(row.dataset, filters);
      row.hidden = !visible;
      if (visible) count++;
    }
    results.textContent = count + ' of ' + records.length + ' records';
    empty.hidden = count !== 0;
  }
  controls.hidden = false;
  controls.addEventListener('submit', event => { event.preventDefault(); apply(); });
  query.addEventListener('input', apply);
  issuer.addEventListener('change', apply);
  type.addEventListener('change', apply);
  clear.addEventListener('click', () => { query.value = issuer.value = type.value = ''; apply(); query.focus(); });
  for (const link of root.querySelectorAll('[data-show-issuer]')) {
    link.addEventListener('click', () => { query.value = type.value = ''; issuer.value = link.dataset.showIssuer; apply(); });
  }
  apply();
}
if (typeof document !== 'undefined') mountArchive(document);
if (typeof module !== 'undefined') module.exports = { normalize, matches, mountArchive };

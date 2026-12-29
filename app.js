(() => {
  'use strict';

  const { periods, launch, outsourcing, response, funnel, staffing } = window.NovaSkillData;
  const { staffingPlan, shiftScenario } = window.NovaSkillCalculations;
  const number = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });
  const rounded = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });
  const byId = id => document.getElementById(id);
  const write = (id, value) => { byId(id).textContent = value; };

  const first = periods[0];
  const latest = periods.at(-1);
  write('hero-growth', rounded.format(latest.warm / first.warm) + '×');
  write('hero-evening', launch.eveningShare + '%');
  write('hero-median', response.median);
  write('launch-evening', launch.eveningShare + '%');
  write('launch-window', launch.evening);
  write('launch-average', launch.average);
  write('launch-peak', launch.peak);
  write('launch-hot', launch.hotPeak);
  write('launch-days', launch.peakDays + ' дня');
  byId('evening-fill').style.width = launch.eveningShare + '%';

  write('speed-median', response.median);
  write('speed-15', response.within15 + '%');
  write('speed-3h', response.within3h + '%');
  write('automation-share', response.automationFirst + '%');
  write('team-size', outsourcing.headcount + ' / ' + number.format(outsourcing.averageShift));
  write('team-calls', outsourcing.calls);
  write('team-messages', outsourcing.messages);
  write('team-phone', outsourcing.phoneMinutes + ' мин');
  write('team-active', number.format(outsourcing.activeHours) + ' ч');

  const chart = byId('period-chart');
  const tickStep = 50;
  const highest = Math.max(...periods.flatMap(period => [period.warm, period.hot]));
  const ceiling = Math.ceil((highest + 10) / tickStep) * tickStep;
  const tickValues = Array.from({ length: ceiling / tickStep + 1 }, (_, index) => index * tickStep);
  const tickMarkup = tickValues.map(value =>
    `<div class="chart-tick" style="--at:${value / ceiling * 100}%"><span>${value}</span></div>`
  ).join('');
  const columnMarkup = periods.map(({ id, name, warm, hot }) => `
    <div class="chart-month" data-month="${id}">
      <div class="chart-bars">
        <i style="--bar-height:${warm / ceiling * 100}%"><b>${warm}</b></i>
        <i style="--bar-height:${hot / ceiling * 100}%"><b>${hot}</b></i>
      </div>
      <span class="chart-month-label">${name}</span>
    </div>`
  ).join('');
  chart.innerHTML = `<div class="chart-scale" aria-hidden="true">${tickMarkup}</div><div class="chart-columns" aria-hidden="true">${columnMarkup}</div>`;
  const chartDescription = periods.map(({ name, warm, hot }) => `${name}: ${warm} тёплых, ${hot} горячих`).join('. ');

  function renderPeriod(id) {
    const period = periods.find(item => item.id === id);
    write('period-warm', period.warm);
    write('period-hot', period.hot);
    write('period-ratio', rounded.format(period.warm / period.hot) + ' : 1');
    for (const column of chart.querySelectorAll('[data-month]')) {
      column.classList.toggle('is-current', column.dataset.month === id);
    }
    chart.setAttribute('aria-label', `Обращения в день. ${chartDescription}. Выбран ${period.name.toLowerCase()}.`);
  }

  byId('period-switch').addEventListener('change', event => renderPeriod(event.target.value));
  renderPeriod(document.querySelector('input[name="period"]:checked').value);

  const funnelSteps = [...byId('funnel-steps').children];
  function renderFunnel(kind) {
    write('funnel-base', kind === 'warm' ? 'Из 100 тёплых контактов' : 'Из 100 горячих заявок');
    funnel[kind].forEach((value, index) => {
      const step = funnelSteps[index];
      step.querySelector('.funnel-track span').style.setProperty('--value', value + '%');
      step.querySelector('strong').textContent = value + '%';
    });
  }

  byId('funnel-switch').addEventListener('change', event => renderFunnel(event.target.value));
  renderFunnel(document.querySelector('input[name="funnel"]:checked').value);

  const plan = staffingPlan(staffing);
  const { dailyHours, productiveHours, operatingDays, shiftsPerWeek, reserve, scenario } = staffing;
  write('base-shift', plan.perShift);
  write('base-six', plan.bases[0]);
  write('base-five', plan.bases[1]);
  write('base-reserve', plan.withReserve);
  write('formula-shift', `⌈${dailyHours} ÷ ${productiveHours}⌉`);
  const weeklyFormula = shifts => `⌈${dailyHours} × ${operatingDays} ÷ (${productiveHours} × ${shifts})⌉`;
  write('formula-six', weeklyFormula(shiftsPerWeek[0]));
  write('formula-five', weeklyFormula(shiftsPerWeek[1]));
  write('formula-reserve', `${plan.scheduledBases[1]} + ${reserve}`);
  write('scenario-thresholds', `До ${plan.perShift - 1} — дефицит · ${plan.perShift} — баланс · от ${plan.perShift + 1} — резерв.`);

  const range = byId('shift-range');
  const minus = byId('shift-minus');
  const plus = byId('shift-plus');
  const status = byId('shift-status');
  const statusText = { shortfall: 'Дефицит', balance: 'Баланс', reserve: 'Резерв' };
  range.min = scenario.min;
  range.max = scenario.max;
  range.value = scenario.initial;
  write('range-min', scenario.min);
  write('range-max', scenario.max);

  function renderShift() {
    const managers = range.valueAsNumber;
    const shift = shiftScenario(managers, staffing);
    const difference = shift.difference < 0 ? 'не хватает' : 'запас';
    const label = statusText[shift.status];
    minus.disabled = managers === scenario.min;
    plus.disabled = managers === scenario.max;
    status.dataset.status = shift.status;
    status.textContent = label;
    write('shift-count', managers);
    write('shift-load', number.format(shift.load) + ' ч');
    write('shift-difference', `${managers} в смене · ${label.toLowerCase()}. Доступно ${shift.capacity} ч, ${difference} ${Math.abs(shift.difference)} ч.`);
  }

  range.addEventListener('input', renderShift);
  minus.addEventListener('click', () => {
    range.stepDown();
    renderShift();
  });
  plus.addEventListener('click', () => {
    range.stepUp();
    renderShift();
  });
  renderShift();

  const details = byId('recommendation-details');
  const recommendationButton = byId('show-recommendation');
  details.addEventListener('toggle', () => recommendationButton.setAttribute('aria-expanded', details.open));
  recommendationButton.addEventListener('click', () => {
    details.open = true;
    recommendationButton.setAttribute('aria-expanded', 'true');
    const heading = byId('recommendation-title');
    heading.focus({ preventScroll: true });
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    byId('recommendation').scrollIntoView({ behavior, block: 'start' });
  });
})();

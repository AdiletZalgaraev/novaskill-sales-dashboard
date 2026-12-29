(function () {
  'use strict';

  function staffingPlan({ dailyHours, productiveHours, operatingDays, shiftsPerWeek, reserve }) {
    const perShift = Math.ceil(dailyHours / productiveHours);
    const bases = shiftsPerWeek.map(shifts => Math.ceil(dailyHours * operatingDays / (productiveHours * shifts)));
    const weeklyShifts = perShift * operatingDays;
    const scheduledBases = shiftsPerWeek.map(shifts => Math.ceil(weeklyShifts / shifts));
    const fiveDayBase = scheduledBases[shiftsPerWeek.indexOf(5)];

    return { perShift, bases, weeklyShifts, scheduledBases, withReserve: fiveDayBase + reserve };
  }

  function shiftScenario(managers, staffing) {
    if (!Number.isInteger(managers) || managers < 1) throw new RangeError('Число менеджеров должно быть целым и положительным.');

    const { dailyHours, productiveHours } = staffing;
    const minimum = Math.ceil(dailyHours / productiveHours);
    const capacity = managers * productiveHours;
    const status = managers < minimum ? 'shortfall' : managers === minimum ? 'balance' : 'reserve';

    return { load: dailyHours / managers, capacity, difference: capacity - dailyHours, status };
  }

  const calculations = { staffingPlan, shiftScenario };
  if (typeof module === 'object') module.exports = calculations;
  else window.NovaSkillCalculations = calculations;
}());

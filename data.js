(function () {
  'use strict';

  const data = {
    periods: [
      { id: 'jun', name: 'Июнь', warm: 92, hot: 9 },
      { id: 'jul', name: 'Июль', warm: 127, hot: 14 },
      { id: 'aug', name: 'Август', warm: 176, hot: 18 },
    ],
    launch: { average: 420, peak: 690, hotPeak: 86, eveningShare: 64, evening: '18:30–22:30', peakDays: 2 },
    outsourcing: { headcount: 12, averageShift: 9.2, calls: 96, messages: 118, phoneMinutes: 128, activeHours: 6.2 },
    response: { median: '8 ч 40 мин', within15: 6, within3h: 34, automationFirst: 65 },
    funnel: {
      warm: [64, 18, 7],
      hot: [82, 61, 43],
    },
    staffing: {
      dailyHours: 48,
      productiveHours: 7,
      operatingDays: 7,
      shiftsPerWeek: [6, 5],
      reserve: 2,
      scenario: { min: 4, max: 12, initial: 7 },
    },
  };

  if (typeof module === 'object') module.exports = data;
  else window.NovaSkillData = data;
}());

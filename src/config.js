'use strict';

function readConfig() {
  const scriptEl = typeof _calcWidgetScript !== 'undefined' ? _calcWidgetScript : document.currentScript;
  const globalConfig = window.CalcWidgetConfig || {};

  const dataTarget = scriptEl ? scriptEl.getAttribute('data-target') : null;
  const dataPrimaryColor = scriptEl ? scriptEl.getAttribute('data-primary-color') : null;
  const dataMode = scriptEl ? scriptEl.getAttribute('data-mode') : null;

  return {
    target: globalConfig.target || dataTarget || null,
    primaryColor: globalConfig.primaryColor || dataPrimaryColor || null,
    mode: globalConfig.mode || dataMode || (dataTarget ? 'inline' : 'floating')
  };
}

module.exports = { readConfig };

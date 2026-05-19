'use strict';

const fs = require('fs');
const path = require('path');

const SRC_DIR = path.join(__dirname, 'src');
const OUT_FILE = path.join(__dirname, 'calc-widget.js');

const MODULE_ORDER = [
  'calculator',
  'config',
  'color-detector',
  'style-injector',
  'clipboard',
  'dom-builder',
  'floating-mode',
  'keyboard-handler',
  'init'
];

function minify(code) {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '')
    .replace(/^\s+/gm, '')
    .replace(/\n{2,}/g, '\n')
    .trim();
}

function build() {
  const modules = {};

  // Read and parse each module
  MODULE_ORDER.forEach(name => {
    const filepath = path.join(SRC_DIR, name + '.js');
    let source = fs.readFileSync(filepath, 'utf8');

    // Remove 'use strict'
    source = source.replace(/^'use strict';\s*\n?/, '');

    // Extract exports: module.exports = { X, Y }
    const exportMatch = source.match(/module\.exports\s*=\s*\{([^}]+)\}/);
    let exportNames = [];
    if (exportMatch) {
      exportNames = exportMatch[1].split(',').map(s => s.trim()).filter(Boolean);
      source = source.replace(/module\.exports\s*=\s*\{[^}]+\};?\s*\n?/, '');
    }

    // Replace require('./name') with module variable name
    source = source.replace(/require\('\.\/([^']+)'\)/g, (match, modPath) => {
      return '_' + modPath.replace(/-/g, '_');
    });

    modules[name] = { source, exportNames };
  });

  // Generate output
  const lines = [];
  lines.push('(function() {');
  lines.push("'use strict';");

  // Declare module export variables
  MODULE_ORDER.forEach(name => {
    const varName = '_' + name.replace(/-/g, '_');
    lines.push('var ' + varName + ';');
  });

  // Emit each module, wrapping to assign to its variable
  MODULE_ORDER.forEach(name => {
    const mod = modules[name];
    const varName = '_' + name.replace(/-/g, '_');
    lines.push('');
    lines.push('// === ' + name + '.js ===');
    lines.push(varName + ' = (function() {');
    lines.push(mod.source);
    if (mod.exportNames.length > 0) {
      lines.push('return { ' + mod.exportNames.join(', ') + ' };');
    }
    lines.push('})();');
  });

  // Save currentScript reference immediately (before DOMContentLoaded)
  lines.push('');
  lines.push('var _calcWidgetScript = document.currentScript;');
  lines.push('');

  // Call init when DOM is ready
  lines.push('if (document.readyState === "loading") {');
  lines.push('  document.addEventListener("DOMContentLoaded", _init.init);');
  lines.push('} else {');
  lines.push('  _init.init();');
  lines.push('}');
  lines.push('})();');

  const output = lines.join('\n');
  fs.writeFileSync(OUT_FILE, output, 'utf8');
  console.log('Built: ' + OUT_FILE + ' (' + (output.length / 1024).toFixed(1) + ' KB)');

  const minified = minify(output);
  const minFile = path.join(__dirname, 'calc-widget.min.js');
  fs.writeFileSync(minFile, minified, 'utf8');
  console.log('Built: ' + minFile + ' (' + (minified.length / 1024).toFixed(1) + ' KB)');
}

build();

// Server component. Emits a blocking inline script that applies the stored
// theme/reading vars before first paint to prevent a theme flash. Mirrors
// PrefsProvider's apply-effect.

import { DEFAULT_PREFS, STORAGE_KEY } from './constants';

// Font id -> CSS var; inlined so the script needs no module imports.
const FONT_VARS: Record<string, string> = {
  serif: 'var(--serif)',
  sans: 'var(--sans)',
  mono: 'var(--mono)',
};

// Self-invoking, fully try/catch-wrapped — constants injected via stringify.
const code = `(function(){try{
var d=${JSON.stringify(DEFAULT_PREFS)};
var fv=${JSON.stringify(FONT_VARS)};
var p=d;
try{var raw=localStorage.getItem(${JSON.stringify(STORAGE_KEY)});if(raw){p=Object.assign({},d,JSON.parse(raw));}}catch(e){p=d;}
var r=document.documentElement;
r.setAttribute('data-theme',p.theme);
r.style.setProperty('--r-size',p.size+'px');
r.style.setProperty('--r-line',String(p.line));
r.style.setProperty('--r-width',p.width+'px');
r.style.setProperty('--r-body',fv[p.font]||fv[d.font]);
}catch(e){}})();`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}

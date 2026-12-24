import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const css=readFileSync(new URL('../public/style.css',import.meta.url),'utf8');
const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');

test('desktop chart shell does not depend on dvh for its total height',()=>{
 assert.ok(css.includes('html:has(>body:not(.mobile-workspace)>#view-chart){height:100%}'));
 const fix=css.indexOf('body:not(.mobile-workspace):has(>#view-chart){height:100%}');
 assert.ok(fix>css.indexOf('height:100dvh;display:flex;flex-direction:column'));
 assert.match(html,/id="view-chart"/);
});

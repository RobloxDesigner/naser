import {readFileSync as read,writeFileSync as save} from 'node:fs';
import {options} from './model.mjs';
const asset=ext=>read('assets/market.'+ext,'utf8');
const html=asset('html'),css=asset('css'),js=asset('js');
const files={'/marketplace':['text/html; charset=utf-8',html],'/marketplace/':['text/html; charset=utf-8',html],'/marketplace/market.js':['text/javascript; charset=utf-8',js],'/marketplace/market.css':['text/css; charset=utf-8',css]};
files['/marketplace/removal']=['text/html; charset=utf-8',read('assets/removal.html','utf8')];
files['/marketplace/removal.js']=['text/javascript; charset=utf-8',read('assets/removal.js','utf8')];
save('pages.mjs','export const files='+JSON.stringify(files)+';\n');
save('NASER-Market-Preview.html',html.replace('<html lang="en">','<html lang="en" data-local="preview">').replace('<link rel="stylesheet" href="/marketplace/market.css">','<style>'+css+'</style>').replace('<script type="module" src="/marketplace/market.js"></script>',()=>'<script>window.demo='+JSON.stringify({options,trial:true})+';'+js+'</script>').replaceAll('href="/','href="https://naser.trade/'));

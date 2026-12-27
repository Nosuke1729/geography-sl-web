'use strict';
const normalize=value=>value.normalize('NFKC').toLocaleLowerCase('ja').trim();
const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const menu=document.querySelector('.menu-button');
const navigation=document.getElementById('navigation');
menu.addEventListener('click',()=>{
 const expanded=menu.getAttribute('aria-expanded')!=='true';
 menu.setAttribute('aria-expanded',String(expanded));
 document.body.classList.toggle('menu-open',expanded);
});
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'){
  menu.setAttribute('aria-expanded','false');
  document.body.classList.remove('menu-open');
 }
});
navigation.addEventListener('click',event=>{
 if(event.target.closest('a')){
  menu.setAttribute('aria-expanded','false');
  document.body.classList.remove('menu-open');
 }
});
const params=new URLSearchParams(location.search);
const query=params.get('q')||'';
const search=document.getElementById('site-search');
search.value=query;
const results=document.getElementById('search-results');
if(results){
 const words=normalize(query).split(/\s+/).filter(Boolean);
 const status=document.getElementById('search-status');
 if(!words.length){
  status.textContent='調べたい用語やテーマを入力してください。';
  search.focus();
 }else{
  const matches=(window.GEOGRAPHY_ARTICLES||[]).map(article=>{
   const all=normalize([article.title,article.english,article.summary,...article.terms,article.text].join(' '));
   const title=normalize(article.title+' '+article.terms.join(' '));
   return {article,match:words.every(word=>all.includes(word)),score:words.reduce((total,word)=>total+(title.includes(word)?10:0),0)};
  }).filter(result=>result.match).sort((a,b)=>b.score-a.score);
  status.textContent=`「${query}」の検索結果 ${matches.length}件`;
  results.innerHTML=matches.length?matches.map(({article})=>`<a href="articles/${article.slug}.html"><span class="eyebrow">${escape(article.group)}</span><h2>${escape(article.title)}</h2><p>${escape(article.summary)}</p><span class="muted">${escape(article.terms.slice(0,4).join(' ・ '))}</span></a>`).join(''):'<p>該当する記事がありません。短い用語や英語表記でも検索できます。</p><a href="glossary.html">用語索引を見る</a>';
 }
}
const filter=document.getElementById('term-filter');
if(filter){
 const sections=[...document.querySelectorAll('[data-terms]')];
 const apply=()=>{
  const word=normalize(filter.value);let count=0;
  for(const section of sections){
   const match=section.dataset.terms.includes(word)||normalize(section.querySelector('h2').textContent).includes(word);
   section.hidden=!match;if(match)count++;
  }
  document.getElementById('term-count').textContent=`${count}項目`;
 };
 filter.addEventListener('input',apply);apply();
}
function revealSource(){
 const id=decodeURIComponent(location.hash.slice(1));
 const target=document.getElementById(id);
 if(target?.tagName==='DETAILS')target.open=true;
}
window.addEventListener('hashchange',revealSource);revealSource();
const tocLinks=[...document.querySelectorAll('.page-toc a[href^="#section-"]')];
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(entry.isIntersecting){
    for(const link of tocLinks)link.classList.toggle('current',link.hash==='#'+entry.target.id);
   }
  }
 },{rootMargin:'-80px 0px -65% 0px'});
 document.querySelectorAll('.article-body h2').forEach(heading=>observer.observe(heading));
}

const mediaDialog=document.querySelector('.media-dialog');
if(mediaDialog&&typeof mediaDialog.showModal==='function'){
 const expandedImage=mediaDialog.querySelector('.media-viewport img');
 const viewport=mediaDialog.querySelector('.media-viewport');
 const caption=mediaDialog.querySelector('.media-dialog-caption');
 const zoom=mediaDialog.querySelector('.media-zoom');
 document.querySelectorAll('.media-open').forEach(link=>{
  link.addEventListener('click',event=>{
   event.preventDefault();
   const thumbnail=link.querySelector('img');
   expandedImage.src=link.href;
   expandedImage.alt=thumbnail.alt;
   caption.innerHTML=link.closest('figure').querySelector('figcaption').innerHTML;
   viewport.classList.remove('original-size');
   zoom.textContent='原寸表示';
   zoom.setAttribute('aria-pressed','false');
   mediaDialog.showModal();
   viewport.scrollTo(0,0);
  });
 });
 zoom.addEventListener('click',()=>{
  const original=zoom.getAttribute('aria-pressed')!=='true';
  zoom.setAttribute('aria-pressed',String(original));
  zoom.textContent=original?'全体表示':'原寸表示';
  viewport.classList.toggle('original-size',original);
 });
 mediaDialog.addEventListener('close',()=>{
  expandedImage.removeAttribute('src');
  caption.replaceChildren();
 });
}
const sourceSearch=document.querySelector('#find-source');
if(sourceSearch){
 const rows=[...document.querySelectorAll('.source-list details')];
 const normalize=text=>text.normalize('NFKC').toLowerCase();
 function filterSources(){
  const terms=normalize(sourceSearch.value).trim().split(/\s+/);
  for(const row of rows)row.hidden=!terms.every(t=>normalize(row.textContent).includes(t));
  document.querySelector('#matches').textContent=rows.filter(r=>!r.hidden).length+'件 / 全'+rows.length+'件';
 }
 sourceSearch.addEventListener('input',filterSources);
 window.addEventListener('hashchange',()=>{
  const row=document.getElementById(location.hash.slice(1));
  if(row?.hidden){sourceSearch.value='';filterSources();row.scrollIntoView()}
 });
}

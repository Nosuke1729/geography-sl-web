(()=>{
 const folder=document.querySelector('#source-folder'), info=document.querySelector('#folder-info');
 const local=document.body.hasAttribute('data-offline');
 const slots=[...document.querySelectorAll('.original')];
 const urls=new Map();
 const pick=document.createElement('button');
 pick.type='button';pick.textContent='「淡水資料」フォルダを選択';
 pick.style.cssText='background:#125b60;color:white;border:0;border-radius:6px;padding:10px 16px;cursor:pointer;font:inherit';
 pick.onclick=()=>folder.click();
 if(local)info.textContent='資料を開くと、この端末の写真や文書を表示します。';
 else info.after(pick);
 function get(path){
  if(local)return path;
  const val=urls.get(path);
  if(!val)return '';
  if(typeof val==='string')return val;
  const url=URL.createObjectURL(val); urls.set(path,url);return url;
 }
 function render(slot){
  slot.replaceChildren();
  if(!slot.parentElement.open)return;
  slot.style.cssText='padding:14px;line-height:1.8;font-size:.9rem';
  const name=slot.dataset.file, image=/\.jpe?g$/i.test(name), office=/\.(pptx|docx)$/i.test(name);
  const raw=get('原本/'+name), preview=office?get('閲覧用/'+name.slice(0,4)+'.pdf'):raw;
  if(!raw&&!preview){
   const button=pick.cloneNode(true);button.onclick=pick.onclick;
   slot.append(button,document.createElement('br'),'端末内の資料を表示します。ファイルは送信されません。');return;
  }
  const link=(url,label,download)=>{
   const a=document.createElement('a');a.href=url;a.textContent=label;a.target='_blank';a.rel='noopener';
   if(download)a.download=name;
   slot.append(a,document.createTextNode('　'));return a;
  };
  if(raw&&office)link(raw,name.endsWith('pptx')?'PowerPoint 原本（.pptx）':'Word 原本（.docx）',!local);
  if(!preview)return;
  link(preview,image?'画像を原寸で開く':'PDFを別タブで開く');
  const view=document.createElement(image?'img':'iframe');
  view.style.cssText='display:block;width:100%;margin-top:10px;border:0;height:'+(image?'auto':'min(72vh,760px)');
  view.title=name+' のプレビュー';
  if(image){view.alt=view.title;view.style.cursor='zoom-in';view.onclick=()=>window.open(preview,'_blank','noopener')}
  view.src=preview;slot.append(view);
 }
 folder.onchange=()=>{
  for(const u of urls.values())if(typeof u==='string')URL.revokeObjectURL(u);
  urls.clear();
  for(const f of folder.files){
   const path=f.webkitRelativePath.split('/').slice(-2).map(x=>x.normalize('NFC')).join('/');
   if(/^(原本|閲覧用)\/S\d{3}\.(pdf|jpe?g|docx|pptx)$/i.test(path))urls.set(path,f);
  }
  const n=slots.filter(s=>urls.has('原本/'+s.dataset.file)).length;
  info.textContent=n?n+'件の原本を読み込みました。このページを離れると選択は解除されます。':'「原本」と「閲覧用」が入った「淡水資料」を選択してください。';
  slots.forEach(render);
 };
 for(const s of slots){s.parentElement.addEventListener('toggle',()=>render(s));render(s)}
})();

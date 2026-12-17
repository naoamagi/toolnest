(() => {
  const $ = id => document.getElementById(id);
  const state = { images: [], titles: [], titleRows: [], previewIndex: 0, matchedTitles: [] };
  const canvas = $('preview-canvas'), ctx = canvas.getContext('2d');
  const MAX_IMAGES = 100;
  const imageInput = $('image-files'), titleInput = $('title-file');

  function setStatus(id, text, bad=false) {
    $(id).textContent = text;
    $(id).style.color = bad ? '#ff9b9b' : '';
  }
  function baseName(name) { return name.replace(/\.[^.]+$/, '').toLowerCase(); }
  function cleanFileName(name) {
    return (name || 'thumbnail').replace(/[<>:"/\\|?*\x00-\x1F]/g,'-').replace(/\s+/g,'-').slice(0,90);
  }
  function escapeText(text) { return String(text ?? '').trim(); }

  function parseCSV(text) {
    const rows=[]; let row=[], cell='', quoted=false;
    for(let i=0;i<text.length;i++){
      const ch=text[i], next=text[i+1];
      if(ch === '"' && quoted && next === '"'){cell+='"';i++;}
      else if(ch === '"'){quoted=!quoted;}
      else if(ch === ',' && !quoted){row.push(cell);cell='';}
      else if((ch === '\n' || ch === '\r') && !quoted){
        if(ch === '\r' && next === '\n') i++;
        row.push(cell); if(row.some(v=>v.trim()!=='')) rows.push(row);
        row=[];cell='';
      } else cell+=ch;
    }
    row.push(cell); if(row.some(v=>v.trim()!=='')) rows.push(row);
    if(!rows.length) return [];
    // Support semicolon-separated CSV commonly exported with German regional settings.
    const delimiter = (rows[0].join(',').match(/;/g)||[]).length > (rows[0].join(',').match(/,/g)||[]).length ? ';' : ',';
    if(delimiter === ';') return text.split(/\r?\n/).filter(Boolean).map(line=>line.split(';').map(v=>v.replace(/^"|"$/g,'').replace(/""/g,'"')));
    return rows;
  }
  function rowsToRecords(rows) {
    if(!rows.length) return [];
    const headers=rows[0].map(v=>String(v||'').trim().toLowerCase());
    const titleIndex=headers.indexOf('title') >= 0 ? headers.indexOf('title') : headers.indexOf('titel') >= 0 ? headers.indexOf('titel') : 0;
    const filenameIndex=headers.indexOf('filename') >= 0 ? headers.indexOf('filename') : headers.indexOf('dateiname') >= 0 ? headers.indexOf('dateiname') : -1;
    const hasHeader=headers.some(v=>['title','titel','filename','dateiname'].includes(v));
    const data=hasHeader?rows.slice(1):rows;
    return data.map(r=>({title:escapeText(r[titleIndex]),filename:filenameIndex>=0?escapeText(r[filenameIndex]):''})).filter(r=>r.title || r.filename);
  }
  async function loadTitleFile(file) {
    try {
      let records=[];
      const ext=file.name.split('.').pop().toLowerCase();
      if(ext==='xlsx' || ext==='xls'){
        if(!window.XLSX) throw new Error('Excel-Unterstützung konnte nicht geladen werden. Bitte CSV verwenden oder die Seite neu laden.');
        const workbook=XLSX.read(await file.arrayBuffer(),{type:'array'});
        const sheet=workbook.Sheets[workbook.SheetNames[0]];
        records=rowsToRecords(XLSX.utils.sheet_to_json(sheet,{header:1,defval:''}));
      } else {
        const text=await file.text();
        records=rowsToRecords(parseCSV(text));
      }
      if(!records.length) throw new Error('Keine Titel gefunden. Prüfe, ob die Datei eine Spalte „title“ oder eine erste Spalte mit Titeln enthält.');
      state.titleRows=records;
      state.titles=records.map(r=>r.title);
      $('title-count').textContent=`${records.length} Titel`;
      setStatus('title-status',`${file.name} · ${records.length} Titel importiert`);
      $('title-preview').innerHTML='';
      records.slice(0,5).forEach((r,i)=>{
        const div=document.createElement('div');
        div.textContent=`${i+1}. ${r.filename ? r.filename+' → ' : ''}${r.title || '(kein Titel)'}`;
        $('title-preview').appendChild(div);
      });
      if(records.length>5){
        const div=document.createElement('div');div.textContent=`… und ${records.length-5} weitere`; $('title-preview').appendChild(div);
      }
      updatePreview();
    } catch(err) { setStatus('title-status',err.message,true); }
  }
  function getTitleFor(image,index) {
    if(!state.titleRows.length) return '';
    const named=state.titleRows.find(r=>r.filename && baseName(r.filename)===baseName(image.file.name));
    if(named) return named.title;
    const hasFilename=state.titleRows.some(r=>r.filename);
    if(hasFilename) return '';
    return state.titleRows[index]?.title || '';
  }
  function getNumber(index) {
    if($('numbering').value!=='on') return '';
    const start=Math.max(0,Number($('number-start').value)||0);
    const digits=Number($('number-digits').value)||1;
    const prefix=$('number-prefix').value;
    return `${prefix}${String(start+index).padStart(digits,'0')}`;
  }
  function drawCover(img) {
    const W=canvas.width,H=canvas.height;
    ctx.fillStyle='#101827';ctx.fillRect(0,0,W,H);
    const ratio=img.width/img.height, target=W/H;
    if($('fit-image').checked){
      let w=W,h=H;
      if(ratio>target){h=W/ratio;}else{w=H*ratio;}
      ctx.drawImage(img,(W-w)/2,(H-h)/2,w,h);
    }else{
      let sx=0,sy=0,sw=img.width,sh=img.height;
      if(ratio>target){sw=img.height*target;sx=(img.width-sw)/2;}else{sh=img.width/target;sy=(img.height-sh)/2;}
      ctx.drawImage(img,sx,sy,sw,sh,0,0,W,H);
    }
    const title=getTitleFor(state.images[state.previewIndex],state.previewIndex);
    const number=getNumber(state.previewIndex);
    const full=[number,title].filter(Boolean).join(' ');
    if(full){
      const size=Number($('font-size').value);
      ctx.font=`800 ${size}px "${$('font-family').value}"`;
      ctx.textAlign='center';ctx.textBaseline='middle';
      const maxWidth=W-110;
      let lines=wrapText(full,maxWidth);
      const lineHeight=size*1.12;
      const total=lineHeight*lines.length;
      let y=$('title-position').value==='top'?90+total/2:$('title-position').value==='center'?H/2:H-75-total/2;
      // soft dark backing improves legibility across different source images
      ctx.fillStyle='rgba(0,0,0,.32)';
      const widest=Math.min(maxWidth,Math.max(...lines.map(line=>ctx.measureText(line).width))+52);
      const padTop=y-total/2-15;
      ctx.fillRect((W-widest)/2,padTop,widest,total+30);
      ctx.lineJoin='round';ctx.lineWidth=Math.max(5,size*.11);
      ctx.strokeStyle=$('outline-color').value;ctx.fillStyle=$('text-color').value;
      lines.forEach((line,i)=>{const yy=y-total/2+lineHeight*(i+.5);ctx.strokeText(line,W/2,yy,maxWidth);ctx.fillText(line,W/2,yy,maxWidth);});
    }
  }
  function wrapText(text,maxWidth){
    const words=text.split(/\s+/);const lines=[];let line='';
    for(const word of words){const test=line?line+' '+word:word;if(ctx.measureText(test).width>maxWidth&&line){lines.push(line);line=word;}else line=test;}
    if(line)lines.push(line);return lines.slice(0,3);
  }
  function updatePreview(){
    const total=state.images.length, index=state.previewIndex;
    $('preview-index').textContent=total?`${index+1} / ${total}`:'0 / 0';
    $('prev-image').disabled=!total||index===0;$('next-image').disabled=!total||index>=total-1;
    $('export-button').disabled=!total;
    if(!total){ctx.fillStyle='#101827';ctx.fillRect(0,0,canvas.width,canvas.height);$('preview-caption').textContent='Lade ein Bild hoch, um die Vorschau zu sehen.';return;}
    const item=state.images[index];
    drawCover(item.image);
    $('preview-caption').textContent=`${item.file.name} · Titel: ${getTitleFor(item,index)||'—'} · ${getNumber(index)||'ohne Nummer'}`;
  }
  imageInput.addEventListener('change',async()=>{
    const files=[...imageInput.files].filter(f=>/^image\/(jpeg|png|webp)$/.test(f.type));
    if(files.length>MAX_IMAGES){setStatus('image-status',`Maximal ${MAX_IMAGES} Bilder. Es wurden nur die ersten ${MAX_IMAGES} geladen.`,true);}
    const chosen=files.slice(0,MAX_IMAGES);
    state.images.forEach(x=>URL.revokeObjectURL(x.url));
    state.images=[];
    for(const file of chosen){
      try{
        const url=URL.createObjectURL(file);
        const image=await new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=url;});
        state.images.push({file,url,image});
      }catch(e){}
    }
    state.previewIndex=0;
    setStatus('image-status',`${state.images.length} von maximal ${MAX_IMAGES} Bildern geladen.`);
    updatePreview();
  });
  titleInput.addEventListener('change',()=>{if(titleInput.files[0])loadTitleFile(titleInput.files[0]);});
  ['title-position','font-family','font-size','text-color','outline-color','numbering','number-start','number-digits','number-prefix','fit-image'].forEach(id=>{
    $(id).addEventListener('input',()=>{$('font-size-value').textContent=`${$('font-size').value} px`;updatePreview();});
    $(id).addEventListener('change',updatePreview);
  });
  $('prev-image').addEventListener('click',()=>{state.previewIndex=Math.max(0,state.previewIndex-1);updatePreview();});
  $('next-image').addEventListener('click',()=>{state.previewIndex=Math.min(state.images.length-1,state.previewIndex+1);updatePreview();});
  $('download-template').addEventListener('click',e=>{
    e.preventDefault();
    const csv='filename,title\\nvideo-01.jpg,"Mein erster großer Erfolg!"\\nvideo-02.jpg,"Das hätte ich nie erwartet"\\nvideo-03.jpg,"100 Folgen später"\\n';
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='letsgettool-titelliste-beispiel.csv';a.click();URL.revokeObjectURL(a.href);
  });
  $('export-button').addEventListener('click',async()=>{
    if(!state.images.length)return;
    if(!window.JSZip){setStatus('export-status','ZIP-Bibliothek konnte nicht geladen werden. Bitte Seite neu laden.',true);return;}
    const button=$('export-button');button.disabled=true;
    const zip=new JSZip();const folder=zip.folder('letsgettool-thumbnails');
    const used=new Set();
    try{
      for(let i=0;i<state.images.length;i++){
        state.previewIndex=i;
        drawCover(state.images[i].image);
        const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
        if(!blob)throw new Error('Ein Bild konnte nicht exportiert werden.');
        const title=getTitleFor(state.images[i],i);
        const numbered=getNumber(i);
        const stem=cleanFileName(numbered || title || `thumbnail-${String(i+1).padStart(3,'0')}`);
        let filename=`${String(i+1).padStart(3,'0')}-${stem}.png`;
        let suffix=1;while(used.has(filename)){filename=`${String(i+1).padStart(3,'0')}-${stem}-${suffix++}.png`;}
        used.add(filename);folder.file(filename,blob);
        $('progress-bar').style.width=`${((i+1)/state.images.length)*100}%`;
        setStatus('export-status',`Erstelle Thumbnail ${i+1} von ${state.images.length} …`);
        if(i%4===0)await new Promise(r=>setTimeout(r,0));
      }
      const zipBlob=await zip.generateAsync({type:'blob',compression:'DEFLATE',compressionOptions:{level:4}});
      const url=URL.createObjectURL(zipBlob);const a=document.createElement('a');a.href=url;a.download='letsgettool-youtube-thumbnails.zip';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
      setStatus('export-status',`${state.images.length} Thumbnails fertig. ZIP wurde erstellt.`);
    }catch(err){setStatus('export-status',err.message,true);}
    finally{button.disabled=false;updatePreview();}
  });
  $('year').textContent=new Date().getFullYear();
  updatePreview();
})();
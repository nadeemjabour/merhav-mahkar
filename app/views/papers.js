function openWorkspaceChapter(researchId, chapterId) {
  const chapter = S.chapters.find(c => String(c.id) === chapterId && String(c.paperId) === researchId);
  if (!chapter || !S.papers.some(p => p.id === chapter.paperId)) return;
  workspaceChapterId = String(chapter.id);
  openPaperTab(chapter.paperId,'chapters');
  edit('chapters', chapter.id);
}

function openPaperTab(researchId, section) {
  if (!S.papers.some(p => p.id === researchId)) return;
  openPaper(researchId);
  const timeline = section === 'gantt' || section === 'tasks/timeline';
  tab = timeline ? 'tasks' : section;
  if (timeline) {
    taskViewState(researchId).mode = 'timeline';
    history.replaceState(null, '', '#paper/' + researchId + '/tasks/timeline');
  }
  renderBody();
}


function styleWorkspaceEditor(chapterId, initialPaperId) {
  const form = $('#editor');
  const content = form?.elements?.content;
  if (!content?.closest) return;
  const chapter = S.chapters.find(c=>c.id===chapterId);
  const owner = chapter?.paperId || initialPaperId || paperId;
  const research = S.papers.find(p=>p.id===owner);
  const outline = S.chapters.filter(c=>c.paperId===owner).sort((a,b)=>(a.order||0)-(b.order||0));
  const sources = chapterEvidence(owner, chapterId);
  const files = S.files.filter(f=>!f.sensitive && (chapterId ? f.chapterId===chapterId : owner && f.paperId===owner));
  const field = content.closest('label');
  const layout = document.createElement('div');
  layout.className = 'workspace-editor-layout';
  layout.innerHTML = `<details class="workspace-editor-outline" open><summary>${uiText("מבנה כתב היד")}</summary><ul class="workspace-list">${outline.map(c=>`<li ${c.id===chapterId?'aria-current="true"':''}><span>${esc(c.title)}</span></li>`).join('')}</ul></details>
    <div class="workspace-editor-desk"><div class="workspace-editor-paper"><span>${esc(research?.title || '')}</span><h3>${esc(chapter?.title || uiText('פרק חדש'))}</h3></div></div>
    <section class="workspace-editor-context" aria-labelledby="studio-evidence-heading"><h3 id="studio-evidence-heading">${workspaceIcon('sources')} ${uiText("חומרי המחקר")}</h3><h4>${uiText("מקורות")}</h4>${sources.length ? sources.map(source=>sourcePick(source)).join('') : ("<p class=\"muted\">" + uiText("טרם שויכו מקורות.") + "</p>")}<h4>${uiText("קבצים מקושרים")}</h4>${workspaceFileList(files)}</section>`;
  form.classList.add('workspace-editor');
  form.dataset.chapterId = chapterId ?? '';
  form.dataset.paperId = owner || '';
  const evidenceButton = document.createElement('button');
  evidenceButton.type = 'button';
  evidenceButton.className = 'studio-evidence-toggle';
  evidenceButton.dataset.evidenceOpen = '';
  evidenceButton.setAttribute('aria-haspopup', 'dialog');
  evidenceButton.setAttribute('aria-controls', 'aurora-evidence');
  evidenceButton.innerHTML = workspaceIcon('sources') + ' חומרי המחקר';
  form.querySelector('.modalfoot').append(evidenceButton);
  form.querySelector('.formgrid').before(layout);
  const desk = layout.querySelector('.workspace-editor-paper');
  desk.append(field);
  layout.before(form.querySelector('.modalfoot'));
  const heading = desk.querySelector('h3');
  heading.tabIndex = -1;
  heading.focus({preventScroll:true});
  $('#modal').scrollTop = 0;
}

function paper() {
  const p = S.papers.find(p => p.id===paperId);
  const tabs = {overview:'סקירה כללית',chapters:'פרקים וכתיבה',tasks:'משימות',notes:'תיעוד והחלטות',files:'קבצים',submissions:'הגשות ושופטים'};
  const chapterList = S.chapters.filter(c=>c.paperId===p.id).sort((a,b)=>(a.order||0)-(b.order||0));
  const sources = S.sources.filter(s=>s.paperId===p.id || s.paperIds?.includes(p.id));
  const linkedFiles = S.files.filter(f=>f.paperId===p.id && !f.sensitive).sort((a,b)=>
    Number(b.id===p.workingFileId) - Number(a.id===p.workingFileId) || String(b.date||'').localeCompare(String(a.date||''))
  );
  const current = chapterList.find(c => String(c.id) === workspaceChapterId) || chapterList.find(c=>c.status!=='הושלם') || chapterList[0];
  return `<section class="workspace-project-hero">
    <div class="workspace-project-path">${action(uiText('המחקרים שלי'),"go('papers')",'workspace-back')} <span aria-hidden="true">‹</span> <span>${esc(uiText(tabs[tab]))}</span></div>
    <div class="workspace-project-heading"><h2>${esc(p.title)}</h2><div class="row">${badge(p.work)}<span class="tag">${esc(displayChoice(p.status,statuses))}</span>${late(p)}</div></div>
    <div class="workspace-project-actions row">${action(uiText('עריכת מחקר'),`edit('papers','${p.id}')`)}${action(uiText('סיום מפגש ושמירת Word'),`endSession('${p.id}')`)}${current ? `<button type="button" class="primary" data-paper="${esc(p.id)}" data-chapter="${esc(current.id)}" onclick="openWorkspaceChapter(this.dataset.paper,this.dataset.chapter)">${workspaceIcon('writing')} ${uiText("המשך כתיבה בטיוטה")}</button>` : ''}</div>
    ${tab==='overview' ? `<dl class="workspace-project-meta">${[['צוות המחקר',p.partners],['יעד פרסום',p.journal],['מועד יעד',p.due && date(p.due)]].filter(([,value])=>value).map(([label,value])=>`<div><dt>${uiText(label)}</dt><dd dir="auto">${esc(value)}</dd></div>`).join('')}</dl>` : ''}
  </section>
  <nav class="tabs workspace-project-tabs" aria-label="${uiText("אזורי המחקר")}">${Object.entries(tabs).map(([key,label])=>`<button type="button" data-paper-tab="${key}" class="${tab===key?'active':''}" ${tab===key?'aria-current="page"':''} onclick="switchPaperTab(this)">${uiText(label)}</button>`).join('')}</nav>
  <div class="aurora-tab-content">${tab==='overview' ? `<div class="row workspace-stages">${statuses.map(s=>`<span class="stage ${s===p.status?'current':''}">${s}</span>`).join('')}</div>
  <div class="workspace-project-grid">
    <div>
      <section class="panel"><h3>${workspaceIcon('papers')} ${uiText("פרקי כתב היד")}</h3>
        ${chapterList.length ? `<ul class="workspace-list">${chapterList.slice(0,8).map(c=>`<li><button type="button" class="workspace-back" data-paper="${esc(p.id)}" data-chapter="${esc(c.id)}" onclick="openWorkspaceChapter(this.dataset.paper,this.dataset.chapter)">${esc(c.title)}</button><small>${esc(displayChoice(c.status,work,'טיוטה'))}</small></li>`).join('')}</ul>` : ("<p class=\"muted\">" + uiText("טרם נוספו פרקים.") + "</p>")}
        ${action(uiText('כל הפרקים'), "tab='chapters';renderBody()")}
      </section>
      <section class="panel workspace-research-summary">${[['תקציר',p.abstract],['מטרה',p.goal],['שאלות המחקר',p.questions],['שיטה',p.method],['תרומה צפויה',p.contribution],['מה הושלם',p.done],['מה חסר',p.missing],['שאלות פתוחות והחלטות',p.decisions]].map(([label,value])=>`<h3>${uiText(label)}</h3><p class="content">${esc(value||uiText('לא הוזן'))}</p>`).join('')}</section>
    </div>
    <div>
      <section class="panel"><h3>${workspaceIcon('tasks')} ${uiText("הצעד הבא")}</h3><p>${esc(next(p,uiText('טרם הוגדרה משימה הבאה')))}</p>
        <h3>${uiText("דרישות כתב העת")}</h3><p>${esc(p.requirements||uiText('לא הוזן'))}</p><p class="muted">${uiText("אפשר להגדיר גופן, גודל, ריווח ושוליים בעריכת המחקר, בהתאם לדרישות כתב העת.")}</p></section>
      <section class="panel"><h3>${workspaceIcon('files')} ${uiText("קבצים מקושרים")}</h3>${workspaceFileList(linkedFiles.slice(0,4))}</section>
      <section class="panel"><h3>${workspaceIcon('sources')} ${uiText("מקורות מקושרים")}</h3>${sources.length ? `<ul class="workspace-list">${sources.slice(0,4).map(s=>`<li><span dir="auto">${esc(s.title)}</span><small>${esc(s.year||'')}</small></li>`).join('')}</ul>` : ("<p class=\"muted\">" + uiText("טרם שויכו מקורות.") + "</p>")}</section>
    </div>
  </div>` : tab==='chapters'?chapters():tab==='tasks'?tasks(p.id):tab==='gantt'?ganttView.render(ganttWorkspaceData(p.id)):tab==='files'?files(paperId):records(tab)}</div>`;
}
function chapters(){let all=S.chapters.filter(c=>c.paperId===paperId).sort((a,b)=>a.order-b.order),list=all.filter(c=>!c.parentId||!all.some(p=>p.id===c.parentId));return `<section class="chapters-heading"><div><span class="eyebrow">${uiText("מרחב הכתיבה")}</span><h2>${uiText("פרקי המחקר")}</h2><p>${uiText("מהרעיון הראשון ועד להצעה המלאה. כל פרק הוא קובץ עבודה שאפשר לערוך ולייצא.")}</p></div>${action(uiText('＋ פרק חדש'),"edit('chapters')",'primary')}</section><div class="chapter-downloads">${action(uiText('הורדת המחקר כ־Markdown ↓'),"exportWriting('md')")}${action(uiText('הורדת המחקר כ־Word ↓'),"exportWriting('docx')")}<span class="muted">${uiText("כל ייצוא נשמר גם בתיקיית המחקר כגרסה חדשה.")}</span></div><div class="chapter-grid">${list.map((c,i)=>{let preview=(c.content||chapterDescendants(c.id,all).find(x=>x.content?.trim())?.content||'').replace(/[#*|]/g,'').replace(/\s+/g,' ').trim(),stage=c.status==='הושלם'?'הושלם':preview?'טיוטה':'טרם התחיל';return `<article class="chapter-card"><div class="chapter-topline"><span class="chapter-number">${uiText("פרק")} ${String(i+1).padStart(2,'0')}</span>${c.parentId?("<span class=\"chapter-sub\">" + uiText("תת־פרק") + "</span>"):''}</div><h3 title="${esc(c.title)}">${esc(c.title)}</h3><p class="chapter-preview">${esc(preview?preview.slice(0,150)+(preview.length>150?'…':''):'הפרק מוכן לרעיונות, לתובנות ולטיוטה הראשונה שלך.…')}</p><div class="chapter-status"><span class="tag ${stage==='הושלם'?'green':stage==='טיוטה'?'orange':'gray'}">${stage}</span>${c.status!==stage&&c.status!=='טרם התחיל'?badge(c.status):''}</div>${chapterChildren(c,all)}${chapterAttachments(c)}<button type="button" class="chapter-upload" onclick="uploadToChapter('${c.id}')">${uiText("＋ העלאת קובץ לפרק")}</button><div class="chapter-actions">${action(uiText('פתיחת הפרק ←'),`edit('chapters','${c.id}')`,'primary')}<div class="chapter-exports">${action('MD ↓',`exportWriting('md','${c.id}')`)}${action('Word ↓',`exportWriting('docx','${c.id}')`)}</div></div></article>`}).join('')}</div>${list.length?'':empty(uiText('עדיין אין פרקים במחקר הזה. אפשר להוסיף פרק חדש או להתחיל ממבנה הפרקים שלהלן.'))+action(uiText('הוספת תשעת פרקי המחקר'),'addChapterStructure()')}`}
let exportInProgress=false;
async function exportWriting(format,chapterId=''){if(exportInProgress){toast(uiText('ייצוא קודם עדיין מתבצע'));return}exportInProgress=true;try{toast(uiText('מכין ושומר את הקובץ…'));let result=await api('/api/export-writing',{paperId,chapterId,format});S=result.state;renderBody();let a=document.createElement('a');a.href='/api/file/'+result.file.id;a.download=result.file.name;document.body.append(a);a.click();a.remove();toast('הקובץ נוצר ונשמר: '+result.file.name)}catch(e){toast('הייצוא נכשל: '+e.message+' התוכן נשמר ללא שינוי.',true)}finally{exportInProgress=false}}
async function addChapterStructure(){if(S.chapters.some(c=>c.paperId===paperId)){toast(uiText('כבר קיימים פרקים במחקר'));return}let at=now();for(let [i,title]of ['תקציר','מבוא','סקירה ספרותית','מתודולוגיה','ממצאים','דיון','סיכום','מקורות','נספחים'].entries())S.chapters.push({id:uid(),paperId,title,order:i+1,status:'טרם התחיל',content:'',updated:at});try{await persist();renderBody();toast(uiText('נוספו תשעה פרקים ריקים לעריכה'))}catch{}}

async function endSession(id){try{toast(uiText('מפיק ושומר קובצי Word…'));let b=await api('/api/session',{paperId:id});S=b.state;render();toast('נוצרו ונשמרו '+b.outputs.length+' קובצי Word. הם זמינים בלשונית הקבצים.')}catch(e){toast('הפקת Word נכשלה: '+e.message+' התוכן השמור נשמר.',true)}}

schemas.papers.push(['font','גופן Word (ריק לברירת מחדל)'],['fontSize','גודל טקסט Word (8–36)','number'],['lineSpacing','ריווח שורות (1–3)','number'],['marginCm','שוליים בסנטימטרים (1–5)','number']);

function addBlankArticleChapters(pid){if(S.chapters.some(c=>c.paperId===pid))return;for(let [i,title]of ['תקציר','מבוא','סקירה ספרותית','מתודולוגיה','ממצאים','דיון','סיכום','מקורות','נספחים'].entries())S.chapters.push({id:uid(),paperId:pid,title,parentId:'',standardSection:i+1,order:i+1,content:'',status:'טרם התחיל',updated:now()})}
function chapterDescendants(id,all){let included=new Set([id]),changed=true;while(changed){changed=false;for(let c of all)if(included.has(c.parentId)&&!included.has(c.id)){included.add(c.id);changed=true}}return all.filter(c=>c.id!==id&&included.has(c.id))}
function chapterChildren(c,all){let nested=chapterDescendants(c.id,all);if(!nested.length)return '';return '<details class="chapter-children"><summary>'+nested.length+(" " + uiText("תתי־פרקים שמורים") + "</summary><div>")+nested.map(child=>'<div class="chapter-child"><span>'+esc(child.title)+'</span>'+action(uiText('פתיחה'),"edit('chapters','"+child.id+"')")+'</div>').join('')+'</div></details>'}

function chapterAttachments(c){let files=S.files.filter(f=>f.chapterId===c.id||f.id===c.fileId);return files.length?("<div class=\"chapter-attachments\"><b>" + uiText("קבצים בפרק ("))+files.length+')</b>'+files.map(f=>'<a href="/api/file/'+f.id+'">'+esc(f.name)+'</a>').join('')+'</div>':''}
function uploadToChapter(id){let c=S.chapters.find(c=>c.id===id);if(!c)return;uploadFile();let form=$('#fileform');form.elements.paperId.value=c.paperId;form.elements.paperId.onchange();form.elements.chapterId.value=c.id;form.elements.category.value='טיוטות ופרקים';let hint=document.createElement('p');hint.className='chapter-upload-hint';hint.textContent='הקובץ ישויך למאמר '+pname(c.paperId)+' ולפרק '+c.title;form.prepend(hint)}

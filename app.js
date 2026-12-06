(() => {
  const STORAGE_KEY = 'daybook.entries.v1';
  const LANGUAGE_KEY = 'daybook.language.v1';
  const THEME_KEY = 'daybook.theme.v1';
  const ALLOWED_EMAIL = 'ptp2709@gmail.com';
  const appConfig = window.DAYBOOK_CONFIG || {};
  const cloudConfigured = !!(appConfig.supabaseUrl && appConfig.supabaseAnonKey);
  const cloudClient = cloudConfigured && window.supabase?.createClient ? window.supabase.createClient(appConfig.supabaseUrl, appConfig.supabaseAnonKey) : null;
  const $ = (s) => document.querySelector(s);
  const editor = $('#editor');
  const title = $('#entry-title');
  const workspace = $('#workspace');
  const copy = {
    en: {diary:'Daybook',newEntry:'New entry', yourSpace:'YOUR SPACE', all:'All entries', favorites:'Favorites', drafts:'Drafts', tags:'TAGS', exportDiary:'Export diary', importBackup:'Import backup', savedPrivate:'Public reading · private writing', search:'Search entries', journal:'THE JOURNAL', newest:'Newest first', oldest:'Oldest first', noEntries:'No entries yet', entriesAppear:'Entries will appear here.', firstEntry:'Write the first entry', ready:'Ready', saved:'Saved', saving:'Saving…', unsaved:'Unsaved', untitled:'Untitled entry', startWriting:'Choose an entry to read.', paragraph:'Paragraph', heading:'Heading', subheading:'Subheading', quote:'Quote', addTags:'Add tags', autosaved:'Autosaved', readOnly:'Read only', onlyYou:'Only the owner can publish entries', entries:'Entries', duplicate:'Duplicate entry', delete:'Delete entry', bgm:'BGM', audioUrl:'Paste an audio file URL', audioHint:'MP3, WAV or OGG link', themeSage:'Sage', themeSand:'Sand', themeRose:'Rose', themeSky:'Sky', enterUrl:'Enter a link URL', enterImage:'Enter an image URL', enterTag:'Tag name', chooseExport:'Choose an entry to export', exported:'Entry exported', backupExported:'Diary backup exported', backupImported:'Backup imported', badBackup:'Could not read this backup file', deleted:'Entry deleted', duplicated:'Entry duplicated', invalidAudio:'Use a direct HTTPS link to an audio file', favoriteAdd:'Add to favorites', favoriteRemove:'Remove from favorites', word:'word', words:'words', minRead:'min read', promptButton:'Writing prompt', promptInserted:'Prompt added', focus:'Focus mode', signOut:'Sign out', authTitle:'Sign in to Daybook', authDescription:'Sign in to comment. Only the owner can publish entries.', emailLabel:'Email address', sendLink:'Email me a sign-in link', linkSent:'Check your email for a sign-in link.', cloudSaved:'Synced', cloudError:'Could not sync entry', comments:'Comments', signInComment:'Sign in to leave a comment.', commentName:'Display name', commentBody:'Write a comment…', commentSubmit:'Post comment', commentLimit:'Up to 1,000 characters', noComments:'No comments yet.', commentError:'Could not post comment.', reader:'Reader', signedIn:'Signed in', browse:'Browse entries' },
    vi: {diary:'Daybook',newEntry:'Bài viết mới', yourSpace:'KHÔNG GIAN CỦA BẠN', all:'Tất cả bài viết', favorites:'Yêu thích', drafts:'Bản nháp', tags:'THẺ',exportDiary:'Xuất nhật ký',importBackup:'Nhập bản sao lưu',savedPrivate:'Đọc công khai · viết riêng tư',search:'Tìm bài viết',journal:'NHẬT KÝ',newest:'Mới nhất',oldest:'Cũ nhất',noEntries:'Chưa có bài viết',entriesAppear:'Bài viết sẽ xuất hiện ở đây.',firstEntry:'Viết bài đầu tiên',ready:'Sẵn sàng',saved:'Đã lưu',saving:'Đang lưu…',unsaved:'Chưa lưu',untitled:'Bài viết chưa có tiêu đề',startWriting:'Chọn bài viết để đọc.',paragraph:'Đoạn văn',heading:'Tiêu đề',subheading:'Tiêu đề phụ',quote:'Trích dẫn',addTags:'Thêm thẻ',autosaved:'Đã tự động lưu',readOnly:'Chỉ đọc',onlyYou:'Chỉ chủ nhật ký được đăng bài',entries:'Bài viết',duplicate:'Nhân bản bài viết',delete:'Xóa bài viết',bgm:'Nhạc nền',audioUrl:'Dán URL tệp âm thanh',audioHint:'Liên kết MP3, WAV hoặc OGG',themeSage:'Xanh lá',themeSand:'Màu cát',themeRose:'Hồng',themeSky:'Xanh trời',enterUrl:'Nhập URL liên kết',enterImage:'Nhập URL hình ảnh',enterTag:'Tên thẻ',chooseExport:'Chọn bài viết để xuất',exported:'Đã xuất bài viết',backupExported:'Đã xuất bản sao lưu',backupImported:'Đã nhập bản sao lưu',badBackup:'Không thể đọc tệp sao lưu',deleted:'Đã xóa bài viết',duplicated:'Đã nhân bản bài viết',invalidAudio:'Hãy dùng liên kết HTTPS trực tiếp đến tệp âm thanh',favoriteAdd:'Thêm vào yêu thích',favoriteRemove:'Bỏ khỏi yêu thích',word:'từ',words:'từ',minRead:'phút đọc',promptButton:'Gợi ý viết',promptInserted:'Đã thêm gợi ý',focus:'Chế độ tập trung',signOut:'Đăng xuất',authTitle:'Đăng nhập Daybook',authDescription:'Đăng nhập để bình luận. Chỉ chủ nhật ký được đăng bài.',emailLabel:'Địa chỉ email',sendLink:'Gửi liên kết đăng nhập',linkSent:'Hãy kiểm tra email để nhận liên kết đăng nhập.',cloudSaved:'Đã đồng bộ',cloudError:'Không thể đồng bộ bài viết',comments:'Bình luận',signInComment:'Đăng nhập để bình luận.',commentName:'Tên hiển thị',commentBody:'Viết bình luận…',commentSubmit:'Gửi bình luận',commentLimit:'Tối đa 1.000 ký tự',noComments:'Chưa có bình luận.',commentError:'Không thể gửi bình luận.',reader:'Độc giả',signedIn:'Đã đăng nhập',browse:'Xem bài viết'}
  };
  let language = localStorage.getItem(LANGUAGE_KEY) === 'vi' ? 'vi' : 'en';
  let theme = ['sage','sand','rose','sky'].includes(localStorage.getItem(THEME_KEY)) ? localStorage.getItem(THEME_KEY) : 'sage';
  const t = (key) => copy[language][key] || copy.en[key] || key;
  let entries = cloudConfigured ? [] : readEntries();
  let currentId = null;
  let authSession = null;
  let isOwner = false;
  let realtimeChannel = null;
  let focusMode = false;
  let activeView = 'all';
  let activeTag = '';
  let sortNewest = true;
  let timer;
  let toastTimer;

  function canWrite() { return !cloudConfigured || isOwner; }

  function readEntries() { try { const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); return Array.isArray(value) ? value : []; } catch { return []; } }
  function validAudioUrl(value) { try { return new URL(value).protocol === 'https:'; } catch { return false; } }
  function setTextNode(el, value) { if (!el) return; const node = [...el.childNodes].find((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim()); if (node) node.textContent = ` ${value} `; }
  function applyLanguage() {
    document.documentElement.lang=language;
    $('#language-picker').value = language;
    setTextNode($('.new-entry'), t('newEntry'));
    setTextNode($('.nav-label'), t('yourSpace'));
    setTextNode($('[data-view="all"]'), t('all')); setTextNode($('[data-view="favorites"]'), t('favorites')); setTextNode($('[data-view="drafts"]'), t('drafts'));
    setTextNode($('.tags-label'), t('tags')); setTextNode($('#export-all'), t('exportDiary')); setTextNode($('#import-trigger'), t('importBackup'));
    $('.privacy-note span:last-child').textContent = t('savedPrivate'); $('#search').placeholder = t('search'); $('#search').setAttribute('aria-label', t('search'));
    $('#list-eyebrow').textContent = activeView === 'all' ? t('journal') : t('yourSpace');
    const viewName = activeTag ? `# ${activeTag}` : activeView === 'favorites' ? t('favorites') : activeView === 'drafts' ? t('drafts') : t('all');
    $('#list-title').textContent = viewName; $('#breadcrumb').innerHTML = `${t('diary')} <span>/</span> ${escapeHtml(currentId ? (title.value || t('untitled')) : viewName)}`;
    $('#sort-button').innerHTML = `${sortNewest ? t('newest') : t('oldest')} <span>⌄</span>`;
    $('#empty-list strong').textContent = t('noEntries'); $('#empty-list>span:nth-of-type(2)').textContent = t('entriesAppear'); $('#empty-create').innerHTML = `${t('firstEntry')} <span>→</span>`;
    $('#save-status').textContent = t('ready'); title.placeholder = t('untitled'); editor.dataset.placeholder = t('startWriting');
    const options = $('#block-format').options; options[0].textContent=t('paragraph'); options[1].textContent=t('heading'); options[2].textContent=t('subheading'); options[3].textContent=t('quote');
    $('#tag-input').placeholder=t('addTags'); $('#bgm-label').textContent=t('bgm'); $('#bgm-url').placeholder=t('audioUrl'); $('#bgm-hint').textContent=t('audioHint');
    $('.editor-footer .footer-hint span:first-child').textContent=t('autosaved'); $('.editor-footer .footer-hint span:last-child').textContent=t('onlyYou'); $('#mobile-back span').textContent=t('entries');
    $('#duplicate-entry').textContent=t('duplicate'); $('#delete-entry').textContent=t('delete');
    $('#new-entry').setAttribute('aria-label',t('newEntry')); $('#top-export').setAttribute('aria-label',language === 'vi' ? 'Xuất bài viết hiện tại' : 'Export current entry');
    $('#favorite-button').setAttribute('aria-label',$('#favorite-button').classList.contains('on') ? t('favoriteRemove') : t('favoriteAdd'));
    $('#theme-picker').setAttribute('aria-label',language === 'vi' ? 'Chủ đề màu nền' : 'Background color theme'); $('#language-picker').setAttribute('aria-label',language === 'vi' ? 'Ngôn ngữ' : 'Language');
    $('#link-button').title=language === 'vi' ? 'Chèn liên kết' : 'Insert link'; $('#image-button').title=language === 'vi' ? 'Chèn hình ảnh từ URL' : 'Insert image from URL'; $('#checklist-button').title=language === 'vi' ? 'Danh sách kiểm tra' : 'Checklist'; $('#clear-format').title=language === 'vi' ? 'Xóa định dạng' : 'Clear formatting';
    $('.editor-toolbar').setAttribute('aria-label', language === 'vi' ? 'Định dạng văn bản' : 'Text formatting');
    const commandTitles = language === 'vi' ? {bold:'In đậm',italic:'In nghiêng',underline:'Gạch chân',strikeThrough:'Gạch ngang',insertUnorderedList:'Danh sách dấu đầu dòng',insertOrderedList:'Danh sách đánh số',undo:'Hoàn tác',redo:'Làm lại'} : {bold:'Bold (Ctrl+B)',italic:'Italic (Ctrl+I)',underline:'Underline (Ctrl+U)',strikeThrough:'Strikethrough',insertUnorderedList:'Bulleted list',insertOrderedList:'Numbered list',undo:'Undo',redo:'Redo'};
    document.querySelectorAll('[data-command]').forEach((button) => button.title=commandTitles[button.dataset.command]);
    $('#theme-picker').options[0].textContent=t('themeSage'); $('#theme-picker').options[1].textContent=t('themeSand'); $('#theme-picker').options[2].textContent=t('themeRose'); $('#theme-picker').options[3].textContent=t('themeSky');
    $('#entry-title').setAttribute('aria-label', t('untitled')); editor.setAttribute('aria-label',t('startWriting')); $('#bgm-url').setAttribute('aria-label',t('bgm'));
    $('#prompt-button').title=t('promptButton'); $('#focus-toggle').title=t('focus'); $('#focus-toggle').setAttribute('aria-label',t('focus'));
    $('#auth-title').textContent=t('authTitle'); $('#auth-description').textContent=t('authDescription'); $('#auth-email-label').textContent=t('emailLabel'); $('#auth-submit').textContent=t('sendLink'); $('#account-button').title=authSession ? t('signOut') : t('authTitle'); $('#account-button').textContent=authSession ? t('signOut') : t('authTitle');
    $('#prompt-button').setAttribute('aria-label',t('promptButton')); $('#publish-entry').textContent=currentId && entries.find((entry)=>entry.id===currentId)?.published ? (language==='vi'?'Ẩn bài viết':'Make private') : (language==='vi'?'Đăng bài':'Publish');
    $('#comments-title').textContent=t('comments'); $('#comment-signin-copy').textContent=t('signInComment'); $('#comment-signin-button').textContent=t('authTitle'); $('#comment-name').placeholder=t('commentName'); $('#comment-name').setAttribute('aria-label',t('commentName')); $('#comment-body').placeholder=t('commentBody'); $('#comment-body').setAttribute('aria-label',t('commentBody')); $('#comment-submit').innerHTML=`${t('commentSubmit')} <span>↗</span>`; $('#comment-limit').textContent=t('commentLimit');
    setAccessMode(); renderList(); if (currentId) updateMeta();
  }
  function applyTheme() { document.body.dataset.theme=theme; $('#theme-picker').value=theme; }
  function makeEntry() { return { id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`, title: '', body: '', tags: [], favorite: false, published:false, bgm:'', created: new Date().toISOString(), updated: new Date().toISOString(), draft: true }; }
  function save() { if(!canWrite())return; const entry = entries.find((item) => item.id === currentId); if (!entry) return; entry.title = title.value.trim(); entry.body = cleanHtml(editor.innerHTML); entry.bgm = validAudioUrl($('#bgm-url').value.trim()) ? $('#bgm-url').value.trim() : ''; entry.updated = new Date().toISOString(); entry.draft = !entry.published; localStorage.setItem(STORAGE_KEY, JSON.stringify(entries)); $('#save-status').textContent = t('saved'); renderList(); updateMeta(); void syncEntry(entry); }
  function scheduleSave() { $('#save-status').textContent = t('saving'); clearTimeout(timer); timer = setTimeout(save, 450); }
  function cleanHtml(html) { const template = document.createElement('template'); template.innerHTML = html; template.content.querySelectorAll('script,style,iframe,object,embed,form').forEach((n) => n.remove()); template.content.querySelectorAll('*').forEach((el) => { [...el.attributes].forEach((a) => { if (/^on/i.test(a.name) || (['href','src'].includes(a.name) && /^\s*javascript:/i.test(a.value))) el.removeAttribute(a.name); }); }); return template.innerHTML; }
  function plainText(html) { const node = document.createElement('div'); node.innerHTML = html || ''; return node.innerText || node.textContent || ''; }
  function rowFromEntry(entry) { return {id:entry.id, owner_id:authSession.user.id, title:entry.title || '', body:cleanHtml(entry.body || ''), tags:Array.isArray(entry.tags)?entry.tags:[], favorite:!!entry.favorite, published:!!entry.published, bgm:validAudioUrl(entry.bgm || '')?entry.bgm:'', created_at:entry.created || new Date().toISOString(), updated_at:entry.updated || new Date().toISOString(), draft:!!entry.draft}; }
  function entryFromRow(row) { return {id:row.id,title:row.title || '',body:cleanHtml(row.body || ''),tags:Array.isArray(row.tags)?row.tags:[],favorite:!!row.favorite,published:!!row.published,bgm:validAudioUrl(row.bgm || '')?row.bgm:'',created:row.created_at,updated:row.updated_at,draft:!!row.draft}; }
  async function syncEntry(entry) { if (!cloudClient || !authSession) return; const {error}=await cloudClient.from('diary_entries').upsert(rowFromEntry(entry)); if (error) { $('#save-status').textContent=t('cloudError'); } else { $('#save-status').textContent=t('cloudSaved'); } }
  async function loadCloudEntries(migrateLocal=false) {
    if (!cloudClient) return;
    const {data,error}=await cloudClient.from('diary_entries').select('*').order('updated_at',{ascending:false});
    if (error) { toast(error.message); return; }
    let remote=(data || []).map(entryFromRow);
    if (migrateLocal && isOwner) {
      const known=new Set(remote.map((entry)=>entry.id));
      const legacy=readEntries().filter((entry)=>!known.has(entry.id)).map((entry)=>({...entry,id:/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(entry.id) ? entry.id : crypto.randomUUID(),published:entry.published ?? !entry.draft}));
      if (legacy.length) { const {error:uploadError}=await cloudClient.from('diary_entries').upsert(legacy.map(rowFromEntry)); if (!uploadError) remote=[...legacy,...remote]; }
    }
    entries=remote; localStorage.setItem(STORAGE_KEY,JSON.stringify(entries)); renderList();
    if (currentId && entries.some((entry)=>entry.id===currentId)) openEntry(currentId); else if (entries.length) openEntry(entries[0].id); else { currentId=null; title.value=''; editor.innerHTML=''; $('#bgm-url').value=''; renderBgm(''); renderTags(); renderComments([]); updateMeta(); }
  }
  function clearCloudWorkspace() { currentId=null; title.value=''; editor.innerHTML=''; $('#bgm-url').value=''; renderBgm(''); $('#account-button').textContent=t('authTitle'); $('#account-button').title=t('authTitle'); renderTags(); renderComments([]); renderList(); updateMeta(); workspace.classList.remove('editing'); }
  function showAuthGate(message='') { $('#auth-gate').hidden=false; $('#auth-status').textContent=message; }
  async function applyCloudSession(nextSession) {
    if (!nextSession) { authSession=null; isOwner=false; $('#auth-gate').hidden=true; clearCloudWorkspace(); setAccessMode(); updateCommentAccess(); await loadCloudEntries(false); return; }
    const changed=authSession?.user.id !== nextSession.user.id; authSession=nextSession; isOwner=(nextSession.user?.email || '').toLowerCase()===ALLOWED_EMAIL; $('#auth-gate').hidden=true; $('#auth-status').textContent=''; setAccessMode(); updateCommentAccess();
    if (changed) await loadCloudEntries(isOwner);
  }
  async function startCloudAuth() {
    if (!cloudClient) { setAccessMode(); renderList(); return; }
    cloudClient.auth.onAuthStateChange((_event,session)=>setTimeout(()=>void applyCloudSession(session),0));
    const {data,error}=await cloudClient.auth.getSession(); if (error) toast(error.message); else await applyCloudSession(data.session);
  }
  function setAccessMode() {
    const writer=canWrite(); const visitor=cloudConfigured&&!isOwner;
    document.body.classList.toggle('viewer-mode',visitor); document.body.classList.toggle('owner-mode',writer);
    $('#new-entry').hidden=!writer; $('#empty-create').hidden=!writer; $('#add-tag').hidden=!writer; $('#import-trigger').hidden=!writer;
    if(visitor){activeView='all';activeTag='';document.querySelectorAll('[data-view]').forEach((button)=>button.classList.toggle('active',button.dataset.view==='all'));}
    $('[data-view="favorites"]').hidden=!writer; $('[data-view="drafts"]').hidden=!writer;
    $('#publish-entry').hidden=!writer; $('#favorite-button').hidden=!writer; $('#more-button').hidden=!writer;
    $('.editor-toolbar').hidden=!writer; $('#entry-title').readOnly=!writer; editor.contentEditable=String(writer); editor.setAttribute('aria-readonly',String(!writer));
    $('#bgm-url').readOnly=!writer; $('#tag-input').disabled=!writer;
    $('#account-button').hidden=!cloudConfigured; $('#account-button').textContent=authSession?t('signOut'):t('authTitle'); $('#account-button').title=authSession?t('signOut'):t('authTitle');
    $('#editor-footer .footer-hint span:first-child').textContent=visitor?t('readOnly'):t('autosaved');
    if(visitor)$('#editor-footer .footer-hint span:last-child').textContent=language==='vi'?'Bài viết công khai':'Public entry'; else $('#editor-footer .footer-hint span:last-child').textContent=t('onlyYou');
    updateCommentAccess();
  }
  function updateCommentAccess() {
    const item=entries.find((entry)=>entry.id===currentId); const visible=!!(cloudConfigured&&item?.published);
    $('#comments-panel').hidden=!visible; $('#comment-form').hidden=!(visible&&authSession); $('#comment-signin').hidden=!(visible&&!authSession);
  }
  function renderComments(comments) {
    const list=$('#comments-list'); list.replaceChildren(); $('#comment-count').textContent=String(comments.length);
    if(!comments.length){const empty=document.createElement('p');empty.className='comments-empty';empty.textContent=t('noComments');list.append(empty);return;}
    comments.forEach((comment)=>{const article=document.createElement('article');article.className='comment-item';const header=document.createElement('div');header.className='comment-meta';const author=document.createElement('strong');author.textContent=comment.author_name||t('reader');const date=document.createElement('time');date.dateTime=comment.created_at;date.textContent=new Intl.DateTimeFormat(language==='vi'?'vi-VN':'en',{month:'short',day:'numeric'}).format(new Date(comment.created_at));header.append(author,date);const body=document.createElement('p');body.textContent=comment.body;article.append(header,body);list.append(article);});
  }
  async function loadComments(entryId) {
    if(!cloudClient){renderComments([]);return;}
    const {data,error}=await cloudClient.from('diary_comments').select('id,author_name,body,created_at').eq('entry_id',entryId).order('created_at',{ascending:true});
    if(error){renderComments([]);return;} if(currentId===entryId)renderComments(data||[]);
  }
  async function publishComment(event) {
    event.preventDefault(); if(!authSession||!cloudClient)return showAuthGate();
    const item=entries.find((entry)=>entry.id===currentId);const body=$('#comment-body').value.trim();const author=$('#comment-name').value.trim()||t('reader');
    if(!item?.published||!body)return;
    $('#comment-submit').disabled=true;
    const {error}=await cloudClient.from('diary_comments').insert({entry_id:item.id,author_id:authSession.user.id,author_name:author,body});
    $('#comment-submit').disabled=false;
    if(error){toast(t('commentError'));return;}
    $('#comment-body').value='';await loadComments(item.id);
  }
  function publishEntry() {
    if(!isOwner||!currentId)return;const item=entries.find((entry)=>entry.id===currentId);if(!item)return;
    if(!item.published&&(!title.value.trim()||!plainText(editor.innerHTML).trim())){toast(language==='vi'?'Thêm tiêu đề và nội dung trước khi đăng':'Add a title and some writing before publishing');return;}
    item.published=!item.published;item.draft=!item.published;item.updated=new Date().toISOString();clearTimeout(timer);save();setAccessMode();updateCommentAccess();
    $('#publish-entry').textContent=item.published?(language==='vi'?'Ẩn bài viết':'Make private'):(language==='vi'?'Đăng bài':'Publish');
    const panel=$('.editor-panel');panel.classList.remove('publish-flash');void panel.offsetWidth;panel.classList.add('publish-flash');
    if(item.published)void loadComments(item.id);else renderComments([]);
  }
  function dateLabel(date) { return new Intl.DateTimeFormat(language === 'vi' ? 'vi-VN' : 'en', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date(date)); }
  function relativeDate(date) { const d = new Date(date); const today = new Date(); const day = (v) => new Date(v.getFullYear(), v.getMonth(), v.getDate()).getTime(); const diff = Math.round((day(today) - day(d)) / 86400000); if (diff === 0) return language === 'vi' ? 'Hôm nay' : 'Today'; if (diff === 1) return language === 'vi' ? 'Hôm qua' : 'Yesterday'; if (diff < 7 && diff >= 0) return new Intl.DateTimeFormat(language === 'vi' ? 'vi-VN' : 'en', { weekday: 'long' }).format(d); return new Intl.DateTimeFormat(language === 'vi' ? 'vi-VN' : 'en', { month: 'short', day: 'numeric' }).format(d); }
  function updateMeta() { const bodyText = plainText(editor.innerHTML).trim(); const words = bodyText ? bodyText.split(/\s+/).filter(Boolean).length : 0; $('#word-count').textContent = `${words} ${words === 1 && language === 'en' ? t('word') : t('words')}`; $('#reading-time').textContent = `${Math.max(1, Math.ceil(words / 220))} ${t('minRead')}`; const item = entries.find((e) => e.id === currentId); $('#entry-date').textContent = item ? dateLabel(item.created) : dateLabel(new Date()); }
  function openEntry(id) { if (currentId && canWrite()) { clearTimeout(timer); save(); } const item = entries.find((e) => e.id === id); if (!item) return; currentId = id; title.value = item.title; editor.innerHTML = cleanHtml(item.body || ''); $('#bgm-url').value=item.bgm || ''; renderBgm(item.bgm || ''); $('#favorite-button').classList.toggle('on', !!item.favorite); $('#favorite-button').textContent = item.favorite ? '♥' : '♡'; $('#favorite-button').title = item.favorite ? t('favoriteRemove') : t('favoriteAdd'); $('#publish-entry').textContent=item.published?(language==='vi'?'Ẩn bài viết':'Make private'):(language==='vi'?'Đăng bài':'Publish'); $('#save-status').textContent = t('saved'); renderTags(); updateMeta(); renderList(); setAccessMode(); workspace.classList.add('editing'); const panel=$('.editor-panel');panel.classList.remove('entry-switch');void panel.offsetWidth;panel.classList.add('entry-switch'); $('#breadcrumb').innerHTML = `${t('diary')} <span>/</span> ${escapeHtml(item.title || t('untitled'))}`; updateCommentAccess(); if(item.published)void loadComments(item.id);else renderComments([]); }
  function newEntry() { if (!canWrite()) return; if (currentId) { clearTimeout(timer); save(); } const item = makeEntry(); entries.unshift(item); currentId = item.id; localStorage.setItem(STORAGE_KEY, JSON.stringify(entries)); title.value = ''; editor.innerHTML = ''; $('#bgm-url').value=''; renderBgm(''); $('#favorite-button').classList.remove('on'); $('#favorite-button').textContent = '♡'; $('#favorite-button').setAttribute('aria-label',t('favoriteAdd')); $('#favorite-button').title=t('favoriteAdd'); $('#save-status').textContent = t('unsaved'); renderTags(); renderComments([]); updateMeta(); renderList(); setAccessMode(); workspace.classList.add('editing'); $('#breadcrumb').innerHTML=`${t('diary')} <span>/</span> ${t('untitled')}`; updateCommentAccess(); title.focus(); }
  function renderBgm(url) { const player=$('#bgm-player'); const valid=validAudioUrl(url); player.hidden=!valid; if (valid && player.src !== url) player.src=url; if (!valid) { player.pause(); player.removeAttribute('src'); player.load(); } }
  function insertPrompt() { if (cloudConfigured && !authSession) return showAuthGate(); const prompts=language==='vi' ? ['Hôm nay đã xảy ra điều gì bạn muốn ghi nhớ?','Hôm nay bạn đã học được điều gì?','Mô tả một chi tiết trong ngày hôm nay.','Ngày mai bạn muốn làm điều gì?'] : ['What happened today that you want to remember?','What did you learn today?','Describe one detail from today.','What is one thing you want to do tomorrow?']; const promptText=prompts[Math.floor(Math.random()*prompts.length)]; editor.focus(); document.execCommand('insertHTML',false,`<blockquote class="writing-prompt">${escapeHtml(promptText)}</blockquote><p><br></p>`); scheduleSave(); toast(t('promptInserted')); }
  function escapeHtml(text) { return String(text).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function renderList() { const q = $('#search').value.trim().toLowerCase(); let shown = entries.filter((e) => { const isEmptyDraft = e.draft && !e.title && !plainText(e.body).trim(); if (isEmptyDraft) return false; if (cloudConfigured && !isOwner && !e.published) return false; if (activeView === 'favorites' && !e.favorite) return false; if (activeView === 'drafts' && !e.draft) return false; if (activeTag && !e.tags.includes(activeTag)) return false; if (q && !`${e.title} ${plainText(e.body)} ${(e.tags || []).join(' ')}`.toLowerCase().includes(q)) return false; return true; }); shown.sort((a,b) => (sortNewest ? 1 : -1) * (new Date(b.updated) - new Date(a.updated))); $('#entry-count').textContent = cloudConfigured ? entries.filter((e) => e.published || (isOwner && e.draft)).length : entries.filter((e)=>e.title||plainText(e.body).trim()).length; const list = $('#entry-list'); list.innerHTML = shown.map((e) => { const excerpt = plainText(e.body).trim().replace(/\s+/g,' '); return `<article class="entry-card ${e.id === currentId ? 'selected' : ''}" data-id="${escapeHtml(e.id)}"><h2>${escapeHtml(e.title || t('untitled'))}</h2><p>${escapeHtml(excerpt || (language === 'vi' ? 'Chưa có nội dung' : 'No writing yet'))}</p><div class="card-meta"><span>${relativeDate(e.updated)}</span>${e.bgm ? '<span title="Background music">♫</span>' : ''}${canWrite()&&e.favorite ? '<span class="card-favorite">♥</span>' : ''}${e.tags?.[0] ? `<span class="card-tag">${escapeHtml(e.tags[0])}</span>` : ''}${canWrite()&&!e.published ? `<span class="card-tag">${language==='vi'?'Bản nháp':'Draft'}</span>` : ''}</div></article>`; }).join(''); $('#empty-list').classList.toggle('visible', shown.length === 0); list.querySelectorAll('.entry-card').forEach((card) => card.addEventListener('click', () => openEntry(card.dataset.id))); renderTagNav(); }
  function renderTagNav() { const visibleEntries=entries.filter((entry)=>!cloudConfigured||isOwner||entry.published); const allTags = [...new Set(visibleEntries.flatMap((e) => e.tags || []))].sort(); $('#tag-list').innerHTML = allTags.map((tag) => `<button class="tag-nav" data-tag="${escapeHtml(tag)}"><span class="tag-bullet">·</span>${escapeHtml(tag)}</button>`).join(''); $('#tag-list').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { activeTag = activeTag === b.dataset.tag ? '' : b.dataset.tag; activeView = 'all'; const label=activeTag ? `# ${activeTag}` : t('all'); $('#list-title').textContent=label; $('#list-eyebrow').textContent=t('journal'); $('#breadcrumb').innerHTML = `${t('diary')} <span>/</span> ${escapeHtml(label)}`; renderList(); })); }
  function renderTags() { const item = entries.find((e) => e.id === currentId); $('#entry-tags').innerHTML = (item?.tags || []).map((tag) => canWrite()?`<span class="entry-tag">${escapeHtml(tag)}<button type="button" data-remove-tag="${escapeHtml(tag)}" aria-label="Remove ${escapeHtml(tag)}">×</button></span>`:`<span class="entry-tag">${escapeHtml(tag)}</span>`).join(''); $('#entry-tags').querySelectorAll('[data-remove-tag]').forEach((b) => b.addEventListener('click', () => { if(!canWrite())return; item.tags = item.tags.filter((t) => t !== b.dataset.removeTag); renderTags(); scheduleSave(); })); }
  function toast(message) { const el = $('#toast'); el.textContent = message; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2200); }
  function download(name, content, type='text/plain') { const url = URL.createObjectURL(new Blob([content], {type})); const a = Object.assign(document.createElement('a'), {href:url, download:name}); a.click(); URL.revokeObjectURL(url); }
  function exportCurrent() { const item = entries.find((e) => e.id === currentId); if (!item) return toast(t('chooseExport')); const body = plainText(item.body); download(`${(item.title || 'diary-entry').replace(/[^\w-]+/g,'-').toLowerCase()}.txt`, `${item.title || t('untitled')}\n${dateLabel(item.created)}\n${item.tags.map((t) => `#${t}`).join(' ')}${item.bgm ? `\nBGM: ${item.bgm}` : ''}\n\n${body}`); toast(t('exported')); }
  function setView(view) { activeView = view; activeTag = ''; document.querySelectorAll('[data-view]').forEach((b) => b.classList.toggle('active', b.dataset.view === view)); const names = {all:t('all'),favorites:t('favorites'),drafts:t('drafts')}; $('#list-title').textContent = names[view]; $('#list-eyebrow').textContent = view === 'all' ? t('journal') : t('yourSpace'); $('#breadcrumb').innerHTML = `${t('diary')} <span>/</span> ${names[view]}`; renderList(); }
  function addTag(raw) { const tag = raw.trim().replace(/^#/,'').replace(/\s+/g,'-').slice(0,24); const item = entries.find((e) => e.id === currentId); if (!tag || !item) return; if (!item.tags.includes(tag)) item.tags.push(tag); $('#tag-input').value = ''; renderTags(); scheduleSave(); }

  $('#new-entry').addEventListener('click', newEntry); $('#empty-create').addEventListener('click', newEntry);
  $('#prompt-button').addEventListener('click',insertPrompt);
  $('#publish-entry').addEventListener('click',publishEntry);
  $('#focus-toggle').addEventListener('click',()=>{focusMode=!focusMode;document.body.classList.toggle('focus-mode',focusMode);$('#focus-toggle').classList.toggle('active',focusMode);});
  $('#account-button').addEventListener('click',async()=>{if(!cloudConfigured||!cloudClient)return toast('Cloud sign-in is not configured yet.');if(authSession){await cloudClient.auth.signOut();return;}showAuthGate();});
  $('#comment-signin-button').addEventListener('click',()=>showAuthGate());
  $('#auth-close').addEventListener('click',()=>{if(!authSession)$('#auth-gate').hidden=true;});
  $('#auth-gate').addEventListener('click',(e)=>{if(e.target===$('#auth-gate')&&!authSession)$('#auth-gate').hidden=true;});
  $('#sign-in-form').addEventListener('submit',async(e)=>{e.preventDefault();const email=$('#auth-email').value.trim().toLowerCase();if(!cloudClient){$('#auth-status').textContent='Cloud setup is incomplete. Follow README.md to configure Supabase.';return;}$('#auth-submit').disabled=true;$('#auth-status').textContent=t('saving');const {error}=await cloudClient.auth.signInWithOtp({email,options:{shouldCreateUser:true,emailRedirectTo:`${location.origin}${location.pathname}`}});$('#auth-submit').disabled=false;$('#auth-status').textContent=error?error.message:t('linkSent');});
  $('#comment-form').addEventListener('submit',publishComment);
  document.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => setView(b.dataset.view)));
  title.addEventListener('input', scheduleSave); editor.addEventListener('input', () => { updateMeta(); scheduleSave(); });
  editor.addEventListener('click', (e) => { if (e.target.matches('.check-item input')) scheduleSave(); });
  $('#search').addEventListener('input', renderList);
  $('#tag-input').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag(e.currentTarget.value); } });
  $('#bgm-url').addEventListener('input', scheduleSave);
  $('#bgm-url').addEventListener('change', (e) => { const url=e.currentTarget.value.trim(); if (!url) { renderBgm(''); return; } if (!validAudioUrl(url)) { renderBgm(''); toast(t('invalidAudio')); return; } renderBgm(url); scheduleSave(); });
  $('#language-picker').addEventListener('change', (e) => { language=e.target.value === 'vi' ? 'vi' : 'en'; localStorage.setItem(LANGUAGE_KEY,language); applyLanguage(); });
  $('#theme-picker').addEventListener('change', (e) => { theme=e.target.value; localStorage.setItem(THEME_KEY,theme); applyTheme(); });
  document.querySelectorAll('[data-command]').forEach((button) => button.addEventListener('click', () => { editor.focus(); document.execCommand(button.dataset.command, false); scheduleSave(); }));
  $('#block-format').addEventListener('change', (e) => { editor.focus(); document.execCommand('formatBlock', false, e.target.value); scheduleSave(); e.target.value='p'; });
  $('#link-button').addEventListener('click', () => { const url = prompt(t('enterUrl')); if (url) { editor.focus(); document.execCommand('createLink', false, /^https?:\/\//i.test(url) ? url : `https://${url}`); scheduleSave(); } });
  $('#image-button').addEventListener('click', () => { const url = prompt(t('enterImage')); if (url && /^https?:\/\//i.test(url)) { editor.focus(); document.execCommand('insertImage', false, url); scheduleSave(); } });
  $('#checklist-button').addEventListener('click', () => { editor.focus(); const li = document.createElement('div'); li.className = 'check-item'; li.innerHTML = '<input type="checkbox"><span>Task</span>'; const selection = window.getSelection(); const range = selection.rangeCount ? selection.getRangeAt(0) : null; if (range && editor.contains(range.commonAncestorContainer)) range.insertNode(li); else editor.append(li); const span = li.querySelector('span'); const r = document.createRange(); r.selectNodeContents(span); selection.removeAllRanges(); selection.addRange(r); document.execCommand('insertText', false, ''); scheduleSave(); });
  $('#clear-format').addEventListener('click', () => { editor.focus(); document.execCommand('removeFormat', false); document.execCommand('formatBlock', false, 'p'); scheduleSave(); });
  $('#favorite-button').addEventListener('click', () => { const item = entries.find((e) => e.id === currentId); if (!item || !canWrite()) return; item.favorite = !item.favorite; $('#favorite-button').classList.toggle('on', item.favorite); $('#favorite-button').textContent = item.favorite ? '♥' : '♡'; $('#favorite-button').title = item.favorite ? t('favoriteRemove') : t('favoriteAdd'); scheduleSave(); });
  $('#more-button').addEventListener('click', () => $('#more-menu').classList.toggle('open'));
  document.addEventListener('click', (e) => { if (!e.target.closest('.entry-actions')) $('#more-menu').classList.remove('open'); });
  $('#delete-entry').addEventListener('click', () => { if (!currentId || !canWrite()) return; const deletedId=currentId; if(cloudClient&&authSession)void cloudClient.from('diary_entries').delete().eq('id',deletedId); entries = entries.filter((e) => e.id !== currentId); currentId = null; localStorage.setItem(STORAGE_KEY, JSON.stringify(entries)); title.value=''; editor.innerHTML=''; $('#bgm-url').value=''; renderBgm(''); workspace.classList.remove('editing'); $('#more-menu').classList.remove('open'); renderTags(); renderList(); updateMeta(); updateCommentAccess(); toast(t('deleted')); });
  $('#duplicate-entry').addEventListener('click', () => { const item = entries.find((e) => e.id === currentId); if (!item || !canWrite()) return; const copy = {...item, id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`, title: `${item.title || t('untitled')} (${language === 'vi' ? 'bản sao' : 'copy'})`, created: new Date().toISOString(), updated: new Date().toISOString(), published:false,draft:true,tags:[...item.tags]}; entries.unshift(copy); localStorage.setItem(STORAGE_KEY, JSON.stringify(entries)); void syncEntry(copy); $('#more-menu').classList.remove('open'); openEntry(copy.id); toast(t('duplicated')); });
  $('#top-export').addEventListener('click', exportCurrent);
  $('#mobile-back').addEventListener('click', () => { clearTimeout(timer); save(); workspace.classList.remove('editing'); });
  $('#export-all').addEventListener('click', () => { localStorage.setItem(STORAGE_KEY, JSON.stringify(entries)); download(`daybook-backup-${new Date().toISOString().slice(0,10)}.json`, JSON.stringify({format:'daybook-backup',version:1,entries}, null, 2), 'application/json'); toast(t('backupExported')); });
  $('#import-trigger').addEventListener('click', () => $('#import-file').click());
  $('#import-file').addEventListener('change', async (e) => { const file = e.target.files[0]; if (!file) return; if(!canWrite()){e.target.value='';return;} try { const data = JSON.parse(await file.text()); const incoming = Array.isArray(data) ? data : data.entries; if (!Array.isArray(incoming)) throw new Error(); const ids = new Set(entries.map((x) => x.id)); incoming.forEach((x) => { if (!x || typeof x !== 'object') return; const entry = {...x, id: String(x.id || crypto.randomUUID()), title: String(x.title || ''), body: cleanHtml(String(x.body || '')), tags: Array.isArray(x.tags) ? x.tags.map(String) : [], favorite: !!x.favorite, bgm: validAudioUrl(String(x.bgm || '')) ? String(x.bgm) : '', created: x.created || new Date().toISOString(), updated: x.updated || new Date().toISOString(), published:!!x.published, draft: x.published ? false : true}; if (ids.has(entry.id)) entry.id = crypto.randomUUID(); entries.push(entry); if(cloudConfigured)void syncEntry(entry); }); localStorage.setItem(STORAGE_KEY, JSON.stringify(entries)); renderList(); toast(t('backupImported')); } catch { toast(t('badBackup')); } e.target.value=''; });
  $('#add-tag').addEventListener('click', () => { const tag = prompt(t('enterTag')); if (tag) { if (!currentId) newEntry(); addTag(tag); } });
  $('#sort-button').addEventListener('click', () => { sortNewest = !sortNewest; $('#sort-button').innerHTML = `${sortNewest ? t('newest') : t('oldest')} <span>⌄</span>`; renderList(); });
  document.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('#search').focus(); } if (e.key.toLowerCase() === 'n' && !['INPUT','TEXTAREA'].includes(document.activeElement.tagName) && document.activeElement !== editor) { e.preventDefault(); newEntry(); } if (e.altKey && e.shiftKey && e.key.toLowerCase()==='f') { e.preventDefault(); $('#focus-toggle').click(); } if (e.key === 'Escape') { $('#more-menu').classList.remove('open'); if (window.innerWidth <= 760) workspace.classList.remove('editing'); } });
  applyTheme(); applyLanguage(); renderList(); if (cloudConfigured) { startCloudAuth(); } else { $('#account-button').hidden=true; if (entries.length) { const first = [...entries].sort((a,b) => new Date(b.updated)-new Date(a.updated))[0]; if (first) openEntry(first.id); } else { newEntry(); } }
})();

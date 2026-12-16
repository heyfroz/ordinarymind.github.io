// ÆTHER shared PDF library. Files are stored in Supabase Storage; metadata in PostgreSQL.
import { SUPABASE_URL, SUPABASE_ANON_KEY, STORAGE_BUCKET, MAX_PDF_BYTES, CATEGORIES, isSupabaseConfigured } from './supabase-config.js';

const $ = (id) => document.getElementById(id);
const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bytes = (n) => n < 1024*1024 ? `${(n/1024).toFixed(0)} KB` : `${(n/1024/1024).toFixed(1)} MB`;
const date = (v) => new Intl.DateTimeFormat('tr-TR',{day:'2-digit',month:'short',year:'numeric'}).format(new Date(v));
const slug = (name) => name.normalize('NFKD').replace(/[^a-zA-Z0-9._-]+/g,'-').replace(/-+/g,'-').slice(-100);
let pdfjsPromise;
async function extractPdfText(file) {
  try {
    pdfjsPromise ||= import('https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.mjs').then(m => { m.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.mjs'; return m; });
    const pdfjs=await pdfjsPromise, data=await file.arrayBuffer(), pdf=await pdfjs.getDocument({data}).promise;
    const chunks=[]; for(let i=1;i<=Math.min(pdf.numPages,80);i++){const page=await pdf.getPage(i),content=await page.getTextContent();chunks.push(content.items.map(x=>x.str).join(' '));if(chunks.join(' ').length>250000)break;}
    return chunks.join(' ').slice(0,250000);
  } catch(error) { console.warn('PDF text extraction skipped',error); return ''; }
}

export class PdfArchive {
  constructor({categories=CATEGORIES}={}) {
    this.categories = categories; this.client = null; this.session = null; this.documents = []; this.staged = []; this.busy = false;
    this.objectUrl = null; this.admin = false;
  }
  async init() {
    this.populateCategoryFilter(); this.bind();
    const status = $('pdfImportMessage');
    if (!isSupabaseConfigured()) {
      status.textContent = 'Merkezi PDF arşivi henüz yapılandırılmadı. Önce Supabase projesini kurup js/supabase-config.js dosyasına Project URL ve publishable key ekle.';
      status.dataset.kind = 'error';
      $('pdfDropzone').hidden = true;
      $('pdfStorageInfo')?.classList.add('is-unconfigured');
      $('pdfEmptyState').innerHTML = '<strong>Merkezi arşiv kurulumu bekleniyor.</strong>Kurulum adımları README.md ve supabase/setup.sql dosyasında.';
      return;
    }
    try {
      const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2.49.1');
      this.client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession:true, autoRefreshToken:true, detectSessionInUrl:true } });
    } catch (error) {
      console.error('Supabase client could not load:', error);
      status.textContent = 'Supabase istemcisi yüklenemedi. İnternet bağlantısını veya CDN erişimini kontrol et.';
      status.dataset.kind = 'error'; return;
    }
    this.client.auth.onAuthStateChange((_event, session) => { this.session = session; this.checkAdmin(); });
    const { data } = await this.client.auth.getSession(); this.session = data.session;
    await this.checkAdmin(); await this.refresh();
  }
  populateCategoryFilter() {
    $('pdfCategoryFilter').innerHTML = `<option value="Tümü">Tüm kategoriler</option>${this.categories.map(c=>`<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`).join('')}`;
  }
  bind() {
    $('pdfFiles').addEventListener('change',e=>{this.addFiles([...e.target.files]);e.target.value='';});
    const dz=$('pdfDropzone'); ['dragenter','dragover'].forEach(n=>dz.addEventListener(n,e=>{e.preventDefault();dz.classList.add('is-dragging');}));
    ['dragleave','drop'].forEach(n=>dz.addEventListener(n,e=>{e.preventDefault();dz.classList.remove('is-dragging');}));
    dz.addEventListener('drop',e=>this.addFiles([...e.dataTransfer.files]));
    $('pdfStagingList').addEventListener('input',e=>this.updateStage(e)); $('pdfStagingList').addEventListener('change',e=>this.updateStage(e));
    $('pdfStagingList').addEventListener('click',e=>{const b=e.target.closest('[data-remove-stage]');if(b){this.staged=this.staged.filter(x=>x.id!==b.dataset.removeStage);this.renderStaging();}});
    $('savePdfFiles').addEventListener('click',()=>this.saveStaged()); $('pdfSearchInput').addEventListener('input',()=>this.render());
    $('pdfCategoryFilter').addEventListener('change',()=>this.render()); $('pdfGrid').addEventListener('click',e=>this.cardAction(e));
    $('pdfAdminToggle').addEventListener('click',()=>this.showAuth()); $('pdfLoginForm').addEventListener('submit',e=>{e.preventDefault();this.signIn();});
    $('pdfLogout').addEventListener('click',()=>this.signOut()); $('pdfAuthClose').addEventListener('click',()=> $('pdfAuthDialog').close());
    $('pdfViewerDialog').addEventListener('close',()=>this.releaseUrl()); $('closePdfViewer').addEventListener('click',()=> $('pdfViewerDialog').close());
  }
  message(text,kind=''){ $('pdfImportMessage').textContent=text; $('pdfImportMessage').dataset.kind=kind; }
  async checkAdmin() {
    if(!this.client)return;
    const {data:{user}}=await this.client.auth.getUser();
    if(!user){this.admin=false;} else {
      const {data,error}=await this.client.rpc('aether_is_admin');
      this.admin=!error && data===true;
    }
    $('pdfDropzone').hidden=!this.admin; $('pdfAdminToggle').textContent=this.admin?'Yönetici oturumu açık':'Yönetici girişi';
    $('pdfLogout').hidden=!this.session; $('pdfStaging').hidden=!this.admin || !this.staged.length;
    if(this.admin)this.message('Yönetici oturumu açık. PDF ekleyebilir ve arşivi yönetebilirsin.','success');
    else this.message('PDF arşivi herkese açık. Yeni belge eklemek için yönetici girişi gerekir.');
    this.render();
  }
  showAuth(){ if(!this.client){this.message('Önce Supabase yapılandırmasını tamamla.','error');return;} $('pdfAuthDialog').showModal(); }
  async signIn(){
    const email=$('pdfAdminEmail').value.trim(),password=$('pdfAdminPassword').value;
    const {error}=await this.client.auth.signInWithPassword({email,password});
    if(error){$('pdfAuthMessage').textContent=error.message;return;}
    $('pdfAuthDialog').close();$('pdfLoginForm').reset();await this.checkAdmin();
  }
  async signOut(){await this.client.auth.signOut();this.session=null;this.admin=false;this.staged=[];this.renderStaging();await this.checkAdmin();}
  async addFiles(files){
    if(!this.admin){this.message('PDF yüklemek için yönetici girişi yapmalısın.','error');return;}
    if(files.length>10){this.message('Tek seferde en fazla 10 PDF seçebilirsin.','error');return;}
    const accepted=[],errors=[];
    for(const file of files){
      if(file.type!=='application/pdf'&&!file.name.toLowerCase().endsWith('.pdf')){errors.push(`${file.name}: PDF değil`);continue;}
      if(file.size>MAX_PDF_BYTES){errors.push(`${file.name}: 50 MB sınırını aşıyor`);continue;}
      if(!file.size){errors.push(`${file.name}: dosya boş`);continue;}
      if(this.staged.some(x=>x.file.name===file.name&&x.file.size===file.size)){errors.push(`${file.name}: listede zaten var`);continue;}
      accepted.push({id:crypto.randomUUID(),file,title:file.name.replace(/\.pdf$/i,''),description:'',category:this.categories[0]});
    }
    this.staged.push(...accepted);this.renderStaging();this.message([`${accepted.length} dosya hazır.`,...errors].filter(Boolean).join(' '),errors.length?'error':'success');
  }
  updateStage(e){const key=e.target.dataset.stageKey,field=e.target.dataset.field;if(!key||!field)return;const item=this.staged.find(x=>x.id===key);if(item)item[field]=e.target.value.slice(0,field==='title'?160:400);}
  renderStaging(){
    $('pdfStaging').hidden=!this.admin||!this.staged.length;$('pdfStagingCount').textContent=`${this.staged.length} DOSYA`;
    $('pdfStagingList').innerHTML=this.staged.map(x=>`<div class="pdf-staged-item"><div class="pdf-staged-file"><strong>${escapeHTML(x.file.name)}</strong><span>${bytes(x.file.size)}</span></div><div class="pdf-staged-fields"><input data-stage-key="${x.id}" data-field="title" maxlength="160" value="${escapeHTML(x.title)}" aria-label="Belge başlığı"><select data-stage-key="${x.id}" data-field="category">${this.categories.map(c=>`<option ${c===x.category?'selected':''}>${escapeHTML(c)}</option>`).join('')}</select><input data-stage-key="${x.id}" data-field="description" maxlength="400" value="${escapeHTML(x.description)}" placeholder="Kısa açıklama"></div><button class="pdf-remove-stage" data-remove-stage="${x.id}" type="button">×</button></div>`).join('');
    $('savePdfFiles').disabled=this.busy||!this.staged.length;
  }
  async saveStaged(){
    if(this.busy||!this.admin||!this.staged.length)return;this.busy=true;this.renderStaging();let ok=0,fail=0;
    for(const item of [...this.staged]){
      try{
        const id=crypto.randomUUID(),path=`${id}/${slug(item.file.name)}`;
        this.message(`Yükleniyor: ${item.file.name}`);
        const {error:uploadError}=await this.client.storage.from(STORAGE_BUCKET).upload(path,item.file,{contentType:'application/pdf',upsert:false,cacheControl:'3600'});
        if(uploadError)throw uploadError;
        const {data:{publicUrl}}=this.client.storage.from(STORAGE_BUCKET).getPublicUrl(path);
        const extractedText=await extractPdfText(item.file);
        const {error:dbError}=await this.client.from('pdf_documents').insert({id,title:item.title.trim()||item.file.name,description:item.description.trim(),category:item.category,file_name:item.file.name,file_path:path,public_url:publicUrl,size_bytes:item.file.size,mime_type:'application/pdf',extracted_text:extractedText});
        if(dbError){await this.client.storage.from(STORAGE_BUCKET).remove([path]);throw dbError;}
        this.staged=this.staged.filter(x=>x.id!==item.id);ok++;
      }catch(err){console.error(err);fail++;this.message(`${item.file.name} yüklenemedi: ${err.message||'Bilinmeyen hata'}`,'error');}
    }
    this.busy=false;this.renderStaging();await this.refresh();this.message(`${ok} PDF merkezi arşive eklendi.${fail?` ${fail} dosya yüklenemedi.`:''}`,fail?'error':'success');
  }
  async refresh(){
    if(!this.client)return;
    const {data,error}=await this.client.from('pdf_documents').select('id,title,description,category,file_name,file_path,public_url,size_bytes,created_at').order('created_at',{ascending:false});
    if(error){this.message(`Arşiv okunamadı: ${error.message}`,'error');return;}
    this.documents=data||[];this.render();$('pdfTotalCount').textContent=String(this.documents.length).padStart(2,'0');$('pdfStorageUsed').textContent=bytes(this.documents.reduce((s,d)=>s+(d.size_bytes||0),0));$('pdfStorageNote').textContent='Merkezi arşiv: tüm ziyaretçiler aynı belgeleri görür.';$('pdfStorageBar').style.width='0%';
  }
  render(){
    const q=$('pdfSearchInput').value.trim().toLocaleLowerCase('tr'),cat=$('pdfCategoryFilter').value||'Tümü';
    const rows=this.documents.filter(d=>(cat==='Tümü'||d.category===cat)&&`${d.title} ${d.description} ${d.category} ${d.file_name} ${d.extracted_text||''}`.toLocaleLowerCase('tr').includes(q));
    $('pdfGrid').innerHTML=rows.map(d=>`<article class="pdf-card"><div class="pdf-card-top"><span class="pdf-card-category">${escapeHTML(d.category)}</span><span>PDF</span></div><div class="pdf-card-glyph">PDF</div><h4>${escapeHTML(d.title)}</h4><p class="pdf-card-description">${escapeHTML(d.description||'ÆTHER dijital kütüphanesi.')}</p><div class="pdf-card-meta"><span>${bytes(d.size_bytes||0)}</span><span>${date(d.created_at)}</span></div><div class="pdf-card-actions"><button data-action="open" data-id="${d.id}" type="button">Oku ↗</button><a href="${escapeHTML(d.public_url)}" target="_blank" rel="noopener" download>İndir ↓</a>${this.admin?`<button data-action="delete" data-id="${d.id}" type="button" aria-label="Sil">×</button>`:''}</div></article>`).join('');
    $('pdfArchiveCount').textContent=`${String(rows.length).padStart(2,'0')} / ${String(this.documents.length).padStart(2,'0')} BELGE`;
    $('pdfEmptyState').hidden=rows.length>0;$('pdfEmptyState').innerHTML=this.documents.length?'<strong>Eşleşen belge bulunamadı.</strong> Arama veya kategori filtresini değiştir.':'<strong>Arşiv henüz boş.</strong> Yönetici ilk PDF dosyasını eklediğinde burada görünecek.';
  }
  async cardAction(e){
    const b=e.target.closest('[data-action]');if(!b)return;const d=this.documents.find(x=>x.id===b.dataset.id);if(!d)return;
    if(b.dataset.action==='open'){ $('pdfViewerTitle').textContent=d.title;$('pdfViewerFrame').src=d.public_url;$('pdfViewerDownload').href=d.public_url;$('pdfViewerDownload').download=d.file_name;$('pdfViewerDialog').showModal(); }
    if(b.dataset.action==='delete'&&this.admin&&confirm(`“${d.title}” belgesini kalıcı olarak silmek istiyor musun?`)){
      const {error}=await this.client.from('pdf_documents').delete().eq('id',d.id);if(error){this.message(error.message,'error');return;}
      const {error:storageError}=await this.client.storage.from(STORAGE_BUCKET).remove([d.file_path]);if(storageError)console.warn('Storage cleanup failed',storageError);
      await this.refresh();this.message('PDF arşivden silindi.','success');
    }
  }
  releaseUrl(){if(this.objectUrl){URL.revokeObjectURL(this.objectUrl);this.objectUrl=null;}}
}

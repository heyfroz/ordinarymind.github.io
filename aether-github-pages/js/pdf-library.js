// ÆTHER PDF Archive — client-side PDF library for GitHub Pages.
// Documents remain in this browser's IndexedDB. PDF.js is loaded lazily only when importing.
const DB_NAME = 'aether-pdf-archive';
const DB_VERSION = 1;
const STORE_NAME = 'documents';
const PDFJS_VERSION = '6.5.438';
const PDFJS_BASE = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${PDFJS_VERSION}/build`;
const MAX_FILE_BYTES = 50 * 1024 * 1024;
const MAX_BATCH_FILES = 10;
const MAX_INDEX_PAGES = 120;
const MAX_INDEX_CHARS = 400_000;
const MAX_DESCRIPTION = 400;
const BACKUP_FORMAT = 'AETHER-PDF-ARCHIVE';

let pdfjsPromise;

function loadPdfJs() {
  if (!pdfjsPromise) {
    pdfjsPromise = import(`${PDFJS_BASE}/pdf.mjs`).then((pdfjs) => {
      pdfjs.GlobalWorkerOptions.workerSrc = `${PDFJS_BASE}/pdf.worker.mjs`;
      return pdfjs;
    }).catch((error) => {
      pdfjsPromise = null;
      throw error;
    });
  }
  return pdfjsPromise;
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('Bu tarayıcı IndexedDB depolamasını desteklemiyor.'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('category', 'category', { unique: false });
        store.createIndex('createdAt', 'createdAt', { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Arşiv veritabanı açılamadı.'));
    request.onblocked = () => reject(new Error('Arşiv başka bir sekmede güncelleniyor. Diğer ÆTHER sekmelerini kapatıp yeniden deneyin.'));
  });
}

function dbRequest(db, mode, action) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, mode);
    const store = transaction.objectStore(STORE_NAME);
    let request;
    let result;
    try { request = action(store); }
    catch (error) { reject(error); return; }
    request.onsuccess = () => { result = request.result; };
    request.onerror = () => reject(request.error || new Error('Arşiv işlemi tamamlanamadı.'));
    transaction.oncomplete = () => resolve(result);
    transaction.onerror = () => reject(transaction.error || new Error('Arşiv işlemi tamamlanamadı.'));
    transaction.onabort = () => reject(transaction.error || new Error('Arşiv işlemi iptal edildi.'));
  });
}

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
  })[char]);
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB', 'TB'];
  let value = bytes / 1024;
  let index = 0;
  while (value >= 1024 && index < units.length - 1) { value /= 1024; index += 1; }
  return `${value.toFixed(value >= 10 ? 0 : 1)} ${units[index]}`;
}

function fileStem(fileName) {
  return String(fileName).replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim() || 'Başlıksız belge';
}

function makeId() {
  return globalThis.crypto?.randomUUID?.() || `pdf-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function makeFingerprint(file) {
  return `${file.name.toLocaleLowerCase('tr')}::${file.size}::${file.lastModified || 0}`;
}

function normalizeSearch(value) {
  return String(value || '').toLocaleLowerCase('tr').normalize('NFKC');
}

async function isPdfFile(file) {
  if (!file || file.size < 5) return false;
  const signature = await file.slice(0, 5).text();
  return signature === '%PDF-';
}

async function inspectPdf(file) {
  const pdfjs = await loadPdfJs();
  const bytes = new Uint8Array(await file.arrayBuffer());
  const loadingTask = pdfjs.getDocument({
    data: bytes,
    isEvalSupported: false,
    enableXfa: false,
    useWorkerFetch: true,
  });
  const pdf = await loadingTask.promise;
  let metadataTitle = '';
  try {
    const metadata = await pdf.getMetadata();
    metadataTitle = String(metadata?.info?.Title || '').trim();
  } catch { /* PDF metadata is optional. */ }

  let extractedText = '';
  const indexedPages = Math.min(pdf.numPages, MAX_INDEX_PAGES);
  for (let pageNumber = 1; pageNumber <= indexedPages && extractedText.length < MAX_INDEX_CHARS; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent({ includeMarkedContent: false });
    const pageText = content.items.map((item) => ('str' in item ? item.str : '')).filter(Boolean).join(' ');
    extractedText += `${pageText}\n`;
    if (extractedText.length > MAX_INDEX_CHARS) extractedText = extractedText.slice(0, MAX_INDEX_CHARS);
    page.cleanup();
  }
  const pageCount = pdf.numPages;
  await pdf.destroy();
  return { pageCount, metadataTitle, extractedText: extractedText.trim(), indexedPages };
}

function toBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }
  return btoa(binary);
}

function fromBase64(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  const chunkSize = 0x8000;
  for (let offset = 0; offset < binary.length; offset += chunkSize) {
    const end = Math.min(offset + chunkSize, binary.length);
    for (let index = offset; index < end; index += 1) bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

export class PdfArchive {
  constructor({ categories }) {
    this.categories = [...categories];
    this.db = null;
    this.documents = [];
    this.staged = [];
    this.isSaving = false;
    this.currentObjectUrl = null;
    this.elements = {};
  }

  async init() {
    const ids = [
      'pdfFiles', 'pdfDropzone', 'pdfImportMessage', 'pdfStaging', 'pdfStagingList', 'pdfStagingCount',
      'savePdfFiles', 'pdfGrid', 'pdfEmptyState', 'pdfSearchInput', 'pdfCategoryFilter', 'pdfArchiveCount',
      'pdfTotalCount', 'pdfStorageUsed', 'pdfStorageBar', 'pdfStorageNote', 'exportPdfBackup',
      'importPdfBackupButton', 'importPdfBackupFile', 'pdfViewerDialog', 'pdfViewerTitle',
      'pdfViewerFrame', 'pdfViewerDownload', 'closePdfViewer'
    ];
    ids.forEach((id) => { this.elements[id] = document.getElementById(id); });
    this.populateCategoryFilter();
    this.bindEvents();
    try {
      this.db = await openDatabase();
      await this.refresh();
      this.setMessage('PDF dosyaları yalnızca bu tarayıcıda işlenir ve saklanır.', '');
    } catch (error) {
      this.setMessage(error.message || 'PDF arşivi başlatılamadı.', 'error');
      this.elements.pdfEmptyState.innerHTML = '<strong>Yerel arşive erişilemiyor.</strong>Tarayıcı depolama iznini kontrol et veya güncel bir tarayıcı kullan.';
    }
  }

  populateCategoryFilter() {
    const select = this.elements.pdfCategoryFilter;
    select.innerHTML = `<option value="Tümü">Tüm kategoriler</option>${this.categories.map((category) => `<option value="${escapeHTML(category)}">${escapeHTML(category)}</option>`).join('')}`;
  }

  bindEvents() {
    this.elements.pdfFiles.addEventListener('change', (event) => {
      this.addFiles([...event.target.files]);
      event.target.value = '';
    });
    const dropzone = this.elements.pdfDropzone;
    ['dragenter', 'dragover'].forEach((eventName) => dropzone.addEventListener(eventName, (event) => {
      event.preventDefault();
      dropzone.classList.add('is-dragging');
    }));
    ['dragleave', 'drop'].forEach((eventName) => dropzone.addEventListener(eventName, (event) => {
      event.preventDefault();
      dropzone.classList.remove('is-dragging');
    }));
    dropzone.addEventListener('drop', (event) => this.addFiles([...event.dataTransfer.files]));

    this.elements.pdfStagingList.addEventListener('input', (event) => this.updateStagedField(event));
    this.elements.pdfStagingList.addEventListener('change', (event) => this.updateStagedField(event));
    this.elements.pdfStagingList.addEventListener('click', (event) => {
      const button = event.target.closest('[data-remove-stage]');
      if (!button) return;
      this.staged = this.staged.filter((item) => item.key !== button.dataset.removeStage);
      this.renderStaging();
    });
    this.elements.savePdfFiles.addEventListener('click', () => this.saveStaged());
    this.elements.pdfSearchInput.addEventListener('input', () => this.renderDocuments());
    this.elements.pdfCategoryFilter.addEventListener('change', () => this.renderDocuments());
    this.elements.pdfGrid.addEventListener('click', (event) => this.handleCardAction(event));
    this.elements.exportPdfBackup.addEventListener('click', () => this.exportBackup());
    this.elements.importPdfBackupButton.addEventListener('click', () => this.elements.importPdfBackupFile.click());
    this.elements.importPdfBackupFile.addEventListener('change', (event) => {
      const [file] = event.target.files || [];
      if (file) this.importBackup(file);
      event.target.value = '';
    });
    this.elements.closePdfViewer.addEventListener('click', () => this.closeViewer());
    this.elements.pdfViewerDialog.addEventListener('close', () => this.releaseViewerUrl());
    this.elements.pdfViewerDialog.addEventListener('click', (event) => {
      if (event.target === this.elements.pdfViewerDialog) this.closeViewer();
    });
  }

  setMessage(message, kind = '') {
    const element = this.elements.pdfImportMessage;
    element.textContent = message;
    element.dataset.kind = kind;
  }

  async addFiles(files) {
    if (!files.length) return;
    if (files.length > MAX_BATCH_FILES) {
      this.setMessage(`Tek seferde en fazla ${MAX_BATCH_FILES} PDF seçebilirsin.`, 'error');
      return;
    }
    const accepted = [];
    const rejected = [];
    for (const file of files) {
      if (file.size > MAX_FILE_BYTES) {
        rejected.push(`${file.name}: 50 MB sınırını aşıyor`);
        continue;
      }
      if (!await isPdfFile(file)) {
        rejected.push(`${file.name}: geçerli bir PDF dosyası değil`);
        continue;
      }
      const fingerprint = makeFingerprint(file);
      const exists = this.documents.some((doc) => doc.fingerprint === fingerprint)
        || this.staged.some((item) => makeFingerprint(item.file) === fingerprint);
      if (exists) {
        rejected.push(`${file.name}: aynı dosya zaten listede`);
        continue;
      }
      accepted.push({
        key: makeId(), file, title: fileStem(file.name), description: '',
        category: this.categories[0] || 'Felsefe'
      });
    }
    this.staged.push(...accepted);
    this.renderStaging();
    const message = [];
    if (accepted.length) message.push(`${accepted.length} PDF içe aktarma listesine eklendi.`);
    if (rejected.length) message.push(rejected.join(' · '));
    this.setMessage(message.join(' '), rejected.length ? 'error' : (accepted.length ? 'success' : ''));
  }

  updateStagedField(event) {
    const field = event.target.dataset.field;
    const key = event.target.dataset.stageKey;
    if (!field || !key) return;
    const item = this.staged.find((entry) => entry.key === key);
    if (!item) return;
    item[field] = field === 'category' ? event.target.value : event.target.value.slice(0, field === 'title' ? 160 : MAX_DESCRIPTION);
  }

  renderStaging() {
    const wrapper = this.elements.pdfStaging;
    wrapper.hidden = this.staged.length === 0;
    this.elements.pdfStagingCount.textContent = `${String(this.staged.length).padStart(2, '0')} DOSYA`;
    this.elements.pdfStagingList.innerHTML = this.staged.map((item) => `
      <div class="pdf-staged-item">
        <div class="pdf-staged-file"><strong title="${escapeHTML(item.file.name)}">${escapeHTML(item.file.name)}</strong><span>${formatBytes(item.file.size)}</span></div>
        <div class="pdf-staged-fields">
          <input type="text" maxlength="160" aria-label="Belge başlığı" data-stage-key="${item.key}" data-field="title" value="${escapeHTML(item.title)}" placeholder="Belge başlığı">
          <select aria-label="Belge kategorisi" data-stage-key="${item.key}" data-field="category">${this.categories.map((category) => `<option value="${escapeHTML(category)}" ${item.category === category ? 'selected' : ''}>${escapeHTML(category)}</option>`).join('')}</select>
          <input type="text" maxlength="${MAX_DESCRIPTION}" aria-label="Kısa not" data-stage-key="${item.key}" data-field="description" value="${escapeHTML(item.description)}" placeholder="Kısa not (isteğe bağlı)">
        </div>
        <button class="pdf-remove-stage" type="button" data-remove-stage="${item.key}" aria-label="${escapeHTML(item.file.name)} dosyasını listeden kaldır">×</button>
      </div>
    `).join('');
    this.elements.savePdfFiles.disabled = this.isSaving || this.staged.length === 0;
  }

  async saveStaged() {
    if (this.isSaving || !this.db || !this.staged.length) return;
    this.isSaving = true;
    this.renderStaging();
    const queue = [...this.staged];
    const savedKeys = new Set();
    let savedCount = 0;
    let failedCount = 0;
    for (let index = 0; index < queue.length; index += 1) {
      const item = queue[index];
      this.setMessage(`${index + 1}/${queue.length}: ${item.file.name} inceleniyor. Büyük belgelerde işlem biraz sürebilir.`);
      try {
        let inspection = { pageCount: null, metadataTitle: '', extractedText: '', indexedPages: 0 };
        let inspectionNote = '';
        try {
          inspection = await inspectPdf(item.file);
          if (inspection.pageCount > MAX_INDEX_PAGES) inspectionNote = `Arama dizini ilk ${MAX_INDEX_PAGES} sayfayla sınırlandırıldı.`;
          else if (!inspection.extractedText) inspectionNote = 'Belgede seçilebilir metin bulunamadı; taranmış sayfalar için OCR gerekir.';
        } catch (error) {
          inspectionNote = 'PDF.js ile metin okunamadı; dosya yine de arşivlendi. Yerleşik görüntüleyiciyle açmayı deneyebilirsin.';
          console.warn('PDF metadata/text extraction failed:', error);
        }
        const title = (item.title.trim() && item.title.trim() !== fileStem(item.file.name))
          ? item.title.trim()
          : (inspection.metadataTitle || item.title.trim() || fileStem(item.file.name));
        const record = {
          id: makeId(), fingerprint: makeFingerprint(item.file), fileName: item.file.name,
          title: title.slice(0, 160), description: item.description.trim().slice(0, MAX_DESCRIPTION),
          category: this.categories.includes(item.category) ? item.category : this.categories[0],
          size: item.file.size, pageCount: inspection.pageCount,
          indexedPages: inspection.indexedPages, extractedText: inspection.extractedText,
          file: item.file.slice(0, item.file.size, 'application/pdf'), createdAt: new Date().toISOString(),
          inspectionNote,
        };
        const duplicate = this.documents.find((doc) => doc.fingerprint === record.fingerprint);
        if (duplicate) {
          savedKeys.add(item.key);
          continue;
        }
        await dbRequest(this.db, 'readwrite', (store) => store.add(record));
        this.documents.unshift(record);
        savedKeys.add(item.key);
        savedCount += 1;
      } catch (error) {
        failedCount += 1;
        console.error('Could not save PDF:', error);
        this.setMessage(`${item.file.name} kaydedilemedi: ${error?.name === 'QuotaExceededError' ? 'tarayıcı depolama alanı dolu' : (error.message || 'bilinmeyen hata')}`, 'error');
      }
    }
    this.staged = this.staged.filter((item) => !savedKeys.has(item.key));
    this.isSaving = false;
    this.renderStaging();
    this.renderDocuments();
    await this.updateStorageInfo();
    if (savedCount && !failedCount) this.setMessage(`${savedCount} PDF arşive eklendi. Dosyalar bu tarayıcıda saklanıyor.`, 'success');
    else if (savedCount || failedCount) this.setMessage(`${savedCount} belge kaydedildi, ${failedCount} belge kaydedilemedi. Kalanları tekrar deneyebilirsin.`, failedCount ? 'error' : 'success');
    else this.setMessage('Yeni belge eklenmedi. Dosyalar zaten arşivde olabilir.', '');
  }

  async refresh() {
    this.documents = await dbRequest(this.db, 'readonly', (store) => store.getAll());
    this.documents.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    this.renderDocuments();
    await this.updateStorageInfo();
  }

  renderDocuments() {
    const query = normalizeSearch(this.elements.pdfSearchInput.value.trim());
    const category = this.elements.pdfCategoryFilter.value || 'Tümü';
    const filtered = this.documents.filter((doc) => {
      const categoryMatch = category === 'Tümü' || doc.category === category;
      const haystack = normalizeSearch(`${doc.title} ${doc.description} ${doc.category} ${doc.fileName} ${doc.extractedText || ''}`);
      return categoryMatch && haystack.includes(query);
    });
    this.elements.pdfGrid.innerHTML = filtered.map((doc) => `
      <article class="pdf-card">
        <div class="pdf-card-top"><span class="pdf-card-category">${escapeHTML(doc.category)}</span><span>${doc.pageCount ? `${doc.pageCount} SAYFA` : 'PDF'}</span></div>
        <div class="pdf-card-glyph" aria-hidden="true">PDF</div>
        <h4 title="${escapeHTML(doc.title)}">${escapeHTML(doc.title)}</h4>
        <p class="pdf-card-description">${escapeHTML(doc.description || doc.inspectionNote || 'ÆTHER kişisel PDF arşivine eklendi.')}</p>
        <div class="pdf-card-meta"><span>${formatBytes(doc.size)}</span><span>${this.formatDate(doc.createdAt)}</span></div>
        <div class="pdf-card-actions">
          <button type="button" data-action="open" data-id="${doc.id}">Oku ↗</button>
          <button type="button" data-action="download" data-id="${doc.id}">İndir ↓</button>
          <button type="button" data-action="delete" data-id="${doc.id}" aria-label="${escapeHTML(doc.title)} belgesini sil">×</button>
        </div>
      </article>
    `).join('');
    this.elements.pdfTotalCount.textContent = String(this.documents.length).padStart(2, '0');
    this.elements.pdfArchiveCount.textContent = `${String(filtered.length).padStart(2, '0')} / ${String(this.documents.length).padStart(2, '0')} BELGE`;
    this.elements.pdfEmptyState.hidden = filtered.length > 0;
    if (!this.documents.length) {
      this.elements.pdfEmptyState.innerHTML = '<strong>Arşiv henüz boş.</strong>İlk PDF dosyanı yukarıdan ekleyerek kişisel kütüphaneni oluşturmaya başlayabilirsin.';
    } else if (!filtered.length) {
      this.elements.pdfEmptyState.innerHTML = '<strong>Eşleşen belge bulunamadı.</strong>Arama ifadesini veya kategori filtresini değiştirebilirsin.';
    }
  }

  formatDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'TARİH YOK';
    return new Intl.DateTimeFormat('tr-TR', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
  }

  async handleCardAction(event) {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const documentRecord = this.documents.find((doc) => doc.id === button.dataset.id);
    if (!documentRecord) return;
    const action = button.dataset.action;
    if (action === 'open') this.openViewer(documentRecord);
    if (action === 'download') this.downloadDocument(documentRecord);
    if (action === 'delete') await this.deleteDocument(documentRecord);
  }

  openViewer(doc) {
    this.releaseViewerUrl();
    this.currentObjectUrl = URL.createObjectURL(doc.file);
    this.elements.pdfViewerTitle.textContent = doc.title;
    this.elements.pdfViewerFrame.src = this.currentObjectUrl;
    this.elements.pdfViewerDownload.href = this.currentObjectUrl;
    this.elements.pdfViewerDownload.download = doc.fileName || `${doc.title}.pdf`;
    this.elements.pdfViewerDialog.showModal();
  }

  closeViewer() {
    if (this.elements.pdfViewerDialog.open) this.elements.pdfViewerDialog.close();
    else this.releaseViewerUrl();
  }

  releaseViewerUrl() {
    this.elements.pdfViewerFrame.removeAttribute('src');
    this.elements.pdfViewerDownload.removeAttribute('href');
    if (this.currentObjectUrl) URL.revokeObjectURL(this.currentObjectUrl);
    this.currentObjectUrl = null;
  }

  downloadDocument(doc) {
    const url = URL.createObjectURL(doc.file);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = doc.fileName || `${doc.title}.pdf`;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  async deleteDocument(doc) {
    if (!window.confirm(`“${doc.title}” belgesi bu tarayıcının arşivinden silinsin mi?`)) return;
    try {
      await dbRequest(this.db, 'readwrite', (store) => store.delete(doc.id));
      this.documents = this.documents.filter((item) => item.id !== doc.id);
      this.renderDocuments();
      await this.updateStorageInfo();
      this.setMessage(`“${doc.title}” arşivden silindi.`, 'success');
    } catch (error) {
      this.setMessage(`Belge silinemedi: ${error.message}`, 'error');
    }
  }

  async updateStorageInfo() {
    this.elements.pdfTotalCount.textContent = String(this.documents.length).padStart(2, '0');
    if (!navigator.storage?.estimate) {
      const total = this.documents.reduce((sum, doc) => sum + (doc.size || 0), 0);
      this.elements.pdfStorageUsed.textContent = formatBytes(total);
      this.elements.pdfStorageNote.textContent = 'Tarayıcı depolama kotası bu tarayıcıda görüntülenemiyor.';
      return;
    }
    try {
      const estimate = await navigator.storage.estimate();
      const usage = estimate.usage || 0;
      const quota = estimate.quota || 0;
      this.elements.pdfStorageUsed.textContent = formatBytes(usage);
      const percent = quota > 0 ? Math.min(100, (usage / quota) * 100) : 0;
      this.elements.pdfStorageBar.style.width = `${percent.toFixed(1)}%`;
      this.elements.pdfStorageNote.textContent = quota
        ? `Yaklaşık ${formatBytes(quota - usage)} kullanılabilir alan · tarayıcı tahmini`
        : 'Depolama bilgisi tarayıcı tarafından paylaşılmadı.';
    } catch {
      this.elements.pdfStorageNote.textContent = 'Depolama alanı bilgisi alınamadı.';
    }
  }

  async exportBackup() {
    if (!this.documents.length) {
      this.setMessage('Yedeklenecek PDF bulunmuyor.', '');
      return;
    }
    if (!window.confirm(`${this.documents.length} PDF ve arşiv bilgileri tek bir JSON yedeğine dönüştürülecek. Büyük arşivlerde yedek dosyası da büyük olabilir. Devam edilsin mi?`)) return;
    const button = this.elements.exportPdfBackup;
    button.disabled = true;
    const backup = { format: BACKUP_FORMAT, version: 1, exportedAt: new Date().toISOString(), documents: [] };
    try {
      for (let index = 0; index < this.documents.length; index += 1) {
        const doc = this.documents[index];
        this.setMessage(`Yedek hazırlanıyor: ${index + 1}/${this.documents.length}`);
        backup.documents.push({
          fileName: doc.fileName, title: doc.title, description: doc.description,
          category: doc.category, size: doc.size, pageCount: doc.pageCount,
          indexedPages: doc.indexedPages, extractedText: doc.extractedText,
          createdAt: doc.createdAt, inspectionNote: doc.inspectionNote,
          data: toBase64(await doc.file.arrayBuffer()),
        });
      }
      const blob = new Blob([JSON.stringify(backup)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `aether-pdf-yedegi-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
      this.setMessage('PDF arşiv yedeği indirildi. Güvenli bir yerde sakla.', 'success');
    } catch (error) {
      this.setMessage(`Yedek oluşturulamadı: ${error.message || 'beklenmeyen hata'}`, 'error');
    } finally {
      button.disabled = false;
    }
  }

  async importBackup(file) {
    if (!this.db) return;
    if (file.size > 300 * 1024 * 1024) {
      this.setMessage('Yedek dosyası 300 MB sınırını aşıyor.', 'error');
      return;
    }
    try {
      const backup = JSON.parse(await file.text());
      if (backup?.format !== BACKUP_FORMAT || backup?.version !== 1 || !Array.isArray(backup.documents)) {
        throw new Error('Bu dosya geçerli bir ÆTHER PDF yedeği değil.');
      }
      if (backup.documents.length > 500) throw new Error('Yedekte izin verilenden fazla belge var.');
      let imported = 0;
      let skipped = 0;
      const existing = await dbRequest(this.db, 'readonly', (store) => store.getAll());
      const existingFingerprints = new Set(existing.map((doc) => `${doc.fileName}::${doc.size}`));
      for (let index = 0; index < backup.documents.length; index += 1) {
        const item = backup.documents[index];
        this.setMessage(`Yedek geri yükleniyor: ${index + 1}/${backup.documents.length}`);
        if (!item || typeof item.data !== 'string' || typeof item.fileName !== 'string') { skipped += 1; continue; }
        const bytes = fromBase64(item.data);
        if (bytes.length > MAX_FILE_BYTES || new TextDecoder().decode(bytes.subarray(0, 5)) !== '%PDF-') { skipped += 1; continue; }
        const fileBlob = new Blob([bytes], { type: 'application/pdf' });
        const category = this.categories.includes(item.category) ? item.category : this.categories[0];
        const fingerprint = makeFingerprint({ name: item.fileName, size: fileBlob.size, lastModified: 0 });
        const duplicateKey = `${item.fileName}::${fileBlob.size}`;
        if (existingFingerprints.has(duplicateKey)) { skipped += 1; continue; }
        const record = {
          id: makeId(), fingerprint, fileName: item.fileName.slice(0, 255),
          title: String(item.title || fileStem(item.fileName)).slice(0, 160),
          description: String(item.description || '').slice(0, MAX_DESCRIPTION), category,
          size: fileBlob.size, pageCount: Number.isInteger(item.pageCount) ? item.pageCount : null,
          indexedPages: Number.isInteger(item.indexedPages) ? item.indexedPages : 0,
          extractedText: String(item.extractedText || '').slice(0, MAX_INDEX_CHARS),
          file: fileBlob, createdAt: item.createdAt || new Date().toISOString(),
          inspectionNote: String(item.inspectionNote || ''),
        };
        await dbRequest(this.db, 'readwrite', (store) => store.add(record));
        this.documents.unshift(record);
        existingFingerprints.add(duplicateKey);
        imported += 1;
      }
      this.documents.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      this.renderDocuments();
      await this.updateStorageInfo();
      this.setMessage(`Yedek geri yüklendi: ${imported} belge eklendi, ${skipped} belge atlandı.`, imported ? 'success' : '');
    } catch (error) {
      this.setMessage(`Yedek okunamadı: ${error.message || 'geçersiz dosya'}`, 'error');
    }
  }
}

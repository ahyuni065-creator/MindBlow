/* Modern & modular script for the mental health site
   - populates question panels
   - handles tabs, scoring, save/download
   - ruang cerita (localStorage)
   - theme switch
*/

(() => {
  // ---------- DATA ----------
  const sampleQs = {
    stres: [ /* 15 items */ 
      "Saya merasa mudah marah atau tersinggung.",
      "Saya sulit rileks.",
      "Saya merasa tertekan dengan tuntutan sehari-hari.",
      "Pikiran saya sering berputar tanpa henti.",
      "Saya merasa lelah karena beban pikiran.",
      "Saya mudah terganggu oleh hal kecil.",
      "Saya merasa tidak sabar.",
      "Saya khawatir tidak bisa menyelesaikan tugas.",
      "Saya sering merasa cemas tanpa alasan jelas.",
      "Tidur saya terganggu karena pikiran.",
      "Saya merasa tegang otot atau sakit kepala karena stres.",
      "Saya sulit berkonsentrasi.",
      "Saya khawatir berlebihan tentang masa depan.",
      "Saya merasa kewalahan ketika banyak tugas.",
      "Saya sulit menenangkan diri setelah kejadian menegangkan."
    ],
    kecemasan: [
      "Saya sering merasa cemas tanpa alasan yang jelas.",
      "Saya khawatir berlebihan terhadap hal kecil.",
      "Saya merasa gelisah di keramaian.",
      "Saya sulit tidur karena pikiran cemas.",
      "Saya khawatir tentang kesehatan saya terus-menerus.",
      "Saya merasa napas cepat saat cemas.",
      "Saya menghindari situasi karena takut cemas.",
      "Saya merasa ada yang tidak terkendali.",
      "Saya sering memikirkan kemungkinan terburuk.",
      "Saya sulit menenangkan diri saat khawatir."
    ],
    kebahagiaan: [
      "Saya merasa puas dengan hidup saya saat ini.",
      "Saya mudah merasakan kebahagiaan dalam hal sederhana.",
      "Saya merasa memiliki tujuan yang memotivasi.",
      "Saya merasa dekat dan terhubung dengan orang lain.",
      "Saya menikmati waktu sendirian tanpa merasa sedih.",
      "Saya sering tersenyum tanpa alasan khusus.",
      "Saya bersyukur atas hal-hal kecil setiap hari.",
      "Saya merasa optimis tentang masa depan."
    ],
    keseimbangan: [
      "Saya merasa pekerjaan dan kehidupan pribadi seimbang.",
      "Saya cukup tidur dan istirahat.",
      "Saya punya waktu untuk hobi dan rekreasi.",
      "Saya menjaga pola makan yang baik.",
      "Saya meluangkan waktu untuk olahraga.",
      "Saya merasa hubungan sosial saya sehat.",
      "Saya memiliki waktu untuk refleksi diri.",
      "Saya bisa mengelola stres secara rutin.",
      "Saya merasa punya dukungan saat sulit.",
      "Saya memberi waktu untuk pengembangan diri.",
      "Saya merasa bebas dari beban finansial yang berlebihan.",
      "Saya menikmati kegiatan yang menenangkan."
    ]
  };

  // ---------- DOM ----------
  const toggleTestBtn = document.getElementById('toggle-test-btn');
  const testArea = document.getElementById('test-area');
  const panelsContainer = document.querySelector('.panels');
  const tabs = Array.from(document.querySelectorAll('.tab'));
  const hasilArea = document.getElementById('hasil-area');
  const hasilTitle = document.getElementById('hasil-title');
  const hasilEmoji = document.getElementById('hasil-emoji');
  const hasilScore = document.getElementById('hasil-score');
  const hasilInterpret = document.getElementById('hasil-interpretasi');
  const saveLocalBtn = document.getElementById('saveLocal');
  const downloadBtn = document.getElementById('downloadResult');

  const storyForm = document.getElementById('story-form');
  const storyTextarea = document.getElementById('story-textarea');
  const topicSelect = document.getElementById('topic-select');
  const storiesList = document.getElementById('stories-list');
  const responseMessage = document.getElementById('response-message');
  const responseTitle = document.getElementById('response-title');
  const responseText = document.getElementById('response-text');
  const closeResponseBtn = document.getElementById('close-response');
  const clearStoriesBtn = document.getElementById('clearStories');

  const themeSelect = document.getElementById('theme-select');
  const body = document.body;
  const yearEl = document.getElementById('year');

  // ---------- UTIL ----------
  function qs(selector, parent = document) { return parent.querySelector(selector); }
  function qsa(selector, parent = document) { return Array.from(parent.querySelectorAll(selector)); }

  function setYear(){ yearEl.textContent = new Date().getFullYear(); }

  // ---------- THEME ----------
  function applyTheme(key){
    body.classList.remove('theme-mint','theme-pink','theme-blue','theme-purple','theme-rainbow');
    switch(key){
      case 'pink': body.classList.add('theme-pink'); break;
      case 'blue': body.classList.add('theme-blue'); break;
      case 'purple': body.classList.add('theme-purple'); break;
      case 'rainbow': body.classList.add('theme-rainbow'); break;
      default: body.classList.add('theme-mint');
    }
    // persist
    try { localStorage.setItem('mh_theme', key); } catch(e){}
  }

  // ---------- RENDER TEST PANELS ----------
  const testDefs = [
    { key: 'stres', label:'stres', count:15 },
    { key: 'kecemasan', label:'kecemasan', count:10 },
    { key: 'kebahagiaan', label:'kebahagiaan', count:8 },
    { key: 'keseimbangan', label:'keseimbangan', count:12 }
  ];

  function createPanel(def){
    const panel = document.createElement('section');
    panel.className = 'test-panel';
    panel.dataset.testpanel = def.key;

    const form = document.createElement('form');
    form.className = 'test-form';
    form.dataset.questions = def.count;
    form.setAttribute('aria-label', `Form ${def.label}`);
    // questions grid
    const grid = document.createElement('div');
    grid.className = 'questions-grid';

    const qArr = sampleQs[def.key] || [];
    for(let i=0;i<def.count;i++){
      const qText = qArr[i % qArr.length] || `Pertanyaan ${i+1}`;
      const item = document.createElement('div');
      item.className = 'question-item';
      item.innerHTML = `
        <label for="${def.key}-q${i+1}">${i+1}. ${qText}</label>
        <div class="score-control">
          <input type="number" id="${def.key}-q${i+1}" name="${def.key}-q${i+1}" required min="1" max="5" value="1" aria-label="Skor ${i+1}">
          <small class="muted">(1-5)</small>
        </div>
      `;
      grid.appendChild(item);
    }

    const actions = document.createElement('div');
    actions.style.display = 'flex';
    actions.style.gap = '8px';
    actions.style.marginTop = '10px';

    const submit = document.createElement('button');
    submit.type = 'submit';
    submit.className = 'btn';
    submit.textContent = 'Lihat Hasil';

    const reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'btn ghost btn-reset';
    reset.textContent = 'Reset';

    actions.appendChild(submit);
    actions.appendChild(reset);

    form.appendChild(grid);
    form.appendChild(actions);

    panel.appendChild(form);
    return panel;
  }

  function renderPanels(){
    panelsContainer.innerHTML = '';
    testDefs.forEach((d,i) => {
      const p = createPanel(d);
      if(i===0) p.classList.add('active');
      panelsContainer.appendChild(p);
    });
  }

  // ---------- TAB SWITCH ----------
  function switchTab(key){
    tabs.forEach(t => {
      const selected = t.dataset.test === key;
      t.classList.toggle('active', selected);
      const panel = document.querySelector(`.test-panel[data-testpanel="${t.dataset.test}"]`);
      if(panel) panel.classList.toggle('active', selected);
    });
    // hide hasil when switching
    hasilArea.hidden = true;
  }

  // ---------- INTERPRETATION ----------
  function interpretResult(total, questions, testKey){
    const max = questions * 5;
    if(testKey === 'kebahagiaan'){
      const min = questions * 1;
      const happyPercent = Math.round(((total - min) / (max - min)) * 100);
      if(happyPercent >= 80) return { emoji:'🤩', title:'Sangat Bahagia', interp:'Kamu merasa sangat bahagia. Pertahankan kebiasaan positif.', percent: happyPercent };
      if(happyPercent >= 50) return { emoji:'😊', title:'Cukup Bahagia', interp:'Cukup bahagia — terus asah kebiasaan yang membuatmu senang.', percent: happyPercent };
      return { emoji:'😕', title:'Kurang Bahagia', interp:'Pertimbangkan aktivitas bermakna dan dukungan sosial.', percent: happyPercent };
    } else {
      const healthyPercent = Math.round(((max - total) / max) * 100);
      if(testKey === 'stres'){
        if(healthyPercent >= 80) return { emoji:'😌', title:'Stres Rendah', interp:'Mekanisme koping baik — pertahankan.', percent: healthyPercent };
        if(healthyPercent >= 50) return { emoji:'🙂', title:'Stres Sedang', interp:'Coba teknik relaksasi rutin.', percent: healthyPercent };
        return { emoji:'😟', title:'Stres Tinggi', interp:'Pertimbangkan berbicara dengan profesional.', percent: healthyPercent };
      }
      if(testKey === 'kecemasan'){
        if(healthyPercent >= 80) return { emoji:'😊', title:'Kecemasan Rendah', interp:'Kecemasan rendah — baik.', percent: healthyPercent };
        if(healthyPercent >= 50) return { emoji:'😐', title:'Kecemasan Sedang', interp:'Kurangi stimulan, coba napas terkontrol.', percent: healthyPercent };
        return { emoji:'😰', title:'Kecemasan Tinggi', interp:'Cari dukungan profesional jika perlu.', percent: healthyPercent };
      }
      if(testKey === 'keseimbangan'){
        if(healthyPercent >= 80) return { emoji:'🌿', title:'Seimbang', interp:'Kehidupan seimbang — jaga konsistensi.', percent: healthyPercent };
        if(healthyPercent >= 50) return { emoji:'⚖️', title:'Cukup Seimbang', interp:'Atur ulang prioritas untuk perbaikan.', percent: healthyPercent };
        return { emoji:'🔄', title:'Kurang Seimbang', interp:'Mulailah rutinitas kecil: tidur & olahraga.', percent: healthyPercent };
      }
      return { emoji:'🙂', title:'Hasil', interp:'Interpretasi umum.', percent: healthyPercent };
    }
  }

  // ---------- FORM HANDLING (delegated) ----------
  function attachFormHandlers(){
    panelsContainer.addEventListener('submit', (e) => {
      e.preventDefault();
      const form = e.target;
      if(!form.matches('.test-form')) return;
      const inputs = qsa('input[type="number"]', form);
      let total = 0; let valid = true;
      inputs.forEach(inp => {
        const v = parseInt(inp.value,10);
        if(isNaN(v) || v < 1 || v > 5){ inp.style.border = '2px solid #ff6b6b'; valid = false; }
        else { inp.style.border = '1px solid rgba(0,0,0,0.06)'; total += v; }
      });
      if(!valid) { alert('Isi semua pertanyaan dengan nilai 1 sampai 5.'); return; }

      const panel = form.closest('.test-panel');
      const testKey = panel.dataset.testpanel;
      const questions = inputs.length;
      const res = interpretResult(total, questions, testKey);

      hasilArea.hidden = false;
      hasilTitle.textContent = `${res.title} — ${testKey.charAt(0).toUpperCase()+testKey.slice(1)}`;
      hasilEmoji.textContent = res.emoji;
      hasilScore.textContent = `Skor kesehatan: ${res.percent}%`;
      hasilInterpret.textContent = res.interp;

      // store last result
      hasilArea.dataset.lastResult = JSON.stringify({
        testKey, total, questions, ...res, timestamp: new Date().toISOString()
      });

      hasilArea.scrollIntoView({behavior:'smooth'});
    });

    // reset handler
    panelsContainer.addEventListener('click', (e) => {
      if(e.target.closest('.btn-reset')){
        const form = e.target.closest('.test-panel').querySelector('.test-form');
        qsa('input[type="number"]', form).forEach(i => { i.value = 1; i.style.border = '1px solid rgba(0,0,0,0.06)'; });
        hasilArea.hidden = true;
      }
    });
  }

  // ---------- SAVE / DOWNLOAD ----------
  function saveResultLocal(){
    const last = hasilArea.dataset.lastResult;
    if(!last){ alert('Belum ada hasil untuk disimpan.'); return; }
    try{
      const arr = JSON.parse(localStorage.getItem('mh_results') || '[]');
      arr.push(JSON.parse(last));
      localStorage.setItem('mh_results', JSON.stringify(arr));
      alert('Hasil tersimpan di localStorage.');
    } catch(e){ alert('Gagal menyimpan hasil.'); console.error(e); }
  }
  function downloadResult(){
    const last = hasilArea.dataset.lastResult;
    if(!last){ alert('Belum ada hasil untuk didownload.'); return; }
    const d = JSON.parse(last);
    const content = `Hasil Tes: ${d.testKey}\nWaktu: ${d.timestamp}\nSkor: ${d.percent}%\nInterpretasi: ${d.interp}\nEmoji: ${d.emoji}\n`;
    const blob = new Blob([content], {type:'text/plain'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `hasil-${d.testKey}.txt`; document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  }

  // ---------- TAB CLICK ----------
  function attachTabs(){
    tabs.forEach(t => {
      t.addEventListener('click', () => {
        const key = t.dataset.test;
        switchTab(key);
      });
      // keyboard
      t.addEventListener('keydown', (e) => {
        if(e.key === 'ArrowRight' || e.key === 'ArrowLeft'){
          e.preventDefault();
          const idx = tabs.indexOf(t);
          const dir = e.key === 'ArrowRight' ? 1 : -1;
          const next = (idx + dir + tabs.length) % tabs.length;
          tabs[next].focus();
        }
        if(e.key === 'Enter' || e.key === ' ') t.click();
      });
    });
  }

  // ---------- TOGGLE TEST AREA ----------
  toggleTestBtn.addEventListener('click', () => {
    const hidden = testArea.hasAttribute('hidden');
    if(hidden){
      testArea.hidden = false;
      toggleTestBtn.textContent = 'Sembunyikan Tes ▴';
      toggleTestBtn.setAttribute('aria-expanded','true');
      testArea.scrollIntoView({behavior:'smooth'});
    } else {
      testArea.hidden = true;
      toggleTestBtn.textContent = 'Mulai Tes ▾';
      toggleTestBtn.setAttribute('aria-expanded','false');
    }
  });

  // ---------- RUANG CERITA (localStorage) ----------
  const SAMPLE_RESPONSES = {
    pribadi: { title: "Penyemangat Diri", text: "Menerima perasaan adalah langkah berani. Beri dirimu waktu dan istirahat yang cukup." },
    pekerjaan: { title: "Tentang Pekerjaan", text: "Coba pecah tugas jadi bagian kecil. Istirahat singkat membantu fokus kembali." },
    keluarga: { title: "Soal Keluarga", text: "Fokus pada hal yang bisa kamu kontrol. Komunikasi jujur dapat membantu." },
    hubungan: { title: "Soal Hubungan", text: "Tetapkan batas sehat dan jujur pada perasaanmu. Mencari dukungan adalah tanda kuat." },
    umum: { title: "Respon Umum", text: "Terima kasih sudah berbagi. Kamu tidak sendiri dalam menghadapi perasaan ini." }
  };

  function getStories(){ try { return JSON.parse(localStorage.getItem('user_stories_v2') || '[]'); }catch(e){ return []; } }
  function saveStories(s){ try { localStorage.setItem('user_stories_v2', JSON.stringify(s)); } catch(e){ console.error(e);} }

  function renderStories(){
    const stories = getStories();
    storiesList.innerHTML = '';
    if(!stories.length){
      storiesList.innerHTML = '<p class="muted">Belum ada cerita tersimpan.</p>';
      return;
    }
    // newest first
    const reversed = stories.slice().reverse();
    reversed.forEach((s, idx) => {
      const item = document.createElement('div');
      item.className = 'story-item';
      const date = new Date(s.timestamp).toLocaleString('id-ID', { year:'numeric', month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' });
      item.innerHTML = `
        <div class="story-meta"><strong>[${s.topic}]</strong><span class="muted">${date}</span></div>
        <div class="story-content">${escapeHtml(s.content.length > 160 ? s.content.slice(0,160) + '...' : s.content)}</div>
        <div style="margin-top:8px; display:flex; gap:8px;">
          <button class="btn view-story" data-index="${stories.length - 1 - idx}">Lihat</button>
          <button class="btn ghost delete-story" data-index="${stories.length - 1 - idx}">Hapus</button>
        </div>
      `;
      storiesList.appendChild(item);
    });
  }

  function escapeHtml(s){ return s.replace(/[&<>"']/g, (m)=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' })[m]); }

  function viewStory(index){
    const stories = getStories();
    const story = stories[index];
    if(!story) return alert('Cerita tidak ditemukan.');
    responseTitle.textContent = `Cerita (${new Date(story.timestamp).toLocaleDateString()})`;
    responseText.innerHTML = `<em>${escapeHtml(story.content)}</em><hr><strong>${story.response.title}</strong><p>${story.response.text}</p>`;
    responseMessage.hidden = false;
    responseMessage.scrollIntoView({behavior:'smooth'});
  }

  function deleteStory(index){
    if(!confirm('Hapus cerita ini?')) return;
    const arr = getStories();
    arr.splice(index,1);
    saveStories(arr);
    renderStories();
    responseMessage.hidden = true;
  }

  function clearAllStories(){
    if(!confirm('Hapus semua cerita tersimpan?')) return;
    localStorage.removeItem('user_stories_v2');
    renderStories();
    responseMessage.hidden = true;
  }

  // story form handler
  storyForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const content = storyTextarea.value.trim();
    const topic = topicSelect.value;
    if(!topic) return alert('Pilih topik.');
    if(content.length < 20) return alert('Cerita terlalu pendek (min 20 karakter).');
    const response = SAMPLE_RESPONSES[topic] || SAMPLE_RESPONSES['umum'];
    const stories = getStories();
    stories.push({ timestamp: Date.now(), topic, content, response });
    saveStories(stories);
    storyTextarea.value = '';
    topicSelect.value = '';
    // show immediate response
    responseTitle.textContent = response.title;
    responseText.textContent = response.text;
    responseMessage.hidden = false;
    renderStories();
  });

  // delegated actions for view/delete
  storiesList.addEventListener('click', (e) => {
    if(e.target.closest('.view-story')) {
      const idx = parseInt(e.target.dataset.index,10); viewStory(idx);
    } else if(e.target.closest('.delete-story')) {
      const idx = parseInt(e.target.dataset.index,10); deleteStory(idx);
    }
  });

  closeResponseBtn && closeResponseBtn.addEventListener('click', () => { responseMessage.hidden = true; });

  clearStoriesBtn && clearStoriesBtn.addEventListener('click', clearAllStories);

  // ---------- INITIALIZATION ----------
  function init(){
    setYear();

    // theme
    const savedTheme = localStorage.getItem('mh_theme') || 'mint';
    themeSelect.value = savedTheme;
    applyTheme(savedTheme);
    themeSelect.addEventListener('change', (e) => applyTheme(e.target.value));

    // render panels & attach handlers
    renderPanels();
    attachFormHandlers();
    attachTabs();

    // attach save/download
    saveLocalBtn.addEventListener('click', saveResultLocal);
    downloadBtn.addEventListener('click', downloadResult);

    // toggle tab click on initial elements
    document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => {
      switchTab(t.dataset.test);
    }));

    // render stories
    renderStories();

    // set initial state for tabs/panels
    switchTab('stres');
  }

  // run
  document.addEventListener('DOMContentLoaded', init);

})();

/* Phase 2: owner operations tools. Uses existing Supabase tables only. */
(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const say = (node, message, bad=false) => { if(node){ node.textContent=message; node.dataset.state=bad?'error':'ok'; } };

  function downloadCsv(rows, filename) {
    if (!rows.length) return;
    const csv = '\uFEFF' + rows.map(row => row.map(value => '"' + String(value ?? '').replace(/"/g,'""') + '"').join(',')).join('\r\n');
    const blob = new Blob([csv], {type:'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href=url; a.download=filename; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function loadOperations() {
    if (location.pathname.split('/').pop() !== 'admin.html' || !window.sb) return;
    const {data:authData} = await sb.auth.getUser();
    if (!authData?.user) return;
    const {data:me,error:meError} = await sb.from('profiles').select('role').eq('id',authData.user.id).maybeSingle();
    if (meError || !me || !['owner','admin'].includes(me.role)) return;

    const section = $('main.dashboard > section');
    if (!section || $('#admin-operations')) return;
    const panel = document.createElement('section');
    panel.id='admin-operations';
    panel.className='card admin-section operations-panel';
    panel.innerHTML = `
      <div class="admin-section-head"><div><span class="eyebrow">مركز المتابعة</span><h2>أدوات الإدارة والتقارير</h2><p class="muted">ملخصات مباشرة من بيانات المنصة الحالية.</p></div><button class="btn light" id="refresh-operations" type="button">تحديث البيانات</button></div>
      <div class="operations-stats" id="operations-stats"><div class="operation-tile"><small>جاري التحميل</small><strong>—</strong></div></div>
      <div class="operations-actions"><button class="btn" id="export-students" type="button">تصدير قائمة الطلاب CSV</button><button class="btn light" id="export-progress" type="button">تصدير تقرير التقدم CSV</button></div>
      <p class="operations-message" id="operations-message" role="status"></p>
      <div class="operations-subpanel"><h3>ملخص أدوار الحسابات</h3><div id="role-summary" class="role-summary">جارٍ قراءة الأدوار...</div><p class="muted">تغيير الأدوار يحتاج سياسات صلاحيات مؤكدة داخل قاعدة البيانات؛ لذلك لا نفتح تعديل الأدوار من الواجهة وحدها.</p></div>
      <div class="operations-subpanel"><h3>إعدادات العرض على هذا الجهاز</h3><p class="muted">التفضيلات التالية تخص المتصفح الحالي ولا تغيّر إعدادات الموقع لكل الزوار.</p><div class="operations-actions"><button class="btn light" id="toggle-admin-theme" type="button">تبديل الوضع الفاتح / الداكن</button><button class="btn light" id="reset-admin-theme" type="button">إعادة الوضع الافتراضي</button></div><p class="muted" id="theme-state"></p></div>`;
    const stats = $('.stats', section);
    if (stats) stats.insertAdjacentElement('afterend', panel); else section.prepend(panel);

    const message=$('#operations-message'), statsHost=$('#operations-stats'), rolesHost=$('#role-summary');
    let cachedStudents=[], cachedProgress=[];
    async function refresh() {
      say(message,'جارٍ تحديث المؤشرات...');
      const [students, progress, exams, requests] = await Promise.all([
        sb.from('profiles').select('id,full_name,email,phone,grade_level,education_year,role,created_at').eq('role','student').order('created_at',{ascending:false}),
        sb.from('lesson_progress').select('student_id,completed'),
        sb.from('exam_attempts').select('student_id,score'),
        sb.from('subscription_requests').select('id,status')
      ]);
      if (students.error) { say(message,'تعذر قراءة الطلاب: '+students.error.message,true); return; }
      cachedStudents=students.data||[]; cachedProgress=progress.data||[];
      const done=cachedProgress.filter(x=>x.completed).length;
      const completion=cachedProgress.length?Math.round(done/cachedProgress.length*100):0;
      const examCount=exams.error?null:(exams.data||[]).length;
      const pending=requests.error?null:(requests.data||[]).filter(x=>x.status==='pending').length;
      statsHost.innerHTML=[
        ['إجمالي الطلاب',cachedStudents.length],
        ['سجلات الدروس المكتملة',done],
        ['نسبة إكمال سجلات الدروس',completion+'%'],
        ['محاولات الامتحان',examCount===null?'غير متاح':examCount],
        ['طلبات اشتراك معلقة',pending===null?'غير متاح':pending]
      ].map(x=>'<div class="operation-tile"><small>'+esc(x[0])+'</small><strong>'+esc(x[1])+'</strong></div>').join('');
      const allProfiles=await sb.from('profiles').select('role');
      if (allProfiles.error) rolesHost.textContent='تعذر قراءة توزيع الأدوار: '+allProfiles.error.message;
      else {
        const counts={}; (allProfiles.data||[]).forEach(x=>{const role=x.role||'غير محدد';counts[role]=(counts[role]||0)+1;});
        rolesHost.innerHTML=Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([role,count])=>'<span class="role-chip"><b>'+esc(role)+'</b><strong>'+count+'</strong></span>').join('')||'لا توجد حسابات.';
      }
      say(message, (progress.error?'بيانات تقدم الدروس غير متاحة. ':'')+(exams.error?'بيانات الامتحانات غير متاحة. ':'')+(requests.error?'بيانات الاشتراكات غير متاحة. ':'')+'تم تحديث البيانات المتاحة.');
    }
    $('#refresh-operations').addEventListener('click',refresh);
    $('#export-students').addEventListener('click',()=>{
      if(!cachedStudents.length){say(message,'لا توجد بيانات طلاب لتصديرها.',true);return;}
      downloadCsv([['الاسم','البريد','الهاتف','الصف','الدور','تاريخ التسجيل'],...cachedStudents.map(x=>[x.full_name,x.email,x.phone,x.grade_level||x.education_year,x.role,x.created_at])],'altekamel-students.csv');
      say(message,'تم تجهيز ملف الطلاب للتنزيل.');
    });
    $('#export-progress').addEventListener('click',()=>{
      if(!cachedStudents.length){say(message,'حدّث البيانات أولًا ولا توجد بيانات طلاب.',true);return;}
      const map={}; cachedProgress.forEach(x=>{map[x.student_id]??={total:0,done:0};map[x.student_id].total++;if(x.completed)map[x.student_id].done++;});
      downloadCsv([['الطالب','البريد','الدروس المكتملة','إجمالي سجلات الدروس','نسبة الإنجاز'],...cachedStudents.map(x=>{const p=map[x.id]||{done:0,total:0};return [x.full_name,x.email,p.done,p.total,p.total?Math.round(p.done/p.total*100)+'%':'0%'];})],'altekamel-student-progress.csv');
      say(message,'تم تجهيز تقرير تقدم الطلاب للتنزيل.');
    });
    const themeState=$('#theme-state');
    const showTheme=()=>{themeState.textContent='الوضع الحالي: '+(document.documentElement.dataset.theme==='dark'?'داكن':'فاتح');};
    $('#toggle-admin-theme').addEventListener('click',()=>{if(typeof window.toggleTheme==='function')window.toggleTheme();showTheme();});
    $('#reset-admin-theme').addEventListener('click',()=>{localStorage.removeItem('altekamel-theme');document.documentElement.dataset.theme='light';showTheme();});
    showTheme();
    refresh();
  }
  document.addEventListener('DOMContentLoaded',loadOperations);
})();

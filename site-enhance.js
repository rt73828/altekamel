/* Shared navigation and owner dashboard interactions. */
(() => {
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const byId = id => document.getElementById(id);
  const addQuickLinks = () => {
    const section=document.querySelector('.dashboard>section');
    if(!section || location.pathname.endsWith('admin.html')===false || byId('admin-quick-links')) return;
    const intro=section.querySelector('.welcome');
    const tools=document.createElement('nav');
    tools.id='admin-quick-links'; tools.className='page-tools';
    tools.setAttribute('aria-label','اختصارات لوحة التحكم');
    tools.innerHTML='<a href="#admin-students">إدارة الطلاب</a><a href="#admin-requests">الاشتراكات</a><a href="#admin-plans">الباقات</a><a href="#admin-content">المحتوى</a><a href="student-dashboard.html">معاينة المنصة</a>';
    if(intro) intro.insertAdjacentElement('afterend',tools); else section.prepend(tools);

    const cards=[...section.querySelectorAll(':scope > .card')];
    const targets=[
      {match:'قائمة الطلاب',id:'admin-students'},
      {match:'طلبات الاشتراك',id:'admin-requests'},
      {match:'إضافة باقة',id:'admin-plans'},
      {match:'إضافة محتوى',id:'admin-content'}
    ];
    targets.forEach(t=>{
      const card=cards.find(c=>(c.textContent||'').includes(t.match));
      if(card) card.id=t.id;
    });
    const quick=document.createElement('div');
    quick.id='admin-quick-links';
    quick.className='admin-quick-grid';
    quick.innerHTML=[
      ['♙','إدارة الطلاب','البحث وفتح ملفات الطلاب','#admin-students'],
      ['▣','طلبات الاشتراك','مراجعة الطلبات المعلقة','#admin-requests'],
      ['＋','الباقات التعليمية','إضافة وتحديث الباقات','#admin-plans'],
      ['▶','المحتوى التعليمي','إضافة الدروس والمحتوى','#admin-content'],
      ['◉','معاينة الطالب','شاهد المنصة من منظور الطالب','student-dashboard.html'],
      ['⚙','إعدادات الحساب','تحديث بيانات حساب المالك','profile.html']
    ].map(x=>'<a class="admin-quick-card" href="'+x[3]+'"><span class="quick-icon">'+x[0]+'</span><span><b>'+x[1]+'</b><small>'+x[2]+'</small></span></a>').join('');
    tools.insertAdjacentElement('afterend',quick);
  };

  const setActiveLinks = () => {
    const current=location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.side a,.navlinks a').forEach(a=>{
      const href=(a.getAttribute('href')||'').split('#')[0];
      if(href===current){a.setAttribute('aria-current','page');}
    });
  };

  const profileDialog = async id => {
    const {data:p,error}=await sb.from('profiles').select('*').eq('id',id).single();
    if(error){alert(error.message);return;}
    const [lessons,exams]=await Promise.all([
      sb.from('lesson_progress').select('completed').eq('student_id',id),
      sb.from('exam_attempts').select('score').eq('student_id',id)
    ]);
    let dialog=byId('student-profile-dialog');
    if(!dialog){
      dialog=document.createElement('div');dialog.id='student-profile-dialog';dialog.className='student-profile-dialog';dialog.hidden=true;
      dialog.innerHTML='<section class="student-profile-panel" role="dialog" aria-modal="true" aria-labelledby="student-profile-title"><div class="student-profile-head"><h2 id="student-profile-title">ملف الطالب</h2><button class="student-profile-close" type="button">إغلاق ✕</button></div><div id="student-profile-content"></div></section>';
      dialog.addEventListener('click',e=>{if(e.target===dialog||e.target.closest('.student-profile-close'))dialog.hidden=true;});
      document.addEventListener('keydown',e=>{if(e.key==='Escape')dialog.hidden=true;});
      document.body.appendChild(dialog);
    }
    const done=(lessons.data||[]).filter(x=>x.completed).length;
    const items=[
      ['الاسم',p.full_name],['البريد الإلكتروني',p.email],['الهاتف',p.phone],['المحافظة',p.governorate],
      ['المرحلة',p.education_stage],['الصف',p.grade_level||p.education_year],['النظام',p.education_system],
      ['الشعبة',p.academic_section],['كود ولي الأمر',p.guardian_code],['الدروس المكتملة',done+' من '+(lessons.data||[]).length],
      ['الامتحانات', (exams.data||[]).length],['تاريخ التسجيل',p.created_at?new Date(p.created_at).toLocaleDateString('ar-EG'):'—']
    ];
    byId('student-profile-content').innerHTML='<div class="student-profile-grid">'+items.map(x=>'<div class="student-profile-item"><small>'+escapeHtml(x[0])+'</small><strong>'+escapeHtml(x[1]||'—')+'</strong></div>').join('')+'</div>';
    dialog.hidden=false;
  };

  document.addEventListener('DOMContentLoaded',()=>{
    setActiveLinks();
    addQuickLinks();
    if(typeof window.openStudent==='function') window.openStudent=profileDialog;
    const root=byId('app');
    if(root && window.MutationObserver){
      const observer=new MutationObserver(()=>{addQuickLinks();setActiveLinks();});
      observer.observe(root,{childList:true,subtree:true});
      setTimeout(()=>observer.disconnect(),5000);
    }
  });
})();

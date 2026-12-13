# منصة التكامل التعليمية

واجهة عربية مستقلة الصفحات بتصميم أبيض وأخضر. Supabase Auth + Postgres + RLS. صفحات: الرئيسية، الدخول، التسجيل، لوحة الطالب، ولي الأمر، الإدارة، البروفايل، الباقات، المواد، الدروس، الامتحانات، الدعم والإشعارات.

لا يوجد أدمن افتراضي: يجب ترقية حساب موثق إلى owner/admin من Supabase. مفتاح المتصفح publishable فقط؛ لا تضع service_role هنا.

طلب الاشتراك يسجل مرجع دفع فقط. رفع إيصال خاص وتفعيل استحقاق الفيديوهات بعد مراجعة خادمية لم يكتمل بعد.

## Authentication update

- Student registration uses phone + password only; governorate is optional and selected from an Egyptian governorates list.
- Guardian accounts use the dedicated `guardian-register.html` page and log in with phone + password. Guardian/student matching uses phone only and requires student approval.
- Supabase Phone Auth must be enabled and an SMS provider configured in Authentication > Providers > Phone before production SMS verification can work.
- Never expose a Supabase service-role key in browser code. RLS remains enabled on public tables.

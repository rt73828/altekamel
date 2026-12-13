/* Owner account experience: land on the student portal while keeping owner-only administration access. */
window.login = async function (event) {
  event.preventDefault();
  const button = event.submitter;
  try {
    if (button) {
      button.disabled = true;
      button.textContent = 'جارٍ تسجيل الدخول...';
    }
    const entered = document.querySelector('#identity')?.value.trim() || '';
    const email = entered.toUpperCase() === 'MO18'
      ? 'moham2026ah@gmail.com'
      : entered.toLowerCase();
    const password = document.querySelector('#password')?.value || '';
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) throw error;

    const account = await me();
    if (!account?.profile) {
      throw new Error('ملف الحساب غير مكتمل. تواصل مع الدعم.');
    }

    // Owners use the platform as students by default. The owner-only
    // dashboard shortcut is rendered separately by roleNavigation().
    window.location.href = account.profile.role === 'owner'
      ? 'student-dashboard.html'
      : route(account.profile.role);
  } catch (error) {
    note(friendlyAuthError(error));
    if (button) {
      button.disabled = false;
      button.textContent = 'دخول';
    }
  }
};

/* ============================================================
   Роутер
   ============================================================ */
function route() {
  const hash = location.hash || '#/';
  if (hash.startsWith('#/admin')) {
    document.removeEventListener('click', publicDelegation);
    renderAdmin();
  } else {
    document.removeEventListener('click', admBizHandler);
    document.removeEventListener('click', admUserHandler);
    renderPublic();
  }
  window.scrollTo({ top: 0, behavior: 'auto' });
}

window.addEventListener('hashchange', route);
window.addEventListener('DOMContentLoaded', route);
if (document.readyState !== 'loading') route();
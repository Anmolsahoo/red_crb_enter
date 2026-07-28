/* ============================================================
   ADMIN CORE — data store, auth guard, shared shell (sidebar/topbar)
   This is a front-end only demo. All "database" and "analytics"
   data lives in localStorage and is seeded with realistic demo
   values — there is no real server, and no live calls are made
   to Instagram / Facebook / YouTube / Google Analytics APIs.
   (Those platforms require server-side OAuth + secret keys and
   cannot be called safely from static client-side JS.)
   ============================================================ */

const EH_STORAGE_KEY = 'eh_admin_data';

/* ---------- Default / seed data ---------- */
function ehDefaultData() {
  const today = new Date();
  const visitors = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    visitors.push({
      date: d.toISOString().slice(0, 10),
      count: Math.floor(1200 + Math.random() * 2600)
    });
  }
  return {
    auth: {
      username: 'admin',
      email: 'admin@redcrabentertainment.com',
      password: 'admin123'
    },
    session: false,
    social: {
      instagramId: 'redcrabentertainment.official',
      facebookId: 'RedCrabEntertainmentOfficial',
      youtubeChannelId: 'UC_RedCrabEntertainment'
    },
    slides: [
      {
        id: 's1',
        title: 'Zeenat: Rise of the Phoenix — First Look',
        image: 'https://picsum.photos/seed/slide1/900/500',
        instagramPostId: 'Cz1eXaMpLe1',
        facebookPostId: 'fb.post.1001',
        createdAt: new Date(Date.now() - 3 * 86400000).toISOString()
      },
      {
        id: 's2',
        title: 'Cannes Red Carpet: Best Dressed 2026',
        image: 'https://picsum.photos/seed/slide2/900/500',
        instagramPostId: 'Cz2eXaMpLe2',
        facebookPostId: 'fb.post.1002',
        createdAt: new Date(Date.now() - 1 * 86400000).toISOString()
      }
    ],
    analytics: {
      visitors,
      facebookFollowers: 184200,
      instagramFollowers: 312500,
      youtubeSubscribers: 96400,
      youtubeComments: 5342,
      dailyUploads: 6
    },
    activityLog: [
      { time: new Date(Date.now() - 3600000).toISOString(), action: 'Logged in to admin panel' },
      { time: new Date(Date.now() - 7200000).toISOString(), action: 'Added new slide "Cannes Red Carpet: Best Dressed 2026"' },
      { time: new Date(Date.now() - 86400000).toISOString(), action: 'Updated Instagram ID in Settings' }
    ]
  };
}

function ehLoad() {
  let raw = localStorage.getItem(EH_STORAGE_KEY);
  if (!raw) {
    const seed = ehDefaultData();
    localStorage.setItem(EH_STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }
  try {
    return JSON.parse(raw);
  } catch (e) {
    const seed = ehDefaultData();
    localStorage.setItem(EH_STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }
}

function ehSave(data) {
  localStorage.setItem(EH_STORAGE_KEY, JSON.stringify(data));
}

function ehLog(action) {
  const data = ehLoad();
  data.activityLog.unshift({ time: new Date().toISOString(), action });
  data.activityLog = data.activityLog.slice(0, 50);
  ehSave(data);
}

function ehResetDemoData() {
  localStorage.removeItem(EH_STORAGE_KEY);
  return ehLoad();
}

/* ---------- Auth guard ---------- */
function ehRequireAuth() {
  const data = ehLoad();
  if (!data.session) {
    window.location.href = 'login.html';
  }
}

function ehLogout() {
  const data = ehLoad();
  data.session = false;
  ehSave(data);
  ehLog('Logged out');
  window.location.href = 'login.html';
}

/* ---------- Formatting helpers ---------- */
function ehFormatNumber(n) {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
  return String(n);
}

function ehTimeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return mins + 'm ago';
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return hrs + 'h ago';
  const days = Math.floor(hrs / 24);
  return days + 'd ago';
}

/* ---------- Shared shell: sidebar + topbar ---------- */
const EH_NAV_ITEMS = [
  { page: 'dashboard', href: 'index.html', icon: '📊', label: 'Dashboard' },
  { page: 'slides', href: 'slides.html', icon: '🖼️', label: 'Slides & Social' },
  { page: 'analytics', href: 'analytics.html', icon: '📈', label: 'Analytics' },
  { page: 'database', href: 'database.html', icon: '🗄️', label: 'Database' },
  { page: 'settings', href: 'settings.html', icon: '⚙️', label: 'Settings' }
];

function ehRenderShell(activePage, pageTitle) {
  const data = ehLoad();

  const navHtml = EH_NAV_ITEMS.map(item => `
    <a href="${item.href}" class="admin-nav-link ${item.page === activePage ? 'active' : ''}">
      <span class="admin-nav-icon">${item.icon}</span>
      <span>${item.label}</span>
    </a>`).join('');

  const shellHtml = `
    <aside class="admin-sidebar" id="adminSidebar">
      <a href="index.html" class="admin-logo">
        <span class="logo-mark">RE</span>
        <span class="logo-text">RedCrab<span class="accent">Entertainment</span></span>
      </a>
      <span class="admin-logo-tag">Admin Panel</span>
      <nav class="admin-nav">${navHtml}</nav>
      <div class="admin-sidebar-footer">
        <a href="../index.html" class="admin-nav-link admin-view-site">
          <span class="admin-nav-icon">🌐</span><span>View Live Site</span>
        </a>
        <button class="admin-nav-link admin-logout-btn" id="ehLogoutBtn">
          <span class="admin-nav-icon">🚪</span><span>Logout</span>
        </button>
      </div>
    </aside>

    <div class="admin-main">
      <header class="admin-topbar">
        <button class="admin-menu-toggle" id="ehMenuToggle" aria-label="Toggle menu">☰</button>
        <h1 class="admin-page-title">${pageTitle}</h1>
        <div class="admin-topbar-right">
          <span class="admin-demo-badge" title="All data below is simulated demo data stored locally in your browser">Demo Mode</span>
          <div class="admin-user-chip">
            <span class="admin-user-avatar">${(data.auth.username || 'A').charAt(0).toUpperCase()}</span>
            <span class="admin-user-name">${data.auth.username}</span>
          </div>
        </div>
      </header>
      <div class="admin-content" id="adminContent"></div>
    </div>
  `;

  document.getElementById('adminShell').innerHTML = shellHtml;

  document.getElementById('ehLogoutBtn').addEventListener('click', ehLogout);
  document.getElementById('ehMenuToggle').addEventListener('click', () => {
    document.getElementById('adminSidebar').classList.toggle('open');
  });
}

/* Init year in case footer used anywhere */
document.addEventListener('DOMContentLoaded', () => {
  const y = document.getElementById('ehYear');
  if (y) y.textContent = new Date().getFullYear();
});

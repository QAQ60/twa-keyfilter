import { lazy, Suspense, useEffect, useState } from 'react';
import { Menu } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Toaster from './components/Toaster';
import { useAppStore } from './store';
import { resolveTheme } from './lib/themes';
import Login from './pages/Login';

// 首屏只加载登录页/外壳；业务页按路由懒加载，避免一次性下载全部平台bundle。
// 积分看板：同一组件按 platform 参数分别渲染 Trae / Buddy / Qoder / CodeArts。
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Accounts = lazy(() => import('./pages/Accounts'));
const Checkin = lazy(() => import('./pages/Checkin'));
const Logs = lazy(() => import('./pages/Logs'));
const Settings = lazy(() => import('./pages/Settings'));
const ApiService = lazy(() => import('./pages/ApiService'));
const CreditsDashboard = lazy(() => import('./pages/dashboard/Dashboard'));
const BuddyOverview = lazy(() => import('./pages/buddy/BuddyOverview'));
const BuddyAccounts = lazy(() => import('./pages/buddy/BuddyAccounts'));
const BuddyCheckin = lazy(() => import('./pages/buddy/BuddyCheckin'));
const BuddyApiService = lazy(() => import('./pages/buddy/BuddyApiService'));
const BuddySettings = lazy(() => import('./pages/buddy/BuddySettings'));
const QoderOverview = lazy(() => import('./pages/qoder/QoderOverview'));
const QoderAccounts = lazy(() => import('./pages/qoder/QoderAccounts'));
const QoderCheckin = lazy(() => import('./pages/qoder/QoderCheckin'));
const QoderApiService = lazy(() => import('./pages/qoder/QoderApiService'));
const QoderSettings = lazy(() => import('./pages/qoder/QoderSettings'));
const CodeArtsOverview = lazy(() => import('./pages/codearts/CodeArtsOverview'));
const CodeArtsAccounts = lazy(() => import('./pages/codearts/CodeArtsAccounts'));
const CodeArtsCheckin = lazy(() => import('./pages/codearts/CodeArtsCheckin'));
const CodeArtsApiService = lazy(() => import('./pages/codearts/CodeArtsApiService'));
const CodeArtsSettings = lazy(() => import('./pages/codearts/CodeArtsSettings'));
const BuddyAiOverview = lazy(() => import('./pages/buddyai/BuddyAiOverview'));
const BuddyAiAccounts = lazy(() => import('./pages/buddyai/BuddyAiAccounts'));
const BuddyAiCheckin = lazy(() => import('./pages/buddyai/BuddyAiCheckin'));
const BuddyAiCredits = lazy(() => import('./pages/buddyai/BuddyAiCredits'));
const BuddyAiApiService = lazy(() => import('./pages/buddyai/BuddyAiApiService'));
const BuddyAiSettings = lazy(() => import('./pages/buddyai/BuddyAiSettings'));
// API 管理弹窗较大，仅在打开时加载
const ApiManagerModal = lazy(() => import('./components/api/ApiManagerModal'));

function renderView(view: string) {
  switch (view) {
    case 'dashboard':
      return <Dashboard />;
    case 'accounts':
      return <Accounts />;
    case 'checkin':
      return <Checkin />;
    case 'credits':
      // key 强制按平台重挂载：两视图共用同一组件类型，缺 key 时 React 复用实例仅更新 props，
      // 挂载数据加载 useEffect 不重跑，切换平台后另一平台数据全空
      return <CreditsDashboard key="trae" platform="trae" />;
    case 'logs':
      return <Logs />;
    case 'api-service':
      return <ApiService />;
    case 'settings':
      return <Settings />;
    case 'buddy-overview':
      return <BuddyOverview />;
    case 'buddy-accounts':
      return <BuddyAccounts />;
    case 'buddy-checkin':
      return <BuddyCheckin />;
    case 'buddy-credits':
      return <CreditsDashboard key="buddy" platform="buddy" />;
    case 'buddy-api-service':
      return <BuddyApiService />;
    case 'buddy-settings':
      return <BuddySettings />;
    case 'qoder-overview':
      return <QoderOverview />;
    case 'qoder-accounts':
      return <QoderAccounts />;
    case 'qoder-checkin':
      return <QoderCheckin />;
    case 'qoder-credits':
      return <CreditsDashboard key="qoder" platform="qoder" />;
    case 'qoder-api-service':
      return <QoderApiService key="qoder-api-service" />;
    case 'qoder-settings':
      return <QoderSettings />;
    case 'codearts-overview':
      return <CodeArtsOverview />;
    case 'codearts-credits':
      return <CreditsDashboard key="codearts" platform="codearts" />;
    case 'codearts-accounts':
      return <CodeArtsAccounts />;
    case 'codearts-checkin':
      return <CodeArtsCheckin />;
    case 'codearts-api-service':
      return <CodeArtsApiService key="codearts-api-service" />;
    case 'codearts-settings':
      return <CodeArtsSettings />;
    case 'buddyai-overview':
      return <BuddyAiOverview />;
    case 'buddyai-accounts':
      return <BuddyAiAccounts />;
    case 'buddyai-checkin':
      return <BuddyAiCheckin />;
    case 'buddyai-credits':
      return <BuddyAiCredits />;
    case 'buddyai-api-service':
      return <BuddyAiApiService />;
    case 'buddyai-settings':
      return <BuddyAiSettings />;
    default:
      return <Dashboard />;
  }
}

export default function App() {
  const view = useAppStore((s) => s.view);
  const setView = useAppStore((s) => s.setView);
  const init = useAppStore((s) => s.init);
  const ready = useAppStore((s) => s.ready);
  const authed = useAppStore((s) => s.authed);
  const settings = useAppStore((s) => s.settings);
  const showApiManager = useAppStore((s) => s.showApiManager);

  // 移动端抽屉：窄屏侧栏默认收起，汉堡按钮展开（md 及以上恒为常驻侧栏）
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    void init().catch((err) => {
      console.error('初始化失败:', err);
    });
  }, [init]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const theme = useAppStore.getState().settings?.theme;
      const t = resolveTheme(theme, mq.matches);
      document.documentElement.classList.toggle('dark', t.dark);
      document.documentElement.dataset.theme = t.id;
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [settings?.theme]);

  if (!ready) {
    return (
      <div className="flex h-full items-center justify-center bg-slate-100 dark:bg-zinc-950">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-3 border-zinc-400 border-t-transparent" />
          <span className="text-sm text-slate-500">正在加载…</span>
        </div>
      </div>
    );
  }

  // 未登录（ADR-4）：整页登录页，登录成功后经 afterLogin 进入主界面
  if (!authed) {
    return (
      <>
        <Login />
        <Toaster />
      </>
    );
  }

  return (
    <div className="flex h-full flex-col bg-slate-100 text-slate-800 dark:bg-zinc-950 dark:text-zinc-100">
      {/* issue #152：横向滚动容器。视口 < --app-min-width 时内容行整体滚动，不再挤压布局 */}
      <div className="min-h-0 flex-1 overflow-x-auto">
        <div className="flex h-full min-w-[var(--app-min-width)]">
          {/* 常驻侧栏（md 及以上） */}
          <div className="hidden md:block">
            <Sidebar view={view} onNav={setView} />
          </div>
          {/* 移动端顶栏：汉堡 + 标题 */}
          <div className="fixed inset-x-0 top-0 z-30 flex h-12 items-center gap-2 border-b border-slate-200 bg-white/95 px-3 backdrop-blur md:hidden dark:border-zinc-800 dark:bg-zinc-950/95">
            <button
              type="button"
              aria-label="打开菜单"
              onClick={() => setDrawerOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
            >
              <Menu size={20} />
            </button>
            <span className="text-sm font-medium">AI Work 助手</span>
          </div>
          {/* 抽屉：遮罩 + 侧栏（窄屏） */}
          {drawerOpen && (
            <div className="fixed inset-0 z-40 md:hidden" role="dialog" aria-modal="true">
              <div className="absolute inset-0 bg-black/40" onClick={() => setDrawerOpen(false)} />
              <div className="absolute inset-y-0 left-0 max-h-[100dvh] overflow-y-auto overscroll-contain shadow-xl">
                <Sidebar
                  view={view}
                  onNav={(v) => {
                    setView(v);
                    setDrawerOpen(false);
                  }}
                />
              </div>
            </div>
          )}
          <main className="relative flex min-w-0 flex-1 flex-col">
            <div className="relative min-h-0 flex-1 overflow-auto p-5 pt-16 md:pt-5">
              <Suspense fallback={<div className="flex h-40 items-center justify-center text-sm text-slate-400">页面加载中…</div>}>
                {renderView(view)}
              </Suspense>
            </div>
          </main>
        </div>
      </div>
      <Toaster />
      {/* 全局 API 管理弹窗（任意 activeApp 视图均可打开，unified-api-gateway-design §5.2） */}
      {showApiManager && (
        <Suspense fallback={null}>
          <ApiManagerModal />
        </Suspense>
      )}
    </div>
  );
}

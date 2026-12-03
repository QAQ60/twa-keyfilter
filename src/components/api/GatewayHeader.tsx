/**
 * 全局 API 管理 · 网关头部（unified-api-gateway-design §5.2/§5.4）
 * Web 版网关常驻运行且与管理面同端口（单端口架构）：无启停按钮，
 * 仅展示「网关运行中」徽标 + 指标行（API Key 数量）。
 * 数据源：api_keys_list。
 */
import { useEffect, useMemo, useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { Badge } from '../ui';
import { api } from '../../lib/tauri';
import { gatewayBaseUrl } from '../../lib/gateway';
import { copyText } from '../../lib/clipboard';
import { getVisiblePoolText } from '../../lib/appVisibility';
import { useAppStore } from '../../store';
import GatewayHelpModal, { GatewayHelpButton } from './GatewayHelpModal';

/** 紧凑指标单元（弹窗头部不做大号 StatCard） */
function Metric({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="rounded-lg border border-slate-200 px-3 py-2 dark:border-zinc-700" title={hint}>
      <div className="text-[11px] text-slate-400 dark:text-zinc-500">{label}</div>
      <div className="mt-0.5 text-lg font-semibold tabular-nums text-slate-800 dark:text-zinc-100">
        {value}
      </div>
    </div>
  );
}

/** 接口地址一行：显示 + 一键复制（OpenAI 兼容 /v1 与 Anthropic 根路径） */
function EndpointRow({
  label,
  url,
  onCopy,
  copied,
}: {
  label: string;
  url: string;
  onCopy: () => void;
  copied: boolean;
}) {
  return (
    <div className="mt-1.5 flex min-w-0 items-center gap-2">
      <span className="shrink-0 text-[11px] text-slate-400 dark:text-zinc-500">{label}</span>
      <code className="min-w-0 flex-1 truncate rounded bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] text-slate-600 dark:bg-zinc-800 dark:text-zinc-300">
        {url}
      </code>
      <button
        type="button"
        onClick={onCopy}
        title={`复制 ${url}`}
        aria-label={`复制 ${label} 接口地址`}
        className="shrink-0 rounded-md border border-slate-200 p-1 text-slate-500 transition hover:bg-slate-50 active:scale-95 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800"
      >
        {copied ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
      </button>
    </div>
  );
}

export default function GatewayHeader() {
  const toast = useAppStore((s) => s.pushToast);
  const settings = useAppStore((s) => s.settings);
  const [keyCount, setKeyCount] = useState(0);
  const [helpOpen, setHelpOpen] = useState(false);
  // 复制成功态：记录哪个按钮刚复制（1.6s 后复位）
  const [copied, setCopied] = useState<'openai' | 'anthropic' | null>(null);

  useEffect(() => {
    api.apiServer
      .keysList()
      .then((view) => setKeyCount(view.keys.length))
      .catch((err) => toast('error', `读取 API Key 列表失败：${String(err)}`));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 头部说明文案随「应用显示」联动（隐藏池不再出现在文案中；全部隐藏时回退通用表述）
  const poolText = useMemo(() => getVisiblePoolText(settings), [settings]);

  // 接口地址：OpenAI 兼容带 /v1；Anthropic 用根路径
  const base = useMemo(() => gatewayBaseUrl().replace(/\/+$/, ''), []);
  const openaiUrl = `${base}/v1`;
  const anthropicUrl = base;

  const doCopy = async (which: 'openai' | 'anthropic') => {
    const url = which === 'openai' ? openaiUrl : anthropicUrl;
    const ok = await copyText(url);
    if (ok) {
      setCopied(which);
      window.setTimeout(() => setCopied(null), 1600);
      toast('success', `已复制 ${url}`);
    } else {
      toast('error', '复制失败，请长按地址手动复制');
    }
  };

  return (
    <div className="card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-800 dark:text-zinc-100">
            OpenAI / Anthropic 兼容接口，通过{poolText ? ` ${poolText}` : '已启用'}资源池智能调度实现多账号负载均衡
          </p>
          <p className="mt-0.5 text-xs text-slate-400 dark:text-zinc-500">
            统一网关 {gatewayBaseUrl().replace(/^https?:\/\//, '')} · 请求按模型 ID 匹配资源池
          </p>
          {/* 接口地址 + 一键复制 */}
          <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50/60 p-2 dark:border-zinc-700 dark:bg-zinc-800/40">
            <EndpointRow
              label="OpenAI 兼容"
              url={openaiUrl}
              copied={copied === 'openai'}
              onCopy={() => void doCopy('openai')}
            />
            <EndpointRow
              label="Anthropic"
              url={anthropicUrl}
              copied={copied === 'anthropic'}
              onCopy={() => void doCopy('anthropic')}
            />
            <p className="mt-1 text-[11px] leading-4 text-slate-400 dark:text-zinc-500">
              客户端 Base URL 填上面地址；API Key 用「API Keys 管理」里签发的 ck_ 开头密钥。
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Badge tone="green">网关运行中</Badge>
          <GatewayHelpButton onClick={() => setHelpOpen(true)} />
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Metric label="API Key 数量" value={keyCount} hint="data/api_keys.json 全部条目" />
        <Metric
          label="运行状态"
          value="常驻运行"
          hint="Web 版网关随服务端常驻运行，无需手动启停"
        />
      </div>

      <GatewayHelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
}

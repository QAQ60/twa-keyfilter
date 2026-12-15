import { type ReactNode } from 'react';

export default function PageHeader({
  title,
  desc,
  actions,
  leftExtra,
}: {
  title: string;
  desc?: string;
  actions?: ReactNode;
  /** 左侧区域附加元素（紧跟在标题/描述文字后面） */
  leftExtra?: ReactNode;
}) {
  return (
    // 外层允许换行：移动端右侧操作按钮自动落到标题下方，不再把标题压缩成竖排
    <div className="mb-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
      <div className="flex min-w-0 items-center gap-3">
        <div className="h-7 w-1 shrink-0 rounded-full bg-zinc-800 dark:bg-zinc-200" />
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight text-slate-800 dark:text-zinc-100">{title}</h1>
          {(desc || leftExtra) && (
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
              {desc && <p className="text-sm text-slate-500 dark:text-zinc-400">{desc}</p>}
              {leftExtra}
            </div>
          )}
        </div>
      </div>
      {actions && <div className="flex max-w-full flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

import type { GroupView } from '../../types';

export function GroupSelect({
  value,
  groups,
  onChange,
}: {
  value: string | null;
  groups: GroupView[];
  onChange: (gid: string | null) => void;
}) {
  return (
    <select
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value || null)}
      // w-32(128px) 在窄屏会被表格压缩到 43px，「未分组」被裁成「未分」；
      // 改用 min-w 保证下拉框有足够宽度显示完整分组名（2026-12-12 手机端反馈）
      className="input min-w-[7rem] !py-1 !text-xs"
    >
      <option value="">未分组</option>
      {groups.map((g) => (
        <option key={g.id} value={g.id}>
          {g.name}
        </option>
      ))}
    </select>
  );
}

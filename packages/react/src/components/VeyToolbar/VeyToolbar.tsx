import React from "react";
import "../../../../shared/toolbar.css";

/** 可独立省略的三个工具栏区域。 */
export interface VeyToolbarProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "children"
> {
  search?: React.ReactNode;
  filters?: React.ReactNode;
  actions?: React.ReactNode;
}

/** 搜索、筛选与操作分别布局，按工具栏可用宽度换行。 */
export function VeyToolbar({
  search,
  filters,
  actions,
  className = "",
  ...rest
}: VeyToolbarProps) {
  return (
    <div
      className={`vl-toolbar ${className}`.trim()}
      role="group"
      data-ui="toolbar"
      {...rest}
    >
      {search != null && (
        <div className="vl-toolbar-search" data-slot="search">
          {search}
        </div>
      )}
      {filters != null && (
        <div className="vl-toolbar-filters" data-slot="filters">
          {filters}
        </div>
      )}
      {actions != null && (
        <div className="vl-toolbar-actions" data-slot="actions">
          {actions}
        </div>
      )}
    </div>
  );
}

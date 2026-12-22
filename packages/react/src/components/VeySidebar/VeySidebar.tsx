import React from "react";
import "../../../../shared/sidebar.css";

/** 侧栏内容和固定底部操作。 */
export interface VeySidebarProps extends React.HTMLAttributes<HTMLElement> {
  footer?: React.ReactNode;
}

/** 高度由宿主布局决定，仅主体滚动，底部保留常用操作。 */
export function VeySidebar({
  children,
  footer,
  className = "",
  ...rest
}: VeySidebarProps) {
  return (
    <aside
      className={`vl-sidebar ${className}`.trim()}
      data-ui="sidebar"
      {...rest}
    >
      <div className="vl-sidebar-body" data-slot="body">
        {children}
      </div>
      {footer != null && (
        <div className="vl-sidebar-footer" data-slot="footer">
          {footer}
        </div>
      )}
    </aside>
  );
}

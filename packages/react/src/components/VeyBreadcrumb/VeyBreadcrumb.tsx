import { useVeyLocale } from "../../locale";
import React from "react";
import { BreadcrumbContext } from "./breadcrumb-context";
import "./VeyBreadcrumb.css";

export interface VeyBreadcrumbProps extends React.HTMLAttributes<HTMLElement> {
  ariaLabel?: string;
  /** 分隔符 */
  separator?: string;
}

export const VeyBreadcrumb: React.FC<VeyBreadcrumbProps> = ({
  ariaLabel,
  separator = "/",
  className = "",
  children,
  ...rest
}) => {
  const { messages } = useVeyLocale();
  return (
    <BreadcrumbContext.Provider value={separator}>
      <nav
        className={`vl-breadcrumb ${className}`.trim()}
        aria-label={ariaLabel ?? messages.controls.breadcrumb}
        {...rest}
      >
        {children}
      </nav>
    </BreadcrumbContext.Provider>
  );
};

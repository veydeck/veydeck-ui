import React from "react";
import "./VeyButton.css";

export interface VeyButtonProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "type"
> {
  type?: "primary" | "secondary" | "danger" | "warning" | "info";
  size?: "small" | "default" | "large";
  disabled?: boolean;
  loading?: boolean;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  children?: React.ReactNode;
}

export const VeyButton: React.FC<VeyButtonProps> = ({
  type = "secondary",
  size = "default",
  disabled = false,
  loading = false,
  onClick,
  className = "",
  children,
  ...rest
}) => {
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled || loading) return;
    onClick?.(event);
  };

  const isDisabled = disabled || loading;

  return (
    <button
      className={`vl-button vl-button--${type} vl-button--${size} ${loading ? "is-loading" : ""} ${className}`.trim()}
      disabled={isDisabled}
      type="button"
      onClick={handleClick}
      {...rest}
      aria-busy={loading || (rest["aria-busy"] ?? false)}
    >
      {loading && (
        <span className="vl-button-loading-icon" aria-hidden="true">
          <svg className="vl-spinner" viewBox="0 0 50 50">
            <circle
              className="path"
              cx="25"
              cy="25"
              r="20"
              fill="none"
              strokeWidth="5"
            />
          </svg>
        </span>
      )}
      <span className="vl-button-content">{children}</span>
    </button>
  );
};

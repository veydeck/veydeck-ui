import type { HTMLAttributes } from "react";
import { VeyActionMenu, type VeyAction } from "../VeyActionMenu/VeyActionMenu";

/** 分裂按钮的主操作、菜单入口和操作列表。 */
export interface VeySplitButtonProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "onClick"
> {
  label: string;
  menuLabel?: string;
  actions: VeyAction[];
  disabled?: boolean;
  onClick: () => void;
}

/** 将一个主操作与一组相关操作合并为分裂按钮。 */
export function VeySplitButton({
  label,
  menuLabel,
  actions,
  disabled,
  onClick,
  ...attributes
}: VeySplitButtonProps) {
  return (
    <VeyActionMenu
      {...attributes}
      primaryAction={{ label, handler: onClick }}
      label={menuLabel}
      actions={actions}
      disabled={disabled}
      defaultIcon=""
    />
  );
}

import clsx from "clsx";
import type { LucideIcon } from "lucide-react/types";

export const NOTICE_TEXT = "text-muted text-sm leading-normal md:text-base";

type CameraNoticeProps = {
  icon: LucideIcon;
  title: string;
  role?: "alert";
  danger?: boolean;
  compact?: boolean;
};

export const CameraNotice = ({
  icon: Icon,
  title,
  role,
  danger,
  compact,
  children,
}: React.PropsWithChildren<CameraNoticeProps>) => (
  <div
    role={role}
    className={clsx(
      "absolute inset-0 flex flex-col items-center justify-center gap-3.5 p-8 text-center",
      compact && "max-md:gap-2.5 max-md:p-5",
    )}
  >
    <span
      className={clsx(
        "flex size-18 items-center justify-center rounded-3xl",
        compact && "max-md:hidden",
        danger ? "bg-danger-soft text-danger" : "bg-primary-soft text-primary-ink",
      )}
    >
      <Icon className="size-8.5" aria-hidden />
    </span>
    <h2 className="font-display text-lg/[1.3] font-semibold md:text-xl">{title}</h2>
    {children}
  </div>
);

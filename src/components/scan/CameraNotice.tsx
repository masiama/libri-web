import clsx from "clsx";
import type { LucideIcon } from "lucide-react/types";

export const NOTICE_TEXT = "text-muted max-w-80 text-sm leading-normal md:text-base";

type CameraNoticeProps = {
  icon: LucideIcon;
  title: string;
  role?: "alert";
  danger?: boolean;
};

export const CameraNotice = ({
  icon: Icon,
  title,
  role,
  danger,
  children,
}: React.PropsWithChildren<CameraNoticeProps>) => (
  <div
    role={role}
    className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center md:gap-3.5 md:p-8"
  >
    <span
      className={clsx(
        "flex size-16 items-center justify-center rounded-lg md:size-18 md:rounded-3xl",
        danger ? "bg-danger-soft text-danger" : "bg-primary-soft text-primary-ink",
      )}
    >
      <Icon className="size-7.5 md:size-8.5" aria-hidden />
    </span>
    <h2 className="font-display text-[1.0625rem] leading-[1.3] font-semibold md:text-xl">
      {title}
    </h2>
    {children}
  </div>
);

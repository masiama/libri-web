import { useClerk, useUser } from "@clerk/react";
import clsx from "clsx";

import { Popup } from "./Popup";
import { ThemeToggle } from "./ThemeToggle";

const Avatar = ({ className }: { className?: string }) => {
  const { user } = useUser();
  if (user?.hasImage) {
    return (
      <img src={user.imageUrl} alt="" className={clsx("rounded-full object-cover", className)} />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={clsx(
        "flex items-center justify-center rounded-full bg-(--cover-4-bg) font-bold text-(--cover-4-fg)",
        className,
      )}
    >
      {user?.primaryEmailAddress?.emailAddress.charAt(0).toUpperCase()}
    </span>
  );
};

const summarySizes = {
  sheet: { avatar: "size-12 text-[1.0625rem]", name: "text-base", email: "text-sm" },
  menu: { avatar: "size-10", name: "text-[0.9375rem]", email: "text-[0.8125rem]" },
};

const UserSummary = ({ size }: { size: keyof typeof summarySizes }) => {
  const { user } = useUser();
  const sizes = summarySizes[size];
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar className={clsx("shrink-0", sizes.avatar)} />
      <div className="min-w-0">
        {user?.fullName && <div className={clsx("font-bold", sizes.name)}>{user.fullName}</div>}
        <div
          className={clsx(
            "truncate",
            user?.fullName ? ["text-muted", sizes.email] : ["font-semibold", sizes.name],
          )}
        >
          {user?.primaryEmailAddress?.emailAddress}
        </div>
      </div>
    </div>
  );
};

export const AccountMenu = () => {
  const { signOut } = useClerk();

  return (
    <Popup
      label="Account"
      buttonLabel="Account and settings"
      buttonClassName="lb-avatar block p-0"
      buttonContent={<Avatar className="size-full" />}
    >
      {({ wide }) =>
        wide ? (
          <>
            <div className="px-1 pt-1.5 pb-3">
              <UserSummary size="menu" />
            </div>
            <hr className="border-line" />
            <ThemeToggle asMenuItem />
            <hr className="border-line" />
            <button
              type="button"
              role="menuitem"
              tabIndex={-1}
              className="lb-menu__item lb-menu__item--danger"
              onClick={() => void signOut()}
            >
              Sign out
            </button>
          </>
        ) : (
          <>
            <div className="pt-3 pb-3.5">
              <UserSummary size="sheet" />
            </div>
            <hr className="border-line" />
            <ThemeToggle />
            <hr className="border-line" />
            <button
              type="button"
              className="lb-menu__item lb-menu__item--danger text-base"
              onClick={() => void signOut()}
            >
              Sign out
            </button>
          </>
        )
      }
    </Popup>
  );
};

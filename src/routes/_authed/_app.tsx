import { Link, Outlet, createFileRoute } from "@tanstack/react-router";

import { AccountMenu } from "#/components/AccountMenu";
import { ScanIcon } from "#/components/icons";
import { Logo } from "#/components/Logo";
import { SearchField } from "#/components/search/SearchField";
import { SearchSheet } from "#/components/search/SearchSheet";
import { Toaster } from "#/components/Toaster";

const AppLayout = () => (
  <>
    <header className="lb-header lg:px-column">
      <Link
        to="/"
        search={{ page: 1, sort: "newest" }}
        aria-label="Libri library"
        className="text-ink flex min-h-11 items-center gap-2.5"
      >
        <Logo className="size-7 md:size-8" />
        <span className="lb-wordmark md:text-[1.25rem]">libri</span>
      </Link>
      <SearchField className="mx-auto max-w-140 flex-1 max-md:hidden" />
      <SearchSheet className="ml-auto md:hidden" />
      <Link
        to="/scan"
        className="lb-btn lb-btn--frog min-h-11 pr-4 pl-3 text-[0.9375rem] md:min-h-12 md:pr-5 md:pl-4"
      >
        <ScanIcon size={22} />
        <span className="lg:hidden">Scan</span>
        <span className="max-lg:hidden">Scan books</span>
      </Link>
      <AccountMenu />
    </header>
    <Outlet />
    <Toaster />
  </>
);

export const Route = createFileRoute("/_authed/_app")({ component: AppLayout });

import { Suspense, useState } from "react";
import { Navbar, Spinner } from "flowbite-react";
import { LanguageSelector } from "./LanguageSelector";
import { ThemeModeToggle } from "./ThemeModeToggle";
import { FaGithub } from "react-icons/fa";
import {
  HiOutlineBadgeCheck,
  HiOutlineBeaker,
  HiOutlineBookOpen,
  HiOutlineDatabase,
  HiOutlineExternalLink,
} from "react-icons/hi";
import { Link, Outlet, useLocation } from "react-router-dom";
import { useI18n } from "@/i18n";

const HOME = process.env.PUBLIC_URL;
const LAB_URL = "https://lepista.com.br";
const BIOINFORMATICS_TOOLS_URL = `${LAB_URL}/#bioinformatics-tools`;
const BLUTILS_GITHUB_URL = "https://github.com/LepistaBioinformatics/blutils";

export interface ShellContext {
  fullscreen: boolean;
  setFullscreen: (fullscreen: boolean) => void;
  /** Navbar element child routes may portal page actions into (e.g. Reset). */
  navbarActions: HTMLElement | null;
}

/**
 * A status shown as an icon. On hover or keyboard focus its text appears in a
 * label hanging below the icon, so it covers neither the other icons nor the
 * navigation, and nothing moves.
 */
function StatusPill({ icon: Icon, label }: { icon: typeof HiOutlineBeaker; label: string }) {
  return (
    <span
      tabIndex={0}
      className="group relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
    >
      <Icon aria-hidden className="h-4 w-4" />
      <span className="pointer-events-none absolute left-0 top-full z-30 mt-1.5 -translate-y-1 whitespace-nowrap rounded-md bg-gray-800 px-2 py-1 text-xs font-medium text-white opacity-0 shadow transition duration-150 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 dark:bg-gray-200 dark:text-gray-900">
        {label}
      </span>
    </span>
  );
}

export function Shell() {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const onDocs = pathname.startsWith(`${HOME}/docs`);
  const onDatabases = pathname.startsWith(`${HOME}/databases`);
  // Set by a child route (the results view) that fills the viewport and
  // scrolls its own content: the page itself must not scroll.
  const [fullscreen, setFullscreen] = useState(false);
  const [navbarActions, setNavbarActions] = useState<HTMLElement | null>(null);
  const outletContext: ShellContext = { fullscreen, setFullscreen, navbarActions };

  return (
    <main
      className={`flex flex-col bg-canvas text-ink dark:bg-canvas-dark dark:text-gray-100 ${
        fullscreen ? "h-dvh overflow-hidden" : "min-h-screen"
      }`}
    >
      <Navbar
        fluid
        rounded
        // Transparent over the page; the surface only appears on hover.
        className="bg-transparent transition-colors duration-200 hover:bg-white dark:bg-transparent dark:hover:bg-gray-800"
      >
        <Navbar.Brand as={Link} to={HOME || "/"}>
          <img
            src={HOME + "/favicon-32x32.png"}
            className="mr-3 h-6 sm:h-9"
            alt={t("shell.logoAlt")}
          />
          <span className="self-center whitespace-nowrap text-xl font-semibold text-gray-900 dark:text-white">
            Blutils UI
          </span>
          <span className="ml-3 hidden gap-1 sm:flex">
            <StatusPill icon={HiOutlineBadgeCheck} label={t("shell.badges.production")} />
            <StatusPill icon={HiOutlineBeaker} label={t("shell.badges.research")} />
          </span>
        </Navbar.Brand>
        <div className="flex items-center gap-1 md:order-2">
          <div ref={setNavbarActions} className="flex items-center" />
          <LanguageSelector />
          <ThemeModeToggle />
          <Navbar.Toggle />
        </div>
        <Navbar.Collapse>
          <Navbar.Link
            as={Link}
            to={HOME || "/"}
            active={!onDocs && !onDatabases}
            className="text-lg"
          >
            {t("shell.nav.explorer")}
          </Navbar.Link>
          <Navbar.Link
            as={Link}
            to={`${HOME}/databases`}
            active={onDatabases}
            className="text-lg"
          >
            <HiOutlineDatabase className="mr-2 inline" /> {t("shell.nav.databases")}
          </Navbar.Link>
          <Navbar.Link
            as={Link}
            to={`${HOME}/docs`}
            active={onDocs}
            className="text-lg"
          >
            <HiOutlineBookOpen className="mr-2 inline" /> {t("shell.nav.docs")}
          </Navbar.Link>
          <Navbar.Link
            href={BIOINFORMATICS_TOOLS_URL}
            title={t("shell.nav.toolsTitle")}
            target="_blank"
            rel="noreferrer"
            className="text-lg hover:text-gray-900 dark:hover:text-white"
          >
            <HiOutlineExternalLink className="mr-2 inline" /> {t("shell.nav.tools")}
          </Navbar.Link>
          <Navbar.Link
            href={BLUTILS_GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="text-lg hover:text-gray-900 dark:hover:text-white"
          >
            <FaGithub className="mr-2 inline" /> Blutils
          </Navbar.Link>
        </Navbar.Collapse>
      </Navbar>

      <div className={fullscreen ? "flex min-h-0 grow flex-col" : "grow"}>
        <Suspense
          fallback={
            <div className="flex items-center justify-center gap-3 py-20 text-gray-600 dark:text-gray-400">
              <Spinner /> {t("shell.loading")}
            </div>
          }
        >
          <Outlet context={outletContext} />
        </Suspense>
      </div>

      {!fullscreen && (
        <footer className="mt-10 border-t border-gray-200 bg-canvas px-6 py-8 text-sm text-gray-600 dark:border-gray-700 dark:bg-canvas-dark dark:text-gray-400">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
            <div>
              <a
                href={LAB_URL}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-gray-900 hover:text-gray-900 dark:text-white dark:hover:text-white"
              >
                Lepista Bioinformatics Lab
              </a>
              <p className="mt-1 text-gray-600 dark:text-gray-400">
                {t("shell.footer.tagline")}
              </p>
            </div>
            <div className="flex items-center gap-5">
              <Link to={`${HOME}/databases`} className="hover:text-gray-900 dark:hover:text-white">
                {t("shell.footer.databases")}
              </Link>
              <Link to={`${HOME}/docs`} className="hover:text-gray-900 dark:hover:text-white">
                {t("shell.footer.documentation")}
              </Link>
              <a
                href={BIOINFORMATICS_TOOLS_URL}
                target="_blank"
                rel="noreferrer"
                className="hover:text-gray-900 dark:hover:text-white"
              >
                {t("shell.footer.tools")}
              </a>
              <a
                href={BLUTILS_GITHUB_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 hover:text-gray-900 dark:hover:text-white"
              >
                <FaGithub className="inline" /> GitHub
              </a>
            </div>
          </div>
          <p className="mt-6 text-center text-xs text-gray-500 dark:text-gray-600">
            {t("shell.footer.rights", { year: new Date().getFullYear() })}
          </p>
        </footer>
      )}
    </main>
  );
}

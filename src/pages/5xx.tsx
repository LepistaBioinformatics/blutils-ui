import { Link } from "react-router-dom";
import { useI18n } from "@/i18n";

export default function InternalError() {
  const { t, rich } = useI18n();
  return (
    <div className="mx-auto w-full h-screen flex flex-col align-middle justify-center items-center gap-12">
      <div className="uppercase text-center">
        <p className="text-5xl mb-5">{t("shell.serverError.title")}</p>
        <p className="text-3xl mb-5">{t("shell.serverError.body")}</p>
        <p className="text-3xl">
          {rich("shell.serverError.back", {
            link: (
              <Link
                className="border rounded-lg px-3 py-2 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                to={process.env.PUBLIC_URL}>
                {t("shell.serverError.homepage")}
              </Link>
            ),
          })}
        </p>
      </div>
      <img
        src={process.env.PUBLIC_URL + "/undraw.co/undraw_bug_fixing_oc-7-a.svg"}
        alt={t("shell.serverError.imageAlt")}
        height={400}
        width={400}
      />
    </div>
  );
}
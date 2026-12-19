import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import "../globals.css";
import "./portal.css";

import ScopedMessagesProvider from "@/components/common/ScopedMessagesProvider";
import TileArticlesProvider from "@/components/game/TileArticlesProvider";
import { DEFAULT_LOCALE } from "@/i18n/routing";
import { splitClientMessages } from "@/lib/articles/messageScope";
import { gameConfigPrefillScript } from "@/lib/game/configPrefill";
import { roundEntryScript } from "@/lib/game/roundLink";
import { getSansFontClass, geistMono } from "@/lib/fonts";
import { PortalProvider } from "@/lib/portal";

/**
 * The game for game portals, which embed it. The page carries no footer, banner, advertising, analytics or link
 * to another page, and none of the third-party scripts the site's own pages load. It is English: the portals
 * review one build, and a player's language picker is part of the site's header, which is not here.
 */
export const metadata: Metadata = {
  title: "Memory Chess",
  description: "Study a chess position for a few seconds, then rebuild it from memory.",
  // The portals list this build; the site's own /game is the page search engines should know.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#f5f8f7",
  colorScheme: "light",
};

export default async function PortalLayout({ children }: { children: ReactNode }) {
  setRequestLocale(DEFAULT_LOCALE);
  const messages = await getMessages({ locale: DEFAULT_LOCALE });
  const { shared, game } = splitClientMessages(messages);

  return (
    <html lang={DEFAULT_LOCALE} data-portal="">
      <body className={`${getSansFontClass(DEFAULT_LOCALE)} ${geistMono.variable} min-h-screen bg-bg-dark text-text-primary antialiased`}>
        <NextIntlClientProvider locale={DEFAULT_LOCALE} messages={shared}>
          <script dangerouslySetInnerHTML={{ __html: roundEntryScript() }} />
          <ScopedMessagesProvider messages={game}>
            <TileArticlesProvider articles={[]}>
              <PortalProvider>{children}</PortalProvider>
            </TileArticlesProvider>
          </ScopedMessagesProvider>
          <script dangerouslySetInnerHTML={{ __html: gameConfigPrefillScript() }} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

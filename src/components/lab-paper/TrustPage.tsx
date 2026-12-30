import NextLink from "next/link";
import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { DEFAULT_LOCALE, type Locale } from "@/i18n/routing";
import type { LoadedPage } from "@/lib/pages/load";
import { PAGES, XENON_URL } from "@/lib/pages/registry";
import type { Block, ReadingChrome } from "@/lib/pages/schema";
import { LEGAL_PAGE_NAMES, type PageName } from "@/lib/pages/translatedLocales";
import { englishOnlyLinkSuffix, isServedAtBareEnglishUrl } from "@/lib/seo/englishOnly";
import { LabReadingPage, LabReadingSection } from "./LabReadingPage";
import { richText } from "./richText";

interface TextLinkProps {
  readonly href: string;
  readonly locale: Locale;
  readonly children: ReactNode;
}

// A page of the site this locale does not serve is linked at its bare English URL and says so, as SiteLink does.
function TextLink({ href, locale, children }: TextLinkProps) {
  if (href.startsWith("https:")) {
    // Xenon counts its visits by the site they came from, so its link keeps the referrer.
    return (
      <a href={href} target="_blank" rel={href === XENON_URL ? "noopener" : "noopener noreferrer"}>
        {children}
      </a>
    );
  }
  if (!href.startsWith("/")) return <a href={href}>{children}</a>;
  if (locale !== DEFAULT_LOCALE && isServedAtBareEnglishUrl(href, locale)) {
    return (
      <NextLink href={href} hrefLang={DEFAULT_LOCALE}>
        {children}
        {englishOnlyLinkSuffix(locale)}
      </NextLink>
    );
  }
  return <Link href={href}>{children}</Link>;
}

const bold = (chunks: ReactNode) => <strong>{chunks}</strong>;

interface TranslationNoteProps {
  readonly name: PageName;
  readonly chrome: ReadingChrome;
}

// The note links the bare English URL, which is the English page's whole address in every locale.
function TranslationNote({ name, chrome }: TranslationNoteProps) {
  const isLegal = LEGAL_PAGE_NAMES.includes(name);
  return (
    <p className="lab-read-note" data-translation-note data-authorship-note data-english-governs={isLegal ? "" : undefined}>
      {isLegal ? chrome.note.legal : chrome.note.general}{" "}
      <NextLink href={PAGES[name].route} hrefLang={DEFAULT_LOCALE}>
        {chrome.note.readInEnglish}
      </NextLink>
    </p>
  );
}

function BlockOf({ block, render }: { readonly block: Block; readonly render: (message: string) => ReactNode }) {
  if ("p" in block) return <p>{render(block.p)}</p>;
  return (
    <ul>
      {block.ul.map((item, index) => (
        <li key={index}>{render(item)}</li>
      ))}
    </ul>
  );
}

interface TrustPageProps {
  readonly name: PageName;
  readonly locale: Locale;
  /** What `loadPage` returned for this name and locale. */
  readonly page: LoadedPage;
  readonly before?: ReactNode;
  /** Content that is not part of the translated page text, set after its last section. */
  readonly after?: ReactNode;
}

/** A trust page in `locale`: its text and chrome as loaded, its links and values from the page registry. */
export function TrustPage({ name, locale, page: { text, chrome }, before, after }: TrustPageProps) {
  const spec = PAGES[name];
  const links = Object.entries(spec.links).map(([tag, href]) => [
    tag,
    (chunks: ReactNode) => (
      <TextLink href={href} locale={locale}>
        {chunks}
      </TextLink>
    ),
  ]);
  const values = { ...spec.values, ...Object.fromEntries(links), b: bold };
  const render = (message: string) => richText(message, locale, values);
  const sections = Object.entries(text.sections);

  return (
    <LabReadingPage
      locale={locale}
      chrome={chrome}
      kicker={text.kicker}
      title={text.title}
      lede={render(text.lede)}
      notice={locale === DEFAULT_LOCALE ? undefined : <TranslationNote name={name} chrome={chrome} />}
      contents={spec.hasContents ? sections.map(([id, section]) => ({ id, title: section.title })) : undefined}
      updated={spec.updated}
    >
      {before}
      {sections.map(([id, section]) => (
        <LabReadingSection key={id} title={section.title} id={spec.hasContents ? id : undefined}>
          {section.blocks.map((block, index) => (
            <BlockOf key={index} block={block} render={render} />
          ))}
        </LabReadingSection>
      ))}
      {after}
    </LabReadingPage>
  );
}

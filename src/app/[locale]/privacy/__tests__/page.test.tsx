import type { AnchorHTMLAttributes } from "react";
import { render, screen, within } from "@/test-utils/intl";
import PrivacyPage from "@/app/[locale]/privacy/page";

const IN_ENGLISH = { params: Promise.resolve({ locale: "en" }) };

jest.mock("@/i18n/navigation", () => ({
  Link: ({ href, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) => <a href={href} {...props} />,
  usePathname: () => "/privacy",
  useRouter: () => ({ replace: jest.fn() }),
}));
jest.mock("@/lib/articles/translatedLocales");

describe("PrivacyPage", () => {
  it("explains data use, cookies, advertising, and user choices", async () => {
    render(await PrivacyPage(IN_ENGLISH));

    expect(
      screen.getByRole("heading", { name: "Privacy Policy" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Advertising and Google AdSense" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Cookies and browser storage" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", {
        name: "how Google uses information from partner sites",
      }),
    ).toHaveAttribute(
      "href",
      "https://policies.google.com/technologies/partner-sites",
    );
    expect(
      screen.getByRole("link", { name: "Memory Chess contact form" }),
    ).toHaveAttribute("href", "/contact-us");
  });

  it("says the recall data page publishes aggregate round counts with no names or IDs, and links it", async () => {
    render(await PrivacyPage(IN_ENGLISH));

    const link = screen.getByRole("link", { name: "recall data page" });
    expect(link).toHaveAttribute("href", "/data");
    expect(link.parentElement).toHaveTextContent(
      "On the recall data page we publish counts of finished rounds by number of pieces, study time and accuracy, taken from Google Analytics. They are aggregate counts only, with no names, player IDs or positions, and a group of fewer than 30 rounds or 5 players is left out.",
    );
  });

  it("says the practice page publishes average scores by round order with no names or IDs, and links it", async () => {
    render(await PrivacyPage(IN_ENGLISH));

    const link = screen.getByRole("link", { name: '"Does practice help at Memory Chess?"' });
    expect(link).toHaveAttribute("href", "/data/does-practice-help");
    expect(link.parentElement).toHaveTextContent(
      'On the "Does practice help at Memory Chess?" page we publish average scores by the order of a visitor\'s rounds, taken from PostHog. They are totals only, with no names, visitor IDs or positions.',
    );
  });

  it("says what the blindfold page publishes and what it leaves out, and links it", async () => {
    render(await PrivacyPage(IN_ENGLISH));

    const link = screen.getByRole("link", { name: '"How much harder is a blindfold round?"' });
    expect(link).toHaveAttribute("href", "/data/how-much-harder-is-blindfold");
    expect(link.parentElement).toHaveTextContent(
      'On the "How much harder is a blindfold round?" page we publish average scores for normal and blindfold rounds by number of pieces, and how many players who tried both scored higher, lower or the same, taken from PostHog. They are averages and counts only, with no names, visitor IDs or positions. We leave out an average based on fewer than 30 rounds or 5 players.',
    );
  });

  it("says the start, finish and score events tell a blindfold round apart", async () => {
    render(await PrivacyPage(IN_ENGLISH));

    expect(
      screen.getByText("The events sent when you start or finish a round, or submit a score, also say if it was a blindfold round."),
    ).toBeInTheDocument();
  });

  it("says the Remind me calendar file stays on the device and which event the press sends", async () => {
    render(await PrivacyPage(IN_ENGLISH));

    expect(
      screen.getByText(
        "The Remind me daily button on today's board saves a daily calendar event as a file on your device, and the file is not sent to Memory Chess. Google Analytics receives a reminder_set event when you press the button. It names only where the button was, as its surface: result, dashboard or daily. It carries no time zone, no time and no board.",
      ),
    ).toBeInTheDocument();
  });

  it("says what the daily board offer, piece placement and the Pro row send, and what they keep on the device", async () => {
    render(await PrivacyPage(IN_ENGLISH));

    expect(
      screen.getByText(
        "After a round in the game, the result screen may offer today's board, at most once a day. Local storage on this device keeps the local date it was last offered, a date and never a time. Google Analytics receives an event when the offer is shown, saying whether it came on the third round of your first day or on a later day and roughly how many rounds you have played on this device (1, 2 to 5, or 6 or more), and an event when you follow it, saying the same first day or later day. When the result of today's board asks you to come back tomorrow, Google Analytics receives an event that carries nothing else. None of these events names the board or your score.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "When you rebuild a position, in the game or on the homepage, Google Analytics receives an event each time a piece reaches the board. It says only whether you tapped a square or dragged the piece, and whether your device's main pointer is a touch screen or a mouse or trackpad. In each round it also receives one event the first time you select a piece from the palette, with the same device type. These events never carry the piece or the square, and nothing about them is kept in your browser.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "After 10 rounds, your progress page shows a row about Memory Chess Pro. Google Analytics receives an event the first time in a browser session that the row is half on screen, with roughly how many rounds you have played (10 to 24, 25 to 99, or 100 or more), and an event when you press Email me when it opens, with the same round count and that it came from the progress page. Session storage notes that the row was seen, so it is counted once a session, and local storage notes that this device joined the list once your email is saved. The email form is described above.",
      ),
    ).toBeInTheDocument();
  });

  it("says which fields a CSP violation report keeps, what is left out, what it is for and that it is deleted after 30 days", async () => {
    render(await PrivacyPage(IN_ENGLISH));

    expect(
      screen.getByText(
        "Your browser also reports to our own server when a page tries to load something our content security policy does not allow. A report keeps the directive that was violated, the website the blocked item came from, the page path without its query string, and, when the browser includes one, the first 80 characters of the blocked script. It keeps no IP address and no browser details. We use these reports only to keep the site secure and working, and we delete them after 30 days.",
      ),
    ).toBeInTheDocument();
  });

  it("says what article likes and views keep in the browser and in Supabase", async () => {
    render(await PrivacyPage(IN_ENGLISH));

    expect(
      screen.getByText(
        /saves the id of that article and the like count shown at that moment in the local storage of your browser/,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Session storage remembers which articles you opened/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /only a total of views and a total of likes for each article, with the time of the last change and no visitor identifier/,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Google Analytics also receives a like event that names the article/),
    ).toBeInTheDocument();
  });

  it("lists every fact the lab record keeps and says the record itself never leaves the device", async () => {
    render(await PrivacyPage(IN_ENGLISH));

    expect(
      screen.getByText(
        /the position you studied, the one you rebuilt, your timings, your scores, your time zone offset, where you started the round \(such as the homepage or a guide\), and the order and timing of each piece you placed\./,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /The record itself, with its positions, squares, placements and history, never leaves this device\./,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/draw your streak, personal bests, accuracy trend, miss map, today's board, review queue and forgetting curve on this device\./),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /Local storage also keeps the UTC day you last opened today's board, so it offers you one try a day, and which review steps you opened, so a board left before its result is not shown twice at one delay\./,
      ),
    ).toBeInTheDocument();
  });

  it("names what analytics receive about rounds and the lab, and what they never receive", async () => {
    render(await PrivacyPage(IN_ENGLISH));

    expect(
      screen.getByText(
        /Google Analytics receives an event for each round you finish, on the homepage or in the game, with the number of pieces, the study time, how many pieces you recalled, your accuracy and where the round started, which can name today's board, a review or a plan\. It receives an event when a round starts too, with the number of pieces, the study time and where it started\./,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /when the lab section comes into view, when you follow one of its play links, the number of rounds when you download or ask for cross-device backup, and the number of rounds added and skipped when you import\. None of these events carry positions, squares, round ids or streaks\./,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /When you start, stop or finish a plan, or set or clear a goal, Google Analytics receives an event that names only that action, with no plan name and no numbers\. The plan and goal you choose are kept in your browser's local storage on this device, as is the number of days a week you aim to play, which sends no event\./,
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/never sent to Memory Chess or to analytics/)).not.toBeInTheDocument();
  });

  it("names the return-visit figures a game round sends and keeps, the backup event's result screen, and what the homepage intro sends", async () => {
    render(await PrivacyPage(IN_ENGLISH));

    expect(
      screen.getByText(
        "A round you finish in the game also tells Google Analytics how many days have passed since your first round on this device, roughly how many rounds you have played on it (1, 2 to 5, or 6 or more), and whether it was today's board. To work these out, local storage on this device keeps the day of your first round, a date and never a time, and a count of your rounds. None of this names or identifies you, and we use it only to learn how many players come back. When you ask for cross-device backup from the game's result screen, that event also says it came from the result screen. The intro on the homepage plays by itself at most once, and local storage notes that it has played. Google Analytics receives an event when the intro plays, is replayed, is skipped or finishes. A skip names the step it reached, a skip or a finish says whether it was a replay, and a round started from the intro names it as where the round started.",
      ),
    ).toBeInTheDocument();
  });

  it("says what the progress and result cards draw, and that nothing leaves the device until the player picks a way to share", async () => {
    render(await PrivacyPage(IN_ENGLISH));

    expect(
      screen.getByText(
        /The progress page reads the same record in your browser and sends none of it\. Only when you press Share my progress does your browser draw a picture of the figures the record can read: your memory span, skill rating, pieces held, speed, best and recent accuracy, win streak, days in a row, rounds played and days played\. Only when you press Share result on the game's result screen does your browser draw a picture of that round: its accuracy, the pieces you recalled, the number of pieces, the study time allowed and taken, the rebuild time, and, except on a review, your rating, its change and any win streak, and, except on today's board, the board you studied and the board you rebuilt\./,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /Either button opens a share window, and nothing leaves your browser until you choose one of its actions: hand the picture, a short caption and a link to your device's share sheet, download the picture, copy the picture, copy the caption with its link, or open the post page of X, Facebook, LinkedIn, Reddit, WhatsApp, Threads or Bluesky with the link, and on all but Facebook and LinkedIn the caption, filled in\. What you send there is handled under that service's own privacy terms\./,
      ),
    ).toBeInTheDocument();
  });

  it("says a shared link carries its card in the URL, a result link both boards and the placement order, only when the player shares it", async () => {
    render(await PrivacyPage(IN_ENGLISH));

    expect(
      screen.getByText(
        /The record itself, with its positions, squares, placements and history, never leaves this device\. A round you choose to share is the one exception, described below\./,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /The link in the caption opens the card's own page on Memory Chess, and the card's figures are written into the link itself\. A shared result link, under \/share\/result\/, also carries the board you studied, the board you rebuilt, and the order and timing of each piece you placed, unless the round was today's board, whose link carries no position\. Anyone who opens the link can read them, and Memory Chess reads them from the link to draw the page and its preview\. A link is made only when you share a card, and Memory Chess does not save it\. Like any page on the site, the analytics tools named above record the page's address, link included, when someone opens it\./,
      ),
    ).toBeInTheDocument();
  });

  it("names both share events, every method they report and every network, and what they never carry", async () => {
    render(await PrivacyPage(IN_ENGLISH));

    expect(
      screen.getByText(
        /Google Analytics receives a lab_dashboard_share event when a progress card leaves the page and a result_share event when a result card does\. Each names only how it left, as its method: native for the share sheet, download for a downloaded picture, copy_image for a copied picture, copy for a copied caption, or post for a network's post page, with that network named as x, facebook, linkedin, reddit, whatsapp, threads or bluesky\. Neither event carries the card's figures, its boards or its link\./,
      ),
    ).toBeInTheDocument();
  });

  it("says what sharing a daily result as text sends, and what its link carries", async () => {
    render(await PrivacyPage(IN_ENGLISH));

    expect(
      screen.getByText(
        /names copy_text for copied text or native for the share sheet, and says that the board was the daily one\. The link in that text carries the date of the board and nothing about you\. .* share_link_open event that says only that the link led to the daily board\./,
      ),
    ).toBeInTheDocument();
  });

  it("says the reading card goes only to the clipboard and the record note is kept as seen", async () => {
    render(await PrivacyPage(IN_ENGLISH));

    expect(
      screen.getByText(
        /Only when you press Copy my reading does your browser put a short text on your clipboard with your memory span, and your pieces held and speed when the record can read them, each with its number of rounds\. It names no positions, squares or dates and is not sent anywhere\./,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /Local storage also keeps the time the note about keeping your record in this browser first came into view, so the note is shown once, the time you last saw your notebook, so newer entries are marked as new, and the time you last downloaded the record\. After a few rounds the site asks your browser once to keep the record when space runs low, and local storage notes that it asked\./,
      ),
    ).toBeInTheDocument();
  });

  it("says what a leaderboard standing check keeps on the device and sends, and only on a press", async () => {
    render(await PrivacyPage(IN_ENGLISH));

    expect(
      screen.getByText(
        /When you submit a score to the leaderboard, local storage on this device also keeps the id the leaderboard gives that entry, with its difficulty, country, score and the time you sent it, for your best entry on each difficulty\./,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /Only when you press Check my standing in the lab record does your browser send that entry id to Memory Chess, with whether to rank it worldwide or within the entry's own country\. Memory Chess reads the entry from the leaderboard and replies with its rank and the number of entries it was ranked against\. The reply is not stored\./,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /To limit how often standing can be checked, the server counts checks from each IP address in its memory for one minute, and drops an address at the first check after its minute is up\. If the leaderboard no longer has the entry, its id is removed from this device\. Google Analytics receives an event that says a standing check was made, with no entry id and no rank\./,
      ),
    ).toBeInTheDocument();
  });

  it("says Learn search events carry counts and the top guide, and that the search page's address can carry the words", async () => {
    render(await PrivacyPage(IN_ENGLISH));

    expect(
      screen.getByText(/The Learn search ranks guides in your browser/).textContent?.replace(/\s+/g, " ").trim(),
    ).toBe(
      "The Learn search ranks guides in your browser, or on the server when you search from the search page. Google Analytics receives an event for a search with how many characters you typed, how many guides matched, the top guide and whether the match was close, and an event when you open a result with that guide and its place in the list. Neither event carries the words you typed. A search made from the search page itself puts your words in that page's address, and the analytics tools record the address of every page viewed, so those words can reach them.",
    );
  });

  it("claims no identifier the site does not create", async () => {
    render(await PrivacyPage(IN_ENGLISH));

    expect(screen.getByText(/Clearing your browser data resets these choices/)).toBeInTheDocument();
    expect(screen.queryByText(/local identifier/)).not.toBeInTheDocument();
  });

  it("names the controller, the DART cookie, and GDPR and CCPA rights", async () => {
    render(await PrivacyPage(IN_ENGLISH));

    expect(
      screen.getByRole("heading", { name: "Who is responsible for your data" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Bing Cheng/)).toBeInTheDocument();
    expect(
      screen.getAllByRole("link", { name: "bingcheng45@gmail.com" }).length,
    ).toBeGreaterThan(0);
    expect(screen.getByText(/DoubleClick/)).toBeInTheDocument();
    expect(screen.getByText(/DART cookie/)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Your rights under GDPR and CCPA" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /access, rectification, erasure, restriction of processing, objection to processing, and data portability/,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Do Not Sell or Share My Personal Information/),
    ).toBeInTheDocument();
  });

  it("is a Lab Paper page whose contents list lands on each of its thirteen sections", async () => {
    const { container } = render(await PrivacyPage(IN_ENGLISH));

    expect(container.firstElementChild).toHaveClass("lab-paper");
    const contents = within(screen.getByRole("navigation", { name: "On this page" })).getAllByRole("link");
    expect(contents).toHaveLength(13);
    expect(contents.map((link) => link.textContent)).toEqual(
      screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent),
    );
    for (const link of contents) {
      const target = container.querySelector(link.getAttribute("href") ?? "");
      expect(target?.querySelector("h2")?.textContent).toBe(link.textContent);
    }
  });
});

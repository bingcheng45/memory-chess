import type { Article } from "../schema";

const article: Article = {
  slug: "george-koltanowski",
  publishedAt: "2026-12-18T00:00:00.000Z",
  updatedAt: "2026-12-18T00:00:00.000Z",
  title: "How George Koltanowski played 34 blindfold games",
  searchTitle: "Koltanowski's blindfold record: 34 games, 1937",
  relatedGuides: [
    { slug: "blindfold-chess-training-for-beginners", anchor: "start blindfold chess one board at a time" },
    { slug: "chess-memory-training", anchor: "a step by step chess memory plan" },
  ],
  description: "In 1937 George Koltanowski played 34 blindfold games at once in Edinburgh. How he kept the boards apart, his later records, and a drill in groups of five.",
  summary: "On 20 September 1937 George Koltanowski played 34 opponents in Edinburgh without seeing a board. This article covers how he split the games into sets of five, his later rapid records in San Francisco, his Knight's Tour show, and the numbers sources disagree on.",
  person: {
    name: "George Koltanowski",
    role: "Blindfold record holder, chess columnist and organizer",
  },
  photo: {
    src: "/images/articles/george-koltanowski.jpg",
    width: 840,
    height: 1050,
    alt: "George Koltanowski studying a chessboard at Oak Ridge, Tennessee, in January 1948",
    author: "Ed Westcott, U.S. Department of Energy",
    license: "Public domain",
    licenseUrl: null,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Chess_expert_George_Koltanowski_(7334933526).jpg",
    changes: "Cropped to Koltanowski and the board, and resized",
  },
  facts: {
    born: "17 Sep 1903, Antwerp, Belgium",
    died: "5 Feb 2000, San Francisco, United States",
    country: "Belgium, later the United States",
    title: "International Master 1950, honorary Grandmaster 1988",
    knownFor: "Blindfold displays and the Knight's Tour memory show",
    memoryFeat: "34 blindfold games at once, Edinburgh, 1937",
  },
  drill: {
    pieceCount: 10,
    memorizeTime: 20,
    why: "Koltanowski split his 34 Edinburgh boards into sets of five, so 10 pieces make two sets of five to sort and rebuild.",
  },
  sections: [
    {
      heading: "Thirteen and a half hours at the Albyn Rooms",
      paragraphs: [
        "On Monday 20 September 1937, George Koltanowski sat at a small table in the Albyn Rooms in Edinburgh. Behind his back, some distance away, 34 opponents waited at 34 boards. The Stockbridge Chess Club had organized the event, and W.S. Murphy, the promoter of Everyman's Pools, sponsored it.",
        "Play began at 10:30 in the morning. Two tellers relayed the moves between the boards and the Belgian master. According to Chess Scotland's history of the day, he had milk, cigarettes, eau de Cologne and smelling salts on his table.",
        "By 8 in the evening he had won 12 games and drawn 5. At 11 someone suggested adjudicating the nine games still running, and he refused. He finished around midnight, after about 13 and a half hours. The final score was 24 wins and 10 draws, with no losses. The old mark of 32, set by Alexander Alekhine in Chicago in 1933, was gone.",
      ],
    },
    {
      heading: "Five boards at a time",
      paragraphs: [
        "Koltanowski explained his method in the British Chess Magazine that year. He wrote that he divided his boards into fives. Within each set of five he varied his openings, alternating between the Queen's Pawn and the King's Pawn. He also fixed some replies in advance, such as a set second move against the Sicilian Defense.",
        "The organizers added one more help, perhaps by accident. The Glasgow Herald reported that moves on boards 1 to 15 were called in Continental notation and moves on boards 16 to 34 in English notation. The source does not say he relied on it, but on our reading the style of each called move also marked which group of boards it belonged to.",
        "Our own reading is that grouping like this does not skip the memory work. It gives each game a place to be filed. A move arriving for board 23 lands in a known set, with a known opening, before he has to picture a single square.",
      ],
    },
    {
      heading: "A record that moved, and numbers that differ",
      paragraphs: [
        "Edinburgh was not his first big display. Edward Winter records a 30-board blindfold exhibition in Antwerp on 10 May 1931, which Winter describes as record breaking. Six years later he added four boards.",
        "The 34 held until Miguel Najdorf played 40 in Rosario in 1943 and 45 in São Paulo in 1947. Koltanowski did not accept those results quietly. He claimed the Najdorf displays were not properly monitored.",
        "He then set records of a different kind in San Francisco. In 1951 he played 50 blindfold games one after another, scoring 43 wins, 5 draws and 2 losses, according to Eliot Hearst. On 4 December 1960 he went further, with 56 consecutive games at 10 seconds per move. He won 50 and drew 6.",
        "Accounts of the 1960 display do not agree on its length. Hearst gives 9 and three quarter hours. A memorial article in J. The Jewish News of Northern California says it ran more than 13 hours at the Fairmont Hotel, in front of about 500 spectators. Hearst also notes that the opponents in both San Francisco displays were relatively weak players.",
        "Even the Edinburgh score has a loose thread. The board by board list from the Scotsman, reproduced by Chess Scotland, shows 24 wins and 10 draws, with no losses. Yet his own 1990 book prints one of those draws, against W. Geddes, as a win. Winter flags the clash, and Chess Scotland notes that historians judge the 1990 score wrong.",
      ],
    },
    {
      heading: "Sixty-four names on a blackboard",
      paragraphs: [
        "Away from the chessboard, Koltanowski's most famous entertainment was the Knight's Tour. Spectators filled the squares of a large 8 by 8 chalkboard with names, words, numbers and dates. He studied it, turned away, and walked an imaginary knight through all 64 squares, reciting what was written on each one.",
        "Wikipedia says he studied the board for three or four minutes. The memorial article says a few seconds. Neither source gives a timed record, so the exact figure is unknown.",
        "The knight's path itself was not new each time. He used a closed tour, a fixed route that visits every square once and returns to the start, and he could begin from any square in it. That route acts like a familiar street. What he actually had to learn on the night was the 64 items, each hung on a stop he already knew. In Palo Alto, at 80, he ran the tour across three boards of 192 squares. He made two errors and corrected both at once.",
      ],
    },
    {
      heading: "A tour that kept him out of Europe",
      paragraphs: [
        "Koltanowski was born in Antwerp in 1903 to a Polish Jewish family. He won the Belgian championship four times between 1923 and 1936. In 1940 he was on his way to a tournament in Buenos Aires when Germany invaded Belgium.",
        "He stayed on the move, first in Guatemala and then in Cuba. In Havana a chess playing American consul saw one of his exhibitions and helped him get a visa to the United States. Several members of his family were murdered in the Holocaust. He later credited chess with saving his life.",
        "He settled in San Francisco in 1947 and wrote a chess column for the San Francisco Chronicle for 52 years. Wikipedia estimates about 19,000 columns. FIDE made him an International Master in 1950 and an honorary Grandmaster in 1988. He was elected president of the United States Chess Federation in 1974, and died in San Francisco in February 2000, aged 96.",
      ],
    },
    {
      heading: "What his records show, and what they leave out",
      paragraphs: [
        "A blindfold display tests something narrow. The master is not memorizing random boards. He is following games that grow one move at a time, mostly from openings he chose. Hearst also notes that his San Francisco opponents were relatively weak. Koltanowski called blindfold play pure memory, a kind of momentary memory, in a quote IM Jeremy Silman repeats on Chess.com.",
        "The grouping in fives suggests that structure did a large share of the work. Each board had a place in a set, an opening and a sound of notation. The Knight's Tour shows the same idea outside chess, with a route learned once and reused every night.",
        "One more caution concerns the storyteller himself. Winter says Koltanowski's books hold far too many untrue or unauthenticated stories. In another item he warns that anything Koltanowski wrote needs rigorous scepticism. For that reason this article leans on newspapers and later historians for the numbers, and treats his own colorful stories as color.",
      ],
    },
    {
      heading: "Try it in groups of five",
      paragraphs: [
        "Set Memory Chess to 10 pieces and 20 seconds. Before the board appears, decide on two sets of five, the way Koltanowski split his room. One easy split is the white pieces and the black pieces, or the left and right halves of the board. Give each set a short label, such as a king tucked in a corner or a pawn chain on one side. When you rebuild, place one whole set before you touch the other. If you lose a piece, note which set it came from. Over a few rounds you will see whether your weak set is always the second one you studied.",
      ],
    },
  ],
  sources: [
    {
      title: "Koltanowski's World Blindfold Record, Chess Scotland",
      url: "https://chessscotland.com/documents/history/Koltanowski1937.htm",
      note: "Supports: 20 September 1937 at the Albyn Rooms, the Stockbridge Chess Club and W.S. Murphy of Everyman's Pools as sponsor, the small table with his back to the players, the start at 10:30 and finish near midnight, about 13 and a half hours, the tellers, the items on his table, 12 wins and 5 draws at 8 p.m., refusing adjudication at 11 p.m., the final 24 wins and 10 draws with the board list from the Scotsman, the British Chess Magazine account of dividing boards into fives, varying openings and his set reply to the Sicilian, the Glasgow Herald report on Continental and English notation, Alekhine's 32 in Chicago in 1933, the 1990 book's Geddes score judged wrong.",
    },
    {
      title: "George Koltanowski, Edward Winter, Chess Notes",
      url: "https://www.chesshistory.com/winter/extra/koltanowski.html",
      note: "Supports: the 30-board blindfold display in Antwerp on 10 May 1931, the 1990 book printing the drawn Geddes game as a win, untrue or unauthenticated stories in Koltanowski's books, the call for rigorous scepticism about his writings.",
    },
    {
      title: "Consecutive Blindfold Rapid Games: FM Lang Sets New World Record of 60, Beating Koltanowski's 56, Eliot Hearst, blindfoldchess.net, August 27, 2011",
      url: "https://www.blindfoldchess.net/blog/2011/08/marc-lang-sets-new-world-record",
      note: "Supports: 50 consecutive blindfold games in San Francisco in 1951 with 43 wins, 5 draws and 2 losses, 56 consecutive games in 1960 at 10 seconds per move with 50 wins and 6 draws, 9 and three quarter hours, 8 and a half hours for 1951, relatively weak opposition in both displays.",
    },
    {
      title: "San Francisco memorial service recalls a grandmaster of chess, J. The Jewish News of Northern California, March 31, 2000",
      url: "https://jweekly.com/2000/03/31/san-francisco-memorial-service-recalls-a-grandmaster-of-chess/",
      note: "Supports: the 1960 display at the Fairmont Hotel running more than 13 hours with about 500 spectators, the audience writing names on the board for the Knight's Tour and his viewing it for a few seconds, the 1940 trip to Buenos Aires, refuge in Guatemala and Cuba, the American consul, relatives lost in the Holocaust, crediting chess with saving his life.",
    },
    {
      title: "George Koltanowski, Wikipedia",
      url: "https://en.wikipedia.org/wiki/George_Koltanowski",
      note: "Supports: birth and death dates and places, the Polish Jewish family, four Belgian championships, the Havana visa, settling in San Francisco in 1947, 52 years and about 19,000 Chronicle columns, International Master in 1950 and honorary Grandmaster in 1988, USCF president in 1974, the date of 4 December 1960 and its score, his claim about Najdorf's monitoring, Najdorf's 40 and 45, the closed Knight's Tour begun from any square, the words and numbers audiences wrote in, the tour as his most sensational entertainment, three or four minutes of study, the three-board tour in Palo Alto at 80 with two corrected errors.",
    },
    {
      title: "Battles Of The Blindfold Chess Wars, IM Jeremy Silman, Chess.com",
      url: "https://www.chess.com/article/view/blindfold-chess",
      note: "Supports: Koltanowski's description of blindfold play as pure memory, a kind of momentary memory, and his 34 games in 1937.",
    },
  ],
};

export default article;

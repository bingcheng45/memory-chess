import type { Article } from "../schema";

const article: Article = {
  slug: "bobby-fischer",
  publishedAt: "2026-12-18T00:00:00.000Z",
  updatedAt: "2026-12-18T00:00:00.000Z",
  title: "Bobby Fischer's memory: 22 blitz games recited",
  searchTitle: "Bobby Fischer's memory and the birth of Chess960",
  relatedGuides: [
    { slug: "chess-pattern-recognition-drills", anchor: "pattern drills for real positions" },
    { slug: "how-to-see-the-whole-board-in-chess", anchor: "see the whole board at once" },
  ],
  description: "Bobby Fischer could recite a whole blitz tournament from memory, his biographer wrote. Later he invented Chess960 to break the hold of memorized openings.",
  summary: "Bobby Fischer's biographer described a memory that held more than 1,000 blitz moves and passing glances at other boards. This article follows that memory, then asks why the same man spent his later years trying to make opening memory worthless.",
  person: {
    name: "Bobby Fischer",
    role: "World chess champion, 1972 to 1975",
  },
  photo: {
    src: "/images/articles/bobby-fischer.jpg",
    width: 840,
    height: 1050,
    alt: "Bobby Fischer smiling in Amsterdam in January 1972",
    author: "Bert Verhoeff, Anefo, Nationaal Archief",
    license: "CC0 1.0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Bobby_Fischer_1972.jpg",
    changes: "Cropped and resized",
  },
  facts: {
    born: "9 Mar 1943, Chicago, Illinois",
    died: "17 Jan 2008, Reykjavík, Iceland",
    country: "United States, later Iceland",
    title: "Grandmaster, 1958",
    peakRating: "2785 (July 1972)",
    worldChampion: "1972 to 1975",
    knownFor: "Inventing Fischer Random chess, now called Chess960",
    memoryFeat: "Recited all 22 games of a 1970 blitz event",
  },
  drill: {
    pieceCount: 10,
    memorizeTime: 10,
    why: "Fischer built Chess960 so that no stored opening could help. A random Memory Chess board asks the same of you, so 10 pieces in 10 seconds is a fair start.",
  },
  sections: [
    {
      heading: "More than 1,000 moves after a blitz event",
      paragraphs: [
        "In April 1970 twelve of the strongest players in the world met in Herceg Novi, Yugoslavia, for a blitz tournament. Each pair played twice, so every player had 22 games. Bobby Fischer scored 19 of 22 points. Mikhail Tal came second, four and a half points behind.",
        "The result is well recorded. What happened afterward comes from Frank Brady, who knew Fischer personally and later wrote several books about him. In his 1975 book The Chess of Bobby Fischer, Brady wrote that Fischer then recited the scores of all 22 games from memory. By Brady's count that was more than 1,000 moves.",
        "Blitz gives each player about five minutes for the whole game. Brady added that masters who played Fischer at that speed found he saw three or four moves ahead after a glance of a second or two.",
        "Brady drew a firm conclusion from stories like this one. He wrote that Fischer had an eidetic memory for positions and moves. That is a strong word, and it is Brady's judgement, not the result of any test. No psychologist ever measured Fischer's recall the way Der Spiegel later measured Garry Kasparov's.",
      ],
    },
    {
      heading: "A glance at a stranger's board",
      paragraphs: [
        "Brady's most personal example involves his own game. In 1963 Fischer won the New York State Open in Poughkeepsie. In the last round Brady was stuck in a complicated endgame against Frank S. Meyer, a senior editor of National Review. On his way past, Fischer paused at the board for about five seconds and walked on.",
        "A few months later Fischer visited Brady at his office, then at the Marshall Chess Club in Manhattan. He set up Brady's endgame from memory and showed him a more economical win. According to Brady, he remembered both the position and the short analysis he had done while passing.",
        "Brady tells a second story from 1971. Shortly before his Candidates match against Mark Taimanov in Vancouver, Fischer met the Soviet grandmaster Evgeni Vasiukov. He showed Vasiukov a speed game the two had played in Moscow fifteen years before, move by move.",
        "These are anecdotes, written by a friendly biographer, and they are hard to check today. They still fit a pattern that laboratory work on chess experts has found many times. A strong player rarely stores a position as 32 loose pieces. The pieces arrive in familiar groups, and each group is remembered as one unit.",
      ],
    },
    {
      heading: "Russian journals and a perfect 11 out of 11",
      paragraphs: [
        "Fischer's knowledge of openings was famous long before he became champion. He taught himself several languages, Russian among them, so he could read foreign chess magazines.",
        "As a boy he also spent long hours with Jack Collins, a Brooklyn chess teacher. Fischer played thousands of blitz and casual games there and worked through the books in Collins's library. Brady's 1973 biography is the main source for these years.",
        "The work paid off quickly. Fischer became a grandmaster in 1958, at 15 years and 6 months. At the 1963/64 United States Championship he won all 11 of his games. It remains the only perfect score in the history of that event.",
        "In 1969 he published My 60 Memorable Games, his own annotated selection. The book is still read as a model of clear analysis. In 1971 he beat Taimanov and then Bent Larsen by 6 to 0 each in the Candidates matches. A year later he took the world title from Boris Spassky in Reykjavík.",
        "He did not defend it. In 1975 he and FIDE could not agree on match conditions, and Anatoly Karpov became champion by default. Fischer then withdrew from public chess for most of the rest of his life.",
      ],
    },
    {
      heading: "Why Fischer tried to retire the opening book",
      paragraphs: [
        "On 19 June 1996, in Buenos Aires, Fischer presented a new form of chess. He called it Fischerandom. The back-row pieces start in a shuffled order, with two rules kept. The bishops stand on opposite colours, and the king starts somewhere between the two rooks so castling still works.",
        "Those rules allow exactly 960 starting positions, which is why the game is now called Chess960. FIDE's history of the variant says his aim was to end what he saw as the complete dominance of opening preparation. Brady's later biography puts it as a contest of understanding rather than memorized lines.",
        "There is an irony here that the record supports. The player whose recall impressed everyone, and who read Russian to stay ahead in theory, came to treat stored openings as a problem. He wanted the board to reward the work done at the table.",
        "The idea was not entirely new. FIDE's history notes that David Bronstein promoted a similar shuffled start in the late 1940s. Fischer's version, with its two constraints, is the one that stuck. FIDE added it to the Laws of Chess in 2008 and held its first official world championship in 2019.",
      ],
    },
    {
      heading: "What random positions do to expert recall",
      paragraphs: [
        "Research on chess memory helps explain why Fischer's idea works. In 1996 Fernand Gobet and Herbert Simon reviewed many studies of recall after brief views. On positions from real games, stronger players recall far more pieces than weaker ones.",
        "When the pieces are scattered at random, most of that advantage disappears. Strong players still keep a small edge, but it is a fraction of the gap seen on game positions. Without familiar groups to lean on, a master's memory looks much more ordinary.",
        "A Chess960 start is not random in that sense, because each side has a full, legal army. But it removes the first ten or fifteen moves a strong player has rehearsed. From move one, players must read an unfamiliar position instead of recalling a known one.",
        "Fischer's later life is part of the honest record. He made many antisemitic statements, including Holocaust denial, and he was detained in Japan in 2004 over a revoked US passport. In March 2005 Iceland's parliament granted him full citizenship, and he died in Reykjavík in January 2008, aged 64.",
      ],
    },
    {
      heading: "Try a board no book has seen",
      paragraphs: [
        "Memory Chess sets its pieces by program, so no opening book has seen your board. That is the problem Fischer wanted every player to face. Start with 10 pieces and 10 seconds. Do not try to take a mental photograph. Look first for small groups, such as two pieces on one file or a piece guarding another, and name them. Then place the leftovers. When 10 pieces feel steady, cut the time to 8 seconds before you add more pieces.",
      ],
    },
  ],
  sources: [
    {
      title: "The Mind of Bobby Fischer, excerpt from Frank Brady, The Chess of Bobby Fischer (1975), Chess.com",
      url: "https://www.chess.com/article/view/the-mind-of-bobby-fischer",
      note: "Supports: Brady's claim of an eidetic memory for positions and moves, Fischer reciting the scores of all 22 Herceg Novi games and more than 1,000 moves from memory, the five-minute blitz games, masters saying he saw three or four moves ahead with a glance of a second or two, the last-round 1963 Poughkeepsie endgame between Brady and Frank S. Meyer, Fischer's five-second pause and his reconstruction a few months later at Brady's office at the Marshall Chess Club, the Moscow speed game from fifteen years before shown move by move to Vasiukov before the Taimanov match in Vancouver.",
    },
    {
      title: "The blitz tournament Herceg Novi 1970 and the Fischer papers, ChessBase",
      url: "https://en.chessbase.com/post/the-blitz-tournament-herceg-novi-1970-and-the-fischer-papers",
      note: "Supports: the April 1970 blitz tournament in Herceg Novi, twelve players in a double round robin, Fischer's 19 of 22 points, Tal second, four and a half points behind.",
    },
    {
      title: "Bobby Fischer, Wikipedia",
      url: "https://en.wikipedia.org/wiki/Bobby_Fischer",
      note: "Supports: birth and death dates and places, grandmaster in 1958 at 15 years and 6 months, peak rating 2785 in July 1972, champion from 1972 to 1975, self-taught Russian to read foreign chess periodicals, the Jack Collins years from Brady's 1973 biography, 11 of 11 at the 1963/64 US Championship as the only perfect score, My 60 Memorable Games in 1969, the 6 to 0 Candidates wins over Taimanov and Larsen, the 1975 forfeit to Karpov, the 19 June 1996 Buenos Aires announcement and the aim of a contest of understanding (Brady 2011), the antisemitic statements and Holocaust denial, the 2004 detention in Japan over a revoked passport, full citizenship from the Althing in late March 2005, death at 64.",
    },
    {
      title: "History of Chess960, FIDE",
      url: "https://www.fide.com/history-of-chess960/",
      note: "Supports: the public introduction on 19 June 1996 in Buenos Aires, the aim of ending the dominance of opening preparation, the 960 starting positions, bishops on opposite colours and the king between the rooks, Bronstein promoting a similar idea in the late 1940s, Chess960 added to the Laws of Chess in 2008, the first FIDE world championship in 2019.",
    },
    {
      title: "Recall of rapidly presented random chess positions is a function of skill, Fernand Gobet and Herbert A. Simon, 1996, Brunel author preprint",
      url: "https://bura.brunel.ac.uk/bitstream/2438/1346/1/FullText.pdf",
      note: "Supports: the large skill advantage in recall of game positions and the much smaller but real advantage on random positions, and the account of memory built on familiar groups of pieces.",
    },
  ],
};

export default article;

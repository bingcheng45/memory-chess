import type { Article } from "../schema";

const article: Article = {
  slug: "jose-raul-capablanca",
  publishedAt: "2026-12-18T00:00:00.000Z",
  updatedAt: "2026-12-18T00:00:00.000Z",
  title: "Capablanca: the champion who knew no openings",
  searchTitle: "Capablanca's chess memory and pattern sense",
  relatedGuides: [
    { slug: "chess-pattern-recognition-drills", anchor: "drills for recognizing chess patterns" },
    { slug: "chess-memory-training", anchor: "a step-by-step plan for chess memory" },
  ],
  description: "José Raúl Capablanca beat rivals who knew openings by heart. What his own books say about memory, the quote he may never have said, and a drill.",
  summary: "José Raúl Capablanca learned chess by watching his father and won the world title in 1921 while openly short on book knowledge. This article follows his own account, his record-breaking exhibitions, a famous quote with no known source, and what he chose to study instead of memorizing games.",
  person: {
    name: "José Raúl Capablanca",
    role: "Cuban chess player, world champion from 1921 to 1927",
  },
  photo: {
    src: "/images/articles/jose-raul-capablanca.jpg",
    width: 840,
    height: 1050,
    alt: "Portrait of José Raúl Capablanca in a suit and patterned tie, a press photograph from 1921",
    author: "Agence Rol, via Gallica, Bibliothèque nationale de France",
    license: "Public domain",
    licenseUrl: null,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Jos%C3%A9_Ra%C3%BAl_Capablanca_1921.jpg",
    changes: "Cropped to 4:5 and resized",
  },
  facts: {
    born: "19 Nov 1888, Havana, Cuba",
    died: "8 Mar 1942, New York City, United States",
    country: "Cuba",
    worldChampion: "1921 to 1927",
    knownFor: "Clear, simple positional play and endgame skill",
    memoryFeat: "103 simultaneous opponents in Cleveland, 1922: 102 wins, 1 draw",
  },
  drill: {
    pieceCount: 5,
    memorizeTime: 3,
    why: "Chess Fundamentals opens with simple mates of very few pieces, and Capablanca told students to learn to play them quickly.",
  },
  sections: [
    {
      heading: "A knight on the wrong color",
      paragraphs: [
        "José Raúl Capablanca tells the story himself in My Chess Career, published in 1920. He was not yet five years old when he wandered into his father's office in Havana. His father was playing chess with a friend. The boy had never seen the game before.",
        "He came back the next day to watch, and the day after that. On the third day his father moved a knight from one white square to another white square. Every knight move changes the color of its square, so the move was illegal. Neither player noticed. His father won, and the boy called him a cheat.",
        "His father told him he could not even set up the pieces. They played, and the boy won. Capablanca adds that the strongest players at the Havana Chess Club could not give him queen odds. Wikipedia gives his age as four. His own wording is simply that he was not yet five.",
        "The story is his own account, written about 30 years later, and no other witness is known. It is worth reading for what it claims he noticed. He did not memorize a game. He noticed that a pattern was broken.",
      ],
    },
    {
      heading: "Beating a rival who knew the books",
      paragraphs: [
        "In 1901 a match was arranged against Juan Corzo, the Cuban champion. The first player to win four games would take it, and draws did not count. Capablanca describes the gap plainly. Corzo knew all the openings and many master games by heart. The boy knew none of them.",
        "Admirers had given him a few books, one of them on endings. He liked the endings and studied some. Corzo won the first two games. After a drawn third game, Capablanca says, he saw that his opponent had weaknesses. Corzo did not win again. Five more draws followed before Capablanca won his four games.",
        "He writes that he was then twelve years old. Wikipedia dates the start to 17 November 1901, two days before his 13th birthday, so he turned 13 during the match. Corzo chose gambits on purpose, Capablanca recalls, because he knew the boy had no book knowledge to answer them.",
      ],
    },
    {
      heading: "Fast hands at many boards",
      paragraphs: [
        "In the winter of 1908 to 1909 Capablanca toured the United States for about eight weeks. In his own account, after leaving New York he won 168 games in ten straight exhibitions before losing one in Minneapolis. In Hoboken he says he played 28 games in one hour and forty minutes, losing one.",
        "Fred Reinfeld later counted the whole tour as 602 games in 27 cities, a score of 96.4 percent, according to Wikipedia. In Cleveland early in 1922 he played 103 opponents at once. He won 102 games and drew one.",
        "His results at the top level matched that speed. He beat Emanuel Lasker in Havana in 1921, with four wins, no losses and ten draws, to become world champion. From early 1916 to March 1924 he lost no serious game, a run of 63 games. Alexander Alekhine took the title from him in Buenos Aires in 1927.",
      ],
    },
    {
      heading: "The famous line with no source",
      paragraphs: [
        "A remark often credited to Capablanca says he sees only one move ahead, but always the right one. It sounds like a neat summary of his style. The chess historian Edward Winter has traced it, and the trail does not lead to Capablanca.",
        "The earliest version Winter found is in Chess Review in May 1946. There I. A. Horowitz tells of a reporter asking Capablanca how far he looked ahead, and Capablanca answering about ten moves. The one move answer came from Charles Jaffe, a New York player who had beaten Capablanca. Garry Kasparov's 2007 book How Life Imitates Chess uses the line as a chapter heading. Winter notes that no source is given, and none is known.",
        "So this article leaves the quote where Winter leaves it. It may be a joke that drifted to the most famous name in the room. What Capablanca wrote under his own name is more useful anyway.",
      ],
    },
    {
      heading: "Understanding over a memory for games",
      paragraphs: [
        "In 1919 Capablanca played a match in Havana against the Serbian master Borislav Kostić. In My Chess Career he describes Kostić as having an extraordinary memory. He says Kostić knew by heart every game played by a master in the previous twenty years. Capablanca won five games in a row, and Kostić resigned the match.",
        "In the third game, Capablanca writes, he chose a line where his opponent could not lean on that memory. Kostić would be thrown on his own resources. His combinations would have to come out of his own head, not out of other people's games.",
        "His teaching took the same line. Chess Fundamentals, first published in 1921, opens with simple mates, not with openings. Capablanca says the first thing a student should do is learn the power of the pieces. The best way, he writes, is to learn how to finish some simple mates quickly. Later he notes that the world champions of the previous sixty years were all very strong in endings.",
        "Memory research offers a partial fit. In recall experiments, strong players remember positions from real games far better than weak players do. On boards of randomly placed pieces their advantage shrinks sharply. Skill seems to live in recognizing meaningful structures, not in a general photographic memory.",
        "This next point is this article's reading, not a tested finding. Capablanca's habit of studying small, clear positions would have filled his memory with exactly those meaningful structures. That may explain how he could move fast across a hundred boards.",
      ],
    },
    {
      heading: "Try a three-second ending",
      paragraphs: [
        "Set Memory Chess to 5 pieces and 3 seconds. That is roughly the size of the endings Chess Fundamentals starts with, and about the time of a glance. Do not try to photograph the board. Ask the questions Capablanca asked as a boy. Where are the kings, which side has the extra piece, and is anything standing on a strange square? Rebuild the position from those answers. If you place all five, cut the time to 2 seconds or add a sixth piece.",
      ],
    },
  ],
  sources: [
    {
      title: "My Chess Career, José Raúl Capablanca, 1920, Wikisource transcription (chapters 1, 2, 3 and 10)",
      url: "https://en.wikisource.org/wiki/My_Chess_Career",
      note: "Supports: not yet five when he watched his father play, the knight moved between white squares, beating his father, the Havana Chess Club unable to give queen odds, the Corzo match terms (chapter 2) and course (two early losses, a draw, five more draws, four wins), his age given as twelve, his lack of book knowledge and the book on endings, Corzo choosing gambits, the tour of about eight weeks with 168 wins in ten exhibitions after New York before a loss in Minneapolis (chapter 3), 28 games in one hour and forty minutes in Hoboken, the 1919 Kostić match in Havana (chapter 10) lost by Kostić after five straight defeats, Kostić's memory for master games and Capablanca's choice of a line to take him away from it.",
    },
    {
      title: "Chess Fundamentals, José Raúl Capablanca, 1921, revised 1934, Project Gutenberg",
      url: "https://www.gutenberg.org/ebooks/33870",
      note: "Supports: the 1921 copyright, the book opening with simple mates beginning with king and rook against king, the advice to learn the power of the pieces by learning to finish simple mates quickly, the remark that the champions of the previous sixty years were very strong in endings.",
    },
    {
      title: "How Many Moves Ahead?, Edward Winter, Chess Notes",
      url: "https://www.chesshistory.com/winter/extra/movesahead.html",
      note: "Supports: I. A. Horowitz's account in Chess Review, May 1946, with Capablanca answering about ten moves and Jaffe giving the one move answer, Jaffe beating Capablanca in New York, Kasparov's 2007 chapter heading crediting the line to Capablanca with no source given and none known.",
    },
    {
      title: "José Raúl Capablanca, Wikipedia",
      url: "https://en.wikipedia.org/wiki/Jos%C3%A9_Ra%C3%BAl_Capablanca",
      note: "Supports: birth and death dates and places, learning the game at four by watching his father, the Corzo match starting 17 November 1901, two days before his 13th birthday, the 1909 tour of 602 games in 27 cities at 96.4 percent as counted by Fred Reinfeld in 1942, 103 opponents in Cleveland in 1922 with 102 wins and one draw, the 1921 Lasker match in Havana with four wins and ten draws, no losses from February 1916 to March 1924 over 63 games, losing the title to Alekhine in Buenos Aires in 1927, his endgame skill.",
    },
    {
      title: "Capablanca's simultaneous displays, Edward Winter, Chess Notes",
      url: "https://www.chesshistory.com/winter/extra/capablancasimultaneous.html",
      note: "Supports: the Cleveland display against 103 opponents early in 1922, reported in The Times on 22 February 1922, with 102 wins, no losses and one draw.",
    },
    {
      title: "Recall of rapidly presented random chess positions is a function of skill, Fernand Gobet and Herbert A. Simon, 1996, Brunel author preprint",
      url: "https://bura.brunel.ac.uk/bitstream/2438/1346/1/FullText.pdf",
      note: "Supports: strong players recalling positions from real games far better than weak players, and their advantage shrinking sharply on randomly placed pieces.",
    },
  ],
};

export default article;

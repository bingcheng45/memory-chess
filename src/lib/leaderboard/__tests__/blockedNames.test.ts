import { isBlockedName } from '@/lib/leaderboard/blockedNames';
import { playerNameProblem } from '@/lib/leaderboard/playerName';

describe('isBlockedName', () => {
  it.each([
    'penis', 'PeNiS', 'p3n1s', 'p.e.n.i.s', 'p e n i s', 'xx_penis_xx', 'xx_fuck_xx', 'Sh1t', '$h!t',
    'b!tch', 'n1gg3r', 'd1ck', 'Dick', 'DICK', 'big dick', 'Moby Dick', 'c0ck', 'a55', 'Cunt', 'sluts', 'Pénis',
    'pu55y', 'd1ld0', 'Dickhead', 'BigDick', 'xXDickXx', 'AssMaster', 'bigcock', 'fck', 'fuk', 'fvck', 'phuck',
    'cvnt', 'niqqer', 'Retard', 'Pedo', ' penis ',
    'shit', 'Shithead', 'ShitShow', 'shitty', 'Bull Shit', 'BullShit', 'Bullshit', 'Horseshit', 'Dipshit', 'pussy',
    'Big Pussy', 'xx_shit_xx',
  ])('blocks %s', (name) => {
    expect(isBlockedName(name)).toBe(true);
  });

  it.each([
    'Cassandra', 'Scunthorpe', 'Fares Fakhouri', 'Hancock', 'Janus', 'Grapes', 'Assad', 'Classic', 'Titan',
    'Nigeria', 'Mass Effect', 'Mass Hit', 'Richard', 'Dickens', 'Penelope', 'Bing Cheng', 'Player 455', 'Player 717',
    '717', 'Shitake', 'Mishit', 'Snigger', 'Sniggers', 'Penistone', 'Bitchin', 'Fukuoka', 'McDonald',
    'Matsushita', 'Yoshitaka', 'Takeshita', 'Nishitani', 'Kishita', 'Hashita', 'Ashitaka', 'Mitsushita',
    'Hashimoto', 'Takashita', 'Moshita', 'Dickinson', 'Peniston', 'Pussycat', 'Pussy Cat', 'PussyCat',
    'Shitara', 'Rakshit', 'Akshit', 'Kshitij', 'Shitij', 'Hitachi', 'Mishima', 'Pennistone', 'Shitake',
  ])('allows %s', (name) => {
    expect(isBlockedName(name)).toBe(false);
  });

  it.each([
    'Bomboclat', 'bumboclaat', 'Bloodclaat', 'diznuts', 'Deez Nuts', 'D33zNuts', 'sexy', 'S3XY', 'Sex God', 'xXSexyXx', 'Horny', 'Hentai', 'Milfs',
  ])('blocks the crude name %s', (name) => {
    expect(isBlockedName(name)).toBe(true);
  });

  it.each([
    ['Spanish', 'Puta'], ['Spanish', 'mierda'], ['Spanish', 'Cabrón'], ['Portuguese', 'caralho'], ['Portuguese', 'xx_porra_xx'],
    ['French', 'Enculé'], ['French', 'putain'], ['German', 'Scheiße'], ['German', 'Arschloch'], ['German', 'Hurensohn1'],
    ['Italian', 'Vaffanculo'], ['Italian', 'cazzo'], ['Polish', 'Kurwa'], ['Turkish', 'orospu'], ['Turkish', 'Siktir'],
    ['Romanian', 'Muie'], ['Hungarian', 'fasz'], ['Finnish', 'vittu'], ['Swedish', 'fitta'], ['Dutch', 'klootzak'],
    ['Indonesian', 'kontol'], ['Filipino', 'PutangIna'], ['Hindi', 'Madarchod'], ['Hindi', 'चूतिया'],
    ['Vietnamese', 'địt mẹ'], ['Vietnamese', 'cái lồn'], ['Russian', 'Блять'], ['Russian', 'Сука 123'],
    ['Russian', 'cyka blyat'], ['Korean', '씨발놈아'], ['Korean', '시 발 새 끼'], ['Japanese', 'チンコ大王'], ['Japanese', 'ﾁﾝﾎﾟ！'],
    ['Chinese', '你是傻逼'], ['Chinese', '幹你娘啊'], ['Arabic', 'شرموطة'], ['Arabic', 'كس امك'],
    ['Russian, beside an allowed English phrase,', 'Pussy Cat Блять'],
  ])('blocks a %s swear word: %s', (_language, name) => {
    expect(isBlockedName(name)).toBe(true);
  });

  it.each([
    'Essex', 'Sussex', 'Sexton', 'Middlesex', 'Amputate', 'Computador', 'Reputation', 'Disputa', 'Marica', 'Randi', 'Huy Nguyen', 'Lund',
    'Verga', 'Kokot', 'Hora', 'Pula', 'Suka Chess', 'Nudelman', 'Walnuts', 'Donuts', 'Cazzoli', 'Porras', 'Merdan',
    '내아래다바보', '양천구체스대장박상혁', 'بدر الدين', 'نيكولا', 'Сукачёв', 'Себастьян',
    'lê hải lâm', 'Lôn Vũ', '山田太郎', '李小龙', 'राहुल',
  ])('allows the ordinary name %s', (name) => {
    expect(isBlockedName(name)).toBe(false);
  });

  it.each(['f u c k', 'F.U.C.K', 's h i t'])('misses the spaced short spelling %s, a known gap', (name) => {
    expect(isBlockedName(name)).toBe(false);
  });
});

describe('playerNameProblem', () => {
  it('reports length before content', () => {
    expect(playerNameProblem('ab')).toBe('short');
    expect(playerNameProblem('a'.repeat(17))).toBe('long');
  });

  it('rejects an offensive name of valid length', () => {
    expect(playerNameProblem('penis')).toBe('blocked');
    expect(playerNameProblem('P3N1S')).toBe('blocked');
  });

  it('accepts an ordinary name', () => {
    expect(playerNameProblem('Cassandra')).toBeNull();
  });
});

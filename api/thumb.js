// Sends the browser to a game's current Roblox icon or thumbnail.
// Use: /api/thumb?game=<universe id>&kind=icon   or   &kind=thumb
const GAMES = [
  '10259382573', '10388509406', '10288364615', '9520670279', '10774632516',
  '10779438675', '10777466239', '10787346444', '10768202113', '10113997049',
  '10777436016', '10774888025', '10558159857', '10662067083', '10764967952',
];
const API = 'https://thumbnails.roblox.com/v1/games/';

module.exports = async (req, res) => {
  const { game, kind } = req.query;
  if (!GAMES.includes(game)) return res.status(404).send('Unknown game');
  try {
    const icon = kind === 'icon';
    const url = icon
      ? `${API}icons?universeIds=${game}&size=256x256&format=Png&isCircular=false`
      : `${API}multiget/thumbnails?universeIds=${game}&countPerUniverse=1&defaults=true&size=768x432&format=Png&isCircular=false`;
    const r = await fetch(url);
    if (!r.ok) throw new Error('Roblox answered ' + r.status);
    const row = (await r.json()).data[0];
    const image = (icon ? row : row.thumbnails[0]).imageUrl;
    if (!image || !image.startsWith('https://')) throw new Error('No image');
    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800');
    res.redirect(302, image);
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).send('Image unavailable');
  }
};

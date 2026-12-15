// Cloudflare Worker: meowcha-sync
// ถือโทเค็น GitHub ไว้เป็น secret ฝั่งเซิร์ฟเวอร์ หน้าเว็บไม่ต้องมีโทเค็นอีกต่อไป
// ตั้งค่า secret 2 ตัวใน Cloudflare (Settings > Variables and Secrets > ชนิด Secret):
//   GH_TOKEN = โทเค็น GitHub ตัวใหม่ (วางตรงนี้ที่เดียว ห้ามใส่ในโค้ด)
//   APP_KEY  = รหัสร้านที่คุณตั้งเอง ให้พนักงานพิมพ์ครั้งเดียวต่อเครื่อง
const ORIGIN = 'https://ta1150.github.io';
const GH_URL = 'https://api.github.com/repos/ta1150/meowcha-dashboard/contents/data.json';

export default {
  async fetch(req, env) {
    const cors = {
      'Access-Control-Allow-Origin': ORIGIN,
      'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Accept, X-App-Key',
      'Vary': 'Origin',
    };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });

    const url = new URL(req.url);
    // อนุญาตเฉพาะอ่าน/เขียนไฟล์ data.json ไฟล์เดียว แก้ไฟล์โค้ดหน้าเว็บไม่ได้
    if (url.pathname !== '/data.json' || !['GET', 'PUT'].includes(req.method)) {
      return new Response('Not found', { status: 404, headers: cors });
    }
    if (!env.APP_KEY || req.headers.get('X-App-Key') !== env.APP_KEY) {
      return new Response('Unauthorized', { status: 401, headers: cors });
    }

    const gh = await fetch(GH_URL, {
      method: req.method,
      headers: {
        Authorization: `Bearer ${env.GH_TOKEN}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'meowcha-sync',
        ...(req.method === 'PUT' ? { 'Content-Type': 'application/json' } : {}),
      },
      body: req.method === 'PUT' ? await req.text() : undefined,
    });
    return new Response(gh.body, {
      status: gh.status,
      headers: { ...cors, 'Content-Type': 'application/json' },
    });
  },
};

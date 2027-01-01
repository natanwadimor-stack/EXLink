export async function onRequestPost(context) {
  const { url, custom } = await context.request.json();
  if (!url) return Response.json({ error: "URL kosong" }, { status: 400 });
  let code = custom ? custom.trim().toLowerCase() : Math.random().toString(36).substring(2, 8);
  if (custom) {
    if (!/^[a-z0-9-]+$/.test(code)) return Response.json({ error: "Custom link hanya boleh huruf, angka, dan strip (-)" }, { status: 400 });
    if (["api","login","profile","withdraw","chat","admin","beranda","penarikan","profil","komunitas"].includes(code)) return Response.json({ error: "Nama tersebut tidak diperbolehkan" }, { status: 400 });
    const ada = await context.env.DB.prepare("SELECT code FROM links WHERE code = ?").bind(code).first();
    if (ada) return Response.json({ error: "Custom link sudah dipakai orang lain, coba nama lain" }, { status: 400 });
  }
  await context.env.DB.prepare("INSERT INTO links (code, url) VALUES (?, ?)").bind(code, url).run();
  const pendek = `https://${context.request.headers.get("host")}/${code}`;
  return Response.json({ pendek, kode: code });
}

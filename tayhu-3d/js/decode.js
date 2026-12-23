// Súwretti ekrandı toqtatpay ashıw: brauzer onı bólek aǵımda ashadı. flip — three.js ushın astın ústine
export async function decode(src, flip) {
  if (self.createImageBitmap) {
    const r = await fetch(src); if (!r.ok) throw new Error(src);
    try { return await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none', imageOrientation: flip ? 'flipY' : 'from-image' }); } catch (e) { /* eski brauzer: tómendegi jol */ }
  }
  const i = new Image(); i.src = src; await i.decode().catch(() => { throw new Error(src); }); return i;
}

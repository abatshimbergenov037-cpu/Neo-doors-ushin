/* Neo Doors dizayn — materiallar dizimi.
   Tekstura: tex/<id>.jpg (tools/dizayn/textures.py jasaydı), bir panel listin (1220 x 2800 mm) kórsetedi.
   Jańa material qosıw: teksturanı tex/ papkasına (kishi núsqası tex/m/) salıp, usı dizimge bir qatar qosıń.
   pat: 'book' — qońsı listler aynaday (kitap usılı), 'mix' — aralas, 'same' — birdey. */
window.NEO_DIZ = {
  groups: [
    { k: 'mramor', t: 'Mramor' },
    { k: 'agash', t: 'Aǵash' },
    { k: 'tas', t: 'Tas, kirpish' },
    { k: 'ren', t: 'Bir reńli' },
    { k: 'oz', t: 'Óz súwretim' }
  ],
  mats: [
    { id: 'kalakatta', g: 'mramor', t: 'Kalakatta', pat: 'book' },
    { id: 'karrara', g: 'mramor', t: 'Karrara', pat: 'book' },
    { id: 'statuario', g: 'mramor', t: 'Altın tamırlı', pat: 'book' },
    { id: 'neru', g: 'mramor', t: 'Qara mramor', pat: 'book' },
    { id: 'grigio', g: 'mramor', t: 'Kúl reń mramor', pat: 'book' },
    { id: 'emperador', g: 'mramor', t: 'Emperador', pat: 'book' },
    { id: 'oniks-bal', g: 'mramor', t: 'Bal oniks', pat: 'book' },
    { id: 'oniks-jasil', g: 'mramor', t: 'Jasıl oniks', pat: 'book' },
    { id: 'oniks-pushti', g: 'mramor', t: 'Gúlreń oniks', pat: 'book' },
    { id: 'travertin', g: 'mramor', t: 'Travertin', pat: 'mix' },

    { id: 'emen-aq', g: 'agash', t: 'Aq emen', pat: 'mix' },
    { id: 'emen', g: 'agash', t: 'Emen', pat: 'mix' },
    { id: 'tik', g: 'agash', t: 'Tik', pat: 'mix' },
    { id: 'jangaq', g: 'agash', t: 'Jańǵaq', pat: 'mix' },
    { id: 'venge', g: 'agash', t: 'Venge', pat: 'mix' },
    { id: 'emen-kul', g: 'agash', t: 'Kúl reń emen', pat: 'mix' },

    { id: 'beton', g: 'tas', t: 'Beton', pat: 'mix' },
    { id: 'mikrocement', g: 'tas', t: 'Mikrocement', pat: 'mix' },
    { id: 'terrazzo', g: 'tas', t: 'Terrazzo', pat: 'mix' },
    { id: 'kirpish-aq', g: 'tas', t: 'Aq kirpish', pat: 'same', joint: 'none' },
    { id: 'kirpish', g: 'tas', t: 'Qızıl kirpish', pat: 'same', joint: 'none' },
    { id: 'altin', g: 'tas', t: 'Altın metall', pat: 'mix' },
    { id: 'gumis', g: 'tas', t: 'Gúmis metall', pat: 'mix' },

    { id: 'c-aq', g: 'ren', t: 'Aq', color: '#f1efea' },
    { id: 'c-sut', g: 'ren', t: 'Sút reń', color: '#ebe3d3' },
    { id: 'c-bej', g: 'ren', t: 'Bej', color: '#d8c7ab' },
    { id: 'c-kapuchino', g: 'ren', t: 'Kapuchino', color: '#b39a82' },
    { id: 'c-kofe', g: 'ren', t: 'Kofe', color: '#6f5646' },
    { id: 'c-kul', g: 'ren', t: 'Kúl reń', color: '#a9a8a4' },
    { id: 'c-grafit', g: 'ren', t: 'Grafit', color: '#4a4c4f' },
    { id: 'c-qara', g: 'ren', t: 'Qara', color: '#1f1f21' },
    { id: 'c-zaytun', g: 'ren', t: 'Zaytún', color: '#7d7f5a' },
    { id: 'c-jasil', g: 'ren', t: 'Shalfey', color: '#9fae98' },
    { id: 'c-kok', g: 'ren', t: 'Qoyıw kók', color: '#2f3e56' },
    { id: 'c-terrakota', g: 'ren', t: 'Terrakota', color: '#b46a4f' },
    { id: 'c-gulren', g: 'ren', t: 'Gúlreń', color: '#dcb6ad' }
  ],
  // panel listleri hám plitkalar, mm
  panelSizes: [[1220, 2800], [1220, 2440], [1220, 2600], [1220, 3000], [600, 2800], [400, 2800]],
  slatSizes: [[160, 2800], [120, 2800], [200, 3000]],
  tileSizes: [[600, 600], [600, 1200], [300, 600], [800, 800], [1200, 1200], [300, 300]],
  joints: [
    { k: 'line', t: 'Jińishke sızıq' },
    { k: 'none', t: 'Joq' },
    { k: 'gold', t: 'Altın profil', c: '#d4a95c' },
    { k: 'black', t: 'Qara profil', c: '#1c1c1e' },
    { k: 'silver', t: 'Gúmis profil', c: '#c3c7cb' },
    { k: 'white', t: 'Aq profil', c: '#f3f2ee' }
  ],
  // hár esik súwretinde esiktiń (ramkası menen) ornı: [x0, y0, x1, y1], úlesi (tools/videos/boxes.json)
  doorBox: {"1":[0.27,0.13,0.75,0.86],"2":[0.22,0.23,0.75,0.85],"3":[0.25,0.24,0.73,0.81],"4":[0.26,0.23,0.72,0.78],"5":[0.19,0.17,0.79,0.83],"6":[0.24,0.23,0.69,0.8],"7":[0.24,0.25,0.74,0.75],"8":[0.24,0.22,0.76,0.75],"9":[0.21,0.21,0.77,0.8],"10":[0.24,0.21,0.73,0.78],"11":[0.24,0.22,0.72,0.78],"12":[0.2,0.17,0.8,0.72],"13":[0.19,0.14,0.81,0.8],"14":[0.22,0.17,0.76,0.77],"15":[0.29,0.21,0.72,0.78],"16":[0.25,0.21,0.74,0.8],"17":[0.26,0.21,0.74,0.8],"18":[0.23,0.19,0.74,0.8],"19":[0.2,0.25,0.76,0.8],"20":[0.27,0.2,0.76,0.78],"21":[0.2,0.13,0.75,0.87],"22":[0.28,0.13,0.68,0.87],"23":[0.24,0.14,0.75,0.87],"24":[0.24,0.09,0.76,0.86],"25":[0.27,0.18,0.72,0.77],"26":[0.26,0.16,0.74,0.75],"27":[0.25,0.16,0.72,0.76],"28":[0.25,0.18,0.7,0.77],"29":[0.25,0.1,0.75,0.9],"30":[0.25,0.1,0.74,0.9],"31":[0.25,0.12,0.76,0.87],"32":[0.24,0.1,0.78,0.88],"33":[0.29,0.13,0.7,0.88],"34":[0.25,0.13,0.76,0.9],"35":[0.26,0.15,0.76,0.91],"36":[0.29,0.15,0.75,0.91],"37":[0.28,0.15,0.75,0.91],"38":[0.25,0.14,0.72,0.91],"39":[0.26,0.12,0.75,0.91],"40":[0.26,0.15,0.72,0.91],"41":[0.27,0.2,0.76,0.87],"42":[0.24,0.09,0.77,0.92],"43":[0.25,0.11,0.77,0.92],"44":[0.25,0.08,0.77,0.92],"45":[0.23,0.11,0.8,0.9],"46":[0.29,0.14,0.74,0.86],"47":[0.27,0.13,0.74,0.94],"48":[0.25,0.12,0.75,0.93],"49":[0.26,0.13,0.75,0.93],"50":[0.24,0.13,0.78,0.92],"51":[0.29,0.14,0.72,0.92],"52":[0.28,0.1,0.73,0.92],"53":[0.25,0.11,0.76,0.93],"54":[0.25,0.1,0.76,0.95],"55":[0.26,0.1,0.78,0.95],"56":[0.26,0.1,0.74,0.95],"57":[0.24,0.1,0.74,0.95],"58":[0.25,0.1,0.75,0.95],"59":[0.24,0.1,0.75,0.92],"60":[0.28,0.12,0.72,0.91],"61":[0.27,0.18,0.71,0.89],"62":[0.27,0.13,0.73,0.88],"63":[0.28,0.13,0.74,0.89],"64":[0.28,0.17,0.71,0.89],"65":[0.29,0.15,0.72,0.88],"66":[0.27,0.12,0.75,0.9],"67":[0.29,0.15,0.72,0.89],"68":[0.22,0.11,0.77,0.95],"69":[0.24,0.14,0.77,0.85],"70":[0.22,0.11,0.77,0.95],"71":[0.22,0.11,0.77,0.95]}
};

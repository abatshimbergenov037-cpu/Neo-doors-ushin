/* WeChat awdarmashı — Claude'qa beriletuǵın tapsırmalar.
 * Bir fayl eki jerde isleydi: bette (<script src="prompts.js">, window.TARJIMA)
 * hám Netlify funkciyasında (netlify/functions/tarjima.mjs, import).
 * Qaraqalpaq tili az tarqalǵan til: model ózbek yamasa qazaq tiline awıp ketpewi ushın
 * álipbe hám ayırmashılıǵı bar sózler kórsetiledi.
 */
(function (root) {
  const ALPHA = {
    kir: 'Karakalpak Cyrillic. Alphabet: А Ә Б В Г Ғ Д Е Ё Ж З И Й К Қ Л М Н Ң О Ө П Р С Т У Ү Ў Ф Х Ҳ Ц Ч Ш Щ Ъ Ы Ь Э Ю Я. Use ә ғ қ ң ө ү ў ҳ ы wherever Karakalpak has them; ў is the w sound (аўдарма, жуўап, төлеў).',
    lat: 'Karakalpak Latin (the 2016 alphabet): A Á B D E F G Ǵ H X Í I J K Q L M N Ń O Ó P R S T U Ú V W Y Z, and Sh, Ch. Dotless ı (capital Í) and i are different letters. Example: «Awdarma tayar, erteń jiberemiz.»'
  };
  const WORDS = {
    kir: 'жоқ (not йўқ), жақсы (not яхши), қашан (not қачон), не ушын, қанша, баҳасы, ҳәзир, бүгин, ертең, керек, емес, менен, болады, жибериў, төлеў, өлшем, реңи, буйыртпа, таяр; infinitives end in -ыў/-иў (барыў, келиў)',
    lat: 'joq (not yo‘q), jaqsı (not yaxshi), qashan (not qachon), ne ushın, qansha, bahası, házir, búgin, erteń, kerek, emes, menen, boladı, jiberiw, tólew, ólshem, reńi, buyırtpa, tayar; infinitives end in -ıw/-iw (barıw, keliw)'
  };
  const kaaRules = s => `Karakalpak (qaraqalpaq tili) is the Kipchak Turkic language of Karakalpakstan, Uzbekistan. It is NOT Uzbek and NOT Kazakh: never use Uzbek or Kazakh words or spelling. Karakalpak forms: ${WORDS[s]}.`;
  const CTX = 'The messages come from WeChat chats with Chinese business partners: goods, orders, prices, sizes, colours, payment and shipping.';
  const KEEP = 'Keep every number, size, price, date, model code, name and link exactly as written; write 元 or 人民币 as yuan (юань in Cyrillic) and 毫米 as mm (мм in Cyrillic).';

  const text = (s, t) => `Translate the text between the <text> tags into Karakalpak, written in ${ALPHA[s]}
${kaaRules(s)}
${CTX} The text is usually Chinese but may be in any language.
${KEEP}
Translate the meaning naturally and politely, as a Karakalpak speaker would say it, not word for word. Keep the line breaks: one line of translation for each line of text. A word you cannot understand stays as it is.
Reply with the translation only: no notes, no quotes, no original text.

<text>
${t}
</text>`;

  const reply = (s, t) => `The text between the <text> tags is a message that a Karakalpak speaker wants to send on WeChat to a Chinese business partner. It is written in Karakalpak (Cyrillic or Latin) and may contain Russian or Uzbek words.
Translate it into Simplified Chinese as a natural, polite WeChat message, the way a Chinese businessperson would write it. Keep every number, size, price, date, model code, name and link exactly.
Then write a line holding only ---, and after it translate your Chinese back into Karakalpak, written in ${ALPHA[s]}, so the writer can check the meaning.
${kaaRules(s)}
Reply with these two parts only, nothing else.

<text>
${t}
</text>`;

  const shots = (s, n) => `${n > 1 ? `These ${n} images are screenshots of one WeChat chat, in order` : 'This image is a screenshot of a WeChat chat'}. Read every message from top to bottom. The other person's messages are on the LEFT (white or grey bubbles); the phone owner's own messages are on the RIGHT (green bubbles). Skip the status bar, the chat title, times, dates, system notices and buttons; a message repeated across two screenshots is written once.
Translate each message into Karakalpak, written in ${ALPHA[s]}
${kaaRules(s)}
${CTX}
${KEEP}
A voice message is a bubble with a sound icon and seconds (like 5″). If WeChat has converted it, its text is shown under it: translate that text. If it has no text, write src "[voice]" and tr "". For a picture, sticker, file or link write src "[image]", "[file]" or "[link]" and a few words in tr saying what it is.
Write one JSON object per line and nothing else, no code fence:
{"who":"them","src":"original text","tr":"Karakalpak translation"}
who is "them" for messages on the left and "me" for messages on the right.`;

  // The reply's Chinese part and its back-translation, split at the --- line.
  const split = s => {
    const m = /\n[ \t]*-{3,}[ \t]*(\n|$)/.exec(s);
    return m ? [s.slice(0, m.index).trim(), s.slice(m.index + m[0].length).trim()] : [s.trim(), ''];
  };

  const P = { text, reply, shots, split, scripts: ['kir', 'lat'] };
  if (typeof module === 'object' && module.exports) module.exports = P;
  else root.TARJIMA = P;
})(typeof self !== 'undefined' ? self : this);

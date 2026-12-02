const messages = [
  ['Một buổi sáng thong thả', 'Có hôm chẳng cần hẹn đi đâu cả. Ngồi ăn sáng với Kim, nghe Kim kể chuyện hôm qua cũng đủ vui rồi.'],
  ['Để dành cho Kim', 'Nếu chỉ còn một quả dâu trên bánh, Bảo sẽ để dành cho Kim. Còn miếng cuối thì mình chia đôi nhé.'],
  ['Hẹn ở đầu ngõ', 'Hôm nào trời mát, tụi mình đi bộ một vòng nha. Kim chọn đường, Bảo mang theo hai chai nước.'],
  ['Chuyện bé xíu', 'Hôm nay có chuyện bé xíu nào làm Kim bật cười không? Bảo muốn được nghe, kể cả khi Kim kể đến lần thứ hai.'],
  ['Một chỗ cạnh Bảo', 'Nếu hôm nay hơi dài, Kim cứ ngồi xuống đây một chút. Bảo rót nước, còn chuyện trò thì để khi nào Kim muốn.'],
  ['Bài hát đi cùng', 'Có những bài vừa nghe mấy nốt đầu là Bảo nghĩ tới Kim. Lần tới gặp nhau, mình nghe chung một bên tai nhé.'],
  ['Lần hẹn kế tiếp', 'Lần sau chụp ảnh, mình để cả tấm hai đứa cười nhắm mắt vào album nha. Bảo thích tấm đó.']
];
const key = 'bao-kim-mot-nam:postcard-cake';
function picture(style) {
  return ['flower', 'star'].includes(style) ? style : 'berry';
}
export function savedCake() {
  try { return localStorage.getItem(key); } catch { return null; }
}
export function rememberCake(style) {
  try { localStorage.setItem(key, picture(style)); } catch {}
}

function writeLines(ctx, text, y) {
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? line + ' ' + word : word;
    if (line && ctx.measureText(next).width > 568) {
      ctx.fillText(line, 96, y);
      y += 43;
      line = word;
    } else line = next;
  }
  ctx.fillText(line, 96, y);
}

export async function openPostcard(style) {
  const dialog = document.querySelector('#postcard');
  if (dialog.open) return;
  const canvas = dialog.querySelector('canvas');
  const save = dialog.querySelector('a');
  const status = dialog.querySelector('[role=status]');
  const session = new AbortController();
  let objectUrl;
  dialog.addEventListener('close', () => {
    session.abort();
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    save.removeAttribute('href');
  }, {once:true});
  canvas.hidden = true;
  save.hidden = true;
  status.textContent = 'Đang mở thiệp…';
  dialog.showModal();
  const now = new Date();
  const day = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000;
  const [title, message] = messages[day % messages.length];
  const date = new Intl.DateTimeFormat('vi-VN', {day:'2-digit', month:'2-digit', year:'numeric'}).format(now);
  const image = new Image();
  image.src = './art/cake-' + picture(style) + '.webp';
  try {
    await Promise.all([image.decode(), document.fonts.load('500 40px Lora', title + message), document.fonts.load('700 24px Nunito', 'BẢO KIM')]);
    if (session.signal.aborted) return;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff8eb';
    ctx.fillRect(0, 0, 760, 920);
    ctx.strokeStyle = '#ab7774';
    ctx.lineWidth = 2;
    ctx.strokeRect(26, 26, 708, 868);
    ctx.strokeStyle = '#dcb999';
    ctx.strokeRect(34, 34, 692, 852);
    ctx.fillStyle = '#814252';
    ctx.font = '700 22px Nunito, sans-serif';
    ctx.fillText('BẢO  &  KIM', 76, 92);
    ctx.textAlign = 'right';
    ctx.fillText(date, 684, 92);
    ctx.drawImage(image, 198, 125, 364, 311);
    ctx.textAlign = 'center';
    ctx.fillText('✦', 380, 480);
    ctx.font = '500 46px Lora, Georgia, serif';
    ctx.fillText(title, 380, 564, 614);
    ctx.fillStyle = '#523b3c';
    ctx.font = '500 29px Lora, Georgia, serif';
    ctx.textAlign = 'left';
    writeLines(ctx, message, 639);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#814252';
    ctx.font = '500 30px Lora, Georgia, serif';
    ctx.fillText('Thương Kim, Bảo', 664, 837);
    canvas.setAttribute('aria-label', date + '. ' + title + '. ' + message + ' Thương Kim, Bảo.');
    canvas.hidden = false;
    status.textContent = '';
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (session.signal.aborted) return;
    if (!blob) throw Error('PNG');
    objectUrl = URL.createObjectURL(blob);
    save.href = objectUrl;
    save.download = 'Bao-va-Kim-' + date.replaceAll('/', '-') + '.png';
    save.hidden = false;
  } catch {
    if (!session.signal.aborted) status.textContent = canvas.hidden ? title + ' · ' + message : 'Trình duyệt chưa lưu được ảnh thiệp.';
  }
}

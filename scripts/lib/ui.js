import { styleText } from 'node:util';

const SPINNER_FRAMES = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];
const CLEAR_LINE = '\r\x1b[K';

export function title(text) {
  console.log(`\n${styleText('yellow', '★')} ${styleText('bold', text)}`);
}

export function success(text) {
  console.log(`${styleText('green', '✓')} ${text}`);
}

export function error(message) {
  const style = (format, text) => styleText(format, text, { stream: process.stderr });
  const [headline, ...details] = message.split('\n');

  console.error(`\n${style('red', '✗')} ${style('bold', headline)}`);
  if (details.length > 0) console.error(style('dim', details.join('\n')));
}

export async function withSpinner(label, task) {
  if (!process.stdout.isTTY) return task();

  let frame = 0;
  const draw = () => {
    const symbol = SPINNER_FRAMES[frame++ % SPINNER_FRAMES.length];
    process.stdout.write(`${CLEAR_LINE}${styleText('yellow', symbol)} ${label}`);
  };

  draw();
  const timer = setInterval(draw, 80);
  try {
    return await task();
  } finally {
    clearInterval(timer);
    process.stdout.write(CLEAR_LINE);
  }
}

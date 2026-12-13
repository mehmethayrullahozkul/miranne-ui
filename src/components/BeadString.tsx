import type { CSSProperties } from 'react';

const COLORS = ['vermilion', 'cobalt', 'pink', 'turquoise', 'sky', 'mustard', 'cobalt', 'turquoise', 'vermilion', 'pink', 'mustard', 'sky'];

function Bead({ index, order }: { index: number; order: number }) {
  const style = { '--bead-color': `var(--bead-${COLORS[index % COLORS.length]})`, '--order': order } as CSSProperties;
  return <span className={index % 3 === 0 ? 'bead cube' : 'bead'} style={style} />;
}

interface BeadStringProps {
  text: string;
  /** Yazının solundaki ve sağındaki renkli boncuk sayısı. */
  before?: number;
  after?: number;
  /** Boncuklar ipe sırayla dizilerek gelir. */
  threading?: boolean;
  className?: string;
}

/** Metni ipe dizilmiş harf boncuklarıyla yazar; kelime araları renkli boncuklarla ayrılır. */
export function BeadString({ text, before = 3, after = 3, threading = false, className = '' }: BeadStringProps) {
  const letters = Array.from(text.toLocaleUpperCase('tr-TR'));
  return (
    <span className={`bead-string ${threading ? 'threading' : ''} ${className}`} role="img" aria-label={text}>
      {Array.from({ length: before }, (_, index) => <Bead key={`b${index}`} index={index + 1} order={index} />)}
      {letters.map((letter, index) => letter === ' '
        ? [1, 2].map((offset) => <Bead key={`s${index}-${offset}`} index={index + offset * 4} order={before + index} />)
        : <span className="bead letter" key={`l${index}`} style={{ '--order': before + index } as CSSProperties}>{letter}</span>)}
      {Array.from({ length: after }, (_, index) => <Bead key={`a${index}`} index={index + 2} order={before + letters.length + index} />)}
    </span>
  );
}

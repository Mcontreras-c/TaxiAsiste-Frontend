/**
 * Mapa decorativo de la pantalla de ingreso: calles dibujadas, rutas amarillas con luz en movimiento,
 * taxis que las recorren y paraderos que laten. Es una ilustración, no datos en vivo.
 */

const AMARILLO = '#FFC933';

/** Rutas amarillas. */
const RUTAS = [
  'M330 140 L300 177 L260 221 L190 295 Q180 306 190 316 L212 336 Q217 342 218 352 L221 400 Q222 410 234 408 '
    + 'L456 385 L560 372 Q580 370 600 364 L650 352 Q690 345 712 353 L950 505 Q962 513 978 516 L1070 544 '
    + 'L1175 576 Q1196 584 1198 594 Q1198 604 1180 613 L1148 626 L1075 655 L1060 658 L903 677 L866 682 '
    + 'L790 711 L700 752 Q665 768 640 766 L576 756',
  'M588 369 L595 420 L616 505 Q620 530 616 548 L612 569 L604 612 L598 640 Q597 647 606 646 L624 645',
  'M1068 544 L1066 562 L1085 700 L1097 800 L1110 905',
];

/** Recorridos de los taxis (tramos de las rutas de arriba, en el sentido en que avanzan). */
const RECORRIDOS = [
  {
    d: 'M190 316 L212 336 Q217 342 218 352 L221 400 Q222 410 234 408 L456 385 L560 372 Q580 370 600 364 L650 352 '
      + 'Q690 345 712 353 L950 505 Q962 513 978 516 L1070 544 L1175 576 L1198 594',
    duracion: 24, desfase: 6, quieto: { x: 472, y: 384, giro: -5 },
  },
  {
    d: 'M1198 594 L1148 626 L1075 655 L1060 658 L903 677 L866 682 L790 711 L700 752 Q665 768 640 766 L576 756',
    duracion: 18, desfase: 3.5, quieto: { x: 1075, y: 654, giro: 160 },
  },
  {
    d: 'M624 645 L606 646 Q597 647 598 640 L604 612 L612 569 L616 548 Q620 530 616 505 L595 420 L588 369 '
      + 'L560 372 L456 385 L234 408 Q222 410 221 400 L218 352 L212 336 L190 316 Q180 306 190 295 L260 221 L330 140',
    duracion: 30, desfase: 14, quieto: null,
  },
];

const PARADEROS: [x: number, y: number, grande?: boolean][] = [
  [300, 177], [260, 221, true], [290, 248], [612, 569], [624, 645, true], [576, 756, true],
  [789, 711], [903, 677], [1149, 625], [1198, 594, true],
];

/** Barrios: cada polígono se rellena con una trama de calles con su propia orientación. */
const BARRIOS: [trama: string, puntos: string][] = [
  ['a', '0,0 300,0 190,290 0,420'],
  ['b', '195,300 400,100 620,60 830,90 870,430 690,345 590,368 222,405'],
  ['c', '110,430 590,380 650,660 560,800 0,740 0,560'],
  ['a', '600,372 705,356 1000,540 1272,600 1272,700 1060,665 640,660'],
  ['d', '640,668 1060,665 1090,900 860,900 780,780 600,790'],
  ['b', '880,100 1272,330 1272,590 1070,540 960,420'],
  ['c', '1080,670 1272,640 1272,1115 1100,1115'],
  ['d', '0,780 560,810 840,920 830,1115 0,1115'],
];

const AVENIDAS = [
  'M-20 566 L182 305 L330 140 L520 -20',
  'M0 432 L222 409 L588 369 Q660 345 712 353 L968 513 L1290 606',
  'M330 140 C420 40 500 80 600 84 S780 20 860 46 S1130 190 1290 285',
  'M-10 545 L598 646 L1198 594',
  'M-10 786 L370 800 L560 858 L760 960 L1000 990',
  'M820 40 L868 420 L882 700 L895 1125',
  'M885 100 L1012 420 L1068 544',
  'M128 420 L240 700 L275 905',
  'M624 645 L576 756 L505 950',
  'M576 756 Q620 770 700 752 L866 682',
];

function Taxi() {
  return (
    <g transform="scale(1.3)">
      <ellipse rx="30" ry="18" fill={AMARILLO} opacity="0.16" />
      <rect x="-19" y="-10" width="38" height="20" rx="7" fill={AMARILLO} />
      <rect x="-9" y="-8" width="7" height="16" rx="2" fill="#1a2233" />
      <rect x="6" y="-8" width="6" height="16" rx="2" fill="#1a2233" />
      <rect x="-1" y="-5" width="6" height="10" rx="1.5" fill="#fff3bf" />
    </g>
  );
}

export default function MapaAnimado() {
  // Quien pide menos movimiento en su sistema ve el mismo mapa, quieto.
  const sinMovimiento = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  return (
    <svg
      className="ingreso-mapa" viewBox="0 0 1272 1115" preserveAspectRatio="xMidYMid slice"
      aria-hidden="true" focusable="false"
    >
      <defs>
        <pattern id="ingreso-trama-a" width="34" height="60" patternUnits="userSpaceOnUse" patternTransform="rotate(-6)">
          <path d="M0 0H34M0 0V60" />
        </pattern>
        <pattern id="ingreso-trama-b" width="24" height="46" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <path d="M0 0H24M0 0V46" />
        </pattern>
        <pattern id="ingreso-trama-c" width="52" height="25" patternUnits="userSpaceOnUse" patternTransform="rotate(8)">
          <path d="M0 0H52M0 0V25" />
        </pattern>
        <pattern id="ingreso-trama-d" width="28" height="38" patternUnits="userSpaceOnUse" patternTransform="rotate(-16)">
          <path d="M0 0H28M0 0V38" />
        </pattern>
        {RECORRIDOS.map((r, i) => <path key={i} id={`ingreso-recorrido-${i}`} d={r.d} />)}
      </defs>

      <rect width="1272" height="1115" fill="#121927" />

      <g>
        {BARRIOS.map(([trama, puntos]) => (
          <polygon key={puntos} points={puntos} fill={`url(#ingreso-trama-${trama})`} />
        ))}
      </g>

      <g fill="#162631">
        <path d="M1055 165 L1105 182 L1122 330 L1052 318 Z" />
        <path d="M245 466 L304 462 L332 522 L252 532 Z" />
        <path d="M988 762 L1058 750 L1076 896 L984 908 Z" />
        <path d="M760 352 L848 332 L868 420 L802 428 Z" />
      </g>
      <path
        d="M40 125 C200 165 260 62 420 132 S560 245 760 152 S960 130 1000 60"
        fill="none" stroke="#1d3554" strokeWidth="3"
      />

      <g fill="none" stroke="#364055" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
        {AVENIDAS.map((d) => <path key={d} d={d} />)}
      </g>
      <path d="M300 177 C350 120 400 70 440 36" fill="none" stroke={AMARILLO} strokeWidth="3" opacity="0.35" />

      <g fill="none" stroke={AMARILLO} strokeLinecap="round" strokeLinejoin="round">
        {RUTAS.map((d) => (
          <g key={d}>
            <path className="ingreso-trazo" pathLength={1} d={d} strokeWidth="16" opacity="0.1" />
            <path className="ingreso-trazo" pathLength={1} d={d} strokeWidth="9" opacity="0.2" />
            <path className="ingreso-trazo" pathLength={1} d={d} strokeWidth="4" />
          </g>
        ))}
      </g>

      {/* Pulsos de luz que viajan por las rutas */}
      {!sinMovimiento && (
        <g fill="none" stroke="#FFF8D6" strokeLinecap="round">
          {RUTAS.map((d) => (
            <g key={d}>
              <path className="ingreso-flujo" d={d} strokeWidth="10" opacity="0.28" />
              <path className="ingreso-flujo" d={d} strokeWidth="3.5" />
            </g>
          ))}
        </g>
      )}

      {PARADEROS.map(([x, y, grande], i) => (
        <g key={`${x}-${y}`} fill={AMARILLO}>
          {!sinMovimiento && (
            <circle
              className="ingreso-latido" cx={x} cy={y} r={grande ? 9 : 7}
              style={{ animationDelay: `${(i % 5) * 0.55}s` }}
            />
          )}
          <circle cx={x} cy={y} r={grande ? 15 : 10} opacity="0.22" />
          <circle cx={x} cy={y} r={grande ? 8 : 6} />
        </g>
      ))}

      {RECORRIDOS.map((r, i) => {
        if (sinMovimiento) {
          return r.quieto && (
            <g key={i} transform={`translate(${r.quieto.x} ${r.quieto.y}) rotate(${r.quieto.giro})`}><Taxi /></g>
          );
        }
        // "begin" negativo: al abrir la pantalla los taxis ya van en camino.
        const tiempos = { dur: `${r.duracion}s`, begin: `-${r.desfase}s`, repeatCount: 'indefinite' };
        return (
          <g key={i}>
            <Taxi />
            <animateMotion {...tiempos} rotate="auto"><mpath href={`#ingreso-recorrido-${i}`} /></animateMotion>
            <animate {...tiempos} attributeName="opacity" values="0;1;1;0" keyTimes="0;0.06;0.94;1" />
          </g>
        );
      })}
    </svg>
  );
}

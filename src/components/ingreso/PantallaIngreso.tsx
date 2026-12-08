import type { ReactNode } from 'react';
import LocalTaxiIcon from '@mui/icons-material/LocalTaxi';
import MapaAnimado from './MapaAnimado';
import './ingreso.css';

/** Marcador de mapa con un taxi: el isotipo de "Tecnología TaxiAsiste". */
function PinTaxi({ tamano }: { tamano: number }) {
  return (
    <span className="ingreso-pin" style={{ width: tamano, height: tamano * 1.15 }}>
      <svg viewBox="0 0 40 46" aria-hidden="true">
        <path d="M20 1C9.5 1 1 9.3 1 19.600C1 31 14 38 20 45C26 38 39 31 39 19.600C39 9.3 30.5 1 20 1Z" fill="#FFC933" />
        <circle cx="20" cy="19" r="14" fill="#151c2b" />
      </svg>
      <LocalTaxiIcon style={{ fontSize: tamano * 0.52, top: tamano * 0.22 }} />
    </span>
  );
}

function Nombre({ className }: { className: string }) {
  return <p className={className}>TAXIS <span>CERRO BULNES</span></p>;
}

/** Marco de las pantallas sin sesión: mapa de la central a la izquierda y tarjeta a la derecha. */
export default function PantallaIngreso({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div className="ingreso">
      <aside className="ingreso-izquierda">
        <MapaAnimado />
        <div className="ingreso-marca">
          <div className="ingreso-marca-fila">
            <span className="ingreso-sello"><LocalTaxiIcon /></span>
            <div>
              <Nombre className="ingreso-marca-nombre" />
              <p className="ingreso-marca-bajada">Central de Despacho • Cerro Navia - Félix Bulnes</p>
            </div>
          </div>
          <p className="ingreso-marca-tecnologia">
            Operado con tecnología <PinTaxi tamano={18} /> <strong>TaxiAsiste</strong>
          </p>
        </div>
      </aside>

      <main className="ingreso-derecha">
        <div className="ingreso-tecnologia">
          <PinTaxi tamano={32} />
          <div>
            <strong>TaxiAsiste</strong>
            <span>Tecnología TaxiAsiste</span>
          </div>
        </div>

        <div className="ingreso-tarjeta">
          {/* Luz que recorre el borde de la tarjeta */}
          <svg className="ingreso-borde" aria-hidden="true">
            <rect className="ingreso-borde-halo" rx="20" pathLength={100} />
            <rect className="ingreso-borde-luz" rx="20" pathLength={100} />
          </svg>

          <header>
            <div className="ingreso-tarjeta-marca">
              <span className="ingreso-sello ingreso-sello--chico"><LocalTaxiIcon /></span>
              <div>
                <Nombre className="ingreso-tarjeta-nombre" />
                <p className="ingreso-tarjeta-bajada">Agrupación Félix Bulnes</p>
              </div>
            </div>
            <h1>{titulo}</h1>
          </header>

          {children}
        </div>

        <p className="ingreso-pie">Taxis Cerro Bulnes • Central de Despacho Félix Bulnes • TaxiAsiste</p>
      </main>
    </div>
  );
}

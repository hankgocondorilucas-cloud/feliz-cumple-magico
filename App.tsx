import { useMemo } from 'react';
import Creator from './components/Creator';
import Gift from './components/Gift';
import { decodeData } from './lib/data';

export default function App() {
  const { raw, data } = useMemo(() => {
    const r = new URLSearchParams(window.location.search).get('data');
    return { raw: r, data: r ? decodeData(r) : null };
  }, []);

  const goCreator = () => {
    window.location.href = window.location.pathname;
  };

  if (data) return <Gift data={data} exitLabel="Crear mi propia tarjeta" onExit={goCreator} />;
  return <Creator invalidLink={!!raw} />;
}

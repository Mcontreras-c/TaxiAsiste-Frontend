/** Estilos de campos y botón compartidos por las pantallas sin sesión. */

const ORO = '#ffc933';

export const estiloCampo = {
  '& .MuiOutlinedInput-root': { borderRadius: '10px', backgroundColor: 'rgba(255,255,255,.06)' },
  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,.18)' },
  '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,.4)' },
  '& .MuiOutlinedInput-root.Mui-focused': { boxShadow: '0 0 16px rgba(255,201,51,.28)' },
  '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: ORO },
  '& .MuiOutlinedInput-root.Mui-error .MuiOutlinedInput-notchedOutline': { borderColor: '#f87171' },
  '& input': { color: '#fff' },
  // Sin esto el autocompletado del navegador pinta el campo de blanco.
  '& input:-webkit-autofill': { WebkitBoxShadow: '0 0 0 100px #2a3140 inset', WebkitTextFillColor: '#fff' },
};

export const estiloBoton = {
  py: 1.5, fontSize: 17, fontWeight: 700, borderRadius: '10px', color: '#151a26',
  background: 'linear-gradient(100deg, #e8a51b 0%, #ffd451 52%, #e29d17 100%)',
  boxShadow: '0 8px 28px rgba(255,190,40,.35)',
  '&:hover': { filter: 'brightness(1.07)', boxShadow: '0 10px 34px rgba(255,190,40,.5)' },
  '&.Mui-disabled': { color: '#151a26', opacity: 0.6 },
};

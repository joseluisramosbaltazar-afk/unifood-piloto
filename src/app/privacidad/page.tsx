// Aviso de privacidad simplificado para la prueba piloto. Revisar y completar antes de operar de forma real.
export const metadata = { title: "Aviso de privacidad · UNIFOOD" };

export default function Privacidad() {
  return (
    <main className="max-w-2xl mx-auto px-4 py-10 space-y-4 text-sm leading-relaxed">
      <h1 className="text-2xl font-bold">Aviso de privacidad (prueba piloto)</h1>
      <p><strong>Responsable:</strong> equipo de UNIFOOD (prueba piloto en la plaza FCAM). Contacto: <em>[agrega aquí tu correo de contacto]</em>.</p>
      <p><strong>Datos que recopilamos:</strong> nombre, correo, contraseña (almacenada cifrada, nunca en texto plano), número de control y facultad (opcionales) y tu historial de pedidos.</p>
      <p><strong>Para qué los usamos:</strong> crear tu cuenta, gestionar tus pedidos con los puestos y mejorar la aplicación durante el piloto. Los puestos solo ven tu nombre, correo y el contenido de tus pedidos.</p>
      <p><strong>Tus derechos:</strong> puedes pedir acceso, corrección o eliminación de tus datos escribiendo al contacto indicado. No vendemos ni compartimos tus datos con terceros.</p>
      <p><a href="/" className="underline">← Volver</a></p>
    </main>
  );
}

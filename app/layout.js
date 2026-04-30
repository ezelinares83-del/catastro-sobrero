export const metadata = {
  title: 'Catastro Digital Flia Sobrero',
  description: 'Archivo digital privado de campos rurales'
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}

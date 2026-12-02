export const metadata = {
  title: 'Cloud Dev Sandbox',
  description: 'Browser-based VS Code sandbox',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0 }}>{children}</body>
    </html>
  );
}

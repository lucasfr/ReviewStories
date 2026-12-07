import { ScrollViewStyleReset } from 'expo-router/html';

// Controls the <head> of the web build.
export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, shrink-to-fit=no, viewport-fit=cover"
        />

        {/* PWA */}
        <link rel="manifest" href="/manifest.json" />
        <link rel="icon" type="image/svg+xml" href="/icon.svg" />
        <link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        {/* No apple-mobile-web-app-status-bar-style here. The "default" value forces a white bar, and
            "black-translucent" is deprecated and always draws white text. Without it, the iOS status bar
            takes the colour of the page, set below and in theme-color. */}
        <meta name="apple-mobile-web-app-title" content="Review Stories" />
        <meta name="theme-color" content="#EEF4FA" />
        <meta name="color-scheme" content="light" />

        <title>Review Stories</title>
        <meta
          name="description"
          content="Log books, TV, films and music, then turn a review into an Instagram story."
        />

        <ScrollViewStyleReset />

        <style>{`
          :root { color-scheme: light; }
          html, body { background-color: #EEF4FA; height: 100%; overflow: hidden; overscroll-behavior: none; }
          /* Pin the app to the visible area. In an installed iOS web app 100vh and 100dvh can be taller
             than what is on screen, which pushed the tab bar's labels off the bottom. */
          #root {
            position: fixed;
            top: 0;
            right: 0;
            bottom: 0;
            left: 0;
          }
          /* TallyApp's focus state: blue border with a soft ring */
          input:focus, textarea:focus {
            outline: none !important;
            border-color: rgba(68,172,255,0.5) !important;
            box-shadow: 0 0 0 3px rgba(68,172,255,0.12) !important;
          }
          input, textarea {
            box-sizing: border-box !important;
            max-width: 100% !important;
          }
        `}</style>
      </head>
      <body>{children}</body>
    </html>
  );
}

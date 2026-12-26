/// <reference types="vite/client" />

declare module "@fontsource-variable/nunito";

// Injected by the kid-mode Android WebView; absent in a normal browser.
interface Window {
  KidMode?: {
    answer(right: boolean): void;
    done(right: boolean): void;
  };
}

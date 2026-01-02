/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * React 19 Module Type Declarations
 *
 * Declares missing type definitions for React 19 modules.
 * These are required when using jsx: "react-jsx" in tsconfig.
 */

declare namespace JSX {
  interface IntrinsicElements {
    [key: string]: any;
  }
}

declare module 'react/jsx-runtime' {
  const Fragment: any;
  const jsx: any;
  const jsxs: any;
  const jsxDEV: any;
}

declare module 'react-dom/client' {
  const createRoot: any;
  const hydrateRoot: any;
}

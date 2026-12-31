import { StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import "./index.css";
import router from "./routes/Router.jsx";
import AuthProvider from "./contexts/AuthProvider.jsx";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element not found.");
}

createRoot(rootElement).render(
  <StrictMode>
    <AuthProvider>
      <Suspense
        fallback={
          <main
            className="flex min-h-screen items-center justify-center bg-gray-50 px-4 text-sm text-gray-600"
            role="status"
          >
            Loading page...
          </main>
        }
      >
        <RouterProvider router={router} />
      </Suspense>

      <Toaster
        position="top-right"
        reverseOrder={false}
        gutter={10}
        toastOptions={{
          duration: 3000,
          style: {
            borderRadius: "12px",
            background: "#101827",
            color: "#fff",
            fontSize: "14px",
            fontWeight: "500",
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: "#1f7045",
              secondary: "#fff",
            },
          },
          error: {
            duration: 4000,
            iconTheme: {
              primary: "#c23630",
              secondary: "#fff",
            },
          },
        }}
      />
    </AuthProvider>
  </StrictMode>
);
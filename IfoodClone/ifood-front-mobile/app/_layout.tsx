import { SacolaProvider } from "../context/SacolaContext";
import React, { useEffect, useState } from "react";
import { Platform } from "react-native";
import { Splash } from "@/components/Splash";
import { Stack } from "expo-router";

// Na web, a abertura aparece só na primeira visita da aba,
// e não a cada recarga ou link aberto direto.
const CHAVE_SPLASH = "splashVisto";

function splashJaVisto() {
  if (Platform.OS !== "web") return false;
  try {
    return window.sessionStorage.getItem(CHAVE_SPLASH) === "1";
  } catch {
    return false;
  }
}

export default function RootLayout() {
  const [loading, setLoading] = useState(true);

  // Lido depois da montagem para a página gerada no build (HTML estático)
  // e a primeira renderização no navegador serem iguais
  useEffect(() => {
    if (splashJaVisto()) setLoading(false);
  }, []);

  const terminarSplash = () => {
    if (Platform.OS === "web") {
      try {
        window.sessionStorage.setItem(CHAVE_SPLASH, "1");
      } catch {}
    }
    setLoading(false);
  };

  // animação de abertura
  if (loading) {
    return <Splash onFinish={terminarSplash} />;
  }

  return (
    <SacolaProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
      </Stack>
    </SacolaProvider>
  );
}

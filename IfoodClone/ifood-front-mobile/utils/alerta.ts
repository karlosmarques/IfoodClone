import { Alert, AlertButton, Platform } from "react-native";

/**
 * Mostra um aviso que funciona no celular e no navegador.
 *
 * No React Native Web, `Alert.alert` não faz nada: o aviso não aparece e os
 * botões nunca são chamados. Na web usamos `window.alert` (um botão) ou
 * `window.confirm` (cancelar + ação); no celular, o `Alert` nativo.
 */
export function alerta(titulo: string, mensagem?: string, botoes?: AlertButton[]) {
  if (Platform.OS !== "web") {
    Alert.alert(titulo, mensagem, botoes);
    return;
  }

  const texto = mensagem ? `${titulo}\n\n${mensagem}` : titulo;
  const acoes = (botoes ?? []).filter((b) => b.style !== "cancel");
  const temCancelar = (botoes ?? []).some((b) => b.style === "cancel");

  if (temCancelar && acoes.length > 0) {
    // "OK" executa a ação principal; "Cancelar" executa o botão de cancelar
    if (window.confirm(texto)) {
      acoes[0].onPress?.();
    } else {
      botoes?.find((b) => b.style === "cancel")?.onPress?.();
    }
    return;
  }

  window.alert(texto);
  acoes[0]?.onPress?.();
}

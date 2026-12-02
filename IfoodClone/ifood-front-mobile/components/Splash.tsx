import React, { useCallback, useEffect, useRef } from "react";
import LottieView from "lottie-react-native";
import { View, StyleSheet } from "react-native";

type Props = {
  onFinish: () => void;
};

// A animação dura 3s. Se ela não carregar (na web o player baixa um arquivo
// de uma CDN), segue em frente depois de 4s para o app não ficar preso aqui.
const TEMPO_MAXIMO_MS = 4000;

export function Splash({ onFinish }: Props) {
  const terminou = useRef(false);
  const finalizar = useCallback(() => {
    if (terminou.current) return;
    terminou.current = true;
    onFinish();
  }, [onFinish]);

  useEffect(() => {
    const timer = setTimeout(finalizar, TEMPO_MAXIMO_MS);
    return () => clearTimeout(timer);
  }, [finalizar]);

  return (
    <View style={styles.container}>
      <LottieView
        source={require("../assets/images/splash.json")}
        autoPlay
        loop={false}
        onAnimationFinish={finalizar}
        style={{ width: 250, height: 250 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#EA1D2C",
    justifyContent: "center",
    alignItems: "center",
  },
});

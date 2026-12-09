import React, { useEffect, useRef } from "react";
import { Animated, Platform, StyleSheet, View, ViewStyle } from "react-native";
import { cores, sombra } from "../constants/ui";

/** Bloco cinza que pulsa enquanto o conteúdo carrega. */
export function Bloco({ style }: { style?: ViewStyle | ViewStyle[] }) {
  const opacidade = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    const animacao = Animated.loop(
      Animated.sequence([
        Animated.timing(opacidade, { toValue: 1, duration: 700, useNativeDriver: Platform.OS !== "web" }),
        Animated.timing(opacidade, { toValue: 0.5, duration: 700, useNativeDriver: Platform.OS !== "web" }),
      ])
    );
    animacao.start();
    return () => animacao.stop();
  }, [opacidade]);

  return <Animated.View style={[styles.bloco, style, { opacity: opacidade }]} />;
}

/** Card de loja da lista do Início. */
export function SkeletonLoja() {
  return (
    <View style={styles.loja}>
      <Bloco style={{ width: 64, height: 64, borderRadius: 14 }} />
      <View style={{ flex: 1, marginLeft: 12, gap: 8 }}>
        <Bloco style={{ width: "70%", height: 14 }} />
        <Bloco style={{ width: "50%", height: 11 }} />
        <Bloco style={{ width: "40%", height: 11 }} />
      </View>
    </View>
  );
}

/** Card de loja da grade da Busca. */
export function SkeletonCard() {
  return (
    <View style={styles.card}>
      <Bloco style={{ width: "100%", height: 96, borderRadius: 0 }} />
      <View style={{ padding: 12, gap: 8 }}>
        <Bloco style={{ width: "80%", height: 14 }} />
        <Bloco style={{ width: "55%", height: 11 }} />
      </View>
    </View>
  );
}

/** Produto do cardápio da loja. */
export function SkeletonProduto() {
  return (
    <View style={styles.produto}>
      <View style={{ flex: 1, gap: 8, paddingRight: 12 }}>
        <Bloco style={{ width: "65%", height: 14 }} />
        <Bloco style={{ width: "90%", height: 11 }} />
        <Bloco style={{ width: "30%", height: 13, marginTop: 4 }} />
      </View>
      <Bloco style={{ width: 96, height: 96, borderRadius: 14 }} />
    </View>
  );
}

/** Card de pedido do histórico. */
export function SkeletonPedido() {
  return (
    <View style={[styles.produto, { flexDirection: "column", alignItems: "stretch", gap: 12 }]}>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
        <Bloco style={{ width: 44, height: 44, borderRadius: 12 }} />
        <View style={{ flex: 1, gap: 6 }}>
          <Bloco style={{ width: "60%", height: 14 }} />
          <Bloco style={{ width: "45%", height: 11 }} />
        </View>
      </View>
      <Bloco style={{ width: "100%", height: 36 }} />
      <Bloco style={{ width: "35%", height: 18 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  bloco: { backgroundColor: "#E7E7EC", borderRadius: 8 },
  loja: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: cores.superficie,
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
    ...sombra,
  },
  card: {
    flex: 1,
    backgroundColor: cores.superficie,
    borderRadius: 16,
    overflow: "hidden",
    ...sombra,
  },
  produto: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: cores.superficie,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    ...sombra,
  },
});

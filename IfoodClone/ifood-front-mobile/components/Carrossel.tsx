import { Ionicons } from "@expo/vector-icons";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { cores } from "../constants/ui";

export type Slide = {
  titulo: string;
  sub: string;
  imagem: string;
  /** Texto do botão no slide (ex.: "Ver pizzarias") */
  acao?: string;
  onPress?: () => void;
};

const INTERVALO_MS = 4000;
const ALTURA = 164;

/**
 * Carrossel de banners do Início: passa sozinho a cada 4 s, pode ser
 * arrastado e para de passar enquanto a pessoa está mexendo nele.
 */
export default function Carrossel({ slides }: { slides: Slide[] }) {
  const scroll = useRef<ScrollView>(null);
  const [largura, setLargura] = useState(0);
  const [atual, setAtual] = useState(0);
  const pausado = useRef(false);
  const retomar = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Zoom lento na imagem do slide atual (efeito "Ken Burns")
  const zoom = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    zoom.setValue(1);
    const anim = Animated.timing(zoom, {
      toValue: 1.08,
      duration: INTERVALO_MS + 600,
      useNativeDriver: Platform.OS !== "web",
    });
    anim.start();
    return () => anim.stop();
  }, [atual, zoom]);

  const irPara = useCallback(
    (i: number, animado = true) => {
      if (!largura) return;
      scroll.current?.scrollTo({ x: i * largura, animated: animado });
      setAtual(i);
    },
    [largura]
  );

  // Avanço automático
  useEffect(() => {
    if (!largura || slides.length < 2) return;
    const timer = setInterval(() => {
      if (pausado.current) return;
      setAtual((i) => {
        const proximo = (i + 1) % slides.length;
        scroll.current?.scrollTo({ x: proximo * largura, animated: true });
        return proximo;
      });
    }, INTERVALO_MS);
    return () => clearInterval(timer);
  }, [largura, slides.length]);

  useEffect(() => () => {
    if (retomar.current) clearTimeout(retomar.current);
  }, []);

  const pausar = () => {
    pausado.current = true;
    if (retomar.current) clearTimeout(retomar.current);
  };

  // Volta a passar sozinho um tempo depois que a pessoa solta
  const soltar = () => {
    if (retomar.current) clearTimeout(retomar.current);
    retomar.current = setTimeout(() => {
      pausado.current = false;
    }, INTERVALO_MS);
  };

  const aoRolar = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!largura) return;
    const i = Math.round(e.nativeEvent.contentOffset.x / largura);
    if (i !== atual && i >= 0 && i < slides.length) setAtual(i);
  };

  return (
    <View style={styles.container}>
      <View
        style={styles.janela}
        onLayout={(e) => setLargura(e.nativeEvent.layout.width)}
        // Na web não há "arrastar": passar o mouse por cima pausa
        {...(Platform.OS === "web"
          ? ({ onMouseEnter: pausar, onMouseLeave: soltar } as object)
          : {})}
      >
        {largura > 0 && (
          <ScrollView
            ref={scroll}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={aoRolar}
            scrollEventThrottle={16}
            onScrollBeginDrag={pausar}
            onScrollEndDrag={soltar}
          >
            {slides.map((s, i) => (
              <Pressable
                key={s.titulo}
                style={[styles.slide, { width: largura }]}
                onPress={s.onPress}
                accessibilityRole="button"
                accessibilityLabel={`${s.titulo}. ${s.sub}`}
              >
                <Animated.Image
                  source={{ uri: s.imagem }}
                  style={[styles.imagem, i === atual && { transform: [{ scale: zoom }] }]}
                />
                <View style={styles.sombra} />
                <View style={styles.texto}>
                  <Text style={styles.titulo}>{s.titulo}</Text>
                  <Text style={styles.sub}>{s.sub}</Text>
                  {s.acao && (
                    <View style={styles.acao}>
                      <Text style={styles.acaoTexto}>{s.acao}</Text>
                      <Ionicons name="arrow-forward" size={14} color={cores.vermelho} />
                    </View>
                  )}
                </View>
              </Pressable>
            ))}
          </ScrollView>
        )}
      </View>

      {slides.length > 1 && (
        <View style={styles.pontos}>
          {slides.map((s, i) => (
            <Pressable
              key={s.titulo}
              onPress={() => {
                pausar();
                irPara(i);
                soltar();
              }}
              hitSlop={8}
              accessibilityLabel={`Ir para o banner ${i + 1}`}
            >
              <View style={[styles.ponto, i === atual && styles.pontoAtivo]} />
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, paddingTop: 16 },
  janela: {
    height: ALTURA,
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: "#DDD",
  },
  slide: { height: ALTURA, overflow: "hidden" },
  imagem: { ...StyleSheet.absoluteFillObject, width: "100%", height: "100%" },
  sombra: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.38)" },
  texto: { position: "absolute", left: 18, right: 18, bottom: 16 },
  titulo: { color: "#fff", fontSize: 22, fontWeight: "800" },
  sub: { color: "#fff", fontSize: 13, marginTop: 2, opacity: 0.92 },
  acao: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 4,
    marginTop: 10,
    backgroundColor: "#fff",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  acaoTexto: { color: cores.vermelho, fontWeight: "700", fontSize: 12 },
  pontos: { flexDirection: "row", justifyContent: "center", gap: 6, marginTop: 10 },
  ponto: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#D3D3DA" },
  pontoAtivo: { width: 18, backgroundColor: cores.vermelho },
});

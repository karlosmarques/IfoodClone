import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { cores } from "../constants/ui";

const ETAPAS = [
  { status: "REALIZADO", label: "Recebido", icone: "receipt-outline" },
  { status: "EM_PREPARO", label: "Em preparo", icone: "flame-outline" },
  { status: "SAIU_PARA_ENTREGA", label: "A caminho", icone: "bicycle-outline" },
  { status: "ENTREGUE", label: "Entregue", icone: "checkmark" },
] as const;

/**
 * Linha do tempo do pedido: Recebido → Em preparo → A caminho → Entregue.
 * Não aparece para pedidos aguardando pagamento ou cancelados.
 */
export default function LinhaDoTempo({ status }: { status: string }) {
  const atual = ETAPAS.findIndex((e) => e.status === status);
  if (atual === -1) return null;

  return (
    <View style={styles.container} accessibilityLabel={`Etapa ${atual + 1} de 4: ${ETAPAS[atual].label}`}>
      {ETAPAS.map((e, i) => {
        const feita = i <= atual;
        const ehAtual = i === atual;
        return (
          <View key={e.status} style={styles.etapa}>
            <View style={styles.trilho}>
              {/* metade esquerda e direita da linha que liga as etapas */}
              <View style={[styles.linha, i <= atual && styles.linhaFeita, i === 0 && styles.invisivel]} />
              <View
                style={[
                  styles.bolinha,
                  feita && styles.bolinhaFeita,
                  ehAtual && styles.bolinhaAtual,
                ]}
              >
                <Ionicons name={e.icone} size={14} color={feita ? "#fff" : "#B5B5BD"} />
              </View>
              <View
                style={[
                  styles.linha,
                  i < atual && styles.linhaFeita,
                  i === ETAPAS.length - 1 && styles.invisivel,
                ]}
              />
            </View>
            <Text style={[styles.label, feita && styles.labelFeita, ehAtual && styles.labelAtual]}>
              {e.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: "row", marginTop: 14 },
  etapa: { flex: 1, alignItems: "center" },
  trilho: { flexDirection: "row", alignItems: "center", alignSelf: "stretch", height: 34 },
  linha: { flex: 1, height: 3, backgroundColor: "#E7E7EC" },
  linhaFeita: { backgroundColor: cores.vermelho },
  invisivel: { backgroundColor: "transparent" },
  bolinha: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#F0F0F3",
    alignItems: "center",
    justifyContent: "center",
  },
  bolinhaFeita: { backgroundColor: cores.vermelho },
  bolinhaAtual: { borderWidth: 3, borderColor: cores.vermelhoClaro, width: 34, height: 34, borderRadius: 17 },
  label: { fontSize: 11, color: "#A0A0A8", marginTop: 6, textAlign: "center" },
  labelFeita: { color: cores.texto },
  labelAtual: { fontWeight: "800", color: cores.vermelho },
});

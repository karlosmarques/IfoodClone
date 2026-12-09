import { alerta } from "@/utils/alerta";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { Input } from "@rneui/themed";
import axios from "axios";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { cores, sombra } from "@/constants/ui";
import { API_BASE_URL } from "./config";

export type Endereco = {
  rua: string;
  numero: string;
  bairro: string;
  cidade: string;
  estado: string;
  cep: string;
};

export default function EnderecoScreen() {
  const router = useRouter();

  const [endereco, setEndereco] = useState<Endereco>({
    rua: "",
    numero: "",
    bairro: "",
    cidade: "",
    estado: "",
    cep: "",
  });
  const [loading, setLoading] = useState(true);
  const [editavel, setEditavel] = useState(false);

  const atualizarCampo = (campo: keyof Endereco, valor: string) => {
    setEndereco((prev) => ({ ...prev, [campo]: valor }));
  };

  // Função para carregar endereço do servidor
  const carregarEndereco = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("token");
      if (!token) return;
      const response = await axios.get(`${API_BASE_URL}/endereco`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data) {
        setEndereco(response.data); // atualiza estado
        await AsyncStorage.setItem("endereco", JSON.stringify(response.data)); // salva localmente
        setEditavel(false);
      } else {
        // 204: o usuário ainda não cadastrou endereço
        await AsyncStorage.removeItem("endereco");
      }
    } catch (error) {
      console.error("Erro ao carregar endereço:", error);

      // tenta carregar do AsyncStorage se o servidor falhar
      const local = await AsyncStorage.getItem("endereco");
      if (local) {
        setEndereco(JSON.parse(local));
        setEditavel(false);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarEndereco();
  }, []);

  const salvarEndereco = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      await axios.put(`${API_BASE_URL}/endereco/editar`, endereco, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alerta("Sucesso", "Endereço salvo com sucesso!");
      await AsyncStorage.setItem("endereco", JSON.stringify(endereco));
      setEditavel(false);
    } catch (error) {
      console.error(error);
      alerta("Erro", "Não foi possível salvar o endereço.");
    }
  };

  const excluirEndereco = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      await axios.delete(`${API_BASE_URL}/endereco/excluir`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alerta("Endereço excluído!");
      const vazio = { rua: "", numero: "", bairro: "", cidade: "", estado: "", cep: "" };
      setEndereco(vazio);
      await AsyncStorage.setItem("endereco", JSON.stringify(vazio));
      setEditavel(false);
    } catch (error) {
      console.error(error);
      alerta("Erro", "Não foi possível excluir o endereço.");
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#E21E2D" />
      </View>
    );
  }

  const temEndereco = Object.values(endereco).some((v) => String(v ?? "").trim() !== "");

  const confirmarExclusao = () =>
    alerta("Excluir endereço", "Tem certeza que deseja excluir este endereço?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Excluir", style: "destructive", onPress: excluirEndereco },
    ]);

  const linhas: [string, keyof Endereco][] = [
    ["Rua", "rua"],
    ["Número", "numero"],
    ["Bairro", "bairro"],
    ["Cidade", "cidade"],
    ["Estado", "estado"],
    ["CEP", "cep"],
  ];

  return (
    <ScrollView style={{ backgroundColor: cores.fundo }} contentContainerStyle={styles.container}>
      <View style={styles.topo}>
        <TouchableOpacity onPress={() => router.push("/(tabs)/perfil")} style={styles.voltar}>
          <Icon name="chevron-left" size={28} color={cores.texto} />
        </TouchableOpacity>
        <Text style={styles.titulo}>Endereço de entrega</Text>
        <View style={styles.voltar} />
      </View>

      {!temEndereco && !editavel ? (
        <View style={styles.vazio}>
          <View style={styles.vazioIcone}>
            <Ionicons name="location-outline" size={40} color={cores.vermelho} />
          </View>
          <Text style={styles.vazioTitulo}>Nenhum endereço cadastrado</Text>
          <Text style={styles.vazioSub}>
            Cadastre onde você quer receber seus pedidos.
          </Text>
          <TouchableOpacity style={styles.botao} onPress={() => setEditavel(true)}>
            <Text style={styles.botaoTexto}>Cadastrar endereço</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.card}>
          {editavel ? (
            <>
              <Input
                label="Rua"
                value={endereco.rua}
                onChangeText={(t) => atualizarCampo("rua", t)}
                placeholder="Ex.: Avenida Brasil"
              />
              <Input
                label="Número"
                value={endereco.numero}
                onChangeText={(t) => atualizarCampo("numero", t)}
                placeholder="123"
                keyboardType="numeric"
              />
              <Input
                label="Bairro"
                value={endereco.bairro}
                onChangeText={(t) => atualizarCampo("bairro", t)}
                placeholder="Centro"
              />
              <Input
                label="Cidade"
                value={endereco.cidade}
                onChangeText={(t) => atualizarCampo("cidade", t)}
                placeholder="São Paulo"
              />
              <Input
                label="Estado"
                value={endereco.estado}
                onChangeText={(t) => atualizarCampo("estado", t)}
                placeholder="SP"
                maxLength={2}
              />
              <Input
                label="CEP"
                value={endereco.cep}
                onChangeText={(t) => atualizarCampo("cep", t)}
                placeholder="00000-000"
                maxLength={9}
                keyboardType="numeric"
              />

              <TouchableOpacity style={styles.botao} onPress={salvarEndereco}>
                <Text style={styles.botaoTexto}>Salvar endereço</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.botaoSecundario}
                onPress={() => (temEndereco ? carregarEndereco() : setEditavel(false))}
              >
                <Text style={styles.botaoSecundarioTexto}>Cancelar</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              {linhas.map(([label, campo]) => (
                <View key={campo} style={styles.linha}>
                  <Text style={styles.label}>{label}</Text>
                  <Text style={styles.valor}>{endereco[campo] || "—"}</Text>
                </View>
              ))}

              <TouchableOpacity style={styles.botao} onPress={() => setEditavel(true)}>
                <Text style={styles.botaoTexto}>Editar endereço</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.botaoSecundario} onPress={confirmarExclusao}>
                <Text style={styles.botaoSecundarioTexto}>Excluir endereço</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 32, flexGrow: 1 },
  topo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  voltar: { width: 40, height: 40, justifyContent: "center" },
  titulo: { fontSize: 18, fontWeight: "800", color: cores.texto },
  card: {
    backgroundColor: cores.superficie,
    borderRadius: 18,
    padding: 16,
    ...sombra,
  },
  linha: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: cores.borda,
    gap: 12,
  },
  label: { fontSize: 14, color: cores.textoSuave },
  valor: { fontSize: 15, fontWeight: "600", color: cores.texto, flexShrink: 1, textAlign: "right" },
  botao: {
    backgroundColor: cores.vermelho,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 16,
  },
  botaoTexto: { color: "#fff", fontWeight: "700", fontSize: 16 },
  botaoSecundario: {
    borderWidth: 1,
    borderColor: cores.vermelho,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 10,
  },
  botaoSecundarioTexto: { color: cores.vermelho, fontWeight: "700", fontSize: 16 },
  vazio: { alignItems: "center", paddingTop: 60, paddingHorizontal: 24 },
  vazioIcone: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: cores.vermelhoClaro,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  vazioTitulo: { fontSize: 19, fontWeight: "800", color: cores.texto, marginBottom: 8 },
  vazioSub: {
    fontSize: 15,
    color: cores.textoSuave,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 24,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});

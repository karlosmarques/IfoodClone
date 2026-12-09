import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import axios from 'axios';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import SacolaFlutuante from '@/components/botSacola';
import Carrossel from '@/components/Carrossel';
import { SkeletonLoja } from '@/components/Skeleton';
import { cores, imagemUrl, notaDaLoja, sombra } from '@/constants/ui';
import { API_BASE_URL } from "../config";

type Loja = {
  idRestaurante: number;
  nome: string;
  urlImagem: string;
  raio_entrega?: string;
  categoria?: { id: number; nome: string; urlImagem: string };
};

type Categoria = {
  id: number;
  nome: string;
  urlImagem: string;
};

type RootStackParamList = {
  ProdutosRestaurante: { id: number };
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

// Banners do carrossel. "categoria" liga o banner ao filtro de lojas.
// As fotos com /uploads vêm da própria API (dados de demonstração).
const BANNERS = [
  {
    titulo: 'Cantina italiana',
    sub: 'Pizzas e massas perto de você',
    imagem: 'https://raw.githubusercontent.com/ViniciusX22/onebitfood/master/public/images/categories/italian.jpeg',
    categoria: 'Pizzaria',
    acao: 'Ver pizzarias',
  },
  {
    titulo: 'Hambúrguer na brasa',
    sub: 'Smash, cheddar e batata rústica',
    imagem: '/uploads/231076c2-b2ce-4eb3-9888-2aa809ec2f0e_xburguer.jfif',
    categoria: 'Hamburgueria',
    acao: 'Ver hamburguerias',
  },
  {
    titulo: 'Japonesa hoje',
    sub: 'Sushis e temakis fresquinhos',
    imagem: 'https://raw.githubusercontent.com/ViniciusX22/onebitfood/master/public/images/categories/japonese.jpeg',
    categoria: 'Japonesa',
    acao: 'Ver japonesas',
  },
  {
    titulo: 'Sabores do Nordeste',
    sub: 'Carne de sol, baião e cuscuz',
    imagem: '/uploads/6afb103a-dbbd-4451-9e9c-5b3cf5407570_porcao_de_carne_fatiada_com_farofa_e_vinagrete.jpg',
    categoria: 'Nordestina',
    acao: 'Ver lojas',
  },
  {
    titulo: 'Hora do docinho',
    sub: 'Brigadeiros, cookies e bolos',
    imagem: '/uploads/974266ad-5608-4f5d-9ad1-b6b2d6df03f1_brigadeiros.jfif',
    categoria: 'Doceria',
    acao: 'Ver docerias',
  },
];

export default function Principal() {
  const navigation = useNavigation<NavigationProp>();
  const [loading, setLoading] = useState(true);
  const [lojas, setLojas] = useState<Loja[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [categoriaSelecionada, setCategoriaSelecionada] = useState<number | null>(null);
  const [endereco, setEndereco] = useState<string | null>(null);
  const [logado, setLogado] = useState(false);
  const router = useRouter();
  const rolagem = useRef<ScrollView>(null);
  const posicaoLojas = useRef(0);

  // Banner clicado: filtra e rola a tela até a lista de lojas
  const abrirCategoria = (id: number) => {
    setCategoriaSelecionada(id);
    rolagem.current?.scrollTo({ y: Math.max(posicaoLojas.current - 8, 0), animated: true });
  };

  // Endereço do topo: da API quando logado, senão o salvo no aparelho
  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      (async () => {
        const token = await AsyncStorage.getItem('token');
        if (ativo) setLogado(!!token);
        if (!token) {
          if (ativo) setEndereco(null);
          return;
        }
        try {
          const { data } = await axios.get(`${API_BASE_URL}/endereco`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (ativo) setEndereco(data?.rua ? `${data.rua}${data.numero ? `, ${data.numero}` : ''}` : null);
        } catch {
          const local = await AsyncStorage.getItem('endereco');
          const e = local ? JSON.parse(local) : null;
          if (ativo) setEndereco(e?.rua ? `${e.rua}${e.numero ? `, ${e.numero}` : ''}` : null);
        }
      })();
      return () => {
        ativo = false;
      };
    }, [])
  );

  // Carregar lojas
  useEffect(() => {
    async function carregarLojas() {
      try {
        const token = await AsyncStorage.getItem("token");

        const response = await axios.get(
          `${API_BASE_URL}/restaurante/mobile`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );

        const dados = Array.isArray(response.data)
          ? response.data
          : response.data.lojas || [];

        setLojas(dados);
      } catch (error) {
        console.error("Erro ao carregar lojas:", error);
      } finally {
        setLoading(false);
      }
    }

    carregarLojas();
  }, []);

  // Carregar categorias
  useEffect(() => {
    async function carregarCategorias() {
      try {
        const token = await AsyncStorage.getItem("token");

        const response = await axios.get(
          `${API_BASE_URL}/categorias/restaurantes`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );

        const dados = Array.isArray(response.data)
          ? response.data
          : response.data.categorias || [];

        setCategorias(dados);
      } catch (error) {
        console.error("Erro ao carregar categorias:", error);
      }
    }

    carregarCategorias();
  }, []);

  // Filtrar lojas pela categoria selecionada
  const lojasFiltradas = categoriaSelecionada
    ? lojas.filter((l) => l.categoria?.id === categoriaSelecionada)
    : lojas;

  // Clicar de novo na categoria remove o filtro
  const handleCategoriaClick = (categoriaId: number) => {
    setCategoriaSelecionada(categoriaId === categoriaSelecionada ? null : categoriaId);
  };

  const categoriaAtual = categorias.find((c) => c.id === categoriaSelecionada);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView ref={rolagem} showsVerticalScrollIndicator={false}>
        {/* TOPO */}
        <View style={styles.topo}>
          <TouchableOpacity
            style={{ flex: 1, marginRight: 12 }}
            activeOpacity={0.7}
            onPress={() =>
              router.push(
                logado ? '/endereco' : { pathname: '/login', params: { redirect: '/endereco' } }
              )
            }
          >
            <Text style={styles.entregarEm}>Entregar em</Text>
            <View style={styles.enderecoLinha}>
              <Ionicons name="location" size={16} color={cores.vermelho} />
              <Text style={styles.endereco} numberOfLines={1}>
                {endereco || (logado ? 'Cadastrar endereço' : 'Entre para informar o endereço')}
              </Text>
              <Ionicons name="chevron-down" size={16} color={cores.texto} />
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconeTopo} onPress={() => router.push('/pedidos')}>
            <Ionicons name="receipt-outline" size={22} color={cores.texto} />
          </TouchableOpacity>
        </View>

        {/* BUSCA (atalho) */}
        <TouchableOpacity
          style={styles.busca}
          activeOpacity={0.8}
          onPress={() => router.push('/busca')}
        >
          <Ionicons name="search" size={20} color={cores.vermelho} />
          <Text style={styles.buscaTexto}>Buscar restaurantes e pratos</Text>
        </TouchableOpacity>

        {/* CATEGORIAS */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriasScroll}
        >
          {categorias.map((c) => {
            const ativa = c.id === categoriaSelecionada;
            const img = imagemUrl(c.urlImagem);
            return (
              <TouchableOpacity
                key={c.id}
                style={styles.categoria}
                onPress={() => handleCategoriaClick(c.id)}
                activeOpacity={0.8}
              >
                <View style={[styles.categoriaImgBox, ativa && styles.categoriaAtiva]}>
                  {img ? (
                    <Image source={{ uri: img }} style={styles.categoriaImg} />
                  ) : (
                    <Ionicons name="restaurant-outline" size={26} color={cores.textoSuave} />
                  )}
                </View>
                <Text
                  style={[styles.categoriaNome, ativa && { color: cores.vermelho }]}
                  numberOfLines={1}
                >
                  {c.nome}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* BANNERS (carrossel) */}
        <Carrossel
          slides={BANNERS.map((b) => {
            const cat = categorias.find((c) => c.nome === b.categoria);
            return {
              titulo: b.titulo,
              sub: b.sub,
              imagem: b.imagem.startsWith('/') ? imagemUrl(b.imagem)! : b.imagem,
              acao: cat ? b.acao : undefined,
              onPress: cat ? () => abrirCategoria(cat.id) : undefined,
            };
          })}
        />

        {/* LOJAS */}
        <View style={styles.secao} onLayout={(e) => (posicaoLojas.current = e.nativeEvent.layout.y)}>
          <View style={styles.secaoTopo}>
            <Text style={styles.secaoTitulo}>
              {categoriaAtual ? categoriaAtual.nome : 'Lojas'}
            </Text>
            {categoriaAtual && (
              <TouchableOpacity onPress={() => setCategoriaSelecionada(null)}>
                <Text style={styles.limparFiltro}>Ver todas</Text>
              </TouchableOpacity>
            )}
          </View>

          {loading && [0, 1, 2, 3].map((i) => <SkeletonLoja key={i} />)}

          {!loading && lojasFiltradas.length === 0 && (
            <View style={styles.vazio}>
              <Ionicons name="storefront-outline" size={40} color="#C8C8CF" />
              <Text style={styles.vazioTexto}>Nenhuma loja encontrada</Text>
            </View>
          )}

          {lojasFiltradas.map((l) => {
            const img = imagemUrl(l.urlImagem);
            return (
              <TouchableOpacity
                key={l.idRestaurante}
                style={styles.loja}
                onPress={() =>
                  navigation.navigate("ProdutosRestaurante", {
                    id: l.idRestaurante,
                  })
                }
                activeOpacity={0.8}
              >
                {img ? (
                  <Image style={styles.lojaImg} source={{ uri: img }} />
                ) : (
                  <View style={[styles.lojaImg, styles.semImagem]}>
                    <Ionicons name="storefront-outline" size={28} color={cores.textoSuave} />
                  </View>
                )}

                <View style={styles.lojaInfo}>
                  <Text style={styles.lojaNome} numberOfLines={1}>{l.nome}</Text>
                  <View style={styles.lojaLinha}>
                    <Ionicons name="star" size={13} color="#F5A623" />
                    <Text style={styles.nota}>{notaDaLoja(l.idRestaurante)}</Text>
                    <Text style={styles.ponto}>•</Text>
                    <Text style={styles.lojaDetalhe}>{l.categoria?.nome || 'Restaurante'}</Text>
                    {l.raio_entrega ? (
                      <>
                        <Text style={styles.ponto}>•</Text>
                        <Text style={styles.lojaDetalhe}>{l.raio_entrega} km</Text>
                      </>
                    ) : null}
                  </View>
                  <View style={styles.lojaLinha}>
                    <Text style={styles.lojaDetalhe}>30-45 min</Text>
                    <Text style={styles.ponto}>•</Text>
                    <Text style={styles.entregaGratis}>Entrega grátis</Text>
                  </View>
                </View>

                <Ionicons name="chevron-forward" size={18} color="#C8C8CF" />
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={{ height: 96 }} />
      </ScrollView>

      <SacolaFlutuante />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo },

  topo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  entregarEm: { fontSize: 12, color: cores.textoSuave, fontWeight: '500' },
  enderecoLinha: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  endereco: { fontSize: 16, fontWeight: '700', color: cores.texto, flexShrink: 1 },
  iconeTopo: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: cores.superficie,
    alignItems: 'center',
    justifyContent: 'center',
    ...sombra,
  },

  busca: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 16,
    marginTop: 16,
    paddingHorizontal: 16,
    height: 48,
    borderRadius: 14,
    backgroundColor: cores.superficie,
    ...sombra,
  },
  buscaTexto: { color: cores.textoSuave, fontSize: 15 },

  categoriasScroll: { paddingHorizontal: 12, paddingTop: 20, paddingBottom: 4 },
  categoria: { alignItems: 'center', width: 76, marginHorizontal: 4 },
  categoriaImgBox: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: cores.superficie,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    marginBottom: 6,
  },
  categoriaAtiva: { borderColor: cores.vermelho },
  categoriaImg: { width: '100%', height: '100%' },
  categoriaNome: { fontSize: 12, fontWeight: '600', color: cores.texto },

  secao: { paddingHorizontal: 16, marginTop: 24 },
  secaoTopo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  secaoTitulo: { fontSize: 20, fontWeight: '800', color: cores.texto },
  limparFiltro: { color: cores.vermelho, fontWeight: '700' },

  loja: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: cores.superficie,
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
    ...sombra,
  },
  lojaImg: { width: 64, height: 64, borderRadius: 14, backgroundColor: cores.fundo },
  semImagem: { alignItems: 'center', justifyContent: 'center' },
  lojaInfo: { flex: 1, marginLeft: 12, gap: 3 },
  lojaNome: { fontSize: 16, fontWeight: '700', color: cores.texto },
  lojaLinha: { flexDirection: 'row', alignItems: 'center', gap: 4, flexWrap: 'wrap' },
  nota: { fontSize: 13, fontWeight: '700', color: '#B07A00' },
  ponto: { color: '#C8C8CF', fontSize: 12 },
  lojaDetalhe: { fontSize: 13, color: cores.textoSuave },
  entregaGratis: { fontSize: 13, color: cores.verde, fontWeight: '600' },

  vazio: { alignItems: 'center', paddingVertical: 40, gap: 8 },
  vazioTexto: { color: cores.textoSuave, fontSize: 15 },
});

package com.ifood.ifood_java.infra.demo;

import java.time.Duration;
import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.transaction.annotation.Transactional;

import com.ifood.ifood_java.entity.pedido.Pedido;
import com.ifood.ifood_java.repository.PedidoRepository;

/**
 * Modo demonstração: avança os pedidos sozinho, sem o dono mexer no painel.
 *
 * REALIZADO -> EM_PREPARO -> SAIU_PARA_ENTREGA -> ENTREGUE, um passo a cada
 * {@code app.demo.intervalo-segundos}. Só liga com DEMO_AVANCAR_PEDIDOS=true.
 *
 * Pedidos aguardando pagamento e cancelados não andam. Se o dono mudar o
 * status pelo painel, a contagem recomeça a partir dessa mudança.
 */
@Configuration
@EnableScheduling
@ConditionalOnProperty(name = "app.demo.avancar-pedidos", havingValue = "true")
public class AvancoAutomaticoPedidos {

    private static final Logger log = LoggerFactory.getLogger(AvancoAutomaticoPedidos.class);

    private static final Map<String, String> PROXIMO = Map.of(
            "REALIZADO", "EM_PREPARO",
            "EM_PREPARO", "SAIU_PARA_ENTREGA",
            "SAIU_PARA_ENTREGA", "ENTREGUE");

    private final PedidoRepository pedidoRepository;
    private final Duration intervalo;

    /** Último status visto de cada pedido e quando ele foi visto pela primeira vez. */
    private final Map<Long, String> statusVisto = new ConcurrentHashMap<>();
    private final Map<Long, Instant> desde = new ConcurrentHashMap<>();

    public AvancoAutomaticoPedidos(
            PedidoRepository pedidoRepository,
            @Value("${app.demo.intervalo-segundos:60}") long intervaloSegundos) {
        this.pedidoRepository = pedidoRepository;
        this.intervalo = Duration.ofSeconds(Math.max(intervaloSegundos, 5));
        log.info("Modo demonstração: pedidos avançam sozinhos a cada {} s.", this.intervalo.getSeconds());
    }

    @Scheduled(fixedDelay = 5000, initialDelay = 5000)
    @Transactional
    public void avancar() {
        Instant agora = Instant.now();
        List<Pedido> ativos = pedidoRepository.findByStatusIn(List.copyOf(PROXIMO.keySet()));
        Set<Long> vistos = new HashSet<>();

        for (Pedido pedido : ativos) {
            Long id = pedido.getId();
            vistos.add(id);

            // Pedido novo ou status mudado por fora (painel, pagamento): começa a contar agora
            if (!pedido.getStatus().equals(statusVisto.get(id))) {
                statusVisto.put(id, pedido.getStatus());
                desde.put(id, agora);
                continue;
            }

            if (Duration.between(desde.get(id), agora).compareTo(intervalo) >= 0) {
                String novo = PROXIMO.get(pedido.getStatus());
                pedido.setStatus(novo);
                pedidoRepository.save(pedido);
                statusVisto.put(id, novo);
                desde.put(id, agora);
                log.info("Modo demonstração: pedido #{} -> {}", id, novo);
            }
        }

        // Esquece pedidos que saíram da lista (entregues ou cancelados)
        statusVisto.keySet().retainAll(vistos);
        desde.keySet().retainAll(vistos);
    }
}

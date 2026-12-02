package com.ifood.ifood_java.infra.seed;

import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

import javax.sql.DataSource;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;
import org.springframework.stereotype.Component;

import com.ifood.ifood_java.repository.UsuarioRepository;

/**
 * Carrega as lojas, categorias e produtos da apresentação num banco vazio
 * (ex.: o MySQL recém-criado no Railway) e copia as imagens para a pasta uploads/.
 *
 * Só roda com SEED_DEMO_DATA=true e só quando ainda não existe nenhum usuário,
 * então reiniciar a API não apaga nem duplica dados.
 */
@Component
@ConditionalOnProperty(name = "app.seed-demo-data", havingValue = "true")
public class DemoDataSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DemoDataSeeder.class);

    private final DataSource dataSource;
    private final UsuarioRepository usuarioRepository;

    public DemoDataSeeder(DataSource dataSource, UsuarioRepository usuarioRepository) {
        this.dataSource = dataSource;
        this.usuarioRepository = usuarioRepository;
    }

    @Override
    public void run(ApplicationArguments args) throws Exception {
        if (usuarioRepository.count() > 0) {
            log.info("Dados de demonstração: o banco já tem usuários, nada foi importado.");
            return;
        }

        log.info("Dados de demonstração: importando lojas, categorias e produtos...");
        ResourceDatabasePopulator populator =
                new ResourceDatabasePopulator(new ClassPathResource("seed/dados-apresentacao.sql"));
        populator.setSqlScriptEncoding("UTF-8");
        populator.execute(dataSource);

        int imagens = copiarImagens();
        log.info("Dados de demonstração: importação concluída ({} imagens copiadas).", imagens);
    }

    private int copiarImagens() throws Exception {
        Path destino = Paths.get(System.getProperty("user.dir"), "uploads");
        Files.createDirectories(destino);

        int copiadas = 0;
        Resource[] imagens = new PathMatchingResourcePatternResolver()
                .getResources("classpath:seed/uploads/*");
        for (Resource imagem : imagens) {
            Path arquivo = destino.resolve(imagem.getFilename());
            if (Files.exists(arquivo)) {
                continue;
            }
            try (InputStream in = imagem.getInputStream()) {
                Files.copy(in, arquivo);
                copiadas++;
            }
        }
        return copiadas;
    }
}

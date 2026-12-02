-- Dados de demonstração: 8 lojas, cardápios, categorias e um cliente.
-- Carregado pelo DemoDataSeeder quando SEED_DEMO_DATA=true e o banco não tem usuários.
-- Lojas: <loja>@ifood.com / loja123   Cliente: cliente@ifood.com / cliente123
SET FOREIGN_KEY_CHECKS=0;
DROP TABLE IF EXISTS `categoria_produtos`;
CREATE TABLE `categoria_produtos` (
  `id_categoria` bigint NOT NULL AUTO_INCREMENT,
  `nome` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id_categoria`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
DROP TABLE IF EXISTS `categoria_restaurante`;
CREATE TABLE `categoria_restaurante` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nome` varchar(255) DEFAULT NULL,
  `url_imagem` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
DROP TABLE IF EXISTS `enderecos`;
CREATE TABLE `enderecos` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `bairro` varchar(255) DEFAULT NULL,
  `cep` varchar(255) DEFAULT NULL,
  `cidade` varchar(255) DEFAULT NULL,
  `estado` varchar(255) DEFAULT NULL,
  `numero` varchar(255) DEFAULT NULL,
  `rua` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
DROP TABLE IF EXISTS `password_reset_token`;
CREATE TABLE `password_reset_token` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `expiracao` datetime(6) DEFAULT NULL,
  `token` varchar(255) DEFAULT NULL,
  `usuario_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK3ydhvlv76ltk8wt0t28u0tr9w` (`usuario_id`),
  CONSTRAINT `FKo8eq9ly8dv6gy4bpqppfhh72t` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id_usuario`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
DROP TABLE IF EXISTS `pedido`;
CREATE TABLE `pedido` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `data_criacao` datetime(6) DEFAULT NULL,
  `metodo_pagamento` varchar(255) DEFAULT NULL,
  `pagamento_status` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `valor_total` decimal(38,2) DEFAULT NULL,
  `id_cliente` bigint DEFAULT NULL,
  `id_restaurante` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FKcf1w1gn4jvkpmbo722phkbo2t` (`id_cliente`),
  KEY `FK38kdlm6wkqjfk9l72iv55wg26` (`id_restaurante`),
  CONSTRAINT `FK38kdlm6wkqjfk9l72iv55wg26` FOREIGN KEY (`id_restaurante`) REFERENCES `restaurante` (`id_restaurante`),
  CONSTRAINT `FKcf1w1gn4jvkpmbo722phkbo2t` FOREIGN KEY (`id_cliente`) REFERENCES `usuarios` (`id_usuario`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
DROP TABLE IF EXISTS `pedido_item`;
CREATE TABLE `pedido_item` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `quantidade` int DEFAULT NULL,
  `subtotal` decimal(38,2) DEFAULT NULL,
  `id_pedido` bigint DEFAULT NULL,
  `id_produto` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FKkhwdtsmompsbn7dn0ghxhgurm` (`id_pedido`),
  KEY `FK1haohvef72ervilajy9bfrxg` (`id_produto`),
  CONSTRAINT `FK1haohvef72ervilajy9bfrxg` FOREIGN KEY (`id_produto`) REFERENCES `produtos` (`id_produto`),
  CONSTRAINT `FKkhwdtsmompsbn7dn0ghxhgurm` FOREIGN KEY (`id_pedido`) REFERENCES `pedido` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
DROP TABLE IF EXISTS `produtos`;
CREATE TABLE `produtos` (
  `id_produto` bigint NOT NULL AUTO_INCREMENT,
  `ativo` bit(1) DEFAULT NULL,
  `descricao` varchar(255) DEFAULT NULL,
  `nome` varchar(255) DEFAULT NULL,
  `preco` decimal(38,2) DEFAULT NULL,
  `url_imagem` varchar(255) DEFAULT NULL,
  `id_categoria` bigint DEFAULT NULL,
  `id_restaurante` bigint NOT NULL,
  PRIMARY KEY (`id_produto`),
  KEY `FKd70bu99n9k4afb04klp30xey0` (`id_categoria`),
  KEY `FKrjjoexycg8yhpkfhyopdiu89q` (`id_restaurante`),
  CONSTRAINT `FKd70bu99n9k4afb04klp30xey0` FOREIGN KEY (`id_categoria`) REFERENCES `categoria_produtos` (`id_categoria`),
  CONSTRAINT `FKrjjoexycg8yhpkfhyopdiu89q` FOREIGN KEY (`id_restaurante`) REFERENCES `restaurante` (`id_restaurante`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
DROP TABLE IF EXISTS `restaurante`;
CREATE TABLE `restaurante` (
  `id_restaurante` bigint NOT NULL AUTO_INCREMENT,
  `cnpj` varchar(255) DEFAULT NULL,
  `nome` varchar(255) DEFAULT NULL,
  `raio_entrega` varchar(255) DEFAULT NULL,
  `telefone` varchar(255) DEFAULT NULL,
  `url_imagem` varchar(255) DEFAULT NULL,
  `categoria_id` bigint DEFAULT NULL,
  `endereco_id` bigint DEFAULT NULL,
  `id_usuario` bigint NOT NULL,
  PRIMARY KEY (`id_restaurante`),
  UNIQUE KEY `UKbw2hqu80f531u5spgfq90le03` (`id_usuario`),
  UNIQUE KEY `UKki5no6idqiaah4ps02myos733` (`endereco_id`),
  KEY `FKduwgt4kbv750h54ckd86d8url` (`categoria_id`),
  CONSTRAINT `FK5x2ay3eh62grbqb09maohdjfi` FOREIGN KEY (`endereco_id`) REFERENCES `enderecos` (`id`),
  CONSTRAINT `FKduwgt4kbv750h54ckd86d8url` FOREIGN KEY (`categoria_id`) REFERENCES `categoria_restaurante` (`id`),
  CONSTRAINT `FKpkw702nwfkhwsvfqhu90mx9r7` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
DROP TABLE IF EXISTS `usuarios`;
CREATE TABLE `usuarios` (
  `id_usuario` bigint NOT NULL AUTO_INCREMENT,
  `cpf` varchar(11) NOT NULL,
  `dt_nascimento` date DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `fone_celular` varchar(15) DEFAULT NULL,
  `nome` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `reset_token` varchar(255) DEFAULT NULL,
  `reset_token_expira` datetime(6) DEFAULT NULL,
  `endereco_id` bigint DEFAULT NULL,
  `tipo` varchar(10) DEFAULT NULL,
  PRIMARY KEY (`id_usuario`),
  UNIQUE KEY `UK2et2smpfrtsohr7w9fe1v8a5e` (`cpf`),
  UNIQUE KEY `UKkfsp0s1tflm1cwlj8idhqsad0` (`email`),
  UNIQUE KEY `UKc7kjs7w63s5xc3icc3yc8f8y1` (`endereco_id`),
  CONSTRAINT `FK6xhgjg1rqryw943qnwe5nujpc` FOREIGN KEY (`endereco_id`) REFERENCES `enderecos` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
INSERT INTO `categoria_produtos` VALUES (1,'Pizzas'),(2,'Bebidas'),(3,'Lanches'),(4,'Acompanhamentos'),(5,'Sushis'),(6,'Pratos'),(7,'Açaí'),(8,'Salgados'),(9,'Pães'),(10,'Doces'),(11,'Bolos'),(12,'Caldos'),(13,'Marmitas');
INSERT INTO `categoria_restaurante` VALUES (1,'Pizzaria','/uploads/b570bb61-72f4-4651-a163-032530100c6d_pizza.categoria.jpg'),(2,'Hamburgueria','/uploads/303d86cb-9546-4eff-8bbc-13dffa8d9b4d_categoria-hamburguer.avif'),(3,'Japonesa','/uploads/600aaa7b-21f4-4405-be1c-b1d21de99166_categoria_3.png'),(4,'Nordestina','/uploads/23d6cd5a-7cbe-48f3-8a89-1d1ea037c905_categoria_4.png'),(5,'Açaí','/uploads/91774f2c-c9a8-4a51-833f-cab2baf1c75c_categoria_5.png'),(6,'Padaria','/uploads/878bf4a4-371c-46d7-8d6e-08da302f3004_categoria_6.png'),(7,'Marmitaria','/uploads/1849beac-e78d-40e1-92aa-9c427389e41a_categoria_7.png'),(8,'Doceria','/uploads/858cc7fa-3431-4560-89f0-9eac90950a3a_doce.png');
INSERT INTO `enderecos` VALUES (1,'Espinheiro','52020010','Recife','PE','101','Rua do Proprietário'),(2,'Espinheiro','52020010','Recife','PE','210','Rua da Hora'),(3,'Boa Viagem','51021010','Recife','PE','102','Rua do Proprietário'),(4,'Boa Viagem','51021010','Recife','PE','1480','Rua dos Navegantes'),(5,'Graças','52011040','Recife','PE','103','Rua do Proprietário'),(6,'Graças','52011040','Recife','PE','715','Av. Rui Barbosa'),(7,'Aflitos','52050005','Recife','PE','104','Rua do Proprietário'),(8,'Aflitos','52050005','Recife','PE','88','Rua do Futuro'),(9,'Boa Viagem','51020001','Recife','PE','105','Rua do Proprietário'),(10,'Boa Viagem','51020001','Recife','PE','3200','Av. Boa Viagem'),(11,'Madalena','50610000','Recife','PE','106','Rua do Proprietário'),(12,'Madalena','50610000','Recife','PE','540','Rua Real da Torre'),(13,'Graças','52011050','Recife','PE','107','Rua do Proprietário'),(14,'Graças','52011050','Recife','PE','302','Rua Amélia'),(15,'Santo Amaro','50040090','Recife','PE','108','Rua do Proprietário'),(16,'Santo Amaro','50040090','Recife','PE','1020','Rua da Aurora'),(17,'Boa Vista','50050000','Recife','PE','325','Rua da Aurora');
INSERT INTO `usuarios` VALUES (1,'13586010540','1988-04-12','fornodavila@ifood.com','81999900001','Rafael Moretti','$2a$10$26K7ECLDJYuCRvXWB5i41O/ofo3S7sHPMgOUOHlAGrjsknXkFpzhW',NULL,NULL,1,'DONO'),(2,'23996740654','1988-04-12','brasaburger@ifood.com','81999900002','Lucas Ferraz','$2a$10$26K7ECLDJYuCRvXWB5i41O/ofo3S7sHPMgOUOHlAGrjsknXkFpzhW',NULL,NULL,3,'DONO'),(3,'34407470771','1988-04-12','sakurasushi@ifood.com','81999900003','Akemi Tanaka','$2a$10$26K7ECLDJYuCRvXWB5i41O/ofo3S7sHPMgOUOHlAGrjsknXkFpzhW',NULL,NULL,5,'DONO'),(4,'44818200808','1988-04-12','sabordosertao@ifood.com','81999900004','Severino Alves','$2a$10$26K7ECLDJYuCRvXWB5i41O/ofo3S7sHPMgOUOHlAGrjsknXkFpzhW',NULL,NULL,7,'DONO'),(5,'55228930957','1988-04-12','acaidapraia@ifood.com','81999900005','Juliana Costa','$2a$10$26K7ECLDJYuCRvXWB5i41O/ofo3S7sHPMgOUOHlAGrjsknXkFpzhW',NULL,NULL,9,'DONO'),(6,'65639661011','1988-04-12','paoquentinho@ifood.com','81999900006','Maria Helena Silva','$2a$10$26K7ECLDJYuCRvXWB5i41O/ofo3S7sHPMgOUOHlAGrjsknXkFpzhW',NULL,NULL,11,'DONO'),(7,'76041039101','1988-04-12','marmitadavo@ifood.com','81999900007','Dona Célia Ramos','$2a$10$26K7ECLDJYuCRvXWB5i41O/ofo3S7sHPMgOUOHlAGrjsknXkFpzhW',NULL,NULL,13,'DONO'),(8,'86451112178','1988-04-12','doceponto@ifood.com','81999900008','Beatriz Nogueira','$2a$10$26K7ECLDJYuCRvXWB5i41O/ofo3S7sHPMgOUOHlAGrjsknXkFpzhW',NULL,NULL,15,'DONO'),(9,'24843803483','2000-03-15','cliente@ifood.com','81988887777','Cliente Demo','$2a$10$j/wtVApF/yDU2L8TWKNjK.d0IvWpUCiGC85meXP1NK7xdl7koqn7e',NULL,NULL,17,'CLIENTE');
INSERT INTO `restaurante` VALUES (1,'47549711000183','Forno da Vila Pizzaria','6','8134440001','/uploads/45108c1a-ff88-4266-8a8f-462dd44cf085_logo_fornodavila.png',1,2,1),(2,'54586724000198','Brasa Burger','7','8134440002','/uploads/b4c12ea0-fe6f-4230-bb65-eb0d097115f0_logo_brasaburger.png',2,4,2),(3,'61623737000155','Sakura Sushi','5','8134440003','/uploads/99d85e6a-e094-41af-9cd1-056d5110b9fc_logo_sakurasushi.png',3,6,3),(4,'68660750000123','Sabor do Sertão','8','8134440004','/uploads/193ce059-a276-4015-a779-3f350ffbafb7_logo_sabordosertao.png',4,8,4),(5,'75697763000132','Açaí da Praia','6','8134440005','/uploads/3f80e341-c9ec-428d-af48-698997c75391_logo_acaidapraia.png',5,10,5),(6,'82734776000108','Pão Quentinho Padaria','4','8134440006','/uploads/c6148414-5f56-4b57-96c3-359b2783dfc4_logo_paoquentinho.png',6,12,6),(7,'89771789000198','Marmita da Vó','7','8134440007','/uploads/01e125d8-eec9-41d6-ae1e-910d430016e2_logo_marmitadavo.png',7,14,7),(8,'96808802000100','Doce Ponto Doceria','5','8134440008','/uploads/16e9022e-8429-4dcd-adf3-aa12ac19b35e_logo_doceponto.png',8,16,8);
INSERT INTO `produtos` VALUES (1,b'1','Molho de tomate, mussarela de búfala e manjericão','Pizza Margherita',52.90,'/uploads/f3ea64c4-3cce-4e84-9fc5-b4f247c2e816_marguerita.jpg',1,1),(2,b'1','Calabresa artesanal, cebola roxa e azeitonas','Pizza Calabresa',54.90,'/uploads/2cf9d654-c22f-4947-a40d-2a64672e6f9c_calabresa.jpg',1,1),(3,b'1','Presunto, ovos, cebola, ervilha e mussarela','Pizza Portuguesa',57.90,'/uploads/a686b420-e83a-47bf-804b-db8455f1db3b_portuguesa.jpg',1,1),(4,b'1','Frango desfiado temperado e catupiry original','Pizza Frango com Catupiry',58.90,'/uploads/de59e93c-02e1-4619-a93b-6c77b27db90f_frangocomcatupiry.jpg',1,1),(5,b'1','Garrafa de 2 litros','Coca-Cola 2L',14.00,'/uploads/1ed7a4e3-5757-4cd1-811c-8f43ad7eda3f_coca.jfif',2,1),(6,b'1','Blend 160g na brasa, cheddar, bacon e molho da casa','X-Brasa',34.90,'/uploads/231076c2-b2ce-4eb3-9888-2aa809ec2f0e_xburguer.jfif',3,2),(7,b'1','Dois smash de 90g, queijo prato e cebola caramelizada','Smash Duplo',32.90,'/uploads/b12b5cec-4bb7-47be-8188-11faf5702b10_hamburguer.avif',3,2),(8,b'1','Porção com páprica e maionese de alho','Batata Frita Rústica',18.90,'/uploads/23dca0d9-2283-4764-a8fa-16c8aab2f1f3_batata.jfif',4,2),(9,b'1','Anéis de cebola empanados e crocantes','Onion Rings',19.90,'/uploads/f344a0eb-8e7e-45a3-9bd8-9a5713495e51_produto_9.png',4,2),(10,b'1','Lata de 350ml','Pepsi Lata',6.50,'/uploads/16f8b653-14c1-464d-8303-7b30e98898d3_pepsi.jfif',2,2),(11,b'1','Sashimi, niguiri, uramaki e hossomaki variados','Combinado Sakura (20 peças)',79.90,'/uploads/aaca300a-0d23-4301-86e3-ea27ffc7bf23_produto_11.png',5,3),(12,b'1','Salmão e cream cheese empanados com molho tarê','Hot Roll (10 peças)',36.90,'/uploads/9a4705e0-a92c-4915-9bd1-218116c96d1d_produto_12.png',5,3),(13,b'1','Cone de alga com arroz, salmão e cebolinha','Temaki de Salmão',29.90,'/uploads/0b865461-a2a2-45ec-a7f9-a1c2c82ec5f4_produto_13.png',5,3),(14,b'1','Macarrão oriental com legumes e frango','Yakisoba de Frango',39.90,'/uploads/cb80128a-bf71-4c38-a0ba-fcd9ac6d9f07_produto_14.png',6,3),(15,b'1','Garrafa de 500ml','Chá Verde Gelado',8.90,'/uploads/81864dc9-1551-4b16-900a-1aefe54f90ed_produto_15.png',2,3),(16,b'1','Arroz, feijão verde, queijo coalho e nata','Baião de Dois',42.90,'/uploads/46ffc209-9cc2-4847-b9d5-028eebf1f36b_produto_16.png',6,4),(17,b'1','Carne de sol na manteiga de garrafa com macaxeira','Carne de Sol com Macaxeira',54.90,'/uploads/6afb103a-dbbd-4451-9e9c-5b3cf5407570_porcao_de_carne_fatiada_com_farofa_e_vinagrete.jpg',6,4),(18,b'1','Cuscuz de milho, ovo estrelado e queijo coalho','Cuscuz com Ovo e Queijo',19.90,'/uploads/f71ce0c4-c316-433c-b5f2-25f3b9c5b656_produto_18.png',6,4),(19,b'1','Charque desfiada com queijo coalho','Tapioca de Charque',17.90,'/uploads/f7365d4d-f0ef-417d-8281-f2636e8dffc1_produto_19.png',8,4),(20,b'1','Caldo de feijão com bacon e cheiro-verde','Caldo de Feijão',14.90,'/uploads/8293f964-b4ce-4317-a205-a9204d4d7e14_sopa_de_feijao.jfif',12,4),(21,b'1','Açaí puro com banana e granola','Açaí 300ml',16.90,'/uploads/6d05e3f4-9860-4bcb-a826-691a37bc5b70_produto_21.png',7,5),(22,b'1','Leite condensado, leite ninho, morango e paçoca','Açaí 500ml Completo',24.90,'/uploads/45c10659-3199-4ba5-a9f2-da53640314e4_produto_22.png',7,5),(23,b'1','Açaí, manga, kiwi, banana e mel','Tigela Tropical 700ml',32.90,'/uploads/0f013f7f-9e1c-40d3-bc1d-a2a3a074ba4f_produto_23.png',7,5),(24,b'1','Cupuaçu batido com granola','Creme de Cupuaçu 300ml',18.90,'/uploads/0dd316c5-1f94-45da-b21c-ca86ffe9f2e2_produto_24.png',7,5),(25,b'1','Natural e gelada','Água de Coco 500ml',8.00,'/uploads/03495386-600a-4f2c-a6cd-b47ea965f84f_produto_25.png',2,5),(26,b'1','Fornada saindo a cada hora','Pão Francês (10 unid.)',9.90,'/uploads/6f154aed-adf5-4d7e-8f4a-83efbc1c4f8c_produto_26.png',9,6),(27,b'1','Massa folhada amanteigada','Croissant de Presunto e Queijo',11.90,'/uploads/b5342b2c-60a5-4b08-833b-8813db48f182_produto_27.png',8,6),(28,b'1','Feito com queijo canastra','Pão de Queijo (6 unid.)',12.90,'/uploads/b1cd0dd9-8c9c-4d4f-aff6-31c02eb393b2_produto_28.png',8,6),(29,b'1','Bolo de rolo pernambucano com goiabada','Bolo de Rolo (fatia)',9.50,'/uploads/a7a92e1c-b4ac-47b9-8975-6c686a38b0f3_fatiadebolo.jfif',11,6),(30,b'1','Copo de 300ml','Café com Leite',6.50,'/uploads/e19244b0-1c11-46f1-a48f-6aa8ef825d92_produto_30.png',2,6),(31,b'1','Arroz, feijão, salada e frango grelhado','Marmita de Frango Grelhado',22.90,'/uploads/c7c0dcaa-8dce-4d6a-aa87-945bdcc56777_produto_31.png',13,7),(32,b'1','Feijoada completa com couve, farofa e laranja','Marmita de Feijoada',27.90,'/uploads/d85577a0-1101-4193-8431-641706b6e900_produto_32.png',13,7),(33,b'1','Espaguete com molho de carne caseiro','Macarronada à Bolonhesa',24.90,'/uploads/8ad4613d-b2de-4cd5-839e-1104e4f1261a_macarronada.jfif',13,7),(34,b'1','Com arroz branco e batata palha','Strogonoff de Carne',26.90,'/uploads/d5dcedfa-a5d8-4479-a302-0428cf7fabb2_produto_34.png',13,7),(35,b'1','Natural, sem açúcar','Suco de Laranja 500ml',9.00,'/uploads/90d20357-9bcf-4f8b-a80c-4c6859a942a2_produto_35.png',2,7),(36,b'1','Brigadeiro belga, ninho e paçoca','Caixa de Brigadeiros (6 unid.)',21.90,'/uploads/974266ad-5608-4f5d-9ad1-b6b2d6df03f1_brigadeiros.jfif',10,8),(37,b'1','Massa red velvet com cobertura de cream cheese','Cupcake Red Velvet',12.90,'/uploads/a7eb8f22-8f5d-4ff0-b673-06af62d85830_cupcake.jfif',10,8),(38,b'1','Gotas de chocolate meio amargo','Cookie Gigante',10.90,'/uploads/de4d2eb6-99c8-4889-b219-c18240a1bf82_cookie.jfif',10,8),(39,b'1','Coberto com chocolate ao leite','Alfajor de Doce de Leite',8.90,'/uploads/b4cbfee6-af38-41ed-9f98-ad03d8b46533_alfajor.jfif',10,8),(40,b'1','Bolo molhadinho com brigadeiro','Fatia de Bolo de Chocolate',14.90,'/uploads/a7a92e1c-b4ac-47b9-8975-6c686a38b0f3_fatiadebolo.jfif',11,8);
SET FOREIGN_KEY_CHECKS=1;

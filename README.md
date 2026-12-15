# Mestre V5 — Economia, idiomas e controles

## Alterações sobre a V4
- HUD: apenas fragmentos. O antigo saldo `essenceCrystals` (moeda da V4) migra para `fragments`; as lascas e almas existentes permanecem. Não há conversão automática.
- Itens de Valor: lascas, cristais, pedras, joias, almas miúdas, almas de alguém e almas de chefe. Almas de chefes mantêm seus nomes originais no save; itens de chefes ficam em Outros.
- Balanceamento provisório: recompensas anteriores de 65/240 agora são fragmentos; mímicos concedem também uma unidade de item de valor por região, de lasca até alma de alguém; chefes concedem suas almas. Valores de venda e taxas de conversão não definidos.
- Localização PT-BR, EN e ES: menus, HUD, inventário, mapa, nomes atuais de classes, áreas, chefes, itens e magias, mensagens e opções. Novos conteúdos devem receber entradas no dicionário `js-i18n.js`. Não altera IDs dos dados salvos.
- Configurações acessíveis no menu inicial e pausa: idioma, qualidade gráfica, volume geral, efeitos, mudo, zona morta, remapeamento do teclado e botões de gamepad padrão, restauração de controles. Analógico esquerdo/D-pad mantêm movimento; A/B fixos para confirmação/voltar nos menus. Sem música no projeto atual.
- Service worker V5 inclui os novos scripts; mantém IndexedDB e mapa da V4.

## Testes
- Sintaxe JS, Chromium com armazenamento simulado: mapa e marcadores, movimentação, mudança de idioma EN/ES, entrada e retorno das configurações, remapeamento de teclado e seleção de gamepad, volume mudo, HUD, categoria de valores e migração idempotente. Validação física do controle, IndexedDB real, offline e medição de RAM continuam pendentes.

## Histórico V4

# The Exiled Mad Witch — Mestre V3 | Gothic Lite

Versão derivada do Mestre V2. Sem bibliotecas externas, imagens de cenário baixadas ou alteração do nome/versão do banco IndexedDB.

## Executar / publicar
- Extraia todos os arquivos na mesma pasta. Publique a pasta em hospedagem estática HTTPS (por exemplo GitHub Pages) ou teste em localhost (`python -m http.server 8000`).
- Abra a URL do jogo. Instale pelo menu do navegador, se disponível. Para atualizar uma instalação antiga, feche todas as abas/janelas do jogo e abra de novo após a atualização do service worker. Não limpe dados do site se deseja manter o save.
- Arquivo index.html aberto diretamente via file:// não equivale a uma instalação PWA.

## Controles
WASD/setas: movimento e mira; Espaço: salto; Shift: dash; J: golpe; K: magia; E: interação; I: inventário; F: encantamento; Esc: pausa; [ e ]: sala anterior/próxima. Controle padrão: A salto, B dash, X ataque, Y magia, LB inventário, RB interagir, Start pausa; D-pad e A/B nos menus. Interagir próximo à parede direita avança sala; esquerda volta dentro da área, se houver sala anterior. Teclas de navegação continuam disponíveis.

## Gráficos
Configurações > Qualidade gráfica: Leve 640x360, Equilibrada 960x540 (padrão), Alta 1280x720. Coordenadas lógicas permanecem 1280x720 em todos os modos. Dois buffers principais RGBA estimados: 1,76 / 3,96 / 7,03 MiB, respectivamente; não são o uso total de RAM. Uma única sala cacheada, decoração procedural estática, partículas limitadas, HUD atualizado a 10 Hz e desenho dos menus a cerca de 4 Hz. Nenhum atlas externo necessário.

## Alterações
- Sete paletas/temas ambientais, arquitetura, iluminação, partículas, detalhes, água animada, personagem redesenhada e animações simples, silhuetas de chefes, mímicos, bancos e portais.
- Corrigido dano repetido do mesmo golpe no mesmo inimigo, mira persistente do teclado, perda de comandos rápidos, limite superior do mapa, timers na troca de sala e acesso ao chefe do Santuário.
- Preferências gráficas persistidas na camada de configuração existente; volume real incluindo mudo; ajustes básicos de navegação por gamepad.
- Cache PWA V3 com lista de recursos locais e limpeza limitada aos caches do jogo.

## Verificação e limites
Todos os JS passaram no `node --check`. Teste Chromium headless com HTML/scripts locais injetados e armazenamento simulado: inicialização, novo jogo, movimento, magia, três modos gráficos e avanço até Bosque Ensandecido sem erros JS. Navegação HTTP/file bloqueada no ambiente de teste; instalação offline, IndexedDB real, controles físicos, FPS e RAM total ainda precisam de validação no dispositivo. Não é versão final de gameplay: IA dos inimigos, plataformas variadas, progressão/metroidvania, menus completos, toque nativo e arte individual dos 13 chefes ainda precisam de desenvolvimento. Não sobrescreva seu ZIP V2.

## V4 — Top-down e mapa do mundo
- Substitui gravidade e plataforma por movimento livre em XY (WASD/setas ou analógico), diagonal normalizada, dash cardinal e salto visual sem física de plataforma.
- Portas visíveis em quatro direções; atravessar a porta ou pressionar E junto dela. Layout provisório de 25 salas em grade por região principal, 6 no santuário, ligações bidirecionais entre as regiões principais. Santuário mantém acesso por portal condicionado.
- Mapa global (M, botão Mapa ou View/Select do gamepad), 156 contornos. Salas visitadas preenchidas; atual em dourado; pinos manuais em quatro cores apenas em salas visitadas, removíveis. Nome do santuário oculto até visita. Dados mapVisited/mapPins no save existente. Saves antigos começam a registrar pela sala atual, pois não continham histórico de exploração.
- Renderização top-down com um cache de cenário, três qualidades e partículas limitadas. Mapa em DOM, sem texturas extras. RAM/FPS reais não medidos.
- Teste Chromium via HTML inline com adaptador de memória: movimentação vertical, repouso sem gravidade, contagem 156, criação/remoção e retenção de pino, transição e retorno, consistência das conexões. IndexedDB real, instalação/offline, gamepad físico e dispositivos reais não validados. Inimigos e arte ainda são protótipos; escalada/pulo duplo de plataforma não estão implementados no novo plano.

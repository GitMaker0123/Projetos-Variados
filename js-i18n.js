// Portuguese source strings are canonical; saved IDs and names never change with locale.
const WitchI18n=(()=>{
const rows=`
NV.|LV.|NV.
PV|HP|PV
PE|SP|PE
PM|MP|PM
Fragmentos|Fragments|Fragmentos
Mapa|Map|Mapa
Controles personalizáveis nas configurações.|Customizable controls in settings.|Controles personalizables en los ajustes.
Classe Inicial:|Starting class:|Clase inicial:
Bruxa|Witch|Bruja
Clériga|Cleric|Clériga
Alquimista|Alchemist|Alquimista
Maga|Mage|Maga
Maga de Sortilégios|Hex Mage|Maga de Sortilegios
Piromântica|Pyromancer|Piromántica
Configurações|Settings|Ajustes
Continuar Jornada|Continue Journey|Continuar aventura
Novo Jogo com Classe Selecionada|New Game with Selected Class|Nueva partida con clase seleccionada
PAUSA|PAUSE|PAUSA
Sair para o Menu|Exit to Main Menu|Salir al menú
Retomar jogo|Resume Game|Reanudar partida
CONFIGURAÇÕES|SETTINGS|AJUSTES
Idioma / Language / Idioma|Language / Idioma|Idioma / Language
Qualidade gráfica:|Graphics quality:|Calidad gráfica:
Leve|Low|Baja
Equilibrada|Balanced|Equilibrada
Alta|High|Alta
Volume geral:|Master volume:|Volumen general:
Volume dos Efeitos:|Sound effects volume:|Volumen de efectos:
Silenciar áudio|Mute audio|Silenciar audio
Zona Morta do Analógico (Gamepad):|Controller stick deadzone:|Zona muerta del mando:
Remapeamento de controles|Control remapping|Reasignación de controles
Selecione uma ação e pressione uma tecla. Escolha os botões do controle na lista.|Select an action and press a key. Choose controller buttons from the list.|Selecciona una acción y pulsa una tecla. Elige los botones del mando en la lista.
Restaurar controles padrão|Restore default controls|Restaurar controles predeterminados
Salvar e Voltar|Save and Return|Guardar y volver
INVENTÁRIO|INVENTORY|INVENTARIO
Inventário|Inventory|Inventario
Armas|Weapons|Armas
Escudos|Shields|Escudos
Consumíveis|Consumables|Consumibles
Cajados|Staffs|Bastones
Varinhas|Wands|Varitas
Armaduras|Armor|Armaduras
Magias|Spells|Hechizos
Itens de Valor|Valuables|Objetos de valor
Outros|Other items|Otros objetos
Anéis (Máx 4)|Rings (Max 4)|Anillos (Máx. 4)
MAPA DO MUNDO|WORLD MAP|MAPA DEL MUNDO
Contorno: inexplorada • Roxo: visitada • Dourado: sala atual. Regiões principais ligadas na ordem de leitura; santuário por portal.|Outline: unexplored • Purple: visited • Gold: current room. Main regions are linked in reading order; sanctuary via portal.|Contorno: inexplorada • Morado: visitada • Dorado: sala actual. Regiones principales conectadas en orden de lectura; santuario por portal.
Vermelho|Red|Rojo
Dourado|Gold|Dorado
Azul|Blue|Azul
Verde|Green|Verde
Remover pino|Remove pin|Quitar marcador
Fechar|Close|Cerrar
MESA DE ENCANTAMENTO|ENCHANTMENT TABLE|MESA DE ENCANTAMIENTO
Magia|Spell|Hechizo
Lasca / Superior|Splinter / Higher|Esquirla / Superior
Resultado|Result|Resultado
Trocar Magias dos Slots|Cycle Slot Spells|Cambiar hechizos de ranuras
+1 Lasca Extra|+1 Extra Splinter|+1 Esquirla extra
Combinar na Mesa|Combine at Table|Combinar en la mesa
Fechar Mesa|Close Table|Cerrar mesa
Mover acima|Move up|Mover arriba
Mover abaixo|Move down|Mover abajo
Mover à esquerda|Move left|Mover a la izquierda
Mover à direita|Move right|Mover a la derecha
Salto|Jump|Salto
Dash|Dash|Impulso
Ataque|Attack|Ataque
Interagir|Interact|Interactuar
Mesa|Table|Mesa
Pausa|Pause|Pausa
Pressione uma tecla|Press a key|Pulsa una tecla
Lascas|Splinters|Esquirlas
Lasca|Splinter|Esquirla
Cristais|Crystals|Cristales
Pedras|Stones|Piedras
Joias|Jewels|Joyas
Almas Miúdas|Minor Souls|Almas Menudas
Almas de Alguém|Someone’s Souls|Almas de Alguien
Almas de Chefe|Boss Souls|Almas de Jefe
salas visitadas|rooms visited|salas visitadas
Selecione uma sala visitada|Select a visited room|Selecciona una sala visitada
Área desconhecida|Unknown area|Área desconocida
Sala inexplorada|Unexplored room|Sala inexplorada
Sala|Room|Sala
atual|current|actual
Dano:|Damage:|Daño:
Def:|Def:|Def:
Magia ativa:|Active spell:|Hechizo activo:
Iniciado como|Started as|Partida iniciada como
Descansando no banco... PV, PE e PM restaurados e jogo salvo.|Resting at the bench... HP, SP and MP restored; game saved.|Descansando en el banco... PV, PE y PM restaurados; partida guardada.
Um Mímico despertou!|A Mimic awakened!|¡Un Mímico ha despertado!
Sem Lascas de Essência extras suficientes.|Not enough extra Essence Splinters.|No hay suficientes Esquirlas de Esencia extra.
Forjado com efeito extra:|Forged with bonus effect:|Forjado con efecto adicional:
Magia forjada e salva no IndexedDB!|Spell forged and saved!|¡Hechizo forjado y guardado!
Insira duas magias na Mesa de Encantamento.|Place two spells on the Enchantment Table.|Coloca dos hechizos en la Mesa de Encantamiento.
Requer a Marca de Sangue Puro|Requires the Pure Blood Mark|Requiere la Marca de Sangre Pura
A passagem para o Santuario do Sangue Pálido foi aberta.|The passage to the Pale Blood Sanctuary has opened.|Se ha abierto el paso al Santuario de Sangre Pálida.
Mímico derrotado!|Mimic defeated!|¡Mímico derrotado!
derrotado!|defeated!|derrotado!
Ciclo|Cycle|Ciclo
iniciado.|started.|iniciado.
Atributo inválido.|Invalid attribute.|Atributo inválido.
Fragmentos insuficientes (necessário:|Not enough fragments (required:|Fragmentos insuficientes (necesarios:
Adaga do Exílio|Dagger of Exile|Daga del Exilio
Broquel Enferrujado|Rusty Buckler|Brocquel Oxidado
Frasco de Essência|Essence Flask|Frasco de Esencia
Restaura 40 PV e 50 PM|Restores 40 HP and 50 MP|Restaura 40 PV y 50 PM
Cajado de Ramos Cinzentos|Ashen Branch Staff|Bastón de Ramas Grises
Varinha de Fagulha|Spark Wand|Varita de Chispa
Trapos da Exilada|Exile’s Rags|Harapos de la Exiliada
Rajada de Vento|Wind Gust|Ráfaga de Viento
Bola de Fogo|Fireball|Bola de Fuego
Torrente de Gelo|Ice Torrent|Torrente de Hielo
Lança de Raio|Lightning Spear|Lanza de Rayo
Rajada|Gust|Ráfaga
Bola|Ball|Bola
Torrente|Torrent|Torrente
Lança|Spear|Lanza
Essência|Essence|Esencia
Anel Marcado|Marked Ring|Anillo Marcado
Marca de Sangue Puro|Pure Blood Mark|Marca de Sangre Pura
Anel do Sangue Real|Royal Blood Ring|Anillo de Sangre Real
Elo da Linhagem|Bloodline Bond|Vínculo del Linaje
Banco de Descanso|Rest Bench|Banco de Descanso
Portal Selado|Sealed Portal|Portal Sellado
Vala De Descarte|Discard Pit|Fosa de Desechos
Bosque Ensandecido|Maddened Woods|Bosque Enloquecido
Aqueduto de Agua Podre|Rotwater Aqueduct|Acueducto de Agua Podrida
Catedral da Chama|Flame Cathedral|Catedral de la Llama
Laboratorio da Origem|Origin Laboratory|Laboratorio del Origen
Cidadela Enlouquecida|Maddened Citadel|Ciudadela Enloquecida
Santuario do Sangue Pálido|Pale Blood Sanctuary|Santuario de Sangre Pálida
Carcereiro da Vala|Pit Jailer|Carcelero de la Fosa
Alma do Carcereiro|Jailer’s Soul|Alma del Carcelero
Corrente Enferrujada|Rusty Chain|Cadena Oxidada
Aberração do Descarte|Discard Aberration|Aberración de los Desechos
Alma da Aberração|Aberration’s Soul|Alma de la Aberración
Anel do Exílio|Ring of Exile|Anillo del Exilio
Ancião dos Esporos|Spore Elder|Anciano de las Esporas
Alma do Ancião|Elder’s Soul|Alma del Anciano
Cajado de Raiz Podre|Rotroot Staff|Bastón de Raíz Podrida
Matilha Ensandecida|Maddened Pack|Manada Enloquecida
Alma da Matilha|Pack Soul|Alma de la Manada
Manto de Folhas Cegas|Blindleaf Cloak|Manto de Hojas Ciegas
Guardião da Comporta|Floodgate Guardian|Guardián de la Compuerta
Alma do Guardião|Guardian’s Soul|Alma del Guardián
Tridente da Maré Podre|Rotwater Trident|Tridente de la Marea Podrida
Sanguessuga Abissal|Abyssal Leech|Sanguijuela Abisal
Alma Abissal|Abyssal Soul|Alma Abisal
Anel da Água Estagnada|Stagnant Water Ring|Anillo de Agua Estancada
Arauto da Brasa|Ember Herald|Heraldo de la Brasa
Alma do Arauto|Herald’s Soul|Alma del Heraldo
Incensário Ardente|Burning Censer|Incensario Ardiente
Sumo Inquisidor da Chama|High Inquisitor of Flame|Sumo Inquisidor de la Llama
Alma do Inquisidor|Inquisitor’s Soul|Alma del Inquisidor
Veste da Cinza Sagrada|Sacred Ash Vestment|Vestidura de Ceniza Sagrada
Protótipo Zero|Prototype Zero|Prototipo Cero
Alma do Protótipo|Prototype Soul|Alma del Prototipo
Frasco de Reagente Instável|Unstable Reagent Flask|Frasco de Reactivo Inestable
Mad Alchemist|Mad Alchemist|Alquimista Loco
Alma do Mad Alchemist|Mad Alchemist’s Soul|Alma del Alquimista Loco
Elixir da Origem|Origin Elixir|Elixir del Origen
Capitão Real Enlouquecido|Maddened Royal Captain|Capitán Real Enloquecido
Alma do Capitão Real|Royal Captain’s Soul|Alma del Capitán Real
Lâmina da Coroa Partida|Broken Crown Blade|Hoja de la Corona Rota
Rei Alkem XVIII|King Alkem XVIII|Rey Alkem XVIII
Alma do Rei Alkem XVIII|King Alkem XVIII’s Soul|Alma del Rey Alkem XVIII
Cetro do Rei Alkem|King Alkem’s Scepter|Cetro del Rey Alkem
Guardião do Sangue Pálido|Pale Blood Guardian|Guardián de Sangre Pálida
Alma do Sangue Pálido|Pale Blood Soul|Alma de Sangre Pálida
Essência da Nova Alma|Essence of the New Soul|Esencia de la Nueva Alma
ricochete_arcano|Arcane Ricochet|Rebote Arcano
dreno_essencia|Essence Drain|Drenaje de Esencia
chama_palida|Pale Flame|Llama Pálida
vortice_cortante|Cutting Vortex|Vórtice Cortante
cristal_estilhacante|Shattering Crystal|Cristal Quebradizo
descarga_dupla|Double Discharge|Descarga Doble
`;
 const dict={en:{},es:{}};for(const line of rows.trim().split('\n')){const [pt,en,es]=line.split('|');dict.en[pt]=en;dict.es[pt]=es;}
 let lang='pt';const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');const regex=new RegExp('(?<![\\p{L}\\p{N}])(?:'+Object.keys(dict.en).sort((a,b)=>b.length-a.length).map(escape).join('|')+')(?![\\p{L}\\p{N}])','gu');
 function t(value){const s=String(value??'');if(lang==='pt')return s;return dict[lang][s]??s.replace(regex,m=>dict[lang][m]??m);}
 // Only static text nodes are recorded, not dynamic HUD/inventory/map rows.
 const nodes=[];const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);while(walker.nextNode()){const n=walker.currentNode;if(n.parentElement.closest('script,style,#hud-top-left,#hud-bottom')&&!n.parentElement.classList.contains('hud-bar-label'))continue;if(n.textContent.trim())nodes.push([n,n.textContent]);}
 function set(l){lang=['pt','en','es'].includes(l)?l:'pt';document.documentElement.lang=lang==='pt'?'pt-BR':lang;for(const [n,original] of nodes){n.textContent=t(original.trim())===original.trim()?original:original.replace(original.trim(),t(original.trim()));}}
 return {t,set,language:()=>lang};
})();

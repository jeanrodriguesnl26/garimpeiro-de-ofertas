// Para ajustar a separação, basta incluir ou tirar palavras (sem acento, no singular; "(de )?" e "?" valem).
// Vence a palavra que aparece primeiro no título. As "fortes" vencem mesmo aparecendo depois
// (ex.: "Escova ... para cães" é pet). Uma hashtag com o id da categoria (#cozinha, #pets...) sempre vence.
export const categorias = [
  { id: 'cozinha', nome: 'Cozinha', icone: 'cooking-pot',
    palavras: 'panela|frigideira|cacarola|air ?fryer|fritadeira|cafeteira|liquidificador|batedeira|mixer|sanduicheira|chaleira|garrafa|copo|caneca|xicara|taca|prato|talher|faca|faqueiro|garfo|colher|pote|marmita|forma de silicone|forma de bolo|formas? para|formas? n|forma molde|assadeira|espatula|cozinha|escorredor|ralador|cortador|fatiador|descascador|triturador|processador de alimentos|extrator|espremedor|tabua|geladeira|fogao|cooktop|micro-?ondas|forno|jarra|bule|tempero|utensilio|coqueteleira|abridor|freezer|lava[- ]loucas|pipoqueira|seladora|embalagem a vacuo|bebedouro|garrafao|cozedor|pegador|amaciador de carne|saco de confeiteira|bico de confeitar|churrasco|porta talher|mesa posta|balanca de cozinha|bolo|pudim' },
  { id: 'casa', nome: 'Casa e decoração', icone: 'lamp',
    palavras: 'organizador|prateleira|cabide|cabideiro|arara|sapateira|caixa organizadora|saco organizador|cesto|lencol|lencois|jogo de cama|edredom|cobertor|manta|travesseiro|toalha|tapete|passadeira|cortina|persiana|almofada|luminaria|lampada|abajur|quadro|espelho|vaso|decoracao|decorativo|enfeite|papel de parede|banheiro|chuveiro|ducha|torneira|ventilador|climatizador|umidificador|cadeira|mesa|sofa|colchao|estante|guarda-?roupa|comoda|gancho|relogio de parede|difusor|essencia|aromatizador|fita led|natal|pisca[- ]?pisca|cascata|colcha|cobre[- ]leito|desumidificador|barra de apoio|interruptor|interfone|puxador|saboneteira|lavabo|porta[- ]retrato|vela|porta panetone' },
  { id: 'limpeza', nome: 'Limpeza e lavanderia', icone: 'spray-can',
    palavras: 'vassoura|rodo|panos? (reutilizave\\w*|de limpeza)|rodinho|mop|esfregao|pano de chao|pano de prato|pano multiuso|flanela|balde|detergente|sabao|lava[- ]roupa|amaciante|desinfetante|agua sanitaria|alvejante|tira[- ]?mancha|percarbonato|limpador|limpa[- ]vidro|esponja|bucha|lixeira|saco de lixo|varal|varais|prendedor de roupa|cesto de roupa|aspirador|ferro de passar|passadeira a vapor|vaporizador|lavadora|maquina de lavar|anti ?mofo|vaso sanitario|privada|escova sanitaria|escova de limpeza|luva de limpeza|produto de limpeza' },
  { id: 'mercado', nome: 'Mercado e bebidas', icone: 'shopping-basket',
    fortes: 'capsulas? (de cafe|importadas|compativ\\w*)|dolce gusto|nespresso',
    palavras: 'cafe|cha|chocolate|achocolatado|biscoito|bolacha|wafer|balas|bombom|pacoca|pacoquita|doce de leite|aveia|granola|cereal|azeite|arroz|feijao|leite|composto lacteo|cerveja|vinho|whisky|vodka|refrigerante|suco|energetico|panetone|chocotone|sorvete|macarrao|acucar|adocante|barra de proteina|salgadinho|castanha|amendoim' },
  { id: 'tecnologia', nome: 'Tecnologia', icone: 'headphones',
    palavras: 'fone|headphone|headset|earbud|airpod|celular|smartphone|iphone|galaxy|xiaomi|redmi|motorola|huawei|carregador|cabo|power ?bank|caixa de som|smart ?watch|smartchwatch|watch|smart ?band|relogio inteligente|notebook|macbook|tablet|ipad|monitor|teclado|mouse|mouse ?pad|webcam|camera|smart ?tv|tv|projetor|pen ?drive|unidade flash|ssd|hd|memoria|cartao de memoria|microsd|roteador|alexa|echo|kindle|controle|console|playstation|ps4|ps5|xbox|nintendo|gamer|impressora|filamento|usb|bluetooth|ring ?light|anel (de )?luz|luz (pra |para )?selfie|selfie|tripe|microfone|lapela|drone|rastreador|airtag|smart ?tag|localizador|gps|hub|adaptador usb|adaptador hdmi|adaptador bluetooth|adaptador wi-?fi|telefone|psp|receptor|conversor|pelicula|capinha|amplificador de (imagem|tela)|lupa|pilha|protecao eletrica|tomada inteligente|filtro de linha|placa de video|suporte (de mesa )?(para )?(tv|monitor)' },
  { id: 'beleza', nome: 'Beleza e cuidados', icone: 'sparkles',
    palavras: 'gota de colageno|lencos? (micelares?|demaquilantes?)|shampoo|condicionador|mascara capilar|mascaras?|matizador|tonalizante|coloracao|tintura|creme|hidratante|locao|serum|protetor solar|protetor termico|perfume|colonia|body splash|maquiagem|batom|gloss|labial|base liquida|base facial|base matte|po compacto|corretivo|rimel|paleta|blush|pincel de maquiagem|esmalte|unha|nail|manicure|secador|chapinha|prancha|modelador|escova (de cabelo|alisadora|secadora|rotativa|de dente|dental|facial)|barbeador|aparador|depilador|depilatorio|depilacao|skin ?care|sabonete|desodorante|antitranspirante|massageador|cabelo|capilar|leave-?in|cronograma capilar|blindagem|agua micelar|gel de limpeza|bruma|tonico facial|clareador|oleo corporal|oleo essencial|oleo vegetal|necessaire|kit facial|cilios|cuticula|barbear|retinal|presilha|grampo de cabelo|piranha de cabelo|hair clip|tiara|redutor de pelos|pasta de nariz|cravo|estria|antiestria|wella|revlon' },
  { id: 'saude', nome: 'Saúde e suplementos', icone: 'pill',
    fortes: 'capsulas|comprimidos',
    palavras: 'vitamina|multivitaminico|suplemento|whey|creatina|pre[- ]?treino|pre-?workout|colageno|magnesio|inositol|omega 3|melatonina|biotina|probiotico|termogenico|soro fisiologico|balanca|bioimpedancia|termometro|oximetro|medidor de pressao|monitor (digital )?de pressao|pressao arterial|prostata|inalador|nebulizador|curativo|band-?aid|lavitan' },
  { id: 'moda', nome: 'Roupas', icone: 'shirt',
    palavras: 'camiseta|t-?shirt|macacao|macacoes|shortinho|roupao|camisa|blusa|blusinha|regata|cropped|vestido|saia|calca|calcao|calcoes|legging|short|shorts|bermuda|jaqueta|casaco|moletom|pijama|cueca|calcinha|calcola|sutia|lingerie|baby doll|meia|biquini|maio|conjunto feminino|conjunto masculino|conjunto 2 pecas|conjunto na alfaiataria|conjunto de lingerie|conjunto short|cinta modeladora|cinta|body|top|jeans|polo|camisola|blazer|colete|uniforme|saida de praia' },
  { id: 'calcados', nome: 'Calçados', icone: 'footprints',
    palavras: 'tenis|sandalia|chinelo|sapato|sapatilha|sapatenis|bota|coturno|rasteirinha|tamanco|papete|babuche|pantufa|crocs|mule|scarpin|slide|chuteira|mocassim|alpargata|sapatinho' },
  { id: 'acessorios', nome: 'Bolsas e acessórios', icone: 'watch',
    palavras: 'bolsa|mochila|pochete|carteira|cinto|bone|chapeu|oculos|brinco|colar|choker|pingente|pulseira|anel|aneis|alianca|relogio|mala|frasqueira|bagagem|organizador de mala|ecobag|sacola|guarda[- ]?chuva|guarda[- ]?sol|lenco|cachecol|gravata|joia|semijoia|bijuteria|chaveiro' },
  { id: 'infantil', nome: 'Bebês e brinquedos', icone: 'baby',
    fortes: 'bebe|infantil|infantis|kids|recem-?nascido|maternidade|gravidez|fralda|chupeta|mamadeira|mordedor|berco|brinquedo|boneca|lego|pelucia|massinha|quebra-?cabeca|blocos? de (montar|construcao)|carrinho (de )?controle remoto|hot wheels|barbie|aptamil|formula infantil|toalhas? umedecidas?|lencos? umedecidos?|kidstok|carters|kiko baby|turma da monica|patinete|jogo educativo|lanolina|assadura',
    palavras: 'crianca' },
  { id: 'pets', nome: 'Pets', icone: 'paw-print',
    fortes: 'cachorro|cao|caes|gato|felino|canino|racao|areia (higienica|sanitaria|para gato|biodegradavel)|tapete higienico|petisco|petiscao|bifinho|coleira|arranhador|comedouro|aquario|antipulgas|pulgas|dog chow|whiskas|dreamies',
    palavras: 'pet' },
  { id: 'automotivo', nome: 'Carro e moto', icone: 'car',
    fortes: 'motocicleta|retrovisor|para-?brisa|pneu|piscas? (de )?moto|seta (de )?moto|lampadas? (automotiva|de carro|de moto)|t10|farol|1 din|2 din|bateria 12v|carregador de bateria|som automotivo|parafusos? (de )?placa',
    palavras: 'carro|moto|automotivo|automotiva|veicular|calota|capa de banco|cera automotiva|pastilha de freio|oleo de motor|guidao|bau de moto|capacete' },
  { id: 'ferramentas', nome: 'Ferramentas e jardim', icone: 'wrench',
    palavras: 'ferramenta|gerador|motobomba|registro (de )?(gasolina|combustivel|gas)|furadeira|parafusadeira|chave de fenda|jogo de chaves|chave|serra|lixadeira|soprador|trena|alicate|martelo|multimetro|lanterna|compressor|calibrador|soquete|catraca|parafuso|rodizio|mangueira|esguicho|jardim|regador|fita adesiva|fita de vedacao|fita isolante|cola|extensao eletrica|extensao|solda|paquimetro|escada|cadeado|fechadura|tomada|lavadora de alta pressao' },
  { id: 'esporte', nome: 'Esporte e fitness', icone: 'dumbbell',
    palavras: 'esporte|bicicleta|bike|bola|halter|halteres|anilha|kettlebell|esteira|academia|fitness|yoga|pilates|barraca|camping|pesca|corda de pular|skate|patins|piscina|futebol|musculacao|volei|badminton|beach tennis|caneleira|faixa elastica|elastico de treino|hand grip|aparelho abdominal|abdominal|colchonete|squeeze|joelheira|natacao|treino' },
  { id: 'hobbies', nome: 'Papelaria e hobbies', icone: 'book-open',
    palavras: 'livro|diario|caderno|caderneta|sketchbook|agenda|planner|caneta|canetinha|lapis|lapiseira|marca[- ]texto|estojo|papel sulfite|adesivos? personalizados?|etiqueta|tarot|baralho|cards|tcg|deckbox|playmat|pokemon|manga hq|quadrinho|album|colorir|pintura|tinta acrilica|pincel|costura|cones? (de )?linha|linha (de |para )?costura|bainha|fita termocolante|agulha|croche|trico|bordado|lettering|instrumento|violao|pandeiro|ukulele|teclado musical|kit executivo|brinde|orwell|capa dura|capa especial|gta|revolucao dos bichos' },
  { id: 'outros', nome: 'Outros achados', icone: 'gem' },
  { id: 'cupons', nome: 'Cupons', icone: 'ticket-percent' },
];

export const semAcento = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// Separa no "|" só fora dos parênteses, para "escova (de cabelo|facial)" continuar inteiro.
const separar = (lista) => lista.match(/(?:\([^)]*\)|[^|()])+/g);
const regex = (lista) => new RegExp(`(?<![a-z0-9])(?:${separar(lista).sort((a, b) => b.length - a.length).join('|')})(?:s|es)?(?![a-z0-9])`);
const regras = categorias.flatMap((c, ordem) => [
  ...(c.palavras ? [{ id: c.id, ordem, forte: false, regex: regex(c.palavras) }] : []),
  ...(c.fortes ? [{ id: c.id, ordem, forte: true, regex: regex(c.fortes) }] : []),
]);

/** Em português o produto vem primeiro ("Suporte de celular para carro"): vence a palavra mais à esquerda. */
export function classificar(titulo, texto) {
  const tags = [...semAcento(texto).matchAll(/#(\w+)/g)].map((m) => m[1]);
  const porTag = categorias.find((c) => tags.includes(c.id));
  if (porTag) return porTag.id;
  const t = semAcento(titulo);
  const achados = regras.flatMap((r) => {
    const m = t.match(r.regex);
    return m ? [{ ...r, pos: m.index, tamanho: m[0].length }] : [];
  });
  achados.sort((a, b) => b.forte - a.forte || a.pos - b.pos || b.tamanho - a.tamanho || a.ordem - b.ordem);
  if (achados.length || !texto || texto === titulo) return achados[0]?.id ?? 'outros';
  // Título sem nenhuma palavra conhecida: tenta a descrição do post, sem o rodapé fixo do bot.
  const descricao = semAcento(texto).split(/\n.*(preco e estoque|garimpeiro de ofertas|compre aqui)/i)[0]
    .split('\n').filter((l) => !/oferta do garimpeiro|R\$/i.test(l)).join(' ');
  return classificar(descricao, descricao);
}

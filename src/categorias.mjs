// Para ajustar a separação, basta incluir ou tirar palavras (sem acento, no singular).
// Uma hashtag na mensagem com o id da categoria (#cozinha, #pets...) sempre vence.
export const categorias = [
  { id: 'cozinha', nome: 'Cozinha', icone: 'cooking-pot',
    palavras: 'panela|frigideira|air ?fryer|fritadeira|cafeteira|liquidificador|batedeira|mixer|sanduicheira|chaleira|garrafa|copo|caneca|taca|prato|talher|faca|faqueiro|pote|marmita|forma de silicone|forma de bolo|forma para|assadeira|espatula|cozinha|escorredor|ralador|cortador|fatiador|triturador|processador de alimentos|tabua|geladeira|fogao|cooktop|micro-?ondas|forno|jarra|tempero|utensilio|coqueteleira|abridor|freezer|lava[- ]loucas|pipoqueira|seladora|embalagem a vacuo|bebedouro|garrafao|capsula|cozedor|pegador' },
  { id: 'casa', nome: 'Casa e organização', icone: 'lamp',
    palavras: 'organizador|prateleira|cabide|sapateira|caixa organizadora|cesto|lencol|lencois|jogo de cama|edredom|cobertor|manta|travesseiro|toalha|tapete|cortina|almofada|luminaria|lampada|abajur|quadro|espelho|vaso|decoracao|adesivo|papel de parede|banheiro|chuveiro|ducha|torneira|aspirador|ventilador|climatizador|umidificador|ferro de passar|lavadora|maquina de lavar|lixeira|varal|varais|cadeira|mesa|sofa|colchao|estante|guarda-?roupa|comoda|gancho|relogio de parede|difusor|fita led|natal|pisca|colcha|cobre leito|desumidificador|vaporizador|barra apoio|interruptor|interfone' },
  { id: 'tecnologia', nome: 'Tecnologia', icone: 'headphones',
    palavras: 'fone|headphone|headset|earbud|airpod|celular|celulares|smartphone|iphone|galaxy|xiaomi|redmi|motorola|carregador|cabo|power ?bank|caixa de som|smartwatch|smart ?band|relogio inteligente|notebook|tablet|ipad|monitor|teclado|mouse|mouse ?pad|webcam|camera|tv|projetor|pen ?drive|ssd|hd|memoria|roteador|alexa|echo|kindle|controle|console|playstation|ps5|xbox|nintendo|gamer|impressora|filamento|usb|bluetooth|ring light|tripe|hub|adaptador usb|adaptador hdmi|adaptador bluetooth|adaptador wi-?fi|telefone|psp|ps vita|receptor|conversor|pelicula|protecao eletrica|tomada inteligente|filtro de linha|placa de video' },
  { id: 'beleza', nome: 'Beleza e saúde', icone: 'sparkles',
    palavras: 'shampoo|condicionador|mascara capilar|creme|hidratante|locao|serum|protetor solar|perfume|colonia|body splash|maquiagem|batom|batons|gloss|labial|base liquida|base facial|base matte|corretivo|rimel|paleta|blush|pincel de maquiagem|esmalte|unha|secador|chapinha|prancha|modelador|escova|barbeador|aparador|depilador|skincare|sabonete|desodorante|massageador|vitamina|whey|creatina|suplemento|colageno|cabelo|oleo corporal|necessaire|kit facial|cilios|cuticula|barbear|retinal|oleos de tratamento|pressao arterial|monitor digital de pressao|monitor de pressao|medidor de pressao' },
  { id: 'moda', nome: 'Moda e acessórios', icone: 'shirt',
    palavras: 'camiseta|t-?shirt|macacao|macacoes|shortinho|roupao|camisa|blusa|blusinha|regata|cropped|vestido|saia|calca|legging|short|bermuda|jaqueta|casaco|moletom|pijama|cueca|calcinha|sutia|lingerie|meia|tenis|sandalia|chinelo|sapato|bota|rasteirinha|sapatilha|bolsa|mochila|carteira|cinto|bone|chapeu|oculos|brinco|colar|pulseira|anel|aneis|relogio|biquini|maio|conjunto feminino|conjunto masculino|mala' },
  { id: 'infantil', nome: 'Bebês e brinquedos', icone: 'baby', prioridade: true,
    palavras: 'infantil|infantis|bebe|crianca|brinquedo|boneca|fralda|mamadeira|chupeta|lego|quebra-?cabeca|pelucia|massinha|mordedor|berco|patinete|jogo educativo|hot wheels|barbie' },
  { id: 'pets', nome: 'Pets', icone: 'paw-print', prioridade: true,
    palavras: 'pet|cachorro|cao|caes|gato|racao|coleira|areia higienica|arranhador|petisco|comedouro|aquario' },
  { id: 'ferramentas', nome: 'Ferramentas e carro', icone: 'wrench',
    palavras: 'ferramenta|furadeira|parafusadeira|chave|serra|lixadeira|soprador|trena|alicate|martelo|multimetro|lanterna|compressor|calibrador|pneu|carro|automotivo|veicular|moto|capacete|lavadora de alta pressao|mangueira|jardim|fita adesiva|cola|extensao eletrica|solda|paquimetro' },
  { id: 'mercado', nome: 'Mercado e limpeza', icone: 'shopping-basket',
    palavras: 'sabao|detergente|amaciante|desinfetante|limpador|papel higienico|cafe|chocolate|biscoito|azeite|arroz|leite|cerveja|vinho|whisky|refrigerante|energetico|esponja|alvejante|pano|limpa vidro|vassoura|mop|rodo|tira manchas|barra de proteina|lava[- ]roupas|panetone|bombom' },
  { id: 'esporte', nome: 'Esporte e lazer', icone: 'dumbbell',
    palavras: 'bicicleta|bike|chuteira|bola|halter|halteres|esteira|academia|fitness|yoga|barraca|camping|pesca|corda de pular|skate|patins|piscina|futebol|musculacao|volei|voleibol|badminton|capacete bike|capacete ciclismo' },
  { id: 'hobbies', nome: 'Livros e hobbies', icone: 'book-open',
    palavras: 'livro|diario|orwell|capa dura|capa especial|manga hq|playmat|tcg|pokemon|cards|gta|pandeiro|violao|instrumento|album de fotos|quadrinhos|revolucao dos bichos' },
  { id: 'outros', nome: 'Outros achados', icone: 'gem' },
  { id: 'cupons', nome: 'Cupons', icone: 'ticket-percent' },
];

export const semAcento = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const regras = categorias.filter((c) => c.palavras)
  .map((c) => ({ ...c, regex: new RegExp(`(?<![a-z0-9])(?:${c.palavras.split('|').sort((a, b) => b.length - a.length).join('|')})(?:s|es)?(?![a-z0-9])`) }));

/** Em português o produto vem primeiro ("Suporte de celular para carro"): vence a palavra mais à esquerda. */
export function classificar(titulo, texto) {
  const tags = [...semAcento(texto).matchAll(/#(\w+)/g)].map((m) => m[1]);
  const porTag = categorias.find((c) => tags.includes(c.id));
  if (porTag) return porTag.id;
  const t = semAcento(titulo);
  const achados = regras.flatMap((c) => {
    const m = t.match(c.regex);
    return m ? [{ id: c.id, prioridade: c.prioridade, pos: m.index, tamanho: m[0].length }] : [];
  });
  achados.sort((a, b) => !!b.prioridade - !!a.prioridade || a.pos - b.pos || b.tamanho - a.tamanho);
  return achados[0]?.id ?? 'outros';
}

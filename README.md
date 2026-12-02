# O Garimpeiro de Ofertas

Site de achadinhos que se atualiza sozinho com as promoções que o bot posta no grupo público [t.me/ogarimpeironl](https://t.me/ogarimpeironl).

A cada 10 minutos (às vezes o GitHub atrasa um pouco), o GitHub Actions lê o grupo, separa as ofertas por categoria e publica o site no GitHub Pages. Não usa servidor, banco de dados nem senha do Telegram.

## Colocar no ar

1. **Grupo público.** O grupo precisa continuar público. Se virar privado, o site para de atualizar e mantém as últimas ofertas.
2. **Configuração.** Em `config.json`, `"telegram"` é o endereço do grupo (também aceita canal público) e `"postadoPor"` é o usuário do bot. Em grupos, só entra no site o que o bot ou o próprio grupo (admin anônimo) postou. Mensagens de outros membros são ignoradas. Quando o Telegram demora a informar o autor, a mensagem só entra se tiver todos os trechos de `"textosDoBot"`. Se mudar o modelo de mensagem do bot, atualize esses trechos.
3. **GitHub.** Crie um repositório **público** e envie esta pasta para a branch `main`.
4. **Pages.** No repositório: Settings > Pages > Source: **GitHub Actions**.
5. Em Actions > Atualizar site, clique em **Run workflow**. O endereço do site aparece no fim da execução.

## Dia a dia

- **Tirar uma oferta do site:** apague o post no grupo, ou edite colocando `ESGOTADO` no começo de uma linha. Pode levar algumas horas para sumir, porque os posts antigos são conferidos aos poucos.
- **Escolher a categoria:** inclua uma hashtag no post: `#cozinha` `#casa` `#tecnologia` `#beleza` `#moda` `#infantil` `#pets` `#ferramentas` `#mercado` `#esporte` `#hobbies` `#cupons` `#outros`. Sem hashtag, o site decide pelas palavras de `src/categorias.mjs`.
- **Post que aparece no site:** precisa ter nome do produto e link da loja. Preço, preço antigo, cupom e foto são opcionais.
- **Tempo no site:** só aparecem as ofertas postadas no dia. À meia-noite (horário de Brasília) a lista zera e vai enchendo de novo conforme o bot posta.

## No computador

```
npm run demo     # gera o site com ofertas de exemplo
npm run build    # gera o site com as ofertas do grupo
npm run servir   # abre em http://localhost:4173
npm test
```

Precisa do Node.js 20 ou mais novo. Não há nada para instalar com `npm install`.

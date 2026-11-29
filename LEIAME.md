# MacPrint 3D — Incremento 1

Site de catálogo e encomendas para a Cyberthamys 3D (projeto de curso de CSI485 — Engenharia de Software I, UFOP, 2026/2).

**Incremento 1:** fluxo normal do caso de uso principal, *Solicitar orçamento de peça personalizada* (RF04, RF05, RF06), com dados fictícios.

## Como executar

Não precisa instalar nada.

1. Baixe ou clone o repositório: `git clone https://github.com/<usuario>/macprint3d.git`
2. Abra o arquivo `index.html` no navegador (Chrome, Edge ou Firefox, no computador ou no celular).

## Como testar o fluxo

1. No topo, clique em **Peça personalizada**.
2. Preencha a ideia, a data desejada, o nome e o WhatsApp (fotos, tamanho e cores são opcionais) e clique em **Pedir orçamento**.
3. Clique em **Painel da vendedora**: a solicitação aparece em *aguardando resposta*.
4. Informe valor, prazo e forma de pagamento e clique em **Enviar orçamento**.
5. A solicitação passa para *orçamentos enviados*, com o botão que abre a mensagem com o link no WhatsApp.
6. Clique em **Ver como o cliente** (ou abra o link da mensagem) para ver o orçamento como o cliente vê.

Observação: no incremento 1 os dados ficam no navegador, então o link só abre o orçamento no mesmo computador. O armazenamento em servidor fica para a Etapa 4.

Os dados ficam salvos só no navegador (localStorage). Para zerar, limpe os dados do site no navegador.

## Fora do incremento 1 (Etapa 4)

Login da vendedora (RNF03), cadastro de produtos (RF01), encomenda pelo catálogo (RF03), pedidos por data (RF07) e registro do sinal (RF12).

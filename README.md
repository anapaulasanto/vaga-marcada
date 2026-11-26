# Vaga Marcada

O Vaga Marcada é um protótipo web para quem precisa estacionar perto de um compromisso com hora marcada. A aplicação ajuda o motorista a comparar o custo total e a caminhada até o destino, planejar a chegada e experimentar o fluxo de reserva de uma vaga.

**[Testar a aplicação](https://vaga-marcada-piloto.pages.dev/)**

![Tela inicial do Vaga Marcada com o formulário de busca](docs/vaga-marcada.jpg)

## Como funciona

1. Digite **Centro** ou selecione a busca recente para a Rua Senador Pompeu, em Fortaleza.
2. Use **Estacionar agora** ou informe a data e a hora do compromisso em **Planejar horário**. O app sugere quando estacionar com base na caminhada e na folga escolhida.
3. Compare os estacionamentos pelo preço total e pelo tempo a pé. Abra o mapa ilustrativo para visualizar as opções.
4. Escolha uma opção por ordem de chegada ou solicite uma reserva. Use os controles da demonstração para simular aceite, recusa ou expiração.
5. Após o aceite, abra **Minha vaga** para consultar o código de reserva e seu QR Code fictício, salvar o comprovante e escolher um app de mapas para traçar a rota até a rua indicada. O QR Code contém somente o identificador de demonstração em texto.

Os cartões informam horários de funcionamento, tolerância de chegada, custo da hora adicional, altura máxima e condições de acesso. A reserva também permite consultar alternativas, simular uma extensão ou cancelar.

## Escopo do piloto

O projeto foi desenvolvido para a disciplina de Empreendedorismo da Unichristus. O piloto usa dados fictícios de estacionamento, disponibilidade, tarifas e reservas. A busca e a última reserva ficam armazenadas no navegador. A aplicação funciona sem servidor próprio, chaves de API, cobranças ou integração com operadores.

## Tecnologias

- **React e React Router** para a interface e a navegação.
- **Vite** para desenvolvimento e compilação.
- **Tailwind CSS, Radix Themes e Lucide** para estilos, componentes e ícones.
- **qrcode.react** para gerar o QR Code no navegador.
- **Cloudflare Pages** para a hospedagem estática do piloto.

## Executar localmente

Use Node.js 22.12 ou superior.

```bash
npm ci
npm run dev
```

Abra o endereço mostrado pelo Vite, normalmente `http://localhost:5173`. No PowerShell, use `npm.cmd` se a execução de scripts estiver bloqueada.

Para gerar os arquivos de produção em `dist/` e visualizá-los localmente:

```bash
npm run build
npm run preview
```

## Créditos

Desenvolvido por Ana Paula. O projeto aproveita a estrutura inicial de navegação e o padrão dos cartões do [Rota Segura](https://github.com/anapaulasanto/rota-segura), revisão `7fc66a8`. O fluxo de planejamento e reserva foi criado para o Vaga Marcada.

# Vaga Marcada

Demonstração mobile para o projeto de Empreendedorismo da Unichristus. O motorista compara duas opções próximas de uma consulta no Centro de Fortaleza e pode solicitar uma reserva. A confirmação aparece após o aceite simulado do estacionamento.

## Executar

Com Node.js 22.12 ou superior, execute `npm ci` e `npm run dev`. Para testar em um celular na mesma rede, use `npm run dev -- --host 0.0.0.0` e abra o endereço de rede informado pelo Vite. Para gerar a versão estática, execute `npm run build`. A pasta de publicação é `dist/`.

## Contexto para continuar no Codex

A experiência que motivou a ideia foi um atraso de 15 minutos para uma consulta no Duets, no Cocó. O cenário demonstrativo no Centro é fictício. Público inicial: motoristas com compromisso marcado. Uma entrevistada preferiu R$ 15 com reserva a R$ 12 por ordem de chegada em uma escolha hipotética. A entrevista com o segundo usuário e a validação com operadores estão pendentes. O Demo Day de 26/11/2026 serve para receber feedback antes do pitch de 02/12/2026.

O fluxo roda sem chaves de API. A demonstração usa um período fixo de duas horas; o código VM-204, o aceite e a disponibilidade são simulados. O navegador mantém a reserva na sessão. Não há cobrança nem comunicação com operadores. Próximo teste: observar se a pessoa entende quando sua vaga foi confirmada e o que fazer ao chegar.

## Origem do código

Adaptado de [Rota Segura](https://github.com/anapaulasanto/rota-segura), de Ana Paula (revisão 7fc66a8). Reutiliza a inicialização React em src/main.jsx, a estrutura React Router e o padrão de seleção de cartões de CardRouteOptions. O fluxo de reserva foi desenvolvido para este projeto. O carregamento global de Maps, o login e o chat Gemini ficaram fora desta versão.

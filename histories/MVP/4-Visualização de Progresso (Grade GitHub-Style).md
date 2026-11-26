# Feature 4: Visualização de Progresso Anual e Mensal

## Objetivo e dependências

Evoluir a interface entregue pelas histórias 0, 6, 7 e 8 para atender à SPEC. Projeto ativo: `gym-app/`; não implementar no legado.

**Dependências:** História 3 e persistência local.

## Situação antes da implementação

ActivityHeatmap, activity.ts e cartões de progresso existem. Grade tem 364 dias demonstrativos; ano 2025, 94 treinos, sequências e marco são ilustrativos.

## Tarefas técnicas — TDD antes da implementação

Cada ciclo abaixo é obrigatório antes do código funcional correspondente. Configurar testes não equivale a comprovar o comportamento; BDD e inspeção visual não substituem testes automatizados.

### T4.1 — Grade anual real

- [x] **RED — antes de implementar:** escrever testes para 2026 contém 365 dias, 2028 contém 366, preenchimentos fora do ano não são dias e contagens 0/1/2/3 produzem níveis 0/1/2/2.
- [x] Executar os testes e confirmar falha pelo comportamento ausente, não por erro de configuração.
- [x] **GREEN — implementação mínima:** Reutilizar grade e createActivityWeeks com dados completos do ano selecionado, inicialmente ano atual. Preservar três níveis aprovados e tokens nos dois temas. Detalhe do dia mostra contagem exata, mesmo acima de dois; manter rolagem e controles acessíveis.
- [x] Executar os mesmos testes e confirmar aprovação.
- [x] **REFACTOR:** melhorar estrutura mantendo testes verdes; executar regressões relacionadas.

### T4.2 — Volume mensal por ficha

- [x] **RED — antes de implementar:** escrever testes para duas sessões da mesma ficha no dia somam volumes, filtro não mistura fichas e mês vazio mostra estado vazio.
- [x] Executar os testes e confirmar falha pelo comportamento ausente, não por erro de configuração.
- [x] **GREEN — implementação mínima:** Adicionar gráfico mensal na aba Progresso com seleção de ficha e mês anterior/próximo. Eixos indicam dia e volume em kg × repetições. Reutilizar react-native-svg já instalado, com tabela textual acessível dos valores, sem impor biblioteca nova.
- [x] Executar os mesmos testes e confirmar aprovação.
- [x] **REFACTOR:** melhorar estrutura mantendo testes verdes; executar regressões relacionadas.

### T4.3 — Agregações e métricas compartilhadas

- [x] **RED — antes de implementar:** escrever testes para canceladas não contam, finalizada com séries conta uma vez, limites de mês e meia-noite respeitam data local e sequências não duplicam dias.
- [x] Executar os testes e confirmar falha pelo comportamento ausente, não por erro de configuração.
- [x] **GREEN — implementação mínima:** Agregar sessões finalizadas com pelo menos uma série realizada. Fixar data local da conclusão no registro para agrupamento estável; indexar datas e IDs usados nas consultas. Compartilhar dados entre Início e Progresso; calcular total anual, mensal, melhor sequência e atual (até hoje ou ontem). Marco seguinte é próximo múltiplo de 100; tendência compara ano até a data com período equivalente anterior, sem percentual quando base zero. Remover rótulos demonstrativos somente dos dados substituídos.
- [x] Executar os mesmos testes e confirmar aprovação.
- [x] **REFACTOR:** melhorar estrutura mantendo testes verdes; executar regressões relacionadas.

## Critérios de aceite e verificação

- Todas as tarefas acima têm testes aprovados com evidência RED → GREEN e comportamento descrito disponível.
- Testes unitários cobrem regras; testes de componentes cobrem entradas e ações; integração com SQLite real comprova persistência e transações. Mocks isolados não comprovam durabilidade.
- Executar `npm test`, `npm run lint` e `npx tsc --noEmit` em `gym-app/`.
- Validar fluxos em Android físico via ADB quando disponível, depois emulador/simulador; web como complemento. Conferir tema claro/escuro, teclado, acessibilidade e retorno de navegação.
- Não incluir autenticação, cobrança, anúncios reais ou sincronização para concluir esta história.
- Medir grade completa: alvo inferior a 500 ms; mudança de mês inferior a 300 ms, registrando dispositivo e volume de dados.

## Cenários BDD

```gherkin
# language: pt-br
Funcionalidade: Visualização de Progresso Anual e Mensal

  Cenário: Consultar contagem exata
    Dado que há três sessões finalizadas no mesmo dia
    Quando seleciono esse dia na grade
    Então vejo 3 treinos e a cor do nível duas ou mais atividades

  Cenário: Mostrar ano bissexto
    Dado que selecionei o ano de 2028
    Quando consulto a grade
    Então existem 366 dias reais incluindo 29 de fevereiro
```

## Evidências dos ciclos

| Tarefa | RED | GREEN e regressões |
| --- | --- | --- |
| T4.1 | A grade vazia retornava 0 dias em 2026 e 2028. Uma contagem de 3 produzia nível 3. | Os mesmos três casos passaram com 365/366 dias reais, espaços fora do ano e nível máximo 2. O teste de componente confirmou a consulta de 3 treinos e a navegação entre dias. |
| T4.2 | Os três casos de total diário, filtro da ficha e mês vazio falharam na ausência da agregação mensal. | Os mesmos casos passaram. O teste de componente confirmou a tabela, a troca de ficha e a navegação entre um mês com dados e um mês vazio. |
| T4.3 | O SQLite reaberto devolvia as sessões sem a data local persistida. As métricas de sequência, marco e tendência ainda não estavam disponíveis. | Os testes passaram com data local em disco, exclusão de sessões canceladas, contagem por sessão, migração repetível, dias consecutivos únicos e comparação anual. |

Para sessões concluídas antes desta versão, a migração calcula a data a partir do timestamp salvo e do fuso local no momento da atualização. As sessões concluídas a partir desta versão guardam a data local no momento em que terminam.

### Verificação em dispositivo

- Galaxy A54 (SM-A546E), Android físico via ADB e Expo Go. No app, foram conferidos a seleção anual até 2028, a consulta de um dia, a troca de mês entre novembro com volume registrado e outubro vazio, o retorno a Início e a exibição em tema claro e escuro.
- Na grade virtualizada, o ADB confirmou rolagem até 31/12, consulta da contagem e foco de teclado nas células com Tab. A árvore de acessibilidade do Android expôs os rótulos de data e contagem.
- A integração nativa passou com SQLite real, incluindo a migração da data de uma sessão antiga cuja ficha foi excluída. A suíte automatizada também reabriu um banco em disco e verificou a exclusão de canceladas, a contagem por sessão e as conclusões em lados opostos da meia-noite local.
- O teste de desempenho usa o ano bissexto de 2028, com 366 dias e 732 sessões simuladas agregadas em uma ficha. No Expo Go, do início da renderização até dois quadros após a confirmação da primeira atualização, a grade anual com montagem por semanas visíveis levou 371–377 ms e a troca entre janeiro e fevereiro, 92–105 ms. As semanas fora da janela são montadas conforme a rolagem.
- Para repetir a medição, inicie o Expo com `EXPO_PUBLIC_RUN_SQLITE_TESTS=1`, selecione **Abrir teste de desempenho de Progresso** na tela de integração e consulte as linhas `Progresso desempenho` no log ao montar a grade e trocar de mês.

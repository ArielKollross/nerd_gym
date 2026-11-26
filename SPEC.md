### 🎯 Visão Geral do Produto

Aplicativo mobile em React Native para gerenciamento de treinos de academia, com visualização de progresso estilo GitHub contributions (grade anual de 365 ou 366 dias) e execução guiada de treinos com temporizador de descanso.

### Motivação

Eu como programador e nerd, que também gosta de fazer academia, quero criar um aplicativo que me ajude a gerenciar meus treinos de academia.

Quero criar uma visualização de treinos, como se fosse o quadro de atividades do github. Assim posso ter noção do meu progresso e empenho em ir na academia.

Quero poder criar uma ficha de exercicios personalizado, com categorias já pré difinidas.

Categorias: Costa, Braço, Inferior, Peito, Abdomem.

Posso criar várias fichas de treinos, Onde posso dar um nome para ficha e adicionar exercicios a ela.

Por exemplo, a ficha "Treino de Costas":

- Adicioanr exercicios nela da categoria braço e costas;
- O Execício posso adicionar a quantidade de repetições;
- Pesso atual (pode ter um valor já estabelecido);
- Tempo de descanso entre as execuções;

Quero ter um gráfico que mostre a evolução de cada ficha e o peso erguido

Quando eu for para academia treinar, quero poder iniciar um treino que eu montei. Quando iniciar o treino, quero poder marcar uma execução como concluída e o aplicativo me mostrar um contador de tempo para a proxima execução.

### Features

- como usuario, quero criar uma ficha de treino.
- como usuario, quero ter os dados já salvo no celular, funcionando independente da internet.
- como usuário, quero criar categorias para meu treinos (braços, costas, pernas, etc)
- como usuário, quero poder iniciar um treino estabelecido na pela ficha de treino.
  - Quero poder visualizar a sequência do meu treino
  - Quero registrar cada série com a carga em kg e as repetições realizadas, usando como sugestão a última carga registrada para o exercício ou a carga planejada.
  - Quero ver o descanso entre séries e receber um aviso local ao final, quando permitido pelo sistema.
  - Quero retomar a sessão com a mesma prescrição e com o descanso recalculado pelo horário previsto, mesmo após fechar o app.
  - Quero poder pular descanso ou exercício, cancelar a sessão ou finalizar e ver o resumo com duração e volume. O histórico de treinos realizados conta apenas sessões finalizadas com pelo menos uma série concluída.
- Quero acompanhar meu progresso nas abas Início e Progresso.
  - Quero consultar o ano atual ou outro ano na grade e ver a contagem exata de treinos em cada dia. As cores representam zero, um e dois ou mais treinos.
  - Quero comparar o volume diário (kg × repetições) por ficha, navegando entre meses e consultando os valores em uma tabela acessível.
  - Quero ver os totais anual e mensal, a sequência atual até hoje ou ontem, a melhor sequência e o próximo marco anual em múltiplos de 100 treinos.
  - Quero comparar o total acumulado no ano atual com o mesmo período do ano anterior quando houver treinos no período de referência.
  - As métricas usam a data local registrada ao finalizar o treino.

### Brainstorm

- como usuario quero poder ter uma tela com historio das minhas medidas. Por exemplo, cintura, coxa, bicipes, quero fazer o acompanhamento a cada 7 ou 15 dias e ter este historico guardado para comparação do avanço.

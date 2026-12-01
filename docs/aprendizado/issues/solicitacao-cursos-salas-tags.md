# Edição de cursos, aulas vazias em salas e tags padronizadas

Origem: solicitação direta, sem issue informada, iniciada em 30/11/2026 e retomada em 01/12/2026. Base `3255948`, branch `issue/auditoria-pendencias-interface`. Este registro acompanha o incremento posterior à [auditoria de interface](solicitacao-auditoria-interface.md). Os resultados de validação e seus limites ficam em [Testes](../../testes.md).

## Problema e solução

O fluxo principal permitia criar cursos, mas a edição existia apenas no console técnico. O Catálogo agora oferece **Gerenciar cursos**, incluindo privados e rascunhos, e **Editar curso** no detalhe autorizado. O popup compartilha o formulário de criação e carrega os dados existentes com seus IDs. O criador pode alterar rascunhos; em curso publicado, preserva módulos existentes e acrescenta módulos completos novos. A exclusão pede confirmação. Falhas mantêm o formulário, e operações pendentes bloqueiam ações concorrentes.

Um ID identifica o registro persistido. Preservá-lo permite atualizar uma aula sem apagar e recriar seu histórico. A RPC `save_course_editor` valida a hierarquia dos IDs e salva os metadados, módulos, aulas e questões numa transação: ou tudo é confirmado, ou nada muda. A autorização usa as políticas de acesso do banco, mesmo quando a interface esconde o botão. Campos que não fazem parte do formulário, como capa e ícone, permanecem preservados.

Uma resposta de consulta pode estar incompleta por causa do limite de linhas da API. O editor precisa ler toda a árvore antes de permitir um salvamento que remove itens omitidos. Por isso, suas consultas usam páginas ordenadas por posição e ID, com contagem exata. Contagem ausente ou alterada, IDs repetidos e página incompleta interrompem a carga. Os testes incluem 1001 registros em cada nível.

## Conclusão e pontuação

A aula vazia em sala antes ficava bloqueada. A nova RPC valida o membro ativo e o curso vinculado à sala, grava uma tentativa finalizada sem questões e uma conclusão no contexto da sala. A tentativa funciona como recibo para as métricas existentes. Não cria matrícula individual nem concede XP de aprendizagem ou temporada. Missões globais continuam seguindo as regras existentes e podem conceder bônus próprios.

Idempotência significa que repetir a mesma intenção não duplica o efeito. A conclusão é única por usuário, aula e sala; duas salas conservam conclusões independentes. Os testes SQL também fazem duas conexões executarem operações simultâneas, verificando a espera real por bloqueios. A ordem dos bloqueios evita que uma execução retenha a aula enquanto outra retém seu módulo e ambas esperem indefinidamente.

## Tags e interface

O catálogo de 34 tags fica no banco e é compartilhado por criação, edição e console. O cliente escolhe opções, em vez de criar textos livres. A migração converte valores antigos por equivalências e tema do curso; quando não há correspondência, usa Conhecimentos gerais. Uma tabela restrita ao administrador preserva os valores anteriores e os novos para conferência.

O seletor de cursos passou a usar uma grade de quatro células para se distinguir do notebook. Na revisão do popup, foi reproduzido um defeito de rolagem ao fechar duas camadas juntas. Agora os diálogos compartilham um contador de reservas: somente o último devolve a rolagem original. Testes de foco, confirmação, falha e retorno à página acompanham esse comportamento.

As migrações e os tipos gerados pertencem ao ambiente local ensaiado. Aplicação remota e deploy são etapas separadas; o código não comprova que o banco de produção já recebeu o incremento.

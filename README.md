# The Beef House

Site estático integrado ao Supabase para autenticação, perfis, newsletter e pedidos.

## Conectar seu projeto Supabase

1. No painel do Supabase, crie/abra seu projeto e copie o **Project URL** e a chave **Publishable** (ou a chave `anon` legada).
2. Preencha `url` e `anonKey` em `supabase-config.js`. Essa chave pública pode aparecer no navegador; **nunca** use `service_role` ou uma chave `secret` nesse arquivo.
3. No SQL Editor do projeto, execute o conteúdo de `supabase-schema.sql`.
4. Em Authentication > URL Configuration, adicione o endereço publicado do site às URLs permitidas. Se usar confirmação de e-mail, configure também o endereço de redirecionamento do cadastro.
5. Publique todos os arquivos do site no mesmo diretório. Para desenvolvimento local, abra o projeto por um servidor HTTP local (por exemplo, Live Server), não por `file://`.

O SQL ativa RLS para limitar perfis e pedidos ao usuário autenticado. O total do pedido é recalculado no banco usando a tabela de preços embutida na função `place_order`; mantenha esses valores em sincronia com o menu ao alterar preços.

O carrinho continua guardado no navegador. Newsletter, perfil e pedidos passam a ser gravados no Supabase. O contato segue abrindo uma conversa no WhatsApp.

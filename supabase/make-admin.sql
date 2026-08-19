-- Depois de criar o usuário no Authentication → Users, rode:
--
-- insert into public.admin_users (id, role, display_name)
-- select id, 'owner', 'Administrador'
-- from auth.users
-- where email = 'SEU_EMAIL_AQUI'
-- on conflict (id) do nothing;

select 'Substitua dev.caiohenrique@gmail.com  e execute o INSERT acima após criar o usuário no Auth.' as instrucao;

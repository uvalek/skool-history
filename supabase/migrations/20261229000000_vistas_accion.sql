-- Que se abrio de verdad: el documento o el video, no solo su pagina.
--
-- Hasta ahora una fila significaba "el recurso aparecio en pantalla". A la
-- profesora le interesa otra cosa: si abrieron el archivo o le dieron play al
-- video. 'accion' distingue los tres hechos, y el default deja las filas
-- anteriores como lo que eran.
alter table public.vistas
  add column accion text not null default 'vista'
  check (accion in ('vista', 'documento', 'video'));

-- Las cuentas que ya existian siguen midiendo lo mismo: sin el filtro por
-- 'vista', cada documento abierto se sumaria otra vez como visita.
create or replace function public.resumen_de_uso(dias integer default 30)
returns jsonb
language sql
stable
set search_path = public
as $$
  with ventana as (
    select *
    from public.vistas
    where created_at >= now() - make_interval(days => dias)
  ),
  paginas as (select * from ventana where accion = 'vista')
  select jsonb_build_object(
    'unidades_abiertas', (select count(*) from paginas where recurso_id is null),
    'recursos_abiertos', (select count(*) from paginas where recurso_id is not null),
    'documentos_abiertos', (select count(*) from ventana where accion = 'documento'),
    'videos_vistos', (select count(*) from ventana where accion = 'video'),
    'sesiones', (select count(distinct sesion) from ventana),
    'ultima', (select max(created_at) from ventana),
    'por_dia', coalesce((
      select jsonb_agg(f)
      from (
        -- El dia se calcula en la zona de Mexico, igual que las fechas que ya
        -- se muestran en el panel; en UTC una visita de la noche caeria en el
        -- dia siguiente.
        select (created_at at time zone 'America/Mexico_City')::date as dia,
               count(*) as n
        from paginas
        group by 1
        order by 1
      ) f
    ), '[]'::jsonb),
    'por_unidad', coalesce((
      select jsonb_agg(f)
      from (
        select unidad_id, count(*) as n
        from paginas
        where recurso_id is null
        group by 1
        order by n desc
        limit 10
      ) f
    ), '[]'::jsonb),
    -- n: veces que se vio la pagina. material: veces que ademas se abrio el
    -- documento o el video, que es lo que ordena la lista.
    'por_recurso', coalesce((
      select jsonb_agg(f)
      from (
        select recurso_id,
               count(*) filter (where accion = 'vista') as n,
               count(*) filter (where accion <> 'vista') as material
        from ventana
        where recurso_id is not null
        group by 1
        order by material desc, n desc
        limit 10
      ) f
    ), '[]'::jsonb),
    'recursos_vistos', coalesce((
      select jsonb_agg(distinct recurso_id)
      from ventana
      where recurso_id is not null
    ), '[]'::jsonb)
  );
$$;

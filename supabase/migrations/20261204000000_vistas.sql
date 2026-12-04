-- Visitas anonimas: la unica forma de que la profesora sepa si alguien entra.
--
-- El portal no tiene cuentas a proposito, asi que no hay nadie a quien contar.
-- Lo que se guarda es "este contenido se abrio en este momento", sin IP, sin
-- navegador y sin ningun dato de la persona. La columna 'sesion' es un numero
-- al azar que el navegador genera al abrir la pestana y olvida al cerrarla:
-- sirve para no contar diez veces a quien recarga, y no puede seguir a nadie
-- de un dia para otro.

create table public.vistas (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  categoria text not null check (categoria in ('secundaria', 'uatx', 'uvhm')),
  -- Siempre se sabe en que unidad ocurrio; recurso_id nulo significa que se
  -- abrio la unidad sin entrar todavia a un recurso concreto.
  unidad_id uuid not null references public.unidades(id) on delete cascade,
  recurso_id uuid references public.recursos(id) on delete cascade,
  sesion uuid not null
);

create index vistas_created_at_idx on public.vistas (created_at desc);
create index vistas_unidad_idx on public.vistas (unidad_id);
create index vistas_recurso_idx on public.vistas (recurso_id);

alter table public.vistas enable row level security;

-- Al reves que el resto de las tablas: aqui escribe cualquiera y solo lee la
-- profesora. Los alumnos no tienen por que ver cuanto se usa el portal, y la
-- escritura tiene que ser abierta porque no hay con que identificarlos.
create policy "cualquiera puede registrar una vista"
  on public.vistas for insert
  to anon, authenticated
  with check (true);

create policy "solo quien ha entrado al panel las lee"
  on public.vistas for select
  to authenticated
  using (true);

-- Sin politicas de update ni delete: la tabla solo crece. Nadie puede
-- reescribir ni borrar el historial desde la API.

-- Resumen agregado, para no traerse las filas una por una al navegador.
-- Es SECURITY INVOKER (el valor por defecto), asi que respeta la politica de
-- lectura de arriba: llamada sin sesion devuelve ceros.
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
  )
  select jsonb_build_object(
    -- Cada fila es una cosa que alguien abrio. Las dos cuentas van por
    -- separado para que ninguna se infle con la otra: abrir una unidad y
    -- luego un recurso dentro de ella son dos hechos distintos.
    'unidades_abiertas', (select count(*) from ventana where recurso_id is null),
    'recursos_abiertos', (select count(*) from ventana where recurso_id is not null),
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
        from ventana
        group by 1
        order by 1
      ) f
    ), '[]'::jsonb),
    'por_unidad', coalesce((
      select jsonb_agg(f)
      from (
        select unidad_id, count(*) as n
        from ventana
        where recurso_id is null
        group by 1
        order by n desc
        limit 10
      ) f
    ), '[]'::jsonb),
    'por_recurso', coalesce((
      select jsonb_agg(f)
      from (
        select recurso_id, count(*) as n
        from ventana
        where recurso_id is not null
        group by 1
        order by n desc
        limit 10
      ) f
    ), '[]'::jsonb),
    -- Para que el panel pueda restar y mostrar lo que nadie ha abierto.
    'recursos_vistos', coalesce((
      select jsonb_agg(distinct recurso_id)
      from ventana
      where recurso_id is not null
    ), '[]'::jsonb)
  );
$$;

revoke execute on function public.resumen_de_uso(integer) from public, anon;
grant execute on function public.resumen_de_uso(integer) to authenticated;

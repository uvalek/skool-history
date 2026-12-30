-- Acomoda el contenido de UATX: las tareas dicen que son tareas y cada
-- referencia vive en la unidad a la que apoya.
--
-- La profesora hacia una unidad "Referencias Unidad N" porque no habia donde
-- decir "esto es bibliografia". Ahora si lo hay (recursos.tipo), asi que esas
-- unidades sobran. Quedan vacias, no borradas: el portal ya no publica
-- unidades sin material y ella decide si las elimina.
--
-- Para deshacer la mudanza basta el tipo: antes de esto ninguna unidad de
-- trabajo tenia referencias, asi que todas las de tipo 'referencia' en la
-- Unidad N venian de "Referencias Unidad N".

do $$
declare
  n integer;
begin
  -- Sin los triggers: reacomodar no es editar. Con ellos los 49 materiales
  -- dirian "actualizado hoy" y se perderia cuando fue el ultimo cambio de
  -- ella, que es justo lo que quiere que se vea.
  alter table public.recursos disable trigger recursos_set_updated_at;
  alter table public.recursos disable trigger recursos_touch_unidad;

  update public.recursos
  set tipo = 'actividad'
  where categoria = 'uatx'
    and tipo = 'teoria'
    and titulo ~* '^\s*(tarea|actividad)\M';
  get diagnostics n = row_count;
  if n <> 16 then raise exception 'se esperaban 16 tareas y hay %', n; end if;

  -- Van despues de lo que ya habia, en el orden que ella les dio.
  update public.recursos r
  set unidad_id = m.destino, orden = r.orden + 1 + m.ultimo
  from (
    select v.origen::uuid as origen, v.destino::uuid as destino,
           (select max(d.orden) from public.recursos d
            where d.unidad_id = v.destino::uuid) as ultimo
    from (values
      ('c011e993-d480-4b9e-b60e-5d6e93a9ac2c', '5835c889-502d-4c9f-9092-6126e1ee95a2'),
      ('fe42d7b8-6a48-49ea-b6c9-a7c73771ccaa', 'ad9653df-6474-4861-a433-b6af59f9a152'),
      ('2898452e-8455-4815-bb36-24e1b6e15ddd', '2dea70b3-3ed8-4653-bd61-4a24601390de'),
      ('cb3a68e8-ac93-41ba-8ba6-98bd112f2baf', '02f884e2-282e-4b48-afc9-c3410791f064')
    ) as v(origen, destino)
  ) m
  where r.unidad_id = m.origen;
  get diagnostics n = row_count;
  if n <> 33 then raise exception 'se esperaban 33 referencias y hay %', n; end if;

  -- Las visitas siguen a su material. vistas.unidad_id borra en cascada: si se
  -- quedaran en la unidad vieja, eliminarla se llevaria el historial.
  update public.vistas v
  set unidad_id = r.unidad_id
  from public.recursos r
  where v.recurso_id = r.id and v.unidad_id is distinct from r.unidad_id;

  alter table public.recursos enable trigger recursos_set_updated_at;
  alter table public.recursos enable trigger recursos_touch_unidad;
end $$;

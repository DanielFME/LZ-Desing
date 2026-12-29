-- =============================================================
-- LzDesing · BASE DE DATOS (Supabase / PostgreSQL)
--
-- Cómo usarlo: en Supabase abre "SQL Editor" → "New query",
-- pega TODO este archivo y dale "Run". Puedes volver a correrlo:
-- no borra datos que ya existan.
-- =============================================================


-- -------------------------------------------------------------
-- 1. TABLAS
-- -------------------------------------------------------------

-- Productos: lo que se ve en el catálogo.
create table if not exists public.productos (
    id          text primary key check (id ~ '^[a-z0-9-]+$'),  -- ej: 'calle-base'
    nombre      text not null,
    categoria   text not null,
    precio      integer not null check (precio > 0),            -- en pesos, sin puntos
    descripcion text not null default '',
    imagenes    text[] not null default '{}',
    activo      boolean not null default true,                  -- false = no se muestra
    orden       integer not null default 0,                     -- para ordenar el catálogo
    creado_en   timestamptz not null default now()
);

-- Variantes: cada combinación color + talla con su stock.
create table if not exists public.variantes (
    id          bigint generated always as identity primary key,
    producto_id text not null references public.productos (id) on delete cascade,
    color       text not null,
    talla       text not null,
    stock       integer not null default 0 check (stock >= 0),
    unique (producto_id, color, talla)
);

-- Pedidos: se guarda cada pedido antes de abrir WhatsApp.
create table if not exists public.pedidos (
    id         bigint generated always as identity primary key,
    creado_en  timestamptz not null default now(),
    nombre     text not null,
    ciudad     text,
    items      jsonb not null,          -- copia de lo que pidió, con precios del momento
    total      integer not null,
    estado     text not null default 'nuevo'
               check (estado in ('nuevo', 'confirmado', 'enviado', 'cancelado'))
);


-- -------------------------------------------------------------
-- 2. SEGURIDAD (Row Level Security)
--
-- RLS activado = nadie puede leer ni escribir nada, salvo lo que
-- una "policy" permita explícitamente. Tú, desde el panel de
-- Supabase, sí ves y editas todo.
-- -------------------------------------------------------------
alter table public.productos enable row level security;
alter table public.variantes enable row level security;
alter table public.pedidos   enable row level security;

-- El público (clave publishable/anon) solo puede LEER productos activos...
drop policy if exists "publico lee productos activos" on public.productos;
create policy "publico lee productos activos"
    on public.productos for select
    to anon, authenticated
    using (activo);

-- ...y las variantes de esos productos.
drop policy if exists "publico lee variantes" on public.variantes;
create policy "publico lee variantes"
    on public.variantes for select
    to anon, authenticated
    using (exists (
        select 1 from public.productos p
        where p.id = producto_id and p.activo
    ));

-- Pedidos: SIN policies para el público. Nadie de afuera puede
-- leerlos, cambiarlos ni borrarlos. Solo se crean con la función
-- crear_pedido de abajo.

-- Permisos de tabla (en el proyecto desactivamos el acceso automático,
-- así que damos solo lo justo):
revoke all on public.productos, public.variantes, public.pedidos from anon, authenticated;
grant select on public.productos, public.variantes to anon, authenticated;


-- -------------------------------------------------------------
-- 3. FUNCIÓN PARA CREAR PEDIDOS
--
-- ¿Por qué una función y no dejar que la página inserte directo?
-- Porque el navegador del cliente se puede manipular: alguien
-- podría mandar "total = 1 peso". Aquí el servidor busca los
-- precios reales, revisa el stock y calcula el total él mismo.
-- -------------------------------------------------------------
create or replace function public.crear_pedido(
    p_nombre text,
    p_ciudad text,
    p_items  jsonb        -- [{ "id": "calle-base", "color": "Negro", "talla": "M", "cantidad": 2 }, ...]
)
returns bigint             -- el número del pedido
language plpgsql
security definer           -- corre con permisos del dueño (puede insertar en pedidos)
set search_path = ''       -- buena práctica de seguridad en funciones security definer
as $$
declare
    v_item      jsonb;
    v_cantidad  integer;
    v_producto  public.productos%rowtype;
    v_stock     integer;
    v_items     jsonb := '[]'::jsonb;
    v_total     integer := 0;
    v_id        bigint;
begin
    -- Validaciones básicas de los datos que llegan.
    p_nombre := btrim(coalesce(p_nombre, ''));
    p_ciudad := nullif(btrim(coalesce(p_ciudad, '')), '');

    if length(p_nombre) not between 2 and 60 then
        raise exception 'Nombre inválido';
    end if;
    if p_ciudad is not null and length(p_ciudad) > 80 then
        raise exception 'Ciudad demasiado larga';
    end if;
    if jsonb_typeof(p_items) <> 'array'
       or jsonb_array_length(p_items) not between 1 and 30 then
        raise exception 'El pedido debe tener entre 1 y 30 productos';
    end if;

    for v_item in select * from jsonb_array_elements(p_items) loop
        v_cantidad := (v_item ->> 'cantidad')::integer;
        if v_cantidad is null or v_cantidad not between 1 and 20 then
            raise exception 'Cantidad inválida';
        end if;

        select * into v_producto
        from public.productos
        where id = v_item ->> 'id' and activo;
        if not found then
            raise exception 'Producto no disponible: %', v_item ->> 'id';
        end if;

        select stock into v_stock
        from public.variantes
        where producto_id = v_producto.id
          and color = v_item ->> 'color'
          and talla = v_item ->> 'talla';
        if coalesce(v_stock, 0) < v_cantidad then
            raise exception 'Sin stock suficiente: % (%, %)',
                v_producto.nombre, v_item ->> 'color', v_item ->> 'talla';
        end if;

        v_total := v_total + v_producto.precio * v_cantidad;
        v_items := v_items || jsonb_build_object(
            'id',       v_producto.id,
            'nombre',   v_producto.nombre,
            'color',    v_item ->> 'color',
            'talla',    v_item ->> 'talla',
            'cantidad', v_cantidad,
            'precio',   v_producto.precio
        );
    end loop;

    insert into public.pedidos (nombre, ciudad, items, total)
    values (p_nombre, p_ciudad, v_items, v_total)
    returning id into v_id;

    return v_id;
end;
$$;

revoke all on function public.crear_pedido(text, text, jsonb) from public;
grant execute on function public.crear_pedido(text, text, jsonb) to anon, authenticated;


-- -------------------------------------------------------------
-- 4. DATOS INICIALES (los mismos que tenía js/productos.js)
-- "on conflict do nothing" = si ya existen, no los toca.
-- -------------------------------------------------------------
insert into public.productos (id, nombre, categoria, precio, descripcion, imagenes, orden) values
    ('calle-base', 'Calle Base', 'Buzos', 125000,
     'El buzo perfecto pa las noches estrelladas de nuestra fría Bogotá. "Don''t worry, trust in the process" adelante y el gato de LzDesing en la espalda.',
     array['img/Dise%C3%B1os/IMG-20260811-WA0010.jpg'], 1),
    ('zona-heavy', 'Zona Heavy', 'Camisetas', 85000,
     'Don''t worry por el estilo. Camiseta oversize con ilustración de playa adelante y el conejo "Don''t worry" en la espalda.',
     array['img/Dise%C3%B1os/IMG-20260811-WA0011.jpg'], 2),
    ('street-classic', 'Street Classic', 'Buzos', 110000,
     '¿Estrellas? ¿Gatos? ¿Bogotá eres tú? El gato de LzDesing bajo el cielo estrellado adelante y la firma de la marca en la espalda.',
     array['img/Dise%C3%B1os/IMG-20260811-WA0012.jpg'], 3)
on conflict (id) do nothing;

-- Corrige el nombre de la marca en las descripciones que ya estaban guardadas.
-- Solo toca esas frases; precio, stock y lo demás quedan igual.
update public.productos
set descripcion = replace(replace(descripcion,
        '"By LZ Design" en la espalda', 'la firma de la marca en la espalda'),
        'lobo LZ ', 'lobo de LzDesing ')
where descripcion like '%By LZ Design%' or descripcion like '%lobo LZ %';

-- El animal de la marca es un gato: lo corrige en las descripciones ya guardadas.
update public.productos
set descripcion = replace(descripcion, 'lobo', 'gato')
where descripcion like '%lobo%';

insert into public.variantes (producto_id, color, talla, stock) values
    ('calle-base', 'Negro', 'S', 3),
    ('calle-base', 'Negro', 'M', 5),
    ('calle-base', 'Negro', 'L', 4),
    ('calle-base', 'Negro', 'XL', 0),
    ('zona-heavy', 'Blanco', 'S', 4),
    ('zona-heavy', 'Blanco', 'M', 6),
    ('zona-heavy', 'Blanco', 'L', 2),
    ('zona-heavy', 'Blanco', 'XL', 1),
    ('street-classic', 'Negro', 'S', 2),
    ('street-classic', 'Negro', 'M', 4),
    ('street-classic', 'Negro', 'L', 0),
    ('street-classic', 'Negro', 'XL', 2)
on conflict (producto_id, color, talla) do nothing;



-- -------------------------------------------------------------
-- 5. VIDEOS (Supabase Storage)
--
-- Storage es el "disco" de Supabase para archivos. Aquí creamos
-- una carpeta pública llamada "videos". Todo video que se suba
-- ahí aparece solo en la sección "Día a día" de la tienda.
--
-- public = true          → cualquiera puede VER los videos (es la idea).
-- file_size_limit        → máximo 50 MB por video (el tope del plan gratis).
-- allowed_mime_types     → solo acepta videos, no otros archivos.
-- -------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('videos', 'videos', true, 52428800,
        array['video/mp4', 'video/webm', 'video/quicktime'])
on conflict (id) do update set
    public             = excluded.public,
    file_size_limit    = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- Para que la página pueda LISTAR qué videos hay, el público necesita
-- permiso de lectura sobre los archivos de ESTE bucket (solo este).
-- Subir, cambiar o borrar videos sigue siendo solo desde tu panel.
drop policy if exists "publico ve videos" on storage.objects;
create policy "publico ve videos"
    on storage.objects for select
    to anon, authenticated
    using (bucket_id = 'videos');

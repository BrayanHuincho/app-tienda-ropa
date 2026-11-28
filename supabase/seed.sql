-- Datos iniciales. Ejecutar DESPUÉS de schema.sql.
-- Tarifas espejadas en src/lib/shipping.ts

insert into public.shipping_zones (distrito, provincia, price, eta_days) values
  ('Miraflores', 'Lima', 10, 1),
  ('San Isidro', 'Lima', 10, 1),
  ('Barranco', 'Lima', 10, 1),
  ('San Borja', 'Lima', 10, 1),
  ('Surquillo', 'Lima', 10, 1),
  ('Lince', 'Lima', 10, 1),
  ('Jesús María', 'Lima', 10, 1),
  ('Magdalena del Mar', 'Lima', 10, 1),
  ('Pueblo Libre', 'Lima', 10, 1),
  ('San Miguel', 'Lima', 10, 1),
  ('Santiago de Surco', 'Lima', 12, 2),
  ('La Molina', 'Lima', 12, 2),
  ('Chorrillos', 'Lima', 12, 2),
  ('Lima (Cercado)', 'Lima', 12, 2),
  ('Breña', 'Lima', 12, 2),
  ('La Victoria', 'Lima', 12, 2),
  ('San Luis', 'Lima', 12, 2),
  ('Rímac', 'Lima', 12, 2),
  ('Ate', 'Lima', 14, 2),
  ('Santa Anita', 'Lima', 14, 2),
  ('El Agustino', 'Lima', 14, 2),
  ('San Juan de Lurigancho', 'Lima', 15, 3),
  ('San Martín de Porres', 'Lima', 15, 3),
  ('Los Olivos', 'Lima', 15, 3),
  ('Independencia', 'Lima', 15, 3),
  ('Comas', 'Lima', 16, 3),
  ('San Juan de Miraflores', 'Lima', 15, 3),
  ('Villa María del Triunfo', 'Lima', 16, 3),
  ('Villa El Salvador', 'Lima', 16, 3),
  ('Puente Piedra', 'Lima', 18, 3),
  ('Carabayllo', 'Lima', 18, 3),
  ('Lurín', 'Lima', 20, 4),
  ('Pachacámac', 'Lima', 20, 4),
  ('Callao', 'Callao', 14, 2),
  ('Bellavista', 'Callao', 14, 2),
  ('La Perla', 'Callao', 14, 2),
  ('La Punta', 'Callao', 14, 2),
  ('Carmen de la Legua', 'Callao', 14, 2),
  ('Ventanilla', 'Callao', 18, 3)
on conflict (distrito) do update set provincia = excluded.provincia, price = excluded.price, eta_days = excluded.eta_days;

insert into public.coupons (code, percent, label) values
  ('BIENVENIDA10', 10, '10% de descuento en tu primera compra'),
  ('KORA20', 20, '20% de descuento')
on conflict (code) do update set percent = excluded.percent, label = excluded.label, active = true;

insert into public.categories (id, name, sort) values
  ('mujer', 'Mujer', 1), ('hombre', 'Hombre', 2), ('ninos', 'Niños', 3), ('accesorios', 'Accesorios', 4)
on conflict (id) do nothing;

-- Productos: cárgalos desde el panel o con un script a partir de src/data/catalog.ts
-- (ver docs/BACKEND.md). Para hacerte admin:
--   update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'tu@correo.com');

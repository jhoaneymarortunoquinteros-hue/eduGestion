-- Crea (o restablece) la cuenta personal de Jhoan con rol SuperUsuario.
-- Usuario:    jhoan
-- Contraseña: EduGest2026#Jhoan   (cámbiala después de entrar por primera vez)
--
-- Se puede ejecutar las veces que quieras; si el usuario ya existe,
-- solo restablece su contraseña, la activa y la desbloquea.
--
-- Uso con Docker:
--   docker compose exec -T db psql -U postgres -d proyecto_si1_db -f - < crear_usuario_jhoan.sql
-- Uso local:
--   psql -h localhost -U postgres -d proyecto_si1_db -f crear_usuario_jhoan.sql

CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
DECLARE
  v_rol INT;
BEGIN
  SELECT id_rol INTO v_rol FROM public.rol WHERE nombre_rol = 'SuperUsuario' LIMIT 1;
  IF v_rol IS NULL THEN
    RAISE EXCEPTION 'No existe el rol SuperUsuario. Carga primero init2.sql.';
  END IF;

  IF EXISTS (SELECT 1 FROM public.usuario WHERE username = 'jhoan') THEN
    UPDATE public.usuario
       SET password_hash = crypt('EduGest2026#Jhoan', gen_salt('bf', 10)),
           id_rol = v_rol,
           estado = TRUE,
           intentos_fallidos = 0,
           bloqueado_hasta = NULL
     WHERE username = 'jhoan';
    RAISE NOTICE 'Usuario jhoan actualizado.';
  ELSE
    -- Evita choques con la secuencia si la tabla se cargó con IDs fijos
    PERFORM setval('public.usuario_id_usuario_seq',
                   GREATEST((SELECT COALESCE(MAX(id_usuario), 0) FROM public.usuario), 1), true);
    INSERT INTO public.usuario (username, password_hash, id_rol, estado, email)
    VALUES ('jhoan', crypt('EduGest2026#Jhoan', gen_salt('bf', 10)), v_rol, TRUE, 'jhoan@edugestion.local');
    RAISE NOTICE 'Usuario jhoan creado.';
  END IF;
END $$;

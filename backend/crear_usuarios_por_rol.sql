-- Crea (o restablece) una cuenta de prueba por cada rol del sistema.
-- Se puede ejecutar varias veces. Requiere haber cargado init2.sql.
--
--   Usuario            Contraseña            Rol
--   jhoan               EduGest2026#Jhoan      SuperUsuario   (ver crear_usuario_jhoan.sql)
--   jhoan_director      EduGest2026#Director  Director
--   jhoan_admin         EduGest2026#Admin     Administrativo
--   jhoan_profesor      EduGest2026#Profesor  Profesor
--   jhoan_docente       EduGest2026#Docente   Docente
--   jhoan_ayudante      EduGest2026#Ayudante  Ayudante
--   jhoan_estudiante    EduGest2026#Alumno    Estudiante
--
-- Uso con Docker:
--   docker compose exec -T db psql -U postgres -d proyecto_si1_db -f - < crear_usuarios_por_rol.sql

CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
DECLARE
  r RECORD;
  v_rol INT;
  v_user INT;
BEGIN
  PERFORM setval('public.usuario_id_usuario_seq',
                 GREATEST((SELECT COALESCE(MAX(id_usuario), 0) FROM public.usuario), 1), true);

  FOR r IN
    SELECT * FROM (VALUES
      ('jhoan_director',   'EduGest2026#Director', 'Director'),
      ('jhoan_admin',      'EduGest2026#Admin',    'Administrativo'),
      ('jhoan_profesor',   'EduGest2026#Profesor', 'Profesor'),
      ('jhoan_docente',    'EduGest2026#Docente',  'Docente'),
      ('jhoan_ayudante',   'EduGest2026#Ayudante', 'Ayudante'),
      ('jhoan_estudiante', 'EduGest2026#Alumno',   'Estudiante')
    ) AS t(username, pass, rol)
  LOOP
    SELECT id_rol INTO v_rol FROM public.rol WHERE nombre_rol = r.rol LIMIT 1;
    IF v_rol IS NULL THEN
      RAISE NOTICE 'Rol % no existe, se omite %.', r.rol, r.username;
      CONTINUE;
    END IF;

    SELECT id_usuario INTO v_user FROM public.usuario WHERE username = r.username;
    IF v_user IS NULL THEN
      INSERT INTO public.usuario (username, password_hash, id_rol, estado, email)
      VALUES (r.username, crypt(r.pass, gen_salt('bf', 10)), v_rol, TRUE, r.username || '@edugestion.local')
      RETURNING id_usuario INTO v_user;
    ELSE
      UPDATE public.usuario
         SET password_hash = crypt(r.pass, gen_salt('bf', 10)),
             id_rol = v_rol, estado = TRUE, intentos_fallidos = 0, bloqueado_hasta = NULL
       WHERE id_usuario = v_user;
    END IF;

    -- Vincula ficha de profesor para los roles docentes
    IF r.rol IN ('Profesor', 'Docente') AND NOT EXISTS (SELECT 1 FROM public.profesor WHERE id_usuario = v_user) THEN
      INSERT INTO public.profesor (id_usuario, nombre, apellido, ci, profesion, genero)
      VALUES (v_user, 'Demo', initcap(r.rol), 'DEMO-' || upper(r.rol), 'Docente', 'Masculino');
    END IF;

    -- Vincula ficha de estudiante para el portal estudiantil
    IF r.rol = 'Estudiante' AND NOT EXISTS (SELECT 1 FROM public.estudiante WHERE id_usuario = v_user) THEN
      INSERT INTO public.estudiante (nombre, apellido, genero, estado, id_usuario)
      VALUES ('Demo', 'Estudiante', 'Masculino', 'activo', v_user);
    END IF;
  END LOOP;
END $$;

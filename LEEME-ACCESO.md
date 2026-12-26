# Acceso privado

## Instalar (haz antes una copia de tu proyecto)
1. Descomprime este zip sobre la carpeta del proyecto y acepta reemplazar.
2. Crea el archivo `.env.local` en la raíz, copiando la sección "Acceso privado" de `.env.example`, y llena los valores.
3. Detén el servidor y ejecuta `npm run dev`.

## Entrar
- Cliente: tudominio/admin (contraseña ADMIN_PASSWORD)
- Tú: tudominio/estudio (SUPER_ADMIN_PASSWORD + código). La sesión dura 8 horas.
- Sin RESEND_API_KEY, en tu computador el código aparece en la terminal.

## Antes de publicar
- Configura Upstash Redis y Resend; crea la cuenta de Resend con tu correo y prueba que el código llegue.

# 08 - Publicaciones con DeepSeek

Aplicacion de generacion de publicaciones para redes sociales implementada con **JavaScript**, **Node.js**, **Express** y la **API de DeepSeek** (compatible con OpenAI). El usuario introduce sus preferencias en un textarea y el backend llama a `openai.chat.completions.create()` con el modelo `deepseek-chat` para generar un texto creativo de maximo 177 caracteres. Ademas, el boton de IA permite generar publicaciones aleatorias que se concatenan al contenido existente.

Repositorio: https://github.com/AntoniCut/01-udemy--01-victor-robles-web--08-desarrollo-web-ia-openai-deepseek--08-publicaciones-deepseek

---

## Tabla de contenidos

1. [Stack tecnologico](#stack-tecnologico)
2. [Estructura del proyecto](#estructura-del-proyecto)
3. [Variables de entorno](#variables-de-entorno)
4. [Despliegue en local](#despliegue-en-local)
5. [Despliegue en produccion (VPS + Nginx)](#despliegue-en-produccion-vps--nginx)
6. [Endpoint API](#endpoint-api)
7. [UX del widget](#ux-del-widget)
8. [Modo aleatorio](#modo-aleatorio)
9. [Build de produccion con Gulp](#build-de-produccion-con-gulp)
10. [Licencia](#licencia)

---

## Stack tecnologico

- **Backend:** Node.js (ES Modules), Express 5, OpenAI Node SDK 6 (apuntando a la API de DeepSeek mediante `baseURL`).
- **Frontend:** HTML + CSS + JS estaticos servidos desde `public/`. `main.js` como modulo ES con widget interactivo, animacion "Generando..." y seccion de publicaciones.
- **Build:** Gulp 5 (terser, clean-css, htmlmin) para generar `dist/`.
- **Dev server:** Nodemon.
- **Despliegue:** Nginx como reverse proxy + PM2 como process manager.

Dependencias principales (`package.json`):

| Paquete     | Version  | Uso                                              |
|-------------|----------|--------------------------------------------------|
| express     | ^5.2.1   | Servidor HTTP y middleware                       |
| openai      | ^6.16.0  | SDK de OpenAI (apuntando a DeepSeek)            |
| dotenv      | ^17.2.3  | Carga de variables de entorno                    |
| axios       | 1.8.1    | Cliente HTTP (utilidades internas)               |

---

## Estructura del proyecto

```
08-publicaciones-deepseek/
├── app.js                  # Servidor Express + endpoint /api/generate-post
├── gulpfile.js             # Tareas de build (minificacion, copia a dist/)
├── package.json
├── pnpm-lock.yaml
├── jsconfig.json           # Configuracion de TypeScript para checkJs
├── .env                    # Variables de entorno (NO subir al repo)
├── .gitignore
├── public/                 # Frontend estatico
│   ├── index.html
│   └── assets/
│       ├── css/
│       ├── img/
│       └── js/
│           └── main.js             # Modulo ES principal del widget
└── types/                  # Tipos JSDoc
    └── global.d.ts                # Tipos globales (PublicacionRequest, etc.)
```

---

## Variables de entorno

Crea un archivo `.env` en la raiz del proyecto:

```env
# Puerto del servidor (en produccion, > 1024 para no necesitar root)
PORT=1118

# API key de DeepSeek (https://platform.deepseek.com/api_keys)
DEEPSEEK_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxxxxx
```

Notas:

- `DEEPSEEK_API_KEY` es **obligatoria**. Sin ella, el endpoint devolvera `500`.
- El SDK de OpenAI se configura con `baseURL: "https://api.deepseek.com"` y la API key de DeepSeek.
- El archivo `.env` esta incluido en `.gitignore`. **No lo subas al repositorio**.

---

## Despliegue en local

### Requisitos

- Node.js >= 18 (recomendado 20 LTS o superior).
- npm (incluido con Node) o pnpm.

### Pasos

```bash
# 1. Clonar el repositorio
git clone https://github.com/AntoniCut/01-udemy--01-victor-robles-web--08-desarrollo-web-ia-openai-deepseek--08-publicaciones-deepseek.git
cd 08-publicaciones-deepseek

# 2. Instalar dependencias
npm install
# o, si prefieres pnpm:
pnpm install

# 3. Crear el archivo .env
nano .env
#   PORT=1118
#   DEEPSEEK_API_KEY=sk-...

# 4. Arrancar en modo desarrollo (con nodemon)
npm run dev
# o en modo produccion simple:
npm run serve
```

La aplicacion estara disponible en:

```
http://localhost:1118/victor-robles-web/08-desarrollo-web-ia-openai-deepseek-javascript-nodejs/08-publicaciones-deepseek/
```

> El puerto por defecto del codigo es `3000`, pero este proyecto usa `1118` para evitar conflicto con otros proyectos del portfolio. Puedes cambiar `PORT` en `.env`.

---

## Despliegue en produccion (VPS + Nginx)

Arquitectura: **Nginx** (reverse proxy + SSL con Let's Encrypt) -> **Node.js** gestionado con **PM2** en el mismo VPS.

### 1. Subir el codigo al VPS

Con FileZilla, sube todo el contenido del proyecto (excepto `node_modules`, `.env` y `dist/`) a:

```
/var/www/udemy.antonydev.tech/victor-robles-web/08-desarrollo-web-ia-openai-deepseek-javascript-nodejs/08-publicaciones-deepseek
```

### 2. Instalar dependencias en el VPS (sin devDependencies)

Conecta por SSH y ejecuta:

```bash
cd /var/www/udemy.antonydev.tech/victor-robles-web/08-desarrollo-web-ia-openai-deepseek-javascript-nodejs/08-publicaciones-deepseek

# Crear el .env de produccion (con tus claves reales)
nano .env
#   PORT=1118
#   DEEPSEEK_API_KEY=sk-...

# Instalar solo dependencias de produccion
npm install --omit=dev
```

> Importante: en Linux, los puertos < 1024 requieren root. Usa `PORT=1118` o cualquier puerto >= 1024 para no necesitar privilegios.

### 3. Arrancar con PM2 (persiste al cerrar SSH)

```bash
# Instalar PM2 globalmente
npm install -g pm2

# Arrancar la app
pm2 start app.js --name publicaciones-deepseek

# Configurar arranque automatico tras reinicio del servidor
pm2 startup
pm2 save
```

Comandos utiles de PM2:

```bash
pm2 status                                # Ver estado
pm2 logs publicaciones-deepseek           # Ver logs en tiempo real
pm2 restart publicaciones-deepseek        # Reiniciar
pm2 stop publicaciones-deepseek           # Detener
pm2 delete publicaciones-deepseek         # Eliminar del registro
```

### 4. Configurar Nginx como reverse proxy

Edita el bloque `server` de tu vhost (`/etc/nginx/sites-available/udemy.antonydev.tech` o donde lo tengas) y anade una `location`:

```nginx
location ^~ /victor-robles-web/08-desarrollo-web-ia-openai-deepseek-javascript-nodejs/08-publicaciones-deepseek {
    proxy_pass http://localhost:1118;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

> Usa `^~` para que Nginx no intente servir archivos estaticos directamente desde `root` antes de hacer proxy.

Recarga Nginx:

```bash
sudo nginx -t
sudo systemctl reload nginx
```

### 5. Verificar

```
https://udemy.antonydev.tech/victor-robles-web/08-desarrollo-web-ia-openai-deepseek-javascript-nodejs/08-publicaciones-deepseek/
```

---

## Endpoint API

### `POST /api/generate-post`

Recibe las preferencias del usuario (o un flag `random`) y llama a la API de DeepSeek (modelo `deepseek-chat`) para generar un texto de publicacion de maximo 177 caracteres.

**Request body (modo preferencias):**

```json
{
  "userPreferences": "padel, tenis, gastronomia",
  "random": false
}
```

**Request body (modo aleatorio):**

```json
{
  "random": true
}
```

**Respuesta 200 (exito):**

```json
{
  "generateText": "El padel no es un deporte, es una excusa para hablar mal de los amigos durante 2 horas."
}
```

**Respuesta 400 (solicitud invalida):**

```json
{ "error": "Falta el parametro: userPreferences o random" }
```

**Respuesta 500 (error interno / fallo de DeepSeek):**

```json
{ "error": "Error al generar la publicacion." }
```

Tambien accesible en la ruta con prefijo:

```
POST /victor-robles-web/08-desarrollo-web-ia-openai-deepseek-javascript-nodejs/08-publicaciones-deepseek/api/generate-post
```

---

## UX del widget

1. El usuario escribe sus preferencias (gustos, tematicas) en el textarea.
2. Al pulsar **Enter** (sin Shift), se inicia la generacion basada en las preferencias escritas.
3. Se muestra "Generando..." con animacion de puntos en el textarea mientras se espera la respuesta.
4. El backend construye los prompts (uno de sistema que define el rol de experto en redes sociales, uno de usuario con las preferencias) y llama a DeepSeek.
5. Al recibir la respuesta, el textarea se rellena con el texto generado.
6. Al pulsar el boton **Publicar**, el texto del textarea se mueve a la seccion de publicaciones como un `<article>` y se vacia el textarea.

---

## Modo aleatorio

El boton de IA (estrella) genera una publicacion aleatoria sin necesidad de que el usuario escriba nada:

- Envia `{ "random": true }` al backend.
- El backend construye un prompt pidiendo a DeepSeek que elija un tema aleatorio por si mismo.
- La nueva publicacion se **concatena al final** del contenido existente en el textarea, conservando lo que ya habia.
- Si el textarea estaba vacio, simplemente se rellena con la publicacion generada.

Esto permite pulsar el boton de IA varias veces para acumular publicaciones en el textarea antes de publicarlas.

---

## Build de produccion con Gulp

El proyecto incluye un `gulpfile.js` que genera una version minificada del frontend y copia el backend a `dist/`:

```bash
npm run build
```

Salida: carpeta `dist/` con HTML/CSS/JS minificados, `app.js` y un `package.json` minimo.

Para ejecutar el build:

```bash
npm run start:prod
```

---

## Licencia

ISC (c) AntonyDev

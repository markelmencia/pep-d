# PEP-D
Plataforma online de ejercicios de programación de Deusto.

## Objetivo
Esta aplicación web sirve como material de apoyo para las asignaturas de Programación del grado de Ingeniería Informática (y variaciones) de la Universidad de Deusto.

La plataforma compila cientos de ejercicios creados por los y las docentes de las asignaturas de Programación, y en ella se pueden realizar y verificar de forma online, en el editor integrado en la página. El/la estudiante puede intentar los ejercicios en función de su dificultad, lenguaje o etiquetas para interiorizar el contenido impartido en clase, de una forma más amena y "gamificada".

## Features
- Listado de ejercicios de Python, Java y C, creados a lo largo de los años por los y las docentes.
- Panel de realización de ejercicios, que contiene la información y las instrucciones necesarias para completarlo. El panel contiene un editor de texto integrado para escribir código con mayor comodidad, y opciones de tanto probar el código actual como verificar si es correcto.
- Sistema de ranking global, o por lenguaje.
- Sistema de perfiles
- Dashboard de administración, en el que se puede gestionar el contenido de la plataforma, como los ejercicios.

## Stack
### Frontend
El frontend utiliza [Vite + React](https://vite.dev/) como motor. Para facilitar el estilo, utiliza [Tailwind](https://tailwindcss.com/). El editor de texto se implementa con [Monaco Editor/React](https://www.npmjs.com/package/@monaco-editor/react).

### Backend
La API del backend está desarrollada en [FastAPI](https://fastapi.tiangolo.com/). El motor de la base de datos es [PostgreSQL](https://www.postgresql.org/). El motor de ejecución para poder obtener salidas de programas contenerizadas y de modo seguro es [PistonAPI](https://github.com/engineer-man/piston).

### Autenticación
Esta aplicación ofrece un sistema de usuarios. Éste funciona a través de [Google OAuth 2.0](https://developers.google.com/identity/protocols/oauth2). Para crear una cuenta en esta plataforma (algo que no es necesario para utilizarla) necesitas una cuenta de Google, ya sea de opendeusto o no.

## Contenido del repositorio
Este repositorio contiene todos los módulos para el despliegue completo de la aplicación.

### Backend
En `backend/`. Contiene la implementación de la API de la aplicación, que se encarga de interactuar con la base de datos.

- `db/`: Interacción con la base de datos.
- `endpoints/`: Definición de los diferentes endpoints que necesita la aplicación.
- `schemas/`: Definición de DTOs.
- `models.py`: Definición del modelo (las tablas de la base de datos).
- `main.py`: Inicia el backend.

### Despliegue
En `build/`. Para desplegar la aplicación.

- `compose.yml`: Inicia los contenedores necesarios para desplegar la aplicación completa
- `example.env`: Un fichero de configuración de ejemplo. Se puede usar como plantilla para el despliegue.
- `nginx.conf`: Configuración necesaria para Nginx.
- `dev/`: Contiene un despliegue alternativo para facilitar el desarrollo. 

### Ejercicios del repositorio
En `exercises/`. Contiene los ejercicios por defecto. Se almacenan en este repositorio para que puedan ser inicializados en el despliegue si es necesario.

### Frontend
En `frontend/`. Incluye los ficheros para desplegar la web.

- `public/`: Contiene los ficheros públicos para la página.
- `src/`: Ficheros de código de la página.
    - `api/`: Métodos para interactuar con la API del backend.
    - `assets/`: Imagenes para el diseño de la página.
    - `components/`: Componentes modulares para diferentes áreas de la página.
    - `pages/`: Implementa cada página de la aplicación.
    - `App.jsx`: Enruta la aplicación web.
    - `main.jsx`: Inicia la página.
- `eslint.config.js`: Configura el linter para el desarrollo de la página.
- `index.css`: Fichero de estilo global.
- `index.html`: Fichero HTML base.
- `package.json` y `package-lock.json`: Fichero con dependencias del frontend.
- `vite.config.js`: Fichero de configuración de Vite.

## Despliegue
En este apartado se definen los pasos necesarios para desplegar la aplicación en producción. 

### Integración de Google OAuth
Para poder gestionar las sesiones, la plataforma desplegada tiene que integrar Google OAuth 2.0.

1. Accede a [Google Cloud Console](https://console.cloud.google.com/).

2. Arriba a la izquierda, haz click en "Selecciona un proyecto" y luego en "Proyecto nuevo".

3. Abre la sidebar, arrastra en "APIs y servicios" y haz click en "Credenciales"

4. Haz click en "Crear credenciales" y luego en "ID de cliente OAuth".

5. Haz clic en "Configurar pantalla de consentimiento". Configúrala acorde a tus datos.

6. Al terminar, haz clic en "Crear cliente de OAuth". Selecciona "Aplicación web". Añade los orígenes autorizados y la URI de redirección en función de tu host. Una vez creado el cliente, descarga tus credenciales. Solo podrás hacer esto una vez, al crear el cliente.

### Definición de variables de entorno

Crea un fichero `.env` en la raíz del repositorio. Puedes usar el contenido de `build/example.env` como plantilla, o el de `build/dev/example.env` si vas a desarrollar.

Las variables importantes de modificar son `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET`. En ellas, tienes que incluir como valor los valores obtenidos del JSON de los credenciales descargados. No compartas estos datos.

Configura también las variables `FASTAPI_SECRET_KEY` `SECRET_KEY` y `JWT_SECRET_KEY`. Estas claves tienen que ser strings aleatorias. Puedes generarlas con el comando `openssl rand -base64 32`.

### Despliegue con docker
Una vez asignadas las variables de entorno correctamente, puedes montar los contenedores desde `build`:

```
$ docker compose up
```

### Despliegue de desarrollo
En caso de querer desplegar la aplicación para desarrollarla, puedes hacer `docker compose up` desde `build/dev`. Este Compose monta la base de datos y Piston. Para montar el frontend y el backend, ejecuta estos dos comandos desde dos terminales:

Desde la raíz del repositorio:

```
$ python3 -m venv .venv
$ source .venv/bin/activate
$ cd backend
$ pip install -r requirements.txt
$ fastapi dev
```

Desde `frontend/`:

```
$ npm install
$ npm run dev
```

El frontend estará hosteado en `localhost:5173`, el backend en `localhost:8000`, Piston en `localhost:2000` y PostgreSQL en `localhost:5432`.

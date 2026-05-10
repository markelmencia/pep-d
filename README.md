# PEP-D
Plataforma online de ejercicios de programación de Deusto

## Objetivo
Esta aplicación web sirve como material de apoyo para las asignaturas de Programación del grado de Ingeniería Informática (y variaciones) de la Universidad de Deusto.

La plataforma compila cientos de ejercicios creados por los y las docentes de las asignaturas de Programación, y en ella se pueden realizar y verificar de forma online, en el editor integrado en la página. El/la estudiante puede intentar los ejercicios en función de su interfaz, lenguaje o etiquetas para interiorizar el contenido impartido en clase, de una forma más amena y "gamificada".

## Features
- Listado de ejercicios de Python, Java y C, creados a lo largo de los años por los y las docentes.
- Panel de realización de ejercicios, que contiene la información y las instrucciones necesarias para elaborarlo. El panel contiene un editor de texto integrado para escribir código con mayor comodidad, y opciones de tanto probar el código actual como verificar si es correcto.
- Sistema de ranking global, o por lenguaje.
- Sistema de perfiles
- Dashboard para administradores y administradoras, en el que se puede gestionar el contenido de la plataforma, como los ejercicios.

## Stack
### Frontend
El frontend utiliza [Vite + React](https://vite.dev/) como motor. Para facilitar el estilo, utiliza [Tailwind](https://tailwindcss.com/). El editor de texto se implementa con [Monaco Editor/React](https://www.npmjs.com/package/@monaco-editor/react).

### Backend
La API del backend está desarrollada en [FastAPI](https://fastapi.tiangolo.com/). El motor de la base de datos es [PostgreSQL](https://www.postgresql.org/). El motor de ejecución para poder obtener salidas de programas contenerizadas y de modo seguro es [PistonAPI](https://github.com/engineer-man/piston).

## Contenido del repositorio
Este repositorio contiene todos los módulos para el despliegue completo de la aplicación.

### Backend
En `backend/`. Contiene la implementación de la API de la aplicación, que se encarga de interactuar con la base de datos.

- `db/`: Unteracción con la base de datos.
- `endpoints/`: Definición de los diferentes endpoints que necesita la aplicación
- `schemas/`: Definición de DTOs.
- `models.py`: Definición del modelo (las tablas de la base de datos).
- `main.py`: Inicia el backend.

### Despliegue
En `docker/`. Para desplegar la aplicación.

- `compose.yml`: Inicia los contenedores necesarios para el backend.
- `example.env`: Un fichero de configuración de ejemplo. Se puede usar como plantilla para el despliegue.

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
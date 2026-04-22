# Validación de la información — Demo

Formulario de registro con validación en **FrontEnd + BackEnd + verificación humano**.

## Instalación
```bash
npm install
npm run dev
```

Abrir: http://localhost:3000

## Estructura
```
validacion-demo/
├── server.js
├── package.json
└── public/
    ├── index.html
    ├── app.js
    └── styles.css
```

## Tecnologías

- FrontEnd: HTML5, CSS3, JavaScript
- BackEnd: Node.js + Express 4

## Casos de prueba

- Campos vacíos, email/teléfono con formato inválido
- Password débil o confirmación diferente
- Captcha incorrecto
- Email o teléfono duplicado (BackEnd)
- Honeypot y captcha manipulado desde DevTools

## Ejemplo
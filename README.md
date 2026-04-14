# TechStore - E-Commerce de Computadoras & Componentes 🚀

TechStore es una plataforma de comercio electrónico de alto rendimiento diseñada específicamente para la venta de equipos informáticos, componentes de PC y servicios tecnológicos. Incluye un **Configurador Inteligente de PC** con validación de compatibilidad en tiempo real y un panel administrativo avanzado.

## ✨ Características Principales

### 🛒 Tienda & Cliente
- **Catálogo Dinámico:** Gestión unificada de componentes técnicos y productos generales.
- **Configurador de PC Pro:** Sistema inteligente que valida compatibilidad de sockets (AM4, LGA1700) y requerimientos energéticos (TDP/Wattage).
- **Procesamiento de Pagos:** Integración segura con Stripe para transacciones seguras.
- **Rastrabilidad de RMA:** Sistema de gestión de garantías y devoluciones.

### 🛡️ Administración & Auditoría
- **Dashboard Dual:** Control total sobre inventario técnico y de tienda desde una interfaz optimizada con doble paginación.
- **Analíticas Avanzadas:** Métricas en tiempo real de ventas, ingresos y comportamiento de clientes.
- **Seguridad Multicapa:** Roles diferenciados para Clientes, Administradores, Vendedores y Auditores.
- **Log Forense Atómico:** Sistema de auditoría inmutable que registra cada acción crítica dentro de esquemas de base de datos protegidos.

## 🛠️ Stack Tecnológico

- **Frontend:** [Next.js 16](https://nextjs.org/) (Turbopack, App Router)
- **Lenguaje:** [TypeScript](https://www.typescriptlang.org/)
- **Base de Datos:** [PostgreSQL](https://www.postgresql.org/) con arquitectura multi-esquema
- **ORM:** [Prisma](https://www.prisma.io/)
- **Autenticación:** [Auth.js v5](https://authjs.dev/)
- **Estilos:** [Tailwind CSS 4](https://tailwindcss.com/)
- **Iconografía:** [Lucide React](https://lucide.dev/)

## 🚀 Instalación y Guía de Inicio

### 1. Clonar el repositorio
```bash
git clone https://github.com/tu-usuario/ecommerce-pc.git
cd ecommerce-pc
```

### 2. Instalar dependencias
```bash
npm install
```

### 3. Configurar variables de entorno
Copia el archivo `.env.example` a `.env` y completa tus credenciales:
```bash
cp .env.example .env
```

### 4. Preparar la Base de Datos
El proyecto utiliza una estructura de esquemas avanzada. Ejecuta los siguientes comandos:
```bash
# Sincronizar esquemas y generar cliente Prisma
npm run db:generate
npm run db:push

# (Opcional) Poblar base de datos con semillas de prueba
npm run db:seed
```

### 5. Iniciar en modo desarrollo
```bash
npm run dev
```

## 📋 Estructura de la Base de Datos

El proyecto implementa una separación lógica por esquemas para máxima seguridad:
- `auth`: Usuarios, sesiones y credenciales.
- `products`: Catálogo general y categorías.
- `components`: Especificaciones técnicas (sockets, wattage) y reglas de compatibilidad.
- `orders`: Gestión de pedidos y transacciones.
- `audit`: Logs forenses y seguimiento de acciones.

## 📄 Licencia

Este proyecto es un software de **Licencia Comercial Propietaria**. Consulta el archivo `LICENSE` para conocer los términos de uso, restricciones de redistribución y cómo obtener una licencia para uso comercial.

---
Desarrollado con ❤️ para la comunidad tech.

[Live Demo](https://food-app-intern.vercel.app/)
# 🍽️ Food Palace – React Food Ordering Web App

## Food Palace is a modern React-based food ordering web application that allows users to browse delicious Nigerian meals, add items to cart, and complete checkout with order confirmation.

## 🚀 Features

- Browse Food Categories
- View Popular & Chef’s Special Delicacies
- Working cart: quantities, removal, live subtotals and totals
- Checkout with delivery details and validation
- Paystack payment (server-side initialise, verify and webhook)
- Automatic PDF receipt after verified payment
- WhatsApp order notification (Cloud API, or prefilled click-to-chat)
- Admin dashboard for orders, menu, prices and settings
- Responsive Design (Mobile & Desktop)
- Client-side Routing using React Router

---

## 🧭 Application Workflow

The application follows this user journey:

1. **View Homepage**
2. **Browse Menu**
3. **Select Food Item**
4. **Add to Cart**
5. **Review Cart**

---

## 🛠️ Tech Stack

- React 19 + Vite
- React Router
- Tailwind CSS 4
- JavaScript (ES6+)
- Vercel serverless functions (`/api`)
- Prisma + Supabase Postgres
- Paystack, pdf-lib, WhatsApp Cloud API

---

## 📂 Project Structure

```
FOOD-ORDERING-APP
│
├── node_modules/
│
├── public/      # Static assets (images, icons, svg files)
│
├── src/
│   ├── components/    # Reusable UI components
│   ├── data/       # JSON data files (foods,categories, specials)
│   ├── layout/  # Layout wrappers (Navbar, Footer, MainLayout)
│   ├── pages/   # Application pages (routes)
│   │
│   ├── App.jsx   # Route configuration
│   ├── index.css   # Global styles
│   └── main.jsx    # React entry point
│
├── .gitignore
├── bun.lock
├── eslint.config.js
├── index.html
├── package.json
├── README.md
├── tailwind.config.js
├── vercel.json
└── vite.config.js
```

---

## 🧭 Routing Structure (React Router)

Navigation is handled using React Router and includes:

| Route       | Page     |
| ----------- | -------- |
| `/`         | Home     |
| `/explore`  | Explore  |
| `/my-order` | My Order |
| `/account`  | Account  |
| `/login`    | Login    |

---

## 📸 Screenshot

![Homepage Screenshot](./public/1.png)
![Homepage Screenshot](./public/2.png)
![Homepage Screenshot](./public/3.png)
![Homepage Screenshot](./public/4.png)
![Homepage Screenshot](./public/5.png)
--

## ⚙️ Installation & Setup

#### Clone the repository

```
git clone https://github.com/Horlanrewajucode/Food-App.git
```

#### Navigate into the project

```
cd FOOD-ORDERING-APP
```

#### Install dependencies

```
npm install
```

#### Configure environment

Copy `.env.example` to `.env.local` and fill in the Supabase, Paystack, WhatsApp and
admin values. See `docs/HANDOVER.md` for what each variable does.

#### Create the database tables and seed the menu

```
npm run db:push
npm run db:seed
```

#### Start development servers

```
npm run dev:api   # API on port 8787
npm run dev       # frontend on port 5173 (proxies /api)
```
----
## 📦 Build for Production
````
bun run build
````

## 🌍 Deployment

The project is configured for deployment on:

- Vercel (via vercel.json)

- Any static hosting platform that supports Vite builds
----
## 👨‍💻 Author

Built with React and Tailwind CSS 💖
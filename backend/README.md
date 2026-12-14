<p align="center"><a href="https://laravel.com" target="_blank"><img src="https://raw.githubusercontent.com/laravel/art/master/logo-lockup/5%20SVG/2%20CMYK/1%20Full%20Color/laravel-logolockup-cmyk-red.svg" width="400" alt="Laravel Logo"></a></p>

<p align="center">
<a href="https://github.com/laravel/framework/actions"><img src="https://github.com/laravel/framework/workflows/tests/badge.svg" alt="Build Status"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/dt/laravel/framework" alt="Total Downloads"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/v/laravel/framework" alt="Latest Stable Version"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/l/laravel/framework" alt="License"></a>
</p>

## About Laravel

Laravel is a web application framework with expressive, elegant syntax. We believe development must be an enjoyable and creative experience to be truly fulfilling. Laravel takes the pain out of development by easing common tasks used in many web projects, such as:

- [Simple, fast routing engine](https://laravel.com/docs/routing).
- [Powerful dependency injection container](https://laravel.com/docs/container).
- Multiple back-ends for [session](https://laravel.com/docs/session) and [cache](https://laravel.com/docs/cache) storage.
- Expressive, intuitive [database ORM](https://laravel.com/docs/eloquent).
- Database agnostic [schema migrations](https://laravel.com/docs/migrations).
- [Robust background job processing](https://laravel.com/docs/queues).
- [Real-time event broadcasting](https://laravel.com/docs/broadcasting).

Laravel is accessible, powerful, and provides tools required for large, robust applications.

## Learning Laravel

Laravel has the most extensive and thorough [documentation](https://laravel.com/docs) and video tutorial library of all modern web application frameworks, making it a breeze to get started with the framework.

In addition, [Laracasts](https://laracasts.com) contains thousands of video tutorials on a range of topics including Laravel, modern PHP, unit testing, and JavaScript. Boost your skills by digging into our comprehensive video library.

You can also watch bite-sized lessons with real-world projects on [Laravel Learn](https://laravel.com/learn), where you will be guided through building a Laravel application from scratch while learning PHP fundamentals.

## Agentic Development

Laravel's predictable structure and conventions make it ideal for AI coding agents like Claude Code, Cursor, and GitHub Copilot. Install [Laravel Boost](https://laravel.com/docs/ai) to supercharge your AI workflow:

```bash
composer require laravel/boost --dev

php artisan boost:install
```

Boost provides your agent 15+ tools and skills that help agents build Laravel applications while following best practices.

## Contributing

Thank you for considering contributing to the Laravel framework! The contribution guide can be found in the [Laravel documentation](https://laravel.com/docs/contributions).

## Code of Conduct

In order to ensure that the Laravel community is welcoming to all, please review and abide by the [Code of Conduct](https://laravel.com/docs/contributions#code-of-conduct).

## Security Vulnerabilities

If you discover a security vulnerability within Laravel, please send an e-mail to Taylor Otwell via [taylor@laravel.com](mailto:taylor@laravel.com). All security vulnerabilities will be promptly addressed.

## License

The Laravel framework is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).

## Clothes Shop POS API

Start the backend from this directory with `php artisan serve`. Apply the migrations and seed the demo data with:

```sh
php artisan migrate --seed
```

The seeder creates `admin@pos.local` and `cashier@pos.local`, both with the demo password `password123`. Change or remove these credentials before deploying.

All endpoints below are under `/api`. Log in with `POST /login` using `email` and `password`; the response includes a Sanctum token. Send it on all other requests as `Authorization: Bearer <token>`. `POST /logout` revokes the current token.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/user` | Current authenticated user |
| GET | `/categories`, `/suppliers` | Catalog lookup data |
| GET | `/products`, `/products/{id}` | List/search or view products |
| POST | `/products`, PUT `/products/{id}` | Create or update products (admin) |
| POST | `/products/{product}/variants` | Add a product variant (admin) |
| GET | `/low-stock` | List low and out-of-stock variants |
| GET | `/stock-movements` | Stock movement history |
| POST | `/variants/{variant}/stock-movements` | Record stock in, out, or return (admin) |
| GET | `/sales` | Sales history |
| POST | `/sales` | Complete a sale and record its payment |

Sale requests contain `items` (`variant_id`, `qty`), `payment_method` (`Cash`, `Card`, or `QR`), and `amount_received` for cash payments. An optional `discount` cannot exceed the subtotal. Sale creation and stock deduction happen in one database transaction.

The frontend uses these API endpoints for authentication, products, stock, and sales.

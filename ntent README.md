 .gitignore                                         |   49 [32m+[m[31m-[m
 README.md                                          |  133 [31m-[m
 .editorconfig => backend/.editorconfig             |    0
 .env.example => backend/.env.example               |    0
 .gitattributes => backend/.gitattributes           |    0
 backend/.gitignore                                 |   27 [32m+[m
 .npmrc => backend/.npmrc                           |    0
 AGENTS.md => backend/AGENTS.md                     |    0
 CLAUDE.md => backend/CLAUDE.md                     |    0
 backend/README.md                                  |  133 [32m+[m
 .../Http/Controllers/Api/AccountController.php     |    0
 .../app}/Http/Controllers/Api/AuthController.php   |    0
 .../app}/Http/Controllers/Controller.php           |    0
 {app => backend/app}/Models/Account.php            |    0
 {app => backend/app}/Models/User.php               |    0
 .../app}/Providers/AppServiceProvider.php          |    0
 artisan => backend/artisan                         |    0
 {bootstrap => backend/bootstrap}/app.php           |    0
 {bootstrap => backend/bootstrap}/cache/.gitignore  |    0
 {bootstrap => backend/bootstrap}/providers.php     |    0
 composer.json => backend/composer.json             |    0
 composer.lock => backend/composer.lock             |    0
 {config => backend/config}/app.php                 |    0
 {config => backend/config}/auth.php                |    0
 {config => backend/config}/cache.php               |    0
 {config => backend/config}/database.php            |    0
 {config => backend/config}/filesystems.php         |    0
 {config => backend/config}/logging.php             |    0
 {config => backend/config}/mail.php                |    0
 {config => backend/config}/queue.php               |    0
 {config => backend/config}/sanctum.php             |    0
 {config => backend/config}/services.php            |    0
 {config => backend/config}/session.php             |    0
 {database => backend/database}/.gitignore          |    0
 .../database}/factories/UserFactory.php            |    0
 .../0001_01_01_000000_create_users_table.php       |    0
 .../0001_01_01_000001_create_cache_table.php       |    0
 .../0001_01_01_000002_create_jobs_table.php        |    0
 ..._091456_create_personal_access_tokens_table.php |    0
 .../2026_12_21_100305_create_accounts_table.php    |    0
 .../database}/seeders/DatabaseSeeder.php           |    0
 package.json => backend/package.json               |    0
 phpunit.xml => backend/phpunit.xml                 |    0
 {public => backend/public}/.htaccess               |    0
 {public => backend/public}/favicon.ico             |    0
 {public => backend/public}/index.php               |    0
 {public => backend/public}/robots.txt              |    0
 {resources => backend/resources}/css/app.css       |    0
 {resources => backend/resources}/js/app.js         |    0
 .../resources}/views/welcome.blade.php             |    0
 {routes => backend/routes}/api.php                 |    0
 {routes => backend/routes}/console.php             |    0
 {routes => backend/routes}/web.php                 |    0
 {tests => backend/tests}/Feature/ExampleTest.php   |    0
 {tests => backend/tests}/TestCase.php              |    0
 {tests => backend/tests}/Unit/ExampleTest.php      |    0
 vite.config.js => backend/vite.config.js           |    0
 docs/API-DOCUMENTATION.md                          |    0
 docs/DATABASE-ERD.md                               |    0
 docs/DESIGN-SYSTEM.md                              |    0
 docs/PRD.md                                        |    0
 docs/ROADMAP.md                                    |    0
 docs/SECURITY.md                                   |    0
 storage/app/.gitignore                             |    4 [31m-[m
 storage/app/private/.gitignore                     |    2 [31m-[m
 storage/app/public/.gitignore                      |    2 [31m-[m
 storage/framework/.gitignore                       |   10 [31m-[m
 storage/framework/cache/.gitignore                 |    4 [31m-[m
 storage/framework/cache/data/.gitignore            |    2 [31m-[m
 storage/framework/cache/locks/.gitignore           |    2 [31m-[m
 storage/framework/sessions/.gitignore              |    2 [31m-[m
 storage/framework/testing/.gitignore               |    2 [31m-[m
 storage/framework/views/.gitignore                 |    2 [31m-[m
 storage/logs/.gitignore                            |    2 [31m-[m
 web/.gitignore                                     |   24 [32m+[m
 web/README.md                                      |   75 [32m+[m
 web/eslint.config.js                               |   22 [32m+[m
 web/index.html                                     |   13 [32m+[m
 web/package-lock.json                              | 3549 [32m++++++++++++++++++++[m
 web/package.json                                   |   34 [32m+[m
 web/public/favicon.svg                             |    1 [32m+[m
 web/public/icons.svg                               |   24 [32m+[m
 web/src/App.css                                    |  184 [32m+[m
 web/src/App.tsx                                    |  122 [32m+[m
 web/src/assets/hero.png                            |  Bin [31m0[m -> [32m13057[m bytes
 web/src/assets/react.svg                           |    1 [32m+[m
 web/src/assets/vite.svg                            |    1 [32m+[m
 web/src/index.css                                  |  111 [32m+[m
 web/src/main.tsx                                   |   10 [32m+[m
 web/tsconfig.app.json                              |   26 [32m+[m
 web/tsconfig.json                                  |    7 [32m+[m
 web/tsconfig.node.json                             |   23 [32m+[m
 web/vite.config.ts                                 |    7 [32m+[m
 93 files changed, 4419 insertions(+), 191 deletions(-)
